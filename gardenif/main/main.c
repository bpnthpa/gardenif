#include <stdio.h>

#include "driver/gpio.h"
#include "freertos/FreeRTOS.h"
#include "freertos/timers.h"
#include "esp_http_server.h"
#include "esp_log.h"

#include "led.h"
#include "wifi.h"
#include "webserver.h"

/******************************************
 *
 */
/* A simple example that demonstrates using websocket echo server
 */
static const char *TAG = "ws_echo_server";

/*
 * Structure holding server handle
 * and internal socket fd in order
 * to use out of request send
 */
struct async_resp_arg
{
    httpd_handle_t hd;
    int fd;
};

/*
 * async send function, which we put into the httpd work queue
 */
static void ws_async_send(void *arg)
{
    static const char *data = "Async data";
    struct async_resp_arg *resp_arg = arg;
    httpd_handle_t hd = resp_arg->hd;
    int fd = resp_arg->fd;
    httpd_ws_frame_t ws_pkt;
    memset(&ws_pkt, 0, sizeof(httpd_ws_frame_t));
    ws_pkt.payload = (uint8_t *)data;
    ws_pkt.len = strlen(data);
    ws_pkt.type = HTTPD_WS_TYPE_TEXT;

    httpd_ws_send_frame_async(hd, fd, &ws_pkt);
    free(resp_arg);
}

static esp_err_t trigger_async_send(httpd_handle_t handle, httpd_req_t *req)
{
    struct async_resp_arg *resp_arg = malloc(sizeof(struct async_resp_arg));
    if (resp_arg == NULL)
    {
        return ESP_ERR_NO_MEM;
    }
    resp_arg->hd = req->handle;
    resp_arg->fd = httpd_req_to_sockfd(req);
    esp_err_t ret = httpd_queue_work(handle, ws_async_send, resp_arg);
    if (ret != ESP_OK)
    {
        free(resp_arg);
    }
    return ret;
}

/*
 * This handler echos back the received ws data
 * and triggers an async send if certain message received
 */
static esp_err_t echo_handler(httpd_req_t *req)
{
    esp_err_t ret;
    if (req->method == HTTP_GET)
    {
        ESP_LOGI(TAG, "Handshake done, the new connection was opened");
        return ESP_OK;
    }
    httpd_ws_frame_t ws_pkt;
    ret = webserver_ws_receive(&ws_pkt, req);
    if (ret != ESP_OK)
    {
        ESP_LOGE(TAG, "webserver_ws_receive failed with %d", ret);
        return ret;
    }
    ESP_LOGI(TAG, "Packet type: %d", ws_pkt.type);
    if (ws_pkt.type == HTTPD_WS_TYPE_TEXT &&
        strcmp((char *)ws_pkt.payload, "Trigger async") == 0)
    {
        //free(buf);
        return webserver_ws_async_send_message(req, "my async message");
    }

    //ret = httpd_ws_send_frame(req, &ws_pkt);
    ret = webserver_ws_send_message(&ws_pkt, req, "my message");
    if (ret != ESP_OK)
    {
        ESP_LOGE(TAG, "webserver_ws_send_message failed with %d", ret);
    }
    //free(buf);
    return ret;
}
/*******************************************/

void app_main(void)
{
    led_config_t led_conf = {
        .pin = GPIO_NUM_23,
    };
    led_handle_t led_handle = NULL;
    led_new(&led_conf, &led_handle);
    wifi_connect();
    webserver_ws_start(80, "/wsecho", echo_handler);
    while (1)
    {
        led_write(led_handle, 1);
        vTaskDelay(1000 / portTICK_PERIOD_MS);
        led_write(led_handle, 0);
        vTaskDelay(1000 / portTICK_PERIOD_MS);
    }
}
