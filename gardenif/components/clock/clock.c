#include <stdio.h>
#include <sys/time.h>
#include "esp_log.h"
#include "esp_netif_sntp.h"

#include "clock.h"

#define ESP_SET_CHECK_LOG_GOTO(ret, func, msg, label) \
    {                                                 \
        ret = func;                                   \
        if (ret != ESP_OK)                            \
        {                                             \
            ESP_LOGE(TAG, msg);                       \
            goto label;                               \
        }                                             \
    }

#define ESP_SETRET_CHECK_LOG_GOTOERROR(func, msg) \
    {                                             \
        ret = func;                               \
        if (ret != ESP_OK)                        \
        {                                         \
            ESP_LOGE(TAG, msg);                   \
            goto error;                           \
        }                                         \
    }

static const char *TAG = "CLOCK";

struct clock_time_s
{
    long int unixtime;
    struct timeval tv;
};

esp_err_t clock_init(void)
{
    esp_err_t ret;
    esp_sntp_config_t config = ESP_NETIF_SNTP_DEFAULT_CONFIG(CLOCK_DEFAULT_NTP_SERVER);
    ESP_SETRET_CHECK_LOG_GOTOERROR(esp_netif_sntp_init(&config), "sntp init failed");
    ESP_SETRET_CHECK_LOG_GOTOERROR(esp_netif_sntp_sync_wait(pdMS_TO_TICKS(10000)), "sntp sync wait failed, failed update within 10s timeout");

error:
    ESP_LOGE(TAG, "clock_init had some errors");
    return ret;
}

esp_err_t clock_get_unixtime(clock_time_t *clock_time)
{
    esp_err_t ret = ESP_OK;

    if (gettimeofday(&(clock_time->tv), NULL) == -1)
    {
        ESP_LOGE(TAG, "gettimeofday failed");
        ret = ESP_FAIL;
        goto error;
    }

    clock_time->unixtime = (clock_time->tv).tv_sec;

error:
    return ret;
}
