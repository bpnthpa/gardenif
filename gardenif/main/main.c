#include <stdio.h>

#include "driver/gpio.h"
#include "freertos/FreeRTOS.h"
#include "freertos/timers.h"
#include "esp_log.h"

#include "capacitative_soil_moisture_sensor.h"
#include "dht22.h"
#include "relay.h"
#include "water_level_sensor.h"
#include "wifi.h"

#define TAG "GARDENIF"
#define ESP_CHECK_GOTO_ON_ERROR(func, label) \
    {                                        \
        ret = func;                          \
        if (ret != ESP_OK)                   \
            goto label;                      \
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

    wls_config_t wls_config = {.pin = PIN_WLS};
    wls_handle_t wls_handle;
    ESP_CHECK_GOTO_ON_ERROR(wls_init(&wls_config, &wls_handle), error);
    wls_data_t wls_data;

    wifi_connect();

    return;

error:
    ESP_LOGE(TAG, "error : %s", esp_err_to_name(ret));
    return;
}