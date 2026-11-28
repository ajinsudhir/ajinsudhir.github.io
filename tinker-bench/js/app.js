'use strict';
/* app.js: renderer, camera, views (home and lesson), controls, routing. */

/* ---------- icons ---------- */
var IC={
 gear:'<circle cx="12" cy="12" r="3"/><path d="M12 2v3M12 19v3M2 12h3M19 12h3M4.9 4.9L7 7M17 17l2.1 2.1M19.1 4.9L17 7M7 17l-2.1 2.1"/>',
 rotL:'<path d="M3 12a9 9 0 1 0 3-6.7"/><path d="M3 4v5h5"/>',
 rotR:'<path d="M21 12a9 9 0 1 1-3-6.7"/><path d="M21 4v5h-5"/>',
 plus:'<path d="M12 5v14M5 12h14"/>',minus:'<path d="M5 12h14"/>',
 target:'<circle cx="12" cy="12" r="7"/><circle cx="12" cy="12" r="1.5"/><path d="M12 2v4M12 18v4M2 12h4M18 12h4"/>',
 tag:'<path d="M3 12V4h8l10 10-8 8z"/><circle cx="8" cy="9" r="1.5"/>',
 expand:'<path d="M4 9V4h5M20 9V4h-5M4 15v5h5M20 15v5h-5"/>',
 undo:'<path d="M4 4v6h6"/><path d="M4.5 14a8 8 0 1 0 2-8.5L4 10"/>',
 chevR:'<path d="M9 5l7 7-7 7"/>',chevL:'<path d="M15 5l-7 7 7 7"/>',
 check:'<path d="M5 12l5 5 9-10"/>',
 play:'<path d="M7 4l13 8-13 8z"/>',stop:'<rect x="6" y="6" width="12" height="12" rx="2"/>'
};
function ic(n,s){return '<svg class="i" viewBox="0 0 24 24" aria-hidden="true"'+(s?' style="width:'+s+'px;height:'+s+'px"':'')+'>'+IC[n]+'</svg>';}
function pad(n){return (n<10?'0':'')+n;}

/* ---------- state ---------- */
var view=$('#view'),pop=$('#pop');
var renderer=null,glFail=false,scene=null,camera=null,cur=null,roObs=null;
var reduced=!!(window.matchMedia&&matchMedia('(prefers-reduced-motion: reduce)').matches);
var paused=reduced,showLabels=true,tab='play',lastHTML='',touches=0,frameN=0,lastT=0,stageEl=null;
var orb={theta:.4,phi:1.1,r:12,r0:12,target:new THREE.Vector3()};
var want={theta:.4,phi:1.1,r:12,target:new THREE.Vector3()};
var keys={};
var prog={};
try{prog=JSON.parse(localStorage.getItem('cutaway-progress')||'{}')||{};}catch(e){prog={};}
function saveProg(){try{localStorage.setItem('cutaway-progress',JSON.stringify(prog));}catch(e){}}
var quizBest={};try{quizBest=JSON.parse(localStorage.getItem('cutaway-quiz')||'{}')||{};}catch(e){quizBest={};}
function saveQuiz(){try{localStorage.setItem('cutaway-quiz',JSON.stringify(quizBest));}catch(e){}}
var qState={},curTrack=null;
try{curTrack=localStorage.getItem('cutaway-track')||null;}catch(e){curTrack=null;}
function setTrack(id){curTrack=id;try{localStorage.setItem('cutaway-track',id||'');}catch(e){}}
function courseOf(L){return COURSES.filter(function(c){return c.id===L.course;})[0];}
function lessonsOf(cid){return LESSONS.filter(function(l){return l.course===cid;});}
function lessonById(id){return LESSONS.filter(function(l){return l.id===id;})[0];}
function trackById(id){return TRACKS.filter(function(t){return t.id===id;})[0];}
function audiencesOf(L){return TRACKS.filter(function(t){return t.lessons.indexOf(L.id)>=0;});}
function trackDone(t){return t.lessons.filter(function(id){return prog[id];}).length;}
function navFor(L){var t=curTrack&&trackById(curTrack);return L&&t&&t.lessons.indexOf(L.id)>=0?'track-'+t.id:null;}
function renderChap(active){
  var items=[['home','Start','#home','']].concat(TRACKS.map(function(t){return ['track-'+t.id,t.name,'#track-'+t.id,trackDone(t)+'/'+t.lessons.length];})).concat([['trivia','Trivia','#trivia',''],['tips','Tips','#tips','']]);
  $('#chap').innerHTML=items.map(function(it){return '<a href="'+it[2]+'"'+(it[0]===active?' aria-current="true"':'')+'>'+it[1]+(it[3]?'<small>'+it[3]+'</small>':'')+'</a>';}).join('');
  updateXp();
}


