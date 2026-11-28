'use strict';
/* lessons.js: the course list and all lesson definitions. To add a lesson, see README.md. */

/* ---------- lessons ---------- */
var COURSES=[
  {id:'electricity',name:'Electricity',short:'Electricity',v:'--elec',blurb:'How cells combine to push harder or last longer, and how a capacitor stores charge and gives it back.'},
  {id:'plumbing',name:'Plumbing',short:'Plumbing',v:'--plumb',blurb:'How a tank fills itself without anyone watching, and why a slightly fatter pipe moves far more water.'},
  {id:'electronics',name:'Electronics',short:'Electronics',v:'--electro',blurb:'Sizing a resistor so an LED survives, and how a pair of switches becomes logic.'},
  {id:'cars',name:'Cars',short:'Cars',v:'--car',blurb:'Follow one piston through four strokes, then watch a brake turn speed into heat.'},
  {id:'machines',name:'Machines',short:'Machines',v:'--mach',blurb:'Levers and gears multiply force or speed, and a controller keeps a level steady without being told how.'},
  {id:'computing',name:'Computing',short:'Computing',v:'--comp',blurb:'Count in binary, follow a download across the internet, and see how pools, caches, load balancers, streams and queues keep systems fast.'},
  {id:'home',name:'Home',short:'Home',v:'--home',blurb:'Why a breaker trips, what actually costs money on your bill, and a dripping tap in numbers.'},
  {id:'light',name:'Light and Sound',short:'Light and Sound',v:'--elec',blurb:'Bounce a ray off a mirror, bend it through glass, and watch a sound wave squeeze the air.'},
  {id:'matter',name:'Matter and Chemistry',short:'Chemistry',v:'--elec',blurb:'Heat water from ice to steam, test acids and bases with an indicator, and see why some things float.'},
  {id:'earth',name:'Farm and Earth',short:'Farm and Earth',v:'--home',blurb:'Why the seasons change, and what a crop needs in sunlight, water and soil to grow.'},
  {id:'money',name:'Finance',short:'Finance',v:'--home',blurb:'See why savings grow faster with compound interest than with simple interest.'}
];

