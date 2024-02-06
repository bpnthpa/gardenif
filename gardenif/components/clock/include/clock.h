#pragma once

#ifdef __cplusplus
extern "C"
{
#endif

#include "esp_err.h"

#define CLOCK_DEFAULT_NTP_SERVER CONFIG_ESP_CLOCK_NTP_SERVER

    typedef struct clock_time_s clock_time_t;

    esp_err_t clock_init(void);
    esp_err_t clock_get_unixtime(clock_time_t *);

#ifdef __cplusplus
}
#endif