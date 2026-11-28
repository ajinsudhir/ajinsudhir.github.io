'use strict';
/* lessons-home.js: circuit breaker, what costs money at home, a dripping tap. */

LESSONS.push(

/* BREAKER */
{id:'breaker',course:'home',title:'Why the breaker trips',
 blurb:'Switch on appliances until the breaker trips. Then see what happens when the cable is too thin.',
 lead:'Every appliance draws current, and current heats wire. A breaker is a safety switch that cuts the power when the current stays above its rating. It is there to protect the cable in the wall, not just the appliance. A breaker that is too big for the cable is dangerous.',
 steps:['Turn on the kettle and the heater with the 16 A breaker. Watch the current and the cable temperature.','Turn on the toaster too. The breaker trips. Press Reset breaker.','Choose the 32 A breaker with the thin 1.0 mm² cable, then turn everything on. The breaker never trips and the cable burns.'],
 parts:[['Consumer unit','The fuse box. It holds the breaker.'],['Breaker','Trips when current stays above its rating.'],['Cable','Carries current to the appliances. It heats up with more current.'],['Appliances','Kettle, heater, toaster and lights.']],
 maths:'<p>Current: <strong>I = P ÷ V</strong>. A 2200 W kettle on 230 V draws 2200 ÷ 230 = 9.6 A.</p><p>Currents add when appliances share a circuit. The breaker trips faster the more it is overloaded: slightly over takes a while, far over is almost instant.</p><p>Heat in a cable is <strong>I² × R</strong>. Doubling the current gives four times the heat, so a cable rated for 16 A must be protected by a breaker of 16 A or less.</p>',
 cam:{r:13,theta:.25,phi:1.1,target:[1,1.4,1]},
 init:function(){return {kettle:false,heater:false,toaster:false,lamps:true,brk:'16 A',wire:'1.5 mm²',tripped:false,burnt:false,h:0,wt:25,flash:0,reset:false,fix:false,short:false};},
 controls:[
  {type:'toggle',group:'Appliances',key:'kettle',label:'Kettle 2200 W'},{type:'toggle',key:'heater',label:'Heater 2000 W'},{type:'toggle',key:'toaster',label:'Toaster 900 W'},{type:'toggle',key:'lamps',label:'Lights 120 W'},
  {type:'choice',key:'brk',label:'Breaker rating',options:['10 A','16 A','32 A']},
  {type:'choice',key:'wire',label:'Cable thickness',options:['1.0 mm²','1.5 mm²','2.5 mm²']},
  {type:'buttons',label:'Actions',buttons:[{label:'Reset breaker',action:function(s){s.reset=true;}},{label:'Short circuit',action:function(s){s.short=true;}},{label:'Replace cable',action:function(s){s.fix=true;}}]}],
 build:function(g,s){
  var W={kettle:2200,heater:2000,toaster:900,lamps:120},AMP={'1.0 mm²':10,'1.5 mm²':16,'2.5 mm²':25},V=230;
  var cuM=mat(0xd18a3c,{metalness:.7,roughness:.3});
  put(g,Bx(18,.3,7,mat(0xc9b88a)),0,-.15,1);
  put(g,Bx(2.4,3.6,.8,mat(0x8b97a3)),-6,1.8,-.4);var lever=Bx(.35,1,.3,mat(0xd4512d));lever.position.set(-6,2.2,.2);g.add(lever);
  tag(g,'breaker',-6,4.4,-.4);
  var wp=[[-5,.7,.2],[-5,.7,2.6],[8,.7,2.6]];wire(g,wp,.09,cuM);tag(g,'cable',3,1.5,2.6);
  var spur=[-2,1.5,5,8];spur.forEach(function(x){wire(g,[[x,.7,2.6],[x,.7,1.1]],.06,cuM);});
  var kettle=Cy(.55,.45,1.1,mat(0xb7c0c9,{metalness:.6}),20);kettle.position.set(-2,.55,.5);kettle.userData.toggle='kettle';g.add(kettle);
  var hMat=mat(0xe5a93a,{emissive:0xff4a10,emissiveIntensity:0});hitbox(g,1.8,1.8,.9,1.5,.8,.6,'heater');put(g,Bx(1.6,1.6,.5,mat(0x4b5866)),1.5,.8,.5);put(g,Bx(1.2,1.1,.1,hMat),1.5,.8,.8);
  var tMat=mat(0xe5a93a,{emissive:0xff4a10,emissiveIntensity:0});hitbox(g,1.7,1.0,1.1,5,.5,.5,'toaster');put(g,Bx(1.5,.8,.9,mat(0x8b97a3,{metalness:.5})),5,.4,.5);put(g,Bx(1.1,.1,.5,tMat),5,.82,.5);
  var lMat=mat(0xfff0c0,{transparent:true,opacity:.8,emissive:0xffc13a,emissiveIntensity:0});put(g,Cy(.12,.12,1.3,mat(0x4b5866),10),8,.65,.5);put(g,Sp(.6,lMat),8,1.6,.5);hitbox(g,1.5,2.4,1.5,8,1.2,.5,'lamps');
  var kMat=kettle.material;
  tag(g,'kettle',-2,1.9,.5);tag(g,'heater',1.5,2.4,.5);tag(g,'toaster',5,1.6,.5);tag(g,'lights',8,2.8,.5);
  var vI=vtag(g,-6,5.4,-.4),vT=vtag(g,3,2.4,2.6);
  var flow=new Flow(g,wp,18,0xffd25a,.1);
  function P(){var p=0;for(var k in W)if(s[k])p+=W[k];return p;}
  return {
   update:function(dt){
    if(s.reset){s.tripped=false;s.h=0;s.reset=false;}
    if(s.fix){s.burnt=false;s.wt=25;s.fix=false;}
    if(s.short){s.short=false;s.tripped=true;s.flash=.5;}
    var rating=parseInt(s.brk,10),amp=AMP[s.wire];
    var I=(s.tripped||s.burnt)?0:P()/V;
    if(!s.tripped&&!s.burnt&&dt>0){
      var r=I/rating;
      if(r>1)s.h+=(r-1)*2*dt;else s.h=Math.max(0,s.h-dt*.5);
      if(s.h>=1){s.tripped=true;s.flash=.5;I=0;}
    }
    var tgt=25+65*Math.pow(I/amp,2);
    if(dt>0)s.wt+=(tgt-s.wt)*Math.min(1,dt*.8);
    if(!s.burnt&&s.wt>140){s.burnt=true;s.flash=.5;}
    if(s.flash>0)s.flash=Math.max(0,s.flash-dt);
    cuM.color.setHex(s.burnt?0x2a2a2a:lerpHex(0xd18a3c,0xff3b30,(s.wt-40)/100));
    lever.rotation.z=ease(lever.rotation.z,s.tripped?-.9:.0,dt,14);
    hMat.emissiveIntensity=s.heater&&!s.tripped&&!s.burnt?1:0;tMat.emissiveIntensity=s.toaster&&!s.tripped&&!s.burnt?1:0;
    lMat.emissiveIntensity=s.lamps&&!s.tripped&&!s.burnt?1.2:0;
    kMat.emissive.setHex(s.kettle&&!s.tripped&&!s.burnt?0x2f7fd0:0x000000);kMat.emissiveIntensity=s.kettle&&!s.tripped&&!s.burnt?.5:0;
    flow.update(dt,I*.35+.2,I>.01);
    vI.set(s.tripped?'TRIPPED':(s.burnt?'NO POWER':I.toFixed(1)+' A'));vT.set(s.burnt?'BURNT OUT':Math.round(s.wt)+' °C');
   },
   readout:function(){
    var rating=parseInt(s.brk,10),amp=AMP[s.wire],p=P(),Idem=p/V;
    var cable=s.burnt?'BURNT':(s.wt>90?'too hot':(s.wt>60?'warm':'cool'));
    var danger=rating>amp?'<p class="note">Danger: this breaker ('+rating+' A) is bigger than the cable can carry ('+amp+' A). It will not trip before the cable overheats.</p>':'';
    return rows([['Appliances',p+' W'],['Current',(s.tripped||s.burnt?0:Idem).toFixed(1)+' A',Idem>rating?'bad':''],['Breaker',rating+' A · '+(s.tripped?'TRIPPED':'on'),s.tripped?'bad':''],['Cable can carry',amp+' A'],['Cable temperature',Math.round(s.wt)+' °C · '+cable,s.burnt||s.wt>90?'bad':'good']])+
     '<p class="formula">I = P ÷ V = '+p+' ÷ '+V+' = '+Idem.toFixed(1)+' A</p>'+danger;
   }};
 }},

/* ENERGY */
{id:'energy',course:'home',title:'What costs money at home',
 blurb:'Switch things on and see which ones really drive your electricity bill.',
 lead:'Power is how fast something uses energy. Energy is power times time, and energy is what you pay for. A small thing left on all day can cost more than a big thing used for a few minutes.',
 steps:['Turn on the heater and see how one device dominates the bill.','Turn on the kettle. It is powerful, but look at how little it costs per month.','Switch the bulbs to LED and turn off standby gadgets. Add up the monthly saving.'],
 parts:[['Columns','Monthly cost of each appliance. Taller means more money.'],['Meter','The disc spins faster the more power you use.'],['Coins','The stack grows with your total monthly cost.']],
 maths:'<p>Energy in kilowatt-hours: <strong>kWh = kW × hours</strong>. A 2000 W heater for 3 hours is 2 × 3 = 6 kWh.</p><p>Cost: <strong>cost = kWh × price per kWh</strong>.</p><p>Appliance hours here are typical daily use: heater 3 h, kettle 25 min, TV 4 h, lights 5 h, PC 4 h, washer 40 min, standby and fridge all day (the fridge motor runs only part of the time).</p>',
 cam:{r:13,theta:.15,phi:1.0,target:[1,2,0]},
 init:function(){return {fridge:true,heater:false,kettle:false,tv:true,lights:true,wash:false,pc:false,standby:true,bulbs:'Old 60 W',rate:.25};},
 controls:[
  {type:'toggle',group:'Appliances in use',key:'fridge',label:'Fridge'},{type:'toggle',key:'heater',label:'Heater'},{type:'toggle',key:'kettle',label:'Kettle'},{type:'toggle',key:'tv',label:'TV'},
  {type:'toggle',key:'lights',label:'Lights'},{type:'toggle',key:'wash',label:'Washer'},{type:'toggle',key:'pc',label:'Gaming PC'},{type:'toggle',key:'standby',label:'Standby'},
  {type:'choice',key:'bulbs',label:'Light bulbs',options:['Old 60 W','LED 9 W']},
  {type:'range',key:'rate',label:'Electricity price',min:.05,max:.6,step:.01,fmt:function(v){return '$'+v.toFixed(2)+' per kWh';}}],
 build:function(g,s){
  var A=[['fridge','Fridge',150,.96,0x4f8fb5],['heater','Heater',2000,6,0xd4512d],['kettle','Kettle',2200,.88,0xb7c0c9],['tv','TV',100,.4,0x3a4a5e],['lights','Lights',360,1.8,0xe5a93a],['wash','Washer',1000,.7,0x8bbf6a],['pc','Gaming PC',200,.8,0x7d5ba6],['standby','Standby',25,.6,0x8b97a3]];
  put(g,Bx(19,.3,8,mat(0xc9b88a)),0,-.15,0);
  var cols=[],tags=[],hts=[],i;
  for(i=0;i<8;i++){
    var m=mat(A[i][4]),c=Bx(1.3,1,1.3,m);c.position.set(-7+i*2,.5,2);g.add(c);cols.push(c);hts.push(.05);
    tags.push(tag(g,A[i][1],-7+i*2,1.4,2));
    hitbox(g,1.7,2.4,1.7,-7+i*2,1.2,2,A[i][0]);
  }
  put(g,Bx(3,3.4,1.2,mat(0xdfe5ea)),0,1.7,-2.4);
  var disc=put(g,Cy(1.0,1.0,.15,mat(0xffffff),32),0,3.6,-2.4),mark=Bx(.3,.2,.5,mat(0xd4512d));mark.position.set(.6,.12,0);disc.add(mark);
  var vt=vtag(g,0,5.4,-2.4);tag(g,'meter',-2.6,2.6,-2.4);
  var coins=[];for(i=0;i<30;i++){var cn=Cy(.5,.5,.14,mat(0xe5a93a,{metalness:.5}),16);cn.position.set(8,.07+i*.15,-2);cn.visible=false;g.add(cn);coins.push(cn);}
  var ang=0;
  function item(k){
    var a=A[k],kwh=a[3],w=a[2];
    if(a[0]==='lights'&&s.bulbs==='LED 9 W'){kwh=.27;w=54;}
    return {kwh:kwh,w:w,on:!!s[a[0]]};
  }
  function calc(){
    var kwh=0,w=0,best=-1,bestK=0,k;
    for(k=0;k<8;k++){var it=item(k);if(it.on){kwh+=it.kwh;w+=it.w;if(it.kwh>bestK){bestK=it.kwh;best=k;}}}
    return {kwh:kwh,w:w,day:kwh*s.rate,mon:kwh*30*s.rate,co2:kwh*30*.4,best:best};
  }
  return {
   update:function(dt){
    var c=calc();
    for(var k=0;k<8;k++){var it=item(k),tgt=it.on?clamp(it.kwh*30*s.rate*.12,.05,8):.05;hts[k]=ease(hts[k],tgt,dt,8);
      cols[k].scale.y=hts[k];cols[k].position.y=hts[k]/2;tags[k].position.y=hts[k]+.9;}
    ang+=c.w/1000*dt*2;disc.rotation.y=ang;
    var n=Math.min(30,Math.round(c.mon/6));for(var j=0;j<30;j++)coins[j].visible=j<n;
    vt.set('$'+c.mon.toFixed(0)+' per month');
   },
   readout:function(){
    var c=calc(),bt=c.best>=0?A[c.best][1]:'nothing on';
    var saved=(s.bulbs==='Old 60 W'&&s.lights)?'<p class="note">Swapping these bulbs to LED would save about $'+((1.8-.27)*30*s.rate).toFixed(2)+' per month.</p>':'';
    return rows([['Power now',c.w+' W'],['Energy per day',c.kwh.toFixed(2)+' kWh'],['Cost per day','$'+c.day.toFixed(2)],['Cost per month','$'+c.mon.toFixed(2)],['CO₂ per month',c.co2.toFixed(0)+' kg'],['Biggest cost',bt]])+
     '<p class="formula">Cost = kWh × price = '+c.kwh.toFixed(2)+' × $'+s.rate.toFixed(2)+' = $'+c.day.toFixed(2)+' per day</p>'+saved;
   }};
 }},

/* TAP */
{id:'tap',course:'home',title:'The dripping tap',
 blurb:'One drip a second sounds like nothing. Add it up over a year.',
 lead:'A dripping tap wastes water slowly but steadily. A worn rubber washer is usually the cause, and it costs a few cents to replace. See how the litres and the money add up.',
 steps:['Start at 60 drips a minute, about one a second.','Raise it to 200 drips a minute and watch the yearly total.','Switch on Replace the washer and the leak stops.'],
 parts:[['Tap','The valve. A rubber washer presses against a seat to seal it.'],['Drops','About 20 drops make a millilitre.'],['Bucket','Collects the drips so you can see them add up.']],
 maths:'<p>One drop is about 0.05 mL, so <strong>20 drops = 1 mL</strong>.</p><p>Litres per day = drips per minute × 60 × 24 × 0.05 ÷ 1000.</p><p>At 60 drips per minute: 60 × 1440 × 0.05 ÷ 1000 ≈ 4.3 L per day, or about 1,580 L a year.</p>',
 cam:{r:11,theta:.25,phi:1.15,target:[0,2.4,0]},
 init:function(){return {dpm:60,fix:false,price:3};},
 controls:[
  {type:'range',key:'dpm',label:'Drips per minute',min:5,max:300,step:5,fmt:function(v){return v+' per minute';}},
  {type:'range',key:'price',label:'Water price',min:1,max:8,step:.5,fmt:function(v){return '$'+v.toFixed(2)+' per 1000 L';}},
  {type:'toggle',key:'fix',label:'Replace the washer'}],
 build:function(g,s){
  var steel=mat(0xb7c0c9,{metalness:.7,roughness:.3});
  put(g,Bx(12,.4,6,mat(0xdfe5ea)),0,-.2,0);
  put(g,Cy(.45,.45,3.2,steel,20),-2.4,1.6,-1);
  var hM=mat(0xd4512d,{emissive:0x35d07f,emissiveIntensity:0}),handle=put(g,Bx(.9,.7,.9,hM),-2.4,3.5,-1);handle.userData.drag={key:'dpm',min:5,max:300,step:5,axis:'y',k:90};
  var spout=Cy(.3,.3,2.6,steel,16);spout.rotation.z=Math.PI/2;put(g,spout,-1.2,3.2,-1);spout.userData.toggle='fix';hitbox(g,3.2,1.2,1.4,-1.3,3.1,-1,'fix');
  put(g,Cy(.3,.3,.6,steel,16),0,2.9,-1);
  tag(g,'tap',-2.4,4.7,-1);tag(g,'worn washer',-3.9,2.2,-1);
  var bucket=put(g,Cy(1.4,1.1,2.2,glass(0xbfd8ea,.3),32,true),0,1.1,-1);
  var waterM=mat(0x4f9fd8,{transparent:true,opacity:.85}),water=put(g,Cy(1.05,1.05,1,waterM,28),0,.1,-1);
  var dropM=new THREE.MeshBasicMaterial({color:0x2f7fd0}),drops=[],i,N=6;
  for(i=0;i<N;i++){var d=new THREE.Mesh(new THREE.SphereGeometry(.13,10,8),dropM);d.visible=false;g.add(d);drops.push(d);}
  var vt=vtag(g,0,4.6,-1),u=0,lvl=0,rate=0;
  function calc(){var d=s.fix?0:s.dpm,perDay=d*1440*.05/1000;return {d:d,day:perDay,yr:perDay*365,cost:perDay*365*s.price/1000,baths:perDay*365/80};}
  return {
   update:function(dt){
    var d=s.fix?0:s.dpm;rate=ease(rate,d/60,dt,6);
    u+=rate*dt;
    if(dt>0)lvl=Math.min(1,lvl+rate*dt*.004);if(lvl>=1)lvl=0;
    var hh=Math.max(.001,lvl*1.8);water.scale.y=hh;water.position.y=.1+hh/2;
    for(var k=0;k<N;k++){
      var ph=((u/N+k/N)%1),prog=rate>.01?ph*N/(rate*.45):2;
      if(prog<1){drops[k].visible=true;drops[k].position.set(-.02,3.0-prog*(3.0-(.1+hh)),-1);}else drops[k].visible=false;
    }
    hM.color.setHex(s.fix?0x35d07f:0xd4512d);hM.emissiveIntensity=ease(hM.emissiveIntensity,s.fix?.6:0,dt,8);
    vt.set(s.fix?'fixed':Math.round(d)+' drips/min');
   },
   readout:function(){
    var c=calc();
    return rows([['Drips',c.d+' per minute'],['Water wasted per day',c.day.toFixed(1)+' L'],['Per year',Math.round(c.yr).toLocaleString('en-US')+' L'],['Cost per year','$'+c.cost.toFixed(2)],['Same as',c.baths.toFixed(0)+' baths a year']])+
     '<p class="formula">Litres per day = '+c.d+' × 1440 × 0.05 ÷ 1000 = '+c.day.toFixed(1)+' L</p><p class="note">A new washer costs a few cents and takes ten minutes. The bucket fills faster than real time so you can see the trend.</p>';
   }};
 }}

);
