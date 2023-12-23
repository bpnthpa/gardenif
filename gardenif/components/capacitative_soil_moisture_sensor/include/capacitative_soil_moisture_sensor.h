#pragma once

#include "esp_err.h"

#ifdef __cplusplus
extern "C"
{
#endif

    typedef struct csms_config_s csms_config_t;

    typedef struct csms_handle_s csms_handle_t;

    typedef struct csms_data_s csms_data_t;

    esp_err_t csms_init(csms_config_t *, csms_handle_t *);
    esp_err_t csms_read(csms_handle_t *, csms_data_t *);

#ifdef __cplusplus
}
#endif
