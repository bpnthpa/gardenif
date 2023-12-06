#pragma once

#ifdef __cplusplus
extern "C"
{
#endif

    esp_err_t webserver_ws_start(uint16_t port, const char *uri, void *handler);
    esp_err_t webserver_ws_stop(void);

#ifdef __cplusplus
}
#endif