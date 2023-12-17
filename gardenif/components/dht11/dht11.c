#include <stdio.h>
#include "driver/gpio.h"
#include "rom/ets_sys.h"
#include "esp_log.h"
#include "esp_check.h"
#include "esp_timer.h"

#include "dht11.h"

/*
#define DHT_OUT(x) gpio_set_direction(x, GPIO_MODE_OUTPUT)
#define DHT_IN(x) gpio_set_direction(x, GPIO_MODE_INPUT)
#define DHT_LOW(x) gpio_set_level(x, 0)
#define DHT_HIGH(x) gpio_set_level(x, 1)
*/
#define DHT_OUT gpio_set_direction(pin, GPIO_MODE_INPUT_OUTPUT)
#define DHT_IN gpio_set_direction(pin, GPIO_MODE_INPUT)
#define DHT_LOW gpio_set_level(pin, 0)
#define DHT_HIGH gpio_set_level(pin, 1)
#define DHT_VAL gpio_get_level(pin)
#define DHT_WAIT_US(x) ets_delay_us(x)
#define DHT_EXPECT(x) ERR_CHECK_OR_GOTO(dht11_expect_signal(handle, x, &elapsed_us), error)

#define ERR_CHECK_OR_GOTO(ret, label) \
    {                                 \
        if (ret != ESP_OK)            \
            goto label;               \
    }

const char *TAG = "dht11";
int64_t lastReadingTimeUs = -2 * 1000 * 1000; // never read
dht11_data_t lastReading = {0, 0};

esp_err_t dht11_init(dht11_config_t *conf, dht11_handle_t *handle)
{
    esp_err_t ret;

    gpio_config_t io_conf = {};
    io_conf.intr_type = GPIO_INTR_DISABLE;
    io_conf.mode = GPIO_MODE_INPUT_OUTPUT;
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

esp_err_t dht11_send_start_signal(dht11_handle_t *handle)
{
    uint8_t pin = handle->pin;
    DHT_OUT;
    DHT_LOW;
    DHT_WAIT_US(18 * 1000);
    DHT_IN;
    DHT_WAIT_US(20);
    ESP_LOGI(TAG, "start signal sent");
    return ESP_OK;
}

esp_err_t dht11_expect_signal(dht11_handle_t *handle, uint8_t expectation, int *elapsed_us)
{
    uint8_t pin = handle->pin;
    for (int i = 0; i < DHT_PERIOD_TIMEOUT_US; ++i)
    {
        if (DHT_VAL == expectation)
        {
            *elapsed_us = i * DHT_PERIOD_SAMPLING_US;
            return ESP_OK;
        }
        ets_delay_us(DHT_PERIOD_SAMPLING_US);
    }
    *elapsed_us = -1;
    ESP_LOGE(TAG, "error dht11 expecting %d", expectation);
    return ESP_ERR_TIMEOUT;
}

esp_err_t dht11_receive_response_signal(dht11_handle_t *handle)
{
    uint8_t pin = handle->pin;
    int elapsed_us = 0;
    DHT_EXPECT(0);
    DHT_WAIT_US(80);
    DHT_EXPECT(1);
    DHT_WAIT_US(80);

    return ESP_OK;
error:
    ESP_LOGE(TAG, "error dht11 receive response");
    return ESP_ERR_INVALID_RESPONSE;
}

esp_err_t dht11_receive_data_bits(dht11_handle_t *handle, uint64_t *databits)
{
    *databits = 0;
    uint8_t pin = handle->pin;
    int elapsed_us = 0;

    DHT_EXPECT(0);
    for (int i = 39; i >= 0; --i)
    {
        DHT_WAIT_US(50);
        DHT_EXPECT(1);
        DHT_EXPECT(0);
        if (elapsed_us > 40)
        {
            *databits |= 1ULL << i;
        }
    }
    DHT_WAIT_US(50);
    DHT_EXPECT(1);
    ESP_LOGI("receivebits", "bits hex: %x", (int)*databits);

    return ESP_OK;
error:
    ESP_LOGE(TAG, "error dht11 receive databits");
    return ESP_ERR_INVALID_RESPONSE;
}

esp_err_t dht11_parse_data_bits(uint64_t *databits, dht11_data_t *dht11data)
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
    dht11data->humidity = 1.0 * r_i + (r_d / 1000.0);
    dht11data->temperature = 1.0 * t_i + (t_d / 1000.0);
    return ESP_OK;
}

esp_err_t dht11_read(dht11_handle_t *handle, dht11_data_t *data)
{
    esp_err_t ret = ESP_OK;
    int64_t currentTime = esp_timer_get_time();
    if (currentTime - lastReadingTimeUs < 2 * 1000 * 1000)
    {
        *data = lastReading;
        ESP_LOGI("dht11", "sending last reading");
        return ret;
    }
    lastReadingTimeUs = currentTime;

    ret = dht11_send_start_signal(handle);
    ERR_CHECK_OR_GOTO(ret, error);
    ret = dht11_receive_response_signal(handle);
    ERR_CHECK_OR_GOTO(ret, error);
    ret = dht11_receive_response_signal(handle);
    ERR_CHECK_OR_GOTO(ret, error);
    uint64_t databits = 0;
    ret = dht11_receive_data_bits(handle, &databits);
    ERR_CHECK_OR_GOTO(ret, error);
    ret = dht11_parse_data_bits(&databits, data);
    ERR_CHECK_OR_GOTO(ret, error);

    lastReading = *data;
error:
    return ret;
}
