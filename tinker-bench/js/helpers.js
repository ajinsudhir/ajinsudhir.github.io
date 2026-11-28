'use strict';
/* helpers.js: small math helpers, toy-style mesh builders, wires, flowing dots and 3D labels. */

/* ---------- small helpers ---------- */
var $=function(s,r){return (r||document).querySelector(s);};
var clamp=function(x,a,b){return Math.max(a,Math.min(b,x));};
var ease=function(c,t,dt,k){return dt===0?t:c+(t-c)*Math.min(1,dt*k);};
var cssVar=function(n){return getComputedStyle(document.documentElement).getPropertyValue(n).trim();};

/* Toy-style materials: matte, lightly shaded, with a dark outline hull on every solid. */
function mat(c,o){
  o=o||{};
  var m=Object.assign({color:c,roughness:.75,metalness:0},o);
  if(o.metalness!==undefined)m.metalness=o.metalness*.2;
  return new THREE.MeshStandardMaterial(m);
}
function glass(c,op){return mat(c||0xbfd8ea,{transparent:true,opacity:op||.22,roughness:.2,depthWrite:false,side:THREE.DoubleSide});}
var OUT=null;
function outline(mesh,t){
  if(mesh.material.transparent)return mesh;
  if(mesh.material.isMeshStandardMaterial){mesh.castShadow=true;mesh.receiveShadow=true;}
  OUT=OUT||new THREE.MeshBasicMaterial({color:0x1c2b26,side:THREE.BackSide});
  var g=mesh.geometry;if(!g.boundingBox)g.computeBoundingBox();
  var b=g.boundingBox,w=Math.max(b.max.x-b.min.x,.05),h=Math.max(b.max.y-b.min.y,.05),d=Math.max(b.max.z-b.min.z,.05);
  t=t||.035;
  var o=new THREE.Mesh(g,OUT);o.scale.set(1+2*t/w,1+2*t/h,1+2*t/d);mesh.add(o);
  return mesh;
}
function clearGroup(g){while(g.children.length)g.remove(g.children[0]);}
function lerpHex(a,b,f){f=clamp(f,0,1);var r=Math.round(((a>>16)&255)*(1-f)+((b>>16)&255)*f),g=Math.round(((a>>8)&255)*(1-f)+((b>>8)&255)*f),bl=Math.round((a&255)*(1-f)+(b&255)*f);return (r<<16)|(g<<8)|bl;}
function put(p,m,x,y,z){m.position.set(x||0,y||0,z||0);p.add(m);return m;}
function Bx(w,h,d,m){return outline(new THREE.Mesh(new THREE.BoxGeometry(w,h,d),m));}
function Cy(rt,rb,h,m,n,open){return outline(new THREE.Mesh(new THREE.CylinderGeometry(rt,rb,h,n||28,1,!!open),m));}
function Sp(r,m){return outline(new THREE.Mesh(new THREE.SphereGeometry(r,24,16),m));}
function V(p){return new THREE.Vector3(p[0],p[1],p[2]);}
function seg(a,b,r,m){
  var d=new THREE.Vector3().subVectors(b,a),len=d.length(),me=Cy(r,r,len,m,10);
  me.position.copy(a).addScaledVector(d,.5);
  me.quaternion.setFromUnitVectors(new THREE.Vector3(0,1,0),d.clone().normalize());
  return me;
}
function wire(parent,pts,r,m){
  var g=new THREE.Group(),P=pts.map(V),i;
  for(i=0;i<P.length-1;i++)g.add(seg(P[i],P[i+1],r,m));
  for(i=1;i<P.length-1;i++){var j=Sp(r,m);j.position.copy(P[i]);g.add(j);}
  parent.add(g);return g;
}
function edges(mesh,color){
  var l=new THREE.LineSegments(new THREE.EdgesGeometry(mesh.geometry),new THREE.LineBasicMaterial({color:color||0x3a4a44}));
  mesh.add(l);return l;
}
function makePath(pts){
  var P=pts.map(V),L=[],tot=0,i,tmp=new THREE.Vector3();
  for(i=0;i<P.length-1;i++){var d=P[i].distanceTo(P[i+1]);L.push(d);tot+=d;}
  return {len:tot,at:function(u){
    var d=(((u%1)+1)%1)*tot;
    for(var i=0;i<L.length;i++){
      if(d<=L[i]||i===L.length-1){var f=L[i]?d/L[i]:0;return tmp.lerpVectors(P[i],P[i+1],Math.min(1,f));}
      d-=L[i];
    }
    return tmp;
  }};
}
/* Soft additive glow sprites: used for flow dots, lit parts, dust and click sparks. */
var GLOWTEX=null;
function glowTex(){
  if(GLOWTEX)return GLOWTEX;
  var c=document.createElement('canvas');c.width=c.height=64;var x=c.getContext('2d');
  var g=x.createRadialGradient(32,32,0,32,32,32);g.addColorStop(0,'rgba(255,255,255,1)');g.addColorStop(.25,'rgba(255,255,255,.55)');g.addColorStop(1,'rgba(255,255,255,0)');
  x.fillStyle=g;x.fillRect(0,0,64,64);GLOWTEX=new THREE.CanvasTexture(c);return GLOWTEX;
}
function glowSprite(color,scale,op){
  var s=new THREE.Sprite(new THREE.SpriteMaterial({map:glowTex(),color:color,transparent:true,opacity:op===undefined?.6:op,blending:THREE.AdditiveBlending,depthWrite:false}));
  s.scale.set(scale,scale,1);s.renderOrder=5;return s;
}
/* Click targets: an invisible box (or any mesh) with userData.toggle = the state key it flips. */
function hitbox(parent,w,h,d,x,y,z,key){
  var m=new THREE.Mesh(new THREE.BoxGeometry(w,h,d),new THREE.MeshBasicMaterial({transparent:true,opacity:0,depthWrite:false}));
  m.position.set(x,y,z);m.userData.toggle=key;parent.add(m);return m;
}
function Flow(parent,pts,n,color,size){
  this.p=makePath(pts);this.t=[];this.m=[];
  var g=new THREE.SphereGeometry(size||.09,10,8),mt=new THREE.MeshBasicMaterial({color:color});
  for(var i=0;i<n;i++){var m=new THREE.Mesh(g,mt);m.visible=false;m.add(glowSprite(color,(size||.09)*7,.5));parent.add(m);this.m.push(m);this.t.push(i/n);}
}
Flow.prototype.update=function(dt,speed,on,ymin){
  for(var i=0;i<this.m.length;i++){
    this.t[i]=(this.t[i]+speed*dt/this.p.len)%1;
    var q=this.p.at(this.t[i]);
    this.m[i].position.copy(q);
    this.m[i].visible=!!on&&(ymin===undefined||q.y>ymin);
  }
};

