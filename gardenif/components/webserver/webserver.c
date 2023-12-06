#include <esp_log.h>
#include <esp_http_server.h>
#include "esp_wifi.h"

#include "webserver.h"

static const char *TAG = "webserver";
static httpd_handle_t ws_server;
static httpd_uri_t ws;
static uint16_t ws_port;
static const char *ws_uri;
static void *ws_handler;

esp_err_t start_webserver_ws()
{
    httpd_config_t config = HTTPD_DEFAULT_CONFIG();
    if (ws_port > 0)
    {
        config.server_port = ws_port;
    }

    // Start the httpd server
    ESP_LOGI(TAG, "Starting server on port: '%d'", config.server_port);
    esp_err_t ret = httpd_start(&ws_server, &config);
    if (ret != ESP_OK)
    {
        ESP_LOGI(TAG, "Error starting server!");
        ws_server = NULL;
        return ret;
    }
    // Registering the ws handler
    ws.uri = ws_uri;
    ws.method = HTTP_GET;
    ws.handler = ws_handler; // add socket handler here
    ws.user_ctx = NULL;
    ws.is_websocket = true;

    ESP_LOGI(TAG, "Registering URI handlers");
    ret = httpd_register_uri_handler(ws_server, &ws);
    if (ret != ESP_OK)
    {
        ESP_LOGI(TAG, "Registering URI handlers");
    }
    return ret;
}

esp_err_t webserver_ws_stop()
{
    // Stop the httpd server
    esp_err_t ret = httpd_stop(ws_server);
    if (ret == ESP_OK)
    {
        ws_server = NULL;
        return ret;
    }
    ESP_LOGI(TAG, "Error stopping server!");
    return ret;
}

static void connect_handler(void *arg, esp_event_base_t event_base, int32_t event_id, void *event_data)
{
    if (ws_server == NULL)
    {
        ESP_LOGI(TAG, "Starting webserver");
        start_webserver_ws();
    }
}

static void disconnect_handler(void *arg, esp_event_base_t event_base, int32_t event_id, void *event_data)
{
    if (ws_server)
    {
        ESP_LOGI(TAG, "Stopping webserver");
        webserver_ws_stop();
    }
}

esp_err_t webserver_ws_start(uint16_t port, const char *uri, void *handler)
{
    ws_server = NULL;
    ws_port = port;
    ws_uri = uri;
    ws_handler = handler;

    ESP_ERROR_CHECK(esp_event_handler_register(IP_EVENT, IP_EVENT_STA_GOT_IP, &connect_handler, NULL));
    ESP_ERROR_CHECK(esp_event_handler_register(WIFI_EVENT, WIFI_EVENT_STA_DISCONNECTED, &disconnect_handler, NULL));

    return start_webserver_ws();
}
