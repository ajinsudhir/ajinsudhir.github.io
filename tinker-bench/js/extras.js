'use strict';
/* extras.js: sound effects, shareable score card, track certificate, 3D hero scene. */

/* ---------- sound effects (synthesised, no audio files) ---------- */
var sndOn=true,AC=null;
try{sndOn=localStorage.getItem('cutaway-sound')!=='off';}catch(e){}
function audioCtx(){
  if(AC)return AC;
  try{var C=window.AudioContext||window.webkitAudioContext;if(C)AC=new C();}catch(e){}
  return AC;
}
function tone(f,t0,dur,type,vol,slideTo){
  var a=audioCtx();if(!a)return;
  var o=a.createOscillator(),g=a.createGain(),t=a.currentTime+t0;
  o.type=type||'sine';o.frequency.setValueAtTime(f,t);
  if(slideTo)o.frequency.exponentialRampToValueAtTime(slideTo,t+dur);
  g.gain.setValueAtTime(0.0001,t);g.gain.exponentialRampToValueAtTime(vol||.12,t+.015);g.gain.exponentialRampToValueAtTime(.0001,t+dur);
  o.connect(g);g.connect(a.destination);o.start(t);o.stop(t+dur+.05);
}
var SFX={
  good:function(){tone(523,0,.14,'triangle',.14);tone(784,.09,.22,'triangle',.14);},
  bad:function(){tone(220,0,.28,'sawtooth',.07,140);},
  tick:function(){tone(880,0,.05,'square',.04);},
  done:function(){tone(523,0,.12,'triangle',.13);tone(659,.1,.12,'triangle',.13);tone(784,.2,.26,'triangle',.13);},
  win:function(){[523,659,784,1047,1319].forEach(function(f,i){tone(f,i*.09,.3,'triangle',.12);});},
  pop:function(){tone(440,0,.09,'sine',.1,880);}
};
function sfx(n){
  if(!sndOn||!SFX[n])return;
  try{var a=audioCtx();if(a&&a.state==='suspended'&&a.resume)a.resume();SFX[n]();}catch(e){}
}
function sndIcon(){
  return sndOn
    ?'<svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 9v6h4l5 4V5L8 9z"/><path d="M16.5 8.5a5 5 0 0 1 0 7M19 6a8.5 8.5 0 0 1 0 12"/></svg>'
    :'<svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 9v6h4l5 4V5L8 9z"/><path d="M17 9l5 6M22 9l-5 6"/></svg>';
}
function wireSound(){
  var b=$('#bSnd');if(!b)return;
  function paint(){b.innerHTML=sndIcon();b.setAttribute('aria-pressed',String(sndOn));b.setAttribute('aria-label',sndOn?'Sound on. Click to mute':'Sound off. Click to unmute');}
  paint();
  b.addEventListener('click',function(){
    sndOn=!sndOn;try{localStorage.setItem('cutaway-sound',sndOn?'on':'off');}catch(e){}
    paint();sfx('pop');
  });
}

