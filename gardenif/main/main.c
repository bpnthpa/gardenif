#include <stdio.h>

#include "driver/gpio.h"
#include "freertos/FreeRTOS.h"
#include "freertos/timers.h"
#include "esp_http_server.h"
#include "esp_log.h"

#include "led.h"
#include "wifi.h"
#include "webserver.h"
#include "dht11.h"

/******************************************
 *
 */
/* A simple example that demonstrates using websocket echo server
 */
static const char *TAG = "dht11";
led_handle_t led_handle;
/*
 * This handler echos back the received ws data
 * and triggers an async send if certain message received
 */
/*******************************************/

void app_main(void)
{
    /*led_config_t led_conf = {
        .pin = GPIO_NUM_23,
    };
    led_handle = NULL;
    led_new(&led_conf, &led_handle);
    wifi_connect();
    webserver_ws_start(80, "/wsecho", echo_handler);
    */
    dht11_config_t dht11_conf = {
        .pin = GPIO_NUM_22,
    };

    dht11_handle_t dht11;
    dht11_init(&dht11_conf, &dht11);
    dht11_data_t dht11data = {0, 0};
    while (1)
    {
        vTaskDelay(2000 / portTICK_PERIOD_MS);
        ESP_LOGI(TAG, "%s", esp_err_to_name(dht11_read(&dht11, &dht11data)));
        ESP_LOGI(TAG, "humidity:%f, temperature:%f", dht11data.humidity, dht11data.temperature);
    }
}
