/**
 * 5.1k pull up resistor on the sensor input needed
 * SEQUENCE::
 * Start signal: MCU pulls low, waits 18 ms, pulls up, waits 20-40 us
 * Response signal: DHT pulls low, waits 80 us, DHT pulls high, waits 80 us,
 * Data signal: DHL pulls low, waits 50 us, pulls high for 26-27 us if 0, 70 us if 1
 * last bit: DHT pulls down, waits for 50 us, resistor pulls up
 *
 * DATA FORMAT::
 * 40 bits
 * 5 bytes: humidity(integral,decimal), temperature(integral, decimal), checksum
 * |RH_i|RH_d|T_i|T_d|CS| where checksum, CS  = (RH_i+RH_d+T_i+T_d) | 0xFF(last 8 LSB)
 *
 **/

#pragma once

#include <stdint.h>
#include "esp_err.h"

#define DHT_PERIOD_SAMPLING_US 2  // us
#define DHT_PERIOD_TIMEOUT_US 100 // us
#define DHT_N_SAMPLES_TIMEOUT (PERIOD_TIMEOUT / PERIOD_SAMPLING)

#ifdef __cplusplus
extern "C"
{
#endif

    typedef struct dht11_config_s
    {
        uint8_t pin;
    } dht11_config_t;

    typedef struct dht11_handle_s
    {
        uint8_t pin;
    } dht11_handle_t;

    typedef struct dht11_data_s
    {
        float humidity;
        float temperature;
    } dht11_data_t;

    esp_err_t dht11_init(dht11_config_t *, dht11_handle_t *);
    esp_err_t dht11_read(dht11_handle_t *, dht11_data_t *);

#ifdef __cplusplus
}
#endif