/* ---------- modal used by the score card and the certificate ---------- */
function openModal(title,canvas,fname,note){
  var old=document.getElementById('modal');if(old&&old.parentNode)old.parentNode.removeChild(old);
  var url='';try{url=canvas.toDataURL('image/png');}catch(e){}
  var m=document.createElement('div');m.id='modal';m.className='modal';m.setAttribute('role','dialog');m.setAttribute('aria-modal','true');m.setAttribute('aria-label',title);
  m.innerHTML='<div class="mbox"><button type="button" class="mx" aria-label="Close">×</button><h3>'+title+'</h3>'+
    '<img src="'+url+'" alt="'+title+'">'+
    '<div class="macts"><a class="btn" id="mDl" href="'+url+'" download="'+fname+'">Download PNG</a>'+
    '<button type="button" class="btn alt" id="mCp">Copy image</button><button type="button" class="btn alt" id="mSh">Share</button></div>'+
    '<p class="mnote" id="mNote">'+(note||'')+' If a button does nothing in your browser, right-click or long-press the picture to save it.</p></div>';
  document.body.appendChild(m);
  function close(){if(m.parentNode)m.parentNode.removeChild(m);document.removeEventListener('keydown',key);}
  function key(e){if(e.key==='Escape')close();}
  document.addEventListener('keydown',key);
  m.addEventListener('click',function(e){if(e.target===m||(e.target.className||'')==='mx')close();});
  function say(t){var n=document.getElementById('mNote');if(n)n.textContent=t;}
  function blob(cb){try{canvas.toBlob(cb,'image/png');}catch(e){cb(null);}}
  document.getElementById('mCp').addEventListener('click',function(){
    blob(function(b){
      try{navigator.clipboard.write([new ClipboardItem({'image/png':b})]).then(function(){say('Image copied.');},function(){say('Copy was blocked here. Right-click the picture instead.');});}
      catch(e){say('Copy is not supported here. Right-click the picture instead.');}
    });
  });
  document.getElementById('mSh').addEventListener('click',function(){
    blob(function(b){
      try{
        var f=new File([b],fname,{type:'image/png'});
        if(navigator.canShare&&navigator.canShare({files:[f]}))navigator.share({files:[f],title:title,text:'Made with Tinker Bench'}).catch(function(){});
        else if(navigator.share)navigator.share({title:title,text:'Made with Tinker Bench'}).catch(function(){});
        else say('Sharing is not supported here. Download or copy the image instead.');
      }catch(e){say('Sharing is not supported here. Download or copy the image instead.');}
    });
  });
  var x=m.querySelector('.mx');if(x&&x.focus)x.focus();
}

/* ---------- canvas drawing helpers ---------- */
function rr(c,x,y,w,h,r){c.beginPath();c.moveTo(x+r,y);c.arcTo(x+w,y,x+w,y+h,r);c.arcTo(x+w,y+h,x,y+h,r);c.arcTo(x,y+h,x,y,r);c.arcTo(x,y,x+w,y,r);c.closePath();}
function mk(w,h){var c=document.createElement('canvas');c.width=w;c.height=h;return c;}
var CF={d:'Oswald, Impact, "Arial Narrow", sans-serif',b:'Figtree, "Segoe UI", Arial, sans-serif'};
function cgear(c,cx,cy,r,n,fill){
  c.save();c.translate(cx,cy);c.beginPath();
  for(var i=0;i<n*2;i++){var a=i*Math.PI/n,rad=i%2?r*.8:r;c.lineTo(Math.cos(a)*rad,Math.sin(a)*rad);}
  c.closePath();c.fillStyle=fill;c.fill();c.lineWidth=r*.07;c.strokeStyle='#1f3a33';c.lineJoin='round';c.stroke();
  c.beginPath();c.arc(0,0,r*.28,0,Math.PI*2);c.fillStyle='#f2e8d3';c.fill();c.stroke();c.restore();
}
function centre(c,t,x,y){c.textAlign='center';c.fillText(t,x,y);}

