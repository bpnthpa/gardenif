#include <stdio.h>

#include "driver/gpio.h"
#include "freertos/FreeRTOS.h"
#include "freertos/timers.h"

#include "dht22.h"

void app_main(void)
{
    dht22_config_t dht22_conf = {GPIO_NUM_22};
    dht22_handle_t dht22 = {-1};
    dht22_init(&dht22_conf, &dht22);
    dht22_data_t dht22_data = {0, 0};
    vTaskDelay(2000 / portTICK_PERIOD_MS);
    dht22_read(&dht22, &dht22_data);
    printf("humidity: %f, temperature: %f\n", dht22_data.humidity, dht22_data.temperature);
}
