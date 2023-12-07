# TandemCounter


Application for opening and closing beam Farraday Cup and counting on NCSR Tandem laboratory
These applications are performed with the help of [LabJack T7 - Pro](https://labjack.com/products/labjack-t7-pro), a multifunction DAQ that can be connected by means of USB, Ethernet and Wifi.

Software is connected to Labjack's IP which can be written on the appropriate editor and press connect. In case of correct IP a "connected" massage appears in the status text box.

![Example](Image1_Start1.png)

In order to access Counter and Beam Switcher **tick _"Operation"_ box**. 

![Operate](Image_Operate.png)
 
This will enable the options of switching beam "ON/OFF" by pressing that button. Simultaneusly counts will be written on "Total Counts" box and measured current will be plotted on the right side of the window. 

> 
> PROPER MAXIMUM CURRENT RANGE MUST BE SET BY HAND IN ACCORDANCE WITH TANDEM'S CURRENT SCALE. This is set on right panel.
>

![Range](Image3_Range.png)

In order to set desired number of counts, and then close beam, "Preset" button needs to be ticked. Then desired number of counts can be written on the appropriate box and "ENABLE" nedds to be pressed.