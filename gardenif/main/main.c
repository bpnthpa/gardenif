#include <stdio.h>

#include "driver/gpio.h"
#include "freertos/FreeRTOS.h"
#include "freertos/timers.h"
#include "esp_http_server.h"
#include "esp_log.h"
#include "wifi.h"

#include "led.h"
#include "dht22.h"
#include "capacitative_soil_moisture_sensor.h"
#include "webserver.h"

#define ESP_ERR_GOTO(func, message, label) \
    {                                      \
        ret = func;                        \
        if (ret != ESP_OK)                 \
        {                                  \
            ESP_LOGE(TAG, message);        \
            goto label;                    \
        }                                  \
    }
#define ESP_ERR_GOTO_ERROR(func, message) ESP_ERR_GOTO(func, message, error)

static const char *TAG = "gardenif";

led_handle_t led_handle;
dht22_handle_t dht22_handle;
csms_handle_t csms_handle;

static esp_err_t echo_handler(httpd_req_t *req)
{
    esp_err_t ret = ESP_OK;
    if (req->method == HTTP_GET)
    {
        ESP_LOGI(TAG, "Handshake done, the new connection was opened");
        return ESP_OK;
    }
    httpd_ws_frame_t ws_pkt;
    ESP_ERR_GOTO(webserver_ws_receive_frame(req, &ws_pkt), "webserver_ws_receive_frame", error);
    ESP_LOGI(TAG, "Packet type: %d", ws_pkt.type);
    if (ws_pkt.type == HTTPD_WS_TYPE_TEXT)
    {
        char msg[512];
        if (ws_pkt.payload == NULL)
        {
            sprintf(msg, "SERVER: Empty string received");
        }
        else if (strcmp((char *)ws_pkt.payload, "LED OFF") == 0)
        {
            ESP_ERR_GOTO_ERROR(led_write(led_handle, 0), "led_write 0");
            goto sendledstate;
        }
        else if (strcmp((char *)ws_pkt.payload, "LED ON") == 0)
        {
            ESP_ERR_GOTO_ERROR(led_write(led_handle, 1), "led_write 1");
            goto sendledstate;
        }
        else if (strcmp((char *)ws_pkt.payload, "LED STATE") == 0)
        {
        sendledstate:
            uint8_t level = -1;
            ESP_ERR_GOTO_ERROR(led_read(led_handle, &level), "led_read");
            switch (level)
            {
            case 0:
                sprintf(msg, "LED OFF");
                break;
            case 1:
                sprintf(msg, "LED ON");
                break;
            default:
                sprintf(msg, "LED ?");
                break;
            }
        }
        else if (strcmp((char *)ws_pkt.payload, "DHT STATE") == 0)
        {
            dht22_data_t dht22_data;
            ESP_ERR_GOTO_ERROR(dht22_read(&dht22_handle, &dht22_data), "dht22_read");
            sprintf(msg, "RELATIVE_HUMIDITY: %f, TEMPERATURE: %f", dht22_data.humidity, dht22_data.temperature);
        }
        else if (strcmp((char *)ws_pkt.payload, "SOIL STATE") == 0)
        {
            csms_data_t csms_data;
            ESP_ERR_GOTO_ERROR(csms_read(&csms_handle, &csms_data), "csms_read");
            sprintf(msg, "RAW: %d, CALIBRATED: %d", csms_data.raw, csms_data.calibrated);
        }
        else
        {
            sprintf(msg, "UNKNOWN COMMAND");
        }
        ESP_ERR_GOTO_ERROR(webserver_ws_send_message(req, &ws_pkt, msg), "websocket send");
    }
    return ret;
error:
    ESP_LOGE(TAG, "websocket handle failed with %s", esp_err_to_name(ret));
    return ret;
}
/*******************************************/

void app_main(void)
{
    led_config_t led_conf = {
        .pin = GPIO_NUM_4,
    };
    led_new(&led_conf, &led_handle);

    dht22_config_t dht22_conf = {
        .pin = GPIO_NUM_18,
    };
    dht22_init(&dht22_conf, &dht22_handle);

    csms_config_t csms_conf = {
        .pin = GPIO_NUM_34,
    };
    csms_init(&csms_conf, &csms_handle);

    wifi_connect();
    webserver_ws_start(80, "/wsecho", echo_handler);
}
