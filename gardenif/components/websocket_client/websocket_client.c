#include <stdio.h>
#include "esp_websocket_client.h"

#include "websocket_client.h"

esp_err_t websocket_client_start(const char *ws_uri_with_port, esp_event_handler_t ws_event_handler, void *ws_events_handler_arg)
{
    esp_websocket_client_config_t conf = {
        .uri = CONFIG_ESP_WS_URI};
    return ESP_OK;
}