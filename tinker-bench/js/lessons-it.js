'use strict';
/* lessons-it.js: binary numbers, packets on a network, Wi-Fi signal. */

LESSONS.push(

/* BINARY */
{id:'binary',course:'computing',title:'Counting in binary',
 blurb:'Eight switches make any number from 0 to 255, and a letter, and a colour.',
 lead:'Computers only have switches that are on or off, so they count with two digits instead of ten. Each switch, called a bit, is worth double the one to its right: 1, 2, 4, 8, 16, 32, 64, 128. Add up the ones that are on and you have the number.',
 steps:['Flip only the 1 switch, then only the 2, then both. Watch the total.','Pick "Make 42" and find the switches that add to it.','Pick "Make 65 (A)". The same number is also the letter A in text.'],
 parts:[['Bit','One switch: 0 (off) or 1 (on).'],['Place value','What a bit is worth: 1, 2, 4, 8, 16, 32, 64 or 128.'],['Byte','Eight bits together. It holds 256 different values.'],['Lamp','Lights when its bit is 1.']],
 maths:'<p>Value = the sum of the place values of the bits that are on. For <strong>00101010</strong>: 32 + 8 + 2 = 42.</p><p>n bits can hold <strong>2<sup>n</sup></strong> values. 8 bits: 256. 16 bits: 65,536. 32 bits: about 4.3 billion.</p><p>Hexadecimal groups four bits per digit (0–9, A–F), so one byte is two hex digits.</p>',
 cam:{r:12,theta:0,phi:1.0,target:[0,1.6,0]},
 init:function(){var o={goal:'Free play'},i;for(i=0;i<8;i++)o['b'+i]=false;return o;},
 controls:[
  {type:'toggle',group:'Bits (tap to flip)',key:'b0',label:'128'},{type:'toggle',key:'b1',label:'64'},{type:'toggle',key:'b2',label:'32'},{type:'toggle',key:'b3',label:'16'},
  {type:'toggle',key:'b4',label:'8'},{type:'toggle',key:'b5',label:'4'},{type:'toggle',key:'b6',label:'2'},{type:'toggle',key:'b7',label:'1'},
  {type:'choice',key:'goal',label:'Challenge',options:['Free play','Make 42','Make 65 (A)','Make 200','Make 255']}],
 build:function(g,s){
  var lamps=[],levers=[],ons=[],bright=[],tags=['128','64','32','16','8','4','2','1'],i;
  put(g,Bx(17,.3,4.5,mat(0xc9b88a)),0,-.15,0);
  for(i=0;i<8;i++){
    (function(i){
      var x=-7+i*2,m=mat(0xffe08a,{transparent:true,opacity:.9,roughness:.2,emissive:0xffb020,emissiveIntensity:0});
      put(g,Bx(1.5,.5,1.5,mat(0x4b5866)),x,.25,0);
      var lv=Bx(.3,1.3,.3,mat(0xd4512d));lv.position.set(x,.9,0);g.add(lv);levers.push(lv);
      put(g,Cy(.12,.12,1.2,mat(0x8b97a3),10),x,1.7,0);
      put(g,Sp(.6,m),x,2.7,0);lamps.push(m);bright.push(0);
      tag(g,tags[i],x,3.9,0);
      hitbox(g,1.7,3.9,1.7,x,1.9,0,'b'+i);
    })(i);
  }
  var v1=vtag(g,0,5.5,0),v2=vtag(g,0,4.8,0);
  function val(){var v=0;for(var i=0;i<8;i++)if(s['b'+i])v+=Math.pow(2,7-i);return v;}
  function goalVal(){var m=/(\d+)/.exec(s.goal);return m?+m[1]:null;}
  function chr(v){return v>32&&v<127?String.fromCharCode(v):(v===32?'space':'none');}
  return {
   update:function(dt){
    for(var i=0;i<8;i++){
      var on=!!s['b'+i];bright[i]=ease(bright[i],on?1:0,dt,14);
      lamps[i].emissiveIntensity=bright[i]*1.6;
      levers[i].rotation.z=ease(levers[i].rotation.z,on?-.75:.75,dt,14);
    }
    var v=val();v1.set('VALUE '+v);v2.set('HEX '+(v<16?'0':'')+v.toString(16).toUpperCase());
   },
   readout:function(){
    var v=val(),b='',on=[],i,gv=goalVal();
    for(i=0;i<8;i++){b+=s['b'+i]?'1':'0';if(s['b'+i])on.push(Math.pow(2,7-i));}
    var rws=[['Binary',b.slice(0,4)+' '+b.slice(4)],['Decimal',String(v)],['Hex',(v<16?'0':'')+v.toString(16).toUpperCase()],['As a letter',chr(v)]];
    if(gv!==null)rws.push(['Goal',gv+(v===gv?' matched!':''),v===gv?'good':'']);
    return rows(rws)+'<p class="formula">Value = '+(on.length?on.join(' + '):'0')+' = '+v+'</p><p class="note">Each bit is worth double the one to its right. Eight bits give 256 values, 0 to 255.</p>';
   }};
 }},

/* PACKETS */
{id:'packet',course:'computing',title:'A download crosses the internet',
 blurb:'Files travel as small packets. See how distance and packet loss slow a download.',
 lead:'A file is cut into packets, each sent separately and reassembled at the other end. The delay of a round trip and any lost packets matter as much as the headline speed. A lost packet has to be sent again, and the sender slows down when it sees loss.',
 steps:['Start with Wi-Fi, a photo and no loss. It is nearly instant.','Add 2% packet loss. Compare the real speed with the connection speed.','Switch to Satellite and see how a long round trip hurts even small downloads.'],
 parts:[['Laptop','Where you asked for the file.'],['Router','Connects your home to the wider internet.'],['ISP','Your internet provider. It carries traffic between towns.'],['Server','The computer that holds the file.'],['Packet','A small chunk of data with an address on the front.']],
 maths:'<p>Round trip time (RTT) is the delay for a message to go out and come back.</p><p>With packet loss p, a typical TCP connection tops out at about <strong>speed ≤ 1.22 × MSS ÷ (RTT × √p)</strong>, where MSS is about 1460 bytes. Real speed is the smaller of that and the line speed.</p><p>Time ≈ <strong>size × 8 ÷ speed + 3 × RTT</strong>, the extra for setting up the connection.</p>',
 cam:{r:13,theta:.15,phi:1.1,target:[0,.8,0]},
 init:function(){return {conn:'Wi-Fi',file:'Photo (5 MB)',loss:0,dist:1,prog:0,again:false};},
 controls:[
  {type:'choice',key:'conn',label:'Your connection',options:['Ethernet','Wi-Fi','4G','Satellite']},
  {type:'choice',key:'file',label:'What you download',options:['Web page (2 MB)','Photo (5 MB)','Song (8 MB)','Movie (1500 MB)']},
  {type:'range',key:'loss',label:'Packet loss',min:0,max:10,step:.5,fmt:function(v){return v.toFixed(1)+' %';}},
  {type:'range',key:'dist',label:'Server distance',min:1,max:3,step:1,fmt:function(v){return ['same city','across the country','other side of the world'][v-1];}},
  {type:'buttons',buttons:[{label:'Download again',action:function(s){s.again=true;}}]}],
 build:function(g,s){
  var BW={'Ethernet':900,'Wi-Fi':100,'4G':40,'Satellite':25},BASE={'Ethernet':2,'Wi-Fi':6,'4G':40,'Satellite':550},DIST=[5,35,160],SIZE={'Web page (2 MB)':2,'Photo (5 MB)':5,'Song (8 MB)':8,'Movie (1500 MB)':1500};
  put(g,Bx(19,.3,6,mat(0xc9b88a)),0,-.15,0);
  var L=[-7.5,0,-.5],R=[-3,0,1.6],I=[2.5,0,-1.6],S=[7.5,0,.4];
  var cable=mat(0x8b97a3,{metalness:.5});
  wire(g,[[S[0],.5,S[2]],[I[0],.5,I[2]],[R[0],.5,R[2]],[L[0],.5,L[2]]],.06,cable);
  var again=function(s){s.again=true;};put(g,Bx(2,.15,1.4,mat(0x4b5866)),L[0],.1,L[2]).userData.act=again;var scr=put(g,Bx(2,1.3,.12,mat(0x3a4a5e)),L[0],.8,L[2]-.6);scr.rotation.x=-.2;scr.userData.act=again;
  put(g,Bx(1.8,.45,1.1,mat(0x3a4a5e)),R[0],.25,R[2]).userData.act=function(s){var o=['Ethernet','Wi-Fi','4G','Satellite'];s.conn=o[(o.indexOf(s.conn)+1)%4];s.again=true;syncChoice('conn',s.conn);};[-.5,.5].forEach(function(x){put(g,Cy(.05,.05,1.1,mat(0x1c2b26),8),R[0]+x,1,R[2]);});
  put(g,Bx(1.5,1.7,1.5,mat(0x4f8fb5)),I[0],.85,I[2]).userData.act=function(s){s.loss=s.loss>=10?0:s.loss+2.5;syncRange('loss',s.loss);s.again=true;};
  [0,1,2].forEach(function(k){put(g,Bx(1.5,.55,1.3,mat(0x5a6877)),S[0],.3+k*.62,S[2]).userData.act=function(s){s.dist=s.dist%3+1;syncRange('dist',s.dist);s.again=true;};});
  tag(g,'laptop',L[0],2.2,L[2]);tag(g,'router',R[0],1.8,R[2]);tag(g,'ISP',I[0],2.7,I[2]);tag(g,'server',S[0],2.8,S[2]);
  var vt=vtag(g,L[0],3.1,L[2]);
  var path=makePath([[S[0],.8,S[2]],[I[0],.8,I[2]],[R[0],.8,R[2]],[L[0],.8,L[2]]]);
  var N=12,pk=[],okM=mat(0xe5a93a),badM=mat(0xd4512d),i;
  for(i=0;i<N;i++){var m=Bx(.4,.28,.28,okM);m.visible=false;g.add(m);pk.push({m:m,t:i/N,lost:false,drop:.5});}
  function calc(){
    var bw=BW[s.conn],rtt=BASE[s.conn]+DIST[s.dist-1],p=s.loss/100,cap=p>0?0.01425/((rtt/1000)*Math.sqrt(p)):1e9,thr=Math.min(bw,cap),mb=SIZE[s.file],tm=mb*8/thr+3*rtt/1000;
    return {bw:bw,rtt:rtt,thr:thr,mb:mb,tm:tm,lossLimited:cap<bw};
  }
  function fmtT(t){return t<1?(t*1000).toFixed(0)+' ms':(t<120?t.toFixed(1)+' s':(t/60).toFixed(1)+' min');}
  return {
   update:function(dt){
    if(s.again){s.prog=0;s.again=false;}
    var c=calc(),D=clamp(c.tm,2,14);
    if(dt>0&&s.prog<1)s.prog=Math.min(1,s.prog+dt/D);
    var sp=.08+.3*clamp(Math.log(c.thr+1)/Math.log(1000),0,1),on=s.prog<1;
    for(var i=0;i<N;i++){
      var p=pk[i];
      if(dt>0&&on){p.t+=sp*dt;if(p.t>=1){p.t-=1;p.lost=Math.random()*100<s.loss*2;p.drop=.3+.4*Math.random();}}
      var gone=!on||(p.lost&&p.t>p.drop);
      p.m.visible=!gone;
      p.m.position.copy(path.at(p.t));
      p.m.material=p.lost?badM:okM;
    }
    vt.set(s.prog>=1?'done in '+fmtT(c.tm):Math.round(s.prog*100)+' %');
   },
   readout:function(){
    var c=calc();
    return rows([['Line speed',c.bw+' Mbps'],['Round trip',c.rtt+' ms'],['Packet loss',s.loss.toFixed(1)+' %'],['Real speed',c.thr<10?c.thr.toFixed(2)+' Mbps':Math.round(c.thr)+' Mbps',c.lossLimited?'bad':''],['File',c.mb+' MB'],['Download time',fmtT(c.tm),c.tm>60?'bad':'']])+
     '<p class="formula">Time ≈ '+c.mb+' × 8 ÷ '+(c.thr<10?c.thr.toFixed(2):Math.round(c.thr))+' + 3 × '+c.rtt+' ms = '+fmtT(c.tm)+'</p>'+(c.lossLimited?'<p class="note">Loss is the bottleneck here. The line could carry '+c.bw+' Mbps, but retransmissions hold the real speed to '+(c.thr<10?c.thr.toFixed(2):Math.round(c.thr))+' Mbps.</p>':'<p class="note">Red packets are lost on the way and must be sent again. The animation is time-compressed for large files.</p>');
   }};
 }},

/* WI-FI */
{id:'wifi',course:'computing',title:'Why Wi-Fi drops',
 blurb:'Move the laptop away, add walls, switch bands, and watch signal strength and speed change.',
 lead:'Wi-Fi is radio. The signal fades quickly with distance and loses a chunk of strength passing through each wall. 5 GHz carries more data but is absorbed more by walls, while 2.4 GHz reaches further but is slower and shared with microwave ovens and other gadgets.',
 steps:['Start at 5 m on 5 GHz. Strong and fast.','Add three walls and move to 20 m. Compare 5 GHz with 2.4 GHz.','On 2.4 GHz, switch the microwave on and watch the speed fall.'],
 parts:[['Router','Sends and receives the radio signal.'],['Walls','Each one absorbs part of the signal. Walls appear at 6, 12 and 18 m.'],['Laptop','Shows signal bars and the speed it can get.'],['Microwave','Leaks noise on 2.4 GHz, which makes that band harder to hear.']],
 maths:'<p>Signal strength falls with distance: <strong>RSSI = P<sub>tx</sub> − PL(1 m) − 10 n log<sub>10</sub>(d) − walls</strong>. Indoors the exponent n is about 3.</p><p>What matters is the signal-to-noise ratio: <strong>SNR = RSSI − noise</strong>.</p><p>Shannon\'s limit gives the best possible speed: <strong>C = B × log<sub>2</sub>(1 + SNR)</strong>, where B is the channel width. Real equipment reaches a fraction of that, about 40% here.</p>',
 cam:{r:18,theta:.3,phi:1.0,target:[0,1,0]},
 init:function(){return {d:5,band:'5 GHz',walls:1,mw:false};},
 controls:[
  {type:'range',key:'d',label:'Distance from router',min:1,max:30,step:1,fmt:function(v){return v+' m';}},
  {type:'choice',key:'band',label:'Wi-Fi band',options:['2.4 GHz','5 GHz']},
  {type:'range',key:'walls',label:'Walls in the house',min:0,max:3,step:1,fmt:function(v){return v+(v===1?' wall':' walls');}},
  {type:'toggle',key:'mw',label:'Microwave on'}],
 build:function(g,s){
  var wallX=[-4.2,-1.4,1.4],wallD=[6,12,18];
  put(g,Bx(18,.3,6,mat(0xe6dcc0)),0,-.15,0);
  put(g,Bx(1.2,.5,1,mat(0x3a4a5e)),-7,.25,0).userData.act=function(s){s.band=s.band==='5 GHz'?'2.4 GHz':'5 GHz';syncChoice('band',s.band);};[-.4,.4].forEach(function(x){put(g,Cy(.05,.05,1.2,mat(0x1c2b26),8),-7+x,1.1,0);});
  tag(g,'router',-7,2.3,0);
  var walls=wallX.map(function(x){var w=Bx(.3,2.6,5.6,mat(0xb0654a));w.position.set(x,1.3,0);g.add(w);w.userData.act=function(s){s.walls=(s.walls+1)%4;syncRange('walls',s.walls);};return w;});
  var mwM=mat(0xd9d9d9,{emissive:0xff6a1a,emissiveIntensity:0});var mw=put(g,Bx(1.6,1,1.2,mwM),-2.8,.5,-2);mw.userData.toggle='mw';tag(g,'microwave',-2.8,1.8,-2);
  var dev=new THREE.Group();g.add(dev);dev.userData.drag={key:'d',min:1,max:30,step:1,axis:'x',k:30/14};put(dev,Bx(1.4,.15,1),0,.1,0);var sc=put(dev,Bx(1.4,.9,.1),0,.6,-.45);sc.rotation.x=-.2;
  var barM=[],i;for(i=0;i<4;i++){var bm=mat(0x8b97a3);barM.push(bm);put(dev,Bx(.22,.3+i*.22,.22,bm),-.45+i*.3,2.0+(.3+i*.22)/2-.15,0);}
  var vt=vtag(dev,0,3.7,0);
  var rings=[],ringM=[];
  for(i=0;i<3;i++){var rm=new THREE.MeshBasicMaterial({color:0x4f8fb5,transparent:true,opacity:.3,depthWrite:false});var r=new THREE.Mesh(new THREE.TorusGeometry(1,.02,6,64),rm);r.rotation.x=Math.PI/2;r.userData.nofit=true;r.position.set(-7,1.2,0);g.add(r);rings.push(r);ringM.push(rm);}
  var clock=0;
  function calc(){
    var g5=s.band==='5 GHz',f=g5?5500:2437,pl1=20*Math.log(f)/Math.LN10-27.55,wl=g5?7:4,cross=0,k;
    for(k=0;k<s.walls;k++)if(wallD[k]<s.d)cross++;
    var rssi=20-pl1-30*Math.log(s.d)/Math.LN10-cross*wl;
    var noise=(g5?-86:-92)+((s.mw&&!g5)?18:0),snr=rssi-noise,B=g5?80:20,cap=g5?600:150;
    var spd=rssi<-82?0:Math.min(cap,B*Math.log(1+Math.pow(10,snr/10))/Math.LN2*.4);
    var bars=rssi>-55?4:(rssi>-65?3:(rssi>-72?2:(rssi>-82?1:0)));
    return {rssi:rssi,noise:noise,snr:snr,spd:spd,bars:bars,cross:cross,g5:g5};
  }
  return {
   update:function(dt){
    var c=calc(),x=-7+s.d/30*14;
    dev.position.set(x,0,1.4);
    walls.forEach(function(w,k){w.visible=k<s.walls;});
    mwM.emissiveIntensity=s.mw?.8:0;
    for(var i=0;i<4;i++)barM[i].color.setHex(i<c.bars?(c.bars>=3?0x2c7a4b:(c.bars===2?0xe5a93a:0xd4512d)):0x8b97a3);
    clock+=dt*.4;
    for(i=0;i<3;i++){var ph=((clock+i/3)%1),sc2=1+ph*13;rings[i].scale.set(sc2,sc2,sc2);ringM[i].opacity=.35*(1-ph);ringM[i].color.setHex(c.g5?0x4f8fb5:0xe5a93a);}
    vt.set(c.spd>0?Math.round(c.rssi)+' dBm · '+Math.round(c.spd)+' Mbps':'no connection');
   },
   readout:function(){
    var c=calc(),q=c.bars>=3?'good':(c.bars===0?'bad':'');
    var tip=c.spd===0?'No usable signal. Move closer, remove walls, or switch to 2.4 GHz.':(!c.g5&&s.mw?'The microwave is drowning out 2.4 GHz. Try 5 GHz or wait until it is off.':(c.g5&&c.cross>1?'5 GHz struggles through several walls. 2.4 GHz may be better here.':'Good link.'));
    return rows([['Distance',s.d+' m'],['Walls crossed',String(c.cross)],['Signal (RSSI)',c.rssi.toFixed(0)+' dBm',q],['Noise floor',c.noise.toFixed(0)+' dBm'],['SNR',c.snr.toFixed(0)+' dB'],['Speed',c.spd>0?Math.round(c.spd)+' Mbps':'none',q],['Bars',c.bars+' of 4']])+
     '<p class="formula">SNR = signal − noise = '+c.rssi.toFixed(0)+' − ('+c.noise.toFixed(0)+') = '+c.snr.toFixed(0)+' dB</p><p class="note">'+tip+'</p>';
   }};
 }}

);
