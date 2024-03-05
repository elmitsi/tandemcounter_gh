# Tandem Counter
**TandemCounter** is an application for opening and closing the beam Farraday Cup and counting events during beam operation at NCSR Tandem laboratory. It is based on appropriate connection of [LabJack T7 - Pro](https://labjack.com/products/labjack-t7-pro), a multifunction DAQ that can be connected by means of USB, Ethernet and WiFi. 

"Beam on/off" task refers to the ability to control the faraday cup located inside the tandem accelerator hall. This faraday cup is either inside beam line, thus blocking ion beam, or out and letting ion beam to pass through the line. First case is "Beam off" and 0 voltage is supplied to the control cirquit, and latter case is "Beam on" and 24 V are supplied. Current application controls voltage supply by controlling a relay located behind Tandem control panel.

Beam counter task records number of ions arriving on a target. That target is connected to Tandem console's Current Integrator (CI) and CI's digital output is connected to LabJack in order to record counts on TandemCounter application  along with beam current. 

Aforementioned tasks are combined in "Preset" task that turns "Beam off" when a preset number of counts is reached.

This manual describes the operation of TandemCounter application in detail. A quick guide on using it can be found [here](https://gitlab.com/qdaq/tandemcounter/-/blob/main/js/README.md?ref_type=heads), or iside the "About" option in the actual application. This Manual is divided in following sections:

1. **Physical Connections**
2. **LabJack**


## Physical Connections
- **Beam on/off:** 
  
  As already mentioned, this task is performed by opening and closing the faraday cup located inside accelerator's hall which is controlled by a 24 V supply. This supply can either be delivered in "Manual" mode, by a closed cirquit controlled soleley by the computer located in the console of the accelerator, or in "Auto" mode, where the supply is controlled by a [BMY relay](https://www.beta.com.tw/products_detail/57.htm) located at the back of the console. That relay is controlled by a 3.3 V supply provided by LabJack through our application. 

- **Counter**
  Digital output from console's Current Integrator is driven to FIO0 (digital input/output channel) and these data are programmed to be recorded on TandemCounter application.

These connections are shortly described in the following scheme:

![First Draft  Diagramm](2_first_draft_electric_design.png)
*Wiring diagramm*


## LabJack T7-Pro
Labjack T7-Pro, a multifunctional DAQ, acts as a Modbus-TCP server. Modbus-TCP is the protocol that describes how to interpret the data stream. A server will wait for commands to be sent to it from a client. A
computer acts as the client when making requests of the server. In our case, computer running **Tandem Counter** software is the client. (LabJack also provides its own client-solution with gui which is named "Kipling" and can be downloaded from [here](https://labjack.com/pages/support?doc=/software-driver/labjack-applications/kipling/#:~:text=Kipling%20is%20a%20configuration) along with on-board Lua Scripts options).
### Connection Protocols
#### Modbus Protocol
Modbus TCP is a register based protocol. Registers store values which can be read from or
written to. Each register represents a configuration, measurement, or variable. In this device registers are both readable and writable.
( All of the Modbus registers that are supported are contained in a list called
the [Modbus Map](https://files.labjack.com/datasheets/LabJack-T-Series-Datasheet.pdf#file%3A///root/book.html.1.html%23docsie-title-7). The map allows users to quickly look up any available operations.)

The word “register” is often used with two different meanings. The Modbus protocol defines a
register as a single 16-bit value which resides at a single address within the Modbus map. A
register can also be defined as a logical value. The logical value may require larger data-types
such as a 32-bit floating point number. If the data-type associated with a logical value is larger
than 16-bits, then multiple Modbus TCP registers will need to be read sequentially. Therefore, in our application, most **"registers" consist of 1 or 2 "Modbus registers"**.

LabJack T7-pro has  a single map of addresses from 0 to 65535. Any type of register can be
located anywhere in that address range, regardless of the data type or whether it is read-only,
write-only, or read-write. Some addresses point to buffers that can access more data than what would normally fit
within the Modbus address range. See [Buffer Registers](https://files.labjack.com/datasheets/LabJack-T-Series-Datasheet.pdf#file%3A///root/book.html.1.html%23section-header-two-cm3lk).

In-depth information about Modbus TCP can be found at [modbus.org](https://modbus.org/) and a summary of all LabJack Modbus protocol implementation details can be found in [LabJack protocol Details](https://labjack.com/pages/support?doc=%2Fsoftware-driver%2Fdirect-modbus-tcp%2Fprotocol-details%2F).
#### High-level LJM library
LJM is a cross-platform library. It allows users to access device registers by name. For
example, "AIN4" for analog input 4. Example code is available for different languages.
The LJM library can easily integrate T-series devices into a variety of existing software
frameworks and abstracts away most Modbus TCP details in order to simlify software development. **The LJM library is the recommended programming interface for LabJack T7 device**.

### Physical Connection and Programming
In current application, two actions are performed: 
- opening and closing beam farraday cup - **"Beam ON/OFF"**
- counting events during irradiation - **"Counter"**

**Physical connections** and their interpretation according to LJM Library and Modbus TCP protocol are:

![LabJack Physical Connection](Labjack_overview.resized.png)
*LabJack T7 physical connections*
![LabJack Block diagramm](block_diagramm.resized.png)
*LabJack Block Diagramm*

  
| Operation  |Position| LJM Library name | Address  | Type | Access |
| ----------- | ------- | -------- | -------- | ----------- | ------|
|Beam On/Off|FIO2|  FIO2/ DIO2 | 2002 | UINT16 | R/W|
|Counter| FIO0 | DIO0_EF_READ_A | 3000 | UINT32| R |

In case of Beam On/Off FIO2 State register is streamed, and a bit is connectred to the internal 3.3 V supply.

In case of counter, maximum edge rate is 20k edges/sec.

#### Programming
Programming full details can be found in next section. Nevertheless, a short description on the implementation of these actions inside our software is given, as part of connection chapter. 

**TandemCounter** application is a javascript file on top of [qdaq](https://gitlab.com/qdaq) framework, thus taking advantage of objects and jobs created within. Omitting details regarding objects' hierarchy and referring only to "*beamctr*" which is a QDaq Device with ModBus TCP interface, two aforementioned main jobs are performed as follows in short:
1. Create **beamctr** QDaq Device
2. Define its **Interface**, meaning its digital communication, as Modbus TCP protocol and create connection with **host the ip address** and **port number = 502**.
3. **_Beam ON/OFF_** : Communicate with Digital Input/Output channel DIO2 by writing beam status (0/1) at its register (according to previous table). 
> beamctr.write(2002,0/1)
4. **Counter**: Initially read if there are any previous counts. Then keep reading counts (read by LabJack) and keep track of previous counts, current counts and total counts so far. These tasks arre performed as follows:
> var buff = beamctr.read(3000,2); // read once to set initial value of PrevCnts
>beamctr.PrevCnts = buff.readUInt16LE(2) + buff.readUInt16LE()*65536;

> [ ....... ]
> 
> if(buff.length == 4){
    var counts = buff.readUInt16LE(2) + buff.readUInt16LE()*65536;
    DC = counts - mb.PrevCnts;
    mb.PrevCnts = counts;
}
>mb.TotalCnts += DC;






