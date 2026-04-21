//test script for LabJack T7 - Range reading 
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

// initialize the beam counter
beamctr.read(3100, 2); var prevCnts = 0;

while (1) {

    // read beam ctr
    var buff = beamctr.read(3000, 2);
    // log('buff0= ' + buff[0] + " /buff1= " + buff[1] + " /buff2 " + buff[2] + " /buff3 " + buff[3] + " UINT32BE = " + buff.readUInt16LE());
    var Cnts = buff.readUInt16LE(2) + buff.readUInt16LE() * 65536;
    var dCnts = Cnts - prevCnts;
    prevCnts = Cnts;

    // read range code
    var iRange = beamctr.read(2008);
    iRange += beamctr.read(2009) * 2;
    iRange += beamctr.read(2010) * 4;
    iRange += beamctr.read(2011) * 8;

    // nA full scale - 16 values, valid range 1-15
    var rangeIfs = [0, 2e7, 6e6, 2e6, 6e5, 2e5, 6e4, 2e4,
        6e3, 2e3, 6e2, 2e2, 6e1, 2e1,
        6e0, 2e0];

    log("Total counts = " + Cnts);
    log("Interval counts = " + dCnts);
    if (iRange > 0 && iRange < rangeIfs.length) {
        log("Range = " + rangeIfs[iRange] + " nA");
        log("Current = " + dCnts / 100 * rangeIfs[iRange] + " nA");
    } else {
        log("Range = Invalid range code " + iRange);
    }
    log("-----------------------------");

    wait(1000);


}