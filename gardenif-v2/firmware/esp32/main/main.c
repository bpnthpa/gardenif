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

#define ESP_CHECK_OR_ERROR(func, msg) \
    {                                 \
        ret = func;                   \
        if (ret != ESP_OK)            \
        {                             \
            ESP_LOGE(TAG, msg);       \
            goto error;               \
        }                             \
    }

#define ESP_CHECK_OR_CONTINUE(func, msg) \
    {                                    \
        ret = func;                      \
        if (ret != ESP_OK)               \
        {                                \
            ESP_LOGE(TAG, msg);          \
            continue;                    \
        }                                \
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

#define log_error_if_nonzero(message, error_code)                      \
    {                                                                  \
        if (error_code != 0)                                           \
        {                                                              \
            ESP_LOGE(TAG, "Last error %s: 0x%x", message, error_code); \
        }                                                              \
    }

bool isAuthorized = false;
bool isConnected = false;

static void ws_event_handler(void *handler_args, esp_event_base_t base, int32_t event_id, void *event_data)
{

    esp_websocket_event_data_t *data = (esp_websocket_event_data_t *)event_data;
    switch (event_id)
    {
    case WEBSOCKET_EVENT_CONNECTED:
        ESP_LOGI(TAG, "WEBSOCKET_EVENT_CONNECTED");
        isConnected = true;
        break;
    case WEBSOCKET_EVENT_DISCONNECTED:
        ESP_LOGI(TAG, "WEBSOCKET_EVENT_DISCONNECTED");
        isConnected = false;
        isAuthorized = false;

        log_error_if_nonzero("HTTP status code", data->error_handle.esp_ws_handshake_status_code);
        if (data->error_handle.error_type == WEBSOCKET_ERROR_TYPE_TCP_TRANSPORT)
        {
            log_error_if_nonzero("reported from esp-tls", data->error_handle.esp_tls_last_esp_err);
            log_error_if_nonzero("reported from tls stack", data->error_handle.esp_tls_stack_err);
            log_error_if_nonzero("captured as transport's socket errno", data->error_handle.esp_transport_sock_errno);
        }

        break;
    case WEBSOCKET_EVENT_DATA:
        ESP_LOGI(TAG, "WEBSOCKET_EVENT_DATA");
        ESP_LOGI(TAG, "Received opcode=%d", data->op_code);
        if (data->op_code == 0x08 && data->data_len == 2)
        {
            ESP_LOGW(TAG, "Received closed message with code=%d", 256 * data->data_ptr[0] + data->data_ptr[1]);
        }
        else
        {
            ESP_LOGW(TAG, "Received=%.*s", data->data_len, (char *)data->data_ptr);
        }

        ESP_LOGW(TAG, "Total payload length=%d, data_len=%d, current payload offset=%d\r\n", data->payload_len, data->data_len, data->payload_offset);
        break;
    case WEBSOCKET_EVENT_ERROR:
        ESP_LOGI(TAG, "WEBSOCKET_EVENT_ERROR");
        log_error_if_nonzero("HTTP status code", data->error_handle.esp_ws_handshake_status_code);
        if (data->error_handle.error_type == WEBSOCKET_ERROR_TYPE_TCP_TRANSPORT)
        {
            log_error_if_nonzero("reported from esp-tls", data->error_handle.esp_tls_last_esp_err);
            log_error_if_nonzero("reported from tls stack", data->error_handle.esp_tls_stack_err);
            log_error_if_nonzero("captured as transport's socket errno", data->error_handle.esp_transport_sock_errno);
        }

        break;
    }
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
    ESP_CHECK_GOTO_ON_ERROR(websocket_client_start(CONFIG_WEBSOCKET_URI, ws_event_handler, (void *)0, &ws_client_handle), error);

    char msg[256];
    /*sprintf(msg, "device;auth;%s", CONFIG_GARDENIF_SECRET_DEVICE_TOKEN);
    ESP_LOGI(TAG, "%s", msg);
    websocket_client_send_message(&ws_client_handle, msg, strlen(msg));
    */

    while (1)
    {
        if (!isConnected)
        {
            continue;
        }
        if (!isAuthorized)
        {
            sprintf(msg, "device;auth;%s", CONFIG_GARDENIF_SECRET_DEVICE_TOKEN);
            ESP_LOGI(TAG, "%s", msg);
            websocket_client_send_message(&ws_client_handle, msg, strlen(msg));
            vTaskDelay(1 * 1000 / portTICK_PERIOD_MS);
            isAuthorized = isConnected;
            continue;
        }
        vTaskDelay(1 * 1000 / portTICK_PERIOD_MS);

        // data format
        // device;<token>;update;<unixtime>;<pump>;<soilmoisture>;<waterlevel>;<temperature>;<humidity>

        ESP_CHECK_OR_CONTINUE(clock_get_unixtime(&clock_data), "clock data");
        ESP_CHECK_OR_CONTINUE(relay_read(relay_handle, &relay_data), "relay data");
        ESP_CHECK_OR_CONTINUE(csms_read(&csms_handle, &csms_data), "csms data");
        ESP_CHECK_OR_CONTINUE(wls_read(&wls_handle, &wls_data), "wls data");
        ESP_CHECK_OR_CONTINUE(dht22_read(&dht22_handle, &dht22_data), "dht22 data");

        sprintf(
            msg,
            "sensorData;%ld;%d;%f;%f;%f;%f",
            clock_data.unixtime,
            relay_data,
            100.0 - 1.0 * csms_data.calibrated / 4096 * 100,
            1.0 * wls_data.calibrated / 4096 * 100,
            dht22_data.temperature,
            dht22_data.humidity);

        ESP_LOGI(TAG, "%s", msg);
        websocket_client_send_message(&ws_client_handle, msg, strlen(msg));
    }
    return;

error:
    ESP_LOGE(TAG, "error : %s", esp_err_to_name(ret));
    return;
}