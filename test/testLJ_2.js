//test script for LabJack T7 - Beam Scale 
importExtension("qdaq-filters")
importExtension("qdaq-interfaces")

var mb = qdaq.appendChild(new QDaqModbusTcp("mb"));
mb.host = "10.0.5.14";
mb.port = 502;

// create beam counter device
var beamctr = qdaq.appendChild(new QDaqDevice("beamctr"));
beamctr.interface = mb;

beamctr.interface.open()
beamctr.on();

beamctr.read(3100, 2); var prevCts = 0;

while (1) {
    // var buff = beamctr.read(3000, 2);
    // log('buff0= ' + buff[0] + " /buff1= " + buff[1] + " /buff2 " + buff[2] + " /buff3 " + buff[3] + " UINT32BE = " + buff.readUInt16LE());
    // var counts = buff.readUInt16LE(2) + buff.readUInt16LE() * 65536;
    // log("counts= " + counts + "  DC = " + (counts - prevCts));
    // prevCts = counts;
    wait(1000);
    var d = beamctr.read(2008);
    var c = beamctr.read(2009);
    var b = beamctr.read(2010);
    var a = beamctr.read(2011);
    log('abcd = ' + a + ' ' + b + ' ' + c + ' ' + d + ' => ' + (a * 8 + b * 4 + c * 2 + d));


}