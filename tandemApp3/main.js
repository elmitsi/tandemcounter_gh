// Main script file

//for(var i=0; i<objects.length; i++) objects[i].create();
//objects.create();
//for(var i=0; i<objects.length; i++) objects[i].createUi();
//objects.createUi();
//for(var i=0; i<objects.length; i++) objects[i].reset();
//objects.reset();


function create() {
        // create main loop
        var mainLoop = qdaq.appendChild(new QDaqLoop("mainLoop"));
        mainLoop.createLoopEngine(); // main loop script engine
        // mainLoop.period = config.mainLoopPeriod;
        mainLoop.period = 1000;

        // add main loop clock
        var t = mainLoop.appendChild(new QDaqChannel("t"));
        t.type = "Clock";
        t.format = "Time";
        t.signalName = 'meas. time';
        t.unit = 's';
        
        // create modbus connection to counter device with modbus ifc
        var mb = qdaq.mainLoop.appendChild(new QDaqModbusTcp("mb"));
        mb.host = "10.0.5.14";
        mb.port = 502;
        // create beam counter device
        var beamctr = mainLoop.appendChild(new QDaqDevice("beamctr"));
        beamctr.interface = mb;

        // create beam counter device
        //var beamctr = mainLoop.appendChild(new QDaqJob("beamctr"));
     
        beamctr.setQDaqProperty('PrevCnts',0);
        beamctr.setQDaqProperty('TotalCnts',0);
        beamctr.setQDaqProperty('counting',0);
        //beamctr.setQDaqProperty('beamOn',0);
        

        // create beam channel 
        var Ib = beamctr.appendChild(new QDaqChannel("Ib"));
        Ib.signalName = "Beam Current";
        //Ib.type = 'Random';
        Ib.format = 'FixedPoint';
        Ib.digits = 2;
        Ib.unit = 'nA';
        Ib.multiplier = 1;
        //Ib.depth = Math.round(1000/config.mainLoopPeriod); // 1s running average
        Ib.averaging = 'Running';

        var IbSum = beamctr.appendChild(new QDaqChannel("IbSum"));
        IbSum.signalName = "Total Beam Current";
        IbSum.format = 'FixedPoint';
        IbSum.digits = 2;
        IbSum.unit = 'nA';
        IbSum.multiplier = 1;
        Ib.averaging = 'Running';

        // create temp data 5 mins
        var rtData = mainLoop.appendChild(new QDaqDataBuffer("rtData"));
        rtData.circular = true;
        rtData.backBufferDepth = 4;
        rtData.capacity = 5*60; // 5 min buffer

        // create buffered data
        var bfData = mainLoop.appendChild(new QDaqDataBuffer("bfData"));
        bfData.backBufferDepth = 4;

        var chList = channelList();
        rtData.channels = chList;
        bfData.channels = chList;

}

function createUi() {
        // load the top level ui window
        var mainLoop = qdaq.findChild("mainLoop");
        var mainUi = ui.loadTopLevelUi('js/main_init1.ui','mainUi');
        ui.mainUi.size= 0;

        var led = ui.mainUi.findChild('ledBeam');
        qdaq.mainLoop['updateWidgets()'].connect(led['toggle()']);

        ui.bind(mainLoop.beamctr.Ib,mainUi.findChild("Ib"));
        ui.bind(mainLoop.beamctr.IbSum,mainUi.findChild("IbSum"));
        //ui.bind.(mainLoop.beamctr.StatusMsg, mainUi.findChild("edtStatus"));

        // Connect button
        var btn = mainUi.findChild('btConnect'); 
        btn['toggled(bool)'].connect(start); // alternate start function

        // Start/Stop button
        var btn = mainUi.findChild('btStart'); 
        btn['toggled(bool)'].connect(startCountingt); 

        // Range Scale
        btn = mainUi.findChild('cbRange');
        btn['currentIndexChanged(int)'].connect(rangeChanged);

        // dataTabs
        // realTime data/bufferedData
        var rtData = qdaq.findChild('rtData');
        var bfData = qdaq.findChild('bfData');
       
         // Reset button
        btn = mainUi.findChild("btReset");
        btn['clicked()'].connect(reset);

        updatePlot();

        // plot window
        // 1. buttons under plotwindow
        btn = mainUi.findChild('btRt');
        btn['toggled(bool)'].connect(updatePlot);
        // 2. plotwindow
        mainLoop.updateWidgets.connect(mainUi.findChild("plotIbvst").replot);

        // 5volt start/stop beam button - not ready yet
        btn = mainUi.findChild('btBeamOn');
        btn['toggled(bool)'].connect(beamOnPressed);

 }

