#include <stdio.h>
#include "driver/gpio.h"
#include "rom/ets_sys.h"
#include "esp_log.h"
#include "esp_check.h"
#include "esp_timer.h"
#include "freertos/FreeRTOS.h"

#include "dht22.h"

/*
#define DHT_OUT(x) gpio_set_direction(x, GPIO_MODE_OUTPUT)
#define DHT_IN(x) gpio_set_direction(x, GPIO_MODE_INPUT)
#define DHT_LOW(x) gpio_set_level(x, 0)
#define DHT_HIGH(x) gpio_set_level(x, 1)
*/
#define DHT_OUT gpio_set_direction(pin, GPIO_MODE_INPUT_OUTPUT_OD)
#define DHT_IN gpio_set_direction(pin, GPIO_MODE_INPUT)
#define DHT_LOW gpio_set_level(pin, 0)
#define DHT_HIGH gpio_set_level(pin, 1)
#define DHT_VAL gpio_get_level(pin)
#define DHT_WAIT_US(x) ets_delay_us(x)
#define DHT_EXPECT(x) ERR_CHECK_OR_GOTO(dht22_expect_signal(handle, x, &elapsed_us), error)

#define ERR_CHECK_OR_GOTO(ret, label) \
    {                                 \
        if (ret != ESP_OK)            \
            goto label;               \
    }

const char *TAG = "dht22";
int64_t lastReadingTimeUs = -2 * 1000 * 1000; // never read
dht22_data_t lastReading = {0, 0};

esp_err_t dht22_init(dht22_config_t *conf, dht22_handle_t *handle)
{
    esp_err_t ret;

    gpio_config_t io_conf = {};
    io_conf.intr_type = GPIO_INTR_DISABLE;
    io_conf.mode = GPIO_MODE_INPUT;
    io_conf.pin_bit_mask = 1ULL << conf->pin;
    io_conf.pull_down_en = 0;
    io_conf.pull_up_en = 0;
    ret = gpio_config(&io_conf);
    ERR_CHECK_OR_GOTO(ret, error);

    handle->pin = conf->pin;
    return ret;

error:
    return ret;
}

esp_err_t dht22_send_start_signal(dht22_handle_t *handle)
{
    uint8_t pin = handle->pin;
    DHT_OUT;
    DHT_LOW;
    DHT_WAIT_US(2 * 1000);
    DHT_IN;
    DHT_WAIT_US(30);
    ESP_LOGI(TAG, "start signal sent");
    return ESP_OK;
}

esp_err_t dht22_expect_signal(dht22_handle_t *handle, uint8_t expectation, int *elapsed_us)
{
    uint8_t pin = handle->pin;
    for (int i = 0; i < DHT_PERIOD_TIMEOUT_US; i += DHT_PERIOD_SAMPLING_US)
    {
        if (DHT_VAL == expectation)
        {
            *elapsed_us = i;
            ESP_LOGI(TAG, "elapsed %d", i);
            return ESP_OK;
        }
        ets_delay_us(DHT_PERIOD_SAMPLING_US);
    }
    *elapsed_us = -1;
    ESP_LOGE(TAG, "error dht22 expecting %d on pin %d", expectation, pin);
    return ESP_ERR_TIMEOUT;
}

esp_err_t dht22_receive_response_signal(dht22_handle_t *handle)
{
    uint8_t pin = handle->pin;
    int elapsed_us = 0;
    DHT_EXPECT(0);
    // DHT_WAIT_US(80);
    DHT_EXPECT(1);
    // DHT_WAIT_US(80);
    // ESP_LOGI(TAG, "response received");
    return ESP_OK;
error:
    ESP_LOGE(TAG, "error dht22 receive response");
    return ESP_ERR_INVALID_RESPONSE;
}

esp_err_t dht22_receive_data_bits(dht22_handle_t *handle, uint64_t *databits)
{
    *databits = 0;
    int elapsed_us = 0;
    DHT_EXPECT(0);
    for (int i = 39; i >= 0; --i)
    {
        // ESP_LOGI("receivebits", "bit: %d", i);
        //  eDHT_WAIT_US(50);
        DHT_EXPECT(1);
        DHT_EXPECT(0);
        if (elapsed_us > 40)
        {
            *databits |= 1ULL << i;
        }
    }
    // DHT_WAIT_US(50);
    DHT_EXPECT(1);
    ESP_LOGI("receivebits", "bits hex: %x", (int)*databits);

    return ESP_OK;
error:
    ESP_LOGE(TAG, "error dht22 receive databits, bit");
    return ESP_ERR_INVALID_RESPONSE;
}

esp_err_t dht22_parse_data_bits(uint64_t *databits, dht22_data_t *dht22data)
{
    uint8_t r_i = (*databits >> (8 * 4)) | 0xF;
    uint8_t r_d = (*databits >> (8 * 3)) | 0xF;
    uint8_t t_i = (*databits >> (8 * 2)) | 0xF;
    uint8_t t_d = (*databits >> (8 * 1)) | 0xF;
    uint8_t crc = (*databits >> (8 * 0)) | 0xF;
    if (r_i + r_d + t_i + t_d != crc)
    {
        return ESP_ERR_INVALID_CRC;
    }
    dht22data->humidity = 1.0 * r_i + (r_d / 1000.0);
    dht22data->temperature = 1.0 * t_i + (t_d / 1000.0);
    return ESP_OK;
}

esp_err_t dht22_read(dht22_handle_t *handle, dht22_data_t *data)
{
    int64_t currentTime = esp_timer_get_time();
    if (currentTime - lastReadingTimeUs < 2 * 1000 * 1000)
    {
        *data = lastReading;
        ESP_LOGI("dht22", "sending last reading");
        return ESP_OK;
    }

    uint8_t pin = handle->pin;
    uint64_t data_raw = 0;
    int i = 0;
    int elapsed_us = 0;

    int expected = 0;

    DHT_OUT;
    DHT_LOW;
    DHT_WAIT_US(2 * 1000);
    DHT_IN;

    while (DHT_VAL != 0)
        ;
    while (DHT_VAL != 1)
        ;
    int startTime = 0;
    int endTime = 0;
    for (int iBit = 39; iBit >= 0; --iBit)
    {
        while (DHT_VAL != 0)
            ;
        while (DHT_VAL != 1)
            ;
        startTime = esp_timer_get_time();
        while (DHT_VAL == 1)
            ;
        endTime = esp_timer_get_time();
        if (endTime - startTime > 30)
        {
            data_raw |= 1ULL << iBit;
        }
    }
    while (DHT_VAL != 0)
        ;
    while (DHT_VAL != 1)
        ;
    ESP_LOGI(TAG, "Raw bits %010llx", data_raw);
    return ESP_OK;
}