/* ---------- effects: glowing lit parts, drifting dust, click sparks, camera tour ---------- */
var glowers=[],dust=null,sparks=[],tourTimer=null,touring=false,fxT=0;
function collectGlow(root){
  glowers.length=0;
  try{
    root.traverse(function(o){
      var m=o.material;
      if(!o.isMesh||!m||Array.isArray(m)||!m.emissive||m.emissive.getHex()===0)return;
      var g=o.geometry;if(!g)return;if(!g.boundingSphere)g.computeBoundingSphere();
      var r=g.boundingSphere?g.boundingSphere.radius:.3,sc=Math.max(.001,(o.scale.x+o.scale.y+o.scale.z)/3);
      var sp=glowSprite(m.emissive.getHex(),Math.max(.9,r*5)/sc,0);o.add(sp);glowers.push({m:m,s:sp,base:Math.max(.9,r*5)/sc});
    });
  }catch(e){}
}
function makeDust(){
  try{
    var n=70,pos=new Float32Array(n*3),i;
    for(i=0;i<n;i++){pos[i*3]=(Math.random()-.5)*26;pos[i*3+1]=Math.random()*8;pos[i*3+2]=(Math.random()-.5)*26;}
    var g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.BufferAttribute(pos,3));
    dust=new THREE.Points(g,new THREE.PointsMaterial({map:glowTex(),color:0xfff0c8,size:.22,transparent:true,opacity:.55,blending:THREE.AdditiveBlending,depthWrite:false,sizeAttenuation:true}));
    scene.add(dust);
  }catch(e){dust=null;}
}
var pickRC=null;
function pickKey(e,c){var t=pickTarget(e,c);return t&&t.toggle?t.toggle:null;}
function pickTarget(e,c){
  if(!scene||!camera)return null;
  try{
    var r=c.getBoundingClientRect();pickRC=pickRC||new THREE.Raycaster();
    pickRC.setFromCamera(new THREE.Vector2(((e.clientX-r.left)/r.width)*2-1,-((e.clientY-r.top)/r.height)*2+1),camera);
    var hits=pickRC.intersectObjects(scene.children,true),i,o;
    for(i=0;i<hits.length;i++){
      o=hits[i].object;if(o.isSprite||o.isPoints)continue;
      for(;o;o=o.parent)if(o.userData&&(o.userData.toggle||o.userData.drag||o.userData.act))return {toggle:o.userData.toggle,drag:o.userData.drag,act:o.userData.act};
      return null;
    }
  }catch(_){}
  return null;
}
var drg=null;
function syncRange(key,v){var inp=document.querySelector('input[data-key="'+key+'"]');if(inp){inp.value=v;inp.dispatchEvent(new Event('input'));}}
function syncChoice(key,val){
  var host=$('#ctl');if(!host)return;
  Array.prototype.forEach.call(host.querySelectorAll('button'),function(b){var g=b.parentNode;if(g&&g.getAttribute&&g.getAttribute('data-ckey')===key)b.setAttribute('aria-pressed',String(b.textContent===val));});
}
function planeHit(e,c,axis){
  var r=c.getBoundingClientRect(),h=new THREE.Vector3();pickRC=pickRC||new THREE.Raycaster();
  pickRC.setFromCamera(new THREE.Vector2(((e.clientX-r.left)/r.width)*2-1,-((e.clientY-r.top)/r.height)*2+1),camera);
  var n=axis==='x'?new THREE.Vector3(0,1,0):new THREE.Vector3(0,0,1);
  return pickRC.ray.intersectPlane(new THREE.Plane(n,0),h)?(axis==='x'?h.x:h.y):null;
}
function setKeyVal(d,v){
  var inp=document.querySelector('input[data-key="'+d.key+'"]');
  if(inp){inp.value=v;inp.dispatchEvent(new Event('input'));}
  else{cur.s[d.key]=v;cur.sim.update(0);drawReadout();}
}
function dragTo(e,c){
  var d=drg.d,h=planeHit(e,c,d.axis);if(h===null||!cur)return;
  var v=drg.v0+(h-drg.h0)*d.k;v=Math.round(v/d.step)*d.step;v=Math.max(d.min,Math.min(d.max,v));
  v=Math.round(v*1000)/1000;
  if(v===cur.s[d.key])return;
  setKeyVal(d,v);
  sfx('tick');
}
function pokeToggle(key){
  if(!cur||!(key in cur.s))return;
  stopTour();cur.s[key]=!cur.s[key];
  Array.prototype.forEach.call(document.querySelectorAll('[data-key]'),function(b){if(b.getAttribute('data-key')===key)b.setAttribute('aria-pressed',String(!!cur.s[key]));});
  cur.sim.update(0);drawReadout();sfx('tick');
  if(++touches===4)markDone(cur.L);
}
function burst(x,y,z){
  var i,col=[0xffd25a,0xfff3c0,0xff9a5a][Math.floor(Math.random()*3)];
  for(i=0;i<9;i++){
    var s=glowSprite(col,.45,.9),a=i/9*6.2832+Math.random()*.4,v=1.6+Math.random()*1.6;
    s.position.set(x,y,z);scene.add(s);
    sparks.push({s:s,vx:Math.cos(a)*v,vy:1.8+Math.random()*1.6,vz:Math.sin(a)*v,life:0});
  }
}
function updateFx(dt){
  fxT+=dt;
  var i,g;
  for(i=0;i<glowers.length;i++){g=glowers[i];
    var v=Math.max(0,Math.min(1,(g.m.emissiveIntensity===undefined?1:g.m.emissiveIntensity)-.12));
    g.s.material.opacity=v*(.55+.12*Math.sin(fxT*5+i));g.s.scale.set(g.base*(.92+.08*v),g.base*(.92+.08*v),1);
  }
  if(dust){dust.rotation.y+=dt*.012;dust.position.y=Math.sin(fxT*.3)*.25;}
  for(i=sparks.length-1;i>=0;i--){var p=sparks[i];p.life+=dt;
    p.vy-=5*dt;p.s.position.x+=p.vx*dt;p.s.position.y+=p.vy*dt;p.s.position.z+=p.vz*dt;
    p.s.material.opacity=Math.max(0,.9*(1-p.life/.8));
    if(p.life>.8){scene.remove(p.s);p.s.material.dispose();sparks.splice(i,1);}
  }
}
function stopTour(){
  clearTimeout(tourTimer);tourTimer=null;
  if(touring){touring=false;var b=$('#tT');if(b){b.innerHTML=ic('play');b.setAttribute('aria-pressed','false');b.title='Play camera tour';}}
}
function startTour(){
  if(!cur)return;
  if(touring){stopTour();return;}
  touring=true;var b=$('#tT');if(b){b.innerHTML=ic('stop');b.setAttribute('aria-pressed','true');b.title='Stop tour';}
  var L=cur.L,c=L.cam,i=0,tg=cur.fit?cur.fit.target:c.target;
  var kf=[[0,-.1,.82],[1.1,-.28,.62],[-1.0,.12,.9],[2.3,-.2,.72],[0,0,1]];
  (function next(){
    if(!touring||!cur)return;
    var k=kf[i%kf.length];
    want.theta=c.theta+k[0];want.phi=clamp(c.phi+k[1],.25,1.45);want.r=orb.r0*k[2];want.target.set(tg[0],tg[1],tg[2]);
    if(L.steps&&L.steps[i%L.steps.length]&&i<kf.length-1)toast(L.steps[i%L.steps.length]);
    i++;
    if(i>=kf.length){tourTimer=setTimeout(stopTour,2600);return;}
    tourTimer=setTimeout(next,2800);
  })();
}

