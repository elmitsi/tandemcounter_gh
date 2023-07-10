var mb= this;
var offset = 3000; // LabJack MODBUS address DIO0_EF_READ_A
//var offset = 3100; // LabJack MODBUS address DIO0_EF_READ_A_AND_RESET
var buff = mb.read(offset,2);
var DC = 0;
if(buff.length == 4){
    var counts = buff.readUInt16LE(2) + buff.readUInt16LE()*65536;
    DC = counts - mb.PrevCnts;
    mb.PrevCnts = counts;
}
 
if(mb.counting){mb.TotalCnts += DC};
//mb.TotalCnts += DC

mb.Ib.push(DC);
mb.IbSum.push(mb.TotalCnts);

//mbctr.IbChan.push(mbctr.channel);
//mb.beamStatus.push(mbctr.beamOn);

