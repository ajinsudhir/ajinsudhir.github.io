'use strict';
/* lessons-machines.js: lever, gears, motor, transformer, PID level control, water cycle. */

LESSONS.push(

/* LEVER */
{id:'lever',course:'machines',title:'The lever',
 blurb:'Slide the pivot and a small push lifts a heavy load. Find the balance point.',
 lead:'A lever turns a small force over a long distance into a big force over a short one. Whichever side has the bigger "weight × distance from the pivot" wins. Move the pivot toward the load and you gain strength, but you must push further.',
 steps:['Leave the pivot in the centre with equal weights. The beam balances.','Slide the pivot toward the load. Now a small effort balances a bigger load.','Set the effort to 10 kg and the load to 40 kg. Find the pivot position that balances them.'],
 parts:[['Beam','The rigid bar that turns about the pivot.'],['Pivot (fulcrum)','The point the beam turns around. Moving it changes the two arm lengths.'],['Load','The weight you want to lift.'],['Effort','The push you supply. It could be your hand or a second weight.']],
 maths:'<p>The beam balances when the turning effects match: <strong>effort × effort arm = load × load arm</strong>.</p><p>Mechanical advantage: <strong>MA = effort arm ÷ load arm</strong>. An MA of 4 means 1 kg of effort holds 4 kg of load.</p><p>You pay for it in distance: the effort end moves MA times further than the load end.</p>',
 cam:{r:14,theta:.2,phi:1.15,target:[0,2.2,0]},
 init:function(){return {p:0,L:20,E:20};},
 controls:[
  {type:'range',key:'p',label:'Pivot position',min:-3,max:3,step:.25,fmt:function(v){return v===0?'centre':(v<0?'toward load ':'toward effort ')+Math.abs(v).toFixed(2)+' m';}},
  {type:'range',key:'L',label:'Load',min:5,max:50,step:5,fmt:function(v){return v+' kg';}},
  {type:'range',key:'E',label:'Effort',min:5,max:50,step:5,fmt:function(v){return v+' kg';}}],
 build:function(g,s){
  var wood=mat(0xc98b4a),dark=mat(0x3a4a5e),red=mat(0xd4512d);
  put(g,Bx(16,.3,5,mat(0xc9b88a)),0,-.15,0);
  var fulc=put(g,Cy(.05,.8,2.4,mat(0x4b5866),4),0,1.2,0);
  var beamG=new THREE.Group();beamG.position.set(0,2.55,0);g.add(beamG);
  var beam=put(beamG,Bx(10,.3,1.2,wood),0,0,0);
  var lb=Bx(1,1,1,dark),eb=Bx(1,1,1,red);beamG.add(lb);beamG.add(eb);
  fulc.userData.drag={key:'p',min:-3,max:3,step:.25,axis:'x',k:1};lb.userData.drag={key:'L',min:5,max:50,step:5,axis:'y',k:9};eb.userData.drag={key:'E',min:5,max:50,step:5,axis:'y',k:9};
  var tl=tag(g,'load',-4.2,5.6,0),te=tag(g,'effort',4.2,5.6,0),tp=tag(g,'pivot',0,1.0,1.4);
  var vl=vtag(g,-4.2,4.8,0),ve=vtag(g,4.2,4.8,0);
  var ang=0;
  function calc(){var la=5+s.p,ea=5-s.p,tL=s.L*la,tE=s.E*ea;return {la:la,ea:ea,tL:tL,tE:tE,net:tE-tL,bal:s.L*la/ea,ma:ea/la};}
  return {
   update:function(dt){
    var c=calc(),tgt=-clamp(c.net/150,-1,1)*.22;
    ang=ease(ang,tgt,dt,6);
    beamG.position.x=s.p;beamG.rotation.z=ang;beam.position.x=-s.p;fulc.position.x=s.p;tp.position.x=s.p;
    var sl=.5+Math.cbrt(s.L)*.22,se=.5+Math.cbrt(s.E)*.22;
    lb.scale.set(sl,sl,sl);eb.scale.set(se,se,se);
    lb.position.set(-s.p-4.2,.15+sl/2,0);eb.position.set(-s.p+4.2,.15+se/2,0);
    lb.rotation.z=-ang;eb.rotation.z=-ang;
    vl.set(s.L+' kg');ve.set(s.E+' kg');
   },
   readout:function(){
    var c=calc(),st=Math.abs(c.net)<5?'balanced':(c.net>0?'effort side goes down':'load side goes down');
    return rows([['Load arm',c.la.toFixed(2)+' m'],['Effort arm',c.ea.toFixed(2)+' m'],['Load turning effect',c.tL.toFixed(0)+' kg·m'],['Effort turning effect',c.tE.toFixed(0)+' kg·m'],['Mechanical advantage','× '+c.ma.toFixed(2)],['Result',st,Math.abs(c.net)<5?'good':''] ])+
     '<p class="formula">Effort needed to balance = load × load arm ÷ effort arm = '+s.L+' × '+c.la.toFixed(2)+' ÷ '+c.ea.toFixed(2)+' = '+c.bal.toFixed(1)+' kg</p><p class="note">Turning effects are shown in kg·m to keep the numbers friendly. Multiply by 9.8 for newton-metres.</p>';
   }};
 }},

/* GEARS */
{id:'gears',course:'machines',title:'Gear trains',
 blurb:'Pick the tooth counts and watch speed trade against turning force.',
 lead:'Two meshed gears share the same tooth size, so one tooth passing means one tooth passing. A small gear driving a big one turns it slowly but with more torque. A big gear driving a small one spins it faster with less torque.',
 steps:['Start with 12 teeth driving 24. The big gear turns at half speed.','Swap them: 24 driving 12. The output now spins twice as fast.','Make both gears 20 teeth. Notice the output reverses direction but speed is unchanged.'],
 parts:[['Driver gear','Connected to the motor or your hand. It sets the input speed.'],['Driven gear','Connected to the load. It gets the output speed and torque.'],['Teeth','Equal-sized teeth are what keep the two gears locked together.'],['Axle','The shaft each gear spins on.']],
 maths:'<p>Gear ratio: <strong>ratio = teeth on driven ÷ teeth on driver</strong>.</p><p>Output speed: <strong>n<sub>out</sub> = n<sub>in</sub> ÷ ratio</strong>. Output torque: <strong>T<sub>out</sub> = T<sub>in</sub> × ratio</strong> (ignoring friction).</p><p>Power is speed times torque, so it stays the same: you can trade speed for torque, never create power.</p>',
 cam:{r:13,theta:0,phi:.95,target:[0,0,0]},
 init:function(){return {ta:12,tb:24,rpm:60};},
 controls:[
  {type:'range',key:'ta',label:'Driver teeth',min:8,max:30,step:2,fmt:function(v){return v+' teeth';}},
  {type:'range',key:'tb',label:'Driven teeth',min:8,max:30,step:2,fmt:function(v){return v+' teeth';}},
  {type:'range',key:'rpm',label:'Input speed',min:10,max:120,step:10,fmt:function(v){return v+' rpm';}}],
 build:function(g,s){
  var MOD=.12,TIN=10;
  put(g,Bx(18,.3,11,mat(0xc9b88a)),0,-.15,0);
  var gA=new THREE.Group(),gB=new THREE.Group();gA.position.y=.3;gB.position.y=.3;g.add(gA);g.add(gB);
  var key='',thA=0,tA=tag(g,'driver',0,1.6,0),tB=tag(g,'driven',0,1.6,0),vA=vtag(g,0,2.4,0),vB=vtag(g,0,2.4,0);
  function mk(grp,t,col){
    clearGroup(grp);
    var r=t*MOD,m=mat(col);
    grp.add(Cy(r-.08,r-.08,.5,m,Math.max(24,t*2)));
    grp.add(Cy(.35,.35,.75,mat(0x4b5866,{metalness:.6}),16));
    for(var i=0;i<t;i++){var a=2*Math.PI*i/t,th=Bx(.22,.5,.3,m);th.position.set(Math.cos(a)*r,0,-Math.sin(a)*r);th.rotation.y=a;grp.add(th);}
    var mk2=Bx(.2,.6,.2,mat(0xd4512d));mk2.position.set(r*.6,0,0);grp.add(mk2);
  }
  function layout(){
    mk(gA,s.ta,0xe5a93a);mk(gB,s.tb,0x4f8fb5);
    var rA=s.ta*MOD,rB=s.tb*MOD,D=rA+rB;
    gA.position.x=-D/2;gB.position.x=D/2;
    tA.position.set(-D/2,1.6,rA+.8);tB.position.set(D/2,1.6,rB+.8);
    vA.m.position.set(-D/2,2.4,rA+.8);vB.m.position.set(D/2,2.4,rB+.8);
    key=s.ta+'-'+s.tb;
  }
  function calc(){var ratio=s.tb/s.ta,out=s.rpm/ratio,T=TIN*ratio,w=s.rpm*2*Math.PI/60;return {ratio:ratio,out:out,T:T,P:TIN*w};}
  return {
   update:function(dt){
    if(key!==s.ta+'-'+s.tb)layout();
    thA+=s.rpm/60*2*Math.PI*dt*.12;
    gA.rotation.y=thA;gB.rotation.y=Math.PI+Math.PI/s.tb-thA*s.ta/s.tb;
    var c=calc();vA.set(s.rpm+' rpm');vB.set(c.out.toFixed(0)+' rpm');
   },
   readout:function(){
    var c=calc(),dir=c.ratio>1?'slower, stronger':(c.ratio<1?'faster, weaker':'same speed');
    return rows([['Gear ratio',c.ratio.toFixed(2)+' : 1'],['Input',s.rpm+' rpm · '+TIN+' N·m'],['Output',c.out.toFixed(1)+' rpm · '+c.T.toFixed(1)+' N·m'],['Effect',dir],['Power in = out',c.P.toFixed(0)+' W']])+
     '<p class="formula">Output speed = '+s.rpm+' ÷ ('+s.tb+' ÷ '+s.ta+') = '+c.out.toFixed(1)+' rpm</p><p class="note">Friction is ignored. Real gear pairs lose a few percent as heat.</p>';
   }};
 }},

/* MOTOR */
{id:'motor',course:'electricity',title:'How a motor spins',
 blurb:'A coil in a magnetic field is pushed round. Load it down and watch the current climb.',
 lead:'A current-carrying coil in a magnetic field feels a force, and a commutator flips the current every half turn so the push keeps going the same way. As the coil spins it generates a voltage that opposes the supply, so a free-running motor draws very little current.',
 steps:['With no load, the motor spins fast and draws a small current.','Slide the load up. Speed drops and the current rises to supply the extra torque.','Lower the voltage and load it until it stalls. Look at the current and the rotor colour.'],
 parts:[['Magnets (N, S)','Make the magnetic field the coil sits in.'],['Rotor coil','Carries the current. The field pushes it round.'],['Commutator and brushes','Reverse the current each half turn so the push keeps its direction.'],['Battery','Supplies the current.']],
 maths:'<p>Torque is proportional to current: <strong>T = k × I</strong>.</p><p>Spinning generates a back-voltage: <strong>E = k × ω</strong>.</p><p>Current: <strong>I = (V − E) ÷ R</strong>. At a stall ω = 0 so E = 0 and the current is at its maximum, <strong>V ÷ R</strong>. That is why a stalled motor overheats.</p>',
 cam:{r:11,theta:.7,phi:1.0,target:[0,1.8,1.2]},
 init:function(){return {V:6,load:0};},
 controls:[
  {type:'range',key:'V',label:'Battery voltage',min:1,max:12,step:.5,fmt:function(v){return v.toFixed(1)+' V';}},
  {type:'range',key:'load',label:'Load on the shaft',min:0,max:100,step:5,fmt:function(v){return v+' %';}}],
 build:function(g,s){
  var K=.02,R=2,I0=.15,TMAX=.05,cu=mat(0xd18a3c,{metalness:.7,roughness:.3});
  put(g,Bx(9,.4,6,mat(0xc9b88a)),0,-.2,1);
  put(g,Bx(.6,3,2.4,mat(0xd4512d)),-1.6,2.2,0);put(g,Bx(.6,3,2.4,mat(0x4f8fb5)),1.6,2.2,0);
  tag(g,'N',-1.6,4.2,0);tag(g,'S',1.6,4.2,0);
  var axle=Cy(.12,.12,7.2,mat(0x8b97a3,{metalness:.6}),12);axle.rotation.z=Math.PI/2;put(g,axle,0,2.2,0);
  var rotG=new THREE.Group();rotG.position.set(0,2.2,0);g.add(rotG);
  var coilM=mat(0xd18a3c,{metalness:.5});rotG.add(Bx(1.0,2.4,.4,coilM));
  [-3,3].forEach(function(x){var r=Cy(.35,.35,.4,mat(0x6b4a2a),16);r.rotation.z=Math.PI/2;put(g,r,x,2.2,0);put(g,Bx(.3,.5,.3,mat(x>0?0xd4512d:0x1c2b26)),x,2.75,0);});
  var bat=Cy(.5,.5,2.2,mat(0x3a4a5e),24);bat.rotation.z=Math.PI/2;put(g,bat,0,.5,3.6);
  tag(g,'battery',0,1.7,3.6);tag(g,'rotor coil',0,4.9,0);
  wire(g,[[1.1,.5,3.6],[3,2.95,3.6],[3,2.95,0]],.07,cu);wire(g,[[-1.1,.5,3.6],[-3,2.95,3.6],[-3,2.95,0]],.07,cu);
  var loop=[[1.1,.5,3.6],[3,2.95,3.6],[3,2.95,0],[3,2.2,0],[-3,2.2,0],[-3,2.95,0],[-3,2.95,3.6],[-1.1,.5,3.6],[1.1,.5,3.6]];
  var flow=new Flow(g,loop,22,0xffd25a,.1),ang=0,vt=vtag(g,0,5.7,0);
  function calc(){
    var tl=s.load/100*TMAX,I=tl/K+I0,w=(s.V-I*R)/K,stall=false;
    if(w<=0||s.V/R*K<tl){stall=true;I=s.V/R;w=0;}
    var pin=s.V*I,pout=tl*w;
    return {tl:tl,I:I,w:w,rpm:w*60/(2*Math.PI),emf:K*w,pin:pin,pout:pout,eff:pin>0?pout/pin:0,stall:stall};
  }
  return {
   update:function(dt){
    var c=calc();ang+=c.w*dt*.03;rotG.rotation.x=ang;
    coilM.emissive.setHex(c.stall?0xff3b30:0x000000);coilM.emissiveIntensity=c.stall?.7:0;
    flow.update(dt,c.I*1.2+.3,true);vt.set(c.stall?'STALLED':Math.round(c.rpm)+' rpm');
   },
   readout:function(){
    var c=calc();
    return rows([['Supply',s.V.toFixed(1)+' V'],['Speed',c.stall?'0 rpm (stalled)':Math.round(c.rpm)+' rpm',c.stall?'bad':''],['Current',c.I.toFixed(2)+' A',c.I>2?'bad':''],['Back-voltage E',c.emf.toFixed(2)+' V'],['Power in',c.pin.toFixed(1)+' W'],['Useful power out',c.pout.toFixed(2)+' W'],['Efficiency',(c.eff*100).toFixed(0)+' %']])+
     '<p class="formula">I = (V − E) ÷ R = ('+s.V.toFixed(1)+' − '+c.emf.toFixed(2)+') ÷ '+R+' = '+c.I.toFixed(2)+' A</p>'+(c.stall?'<p class="note">Stalled: no back-voltage, so the current is limited only by the coil resistance. A real motor would overheat within seconds.</p>':'');
   }};
 }},

/* TRANSFORMER */
{id:'transformer',course:'electricity',title:'Transformer',
 blurb:'Change the turns on each coil to step voltage up or down. Power stays put.',
 lead:'Alternating current in the primary coil makes a changing magnetic field in the iron core, which induces a voltage in the secondary. The voltage ratio equals the turns ratio, and since power cannot appear from nowhere, the current changes the opposite way.',
 steps:['With 200 turns on the primary and 100 on the secondary, the voltage halves.','Make the secondary bigger than the primary to step the voltage up. Watch the primary current.','Pick the 10 Ω load and see the current, and the power, climb.'],
 parts:[['Iron core','Guides the magnetic field from one coil to the other.'],['Primary coil','Connected to the supply. Np turns.'],['Secondary coil','Connected to the load. Ns turns.'],['Load','Takes power from the secondary. The lamp glows with that power.']],
 maths:'<p>Ideal voltage ratio: <strong>V<sub>s</sub> ÷ V<sub>p</sub> = N<sub>s</sub> ÷ N<sub>p</sub></strong>.</p><p>Secondary current: <strong>I<sub>s</sub> = V<sub>s</sub> ÷ R</strong>. Output power: <strong>P = V<sub>s</sub> × I<sub>s</sub></strong>.</p><p>Input power is the output divided by efficiency (96% here), so <strong>I<sub>p</sub> = P<sub>in</sub> ÷ V<sub>p</sub></strong>. Step the voltage up and the current goes down, which is why power lines use high voltage.</p>',
 cam:{r:14,theta:.3,phi:1.2,target:[0,2.8,0]},
 init:function(){return {V:120,Np:200,Ns:100,load:'100 Ω'};},
 controls:[
  {type:'range',key:'V',label:'Supply voltage (AC)',min:12,max:120,step:12,fmt:function(v){return v+' V';}},
  {type:'range',key:'Np',label:'Primary turns',min:100,max:500,step:50,fmt:function(v){return v+' turns';}},
  {type:'range',key:'Ns',label:'Secondary turns',min:50,max:300,step:50,fmt:function(v){return v+' turns';}},
  {type:'choice',key:'load',label:'Load resistance',options:['10 Ω','100 Ω','1 kΩ']}],
 build:function(g,s){
  var EFF=.96,RL={'10 Ω':10,'100 Ω':100,'1 kΩ':1000},cu=mat(0xd18a3c,{metalness:.7,roughness:.3});
  var iron=mat(0x7d8793,{metalness:.5});
  put(g,Bx(18,.3,6,mat(0xc9b88a)),0,-.15,0);
  put(g,Bx(.8,5.6,.8,iron),-1.8,2.8,0);put(g,Bx(.8,5.6,.8,iron),1.8,2.8,0);
  put(g,Bx(4.4,.8,.8,iron),0,0,0);put(g,Bx(4.4,.8,.8,iron),0,5.6,0);
  var priG=new THREE.Group(),secG=new THREE.Group();priG.position.set(-1.8,2.8,0);secG.position.set(1.8,2.8,0);g.add(priG);g.add(secG);
  var priM=mat(0xd18a3c,{metalness:.5}),secM=mat(0x4f8fb5,{metalness:.4}),key='';
  function rings(grp,n,m){clearGroup(grp);var k=clamp(Math.round(n/25),2,20),i;for(i=0;i<k;i++)put(grp,Cy(.62,.62,.14,m,24),0,(i-(k-1)/2)*.22,0);}
  put(g,Bx(1.2,3.4,1.2,mat(0x3a4a5e)),-6.4,2.8,0);
  put(g,Bx(1.4,.5,1.4,mat(0x4b5866)),6.4,.25,0);
  var bulbM=mat(0xfff0c0,{transparent:true,opacity:.75,roughness:.15,emissive:0xffc13a,emissiveIntensity:0});
  put(g,Sp(.9,bulbM),6.4,1.4,0);
  var pp=[[-6,4.2,0],[-2.5,4.2,0],[-2.5,1.4,0],[-6,1.4,0],[-6,4.2,0]],sp=[[6,4.2,0],[2.5,4.2,0],[2.5,1.4,0],[6,1.4,0],[6,4.2,0]];
  wire(g,pp,.07,cu);wire(g,sp,.07,cu);
  var fP=new Flow(g,pp,16,0xffd25a,.1),fS=new Flow(g,sp,16,0xffd25a,.1);
  tag(g,'iron core',0,6.9,0);tag(g,'AC supply',-6.4,5.1,0);
  var vP=vtag(g,-1.8,7.8,0),vS=vtag(g,1.8,7.8,0),vIn=vtag(g,-6.4,6.1,0),vOut=vtag(g,6.4,3.0,0),bright=0;
  function calc(){var ratio=s.Ns/s.Np,Vs=s.V*ratio,R=RL[s.load],Is=Vs/R,Po=Vs*Is,Pin=Po/EFF;return {ratio:ratio,Vs:Vs,R:R,Is:Is,Po:Po,Pin:Pin,Ip:Pin/s.V};}
  return {
   update:function(dt){
    if(key!==s.Np+'-'+s.Ns){rings(priG,s.Np,priM);rings(secG,s.Ns,secM);key=s.Np+'-'+s.Ns;}
    var c=calc();
    bright=ease(bright,Math.min(1.5,c.Po/40),dt,8);
    bulbM.emissiveIntensity=bright*1.3;
    fP.update(dt,Math.min(6,c.Ip*.5+.3),true);fS.update(dt,Math.min(6,c.Is*.5+.3),true);
    vP.set(s.Np+' turns');vS.set(s.Ns+' turns');vIn.set(s.V+' V');vOut.set(c.Vs.toFixed(0)+' V');
   },
   readout:function(){
    var c=calc(),kind=c.ratio>1?'step-up':(c.ratio<1?'step-down':'1 : 1');
    return rows([['Turns ratio',s.Np+' : '+s.Ns+' ('+kind+')'],['Secondary voltage',c.Vs.toFixed(1)+' V'],['Secondary current',c.Is.toFixed(2)+' A'],['Output power',c.Po.toFixed(1)+' W'],['Primary current',c.Ip.toFixed(2)+' A',c.Ip>10?'bad':''],['Input power',c.Pin.toFixed(1)+' W']])+
     '<p class="formula">V<sub>s</sub> = '+s.V+' × '+s.Ns+' ÷ '+s.Np+' = '+c.Vs.toFixed(1)+' V</p>'+(c.Ip>10?'<p class="note">Over 10 A on the primary: a real supply would trip or the winding would overheat.</p>':'<p class="note">Ideal-core model with 96% efficiency. Real transformers also have core losses.</p>');
   }};
 }},

/* PID */
{id:'pid',course:'machines',title:'Keeping a level steady',
 blurb:'A controller drives a pump to hold the tank at a target. Tune P, I and D.',
 lead:'A feedback controller compares what it wants (the target) with what it sees (the level) and adjusts the pump. P pushes in proportion to the error, I adds up the error over time to remove leftover offset, and D looks at how fast the error is changing to calm things down.',
 steps:['Set I and D to zero and P to 3. The level settles short of the target. That gap is the steady-state error.','Raise I to about 0.3. The gap closes, but watch for overshoot.','Turn on Open drain. See how fast each setting recovers. Try adding some D.'],
 parts:[['Tank','The thing being controlled. Its level is the process variable.'],['Target ring','The level you want.'],['Pump','The controller output. It lags a little, like a real valve.'],['Trace','The last 20 seconds of level. Read the tuning from its shape.']],
 maths:'<p>Error: <strong>e = target − level</strong>.</p><p>Controller output: <strong>u = K<sub>p</sub> e + K<sub>i</sub> ∫e dt + K<sub>d</sub> de/dt</strong>.</p><p>Too much K<sub>p</sub> or K<sub>i</sub> overshoots and rings. K<sub>d</sub> damps but amplifies noise. A good tune settles fast with little overshoot.</p>',
 cam:{r:16.5,theta:.05,phi:1.25,target:[2.2,3.4,0]},
 init:function(){return {sp:50,kp:3,ki:0,kd:0,dist:false,reset:false};},
 controls:[
  {type:'range',key:'sp',label:'Target level',min:20,max:80,step:5,fmt:function(v){return v+' %';}},
  {type:'range',key:'kp',label:'P: proportional',min:0,max:10,step:.5,fmt:function(v){return v.toFixed(1);}},
  {type:'range',key:'ki',label:'I: integral',min:0,max:2,step:.05,fmt:function(v){return v.toFixed(2);}},
  {type:'range',key:'kd',label:'D: derivative',min:0,max:5,step:.1,fmt:function(v){return v.toFixed(1);}},
  {type:'toggle',key:'dist',label:'Open drain'},
  {type:'buttons',buttons:[{label:'Reset tank',action:function(s){s.reset=true;}}]}],
 build:function(g,s){
  var H=5.9,TX=-4,PX0=1.2,PY0=1.2,PW=8,PH=4.2,N=80,h=.02;
  put(g,Bx(20,.3,6,mat(0xc9b88a)),1,-.15,0);
  put(g,Cy(1.6,1.6,6,glass(),36,true),TX,3,0);
  var waterM=mat(0x4f9fd8,{transparent:true,opacity:.85}),water=put(g,Cy(1.5,1.5,1,waterM,32),TX,.5,0);
  var ring=put(g,Cy(1.75,1.75,.07,mat(0xd4512d),36),TX,3,0),tgt=tag(g,'target',TX+3.1,3,0);ring.userData.drag={key:'sp',min:20,max:80,step:5,axis:'y',k:100/H};
  put(g,Bx(1.6,.9,1.2,mat(0x3a4a5e)),TX,7.9,0).userData.act=function(s){s.reset=true;};tag(g,'pump',TX-2.4,7.9,0);
  var vp=vtag(g,TX,9.1,0);
  var cu=mat(0x8b97a3,{metalness:.5});
  wire(g,[[TX,7.4,0],[TX,6.4,0]],.12,cu);
  var inflow=new Flow(g,[[TX,7.2,0],[TX,.5,0]],9,0x2f7fd0,.11);
  wire(g,[[TX+1.6,.7,0],[TX+3.2,.7,0]],.14,cu);wire(g,[[TX+1.6,1.7,0],[TX+3.2,1.7,0]],.14,cu);
  var out1=new Flow(g,[[TX+1.5,.7,0],[TX+3.4,.7,0]],5,0x2f7fd0,.1),out2=new Flow(g,[[TX+1.5,1.7,0],[TX+3.4,1.7,0]],5,0x2f7fd0,.1);
  tag(g,'drain',TX+2.4,-.5,1);hitbox(g,2.2,2.2,1.4,TX+2.5,1.2,0,'dist');
  put(g,Bx(PW+.8,PH+.8,.1,mat(0xfaf4e6)),PX0+PW/2,PY0+PH/2,-.5);
  var spLine=put(g,Bx(PW,.06,.12,mat(0xd4512d)),PX0+PW/2,PY0+PH/2,-.4);
  var dm=new THREE.MeshBasicMaterial({color:0x1f3a33}),dots=[],i;
  for(i=0;i<N;i++){var d=new THREE.Mesh(new THREE.SphereGeometry(.07,6,4),dm);d.visible=false;d.position.z=-.3;g.add(d);dots.push(d);}
  tag(g,'level over time',PX0+PW/2,PY0+PH+1.1,-.3);
  var L=20,u=0,I=0,prevE=null,acc=0,samp=0,hist=[],peak=20,lastSp=s.sp,T={p:0,i:0,d:0};
  function step(){
    var e=s.sp-L;I+=e*h;var iMax=s.ki>0?50/s.ki:0;I=clamp(I,0,iMax);
    var d=prevE===null?0:(e-prevE)/h;prevE=e;
    T.p=s.kp*e/50;T.i=s.ki*I/50;T.d=s.kd*d/50;
    var cmd=clamp(T.p+T.i+T.d,0,1);u+=(cmd-u)*h/.5;
    L=clamp(L+(15*u-1.5*Math.sqrt(Math.max(L,0))-(s.dist?4:0))*h,0,100);
    if(L>peak)peak=L;
    samp+=h;if(samp>=.25){samp-=.25;hist.push(L);if(hist.length>N)hist.shift();}
  }
  function resetAll(){L=20;u=0;I=0;prevE=null;hist=[];peak=20;s.reset=false;}
  return {
   update:function(dt){
    if(s.reset)resetAll();
    if(s.sp!==lastSp){lastSp=s.sp;peak=L;}
    acc+=dt;while(acc>=h){step();acc-=h;}
    var hh=Math.max(.001,L/100*H);water.scale.y=hh;water.position.y=hh/2;
    var ry=s.sp/100*H;ring.position.y=ry;tgt.position.y=ry;
    spLine.position.y=PY0+s.sp/100*PH;
    for(i=0;i<N;i++){var dd=dots[i];if(i<hist.length){dd.visible=true;dd.position.set(PX0+i*PW/N,PY0+hist[i]/100*PH,-.3);}else dd.visible=false;}
    inflow.update(dt,u*5+.1,u>.03,hh);
    out1.update(dt,Math.sqrt(L)*.5,L>1);out2.update(dt,Math.sqrt(L)*.6+1,s.dist&&L>1);
    vp.set('pump '+Math.round(u*100)+' %');
   },
   readout:function(){
    var e=s.sp-L,over=Math.max(0,peak-s.sp),on=Math.abs(e)<1.5;
    var msg=on?'on target':(Math.abs(e)<6?'close':'off target');
    var note='';
    if(s.ki===0&&s.kd===0&&!on&&u<.99&&u>.01)note='P alone leaves a steady error. Add a little I to remove it.';
    else if(over>10)note='A lot of overshoot. Try less P or I, or a little D.';
    else if(on)note='Settled. Open the drain and see how it recovers.';
    return rows([['Target',s.sp+' %'],['Level',L.toFixed(1)+' %'],['Error',e.toFixed(1)+' %',on?'good':''],['Pump',Math.round(u*100)+' %'],['P / I / D terms',T.p.toFixed(2)+' / '+T.i.toFixed(2)+' / '+T.d.toFixed(2)],['Overshoot',over.toFixed(1)+' %',over>10?'bad':''],['State',msg,on?'good':'']])+
     '<p class="formula">u = '+T.p.toFixed(2)+' (P) + '+T.i.toFixed(2)+' (I) + '+T.d.toFixed(2)+' (D) = '+(T.p+T.i+T.d).toFixed(2)+', clamped to the pump range 0 to 1</p>'+(note?'<p class="note">'+note+'</p>':'');
   }};
 }},

/* WATER CYCLE */
{id:'cycle',course:'plumbing',title:'The water cycle',
 blurb:'Heat the sea, grow a cloud, make it rain, and follow the water back to the sea.',
 lead:'The sun heats the sea and water evaporates as invisible vapour. The vapour rises, cools, and condenses into a cloud. When the cloud holds enough, it rains. The rain runs down the land and back to the sea, and the cycle starts again.',
 steps:['With the sun at 60 %, wait for the cloud to fill and rain to start.','Turn the sun down to 10 %. Evaporation and rain slow right down.','Switch on Cold mountain. Cooler air squeezes rain out of the cloud faster.'],
 parts:[['Sea','Where most of Earth\'s water sits.'],['Sun','Supplies the heat that drives evaporation.'],['Cloud','Millions of tiny droplets of condensed vapour.'],['Mountain','Forces moist air upward. It cools and drops rain.'],['River','Carries rain back to the sea.']],
 maths:'<p>Evaporation rate rises with temperature, roughly doubling for every 10 °C of warming.</p><p>A steady cycle balances in and out: <strong>evaporation = rainfall = river flow</strong>.</p><p>Condensation releases the heat that evaporation took, which is what powers storms.</p>',
 cam:{r:20,theta:.2,phi:1.15,target:[0,3,0]},
 init:function(){return {heat:60,cold:false};},
 controls:[
  {type:'range',key:'heat',label:'Sun heat',min:0,max:100,step:5,fmt:function(v){return v+' %';}},
  {type:'toggle',key:'cold',label:'Cold mountain'}],
 build:function(g,s){
  put(g,Bx(22,.4,9,mat(0x8fbf6a)),0,-.2,0);
  put(g,Bx(9,.3,6,mat(0x4f9fd8)),-5.5,.15,0);
  var mm=mat(0x8b8f96),mtn=put(g,Cy(0,4,6,mm,4),5.5,3,0);mtn.userData.toggle='cold';var snowM=mat(0xffffff),snow=put(g,Cy(0,1.42,2.05,snowM,4),5.5,5,0);snow.scale.set(.01,.01,.01);snow.userData.toggle='cold';var flk=new Flow(g,[[5.5,7.2,.6],[6.6,4.6,1.4],[7.8,2,2.2]],9,0xffffff,.1);
  var sunM=mat(0xffd25a,{emissive:0xffb020,emissiveIntensity:.5});put(g,Sp(1.1,sunM),-7.5,9,-2);
  var cloud=new THREE.Group();cloud.position.set(3.2,7.3,0);g.add(cloud);
  var cm=mat(0xf4f7fa);put(cloud,Sp(.9,cm),0,0,0);put(cloud,Sp(.7,cm),-.9,-.2,0);put(cloud,Sp(.75,cm),.9,-.15,0);put(cloud,Sp(.6,cm),.2,.5,0);
  var cu=mat(0x2f7fd0),capS=0;
  wire(g,[[4.3,4.0,.5],[2.0,.5,1.0],[-1,.45,1.0]],.1,cu);
  var vap=new Flow(g,[[-5,.6,0],[-1,4,0],[2.5,6.4,0]],10,0x7fb7e6,.13),rainF=new Flow(g,[[4.3,6.3,.5],[4.3,4.1,.5]],6,0x2f7fd0,.11),rainB=new Flow(g,[[3.5,6.3,-.4],[3.5,4.1,-.4]],6,0x2f7fd0,.11),rainC=new Flow(g,[[3.0,6.3,.9],[3.0,4.1,.9]],6,0x2f7fd0,.11),river=new Flow(g,[[4.3,4.0,.5],[2.0,.5,1.0],[-1,.45,1.0]],10,0x2f7fd0,.1);
  tag(g,'sea',-5.5,1.4,2);tag(g,'sun',-7.5,10.6,-2);tag(g,'cloud',3.2,9.0,0);tag(g,'mountain',7.2,1.6,2);tag(g,'river',1,1.3,2);
  var vt=vtag(g,3.2,10,0),amt=.2,gw=0,rate=0;
  function calc(){var ev=s.heat/100,k=s.cold?1.6:.7;return {ev:ev,k:k,th:s.cold?.45:.7};}
  return {
   update:function(dt){
    var c=calc();
    rate=amt>c.th?(amt-c.th)*c.k:0;
    amt=clamp(amt+(c.ev*.12-rate)*dt,0,1);
    gw=clamp(gw+(rate-gw*.8)*dt,0,1);
    var sc=.6+amt*.7;cloud.scale.set(sc,sc,sc);
    sunM.emissiveIntensity=.2+c.ev*.9;
    vap.update(dt,c.ev*3,c.ev>.02);rainF.update(dt,3.5+rate*5,rate>.01);rainB.update(dt,3.5+rate*5,rate>.05);rainC.update(dt,3.5+rate*5,rate>.1);
    capS=ease(capS,s.cold?1:.01,dt,3);snow.scale.set(capS,capS,capS);snow.position.y=5+(1-capS)*1;
    mm.color.setHex(lerpHex(0x8b8f96,0xa9c8e8,s.cold?1:0));cm.color.setHex(lerpHex(0xf4f7fa,0x93a2b3,clamp(rate*3,0,1)));
    flk.update(dt,s.cold?1.6:0,!!s.cold&&capS>.5);river.update(dt,gw*8+.3,gw>.01);
    vt.set(rate>.01?'raining':'cloud '+Math.round(amt*100)+' %');
   },
   readout:function(){
    var c=calc(),r=rate>.15?'heavy':(rate>.01?'light':'none');
    return rows([['Sun heat',s.heat+' %'],['Evaporation',(c.ev*100).toFixed(0)+' units/s'],['Cloud fullness',Math.round(amt*100)+' %'],['Mountain',s.cold?'cold, snow-capped':'warm'],['Rain',r],['River flow',(gw*100).toFixed(0)+' units/s']])+
     '<p class="formula">Sun heats the sea → vapour rises → cools in the cloud → falls as rain → river → sea</p><p class="note">In a steady state evaporation, rainfall and river flow all match. A cold mountain makes the cloud rain sooner, so it stays smaller.</p>';
   }};
 }}

);
