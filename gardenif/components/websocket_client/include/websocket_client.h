
typedef esp_websocket_client_handle_t ws_client_handle_s;

typedef ws_client_handle_s *ws_client_handle_t;

esp_err_t ws_client_start(const char *uri);