Flow.prototype.setPath=function(pts){this.p=makePath(pts);};

/* Labels: canvas-drawn pills. Callouts (cream, outlined) name parts; value tags (navy) show live numbers. */
var billboards=[],allLabels=[];
var LF='600 42px "Oswald","Arial Narrow",Arial,sans-serif';
function rr(x,a,b,w,h,r){x.beginPath();x.moveTo(a+r,b);x.arcTo(a+w,b,a+w,b+h,r);x.arcTo(a+w,b+h,a,b+h,r);x.arcTo(a,b+h,a,b,r);x.arcTo(a,b,a+w,b,r);x.closePath();}
function setLabel(m,t){
  var u=m.userData,c=u.c,H=80,x=c.getContext('2d');
  x.font=LF;if('letterSpacing' in x)x.letterSpacing='3px';
  var tw=Math.ceil(x.measureText(t).width),W=Math.max(H,tw+(u.bg?(u.mk?98:56):8));
  c.width=W;c.height=H;x=c.getContext('2d');x.font=LF;if('letterSpacing' in x)x.letterSpacing='3px';
  if(u.bg){rr(x,4,4,W-8,H-8,(H-8)/2);x.fillStyle=u.bg;x.fill();if(u.border){x.lineWidth=5;x.strokeStyle=u.border;x.stroke();}}
  if(u.mk){x.fillStyle='#e5a93a';x.beginPath();x.arc(H/2+6,H/2,10,0,6.2832);x.fill();}
  x.fillStyle=u.fg;x.textAlign='center';x.textBaseline='middle';x.fillText(t,W/2+(u.mk?20:1),H/2+3);
  u.t=t;u.sx=(W/H)*u.wh;u.sy=u.wh;m.scale.set(u.sx,u.sy,1);
  m.material.map.needsUpdate=true;
}
function label(text,w,h,fg,bg,border){
  var c=document.createElement('canvas'),tex=new THREE.CanvasTexture(c);
  tex.minFilter=THREE.LinearFilter;tex.generateMipmaps=false;
  var m=new THREE.Mesh(new THREE.PlaneGeometry(1,1),new THREE.MeshBasicMaterial({transparent:true,map:tex,depthWrite:false}));
  m.userData={c:c,fg:fg,bg:bg,border:border,wh:h||.5};
  allLabels.push(m);setLabel(m,text);return m;
}
function tag(parent,text,x,y,z){
  var m=label(String(text).toUpperCase(),0,.44,'#1f3a33','#fff8e8','#1f3a33');m.userData.mk=true;setLabel(m,String(text).toUpperCase());
  m.material.depthTest=false;m.renderOrder=10;m.userData.callout=true;
  m.position.set(x,y,z);parent.add(m);billboards.push(m);return m;
}
function vtag(parent,x,y,z){
  var m=label('',0,.44,'#fff8e8','#1f3a33',null);m.userData.mk=true;
  m.material.depthTest=false;m.renderOrder=11;
  m.position.set(x,y,z);parent.add(m);billboards.push(m);
  return {m:m,set:function(t){if(m.userData.t!==t)setLabel(m,t);}};
}
function rows(a){return '<dl class="rows">'+a.map(function(r){return '<div><dt>'+r[0]+'</dt><dd'+(r[2]?' class="'+r[2]+'"':'')+'>'+r[1]+'</dd></div>';}).join('')+'</dl>';}
function fmtOhm(r){return r>=1000?(r/1000).toFixed(r%1000===0?0:1)+' kΩ':r+' Ω';}