/* ---------- camera ---------- */
function camUpdate(){
  if(!camera)return;
  camera.position.set(orb.target.x+orb.r*Math.sin(orb.phi)*Math.sin(orb.theta),orb.target.y+orb.r*Math.cos(orb.phi),orb.target.z+orb.r*Math.sin(orb.phi)*Math.cos(orb.theta));
  camera.lookAt(orb.target);
}
function both(){want.theta=orb.theta;want.phi=orb.phi;want.r=orb.r;want.target.copy(orb.target);}
function zoomBy(f){want.r=clamp(want.r*f,orb.r0*.45,orb.r0*1.8);}
var userMoved=false;
function fitView(){
  try{
    if(!cur||!camera||!scene||!cur.grp)return;
    var grp=cur.grp,pts=[],i,j,v;
    grp.updateMatrixWorld(true);
    grp.traverse(function(o){
      if(!o.isMesh||!o.geometry||!o.visible||(o.userData&&o.userData.nofit))return;
      var m=o.material;if(m&&!Array.isArray(m)&&m.transparent&&m.opacity===0)return;
      var g=o.geometry;if(!g.boundingBox)g.computeBoundingBox();var b=g.boundingBox;if(!b)return;
      for(i=0;i<8;i++){v=new THREE.Vector3(i&1?b.max.x:b.min.x,i&2?b.max.y:b.min.y,i&4?b.max.z:b.min.z).applyMatrix4(o.matrixWorld);pts.push(v);}
    });
    billboards.forEach(function(bb){if(!bb.visible&&!bb.userData.callout)return;var p=new THREE.Vector3().setFromMatrixPosition(bb.matrixWorld);
      [[-.9,-.3],[.9,-.3],[-.9,.35],[.9,.35]].forEach(function(o){pts.push(new THREE.Vector3(p.x+o[0],p.y+o[1],p.z));});});
    if(pts.length<4)return;
    var mn=new THREE.Vector3(1e9,1e9,1e9),mx=new THREE.Vector3(-1e9,-1e9,-1e9);
    pts.forEach(function(p){mn.min(p);mx.max(p);});
    var ctr=new THREE.Vector3((mn.x+mx.x)/2,(mn.y+mx.y)/2,(mn.z+mx.z)/2);
    var lim=.92,sp=Math.sin(orb.phi),cp=Math.cos(orb.phi),st=Math.sin(orb.theta),ct=Math.cos(orb.theta),hi=60,pass;
    if(!isFinite(ctr.x+ctr.y+ctr.z))return;
    function fits(d){
      camera.position.set(ctr.x+d*sp*st,ctr.y+d*cp,ctr.z+d*sp*ct);camera.lookAt(ctr);camera.updateMatrixWorld(true);camera.updateProjectionMatrix();
      var q=new THREE.Vector3(),k;
      for(k=0;k<pts.length;k++){q.copy(pts[k]).project(camera);if(Math.abs(q.x)>lim||Math.abs(q.y)>lim)return false;}
      return true;
    }
    for(pass=0;pass<3;pass++){
      var lo=2;hi=140;
      for(j=0;j<22;j++){var mid=(lo+hi)/2;if(fits(mid))hi=mid;else lo=mid;}
      fits(hi);
      /* re-centre the on-screen extents, then fit again */
      var x0=9,x1=-9,y0=9,y1=-9,q2=new THREE.Vector3(),k2;
      for(k2=0;k2<pts.length;k2++){q2.copy(pts[k2]).project(camera);x0=Math.min(x0,q2.x);x1=Math.max(x1,q2.x);y0=Math.min(y0,q2.y);y1=Math.max(y1,q2.y);}
      var ox=(x0+x1)/2,oy=(y0+y1)/2,th=Math.tan(camera.fov*Math.PI/360)*hi;
      var right=new THREE.Vector3(1,0,0).applyQuaternion(camera.quaternion),up=new THREE.Vector3(0,1,0).applyQuaternion(camera.quaternion);
      ctr.x+=right.x*ox*th*camera.aspect+up.x*oy*th;ctr.y+=right.y*ox*th*camera.aspect+up.y*oy*th;ctr.z+=right.z*ox*th*camera.aspect+up.z*oy*th;
    }
    for(j=0,lo=2,hi=140;j<22;j++){var mid2=(lo+hi)/2;if(fits(mid2))hi=mid2;else lo=mid2;}
    orb.r=hi;orb.r0=hi;orb.target.copy(ctr);both();camUpdate();
    cur.fit={r:hi,target:[ctr.x,ctr.y,ctr.z]};
  }catch(e){}
}
function resetView(){var c=cur.L.cam,f=cur.fit;want.theta=c.theta;want.phi=c.phi;want.r=orb.r0;if(f)want.target.set(f.target[0],f.target[1],f.target[2]);else want.target.set(c.target[0],c.target[1],c.target[2]);}
function initRenderer(){
  if(renderer||glFail)return;
  try{
    renderer=new THREE.WebGLRenderer({antialias:true,alpha:true});
    renderer.setPixelRatio(Math.min(window.devicePixelRatio||1,2));
    renderer.shadowMap.enabled=true;renderer.shadowMap.type=THREE.PCFSoftShadowMap;
    var c=renderer.domElement;c.tabIndex=0;c.setAttribute('aria-label','3D view. Drag to orbit, scroll to zoom, arrow keys to rotate.');
    var ptr={},pd=0;
    c.addEventListener('pointerdown',function(e){stopTour();userMoved=true;
      var tg=pickTarget(e,c);
      if(tg&&tg.drag&&cur){var h0=planeHit(e,c,tg.drag.axis);if(h0!==null){drg={d:tg.drag,h0:h0,v0:+cur.s[tg.drag.key]};try{c.setPointerCapture(e.pointerId);}catch(_){}c.style.cursor='grabbing';return;}}
      ptr[e.pointerId]={x:e.clientX,y:e.clientY,x0:e.clientX,y0:e.clientY};try{c.setPointerCapture(e.pointerId);}catch(_){}
      var k=Object.keys(ptr);if(k.length===2){var a=ptr[k[0]],b=ptr[k[1]];pd=Math.hypot(a.x-b.x,a.y-b.y);}});
    c.addEventListener('pointermove',function(e){
      if(drg){dragTo(e,c);return;}
      var p=ptr[e.pointerId];
      if(!p){var now=Date.now();if(now-(c.hv||0)>70){c.hv=now;var t=pickTarget(e,c);c.style.cursor=t?(t.drag?'grab':'pointer'):'';}return;}
      var k=Object.keys(ptr);
      if(k.length===1){orb.theta-=(e.clientX-p.x)*.008;orb.phi=clamp(orb.phi-(e.clientY-p.y)*.006,.2,1.5);both();}
      p.x=e.clientX;p.y=e.clientY;
      if(k.length===2){var a=ptr[k[0]],b=ptr[k[1]],nd=Math.hypot(a.x-b.x,a.y-b.y);if(pd){orb.r=clamp(orb.r*pd/nd,orb.r0*.45,orb.r0*1.8);both();}pd=nd;}
      camUpdate();});
    var up=function(e){
      if(drg){if(drg.d.release!==undefined&&cur)setKeyVal(drg.d,drg.d.release);drg=null;c.style.cursor='';return;}
      var p=ptr[e.pointerId];
      var tgt=(p&&e.type==='pointerup'&&Math.hypot(e.clientX-p.x0,e.clientY-p.y0)<5)?pickTarget(e,c):null;
      if(tgt&&tgt.toggle)pokeToggle(tgt.toggle);
      else if(tgt&&tgt.act&&cur){stopTour();tgt.act(cur.s);cur.sim.update(0);drawReadout();sfx('pop');}
      else if(p&&e.type==='pointerup'&&Math.hypot(e.clientX-p.x0,e.clientY-p.y0)<5&&scene&&camera){
        try{
          var r=c.getBoundingClientRect(),rc=new THREE.Raycaster(),hit=new THREE.Vector3(),
              nd=new THREE.Vector2(((e.clientX-r.left)/r.width)*2-1,-((e.clientY-r.top)/r.height)*2+1);
          rc.setFromCamera(nd,camera);
          if(rc.ray.intersectPlane(new THREE.Plane(new THREE.Vector3(0,1,0),0),hit)&&Math.abs(hit.x)<16&&Math.abs(hit.z)<16){burst(hit.x,.2,hit.z);sfx('pop');}
        }catch(_){}
      }
      delete ptr[e.pointerId];pd=0;};
    c.addEventListener('pointerup',up);c.addEventListener('pointercancel',up);
    c.addEventListener('wheel',function(e){userMoved=true;e.preventDefault();zoomBy(Math.exp(e.deltaY*.0012));},{passive:false});
    c.addEventListener('keydown',function(e){
      var h=true;
      if(e.key==='ArrowLeft')want.theta-=.12;else if(e.key==='ArrowRight')want.theta+=.12;
      else if(e.key==='ArrowUp')want.phi=clamp(want.phi-.1,.2,1.5);else if(e.key==='ArrowDown')want.phi=clamp(want.phi+.1,.2,1.5);
      else if(e.key==='+'||e.key==='=')zoomBy(.88);else if(e.key==='-')zoomBy(1.14);
      else h=false;
      if(h)e.preventDefault();});
    requestAnimationFrame(frame);
  }catch(err){glFail=true;renderer=null;}
}
function resize(){
  if(!renderer||!stageEl||!camera)return;
  var w=stageEl.clientWidth,h=stageEl.clientHeight;if(!w||!h)return;
  renderer.setSize(w,h,false);camera.aspect=w/h;camera.updateProjectionMatrix();
  if(!userMoved&&cur)fitView();
}
function disposeScene(){
  if(!scene)return;
  scene.traverse(function(o){
    if(o.geometry)o.geometry.dispose();
    if(o.material){var ms=Array.isArray(o.material)?o.material:[o.material];ms.forEach(function(m){if(m.map)m.map.dispose();m.dispose();});}
  });
  scene=null;billboards.length=0;allLabels.length=0;glowers.length=0;sparks.length=0;dust=null;stopTour();
}
function applyLabels(){billboards.forEach(function(b){b.visible=showLabels||!b.userData.callout;});}
function frame(t){
  requestAnimationFrame(frame);
  var dt=Math.min(.05,((t-lastT)/1000)||0);lastT=t;
  if(!cur||!renderer||!scene)return;
  var sp=5*dt*(orb.r/orb.r0),sx=Math.sin(want.theta),cz=Math.cos(want.theta);
  if(keys.w){want.target.x-=sx*sp;want.target.z-=cz*sp;}
  if(keys.s){want.target.x+=sx*sp;want.target.z+=cz*sp;}
  if(keys.a){want.target.x-=cz*sp;want.target.z+=sx*sp;}
  if(keys.d){want.target.x+=cz*sp;want.target.z-=sx*sp;}
  if(keys.q)want.theta-=1.6*dt;
  if(keys.e)want.theta+=1.6*dt;
  want.target.x=clamp(want.target.x,-14,14);want.target.z=clamp(want.target.z,-14,14);
  var k=Math.min(1,dt*10);
  orb.theta+=(want.theta-orb.theta)*k;orb.phi+=(want.phi-orb.phi)*k;orb.r+=(want.r-orb.r)*k;orb.target.lerp(want.target,k);
  camUpdate();
  cur.sim.update(paused?0:dt);
  updateFx(dt);
  var kk=orb.r/orb.r0;
  for(var i=0;i<billboards.length;i++){var b=billboards[i],u=b.userData;b.quaternion.copy(camera.quaternion);b.scale.set(u.sx*kk,u.sy*kk,1);}
  renderer.render(scene,camera);
  if(++frameN%5===0)drawReadout();
}
function drawReadout(){
  if(!cur)return;
  var h=cur.sim.readout();if(h===lastHTML)return;lastHTML=h;
  var i=h.indexOf('<p class="formula">'),a=i<0?h:h.slice(0,i),b=i<0?'':h.slice(i);
  var ro=$('#ro'),cm=$('#cm'),ml=$('#mlive');
  if(ro)ro.innerHTML=a;if(cm)cm.innerHTML=b;if(ml)ml.innerHTML=a+b;
}
function syncLive(){var b=$('#bLive');if(!b)return;b.setAttribute('aria-pressed',String(!paused));b.textContent=paused?'Paused':'Running';}