var LESSONS=[

/* 1. CELLS */
{id:'cells',course:'electricity',title:'Cells in a pack',
 blurb:'Series cells push harder. Parallel cells last longer. Try both with the same lamp.',
 lead:'One cell gives 1.5 V. To run a lamp you can join cells two ways. In series their voltages add, so the lamp is pushed harder. In parallel the voltage stays the same, but the cells share the work and the pack lasts longer.',
 steps:['Pick Series and add cells one at a time. The voltage climbs by 1.5 V per cell and the lamp brightens.','Switch to Parallel with 4 cells. The voltage stays at 1.5 V, so the lamp stays dim, but the runtime balloons.','Let the cells run flat, then press Fit fresh cells. Compare how long 4 cells last each way.'],
 parts:[['Cell','Gives 1.5 V and holds 2 Ah. It also has a small resistance of its own.'],['Pack','Several cells joined end to end (series) or side by side (parallel).'],['Lamp','A lamp that behaves like an 8 Ω resistor and glows with the power it receives.'],['Wires','Carry current out of the + end and back to the − end.']],
 maths:'<p><strong>Series:</strong> voltage and internal resistance add. V = n × 1.5 V, r = n × 0.5 Ω, capacity stays 2 Ah.</p><p><strong>Parallel:</strong> voltage stays 1.5 V, internal resistance shrinks to 0.5 Ω ÷ n, and capacity adds up to n × 2 Ah.</p><p>Current: <strong>I = V ÷ (R + r)</strong>. Lamp power: <strong>P = I² × R</strong>. Runtime: <strong>T = capacity ÷ I</strong>.</p>',
 cam:{r:12.5,theta:.45,phi:1.0,target:[.6,.6,0]},
 init:function(){return {mode:'Series',n:2,soc:1};},
 controls:[
  {type:'choice',key:'mode',label:'How the cells are joined',options:['Series','Parallel']},
  {type:'range',key:'n',label:'Number of cells',min:1,max:4,step:1,fmt:function(v){return v+' × 1.5 V';}},
  {type:'buttons',buttons:[{label:'Fit fresh cells',action:function(s){s.soc=1;}}]}],
 build:function(g,s){
  var VC=1.5,RC=.5,CAP=2,RL=8,Y=.6;
  var cu=mat(0xd18a3c,{metalness:.7,roughness:.3}),steel=mat(0x8b97a3,{metalness:.7});
  var cellM=mat(0xe8b43c),bandM=mat(0x3a4a5e),cells=[],i;
  for(i=0;i<4;i++){
    var c=new THREE.Group();g.add(c);
    var body=Cy(.45,.45,1.6,cellM,28);body.rotation.z=Math.PI/2;c.add(body);
    var band=Cy(.46,.46,.5,bandM,28);band.rotation.z=Math.PI/2;c.add(band);
    var nub=Cy(.15,.15,.14,steel,14);nub.rotation.z=Math.PI/2;put(c,nub,.87,0,0);
    cells.push(c);
  }
  var busP=put(g,Bx(.18,.18,1,cu),0,Y,0),busN=put(g,Bx(.18,.18,1,cu),0,Y,0);
  put(g,Bx(1.2,.5,1.5,mat(0xb8742f)),5,.25,0);
  var bulbM=mat(0xfff0c0,{transparent:true,opacity:.7,roughness:.15,emissive:0xffc13a,emissiveIntensity:0});
  put(g,Sp(.62,bulbM),5,1.2,0);put(g,Cy(.04,.04,.8,mat(0x555555),8),5,1.05,0);
  var light=new THREE.PointLight(0xffc13a,0,9);light.position.set(5,1.3,0);g.add(light);
  var wg=new THREE.Group();g.add(wg);
  var tagP=tag(g,'cells',0,1.7,0),tagL=tag(g,'lamp',5,2.4,0),vt=vtag(g,5,3.1,0),vp=vtag(g,0,2.4,0);
  var flow=new Flow(g,[[0,Y,0],[1,Y,0]],22,0xffd25a,.1),lastKey='',bright=0;
  function layout(){
    var key=s.mode+s.n;if(key===lastKey)return;lastKey=key;
    var n=s.n,ser=s.mode==='Series',span=(n-1)*1.15+1,PT,MT,pa,pb,cx;
    wg.children.slice().forEach(function(o){wg.remove(o);o.traverse(function(q){if(q.geometry)q.geometry.dispose();});});
    for(var k=0;k<4;k++){
      cells[k].visible=k<n;
      if(ser)cells[k].position.set(-4.8+1.75*k,Y,0);else cells[k].position.set(-3,Y,(k-(n-1)/2)*1.15);
    }
    busP.visible=busN.visible=!ser;
    if(ser){
      var x0=-4.8,xl=-4.8+1.75*(n-1);
      MT=[x0-.9,Y,0];PT=[xl+.95,Y,0];cx=(x0+xl)/2;
    } else {
      busP.position.set(-1.98,Y,0);busP.scale.z=span;busN.position.set(-3.9,Y,0);busN.scale.z=span;
      PT=[-1.98,Y,-span/2];MT=[-3.9,Y,span/2];cx=-3;
    }
    pa=[PT,[PT[0],Y,-2.6],[5,Y,-2.6],[5,Y,-.5]];pb=[MT,[MT[0],Y,2.6],[5,Y,2.6],[5,Y,.5]];
    wire(wg,pa,.09,cu);wire(wg,pb,.09,cu);
    flow.setPath([PT,[PT[0],Y,-2.6],[5,Y,-2.6],[5,Y,-.5],[5,Y,.5],[5,Y,2.6],[MT[0],Y,2.6],MT,PT]);
    tagP.position.set(cx,1.7,0);vp.m.position.set(cx,2.4,0);
  }
  function calc(){
    var n=s.n,ser=s.mode==='Series',V=ser?n*VC:VC,Ri=ser?n*RC:RC/n,C=ser?CAP:CAP*n,I0=V/(RL+Ri);
    return {V:V,Ri:Ri,C:C,I0:I0,I:s.soc>0?I0:0,T:C/I0};
  }
  return {
   update:function(dt){
    layout();var c=calc();
    if(dt>0&&s.soc>0)s.soc=Math.max(0,s.soc-dt/(c.T*3));
    cellM.color.setRGB(.5+.41*s.soc,.5+.21*s.soc,.5-.26*s.soc);
    var P=c.I*c.I*RL,tb=clamp(P/3,0,1.6)*clamp(s.soc*6,0,1);
    bright=ease(bright,tb,dt,10);
    bulbM.emissiveIntensity=bright*1.3;light.intensity=bright*1.3;
    flow.update(dt,c.I*9+.6,c.I>0);
    vt.set((c.I*1000).toFixed(0)+' mA');vp.set(c.V.toFixed(1)+' V');
   },
   readout:function(){
    var c=calc(),P=c.I*c.I*RL,ser=s.mode==='Series';
    return rows([['Pack voltage',c.V.toFixed(1)+' V'],['Pack resistance',c.Ri.toFixed(2)+' Ω'],['Current',(c.I*1000).toFixed(0)+' mA'],['Lamp power',P.toFixed(2)+' W'],['Capacity',c.C.toFixed(1)+' Ah'],['Runs for',c.T.toFixed(1)+' h'],['Charge left',Math.round(s.soc*100)+' %',s.soc<.15?'bad':'']])+
     '<p class="formula">'+(ser?'V = n × 1.5 V = '+s.n+' × 1.5 = '+c.V.toFixed(1)+' V':'V = 1.5 V, capacity = n × 2 Ah = '+s.n+' × 2 = '+c.C.toFixed(1)+' Ah')+'</p>'+
     '<p class="note">'+(ser?'In series the voltages add, so the lamp is pushed harder, but the same 2 Ah has to cover a bigger current.':'In parallel the voltage stays at 1.5 V, but each cell supplies only a share of the current, so the pack lasts '+s.n+' times longer.')+'</p>';
   }};
 }},

/* 2. CAPACITOR */
{id:'capacitor',course:'electricity',title:'Charge a capacitor',
 blurb:'A capacitor fills and empties at a pace set by its resistor. Watch the lamp fade as it charges.',
 lead:'A capacitor is a small store of charge. Connect it to a battery through a resistor and it fills, quickly at first and then more slowly. Connect it to a closed loop and it empties again. The resistor sets how long it all takes.',
 steps:['Set Charge. The lamp starts bright, then fades as the capacitor fills and the current dies away.','Switch to Discharge. The capacitor now acts as the battery and drives current backwards until it is empty.','Pick a bigger resistor or capacitor. The time constant grows and everything slows down.'],
 parts:[['Battery','Supplies the voltage that fills the capacitor.'],['Switch','Charge joins the battery to the loop. Discharge joins the loop to itself. Open disconnects it all.'],['Resistor','Limits the current, so it controls how fast the capacitor fills.'],['Lamp','A small lamp that glows while current flows in either direction.'],['Capacitor','Stores charge on two plates. The tall bar shows its voltage.']],
 maths:'<p>The time constant is <strong>τ = R × C</strong>. Here R includes the 20 Ω lamp.</p><p>Charging: <strong>V(t) = Vs × (1 − e<sup>−t/τ</sup>)</strong>. After one τ it holds 63 % of the supply, after five τ it is practically full.</p><p>Discharging: <strong>V(t) = V0 × e<sup>−t/τ</sup></strong>.</p><p>Energy stored: <strong>E = ½ × C × V²</strong>.</p>',
 cam:{r:14,theta:.4,phi:1.0,target:[0,.8,0]},
 init:function(){return {mode:'Charge',V:9,ri:2,ci:1,vc:0};},
 controls:[
  {type:'choice',key:'mode',label:'Switch',options:['Charge','Discharge','Open']},
  {type:'range',key:'V',label:'Battery voltage',min:3,max:12,step:1,fmt:function(v){return v+' V';}},
  {type:'range',key:'ri',label:'Resistor',min:0,max:4,step:1,fmt:function(i){return fmtOhm([220,470,1000,2200,4700][i]);}},
  {type:'range',key:'ci',label:'Capacitor',min:0,max:2,step:1,fmt:function(i){return [470,1000,2200][i]+' µF';}},
  {type:'buttons',buttons:[{label:'Empty the capacitor',action:function(s){s.vc=0;}}]}],
 build:function(g,s){
  var RS=[220,470,1000,2200,4700],CS=[470,1000,2200],RL=20,Y=.4;
  var cu=mat(0xd18a3c,{metalness:.7,roughness:.3});
  var DIG=[0x000000,0x7a3b10,0xd0201a,0xf08a1a,0xf2d21a,0x2aa044,0x2457d6,0x8a3bd0,0x8a8f96,0xf2f2f2];
  var BANDS=[[2,2,1],[4,7,1],[1,0,2],[2,2,2],[4,7,2]];
  var A=[-3.54,Y,-1.34],B=[-3.54,Y,1.34],P=[-2.2,Y,0];
  wire(g,[[-6.2,Y,-.8],[-6.2,Y,-2.4],[A[0],Y,-2.4],A],.09,cu);
  wire(g,[[-6.2,Y,.8],[-6.2,Y,2.4],[4.5,Y,2.4],[4.5,Y,1.2]],.09,cu);
  wire(g,[B,[B[0],Y,2.4]],.09,cu);
  wire(g,[P,[.2,Y,0]],.09,cu);wire(g,[[.2,Y,0],[1.4,Y,0]],.09,cu);wire(g,[[2.2,Y,0],[4.5,Y,0],[4.5,Y,-1.2]],.09,cu);
  var bat=new THREE.Group();bat.position.set(-6.2,Y,0);g.add(bat);
  var bb=Cy(.55,.55,1.5,mat(0x3a4a5e),32);bb.rotation.x=Math.PI/2;bat.add(bb);
  var lp=label('+',.5,.5,'#ffffff',null);lp.rotation.x=-Math.PI/2;put(bat,lp,0,.56,-.4);
  var ln=label('−',.5,.5,'#ffffff',null);ln.rotation.x=-Math.PI/2;put(bat,ln,0,.56,.4);
  put(g,Bx(3.2,.14,3.4,mat(0x5a6675)),-2.9,.08,0);
  put(g,Cy(.14,.14,.3,cu,12),A[0],.5,A[2]);put(g,Cy(.14,.14,.3,cu,12),B[0],.5,B[2]);
  var lever=new THREE.Group();lever.position.set(P[0],.55,0);g.add(lever);
  put(lever,Bx(1.9,.1,.2,mat(0xc43b2f)),-.95,0,0);put(lever,Sp(.17,mat(0x222c38)),-1.9,0,0);put(lever,Cy(.16,.16,.3,cu,12),0,-.05,0);
  var rb=Cy(.26,.26,1.4,mat(0xd9c39a,{roughness:.7}),24);rb.rotation.z=Math.PI/2;put(g,rb,-.5,Y,0);
  var bands=[-.9,-.65,-.4].map(function(x){var b=Cy(.28,.28,.14,mat(0x000000,{roughness:.6}),24);b.rotation.z=Math.PI/2;put(g,b,x,Y,0);return b;});
  var gold=Cy(.28,.28,.12,mat(0xd4af37,{metalness:.8}),24);gold.rotation.z=Math.PI/2;put(g,gold,-.05,Y,0);
  put(g,Bx(1,.5,1.2,mat(0xb8742f)),1.8,.25,0);
  var bulbM=mat(0xfff0c0,{transparent:true,opacity:.7,roughness:.15,emissive:0xffc13a,emissiveIntensity:0});
  put(g,Sp(.5,bulbM),1.8,1.0,0);
  var light=new THREE.PointLight(0xffc13a,0,8);light.position.set(1.8,1.2,0);g.add(light);
  var capM=mat(0x2f6fd0,{emissive:0xffa63a,emissiveIntensity:0});
  var cap=Cy(.6,.6,1.8,capM,32);cap.rotation.x=Math.PI/2;put(g,cap,4.5,.7,0);
  var stripe=Cy(.61,.61,.35,mat(0xe8eef6),32);stripe.rotation.x=Math.PI/2;put(g,stripe,4.5,.7,-.5);
  put(g,Bx(.6,.15,.6,mat(0x5a6675)),6.6,.075,0);
  put(g,Bx(.5,2.95,.5,glass(0xbfd8ea,.25)),6.6,1.62,0);
  var fill=put(g,Bx(.34,1,.34,mat(0xff9a2e,{emissive:0xff7a10,emissiveIntensity:.5})),6.6,.15,0);
  tag(g,'battery',-6.2,1.7,0);tag(g,'switch',-3,1.5,-2.2);tag(g,'resistor',-.5,1.4,0);tag(g,'lamp',1.8,2.4,0);tag(g,'capacitor',4.5,1.8,0);tag(g,'voltage',6.6,4.3,0);
  var vi=vtag(g,1.8,3.1,0),vv=vtag(g,6.6,3.7,0);
  var fC=new Flow(g,[[-6.2,Y,-.8],[-6.2,Y,-2.4],A,P,[1.4,Y,0],[2.2,Y,0],[4.5,Y,0],[4.5,Y,-1.2],[4.5,Y,1.2],[4.5,Y,2.4],[-6.2,Y,2.4],[-6.2,Y,.8],[-6.2,Y,-.8]],26,0xffd25a,.1);
  var fD=new Flow(g,[[4.5,Y,-1.2],[4.5,Y,0],[2.2,Y,0],[1.4,Y,0],P,B,[B[0],Y,2.4],[4.5,Y,2.4],[4.5,Y,1.2],[4.5,Y,-1.2]],26,0xffd25a,.1);
  var shown=-1,cur_i=0,bright=0;
  function calc(){var R=RS[s.ri]+RL,C=CS[s.ci]*1e-6;return {R:R,C:C,tau:R*C};}
  return {
   update:function(dt){
    var k=calc(),target=s.mode==='Charge'?s.V:(s.mode==='Discharge'?0:null);
    if(shown!==s.ri){var bd=BANDS[s.ri];bands[0].material.color.setHex(DIG[bd[0]]);bands[1].material.color.setHex(DIG[bd[1]]);bands[2].material.color.setHex(DIG[bd[2]]);shown=s.ri;}
    if(target!==null&&dt>0)s.vc=target+(s.vc-target)*Math.exp(-dt/k.tau);
    s.vc=clamp(s.vc,0,12);
    cur_i=target===null?0:(target-s.vc)/k.R;
    lever.rotation.y=ease(lever.rotation.y,s.mode==='Charge'?-Math.PI/4:(s.mode==='Discharge'?Math.PI/4:0),dt,12);
    bright=ease(bright,clamp(Math.abs(cur_i)/.02,0,1.4),dt,12);
    bulbM.emissiveIntensity=bright*1.3;light.intensity=bright*1.3;
    capM.emissiveIntensity=s.vc/12*.9;
    var h=Math.max(.001,s.vc/12*2.8);fill.scale.y=h;fill.position.y=.15+h/2;
    var sp=1+Math.abs(cur_i)*120,on=Math.abs(cur_i)>.0002;
    fC.update(dt,sp,on&&cur_i>0);fD.update(dt,sp,on&&cur_i<0);
    vi.set((Math.abs(cur_i)*1000).toFixed(1)+' mA');vv.set(s.vc.toFixed(1)+' V');
   },
   readout:function(){
    var k=calc(),C=CS[s.ci],full=s.mode==='Charge'&&s.vc>=s.V*.99,empty=s.vc<.02;
    var state=s.mode==='Open'?'disconnected':(s.mode==='Charge'?(full?'full':'charging'):(empty?'empty':'discharging'));
    var msg=s.mode==='Charge'?'After one τ the capacitor holds 63 % of the supply. After five τ it is full for all practical purposes.':(s.mode==='Discharge'?'The capacitor is now the battery. Its voltage falls by 63 % every τ.':'Nothing is connected, so the charge stays where it is.');
    return rows([['Capacitor voltage',s.vc.toFixed(2)+' V'],['Current',(Math.abs(cur_i)*1000).toFixed(1)+' mA'],['State',state,full?'good':''],['Time constant τ',k.tau.toFixed(2)+' s'],['Charge stored',(C*s.vc/1000).toFixed(2)+' mC'],['Energy stored',(.5*k.C*s.vc*s.vc*1000).toFixed(1)+' mJ']])+
     '<p class="formula">τ = (R + lamp) × C = ('+RS[s.ri]+' + '+RL+') Ω × '+C+' µF = '+k.tau.toFixed(2)+' s</p><p class="note">'+msg+'</p>';
   }};
 }},

/* 3. CISTERN */
{id:'cistern',course:'plumbing',title:'The tank that fills itself',parts:[['Float','Rides on the water surface and moves the arm.'],['Valve','Opens as the float drops, shuts as it rises.'],['Overflow pipe','Carries water outside if the valve ever sticks open.'],['Mains inlet','Brings water in from the supply.']],maths:'<p>Level change each second = <strong>inflow − outflow</strong>.</p><p>The valve opens in proportion to how far the float has dropped, so the tank settles where inflow equals outflow, just under full.</p>',
 blurb:'A float on an arm shuts the supply off. An overflow pipe covers the day it sticks.',
 lead:'Nobody stands next to a cistern with a hand on the tap. As the water falls, the float drops and its arm opens the valve. As it rises, the arm closes the valve again. Level control with no electronics.',
 steps:['Slide Draw-off up to empty the tank. Watch the float fall and the valve open wider.','Set the draw-off to zero. The tank fills until the float lifts the arm and shuts the valve.','Turn on Stuck valve. Now only the overflow pipe stops a flood.'],
 cam:{r:14,theta:.5,phi:1.1,target:[0,1.4,0]},
 init:function(){return {L:.5,draw:.3,stuck:false};},
 controls:[
  {type:'range',key:'draw',label:'Draw-off (taps and flushing)',min:0,max:1,step:.05,fmt:function(v){return Math.round(v*100)+' %';}},
  {type:'toggle',key:'stuck',label:'Stuck valve (fault)'}],
 build:function(g,s){
  var steel=mat(0x7a8896,{metalness:.7,roughness:.35}),LEN=2.0,PIV=2.9;
  var tank=put(g,Bx(4.2,3,3.2,glass(0xcfe3f1,.16)),0,1.5,0);edges(tank,0x7a8896);
  put(g,Bx(4.6,.2,3.6,mat(0x6b7886)),0,-.1,0);
  var waterM=mat(0x3aa7e0,{transparent:true,opacity:.72,roughness:.2});
  var water=put(g,Bx(3.9,1,3,waterM),0,1,0);
  wire(g,[[5,PIV,0],[2.2,PIV,0]],.16,steel);
  var valveM=mat(0x5b6b7c,{emissive:0xff3b30,emissiveIntensity:0});put(g,Cy(.25,.25,.5,valveM,20),2,PIV,0).rotation.z=Math.PI/2;hitbox(g,1.4,1.2,1.4,2,PIV,0,'stuck');
  put(g,Cy(.12,.12,.25,steel,12),1.9,2.75,0);
  var arm=new THREE.Group();arm.position.set(2,PIV,0);g.add(arm);
  put(arm,Bx(LEN,.08,.08,mat(0xc9d1da)),-LEN/2,0,0);
  put(arm,Sp(.3,mat(0xf0a23a,{roughness:.4})),-LEN,0,0);
  wire(g,[[-1.6,2.72,1.0],[-1.6,2.72,2.3],[-1.6,0,2.3]],.12,steel);
  wire(g,[[-2,.5,0],[-5,.5,0],[-5,-.2,0]],.14,steel);
  tag(g,'float',-.2,3.5,0,1.2);tag(g,'valve',2.3,3.7,0,1.2);tag(g,'overflow pipe',-1.6,3.5,2.3,2.5);tag(g,'mains in',4.2,3.6,0,1.8);tag(g,'to taps',-4.2,1.4,0,1.5);var tapHit=hitbox(g,3,1.6,1.6,-3.5,.5,0,'');tapHit.userData.toggle=undefined;tapHit.userData.drag={key:'draw',min:0,max:1,step:.05,axis:'y',k:.35};var vt=vtag(g,0,4.5,0);
  var inF=new Flow(g,[[5,PIV,0],[2.2,PIV,0]],8,0x5fc0f0,.12);
  var stream=new Flow(g,[[1.9,2.65,0],[1.9,.3,0]],10,0x5fc0f0,.1);
  var outF=new Flow(g,[[-2,.5,0],[-5,.5,0],[-5,-.2,0]],10,0x5fc0f0,.12);
  var ovF=new Flow(g,[[-1.6,2.7,2.3],[-1.6,0,2.3]],8,0x5fc0f0,.12);
  var CAP=.972,open=1,spill=false,th=0;
  return {
   update:function(dt){
    var wy=.2+s.L*2.6,sin=clamp((PIV-(wy+.3))/LEN,-1,1);th=Math.asin(sin);
    open=s.stuck?1:clamp((th-.05)/.11,0,1);
    var inn=.09*open,out=.1*s.draw*(s.L>.01?1:0);
    s.L=clamp(s.L+(inn-out)*dt,0,CAP);
    spill=s.L>=CAP-.0001&&inn>out;
    wy=.2+s.L*2.6;th=Math.asin(clamp((PIV-(wy+.3))/LEN,-1,1));
    arm.rotation.z=th;valveM.emissiveIntensity=ease(valveM.emissiveIntensity,s.stuck?1.1:0,dt,8);valveM.color.setHex(s.stuck?0xd4512d:0x5b6b7c);if(s.stuck&&dt>0)arm.rotation.z+=Math.sin(Date.now()/60)*.012;
    var h=Math.max(.001,s.L*2.6);water.scale.y=h;water.position.y=.2+h/2;
    vt.set('Level '+Math.round(s.L*100)+' %'+(s.stuck?' · valve STUCK':''));inF.update(dt,3.5,open>.02);stream.update(dt,3.5,open>.02,wy);
    outF.update(dt,2+s.draw*4,s.draw>0&&s.L>.02);ovF.update(dt,3,spill);
   },
   readout:function(){
    var inn=.09*open*100,out=.1*s.draw*(s.L>.01?100:0);
    return rows([['Water level',Math.round(s.L*100)+' %'],['Float valve',Math.round(open*100)+' % open',open<.02?'good':''],['Filling',inn.toFixed(1)+' % per s'],['Draining',out.toFixed(1)+' % per s'],['Overflow pipe',spill?'SPILLING':'dry',spill?'bad':'good']])+
     '<p class="formula">Level change = '+inn.toFixed(1)+' − '+out.toFixed(1)+' = '+(inn-out>=0?'+':'')+(inn-out).toFixed(1)+' % per s'+(spill?' (the excess leaves by the overflow)':'')+'</p>';
   }};
 }},

/* 4. PIPE */
{id:'pipe',course:'plumbing',title:'Pressure and pipe size',parts:[['Pressure gauge','Shows how hard the supply pushes, in bar.'],['Pipe','Water moves along it. A wider bore gives it more room.'],['Bucket','A 5 litre bucket that fills so you can time the flow.']],maths:'<p>Water speed from pressure (idealised): <strong>v ≈ 2 × √P</strong> m/s, with P in bar.</p><p>Opening area: <strong>A = π × (d ÷ 2)²</strong>.</p><p>Flow: <strong>Q = v × A</strong>. Because A grows with d², doubling the bore quadruples the flow.</p>',
 blurb:'Double the pipe width and the flow roughly quadruples. Fill a bucket to see it.',
 lead:'Water leaves a pipe at a speed set by the pressure behind it. The amount that arrives each second is that speed multiplied by the area of the opening, and area grows with the square of the width.',
 steps:['Leave pressure alone and widen the pipe from 10 mm to 20 mm. Time to fill the bucket drops by about four times.','Now hold the width and double the pressure. The speed rises by only about 40 %.','Compare which knob helps more. Fitting a wider pipe usually beats raising the pressure.'],
 cam:{r:14.5,theta:.35,phi:1.2,target:[0,1.9,0]},
 init:function(){return {P:3,d:15,fill:0,t:0,last:0};},
 controls:[
  {type:'range',key:'P',label:'Supply pressure',min:1,max:6,step:.5,fmt:function(v){return v.toFixed(1)+' bar';}},
  {type:'range',key:'d',label:'Pipe bore',min:10,max:28,step:1,fmt:function(v){return v+' mm';}}],
 build:function(g,s){
  var Y=2.6,X0=-6,X1=3.6,N=40;
  var pipeM=glass(0xa9c4d6,.28);
  var pipe=new THREE.Mesh(new THREE.CylinderGeometry(1,1,X1-X0,40,1,true),pipeM);
  pipe.rotation.z=Math.PI/2;pipe.position.set((X0+X1)/2,Y,0);g.add(pipe);pipe.userData.drag={key:'d',min:10,max:28,step:1,axis:'y',k:6};
  var spout=new THREE.Mesh(new THREE.CylinderGeometry(1,1,1,32,1,true),pipeM);g.add(spout);
  var flangeM=mat(0x7a8896,{metalness:.7});
  var fl=Cy(1,1,.18,flangeM,32);fl.rotation.z=Math.PI/2;fl.position.set(X0,Y,0);g.add(fl);
  var dot=new THREE.SphereGeometry(.075,8,6),dm=new THREE.MeshBasicMaterial({color:0x5fc0f0}),dots=[],i;
  for(i=0;i<N;i++){var m=new THREE.Mesh(dot,dm);g.add(m);dots.push({m:m,t:Math.random(),a:Math.random()*6.283,rr:Math.sqrt(Math.random())*.75});}
  var bm=mat(0xb8c2cc,{side:THREE.DoubleSide,metalness:.4});
  put(g,Cy(1.1,.95,1,bm,36,true),3.6,.5,0);put(g,Cy(.95,.95,.06,bm,36),3.6,.03,0);
  var wm=mat(0x3aa7e0,{transparent:true,opacity:.85});var water=put(g,Cy(1.0,.95,1,wm,36),3.6,.05,0);
  var streamDots=[];for(i=0;i<14;i++){var sm=new THREE.Mesh(dot,dm);g.add(sm);streamDots.push({m:sm,t:i/14});}
  var dial=new THREE.Group();dial.position.set(-4.6,4.5,0);g.add(dial);
  put(g,Cy(.12,.12,.9,flangeM,10),-4.6,3.7,0);
  var face=Cy(.8,.8,.2,mat(0xf1f3f5,{roughness:.8}),36);face.rotation.x=Math.PI/2;dial.add(face);face.userData.drag={key:'P',min:1,max:6,step:.5,axis:'y',k:1.6};
  var ndl=new THREE.Group();ndl.position.z=.12;dial.add(ndl);put(ndl,Bx(.07,.65,.04,mat(0xc43b2f)),0,.3,0);
  var dl=label('bar',.7,.28,'#14202e',null);put(dial,dl,0,-.35,.12);
  tag(g,'pressure gauge',-4.6,5.6,0,2.6);tag(g,'5 litre bucket',3.6,1.55,1.8,2.6);var vt=vtag(g,-1,5.5,0);
  var vel=0,Q=0,A=0,ang=[];
  return {
   update:function(dt){
    var r=s.d*.03;vel=2*Math.sqrt(s.P);A=Math.PI*Math.pow(s.d/20,2);Q=vel*100*A*60/1000;
    pipe.scale.set(r,1,r);fl.scale.set(r*1.15,1,r*1.15);
    spout.scale.set(r,Y-r-1.4>0?Y-r-1.4:.1,r);spout.position.set(X1,Y-r-(spout.scale.y/2)+.0,0);
    var len=X1-X0;
    dots.forEach(function(d){
      d.t=(d.t+vel*.9*dt/len)%1;
      d.m.position.set(X0+d.t*len,Y+Math.sin(d.a)*d.rr*r,Math.cos(d.a)*d.rr*r);
    });
    ndl.rotation.z=2.2-(s.P/6)*4.4;vt.set(Q.toFixed(0)+' L/min');
    var Ls=Q/60;
    if(dt>0){s.fill+=Ls/5*dt;s.t+=dt;if(s.fill>=1){s.last=s.t;s.fill=0;s.t=0;}}
    var wh=Math.max(.001,s.fill*.95);water.scale.y=wh;water.position.y=.05+wh/2;
    var top=.05+wh;
    streamDots.forEach(function(d){
      d.t=(d.t+vel*.5*dt/1.5)%1;var y=Y-r-d.t*(Y-r-.05);
      d.m.position.set(X1,y,0);d.m.visible=y>top;
    });
   },
   readout:function(){
    var Ls=Q/60;
    return rows([['Pressure',s.P.toFixed(1)+' bar'],['Pipe bore',s.d+' mm'],['Water speed',vel.toFixed(1)+' m/s'],['Opening area',A.toFixed(2)+' cm²'],['Flow',Q.toFixed(0)+' L/min'],['Time to fill 5 L',(5/Ls).toFixed(1)+' s'],['Last bucket',s.last?s.last.toFixed(1)+' s':'filling…']])+
     '<p class="formula">Q = v × A = '+vel.toFixed(1)+' m/s × '+A.toFixed(2)+' cm² = '+Q.toFixed(0)+' L/min</p><p class="note">Idealised: no friction, no fittings. Real flow is lower, but the pattern holds.</p>';
   }};
 }},

/* 5. LED */
{id:'led',course:'electronics',title:'An LED and its resistor',parts:[['Battery','Supplies the voltage. Try 9 V.'],['Resistor','Limits the current. Its coloured bands spell out its value.'],['LED','A light-emitting diode. It drops about 2 V and passes current one way only.']],maths:'<p>The resistor takes whatever voltage the LED does not: <strong>V<sub>R</sub> = V − Vf</strong>.</p><p>Ohm\'s law then gives the current: <strong>I = (V − Vf) ÷ R</strong>.</p><p>For a 20 mA LED choose <strong>R = (V − Vf) ÷ 0.02</strong>.</p><p>Colour code: the first two bands are digits and the third says how many zeros follow.</p>',
 blurb:'Without a resistor an LED burns out in a blink. Pick the right one and read its colour bands.',
 lead:'An LED drops about 2 V and then lets almost anything through. The resistor decides how much current flows. Too little resistance and the LED is destroyed; too much and it barely glows.',
 steps:['With 9 V and 330 Ω the LED glows at a healthy 21 mA.','Slide the resistor down to 47 Ω. The current jumps past 30 mA and the LED burns out. Press Replace LED.','Watch the colour bands change as you change the value. Read them as digit, digit, multiplier.'],
 cam:{r:11.5,theta:.45,phi:1.0,target:[0,.6,0]},
 init:function(){return {V:9,ri:10,burnt:false,flash:0};},
 controls:[
  {type:'range',key:'V',label:'Battery voltage',min:3,max:12,step:.5,fmt:function(v){return v.toFixed(1)+' V';}},
  {type:'range',key:'ri',label:'Resistor value',min:0,max:24,step:1,fmt:function(i){return fmtOhm(E[i]);}},
  {type:'buttons',buttons:[{label:'Replace LED',action:function(s){s.burnt=false;s.flash=0;}}]}],
 build:function(g,s){
  var VF=2,cu=mat(0xd18a3c,{metalness:.7,roughness:.3});
  var pts=[[-3,.4,-.8],[-3,.4,-2],[3,.4,-2],[3,.4,-.6],[3,.4,.6],[3,.4,2],[-3,.4,2],[-3,.4,.8],[-3,.4,-.8]];
  wire(g,[[-3,.4,-.8],[-3,.4,-2],[-.9,.4,-2]],.08,cu);wire(g,[[.9,.4,-2],[3,.4,-2],[3,.4,-.6]],.08,cu);
  wire(g,[[3,.4,.6],[3,.4,2],[-3,.4,2],[-3,.4,.8]],.08,cu);
  var bat=new THREE.Group();bat.position.set(-3,.4,0);g.add(bat);
  var body=Cy(.55,.55,1.5,mat(0x3a4a5e),32);body.rotation.x=Math.PI/2;bat.add(body);body.userData.drag={key:'V',min:3,max:12,step:.5,axis:'y',k:3};
  var lp=label('+',.5,.5,'#ffffff',null);lp.rotation.x=-Math.PI/2;put(bat,lp,0,.56,-.4);
  var ln=label('−',.5,.5,'#ffffff',null);ln.rotation.x=-Math.PI/2;put(bat,ln,0,.56,.4);
  var rb=Cy(.29,.29,1.4,mat(0xd9c39a,{roughness:.7}),24);rb.rotation.z=Math.PI/2;put(g,rb,0,.4,-2);rb.userData.drag={key:'ri',min:0,max:24,step:1,axis:'x',k:3};
  var bands=[-.5,-.22,.06].map(function(x){var b=Cy(.31,.31,.14,mat(0x000000,{roughness:.6}),24);b.rotation.z=Math.PI/2;put(g,b,x,.4,-2);return b;});
  var gold=Cy(.31,.31,.12,mat(0xd4af37,{metalness:.8}),24);gold.rotation.z=Math.PI/2;put(g,gold,.5,.4,-2);
  put(g,Bx(.9,.45,1.6,mat(0x4b5866)),3,.25,0);
  var ledM=mat(0xff3b30,{transparent:true,opacity:.85,roughness:.2,emissive:0xff1a10,emissiveIntensity:0});
  var ledB=put(g,Cy(.42,.42,.6,ledM,28),3,.8,0);ledB.userData.act=function(s){s.burnt=false;s.flash=0;};
  var dome=new THREE.Mesh(new THREE.SphereGeometry(.42,28,14,0,Math.PI*2,0,Math.PI/2),ledM);put(g,dome,3,1.1,0);dome.userData.act=ledB.userData.act;
  var light=new THREE.PointLight(0xff3b30,0,8);light.position.set(3,1.3,0);g.add(light);
  tag(g,'resistor',0,1.3,-2,1.6);tag(g,'LED',3,2.2,0,1);tag(g,'battery',-3,1.7,0,1.8);var vt=vtag(g,3,3.0,0);
  var flow=new Flow(g,pts,22,0xffd25a,.1),cur=0,bright=0;
  var DIG=[0x000000,0x7a3b10,0xd0201a,0xf08a1a,0xf2d21a,0x2aa044,0x2457d6,0x8a3bd0,0x8a8f96,0xf2f2f2];
  var shown=-1;
  function bandsFor(R){
    var str=String(R),d1=+str[0],d2=+str[1],m=str.length-2;
    bands[0].material.color.setHex(DIG[d1]);bands[1].material.color.setHex(DIG[d2]);bands[2].material.color.setHex(DIG[Math.min(m,9)]);
  }
  function calc(){var R=E[s.ri];var I=s.burnt?0:Math.max(0,(s.V-VF)/R);return {R:R,I:I};}
  return {
   update:function(dt){
    var c=calc();
    if(shown!==s.ri){bandsFor(c.R);shown=s.ri;}
    if(!s.burnt&&c.I>.03){s.burnt=true;s.flash=.4;}
    if(s.flash>0)s.flash=Math.max(0,s.flash-dt);
    cur=s.burnt?0:c.I;
    var tb=s.burnt?0:Math.min(1.5,cur/.02);
    bright=ease(bright,tb,dt,10);
    if(s.burnt){ledM.color.setHex(0x2a2222);ledM.emissive.setHex(s.flash>0?0xffffff:0x000000);ledM.emissiveIntensity=s.flash>0?3:0;light.intensity=s.flash>0?3:0;}
    else{ledM.color.setHex(0xff3b30);ledM.emissive.setHex(0xff1a10);ledM.emissiveIntensity=bright*1.4;light.intensity=bright*1.4;}
    flow.update(dt,cur*150+.5,cur>.0005);vt.set(s.burnt?'burnt out':(cur*1000).toFixed(1)+' mA');
   },
   readout:function(){
    var c=calc(),mA=c.I*1000,state=s.burnt?'BURNT OUT':(s.V<=VF?'off (below 2 V)':(mA<3?'barely glowing':(mA<=25?'healthy':'too hot')));
    var safe=(s.V-VF)/.02;
    return rows([['Supply',s.V.toFixed(1)+' V'],['LED drop',VF.toFixed(1)+' V'],['Resistor',fmtOhm(c.R)],['Current',s.burnt?'0.0 mA':mA.toFixed(1)+' mA',mA>30?'bad':''],['LED',state,s.burnt?'bad':(mA>=3&&mA<=25?'good':'')]])+
     '<p class="formula">I = (V − Vf) ÷ R = ('+s.V.toFixed(1)+' − '+VF.toFixed(1)+') ÷ '+c.R+' = '+(Math.max(0,s.V-VF)/c.R*1000).toFixed(1)+' mA</p><p class="note">For a 20 mA LED at this voltage, aim for about '+(safe>0?Math.round(safe)+' Ω':'—')+' or a little more.</p>';
   }};
 }},

/* 6. GATES */
{id:'gates',course:'electronics',title:'Switches that think',parts:[['Switches A and B','Two inputs. Up is 1 (on), down is 0 (off).'],['Gate','Applies one fixed rule to the two inputs.'],['Lamp (output Y)','Lights when the gate outputs 1.']],maths:'<p>Inputs and outputs are 1 (on) or 0 (off).</p><p><strong>AND</strong> is 1 only when both inputs are 1. <strong>OR</strong> is 1 when either is. <strong>XOR</strong> is 1 when they differ. <strong>NAND</strong> and <strong>NOR</strong> are the opposites of AND and OR.</p>',
 blurb:'Two inputs, one output. Pick a gate and find the rule it follows.',
 lead:'Every digital chip is built from gates. A gate reads two on/off inputs and applies one fixed rule to decide its output. Flip A and B, change the gate, and fill in its truth table by watching the lamp.',
 steps:['With AND selected, find the only combination that lights the lamp.','Switch to OR, then XOR. XOR lights the lamp when the inputs differ.','NAND and NOR are AND and OR turned upside down. Check every row against the table.'],
 cam:{r:12.5,theta:.25,phi:1.0,target:[0,.6,0]},
 init:function(){return {a:false,b:false,gate:'AND'};},
 controls:[
  {type:'toggle',key:'a',label:'Input A'},{type:'toggle',key:'b',label:'Input B'},
  {type:'choice',key:'gate',label:'Gate',options:['AND','OR','XOR','NAND','NOR']}],
 build:function(g,s){
  var base=mat(0x5a6675),offM=function(){return mat(0x56606b,{emissive:0x35d07f,emissiveIntensity:0});};
  var mA=offM(),mB=offM(),mY=offM();
  var ws={A:[[-4,.5,-1.5],[-2,.5,-1.5],[-2,.5,-.5],[-1.2,.5,-.5]],B:[[-4,.5,1.5],[-2,.5,1.5],[-2,.5,.5],[-1.2,.5,.5]],Y:[[1.2,.5,0],[4.4,.5,0]]};
  wire(g,ws.A,.1,mA);wire(g,ws.B,.1,mB);wire(g,ws.Y,.1,mY);
  var gate=put(g,Bx(2.4,1.6,2,mat(0x2c3a4a)),0,1,0);edges(gate,0x5d7390);
  var gl=label('AND',2,.9,'#9be7bd','#14202e');gl.rotation.x=-Math.PI/2;put(g,gl,0,1.81,0);
  var sw={};
  [['A',-1.5],['B',1.5]].forEach(function(p){
    put(g,Bx(1.2,.3,.9,base),-4.6,.15,p[1]);
    var lv=put(g,Bx(.34,.8,.34,mat(0xc9d1da,{emissive:0x35d07f,emissiveIntensity:0})),-4.6,.7,p[1]);sw[p[0]]=lv;
    var t=label(p[0],.5,.5,'#ffffff',null);t.rotation.x=-Math.PI/2;put(g,t,-5.4,.02,p[1]);
    hitbox(g,1.6,1.9,1.4,-4.6,.9,p[1],p[0].toLowerCase());
  });
  put(g,Bx(1,.5,1.2,base),4.9,.25,0);
  var bulbM=mat(0xfff0c0,{transparent:true,opacity:.75,roughness:.15,emissive:0x35d07f,emissiveIntensity:0});
  put(g,Sp(.6,bulbM),4.9,1.1,0);
  var light=new THREE.PointLight(0x7dffb0,0,8);light.position.set(4.9,1.3,0);g.add(light);
  tag(g,'output Y',4.9,2.2,0,1.8);var vt=vtag(g,0,3.1,0);
  var fA=new Flow(g,ws.A,6,0xbfffd8,.08),fB=new Flow(g,ws.B,6,0xbfffd8,.08),fY=new Flow(g,ws.Y,6,0xbfffd8,.08);
  var FN={AND:function(a,b){return a&&b;},OR:function(a,b){return a||b;},XOR:function(a,b){return a!==b;},NAND:function(a,b){return !(a&&b);},NOR:function(a,b){return !(a||b);}};
  var shown='',lastY=false;
  function setW(m,on,dt){m.emissiveIntensity=ease(m.emissiveIntensity,on?1:0,dt,14);m.color.setHex(on?0x35d07f:0x56606b);}
  return {
   update:function(dt){
    if(shown!==s.gate){setLabel(gl,s.gate);shown=s.gate;}
    var y=!!FN[s.gate](s.a,s.b);lastY=y;
    setW(mA,s.a,dt);setW(mB,s.b,dt);setW(mY,y,dt);
    sw.A.material.emissiveIntensity=s.a?1:0;sw.B.material.emissiveIntensity=s.b?1:0;
    sw.A.position.y=ease(sw.A.position.y,s.a?.9:.55,dt,16);sw.B.position.y=ease(sw.B.position.y,s.b?.9:.55,dt,16);
    bulbM.emissiveIntensity=ease(bulbM.emissiveIntensity,y?1.5:0,dt,12);light.intensity=bulbM.emissiveIntensity;
    fA.update(dt,3,s.a);fB.update(dt,3,s.b);fY.update(dt,3,y);vt.set('A='+(s.a?1:0)+'  B='+(s.b?1:0)+'  →  Y='+(y?1:0));
   },
   readout:function(){
    var f=FN[s.gate],h='<table class="tt"><tr><th>A</th><th>B</th><th>Y</th></tr>';
    [[0,0],[0,1],[1,0],[1,1]].forEach(function(r){
      var on=(!!r[0]===s.a)&&(!!r[1]===s.b);
      h+='<tr'+(on?' class="on"':'')+'><td>'+r[0]+'</td><td>'+r[1]+'</td><td>'+(f(!!r[0],!!r[1])?1:0)+'</td></tr>';
    });
    h+='</table>';
    return rows([['Gate',s.gate],['A',s.a?'1 (on)':'0 (off)'],['B',s.b?'1 (on)':'0 (off)'],['Output Y',lastY?'1 (on)':'0 (off)',lastY?'good':'']])+h;
   }};
 }},

/* 7. ENGINE */
{id:'engine',course:'cars',title:'The four-stroke engine',parts:[['Piston','Slides up and down in the cylinder.'],['Intake valve','Lets fuel and air in during the intake stroke.'],['Exhaust valve','Lets burnt gas out during the exhaust stroke.'],['Spark plug','Ignites the squeezed mixture.'],['Crankshaft','Turns the piston\'s up and down into rotation.']],maths:'<p>One cycle takes <strong>720°</strong> of crank turn: 180° for each of the four strokes.</p><p>The piston height follows the crank: <strong>y = r cos θ + √(l² − r² sin² θ)</strong>, where r is the crank radius and l the rod length.</p><p>The compression ratio is the cylinder volume at the bottom divided by the volume at the top.</p>',
 blurb:'Intake, compression, power, exhaust. Two turns of the crank for one push.',
 lead:'A petrol engine repeats four piston strokes. Only one of them, the power stroke, pushes the crank. The other three use momentum from the flywheel to keep things moving. Slow motion lets you see each valve and the spark.',
 steps:['Press the stroke buttons in order and watch the valves. The blue-ringed intake valve opens only on Intake.','On Compression both valves are shut and the gas is squeezed into a thin layer.','On Power the spark fires and the burning gas drives the piston down. Exhaust then pushes it all out.'],
 cam:{r:13.5,theta:.3,phi:1.2,target:[0,2.4,0]},gridY:-1.6,
 init:function(){return {rpm:20,phi:.2};},
 controls:[
  {type:'range',key:'rpm',label:'Crank speed (slow motion)',min:0,max:100,step:2,fmt:function(v){return v+' rpm';}},
  {type:'buttons',label:'Jump to stroke',buttons:[
   {label:'1 Intake',action:function(s){s.phi=.05;}},{label:'2 Compression',action:function(s){s.phi=Math.PI+.05;}},
   {label:'3 Power',action:function(s){s.phi=2*Math.PI+.05;}},{label:'4 Exhaust',action:function(s){s.phi=3*Math.PI+.05;}}]}],
 build:function(g,s){
  var R=.9,L=2.6,HEAD=4.2,steel=mat(0xaab4bf,{metalness:.7,roughness:.35}),dark=mat(0x4a5663,{metalness:.5});
  var liner=put(g,new THREE.Mesh(new THREE.CylinderGeometry(1.1,1.1,2.8,40,1,true),glass(0xd7e3ee,.2)),0,2.8,0);
  var head=put(g,Bx(2.8,.6,2.4,glass(0xb6c3d0,.5)),0,4.5,0);edges(head,0x6f7d8c);
  function valve(x,col){
    var v=new THREE.Group();v.position.x=x;g.add(v);
    put(v,Cy(.06,.06,1.1,steel,10),0,4.75,0);put(v,Cy(.38,.38,.07,mat(col,{metalness:.5}),24),0,4.2,0);return v;
  }
  var vi=valve(-.55,0x3b82f6),ve=valve(.55,0xe8742a);
  put(g,Cy(.1,.1,.9,mat(0xe8e1d0),12),0,4.75,0);
  var spark=put(g,Sp(.3,new THREE.MeshBasicMaterial({color:0xfff2a8})),0,4.05,0);spark.visible=false;
  wire(g,[[-3.8,4.55,0],[-.55,4.55,0]],.3,glass(0x9ec5ee,.35));wire(g,[[.55,4.55,0],[3.8,4.55,0]],.3,glass(0xf0b184,.35));
  var gasM=mat(0x7ec8ff,{transparent:true,opacity:.55,emissive:0xff8a2b,emissiveIntensity:0,depthWrite:false});
  var gas=put(g,Cy(1.04,1.04,1,gasM,36),0,3.5,0);
  var pist=new THREE.Group();g.add(pist);
  put(pist,Cy(1.05,1.05,.7,mat(0x9aa6b2,{metalness:.6,roughness:.35}),36),0,0,0);
  [-.18,.05].forEach(function(y){put(pist,Cy(1.07,1.07,.06,dark,36),0,.25+y,0);});
  var wp=Cy(.12,.12,.9,dark,12);wp.rotation.x=Math.PI/2;put(pist,wp,0,-.1,0);
  var rod=new THREE.Mesh(new THREE.CylinderGeometry(.09,.09,1,12),mat(0x6e7b88,{metalness:.5}));g.add(rod);
  var crank=new THREE.Group();g.add(crank);
  var disc=Cy(1.2,1.2,.2,mat(0x57626f,{metalness:.5}),40);disc.rotation.x=Math.PI/2;put(crank,disc,0,0,-.3);
  put(crank,Bx(.2,1.2,.1,mat(0x2c3640)),0,-.5,-.18);
  var pin=Cy(.2,.2,.5,mat(0xe3b04b,{metalness:.6}),16);pin.rotation.x=Math.PI/2;put(crank,pin,0,R,-.12);
  var shaft=Cy(.18,.18,.8,steel,16);shaft.rotation.x=Math.PI/2;put(g,shaft,0,0,-.2);
  tag(g,'intake valve',-3.3,5.4,0,2.3);tag(g,'exhaust valve',3.4,5.4,0,2.5);tag(g,'spark plug',0,6.1,0,2.1);tag(g,'piston',-2.9,2.5,0,1.5);tag(g,'crankshaft',0,-1.7,0,2.2);var vt=vtag(g,3.4,2.6,0);
  var fIn=new Flow(g,[[-3.8,4.55,0],[-.55,4.55,0],[-.55,4.0,0]],8,0x7ec8ff,.1);
  var fEx=new Flow(g,[[.55,4.0,0],[.55,4.55,0],[3.8,4.55,0]],8,0xc7ced6,.1);
  var NAMES=['Intake','Compression','Power','Exhaust'];
  var DESC=['The piston falls and the intake valve opens. Fuel and air are drawn in.','Both valves shut. The rising piston squeezes the mixture and heats it.','The spark fires. Burning gas expands and shoves the piston down.','The exhaust valve opens. The rising piston pushes burnt gas out.'];
  var TARGET=[new THREE.Color(0x7ec8ff),new THREE.Color(0x3b82f6),new THREE.Color(0xff8a2b),new THREE.Color(0x8a94a0)];
  var stroke=0;
  return {
   update:function(dt){
    s.phi=(s.phi+s.rpm/60*Math.PI*2*dt)%(4*Math.PI);
    var phi=s.phi,pn=R*Math.cos(phi)+Math.sqrt(L*L-R*R*Math.sin(phi)*Math.sin(phi));
    stroke=Math.floor(phi/Math.PI)%4;var frac=(phi/Math.PI)%1;
    pist.position.y=pn+.1;
    var A=new THREE.Vector3(0,pn,0),B=new THREE.Vector3(R*Math.sin(phi),R*Math.cos(phi),0),d=new THREE.Vector3().subVectors(A,B);
    rod.scale.y=d.length();rod.position.copy(B).addScaledVector(d,.5);rod.quaternion.setFromUnitVectors(new THREE.Vector3(0,1,0),d.normalize());
    crank.rotation.z=-phi;
    vi.position.y=-(stroke===0?Math.sin(frac*Math.PI)*.28:0);ve.position.y=-(stroke===3?Math.sin(frac*Math.PI)*.28:0);
    spark.visible=phi>=2*Math.PI&&phi<2*Math.PI+.35;
    var top=pn+.45,h=Math.max(.01,HEAD-top);gas.scale.y=h;gas.position.y=top+h/2;
    if(dt===0)gasM.color.copy(TARGET[stroke]);else gasM.color.lerp(TARGET[stroke],Math.min(1,dt*6));
    gasM.emissiveIntensity=stroke===2?Math.max(0,1.2-frac*1.1):0;
    gasM.opacity=stroke===0?.4:(stroke===1?.65:.6);
    fIn.update(dt,3.5,stroke===0&&s.rpm>0);fEx.update(dt,3.5,stroke===3&&s.rpm>0);vt.set((stroke+1)+'. '+NAMES[stroke]);
   },
   readout:function(){
    return rows([['Stroke',(stroke+1)+' of 4: '+NAMES[stroke],stroke===2?'good':''],['Crank angle',Math.round(s.phi*180/Math.PI)+'° of 720°'],['Intake valve',stroke===0?'open':'shut'],['Exhaust valve',stroke===3?'open':'shut'],['Spark',(s.phi>=2*Math.PI&&s.phi<2*Math.PI+.35)?'FIRING':'—']])+'<p class="formula">'+DESC[stroke]+'</p>';
   }};
 }},

/* 8. BRAKES */
{id:'brakes',course:'cars',title:'How a disc brake works',parts:[['Disc','Spins with the wheel. Friction on it slows the car.'],['Pads','Squeezed against both faces of the disc.'],['Caliper','Holds the pads and the pistons that push them.'],['Tyre','Grips the road. The brakes only help it do so.']],maths:'<p>Kinetic energy: <strong>E = ½ m v²</strong>. Brakes turn all of it into heat.</p><p>Heat power: <strong>P = m × v × a</strong>, mass times speed times deceleration.</p><p>Double the speed and the energy to lose is <strong>four times</strong> bigger, so stopping distance grows with the square of speed.</p>',
 blurb:'Pads squeeze a spinning disc. All that speed has to go somewhere, and it becomes heat.',
 lead:'A brake does not remove energy, it converts it. Friction between the pads and the disc turns a moving car into hot metal. Brake hard and often enough and the disc overheats, so the brakes fade.',
 steps:['Push the pedal to about half. Watch the pads close on the disc and the speed fall.','Press Get up to 100 km/h, then stand on the pedal. Note the stopping distance and the temperature.','Repeat hard stops without letting the disc cool. Past about 450 °C the brakes lose bite and the stop gets longer.'],
 cam:{r:9.5,theta:.65,phi:1.2,target:[0,0,0]},gridY:-2.5,
 init:function(){return {pedal:0,v:60/3.6,T:25,dist:0,moving:true};},
 controls:[
  {type:'range',key:'pedal',label:'Brake pedal',min:0,max:1,step:.05,fmt:function(v){return Math.round(v*100)+' %';}},
  {type:'buttons',buttons:[
   {label:'Get up to 100 km/h',action:function(s){s.v=100/3.6;s.dist=0;}},
   {label:'Cool the disc',action:function(s){s.T=25;}}]}],
 build:function(g,s){
  var steel=mat(0xaab4bf,{metalness:.8,roughness:.35}),discM=mat(0x9aa6b2,{metalness:.8,roughness:.35,emissive:0xff5a1f,emissiveIntensity:0});
  var wheel=new THREE.Group();g.add(wheel);wheel.userData.act=function(s){s.v=100/3.6;s.dist=0;};
  var tyre=new THREE.Mesh(new THREE.TorusGeometry(1.9,.55,20,48),mat(0x232a31,{roughness:.9}));wheel.add(tyre);
  for(var i=0;i<24;i++){var a=i/24*Math.PI*2,tb=Bx(.14,.3,.5,mat(0x3a444e));tb.position.set(Math.cos(a)*2.45,Math.sin(a)*2.45,0);tb.rotation.z=a+Math.PI/2;wheel.add(tb);}
  var disc=Cy(1.3,1.3,.14,discM,48);disc.rotation.x=Math.PI/2;wheel.add(disc);disc.userData.act=function(s){s.T=25;};
  var hub=Cy(.55,.55,.5,steel,24);hub.rotation.x=Math.PI/2;put(wheel,hub,0,0,.2);
  for(i=0;i<14;i++){var b=i/14*Math.PI*2,h=Cy(.09,.09,.2,mat(0x161b20),10);h.rotation.x=Math.PI/2;h.position.set(Math.cos(b)*.95,Math.sin(b)*.95,0);wheel.add(h);}
  var rim=new THREE.Mesh(new THREE.TorusGeometry(1.5,.12,12,40),mat(0xd5dbe1,{metalness:.8,roughness:.3}));put(wheel,rim,0,0,.5);
  for(i=0;i<5;i++){var c=i/5*Math.PI*2,sp=Bx(1.1,.22,.12,mat(0xd5dbe1,{metalness:.8,roughness:.3}));sp.position.set(Math.cos(c)*.95,Math.sin(c)*.95,.5);sp.rotation.z=c;wheel.add(sp);}
  var calM=mat(0xd8402a,{metalness:.3,roughness:.5}),padM=mat(0x2b2b2b,{roughness:.9});
  var pdrag={key:'pedal',min:0,max:1,step:.05,axis:'y',k:-.5,release:0};
  put(g,Bx(1.5,.4,1.4,calM),0,1.5,0).userData.drag=pdrag;
  put(g,Bx(1.5,.9,.2,calM),0,1.05,.65).userData.drag=pdrag;put(g,Bx(1.5,.9,.2,calM),0,1.05,-.65).userData.drag=pdrag;
  var padF=put(g,Bx(.95,.55,.14,padM),0,1.0,.3),padB=put(g,Bx(.95,.55,.14,padM),0,1.0,-.3);padF.userData.drag=pdrag;padB.userData.drag=pdrag;
  tag(g,'caliper',0,2.35,0,1.5);tag(g,'brake pad',1.9,1.0,.6,2.0);tag(g,'disc',-2.2,.2,.6,1.2);var vt=vtag(g,0,3.3,0);
  var fade=1,a=0,pw=0;
  return {
   update:function(dt){
    fade=1-clamp((s.T-450)/600,0,.6);
    a=s.v>0?s.pedal*9*fade:0;
    var gap=.06+(1-s.pedal)*.28;
    padF.position.z=ease(padF.position.z,.07+gap,dt,20);padB.position.z=ease(padB.position.z,-(.07+gap),dt,20);
    if(dt>0){
      var nv=Math.max(0,s.v-(a+.12)*dt);
      if(s.pedal>.02&&s.v>0)s.dist+=s.v*dt;else if(s.pedal<=.02)s.dist=s.v>0?s.dist:s.dist;
      pw=400*s.v*a;
      s.T+=pw*dt/1500-(s.T-25)*(.01+.0015*s.v)*dt;s.T=clamp(s.T,25,900);
      s.v=nv;wheel.rotation.z-=s.v*.45*dt;
    }
    discM.emissiveIntensity=clamp((s.T-250)/450,0,1)*1.5;vt.set((s.v*3.6).toFixed(0)+' km/h · '+Math.round(s.T)+' °C');
   },
   readout:function(){
    var kmh=s.v*3.6,st=s.v<=0.01?'stopped':(s.T>450?'BRAKES FADING':(s.T>250?'hot':'normal'));
    return rows([['Speed',kmh.toFixed(0)+' km/h'],['Pedal',Math.round(s.pedal*100)+' %'],['Deceleration',a.toFixed(1)+' m/s² ('+(a/9.81).toFixed(2)+' g)'],['Disc temperature',Math.round(s.T)+' °C',s.T>450?'bad':''],['Distance while braking',s.dist.toFixed(0)+' m'],['Status',st,s.T>450?'bad':(s.v<=.01?'good':'')]])+
     '<p class="formula">Heat power = mass × speed × deceleration = 400 kg × '+s.v.toFixed(1)+' m/s × '+a.toFixed(1)+' m/s² = '+(pw/1000).toFixed(0)+' kW</p>';
   }};
 }}
];
var E=[47,56,68,82,100,120,150,180,220,270,330,390,470,560,680,820,1000,1200,1500,1800,2200,2700,3300,3900,4700];

