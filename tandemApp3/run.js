var mb= this;
var offset = 3100; // LabJack MODBUS address DIO0_EF_READ_A_AND_RESET
//var offset = 3000; // LabJack MODBUS address DIO0_EF_READ_A

// read pump status registers
var buff = mb.read(offset,2);
mb.Ib.push(buff[2] + 255*buff[3]);

//mbctr.IbChan.push(mbctr.channel);
//mb.beamStatus.push(mbctr.beamOn);