/* ---------- settings popover ---------- */
var popFor=null;
function closePop(){pop.hidden=true;popFor=null;}
function openPop(anchor,html){
  if(popFor===anchor&&!pop.hidden){closePop();return;}
  pop.innerHTML=html;pop.hidden=false;popFor=anchor;
  var r=anchor.getBoundingClientRect();
  pop.style.top=(r.bottom+8)+'px';pop.style.bottom='auto';
  pop.style.left=Math.max(8,Math.min(r.right-pop.offsetWidth,window.innerWidth-pop.offsetWidth-8))+'px';
}
function settingsMenu(){
  return '<h4>Settings</h4><div class="bgrid" style="grid-template-columns:1fr"><button type="button" data-act="labels" aria-pressed="'+showLabels+'">Part labels</button><button type="button" data-act="pause" aria-pressed="'+paused+'">Pause motion</button><button type="button" data-act="reset">Clear progress</button></div>';
}
pop.addEventListener('click',function(e){
  var t=e.target.closest?e.target.closest('button'):e.target;
  var act=t&&t.getAttribute&&t.getAttribute('data-act');if(!act)return;
  if(act==='labels'){showLabels=!showLabels;t.setAttribute('aria-pressed',String(showLabels));applyLabels();var tb=$('#tB');if(tb)tb.setAttribute('aria-pressed',String(showLabels));}
  if(act==='pause'){paused=!paused;t.setAttribute('aria-pressed',String(paused));syncLive();}
  if(act==='reset'){prog={};saveProg();quizBest={};qState={};saveQuiz();trvStats={best:0,correct:0,played:0};saveTrv();route();}
});
document.addEventListener('click',function(e){
  if(pop.hidden)return;
  if(pop.contains(e.target)||(popFor&&popFor.contains(e.target)))return;
  closePop();
});
document.addEventListener('keydown',function(e){if(e.key==='Escape')closePop();});

