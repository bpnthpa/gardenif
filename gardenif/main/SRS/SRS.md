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
    - [UC-U-1: control and monitor led through websocket](#uc-u-1-control-and-monitor-led-through-websocket)
      - [Description: A User should be able to control and monitor the connected led through the websocket opened by the board over wifi.](#description-a-user-should-be-able-to-control-and-monitor-the-connected-led-through-the-websocket-opened-by-the-board-over-wifi)
    - [UC-U-2 ask DHT11 sensor reading](#uc-u-2-ask-dht11-sensor-reading)
      - [Description: A User should be able to ask for the current reading from the DHT11 sensor reading](#description-a-user-should-be-able-to-ask-for-the-current-reading-from-the-dht11-sensor-reading)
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
  - [6.1. Set LED state](#61-set-led-state)
  - [6.2. Send LED state](#62-send-led-state)
  - [6.2. Send DHT11 sensor reading](#62-send-dht11-sensor-reading)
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
| Name  | Date       | Reason for Changes       | version |
| ----- | ---------- | ------------------------ | ------- |
| Led   | 2023/12/04 | added led as component   | 0.1     |
| DHT22 | 2023/12/21 | added dht22 as component | 0.2     |


# 3. Introduction
## 3.1. Purpose	
The purpose of this document is to describe the Gardenif gardening system. It describes the system, explains the design, the use cases, the features along with constraints to the system and assumptions undertaken.
## 3.2. Document Conventions
	
## 3.3. Intended Audience and Reading Suggestions	
This document is mainly aimed at users that wish to use the system for their own gardeners and at developers that wish to design a similar system or improve on the current system as well as understand the usage of esp-idf api to exploit board features available.
## 3.4. Product Scope
The system is a gardening system that can be used to control an led on or off over wifi. This led is a substitution for relay that will control water pump that waters a garden. In addition to led, the system also gives information about the current humidity and temperature retreived from the connected sensor.
## 3.5. References
+ [IEEE SRS Template](https://web.cs.dal.ca/~hawkey/3130/srs_template-ieee.doc)

# 4. Overall Description	
## 4.1. Product Perspective	
It is a system that uses the built-in wifi capability of esp32 board to create a web server that connects to wifi and opens a websocket where clients can connect and send messages to control the connected led and also know its status through messages. The clients using same websocket interface can ask for the readings from the connected DHT11 Temperature and Humidity Module.
## 4.2. Product Functions
### UC-U-1: control and monitor led through websocket
#### Description: A User should be able to control and monitor the connected led through the websocket opened by the board over wifi.
 |             |                                                                                                                                                 |
 | ----------- | ----------------------------------------------------------------------------------------------------------------------------------------------- |
 | led.toggle  | System opens websocket, client connects to the websocket. client sends led control message, system responds and returns the current led status. |
 | led.monitor | Client sends message to know the led status. System reads the current state and replies with the status.                                        |
### UC-U-2 ask DHT11 sensor reading
#### Description: A User should be able to ask for the current reading from the DHT11 sensor reading
 |               |                                                                                                       |
 | ------------- | ----------------------------------------------------------------------------------------------------- |
 | dht11.monitor | Client sends message to know the reading. System reads the current state and replies with the status. |

## 4.3. User Classes and Characteristics	
 | User Class | Description                                                                                             |
 | ---------- | ------------------------------------------------------------------------------------------------------- |
 | User       | controls led and reads led status and sensor reading connected to the board over wifi through websocket |
 | Programmer | that wants to use the code as an example to create their own web server project                         |
## 4.4. Operating Environment	
The code was developed used ESP-32 Dev Kit 01 board.
## 4.5. Design and Implementation Constraints	
The system is developed using esp-idf.
## 4.6. User Documentation	
## 4.7. Assumptions and Dependencies
+ The users system needs esp-idf installed to build and flash the board.
+ The user has wifi connection.
# 5. External Interface Requirements
## 5.1. User Interfaces	
| UI   | Description                                                                   |
| ---- | ----------------------------------------------------------------------------- |
| UI-1 | websocket messages to control led, know its current state and read the sensor |
## 5.2. Hardware Interfaces	
- esp32 board Devkit 01
- led
- jumper wires
- breadboard
- resitor 5000 ohm
- DHT11 Sensor module
## 5.3. Software Interfaces
- ESP-IDF 5.1.2(stable)
## 5.4. Communications Interfaces
- USB for UART connection to board
- GPIO pin and wire
# 6. System Features	
## 6.1. Set LED state
The board will turn led on/off according to the command received through websocket from client.
## 6.2. Send LED state
The board will send the current led status at every led command received.
## 6.2. Send DHT11 sensor reading
The board will send the current DHT11 sensor reading when asked.
# 7. Other Nonfunctional Requirements	
## 7.1. Performance Requirements
| PE   | Name        | Description                                               |
| ---- | ----------- | --------------------------------------------------------- |
| PE.1 | system load | system connects to wifi and websocket is opened in <= 10s |
| PE.2 | led toggle  | led toggles and status updated < 0.5s                     |
| PE.3 | dht11 read  | current sensor reading known < 0.5s                       |


## 7.2. Safety Requirements	
| SA   | Name           | Description                                                  |
| ---- | -------------- | ------------------------------------------------------------ |
| SA.1 | Led protection | led overcurrent protection using a current limiting resistor |
| SA.1 | Message check  | board restart due to invalid or null messages 0 times        |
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