function arm(on) {
        var loop = qdaq.mainLoop;

        if (on) {
            
            loop.arm();
        }
        else {

            loop.disarm();

                 }
 }


function updateBeamPanel() {
        var mainCtrlUi = ui.mainUi.findChild('mainCtrl');
        var plot = mainCtrlUi.findChild("plotIvst");
        var ch = mainCtrlUi.findChild("ch");
        var btRt = mainCtrlUi.findChild("btRt");

        var beamctr= qdaq.findChild('beamctr');

        if (beamctr.channel) ch.setText('Channel ' + beamctr.channel);
        else ch.setText('None');

        ui.bind(beamctr.Ib,mainCtrlUi.findChild("Ib"));





        var D;
        plot.clear();
        plot.timeScaleX = 1;
        if (btRt.checked) D = qdaq.findChild('rtData');
        else D = qdaq.findChild('bfData');

        plot.plot(D.t,D.Ib);
}

function channelList() {
       // var beamctr = qdaq.findChild('beamctr');
        var chlst = [
                    qdaq.mainLoop.t,
                    qdaq.mainLoop.beamctr.Ib,//, qdaq.mainLoop.counts //not created yet,
                    qdaq.mainLoop.beamctr.IbSum
                    //k2182h.Rh,
                    //k2182h.Th,
                    //cpx.Wh
                ];

        // Find out number of samples/channels from ui
       
        return chlst;
}

function rangeChanged (iRange) {
        var rangeIfs = 
            [2e-9, 6e-9, 2e-8, 6e-8, 2e-7, 6e-7, 
            2e-6, 6e-6, 2e-5, 6e-5, 2e-4, 6e-4,
            2e-3, 6e-3, 2e-2];
        //var loop = qdaq.findChild('beamLoop');
        var Ib = qdaq.findChild('Ib');
        var IbSum = qdaq.findChild('IbSum')
        var dt = 1; // 1s loop period
        Ib.multiplier = rangeIfs[iRange]*1e9/100./dt;
        IbSum.multiplier = rangeIfs[iRange]*1e9/100./dt;
}

function updatePlot () {
     var mainUi = ui.mainUi;
        var plot1 = mainUi.findChild("plotIbvst");

        var btRt = mainUi.findChild('btRt');

        var D;
        if (btRt.checked) D = qdaq.findChild('rtData');
        else D = qdaq.findChild('bfData');

        plot1.clear();
        plot1.timeScaleX = 1;
        plot1.plot(D.t,D.Ib);

}

function beamOn(on) {
    var beamctr = qdaq.findChild('beamctr');
        beamctr.beamOn = on ? 1 : 0;

        var mainUi = ui.mainUi;
        var btn = mainUi.findChild('btBeamOn');
        if (btn.checked!==on) btn.toggle(); //checked=true;
}

function beamOnPressed(on) {
    //log("called..." + (on ? "1" : "0"))
    beamOn(on);
}

function start(on) {
    //var beamUi = ui.mainUi.findChild('beamCtrl');
    var mainLoop = qdaq.findChild('mainLoop');
    var mainUi = ui.mainUi;
    var beamctr = qdaq.findChild('beamctr');    
    var Ib = qdaq.findChild('Ib');

    if (on) {

        var cb = ui.mainUi.findChild('edtLJip');
        var ipaddr = cb.text;

        var StatusMsg = ui.mainUi.findChild("edtStatus");
      

        cb = mainUi.findChild('cbRange');
        var rangeIdx = cb.currentIndex;


        beamctr.interface.close();
        beamctr.interface.host = ipaddr;
        if (!beamctr.interface.open()) {StatusMsg.text = "Cannot open MODBUS TCP connection to LabJack beam counter."};
        if (!beamctr.on()) throw("Cannot open LabJack beam counter.");

        beamctr.read(3100,2); // read once to reset counts

        beamctr.runCode = textLoad('js/run.js');

      
        rangeChanged(rangeIdx);
        mainLoop.arm();
        
    } else {
        mainLoop.disarm();
        
    }
}

function reset(){
    qdaq.mainLoop.beamctr.TotalCnts = 0;
    qdaq.mainLoop.bfData.clear();
}

function startCountingt(on){
    qdaq.mainLoop.beamctr.counting = on;
}


importExtension("qdaq-filters")
importExtension("qdaq-interfaces")
create();
createUi();
qdaq.mainLoop.arm();
// mainCtrl.arm(1);

ui.mainUi.show();









