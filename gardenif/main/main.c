#include <stdio.h>

#include "driver/gpio.h"
#include "freertos/FreeRTOS.h"
#include "freertos/timers.h"
#include "esp_log.h"
#include "esp_event_base.h"

#include "capacitative_soil_moisture_sensor.h"
#include "dht22.h"
#include "relay.h"
#include "water_level_sensor.h"
#include "wifi.h"
#include "websocket_client.h"
#include "clock.h"

#define TAG "GARDENIF"
#define ESP_CHECK_GOTO_ON_ERROR(func, label) \
    {                                        \
        ret = func;                          \
        if (ret != ESP_OK)                   \
            goto label;                      \
    }

#define ESP_CHECK_OR_ERROR(func) \
    {                            \
        ret = func;              \
        if (ret != ESP_OK)       \
            goto error;          \
    }

/**
 * Gardenif
 * Components:
 *      Soil moisture sensor (csms)
 *      Temperature and humidity sensor (dht22)
 *      Water motor (relay)
 *      Water level sensor (wls)
 *
 */

/**Pin Definitions*/
#define PIN_CSMS GPIO_NUM_34  // soil moisture sensor pin
#define PIN_DHT22 GPIO_NUM_18 // Temerature and humidity sensor pin
#define PIN_RELAY GPIO_NUM_4  // Water motor relay pin
#define PIN_WLS GPIO_NUM_33   // Water level sensor pin

void ws_event_handler(void *event_handler_arg, esp_event_base_t event_base, int32_t event_id, void *event_data)
{
}

void app_main(void)
{
    esp_err_t ret;

    csms_config_t csms_config = {.pin = PIN_CSMS};
    csms_handle_t csms_handle;
    ESP_CHECK_GOTO_ON_ERROR(csms_init(&csms_config, &csms_handle), error);
    csms_data_t csms_data;

    dht22_config_t dht22_config = {.pin = PIN_DHT22};
    dht22_handle_t dht22_handle;
    ESP_CHECK_GOTO_ON_ERROR(dht22_init(&dht22_config, &dht22_handle), error);
    dht22_data_t dht22_data;

    relay_config_t relay_config = {.pin = PIN_RELAY};
    relay_handle_t relay_handle;
    ESP_CHECK_GOTO_ON_ERROR(relay_init(&relay_config, &relay_handle), error);
    relay_data_t relay_data;

    wls_config_t wls_config = {.pin = PIN_WLS};
    wls_handle_t wls_handle;
    ESP_CHECK_GOTO_ON_ERROR(wls_init(&wls_config, &wls_handle), error);
    wls_data_t wls_data;

    ESP_CHECK_GOTO_ON_ERROR(wifi_connect(), error);

    ESP_CHECK_GOTO_ON_ERROR(clock_init(), error);
    clock_data_t clock_data;

    ws_client_handle_t ws_client_handle;
    websocket_client_start(CONFIG_WEBSOCKET_URI, ws_event_handler, (void *)0, &ws_client_handle);

    char msg[256];
    while (1)
    {
        vTaskDelay(1000 / portTICK_PERIOD_MS);

        // data format
        // device;<token>;update;<unixtime>;<pump>;<soilmoisture>;<waterlevel>;<temperature>;<humidity>

        ESP_CHECK_OR_ERROR(clock_get_unixtime(&clock_data));
        ESP_CHECK_OR_ERROR(relay_read(relay_handle, &relay_data));
        ESP_CHECK_OR_ERROR(csms_read(&csms_handle, &csms_data));
        ESP_CHECK_OR_ERROR(wls_read(&wls_handle, &wls_data));
        ESP_CHECK_OR_ERROR(dht22_read(&dht22_handle, &dht22_data));

        /*sprintf(
            msg,
            "device;%s;update;%ld;%d;%f;%f;%f,%f",
            CONFIG_GARDENIF_SECRET_DEVICE_TOKEN,
            clock_data.unixtime,
            relay_data,
            1.0 * csms_data.calibrated / 4096 * 100,
            1.0 * wls_data.calibrated / 4096 * 100,
            dht22_data.temperature,
            dht22_data.humidity);*/
    }

    websocket_client_send_message(&ws_client_handle, msg, sprintf(msg, "device;%s;update;%ld;%d;%f;%f;%f,%f", CONFIG_GARDENIF_SECRET_DEVICE_TOKEN, clock_data.unixtime, relay_data, 1.0 * csms_data.calibrated / 4096 * 100, 1.0 * wls_data.calibrated / 4096 * 100, dht22_data.temperature, dht22_data.humidity));
    return;

error:
    ESP_LOGE(TAG, "error : %s", esp_err_to_name(ret));
    return;
}