/* ---------- controls ---------- */
function mkBtn(text){var b=document.createElement('button');b.type='button';b.textContent=text;return b;}
function renderControls(host,defs,s,changed){
  host.innerHTML='';var uid=0,i=0;
  function card(title,sub){
    var d=document.createElement('div');d.className='grp';
    if(title){var h=document.createElement('h4');h.textContent=title;d.appendChild(h);}
    if(sub){var p=document.createElement('p');p.className='sub';p.textContent=sub;d.appendChild(p);}
    host.appendChild(d);return d;
  }
  function grid(c){var g=document.createElement('div');g.className='bgrid';c.appendChild(g);return g;}
  while(i<defs.length){
    var d=defs[i];
    if(d.type==='toggle'){
      var c=card(d.group||'Switches','Press again to switch back.'),g=grid(c);
      while(i<defs.length&&defs[i].type==='toggle'){
        (function(t){
          var b=mkBtn(t.label);b.setAttribute('data-key',t.key);b.setAttribute('aria-pressed',String(!!s[t.key]));
          b.addEventListener('click',function(){s[t.key]=!s[t.key];b.setAttribute('aria-pressed',String(!!s[t.key]));changed();});
          g.appendChild(b);
        })(defs[i]);i++;
      }
      continue;
    }
    if(d.type==='range'){
      (function(d){
        var c=card(null),id='rg'+(uid++),row=document.createElement('div');row.className='row';
        row.innerHTML='<h4><label for="'+id+'">'+d.label+'</label></h4><output></output>';c.appendChild(row);
        var inp=document.createElement('input');inp.type='range';inp.id=id;inp.setAttribute('data-key',d.key);inp.min=d.min;inp.max=d.max;inp.step=d.step;inp.value=s[d.key];c.appendChild(inp);
        var out=$('output',row);out.textContent=d.fmt(+s[d.key]);
        inp.addEventListener('input',function(){s[d.key]=parseFloat(inp.value);out.textContent=d.fmt(s[d.key]);changed();});
      })(d);
    } else if(d.type==='choice'){
      (function(d){
        var c=card(d.label),g=grid(c);g.setAttribute('data-ckey',d.key);
        d.options.forEach(function(o){
          var b=mkBtn(o);b.setAttribute('aria-pressed',String(s[d.key]===o));
          b.addEventListener('click',function(){s[d.key]=o;Array.prototype.forEach.call(g.children,function(x){x.setAttribute('aria-pressed',String(x.textContent===o));});changed();});
          g.appendChild(b);
        });
      })(d);
    } else if(d.type==='buttons'){
      (function(d){
        var c=card(d.label||'Actions'),g=grid(c);
        d.buttons.forEach(function(bd){var b=mkBtn(bd.label);b.addEventListener('click',function(){bd.action(s);changed();});g.appendChild(b);});
      })(d);
    }
    i++;
  }
}