/* ---------- shareable score card ---------- */
function scoreCard(sc,n,streak,best){
  var W=1080,H=1080,c=mk(W,H),g=c.getContext('2d'),pc=n?sc/n:0;
  g.fillStyle='#f2e8d3';g.fillRect(0,0,W,H);
  g.fillStyle='rgba(31,58,51,.08)';
  for(var y=30;y<H;y+=40)for(var x=30;x<W;x+=40){g.beginPath();g.arc(x,y,2,0,Math.PI*2);g.fill();}
  g.fillStyle='#1f3a33';rr(g,64,64,W-128,H-128,48);g.fill();
  g.fillStyle='#faf4e6';rr(g,52,52,W-128,H-128,48);g.fill();
  g.lineWidth=6;g.strokeStyle='#1f3a33';g.stroke();
  cgear(g,170,170,62,12,'#e5a93a');cgear(g,262,206,40,8,'#4f8fb5');
  g.fillStyle='#1f3a33';g.textAlign='left';g.font='700 46px '+CF.d;g.fillText('TINKER BENCH',340,176);
  g.fillStyle='#5b6358';g.font='600 26px '+CF.b;g.fillText('Brain Sparks trivia',342,214);
  /* ring */
  var cx=W/2-6,cy=520,R=190;
  g.lineWidth=40;g.lineCap='round';g.strokeStyle='#e6dabd';g.beginPath();g.arc(cx,cy,R,0,Math.PI*2);g.stroke();
  if(pc>0){g.strokeStyle='#d4512d';g.beginPath();g.arc(cx,cy,R,-Math.PI/2,-Math.PI/2+Math.PI*2*pc);g.stroke();}
  g.fillStyle='#1f3a33';g.font='700 170px '+CF.d;centre(g,String(sc),cx,cy+30);
  g.fillStyle='#5b6358';g.font='600 38px '+CF.b;centre(g,'out of '+n,cx,cy+88);
  var msg=pc>=.88?'Brilliant. I could teach this.':(pc>=.62?'Solid. A few surprises left.':(pc>=.38?'Not bad. Still learning.':'Plenty to discover.'));
  g.fillStyle='#1f3a33';g.font='700 58px '+CF.d;centre(g,msg.toUpperCase(),W/2-6,820);
  var lv=XP_LEVELS[xpLevel(xpNow())][1];
  g.fillStyle='#5b6358';g.font='600 30px '+CF.b;centre(g,'Best streak '+streak+'   ·   Personal best '+best+'   ·   Level '+lv,W/2-6,876);
  g.fillStyle='#d4512d';g.font='600 28px '+CF.b;centre(g,'Take it apart. Switch it on. Beat my score.',W/2-6,950);
  return c;
}
function shareScore(){
  if(!TS)return;
  var c=scoreCard(TS.score,TS.qs.length,TS.bestStreak,trvStats.best);
  openModal('My trivia score',c,'tinkerbench-score.png','Show off your round.');
}

