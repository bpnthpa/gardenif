# 1. Table of Contents
- [1. Table of Contents](#1-table-of-contents)
- [2. Revision History](#2-revision-history)
- [3. Introduction](#3-introduction)
  - [3.1. Purpose](#31-purpose)
  - [3.2. Document Conventions](#32-document-conventions)
  - [3.3. Intended Audience and Reading Suggestions](#33-intended-audience-and-reading-suggestions)
  - [3.4. Product Scope](#34-product-scope)
  - [3.5. References](#35-references)
- [4. Overall Description](#4-overall-description)
  - [4.1. Product Perspective](#41-product-perspective)
  - [4.2. Product Functions](#42-product-functions)
    - [UC-U-1: connect to wifi and open websocket for messaging interface](#uc-u-1-connect-to-wifi-and-open-websocket-for-messaging-interface)
      - [Description: The board connects to the specified wifi and opens a websocket and handle messages.](#description-the-board-connects-to-the-specified-wifi-and-opens-a-websocket-and-handle-messages)
    - [UC-U-2: control and monitor led through websocket](#uc-u-2-control-and-monitor-led-through-websocket)
      - [Description: A user should be able to control and monitor the connected led through the websocket interface opened by the board over wifi.](#description-a-user-should-be-able-to-control-and-monitor-the-connected-led-through-the-websocket-interface-opened-by-the-board-over-wifi)
    - [UC-U-3 monitor DHT22 sensor reading](#uc-u-3-monitor-dht22-sensor-reading)
      - [Description: A uuser should be able to ask for the current reading from the DHT22 sensor reading](#description-a-uuser-should-be-able-to-ask-for-the-current-reading-from-the-dht22-sensor-reading)
    - [UC-U-4 monitor capacitative soil moisture sensor](#uc-u-4-monitor-capacitative-soil-moisture-sensor)
      - [Description: A uuser should be able to ask for the current reading from the soil moisture sensor reading](#description-a-uuser-should-be-able-to-ask-for-the-current-reading-from-the-soil-moisture-sensor-reading)
  - [4.3. User Classes and Characteristics](#43-user-classes-and-characteristics)
  - [4.4. Operating Environment](#44-operating-environment)
  - [4.5. Design and Implementation Constraints](#45-design-and-implementation-constraints)
  - [4.6. User Documentation](#46-user-documentation)
  - [4.7. Assumptions and Dependencies](#47-assumptions-and-dependencies)
- [5. External Interface Requirements](#5-external-interface-requirements)
  - [5.1. User Interfaces](#51-user-interfaces)
  - [5.2. Hardware Interfaces](#52-hardware-interfaces)
  - [5.3. Software Interfaces](#53-software-interfaces)
  - [5.4. Communications Interfaces](#54-communications-interfaces)
- [6. System Features](#6-system-features)
  - [6.1 Led(Later relay)](#61-ledlater-relay)
    - [6.1.1 : User successfully sets led](#611--user-successfully-sets-led)
    - [6.1.2: User cannot set led because gpio pin could not be set](#612-user-cannot-set-led-because-gpio-pin-could-not-be-set)
    - [6.1.3: User asks current led state](#613-user-asks-current-led-state)
  - [6.2 Temperature and Humidity](#62-temperature-and-humidity)
    - [6.2.1: User asks for current temperature and humidity reading](#621-user-asks-for-current-temperature-and-humidity-reading)
  - [6.3 Soil moisture reading](#63-soil-moisture-reading)
    - [6.3.1: User asks for current soil moisture reading](#631-user-asks-for-current-soil-moisture-reading)
- [7. Other Nonfunctional Requirements](#7-other-nonfunctional-requirements)
  - [7.1. Performance Requirements](#71-performance-requirements)
  - [7.2. Safety Requirements](#72-safety-requirements)
  - [7.3. Security Requirements](#73-security-requirements)
  - [7.4. Software Quality Attributes](#74-software-quality-attributes)
  - [7.5. Business Rules](#75-business-rules)
- [8. Other Requirements](#8-other-requirements)
- [9. Appendix A: Glossary](#9-appendix-a-glossary)
- [10. Appendix B: Analysis Models](#10-appendix-b-analysis-models)
- [11. Appendix C: To Be Determined List](#11-appendix-c-to-be-determined-list)

# 2. Revision History
| Name                 | Date       | Reason for Changes                      | version |
| -------------------- | ---------- | --------------------------------------- | ------- |
| Led                  | 2023/12/04 | added led as component                  | 0.1     |
| DHT22                | 2023/12/21 | added dht22 as component                | 0.2     |
| Soil moisture sensor |            | added soil moisture sensor as component | 0.3     |


# 3. Introduction
## 3.1. Purpose	
The purpose of this document is to describe the Gardenif gardening system. It describes the system, explains the design, the use cases, the features along with constraints to the system and assumptions undertaken.
## 3.2. Document Conventions
	
## 3.3. Intended Audience and Reading Suggestions	
This document is mainly aimed at users that wish to use the system for their own gardens and at developers that wish to design a similar system or improve on the current system as well as understand the usage of esp-idf api to exploit board features available. The esp-idf api have been wrapped in easier to use libraries/drivers as components so that users can use individual components in their own projects.
## 3.4. Product Scope
The system is a gardening system that can be used to control an led on or off over wifi. This led is a substitution for relay that will later control water pump that waters a garden. In addition to led, the system also gives information about the current humidity and temperature retreived from the connected dht22 sensor and also the soil moisture value reteived from the capacitative soil moisture sensor v2.
## 3.5. References
+ [IEEE SRS Template](https://web.cs.dal.ca/~hawkey/3130/srs_template-ieee.doc)

# 4. Overall Description	
## 4.1. Product Perspective	
It is a system that uses the built-in wifi capability of esp32 board to create a web server that connects to wifi and opens a websocket where clients can connect and send messages to control the connected led and also know its status. The clients, using same websocket interface, can ask for the readings from the connected DHT11 Temperature and Humidity Module and the soil moisture sensor module.
## 4.2. Product Functions
### UC-U-1: connect to wifi and open websocket for messaging interface
#### Description: The board connects to the specified wifi and opens a websocket and handle messages.
|                   |                                                                         |
| ----------------- | ----------------------------------------------------------------------- |
| wifi.connect      | system should be connected to the specified ssid                        |
| wifi.reconnect    | if the connection drops, the system should reconnect to the wifi        |
| websocket.open    | system should open websocket port once connected to the wifi            |
| websocket.receive | system should receive messages through websocket and handle the message |
| websocket.send    | system should send reply once the received message is handled           |
### UC-U-2: control and monitor led through websocket
#### Description: A user should be able to control and monitor the connected led through the websocket interface opened by the board over wifi.
 |             |                                                                                                                                        |
 | ----------- | -------------------------------------------------------------------------------------------------------------------------------------- |
 | led.on      | client sends led on message, system turns on the led, system reads the led status(on/off), system sends the status message to client   |
 | led.off     | client sends led off message, system turns off the led, system reads the led status(on/off), system sends the status message to client |
 | led.monitor | client sends led status message, system reads the current led status, system sends the status message to client                        |
### UC-U-3 monitor DHT22 sensor reading
#### Description: A uuser should be able to ask for the current reading from the DHT22 sensor reading
 |               |                                                                                                                                                                                           |
 | ------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
 | dht22.monitor | client send dht status message, system reads the dht sensor, system parses the reading to the relative hiumidity and temperature value, system sends the values as message back to client |
### UC-U-4 monitor capacitative soil moisture sensor
#### Description: A uuser should be able to ask for the current reading from the soil moisture sensor reading
 |              |                                                                                                                                                                     |
 | ------------ | ------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
 | csms.monitor | client send csms status message, system reads the csms sensor, system parses the reading to the relative moisture, system sends the value as message back to client |

## 4.3. User Classes and Characteristics	
 | User Class | Description                                                                         |
 | ---------- | ----------------------------------------------------------------------------------- |
 | User       | controls led and monitors sensor connected to the board over wifi through websocket |
 | Programmer | that wants to use the code to create their own project                              |
## 4.4. Operating Environment	
The code was developed using ESP-32 Dev Kit 01 board.
## 4.5. Design and Implementation Constraints	
The system is developed using esp-idf.
## 4.6. User Documentation	
## 4.7. Assumptions and Dependencies
+ The users system needs esp-idf installed to build and flash the board.
+ The user has wifi connection.
+ The user has board and the sensors available.
# 5. External Interface Requirements
## 5.1. User Interfaces	
| UI   | Description                                        |
| ---- | -------------------------------------------------- |
| UI-1 | websocket messages to control led and read sensors |
## 5.2. Hardware Interfaces	
- esp32 board Devkit 01
- usb cable
- led
- jumper wires
- breadboard
- resitors
- DHT22 Sensor module
-  capacitative soil moisture sensor
## 5.3. Software Interfaces
- ESP-IDF 5.1.2(stable)
## 5.4. Communications Interfaces
- USB for UART connection to board
- GPIO pins and wires for bit banging
# 6. System Features	
## 6.1 Led(Later relay)
### 6.1.1 : User successfully sets led
|                |                                                                               |
| -------------- | ----------------------------------------------------------------------------- |
| Precondition   | Board is connected to wifi and client is connected to board thorugh websocket |
| 1.             | User sends LED <state>                                                        |
| 2.             | System sets the gpio connected pin to the <state>                             |
| 3.             | System reads the gpio state                                                   |
| 4.             | System sends the LED <state> message                                          |
| Post condition | Led is set to the <state> and client receives the current led state message   |

### 6.1.2: User cannot set led because gpio pin could not be set
|                |                                                                                         |
| -------------- | --------------------------------------------------------------------------------------- |
| Precondition   | Board is connected to wifi and client is connected to board thorugh websocket           |
| 1.             | User sends LED <state>                                                                  |
| 2.             | System could not set the gpio connected pin to the <state>                              |
| 3.             | System reads the gpio state                                                             |
| 4.             | System sends the LED <state> message                                                    |
| Post condition | Led is not set to the <state> but client receives the correct current led state message |

### 6.1.3: User asks current led state
|                |                                                                               |
| -------------- | ----------------------------------------------------------------------------- |
| Precondition   | Board is connected to wifi and client is connected to board thorugh websocket |
| 1.             | User asks LED <state>                                                         |
| 2.             | System reads the gpio state                                                   |
| 3.             | System sends the LED <state> message                                          |
| Post condition | User receives the correct current led state message                           |

## 6.2 Temperature and Humidity
### 6.2.1: User asks for current temperature and humidity reading
|                |                                                                                    |
| -------------- | ---------------------------------------------------------------------------------- |
| Precondition   | Board is connected to wifi and client is connected to board thorugh websocket      |
| 1.             | User asks for temperature and humidity reading                                     |
| 2.             | System communicates with the connected sensor, gets raw bits and parses the values |
| 3.             | System sends the reading message                                                   |
| Post condition | Client receives the temperature and humidity reading                               |

## 6.3 Soil moisture reading
### 6.3.1: User asks for current soil moisture reading
|                |                                                                               |
| -------------- | ----------------------------------------------------------------------------- |
| Precondition   | Board is connected to wifi and client is connected to board thorugh websocket |
| 1.             | User asks for soil moisture reading                                           |
| 2.             | System reads the sensor out value                                             |
| 3.             | System sends the reading message                                              |
| Post condition | Client receives the soil moisture reading                                     |


# 7. Other Nonfunctional Requirements	
## 7.1. Performance Requirements
| PE   | Name        | Description                                               |
| ---- | ----------- | --------------------------------------------------------- |
| PE.1 | system load | system connects to wifi and websocket is opened in <= 10s |
| PE.2 | led toggle  | led toggles and status updated < 0.5s                     |
| PE.3 | dht22 read  | current sensor reading known < 1 s                        |
| PE.4 | csms read   | current sensor reading known < 0.5 s                      |


## 7.2. Safety Requirements	
| SA   | Name             | Description                                                                             |
| ---- | ---------------- | --------------------------------------------------------------------------------------- |
| SA.1 | Led protection   | led overcurrent protection using a current limiting resistor                            |
| SA.2 | Message validate | board restart due to invalid or null messages 0 times , 100% messages correctly handled |
| SA.3 | Led timout       | overflow occurs 0 times, if led not turned off manually                                 |
## 7.3. Security Requirements
| SE   | Name        | Description                                       |
| ---- | ----------- | ------------------------------------------------- |
| SE.1 | Credentials | The wifi SSID and password should never be leaked |
## 7.4. Software Quality Attributes	
| SQ   | name        | Description |
| ---- | ----------- | ----------- |
| SQ.1 | Useability  |             |
| SQ.2 | Portability |             |
## 7.5. Business Rules

# 8. Other Requirements

# 9. Appendix A: Glossary	

# 10. Appendix B: Analysis Models	

# 11. Appendix C: To Be Determined List	