/* ---------- views ---------- */
function levelBadge(l){return '<span class="lvl l'+l+'">'+LEVELS[l-1]+'</span>';}
function lessonRow(l,n){
  var aud=audiencesOf(l).map(function(t){return t.name;}).join(' ');
  return '<a class="lrow" href="#'+l.id+'" data-s="'+(l.title+' '+l.blurb+' '+courseOf(l).name+' '+aud).toLowerCase().replace(/"/g,'')+'"><span class="nm">'+n+'</span><span class="tx"><b>'+l.title+'</b><span>'+l.blurb+'</span></span><span class="mt">'+levelBadge(l.lvl)+'</span>'+(prog[l.id]?'<span class="ck">'+ic('check')+'</span>':'')+'</a>';
}
var tipIdx=(function(){var d=new Date();return Math.floor((d-new Date(d.getFullYear(),0,0))/864e5)%TIPS.length;})();
function tipHTML(i){
  var t=TIPS[i],L=t.l?lessonById(t.l):null;
  return '<p class="eb">Tip · '+t.c+'</p><h3>'+t.t+'</h3><p>'+t.b+'</p>'+(L?'<a class="lnk" href="#'+L.id+'">See it in 3D: '+L.title+'</a>':'');
}
function showTrack(t){
  disposeScene();cur=null;stageEl=null;setTrack(t.id);document.title=t.name+' track · Tinker Bench';renderChap('track-'+t.id);
  var d=trackDone(t),n=t.lessons.length,pc=Math.round(d/n*100),next=t.lessons.filter(function(id){return !prog[id];})[0]||t.lessons[0];
  view.innerHTML='<div class="home"><section class="hero"><p class="eb">Learning track · '+t.who+'</p><h1>'+t.name+'</h1><p class="d">'+t.blurb+'</p>'+
   '<div class="trkbar"><span class="pbar big"><i style="width:'+pc+'%"></i></span><span>'+d+' of '+n+' done</span></div><p><a class="btn" href="#'+next+'">'+(d?'Continue':'Start')+' · '+lessonById(next).title+'</a></p></section>'+
   (d>=n?certHTML(t):'')+'<section class="card crs path"><div class="rowsl">'+t.lessons.map(function(id,i){
     var l=lessonById(id);
     return '<a class="lrow" href="#'+l.id+'"><span class="nm">'+(i+1)+'</span><span class="tx"><b>'+l.title+'</b><span>'+l.plain+'</span></span><span class="mt">'+levelBadge(l.lvl)+'<small>'+l.mins+' min</small></span>'+(prog[l.id]?'<span class="ck">'+ic('check')+'</span>':'')+'</a>';}).join('')+'</div></section>'+
   (t.id==='school'?cbseHTML():'')+'<p class="card safety">Other tracks: '+TRACKS.filter(function(x){return x.id!==t.id;}).map(function(x){return '<a href="#track-'+x.id+'">'+x.name+'</a>';}).join(' · ')+'. Each lesson sits in one track, and your progress is saved.</p></div>';
  wireCert(t);if(t.id==='school')wireCbse();
}
var tipFilter='All';
function showTips(){
  disposeScene();cur=null;stageEl=null;document.title='Tips · Tinker Bench';renderChap('tips');
  view.innerHTML='<div class="home"><section class="hero"><p class="eb">Practical know-how</p><h1>Tips for <em>everyday life</em></h1><p class="d">Short, practical advice from the lessons: safety, bills, water, cars, your devices and how to study.</p></section>'+
   '<div class="chipsrow" id="tipf">'+['All'].concat(TIP_CATS).map(function(c){return '<button type="button" data-c="'+c+'" aria-pressed="'+(c===tipFilter)+'">'+c+'</button>';}).join('')+'</div>'+
   '<div class="tipgrid" id="tipl"></div></div>';
  function draw(){
    $('#tipl').innerHTML=TIPS.filter(function(t){return tipFilter==='All'||t.c===tipFilter;}).map(function(t){
      var L=t.l?lessonById(t.l):null;
      return '<article class="card tipc"><p class="eb">'+t.c+'</p><h3>'+t.t+'</h3><p>'+t.b+'</p>'+(L?'<a class="lnk" href="#'+L.id+'">See it in 3D: '+L.title+'</a>':'')+'</article>';}).join('');
  }
  draw();
  $('#tipf').addEventListener('click',function(e){
    var b=e.target.closest?e.target.closest('button'):null;if(!b)return;
    tipFilter=b.getAttribute('data-c');
    Array.prototype.forEach.call($('#tipf').children,function(x){x.setAttribute('aria-pressed',String(x===b));});
    draw();
  });
}
function quizHTML(L){
  var q=L.quiz;
  if(!q.length)return '<h2>Quiz</h2><p class="lead">No quiz for this lesson yet.</p>';
  var st=qState[L.id]=qState[L.id]||[],done=0,score=0;
  var h='<h2>Quiz</h2><p class="lead">'+q.length+' quick questions. Tap an answer to check it.</p>';
  q.forEach(function(it,i){
    var ch=st[i],ans=(ch!==undefined&&ch!==null);
    h+='<div class="qq"><h4>'+(i+1)+'. '+it.q+'</h4><div class="qo">'+it.o.map(function(o,j){
      var cls='';if(ans){if(j===it.a)cls=' right';else if(j===ch)cls=' wrong';}
      return '<button type="button" class="opt'+cls+'" data-q="'+i+'" data-o="'+j+'"'+(ans?' disabled':'')+'>'+o+'</button>';}).join('')+'</div>'+(ans?'<p class="why">'+(ch===it.a?'Correct. ':'Not quite. ')+it.why+'</p>':'')+'</div>';
    if(ans){done++;if(ch===it.a)score++;}
  });
  if(done===q.length)h+='<p class="score">Score: '+score+' of '+q.length+(quizBest[L.id]!==undefined?' · best '+quizBest[L.id]:'')+'</p><button type="button" id="bRetry">Try again</button>';
  return h;
}
function tabHTML(L){
  if(tab==='overview'){
    var aud=audiencesOf(L).map(function(t){return '<a class="aud" href="#track-'+t.id+'">'+t.name+'</a>';}).join('');
    return '<div class="metaline">'+levelBadge(L.lvl)+'<span class="mins">'+L.mins+' min</span>'+aud+'</div><h2>'+L.title+'</h2>'+(L.plain?'<p class="plain"><strong>In plain words</strong>'+L.plain+'</p>':'')+'<p class="lead">'+L.lead+'</p><h3>What to try</h3><ol class="steps">'+L.steps.map(function(t){return '<li>'+t+'</li>';}).join('')+'</ol>';
  }
  if(tab==='parts')return '<h2>Parts</h2><p class="lead">Every labelled part in the 3D view.</p><ul class="parts">'+L.parts.map(function(p){return '<li><strong>'+p[0]+'</strong><span>'+p[1]+'</span></li>';}).join('')+'</ul>';
  if(tab==='maths')return '<h2>Maths</h2><div class="maths">'+L.maths+'</div>'+(L.deep?'<h3>Going further</h3><div class="maths">'+L.deep+'</div>':'')+'<h3>Right now</h3><div class="live" id="mlive"></div>';
  if(tab==='quiz')return quizHTML(L);
  return '<div class="ph"><h2>Play</h2><div class="phb"><button type="button" class="sq" id="bFit" aria-label="Fit view" title="Fit view">'+ic('expand')+'</button><button type="button" class="sq" id="bRst" aria-label="Reset lesson" title="Reset lesson">'+ic('undo')+'</button><button type="button" class="pill" id="bLive" aria-pressed="true"></button></div></div>'+
   '<p class="lead">'+L.blurb+'</p><p class="try"><strong>Try this:</strong> '+L.steps[0]+'</p><div class="ctls" id="ctl"></div><div id="cm"></div><div class="readout" id="ro"></div>';
}
function markDone(L){if(!prog[L.id]){prog[L.id]=true;saveProg();renderChap(navFor(L));refreshDock(L);toast('Lesson complete');confetti();sfx('done');updateXp();}}
function renderTab(){
  var L=cur.L,body=$('#pbody');
  body.innerHTML=tabHTML(L);
  Array.prototype.forEach.call(document.querySelectorAll('.tabs button'),function(b){b.setAttribute('aria-selected',String(b.getAttribute('data-tab')===tab));});
  lastHTML='';
  if(tab==='quiz'){
    Array.prototype.forEach.call(body.querySelectorAll('.opt'),function(b){
      b.addEventListener('click',function(){
        var st=qState[L.id]=qState[L.id]||[];st[+b.getAttribute('data-q')]=+b.getAttribute('data-o');
        var all=L.quiz.every(function(_,i){return st[i]!==undefined&&st[i]!==null;});
        if(all){
          var score=L.quiz.filter(function(it,i){return st[i]===it.a;}).length;
          if(quizBest[L.id]===undefined||score>quizBest[L.id]){quizBest[L.id]=score;saveQuiz();}
          if(score===L.quiz.length)confetti();
          if(score>=Math.ceil(L.quiz.length*2/3))markDone(L);
          updateXp();
        }
        renderTab();
      });
    });
    var rb=$('#bRetry');if(rb)rb.addEventListener('click',function(){qState[L.id]=[];renderTab();});
  }
  if(tab==='play'){
    renderControls($('#ctl'),L.controls,cur.s,function(){
      cur.sim.update(0);drawReadout();
      if(++touches===4)markDone(L);
    });
    syncLive();
    $('#bLive').addEventListener('click',function(){paused=!paused;syncLive();});
    $('#bFit').addEventListener('click',resetView);
    $('#bRst').addEventListener('click',function(){showLesson(L);});
  }
  drawReadout();
}
function toast(t){var el=$('#toast');if(!el)return;el.textContent=t;el.hidden=false;clearTimeout(toast.h);toast.h=setTimeout(function(){el.hidden=true;},2600);}
function dockList(L){var t=curTrack&&trackById(curTrack);if(t&&t.lessons.indexOf(L.id)>=0)return t.lessons.map(lessonById);return lessonsOf(L.course);}
function dockHTML(L){
  var ls=dockList(L),idx=ls.indexOf(L),prev=ls[idx-1],next=ls[idx+1],shown=next?[L,next]:(prev?[prev,L]:[L]);
  var t=curTrack&&trackById(curTrack),label=(t&&t.lessons.indexOf(L.id)>=0?t.name+' track':courseOf(L).name)+' · lesson '+(idx+1)+' of '+ls.length;
  return '<button type="button" class="arr" id="bPrev" aria-label="Previous lesson"'+(prev?'':' disabled')+'>'+ic('chevL')+'</button>'+
   '<div class="chips"><p class="dmeta">'+label+'</p>'+shown.map(function(l){
     return '<a class="chip" href="#'+l.id+'"'+(l.id===L.id?' aria-current="page"':'')+'><span class="nm">'+(ls.indexOf(l)+1)+'</span><b>'+l.title+'</b>'+(prog[l.id]?'<span class="ck">'+ic('check')+'</span>':'')+'</a>';
   }).join('')+'</div>'+
   '<button type="button" class="arr go" id="bNext" aria-label="Next lesson"'+(next?'':' disabled')+'>'+ic('chevR')+'</button>';
}
function wireDock(L){
  var ls=dockList(L),idx=ls.indexOf(L);
  $('#bPrev').addEventListener('click',function(){if(ls[idx-1])location.hash=ls[idx-1].id;});
  $('#bNext').addEventListener('click',function(){if(ls[idx+1])location.hash=ls[idx+1].id;});
}
function refreshDock(L){var d=$('#dock');if(!d)return;d.innerHTML=dockHTML(L);wireDock(L);}
function showLesson(L){
  disposeScene();touches=0;
  var pos=dockList(L).indexOf(L);
  document.title=L.title+' · Tinker Bench';renderChap(navFor(L));
  view.innerHTML='<section class="work"><div class="stage" id="stage"><div class="fig"><i>'+(pos+1)+'</i>'+L.title+'</div>'+
   '<div class="tools" role="toolbar" aria-label="View controls"><button type="button" id="tL" aria-label="Rotate left" title="Rotate left (Q)">'+ic('rotL')+'</button><button type="button" id="tR" aria-label="Rotate right" title="Rotate right (E)">'+ic('rotR')+'</button><button type="button" id="tI" aria-label="Zoom in" title="Zoom in">'+ic('plus')+'</button><button type="button" id="tO" aria-label="Zoom out" title="Zoom out">'+ic('minus')+'</button><button type="button" id="tF" aria-label="Reset view" title="Reset view">'+ic('target')+'</button><button type="button" id="tB" aria-label="Toggle part labels" title="Part labels" aria-pressed="'+showLabels+'">'+ic('tag')+'</button><button type="button" id="tT" aria-label="Play camera tour" aria-pressed="false" title="Play camera tour">'+ic('play')+'</button></div>'+
   '<p class="hint">Drag to orbit · scroll to zoom · WASD to pan · Q / E to turn</p><div class="toast" id="toast" hidden></div></div>'+
   '<aside class="card panel"><div class="tabs" role="tablist">'+['overview','parts','play','maths','quiz'].map(function(t){return '<button type="button" role="tab" data-tab="'+t+'">'+t.charAt(0).toUpperCase()+t.slice(1)+'</button>';}).join('')+'</div><div class="pbody" id="pbody"></div></aside></section>'+
   '<footer class="dock" id="dock">'+dockHTML(L)+'</footer>';
  stageEl=$('#stage');
  initRenderer();
  if(!renderer){stageEl.insertAdjacentHTML('afterbegin','<div class="nogl">This lesson needs WebGL, which this browser has switched off or does not support.</div>');cur=null;wireDock(L);return;}
  stageEl.insertBefore(renderer.domElement,stageEl.firstChild);
  scene=new THREE.Scene();camera=new THREE.PerspectiveCamera(28,1,.1,300);
  scene.add(new THREE.AmbientLight(0xffffff,.82));
  var dl=new THREE.DirectionalLight(0xffffff,.85);dl.position.set(6,11,7);dl.castShadow=true;
  dl.shadow.mapSize.set(2048,2048);var sc=dl.shadow.camera;sc.left=-17;sc.right=17;sc.top=17;sc.bottom=-17;sc.near=1;sc.far=45;dl.shadow.bias=-.0006;dl.shadow.normalBias=.04;scene.add(dl);
  var dl2=new THREE.DirectionalLight(0xfff0d8,.3);dl2.position.set(-7,5,-6);scene.add(dl2);
  var grp=new THREE.Group();scene.add(grp);
  var s=L.init(),sim=L.build(grp,s);cur={L:L,s:s,sim:sim,grp:grp};userMoved=false;
  collectGlow(grp);makeDust();
  var hasP=false,hasD=false;grp.traverse(function(o){if(o.userData&&o.userData.toggle)hasP=true;if(o.userData&&o.userData.drag)hasD=true;if(o.userData&&o.userData.act)hasP=true;});var hn=$('.hint');if(hn&&(hasP||hasD))hn.textContent=(hasD?'Drag the highlighted parts to change them · ':'Click the parts to flip them · ')+hn.textContent;
  var cm=L.cam;orb.theta=cm.theta;orb.phi=cm.phi;orb.r=cm.r*1.45;orb.r0=orb.r;orb.target.set(cm.target[0],cm.target[1],cm.target[2]);both();
  camUpdate();resize();applyLabels();sim.update(0);fitView();setTimeout(function(){if(!userMoved&&cur&&cur.L===L)fitView();},250);
  renderTab();
  Array.prototype.forEach.call(document.querySelectorAll('.tabs button'),function(b){b.addEventListener('click',function(){tab=b.getAttribute('data-tab');renderTab();});});
  $('#tL').addEventListener('click',function(){want.theta-=.35;});
  $('#tR').addEventListener('click',function(){want.theta+=.35;});
  $('#tO').addEventListener('click',function(){zoomBy(1.2);});
  $('#tI').addEventListener('click',function(){zoomBy(.83);});
  $('#tF').addEventListener('click',function(){stopTour();resetView();});
  $('#tT').addEventListener('click',startTour);
  $('#tB').addEventListener('click',function(e){showLabels=!showLabels;e.currentTarget.setAttribute('aria-pressed',String(showLabels));applyLabels();});
  wireDock(L);
  if(roObs)roObs.disconnect();
  if(window.ResizeObserver){roObs=new ResizeObserver(resize);roObs.observe(stageEl);}
}
function route(){
  closePop();stopTrivia();
  var id=(location.hash||'').replace('#',''),L=lessonById(id);
  if(L)showLesson(L);
  else if(id.indexOf('track-')===0&&trackById(id.slice(6)))showTrack(trackById(id.slice(6)));
  else if(id==='tips')showTips();
  else if(id==='trivia')showTrivia();
  else showHome();
  window.scrollTo(0,0);
}

/* ---------- chrome and keys ---------- */
$('#bSet').innerHTML=ic('gear',22);
wireSound();
$('#bSet').addEventListener('click',function(e){openPop(e.currentTarget,settingsMenu());});
window.addEventListener('keydown',function(e){
  if(!cur||e.ctrlKey||e.metaKey||e.altKey)return;
  var k=(e.key||'').toLowerCase();
  if(k.length===1&&'wasdqe'.indexOf(k)>=0&&(!e.target||e.target.tagName!=='INPUT'))keys[k]=true;
});
window.addEventListener('keyup',function(e){var k=(e.key||'').toLowerCase();if(keys[k])keys[k]=false;});
window.addEventListener('blur',function(){keys={};});
window.addEventListener('hashchange',route);
window.addEventListener('resize',resize);
if(document.fonts){
  try{document.fonts.load('600 42px "Oswald"');}catch(e){}
  if(document.fonts.ready)document.fonts.ready.then(function(){allLabels.forEach(function(m){setLabel(m,m.userData.t||'');});});
}
route();
