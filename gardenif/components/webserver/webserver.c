#include <esp_log.h>
#include <esp_http_server.h>

#include "webserver.h"

static const char *TAG = "webserver";
static httpd_handle_t ws_server;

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

esp_err_t webserver_ws_start(uint16_t port, const char *uri, void *handler)
{
    ws_server = NULL;
    httpd_config_t config = HTTPD_DEFAULT_CONFIG();
    if (port > 0)
    {
        config.server_port = port;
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
    httpd_uri_t ws = {
        .uri = uri,
        .method = HTTP_GET,
        .handler = handler, // add socket handler here
        .user_ctx = NULL,
        .is_websocket = true,
    };

    ESP_LOGI(TAG, "Registering URI handlers");
    ret = httpd_register_uri_handler(ws_server, &ws);
    if (ret != ESP_OK)
    {
        ESP_LOGI(TAG, "Registering URI handlers");
    }
    return ret;
}
