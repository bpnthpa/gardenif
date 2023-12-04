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
      - [4.2.1. Blink LED Periodically](#421-blink-led-periodically)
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
  - [6.1. Blink LED Periodically](#61-blink-led-periodically)
- [7. Other Nonfunctional Requirements](#7-other-nonfunctional-requirements)
  - [7.1. Performance Requirements](#71-performance-requirements)
      - [7.1.1. led period drift \< 0.1s](#711-led-period-drift--01s)
  - [7.2. Safety Requirements](#72-safety-requirements)
      - [7.2.1. Well connected circuit, avoid overcurrent and prevent fire hazards.](#721-well-connected-circuit-avoid-overcurrent-and-prevent-fire-hazards)
  - [7.3. Security Requirements](#73-security-requirements)
  - [7.4. Software Quality Attributes](#74-software-quality-attributes)
      - [7.4.1. Well documented](#741-well-documented)
      - [7.4.2. Easy to read](#742-easy-to-read)
  - [7.5. Business Rules](#75-business-rules)
- [8. Other Requirements](#8-other-requirements)
- [9. Appendix A: Glossary](#9-appendix-a-glossary)
- [10. Appendix B: Analysis Models](#10-appendix-b-analysis-models)
- [11. Appendix C: To Be Determined List](#11-appendix-c-to-be-determined-list)

# 2. Revision History
| Name | Date       | Reason for Changes     | version |
| ---- | ---------- | ---------------------- | ------- |
| Led  | 2023/02/04 | added led as component | 0.1     |

# 3. Introduction
## 3.1. Purpose	
The purpose of this document is to describe the Gardenif gardening system. It describes the system, explains the design, the use cases, the features along with constraints to the system and assumptions undertaken.
## 3.2. Document Conventions
	
## 3.3. Intended Audience and Reading Suggestions	
This document is mainly aimed at users that wish to use the system for their own gardeners and at developers that wish to design a similar system or improve on the current system as well as understand the usage of esp-idf api to exploit board features available.
## 3.4. Product Scope
The system is a gardening system that periodically turns an led on and off. This led is a substitution for relay that controls water pump which waters the garden.
Later the goal is to easily replace led with the relay.
## 3.5. References
+ [IEEE SRS Template](https://web.cs.dal.ca/~hawkey/3130/srs_template-ieee.doc)

# 4. Overall Description	
## 4.1. Product Perspective	
It is a self contained system. No user interaction is needed. The system periodically blinks. So there is no actor and only the system.
## 4.2. Product Functions
#### 4.2.1. Blink LED Periodically
## 4.3. User Classes and Characteristics	
For users / programmers that want to see the board working correctly.
## 4.4. Operating Environment	
The code was developed used ESP-32 Dev Kit 01 board.
## 4.5. Design and Implementation Constraints	
The system is developed using esp-idf.
## 4.6. User Documentation	
## 4.7. Assumptions and Dependencies
The users system needs esp-idf installed to build and flash the board.
# 5. External Interface Requirements
## 5.1. User Interfaces	
## 5.2. Hardware Interfaces	
- esp32 board Devkit 01
- led
- jumper wires
- breadboard
- resitor 5000 ohm
## 5.3. Software Interfaces
- ESP-IDF 5.1.2(stable)
## 5.4. Communications Interfaces
- USB for UART connection to board
- GPIO pin and wire
# 6. System Features	
## 6.1. Blink LED Periodically
The board will blink an led periodically using its gpio pin.

# 7. Other Nonfunctional Requirements	
## 7.1. Performance Requirements
#### 7.1.1. led period drift < 0.1s
## 7.2. Safety Requirements	
#### 7.2.1. Well connected circuit, avoid overcurrent and prevent fire hazards.
## 7.3. Security Requirements	
## 7.4. Software Quality Attributes	
#### 7.4.1. Well documented
#### 7.4.2. Easy to read
## 7.5. Business Rules

# 8. Other Requirements

# 9. Appendix A: Glossary	

# 10. Appendix B: Analysis Models	

# 11. Appendix C: To Be Determined List	