/* ---------- track certificate ---------- */
function getName(){try{return localStorage.getItem('cutaway-name')||'';}catch(e){return '';}}
function setName(v){try{localStorage.setItem('cutaway-name',v);}catch(e){}}
function certificate(track,name,count){
  var W=1600,H=1130,c=mk(W,H),g=c.getContext('2d');
  g.fillStyle='#f2e8d3';g.fillRect(0,0,W,H);
  g.fillStyle='#faf4e6';rr(g,50,50,W-100,H-100,36);g.fill();
  g.lineWidth=8;g.strokeStyle='#1f3a33';g.stroke();
  g.lineWidth=2.5;g.strokeStyle='#d4512d';rr(g,78,78,W-156,H-156,26);g.stroke();
  cgear(g,W/2-34,210,64,12,'#e5a93a');cgear(g,W/2+48,246,40,8,'#4f8fb5');
  g.fillStyle='#5b6358';g.font='500 30px '+CF.d;g.textAlign='center';
  if(g.letterSpacing!==undefined)g.letterSpacing='8px';
  g.fillText('TINKER BENCH',W/2,326);
  var ts=92;g.fillStyle='#1f3a33';g.font='700 '+ts+'px '+CF.d;while(g.measureText('CERTIFICATE OF COMPLETION').width>W-300&&ts>40){ts-=4;g.font='700 '+ts+'px '+CF.d;}g.fillText('CERTIFICATE OF COMPLETION',W/2,430);
  if(g.letterSpacing!==undefined)g.letterSpacing='0px';
  g.fillStyle='#5b6358';g.font='600 34px '+CF.b;centre(g,'This certifies that',W/2,516);
  var nm=name||'A curious learner',size=120;g.font='700 '+size+'px '+CF.d;
  while(g.measureText(nm).width>W-340&&size>48){size-=6;g.font='700 '+size+'px '+CF.d;}
  g.fillStyle='#d4512d';centre(g,nm,W/2,650);
  g.strokeStyle='#1f3a33';g.lineWidth=3;g.beginPath();g.moveTo(W/2-420,684);g.lineTo(W/2+420,684);g.stroke();
  g.fillStyle='#1f3a33';g.font='600 38px '+CF.b;centre(g,'has completed the',W/2,752);
  g.font='700 76px '+CF.d;centre(g,track.name.toUpperCase()+' LEARNING TRACK',W/2,846);
  g.fillStyle='#5b6358';g.font='600 32px '+CF.b;centre(g,count+' interactive 3D lessons, each with a live model, a quiz and a worked example',W/2,908);
  var d=new Date(),ds=d.toLocaleDateString?d.toLocaleDateString(undefined,{year:'numeric',month:'long',day:'numeric'}):'';
  g.fillStyle='#1f3a33';g.font='600 30px '+CF.b;g.textAlign='left';g.fillText(ds,140,1000);
  g.textAlign='right';g.fillText('Level '+XP_LEVELS[xpLevel(xpNow())][1]+' · '+xpNow()+' XP',W-140,1000);
  g.strokeStyle='#d6c9a8';g.lineWidth=2;g.beginPath();g.moveTo(140,970);g.lineTo(520,970);g.moveTo(W-520,970);g.lineTo(W-140,970);g.stroke();
  return c;
}
function certHTML(t){
  return '<section class="card cert"><div><p class="eb">Track complete</p><h2>You finished '+t.name+'. Claim your certificate.</h2>'+
    '<p class="d">Add your name and get a picture you can download or share.</p></div>'+
    '<div class="certf"><label for="cName">Name on certificate</label><input id="cName" type="text" maxlength="40" value="'+getName().replace(/"/g,'&quot;')+'" placeholder="Your name" autocomplete="name">'+
    '<button type="button" class="btn" id="bCert">Get certificate</button></div></section>';
}
function wireCert(t){
  var b=$('#bCert');if(!b)return;
  b.addEventListener('click',function(){
    var v=($('#cName').value||'').trim();setName(v);sfx('win');
    openModal('Certificate: '+t.name+' track',certificate(t,v,t.lessons.length),'tinkerbench-certificate-'+t.id+'.png','Well done.');
  });
}

/* ---------- animated 3D hero (same toy models and helpers as the lessons) ---------- */
function heroGearGeo(n,rp,depth,thick,holeR,lh){
  var st=Math.PI*2/n,rr=rp-depth*.55,ro=rp+depth*.45,sh=new THREE.Shape(),i,k,first=true,pts=[[0,rr],[.26,rr],[.38,ro],[.62,ro],[.74,rr]];
  for(i=0;i<n;i++)pts.forEach(function(p){var a=(i+p[0])*st,x=Math.cos(a)*p[1],y=Math.sin(a)*p[1];if(first){sh.moveTo(x,y);first=false;}else sh.lineTo(x,y);});
  var h=new THREE.Path();h.absarc(0,0,holeR,0,Math.PI*2,true);sh.holes.push(h);
  for(k=0;k<lh;k++){var a2=k/lh*Math.PI*2,hp=new THREE.Path();hp.absarc(Math.cos(a2)*rp*.58,Math.sin(a2)*rp*.58,rp*.16,0,Math.PI*2,true);sh.holes.push(hp);}
  var g=new THREE.ExtrudeGeometry(sh,{depth:thick,bevelEnabled:true,bevelThickness:.05,bevelSize:.04,bevelSegments:2,curveSegments:10});
  g.rotateX(-Math.PI/2);g.translate(0,-thick/2,0);return g;
}
function hero3D(host,svgArt){
  var reduced=false;try{reduced=window.matchMedia('(prefers-reduced-motion: reduce)').matches;}catch(e){}
  var R=null;
  try{
    var cv=document.createElement('canvas');cv.className='h3d';cv.setAttribute('aria-hidden','true');
    R=new THREE.WebGLRenderer({canvas:cv,antialias:true,alpha:true});
    var w=host.clientWidth||520,h=host.clientHeight||400;
    R.setPixelRatio(Math.min(window.devicePixelRatio||1,2));R.setSize(w,h,false);
    R.shadowMap.enabled=true;R.shadowMap.type=THREE.PCFSoftShadowMap;
    var sc=new THREE.Scene(),cam=new THREE.PerspectiveCamera(36,w/h,.1,100);
    sc.add(new THREE.HemisphereLight(0xfff4e2,0x9fc4b8,.8));
    var sun=new THREE.DirectionalLight(0xfff8ee,.78);sun.position.set(4,9,6);sun.castShadow=true;
    sun.shadow.mapSize.width=2048;sun.shadow.mapSize.height=2048;
    sun.shadow.camera.left=-7;sun.shadow.camera.right=7;sun.shadow.camera.top=7;sun.shadow.camera.bottom=-7;sun.shadow.bias=-.0005;
    sc.add(sun);
    var world=new THREE.Group();sc.add(world);
    /* stepped base */
    var skirt=Cy(5.7,5.9,.3,mat(0x1f3a33),64);skirt.position.y=-.5;world.add(skirt);
    var plate=Cy(5.2,5.4,.4,mat(0x2f6155),64);plate.position.y=-.2;world.add(plate);
    var rimR=Cy(5.3,5.3,.1,mat(0xe5a93a),64);rimR.position.y=.02;rimR.scale.set(1,.5,1);world.add(rimR);
    var inset=Cy(4.9,4.9,.04,mat(0x3a7566),64);inset.position.y=.03;world.add(inset);
    /* gears: 12 driving 18, pitch radius 1 and 1.5 */
    function gear(n,rp,col){
      var gp=new THREE.Group(),body=outline(new THREE.Mesh(heroGearGeo(n,rp,.3,.5,rp*.26,5),mat(col)));gp.add(body);
      var hub=Cy(rp*.2,rp*.2,.7,mat(0xcdd4da,{metalness:.8}),20);gp.add(hub);
      var cap=Cy(rp*.09,rp*.09,.76,mat(0x59646f),12);gp.add(cap);
      return gp;
    }
    var gA=gear(12,1,0xe5a93a),gB=gear(18,1.5,0xd4512d);
    gA.position.set(-3.4,.32,1);gB.position.set(-.85,.32,1);gB.rotation.y=Math.PI/18;
    world.add(gA);world.add(gB);
    /* two cells in series */
    var cb=mat(0x2b3b4a),gold=mat(0xe5a93a),met=mat(0xcdd4da,{metalness:.8});
    [1.35,2.85].forEach(function(x){
      var c=Cy(.5,.5,1.4,cb,28);c.rotation.z=Math.PI/2;c.position.set(x,.5,-2.4);world.add(c);
      var b=Cy(.52,.52,.34,gold,28);b.rotation.z=Math.PI/2;b.position.set(x,.5,-2.4);world.add(b);
      var n=Cy(.17,.17,.16,met,14);n.rotation.z=Math.PI/2;n.position.set(x+.77,.5,-2.4);world.add(n);
    });
    /* wires as smooth tubes */
    var wm=mat(0x3a4a5e);
    function tube(pts){var cu=new THREE.CatmullRomCurve3(pts.map(function(p){return new THREE.Vector3(p[0],p[1],p[2]);}),false,'catmullrom',.04);
      var m=new THREE.Mesh(new THREE.TubeGeometry(cu,80,.07,8,false),wm);m.castShadow=true;world.add(m);return cu;}
    var cu1=tube([[3.65,.5,-2.4],[4,.4,-2.4],[4,.4,1.8],[3.2,.4,1.8],[2.95,.4,1.8]]);
    var cu2=tube([[.6,.5,-2.4],[.25,.4,-2.4],[.25,.4,-1.1],[1.6,.4,-1.1],[1.6,.4,1.8],[2.45,.4,1.8]]);
    /* bulb on a socket */
    var sock=Cy(.34,.4,.6,met,24);sock.position.set(2.7,.3,1.8);world.add(sock);
    var ring=Cy(.36,.36,.08,mat(0x59646f),24);ring.position.set(2.7,.5,1.8);world.add(ring);
    var bulbMat=mat(0xffe27a,{emissive:0xffb020,emissiveIntensity:.35});
    var bulb=Sp(.64,bulbMat);bulb.position.set(2.7,1.25,1.8);world.add(bulb);
    var neck=Cy(.3,.4,.3,bulbMat,20);neck.position.set(2.7,.75,1.8);world.add(neck);
    var halo=glowSprite(0xffc040,3.2,.4);halo.position.set(2.7,1.3,1.8);world.add(halo);
    var glow=new THREE.PointLight(0xffc040,.6,6);glow.position.set(2.7,1.6,1.8);world.add(glow);
    /* tank with a rising level */
    var tx=-3.3,tz=-2.4;
    var tbase=Cy(1.1,1.15,.14,mat(0x59646f),40);tbase.position.set(tx,.07,tz);world.add(tbase);
    var tank=Cy(1,1,2,glass(0xbfd8ea,.28),40,true);tank.position.set(tx,1.1,tz);world.add(tank);
    var wmat=mat(0x4f9fd0,{transparent:true,opacity:.85});
    var water=Cy(.94,.94,1,wmat,40);water.position.set(tx,.64,tz);world.add(water);
    var surf=new THREE.Mesh(new THREE.CircleGeometry(.94,40),new THREE.MeshBasicMaterial({color:0xbfe6ff,transparent:true,opacity:.75}));surf.rotation.x=-Math.PI/2;world.add(surf);
    var rim=Cy(1.06,1.06,.12,mat(0x59646f),40);rim.position.set(tx,2.12,tz);world.add(rim);
    var bubs=[];for(var q=0;q<5;q++){var bb=new THREE.Mesh(new THREE.SphereGeometry(.07,10,8),new THREE.MeshBasicMaterial({color:0xe8f6ff,transparent:true,opacity:.8}));bb.userData={a:q*1.3,s:.35+q*.07};world.add(bb);bubs.push(bb);}
    /* flowing glow beads */
    var beads=[];
    for(var k=0;k<16;k++){var bd=Sp(.085,mat(0xfff6c2,{emissive:0xffcf4d,emissiveIntensity:.9}));bd.add(glowSprite(0xffcf4d,.4,.35));bd.userData={t:(k%8)/8,c:k<8?cu1:cu2,rev:k>=8};world.add(bd);beads.push(bd);}
    /* camera orbit with pointer parallax */
    var yaw=.7,tx2=0,ty2=0,cx=0,cy=0;
    host.addEventListener('pointermove',function(e){var r=host.getBoundingClientRect();tx2=((e.clientX-r.left)/r.width-.5)*1.1;ty2=((e.clientY-r.top)/r.height-.5)*.5;});
    host.addEventListener('pointerleave',function(){tx2=0;ty2=0;});
    var t0=0,last=0,raf=0;
    function place(){var a=yaw+cx;cam.position.set(Math.sin(a)*15.5,8.6-cy*3,Math.cos(a)*15.5);cam.lookAt(-.2,.4,-.2);}
    function frame(ms){
      if(!document.body||!document.body.contains(cv)){stop();return;}
      var dt=Math.min(.05,(ms-last)/1000||0);last=ms;t0+=dt;
      if(!reduced){
        yaw+=dt*.12;cx+=(tx2-cx)*Math.min(1,dt*3);cy+=(ty2-cy)*Math.min(1,dt*3);
        gA.rotation.y-=dt*1.2;gB.rotation.y=Math.PI/18-gA.rotation.y*12/18;
        var lvl=.4+(Math.sin(t0*.5)*.5+.5)*1.5;water.scale.y=lvl;water.position.y=.14+lvl/2;surf.position.set(tx,.14+lvl+.005,tz);
        bubs.forEach(function(b){var u=(t0*b.userData.s+b.userData.a)%1;b.position.set(tx+Math.sin(b.userData.a*5+t0)*.4,.2+u*lvl,tz+Math.cos(b.userData.a*3)*.4);b.visible=u*lvl<lvl-.05;});
        var p=.75+Math.sin(t0*3)*.25;bulbMat.emissiveIntensity=.2+p*.35;glow.intensity=.25+p*.6;halo.material.opacity=.15+p*.2;
        beads.forEach(function(b){var d=b.userData;d.t=(d.t+dt*.1)%1;var v=d.c.getPointAt(d.rev?1-d.t:d.t);b.position.set(v.x,v.y+.12,v.z);});
      }
      place();R.render(sc,cam);
      raf=requestAnimationFrame(frame);
    }
    function stop(){cancelAnimationFrame(raf);try{R.dispose();}catch(e){}window.removeEventListener('resize',onResize);}
    function onResize(){var w2=host.clientWidth,h2=host.clientHeight;if(!w2||!h2)return;R.setSize(w2,h2,false);cam.aspect=w2/h2;cam.updateProjectionMatrix();}
    window.addEventListener('resize',onResize);
    host.appendChild(cv);
    if(svgArt)svgArt.style.display='none';
    place();R.render(sc,cam);
    if(!reduced)raf=requestAnimationFrame(frame);
    return true;
  }catch(e){
    try{if(R)R.dispose();}catch(x){}
    if(svgArt)svgArt.style.display='';
    return false;
  }
}
