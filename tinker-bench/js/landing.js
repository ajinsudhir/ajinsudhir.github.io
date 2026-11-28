'use strict';
/* landing.js: animated landing page (hero art, stats, ticker, mini toys, trivia teaser),
   the trivia game, XP and confetti. Loaded before app.js; uses its helpers at call time. */

/* ---------- icons used on the landing page (24 x 24, stroke style) ---------- */
var TI={
 bolt:'<path d="M13 2L4 14h7l-1 8 9-12h-7z"/>',
 drop:'<path d="M12 3C8 9 6 12 6 15a6 6 0 0 0 12 0c0-3-2-6-6-12z"/>',
 bulb:'<path d="M9 18h6M10 21h4M12 3a6 6 0 0 0-4 10.5c.7.7 1 1.5 1 2.5h6c0-1 .3-1.8 1-2.5A6 6 0 0 0 12 3z"/>',
 car:'<path d="M4 16v-4l2-5h12l2 5v4H4z"/><circle cx="8" cy="16" r="1.6"/><circle cx="16" cy="16" r="1.6"/>',
 lever:'<path d="M3 16l18-7M10 13l3 7H7z"/>',
 wifi:'<path d="M2 9a15 15 0 0 1 20 0M5 12.5a10 10 0 0 1 14 0M8.5 16a5 5 0 0 1 7 0"/><circle cx="12" cy="19" r="1"/>',
 house:'<path d="M3 11l9-8 9 8M5 10v10h14V10M10 20v-6h4v6"/>',
 cap:'<path d="M2 9l10-5 10 5-10 5z"/><path d="M6 11v5c3 2 9 2 12 0v-5M22 9v6"/>',
 atom:'<circle cx="12" cy="12" r="1.5"/><ellipse cx="12" cy="12" rx="10" ry="4"/><ellipse cx="12" cy="12" rx="10" ry="4" transform="rotate(60 12 12)"/><ellipse cx="12" cy="12" rx="10" ry="4" transform="rotate(120 12 12)"/>',
 chip:'<rect x="6" y="6" width="12" height="12" rx="2"/><path d="M9 2v4M15 2v4M9 18v4M15 18v4M2 9h4M2 15h4M18 9h4M18 15h4"/>',
 cog:'<circle cx="12" cy="12" r="3"/><path d="M12 2v3M12 19v3M2 12h3M19 12h3M4.9 4.9L7 7M17 17l2.1 2.1M19.1 4.9L17 7M7 17l-2.1 2.1"/>',
 trophy:'<path d="M7 4h10v5a5 5 0 0 1-10 0zM7 6H4v2a3 3 0 0 0 3 3M17 6h3v2a3 3 0 0 1-3 3M12 14v4M8 21h8"/>',
 star:'<path d="M12 3l2.5 6 6.5.5-5 4.2 1.6 6.3L12 16.5 6.4 20l1.6-6.3-5-4.2L9.5 9z"/>',
 flame:'<path d="M12 3c1 4 5 5 5 10a5 5 0 0 1-10 0c0-2 1-3 2-4 0 2 1 3 2 3 0-3-1-5 1-9z"/>',
 play:'<path d="M7 4l13 8-13 8z"/>',
 hand:'<path d="M8 12V5a1.5 1.5 0 0 1 3 0v6M11 11V4a1.5 1.5 0 0 1 3 0v7M14 11V6a1.5 1.5 0 0 1 3 0v8c0 4-2 7-6 7-3 0-4-2-6-5l-1-2a1.5 1.5 0 0 1 2.5-1.5L8 14"/>'
};
function ti(n,s){return '<svg class="i" viewBox="0 0 24 24" aria-hidden="true"'+(s?' style="width:'+s+'px;height:'+s+'px"':'')+'>'+TI[n]+'</svg>';}
var COURSE_ART={electricity:['bolt','#e5a93a'],plumbing:['drop','#4f8fb5'],electronics:['bulb','#d4512d'],cars:['car','#6b9a4a'],machines:['lever','#7d5ba6'],computing:['wifi','#2a9d8f'],home:['house','#c98b4a'],light:['bulb','#3a86d4'],matter:['drop','#3f9f5a'],earth:['atom','#6b9a4a'],money:['cap','#c98b4a']};
var TRACK_ART={school:'cap',college:'atom',engineer:'cog',it:'chip',everyday:'house'};

/* ---------- XP, confetti, count-up, reveal ---------- */
var XP_LEVELS=[[0,'Spark'],[40,'Tinkerer'],[100,'Builder'],[180,'Technician'],[280,'Engineer'],[400,'Wizard']];
var trvStats={best:0,correct:0,played:0};
try{trvStats=Object.assign(trvStats,JSON.parse(localStorage.getItem('cutaway-trivia')||'{}'));}catch(e){}
function saveTrv(){try{localStorage.setItem('cutaway-trivia',JSON.stringify(trvStats));}catch(e){}}
function xpNow(){
  var done=LESSONS.filter(function(l){return prog[l.id];}).length,qz=0,k;
  for(k in quizBest)qz+=quizBest[k]||0;
  return done*10+qz*5+trvStats.correct*2;
}
function xpLevel(x){var i,lv=0;for(i=0;i<XP_LEVELS.length;i++)if(x>=XP_LEVELS[i][0])lv=i;return lv;}
function updateXp(){
  var el=$('#xp');if(!el)return;
  var x=xpNow(),lv=xpLevel(x),nx=XP_LEVELS[lv+1],base=XP_LEVELS[lv][0],pc=nx?Math.round((x-base)/(nx[0]-base)*100):100;
  el.innerHTML=ti('star',16)+'<span class="xpt"><b>'+XP_LEVELS[lv][1]+'</b><small>'+x+' XP'+(nx?' · '+(nx[0]-x)+' to '+XP_LEVELS[lv+1][1]:' · max')+'</small></span><span class="xpbar"><i style="width:'+pc+'%"></i></span>';
}
function confetti(){
  if(!document.body||reduced)return;
  var host=document.createElement('div');host.className='cfhost';
  var cols=['#e5a93a','#d4512d','#4f8fb5','#2c7a4b','#7d5ba6','#2a9d8f'],i,h='';
  for(i=0;i<36;i++)h+='<i class="cf" style="left:'+Math.round(Math.random()*100)+'%;background:'+cols[i%cols.length]+';animation-delay:'+(Math.random()*.4).toFixed(2)+'s;animation-duration:'+(1.3+Math.random()*.9).toFixed(2)+'s;--dx:'+Math.round(Math.random()*160-80)+'px"></i>';
  host.innerHTML=h;document.body.appendChild(host);
  setTimeout(function(){if(host.parentNode)host.parentNode.removeChild(host);},2600);
}
function countUp(el,to){
  if(reduced||!window.requestAnimationFrame){el.textContent=to;return;}
  var t0=null;
  function step(t){if(t0===null)t0=t;var p=Math.min(1,(t-t0)/900),e=1-Math.pow(1-p,3);el.textContent=Math.round(to*e);if(p<1)requestAnimationFrame(step);}
  el.textContent='0';requestAnimationFrame(step);
}
function reveal(root){
  var els=root.querySelectorAll('.rv');
  if(!window.IntersectionObserver||reduced){Array.prototype.forEach.call(els,function(e){e.classList.add('in');});return;}
  var io=new IntersectionObserver(function(en){en.forEach(function(x){if(x.isIntersecting){x.target.classList.add('in');io.unobserve(x.target);}});},{root:root,threshold:.12});
  Array.prototype.forEach.call(els,function(e){io.observe(e);});
}

/* ---------- hero art ---------- */
function gearPath(r,n){
  var ro=r+6,rr=r-6,st=2*Math.PI/n,i,d='';
  for(i=0;i<n;i++){
    var a=st*i,p=[[a-st*.27,rr],[a-st*.17,ro],[a+st*.17,ro],[a+st*.27,rr]];
    p.forEach(function(q,k){d+=(i===0&&k===0?'M':'L')+(Math.cos(q[0])*q[1]).toFixed(1)+' '+(Math.sin(q[0])*q[1]).toFixed(1);});
  }
  return d+'Z';
}
function sharedDefs(){
  return '<svg width="0" height="0" style="position:absolute" aria-hidden="true" focusable="false"><defs>'+
  '<linearGradient id="gMetal" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#f6f9fb"/><stop offset=".45" stop-color="#b9c3cd"/><stop offset="1" stop-color="#6f7c89"/></linearGradient>'+
  '<radialGradient id="gGold" cx=".38" cy=".32" r=".85"><stop offset="0" stop-color="#fff2c2"/><stop offset=".45" stop-color="#e8b23f"/><stop offset="1" stop-color="#94640f"/></radialGradient>'+
  '<radialGradient id="gBlue" cx=".38" cy=".32" r=".85"><stop offset="0" stop-color="#d3ecfa"/><stop offset=".45" stop-color="#4f8fb5"/><stop offset="1" stop-color="#1d4a63"/></radialGradient>'+
  '<radialGradient id="gBulb" cx=".38" cy=".32" r=".78"><stop offset="0" stop-color="#fffef4"/><stop offset=".35" stop-color="#ffe58a"/><stop offset="1" stop-color="#f0a21a"/></radialGradient>'+
  '<radialGradient id="gOff" cx=".38" cy=".32" r=".85"><stop offset="0" stop-color="#fbf7ea"/><stop offset=".5" stop-color="#d9d1bc"/><stop offset="1" stop-color="#9a937f"/></radialGradient>'+
  '<radialGradient id="gGlow" cx=".5" cy=".5" r=".5"><stop offset="0" stop-color="#ffd25a" stop-opacity=".85"/><stop offset=".5" stop-color="#ffd25a" stop-opacity=".28"/><stop offset="1" stop-color="#ffd25a" stop-opacity="0"/></radialGradient>'+
  '<radialGradient id="gBlob" cx=".5" cy=".5" r=".5"><stop offset="0" style="stop-color:var(--soft)"/><stop offset=".8" style="stop-color:var(--soft)"/><stop offset="1" style="stop-color:var(--soft);stop-opacity:0"/></radialGradient>'+
  '<linearGradient id="gBatt" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#6a7f99"/><stop offset=".35" stop-color="#3d5068"/><stop offset="1" stop-color="#1c2836"/></linearGradient>'+
  '<linearGradient id="gBand" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#f9d983"/><stop offset=".5" stop-color="#dba434"/><stop offset="1" stop-color="#9c6b16"/></linearGradient>'+
  '<linearGradient id="gWood" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#cf9a5e"/><stop offset=".5" stop-color="#a06a36"/><stop offset="1" stop-color="#7a4e25"/></linearGradient>'+
  '<linearGradient id="gGlass" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#fff" stop-opacity=".6"/><stop offset=".25" stop-color="#cfe6f4" stop-opacity=".18"/><stop offset=".7" stop-color="#9fc5dc" stop-opacity=".22"/><stop offset="1" stop-color="#fff" stop-opacity=".5"/></linearGradient>'+
  '<linearGradient id="gWater" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#86cdf3"/><stop offset="1" stop-color="#2a7fbd"/></linearGradient>'+
  '<linearGradient id="gRed" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#f58a68"/><stop offset="1" stop-color="#b3341f"/></linearGradient>'+
  '<linearGradient id="gSheen" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#fff" stop-opacity=".55"/><stop offset=".45" stop-color="#fff" stop-opacity="0"/><stop offset="1" stop-color="#000" stop-opacity=".25"/></linearGradient>'+
  '<linearGradient id="gWifi" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#d4512d"/><stop offset="1" stop-color="#e5a93a"/></linearGradient>'+
  '<filter id="fShadow" x="-25%" y="-25%" width="150%" height="160%"><feDropShadow dx="0" dy="7" stdDeviation="5" flood-color="#000" flood-opacity=".3"/></filter>'+
  '<filter id="fSoft" x="-30%" y="-100%" width="160%" height="300%"><feGaussianBlur stdDeviation="6"/></filter>'+
  '<filter id="fBloom" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="3"/></filter>'+
  '<radialGradient id="rVig" cx=".5" cy=".5" r=".75"><stop offset=".55" stop-color="#000" stop-opacity="0"/><stop offset="1" stop-color="#000" stop-opacity=".38"/></radialGradient>'+
  '<filter id="fGrain" x="0" y="0" width="100%" height="100%"><feTurbulence type="fractalNoise" baseFrequency=".85" numOctaves="2" seed="4" result="n"/><feColorMatrix in="n" type="matrix" values="0 0 0 0 .5  0 0 0 0 .5  0 0 0 0 .5  0 0 0 .16 0"/></filter>'+
  '<filter id="fWood" x="0" y="0" width="100%" height="100%"><feTurbulence type="fractalNoise" baseFrequency=".02 .5" numOctaves="3" seed="2" result="n"/><feColorMatrix in="n" type="matrix" values="0 0 0 0 .25  0 0 0 0 .13  0 0 0 0 .04  0 0 0 .9 -.25"/></filter>'+
  '<filter id="fBlur2" x="-20%" y="-20%" width="140%" height="140%"><feGaussianBlur stdDeviation="2"/></filter>'+
  '<filter id="fBlur4" x="-30%" y="-30%" width="160%" height="160%"><feGaussianBlur stdDeviation="4.5"/></filter>'+
  '<filter id="fContact" x="-30%" y="-200%" width="160%" height="500%"><feGaussianBlur stdDeviation="4"/></filter>'+
  '<linearGradient id="gCuV" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#7a3d14"/><stop offset=".22" stop-color="#e8a063"/><stop offset=".4" stop-color="#ffd7a8"/><stop offset=".62" stop-color="#c9772f"/><stop offset="1" stop-color="#5e2f0f"/></linearGradient>'+
  '<linearGradient id="gBrass" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#7a5a14"/><stop offset=".3" stop-color="#f3d77a"/><stop offset=".55" stop-color="#c9a02c"/><stop offset="1" stop-color="#6b4d0e"/></linearGradient>'+
  '<linearGradient id="gSteelV" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#e9eef2"/><stop offset=".3" stop-color="#9aa6b1"/><stop offset=".6" stop-color="#d6dde3"/><stop offset="1" stop-color="#58636e"/></linearGradient>'+
  '<linearGradient id="gCyl" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#000" stop-opacity=".45"/><stop offset=".28" stop-color="#fff" stop-opacity=".55"/><stop offset=".5" stop-color="#fff" stop-opacity="0"/><stop offset="1" stop-color="#000" stop-opacity=".5"/></linearGradient>'+
  '<linearGradient id="gPaint" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#ff7a5a"/><stop offset=".3" stop-color="#d8301c"/><stop offset=".62" stop-color="#8f1d10"/><stop offset="1" stop-color="#4a0d07"/></linearGradient>'+
  '<linearGradient id="gWin" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#cfe9f7"/><stop offset=".5" stop-color="#6d97b3"/><stop offset=".52" stop-color="#2f4a5e"/><stop offset="1" stop-color="#1c2f3e"/></linearGradient>'+
  '<linearGradient id="gPCB" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#2fa468"/><stop offset=".6" stop-color="#1d7a4a"/><stop offset="1" stop-color="#135a35"/></linearGradient>'+
  '<linearGradient id="gSlab" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#5a6d86"/><stop offset=".5" stop-color="#26323f"/><stop offset="1" stop-color="#10171f"/></linearGradient>'+
  '<radialGradient id="gGlobe" cx=".35" cy=".3" r=".9"><stop offset="0" stop-color="#9fe4ff"/><stop offset=".4" stop-color="#2a86c4"/><stop offset="1" stop-color="#082a4d"/></radialGradient>'+
  '<radialGradient id="gSun" cx=".5" cy=".5" r=".5"><stop offset="0" stop-color="#fff8dc"/><stop offset=".25" stop-color="#ffd27a" stop-opacity=".9"/><stop offset="1" stop-color="#ff9a4a" stop-opacity="0"/></radialGradient>'+
  '<pattern id="pBrick" width="22" height="11" patternUnits="userSpaceOnUse"><rect width="22" height="11" fill="#b9663f"/><rect x="0" y="0" width="21" height="10" fill="#c97a50"/><rect x="11" y="0" width="1" height="11" fill="#8f4b2c" opacity=".0"/><path d="M0 10.5H22M11 0V10.5M0 0V0" stroke="#8a4a2e" stroke-width="1" opacity=".55"/></pattern>'+
  '<pattern id="pTile" width="10" height="7" patternUnits="userSpaceOnUse"><rect width="10" height="7" fill="#a5432c"/><path d="M0 6.5H10M5 0V6.5" stroke="#6a2515" stroke-width="1" opacity=".7"/><rect width="10" height="2" fill="#fff" opacity=".07"/></pattern>'+
  '<pattern id="pPeg" width="14" height="14" patternUnits="userSpaceOnUse"><circle cx="7" cy="7" r="1.7" fill="#000" opacity=".3"/></pattern>'+
  '</defs></svg>';
}
function gearSVG(cx,cy,r,n,fill,stroke,cls,holes,holeR){
  var h='',i;
  for(i=0;i<holes;i++){var a=i*2*Math.PI/holes;h+='<circle cx="'+(Math.cos(a)*r*.6).toFixed(1)+'" cy="'+(Math.sin(a)*r*.6).toFixed(1)+'" r="'+holeR+'" fill="#000" fill-opacity=".38" stroke="#fff" stroke-opacity=".35" stroke-width="1.2"/>';}
  return '<g transform="translate('+cx+' '+cy+')" filter="url(#fShadow)"><g class="'+cls+'"><path d="'+gearPath(r,n)+'" fill="url(#'+fill+')" stroke="'+stroke+'" stroke-width="2" stroke-linejoin="round"/>'+
   '<circle r="'+(r-9)+'" fill="none" stroke="#000" stroke-opacity=".28" stroke-width="2"/><circle r="'+(r-11)+'" fill="none" stroke="#fff" stroke-opacity=".4" stroke-width="1.5"/>'+h+
   '<circle r="'+(r*.2).toFixed(1)+'" fill="url(#gMetal)" stroke="#59646f" stroke-width="2"/><path d="M-'+(r*.12).toFixed(1)+' 0H'+(r*.12).toFixed(1)+'M0 -'+(r*.12).toFixed(1)+'V'+(r*.12).toFixed(1)+'" stroke="#59646f" stroke-width="2" stroke-linecap="round"/></g>'+
   '<circle r="'+(r-6)+'" fill="url(#gSheen)" pointer-events="none"/></g>';
}
function wireLayers(d){
  return '<path d="'+d+'" fill="none" stroke="#2a1a0a" stroke-width="11" stroke-linecap="round" stroke-linejoin="round"/><path d="'+d+'" fill="none" stroke="#c97d33" stroke-width="7" stroke-linecap="round" stroke-linejoin="round"/><path d="'+d+'" transform="translate(-1.5 -1.5)" fill="none" stroke="#ffd9a3" stroke-opacity=".75" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>';
}
function beads(d,n,dur){
  var h='',i;
  for(i=0;i<n;i++)h+='<circle r="3.3" fill="#fff6c2" style="filter:drop-shadow(0 0 3px #ffcf4d)"><animateMotion dur="'+dur+'s" repeatCount="indefinite" begin="-'+(i*dur/n).toFixed(2)+'s" path="'+d+'"/></circle>';
  return h;
}
function heroArt(){
  var P1='M174 262 V232 H292 V208 H302',P2='M338 208 H356 V250 H252 V262',i;
  var rays='';
  for(i=0;i<14;i++){var a=i*2*Math.PI/14,r1=56,r2=r1+(i%2?10:22);rays+='<line x1="'+(320+Math.cos(a)*r1).toFixed(1)+'" y1="'+(150+Math.sin(a)*r1).toFixed(1)+'" x2="'+(320+Math.cos(a)*r2).toFixed(1)+'" y2="'+(150+Math.sin(a)*r2).toFixed(1)+'"/>';}
  var wifi=[16,30,44].map(function(r,k){var c=Math.round(r*.7);return '<path class="a-wv" style="animation-delay:'+(k*.35)+'s" d="M '+(500-c)+' '+(78-c)+' A '+r+' '+r+' 0 0 1 '+(500+c)+' '+(78-c)+'"/>';}).join('');
  var bits=[['1',386,40,0],['0',420,70,.6],['1',384,98,1.2],['1',448,36,1.8],['0',456,100,.9]].map(function(b){return '<text class="a-bit" style="animation-delay:'+b[3]+'s" x="'+b[1]+'" y="'+b[2]+'">'+b[0]+'</text>';}).join('');
  var grain='<path d="M30 352 H200 M260 355 H420 M120 358 H340 M380 351 H530" stroke="#5a3a18" stroke-opacity=".2" stroke-width="1.5" fill="none"/>';
  return '<svg class="art" viewBox="0 0 560 420" role="img" aria-label="Animated workbench: a battery lights a bulb, two gears turn on a pegboard, a tap drips into a glass bucket and Wi-Fi waves pulse.">'+
  '<circle cx="290" cy="215" r="206" fill="url(#gBlob)"/>'+
  '<ellipse cx="280" cy="374" rx="272" ry="12" fill="#000" opacity=".2" filter="url(#fSoft)"/>'+
  '<g class="spk"><path d="M214 96v16M206 104h16"/><path d="M372 120v12M366 126h12"/><path d="M130 190v10M125 195h10"/></g>'+
  /* pegboard */
  '<g filter="url(#fShadow)"><rect x="372" y="168" width="176" height="172" rx="10" fill="#dccaa1" stroke="#b09a6a" stroke-width="3"/></g><rect x="372" y="168" width="176" height="172" rx="10" fill="url(#pPeg)"/>'+
  '<circle cx="384" cy="180" r="4" fill="#8b97a3"/><circle cx="536" cy="180" r="4" fill="#8b97a3"/>'+
  /* bench */
  '<rect x="58" y="362" width="16" height="46" fill="#6a4521"/><rect x="486" y="362" width="16" height="46" fill="#6a4521"/>'+
  '<g filter="url(#fShadow)"><rect x="14" y="340" width="532" height="24" rx="6" fill="url(#gWood)"/></g><rect x="18" y="342" width="524" height="3" rx="1.5" fill="#fff" opacity=".35"/>'+grain+
  /* tap */
  '<g filter="url(#fShadow)"><rect x="2" y="98" width="14" height="30" rx="3" fill="url(#gMetal)" stroke="#6f7c89" stroke-width="1.5"/><rect x="8" y="104" width="86" height="20" rx="10" fill="url(#gMetal)" stroke="#6f7c89" stroke-width="1.5"/><rect x="70" y="104" width="18" height="40" rx="8" fill="url(#gMetal)" stroke="#6f7c89" stroke-width="1.5"/><rect x="72" y="140" width="14" height="7" rx="3" fill="#8b97a3"/><rect x="42" y="88" width="10" height="17" fill="url(#gMetal)" stroke="#6f7c89" stroke-width="1.5"/><rect x="26" y="78" width="42" height="11" rx="5.5" fill="url(#gRed)" stroke="#8c2415" stroke-width="1.5"/></g>'+
  '<rect x="14" y="107" width="56" height="4" rx="2" fill="#fff" opacity=".6"/><rect x="74" y="108" width="3" height="28" rx="1.5" fill="#fff" opacity=".6"/>'+
  /* bucket */
  '<ellipse cx="78" cy="341" rx="52" ry="6" fill="#000" opacity=".3" filter="url(#fSoft)"/>'+
  '<ellipse cx="78" cy="252" rx="48" ry="9" fill="#cfe6f4" fill-opacity=".25" stroke="#9fb6c6" stroke-width="2"/>'+
  '<path d="M30 252 L36 336 Q78 346 120 336 L126 252 Z" fill="url(#gGlass)" stroke="#9fb6c6" stroke-width="2"/>'+
  '<path d="M33 292 Q78 300 123 292 L119 333 Q78 343 37 333 Z" fill="url(#gWater)" opacity=".88"/><ellipse cx="78" cy="292" rx="45" ry="7" fill="#b4e1fa" opacity=".85"/>'+
  '<ellipse class="a-rip" cx="78" cy="292" rx="40" ry="6"/><ellipse class="a-rip r2" cx="78" cy="292" rx="40" ry="6"/>'+
  '<path d="M30 252 Q78 266 126 252" fill="none" stroke="#9fb6c6" stroke-width="2.5"/><rect x="38" y="262" width="6" height="64" rx="3" fill="#fff" opacity=".5"/>'+
  '<g class="a-drop"><path d="M0 -10 C5 -3 7 1 7 5 A7 7 0 1 1 -7 5 C-7 1 -5 -3 0 -10Z" fill="url(#gWater)" stroke="#2a7fbd" stroke-width="1"/><ellipse cx="-2.5" cy="3" rx="1.6" ry="2.6" fill="#fff" opacity=".8"/></g>'+
  '<circle class="a-sp" style="--dx:-14px;--h:26px" r="2.4" fill="#86cdf3"/><circle class="a-sp" style="--dx:10px;--h:32px" r="2.8" fill="#86cdf3"/><circle class="a-sp" style="--dx:22px;--h:20px" r="2" fill="#86cdf3"/>'+
  /* battery */
  '<ellipse cx="212" cy="341" rx="66" ry="6" fill="#000" opacity=".32" filter="url(#fSoft)"/>'+
  '<rect x="156" y="276" width="112" height="64" rx="12" fill="url(#gBatt)" stroke="#16202b" stroke-width="3"/><rect x="164" y="280" width="96" height="8" rx="4" fill="#fff" opacity=".25"/><rect x="196" y="276" width="28" height="64" fill="url(#gBand)" stroke="#16202b" stroke-width="2"/>'+
  '<rect x="166" y="262" width="16" height="15" rx="3" fill="url(#gMetal)" stroke="#59646f" stroke-width="1.5"/><rect x="244" y="262" width="16" height="15" rx="3" fill="url(#gMetal)" stroke="#59646f" stroke-width="1.5"/>'+
  '<text class="a-bt" x="173" y="319">+</text><text class="a-bt" x="238" y="319">−</text>'+
  /* wires */
  wireLayers(P1)+wireLayers(P2)+beads(P1,9,2.8)+beads(P2,9,2.8)+
  /* light */
  '<circle class="a-glow" cx="320" cy="150" r="130" fill="url(#gGlow)"/><g class="a-rays">'+rays+'</g>'+
  '<g filter="url(#fShadow)"><path d="M302 184 C290 174 280 164 280 150 A40 40 0 1 1 360 150 C360 164 350 174 338 184 L338 190 H302 Z" fill="url(#gBulb)" stroke="#9a6a14" stroke-opacity=".55" stroke-width="2.5"/></g>'+
  '<ellipse cx="303" cy="132" rx="8" ry="15" transform="rotate(-28 303 132)" fill="#fff" opacity=".8"/><circle cx="340" cy="170" r="3" fill="#fff" opacity=".6"/>'+
  '<path d="M312 190 V168 M328 190 V168" stroke="#6a5a40" stroke-width="2"/><path class="a-fil" d="M312 168 q4 -14 8 0 q4 -14 8 0" fill="none" stroke="#fff" stroke-width="4" filter="url(#fBloom)"/><path class="a-fil" d="M312 168 q4 -14 8 0 q4 -14 8 0" fill="none" stroke="#ff9f1a" stroke-width="1.8"/>'+
  '<rect x="302" y="188" width="36" height="26" rx="5" fill="url(#gMetal)" stroke="#59646f" stroke-width="1.5"/><path d="M303 195H337M303 201H337M303 207H337" stroke="#6f7c89" stroke-width="1.5"/>'+
  /* gears */
  gearSVG(420,296,34,12,'gGold','#8a5a10','gA',6,4.5)+gearSVG(475,231,51,18,'gBlue','#1f4a63','gB',8,6)+
  '<g filter="url(#fBloom)" opacity=".55">'+wifi+'</g>'+wifi+'<circle cx="500" cy="80" r="6" fill="#d4512d" stroke="#fff" stroke-opacity=".6" stroke-width="1.5"/>'+bits+
  '</svg>';
}

/* ---------- illustrated scenes for the topic cards ---------- */
var SC_N=0;
function sceneWrap(inner,c1,c2){
  var id='sk'+(SC_N++);
  return '<svg viewBox="0 0 400 140" role="img" aria-hidden="true" preserveAspectRatio="xMidYMid slice"><defs><linearGradient id="'+id+'" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="'+c1+'"/><stop offset="1" stop-color="'+c2+'"/></linearGradient></defs>'+
   '<rect width="400" height="140" fill="url(#'+id+')"/>'+inner+'<rect width="400" height="140" fill="url(#rVig)"/><rect width="400" height="140" filter="url(#fGrain)" opacity=".55"/></svg>';
}
function bead(d,dur,k,n,col){
  var h='',i;for(i=0;i<n;i++)h+='<circle r="3.2" fill="'+(col||'#fff6c2')+'" style="filter:drop-shadow(0 0 4px #ffcf4d) drop-shadow(0 0 8px #ffb020)"><animateMotion dur="'+dur+'s" repeatCount="indefinite" begin="-'+(i*dur/n).toFixed(2)+'s" path="'+d+'"/></circle>';
  return h;
}
function shade(x,y,w,h,o){return '<ellipse cx="'+x+'" cy="'+y+'" rx="'+w+'" ry="'+h+'" fill="#000" opacity="'+(o||.45)+'" filter="url(#fContact)"/>';}
var SCENES={
electricity:function(){
  var wire='M34 40 Q200 92 366 40',
  pole=function(x){return '<g><path d="M'+(x-13)+' 124 L'+x+' 40 L'+(x+13)+' 124" stroke="#12141b" stroke-width="3.4" fill="none" stroke-linecap="round"/><path d="M'+(x-9)+' 96 H'+(x+9)+' M'+(x-5)+' 68 H'+(x+5)+' M'+(x-17)+' 40 H'+(x+17)+'" stroke="#12141b" stroke-width="3" stroke-linecap="round"/><path d="M'+(x-13)+' 124 L'+x+' 40" stroke="#6b5f86" stroke-width=".9" opacity=".7"/></g>';};
  return sceneWrap(
   '<circle cx="292" cy="108" r="88" fill="url(#gSun)"/><path d="M0 110 Q60 92 120 106 T250 100 T400 108 V140 H0Z" fill="#2c2038"/><path d="M0 118 Q90 108 190 118 T400 114 V140 H0Z" fill="#1a1422"/>'+
   pole(34)+pole(366)+'<path d="'+wire+'" stroke="#0d0e13" stroke-width="2.2" fill="none"/>'+bead(wire,3.4,0,7)+
   shade(196,122,98,7,.6)+
   '<g><rect x="108" y="82" width="86" height="40" rx="10" fill="url(#gBatt)"/><rect x="108" y="82" width="86" height="40" rx="10" fill="url(#gCyl)"/><rect x="134" y="82" width="16" height="40" fill="url(#gBand)" opacity=".95"/><rect x="134" y="82" width="16" height="40" fill="url(#gCyl)"/>'+
   '<rect x="194" y="94" width="9" height="16" rx="2.5" fill="url(#gMetal)"/><rect x="100" y="94" width="9" height="16" rx="2.5" fill="url(#gMetal)"/>'+
   '<rect x="203" y="82" width="86" height="40" rx="10" fill="url(#gBatt)"/><rect x="203" y="82" width="86" height="40" rx="10" fill="url(#gCyl)"/><rect x="229" y="82" width="16" height="40" fill="url(#gBand)" opacity=".95"/><rect x="229" y="82" width="16" height="40" fill="url(#gCyl)"/></g>'+
   '<rect x="116" y="85" width="62" height="3" rx="1.5" fill="#fff" opacity=".4"/><rect x="211" y="85" width="62" height="3" rx="1.5" fill="#fff" opacity=".4"/>'+
   '<g class="s-bolt"><path d="M210 4 L186 52 H203 L192 86 L232 36 H213 L224 4Z" fill="#ffd25a" opacity=".85" filter="url(#fBlur4)"/><path d="M210 4 L186 52 H203 L192 86 L232 36 H213 L224 4Z" fill="url(#gGold)" stroke="#fff6c8" stroke-width="1.4" stroke-linejoin="round"/></g>'+
   '<path class="s-arc" d="M199 90 l-9 -11 l10 -5 l-8 -12" stroke="#fffbe0" stroke-width="2.4" fill="none" stroke-linecap="round" filter="url(#fBloom)"/><path class="s-arc b" d="M201 90 l9 -13 l-9 -3 l10 -13" stroke="#fffbe0" stroke-width="2.4" fill="none" stroke-linecap="round" filter="url(#fBloom)"/>',
   '#1c2a52','#f4a35f');
},
plumbing:function(){
  var d='M10 104 H112 V66 H282 V104 H392';
  return sceneWrap(
   '<rect width="400" height="140" fill="#a9a59c" opacity=".35"/><g opacity=".5"><path d="M0 30 H400 M0 70 H400 M0 110 H400" stroke="#6f6c64" stroke-width="1"/><path d="M60 0V140M160 0V140M260 0V140M360 0V140" stroke="#6f6c64" stroke-width="1"/></g>'+
   '<polygon points="320,0 400,0 400,140 250,140" fill="#fff" opacity=".1"/>'+
   '<path d="'+d+'" transform="translate(5 12)" stroke="#000" stroke-opacity=".35" stroke-width="18" fill="none" stroke-linejoin="round" filter="url(#fBlur2)"/>'+
   '<path d="'+d+'" stroke="#5b2c0e" stroke-width="21" fill="none" stroke-linejoin="round"/>'+
   '<path d="'+d+'" stroke="url(#gCuV)" stroke-width="17" fill="none" stroke-linejoin="round"/>'+
   '<path d="'+d+'" transform="translate(0 -4)" stroke="#fff3df" stroke-opacity=".75" stroke-width="2.4" fill="none" stroke-linejoin="round" filter="url(#fBlur2)"/>'+
   '<g><rect x="146" y="56" width="104" height="20" rx="9" fill="#cfe6f4" opacity=".35"/><rect x="146" y="59" width="104" height="14" rx="7" fill="url(#gWater)" opacity=".92"/><path d="M152 66 H244" stroke="#fff" stroke-width="3" stroke-opacity=".8" stroke-dasharray="14 12" class="s-flow" stroke-linecap="round"/><circle class="s-dr" cx="170" cy="66" r="2" fill="#fff" opacity=".7"/><rect x="146" y="56" width="104" height="20" rx="9" fill="url(#gGlass)" stroke="#e8f3fa" stroke-opacity=".6"/><rect x="142" y="55" width="8" height="22" rx="2" fill="url(#gBrass)"/><rect x="246" y="55" width="8" height="22" rx="2" fill="url(#gBrass)"/></g>'+
   '<path d="'+d+'" stroke="#9ee0ff" stroke-width="3" fill="none" stroke-linejoin="round" stroke-linecap="round" stroke-dasharray="3 22" class="s-flow" opacity=".0"/>'+
   '<g><rect x="104" y="56" width="16" height="20" rx="3" fill="url(#gBrass)"/><rect x="274" y="56" width="16" height="20" rx="3" fill="url(#gBrass)"/><rect x="104" y="96" width="16" height="16" rx="3" fill="url(#gBrass)"/><rect x="274" y="96" width="16" height="16" rx="3" fill="url(#gBrass)"/></g>'+
   '<g transform="translate(60 76)"><rect x="-9" y="-2" width="18" height="30" rx="3" fill="url(#gBrass)"/><circle cx="0" cy="-9" r="7" fill="url(#gBrass)"/></g>'+
   '<g transform="translate(200 40)"><rect x="-5" y="0" width="10" height="16" fill="url(#gBrass)"/><g transform="translate(0 -4)"><g class="s-spin"><circle r="15" fill="none" stroke="#a82f1c" stroke-width="3.5"/><path d="M-15 0H15M0 -15V15" stroke="#c43a24" stroke-width="3.5" stroke-linecap="round"/><circle r="4.5" fill="#d9482c"/></g></g></g>'+
   '<g transform="translate(150 36)"><rect x="-4" y="14" width="8" height="12" fill="url(#gBrass)"/><circle r="17" fill="url(#gBrass)"/><circle r="13.5" fill="#f8f6ef"/><g stroke="#333" stroke-width="1.2">'+[0,1,2,3,4,5,6].map(function(i){var t=-2.4+i*.8;return '<line x1="'+(Math.cos(t)*10).toFixed(1)+'" y1="'+(Math.sin(t)*10).toFixed(1)+'" x2="'+(Math.cos(t)*13).toFixed(1)+'" y2="'+(Math.sin(t)*13).toFixed(1)+'"/>';}).join('')+'</g><g class="s-needle"><path d="M0 0 L0 -10.5" stroke="#c93a22" stroke-width="2.2" stroke-linecap="round"/></g><circle r="2.2" fill="#222"/><ellipse cx="-4" cy="-6" rx="8" ry="4" fill="#fff" opacity=".4" transform="rotate(-30)"/></g>'+
   '<ellipse cx="392" cy="116" rx="20" ry="3" fill="#bfe3f7" opacity=".5"/><ellipse class="s-dr" cx="392" cy="114" rx="3.2" ry="4.4" fill="#cfeeff" stroke="#6bb2dc" stroke-width=".8"/>'+
   '<rect y="124" width="400" height="16" fill="#4e4b45"/><rect y="124" width="400" height="2" fill="#fff" opacity=".12"/>',
   '#c9c4b8','#8d897f');
},
electronics:function(){
  var T=['M48 40 H70 V70 H92','M146 70 H160 V108 H184 V100','M232 44 V30 H300 V86','M184 44 V26 H48 V40','M48 104 V120 H358 V102','M318 86 V120','M344 102 V120','M210 100 V120'],
  cu=T.map(function(d){return '<path d="'+d+'"/>';}).join(''),
  pads=[[48,40],[48,104],[92,70],[146,70],[300,86],[318,86],[344,102],[358,102]],
  pins='',i,bands=['#7a3b10','#0a0a0a','#d0201a','#d9b43a'].map(function(c,k){return '<rect x="'+(108+k*7)+'" y="62.5" width="3.6" height="15" fill="'+c+'"/>';}).join('');
  for(i=0;i<5;i++)pins+='<rect x="'+(181+i*12)+'" y="44" width="6" height="9" rx="1" fill="url(#gMetal)"/><rect x="'+(181+i*12)+'" y="91" width="6" height="9" rx="1" fill="url(#gMetal)"/>';
  var tx=function(x,y,t){return '<text x="'+x+'" y="'+y+'" font-size="6.5" font-family="monospace" font-weight="700" fill="#eaf5ea" opacity=".85">'+t+'</text>';};
  return sceneWrap(
   '<rect width="400" height="140" fill="#0d1116"/><path d="M0 134 H400" stroke="#2a323b" stroke-width="6"/>'+
   shade(200,132,170,6,.8)+
   '<rect x="24" y="12" width="352" height="118" rx="8" fill="url(#gPCB)" stroke="#0a3320" stroke-width="2.5"/>'+
   '<rect x="27" y="15" width="346" height="112" rx="6" fill="none" stroke="#7fe0ad" stroke-opacity=".35" stroke-width="1"/>'+
   [[36,24],[364,24],[36,118],[364,118]].map(function(p){return '<circle cx="'+p[0]+'" cy="'+p[1]+'" r="5.5" fill="#0b1a12" stroke="#d9b24a" stroke-width="2"/><circle cx="'+p[0]+'" cy="'+p[1]+'" r="5.5" fill="none" stroke="#fff" stroke-opacity=".3" stroke-width=".8"/>';}).join('')+
   '<g fill="none" stroke="#6b4a12" stroke-width="5.2" stroke-linecap="round" stroke-linejoin="round">'+cu+'</g>'+
   '<g fill="none" stroke="#c8913a" stroke-width="3.8" stroke-linecap="round" stroke-linejoin="round">'+cu+'</g>'+
   '<g fill="none" stroke="#ffe39a" stroke-width="1.2" stroke-linecap="round" stroke-linejoin="round" opacity=".8" transform="translate(-.6 -.9)">'+cu+'</g>'+
   '<g fill="none" stroke="#eaf5ea" stroke-width="1" opacity=".7"><rect x="172" y="48" width="80" height="48" rx="2"/><path d="M92 58H140V82H92Z"/><circle cx="309" cy="70" r="16"/><rect x="334" y="34" width="34" height="62" rx="3"/></g>'+
   tx(94,56,'R1 330Ω')+tx(174,45,'U1')+tx(296,52,'D1')+tx(336,32,'C1')+tx(27,54,'+5V')+tx(56,114,'GND')+
   [[70,52],[160,88],[290,108],[120,112],[268,60],[246,112]].map(function(p){return '<circle cx="'+p[0]+'" cy="'+p[1]+'" r="2.4" fill="#0b1a12" stroke="#d9b24a" stroke-width="1.2"/>';}).join('')+
   bead(T[0]+' H92 L146 70'.replace(' H92 L146 70',''),2,0,3)+bead(T[1],2,0,3)+bead(T[2],3,0,4)+bead(T[3],3.2,0,4)+
   pads.map(function(p){return '<circle cx="'+p[0]+'" cy="'+p[1]+'" r="5.6" fill="#d9b24a" stroke="#7a5a1c" stroke-width="1"/><circle cx="'+p[0]+'" cy="'+p[1]+'" r="3.4" fill="url(#gMetal)"/><circle cx="'+(p[0]-1)+'" cy="'+(p[1]-1)+'" r="1" fill="#fff" opacity=".9"/>';}).join('')+
   shade(119,80,26,3,.55)+
   '<path d="M92 70 H104 M146 70 H134" stroke="url(#gMetal)" stroke-width="2" stroke-linecap="round"/><rect x="104" y="62.5" width="34" height="15" rx="7.5" fill="#dcc99a"/>'+bands+'<rect x="104" y="62.5" width="34" height="15" rx="7.5" fill="url(#gCyl)"/>'+
   [[98,100],[112,100],[98,110]].map(function(p){return '<g><rect x="'+p[0]+'" y="'+p[1]+'" width="11" height="5.5" rx="1" fill="#16191d"/><rect x="'+p[0]+'" y="'+p[1]+'" width="2.6" height="5.5" fill="#cfd5da"/><rect x="'+(p[0]+8.4)+'" y="'+p[1]+'" width="2.6" height="5.5" fill="#cfd5da"/></g>';}).join('')+
   shade(212,98,40,4,.6)+
   '<rect x="172" y="53" width="80" height="39" rx="3" fill="#161b22"/><rect x="172" y="53" width="80" height="39" rx="3" fill="url(#gSheen)" opacity=".5"/><path d="M174 55H250" stroke="#fff" stroke-opacity=".25" stroke-width="1.4"/>'+pins+
   '<circle cx="181" cy="62" r="2.4" fill="#5d6874"/><text x="190" y="70" font-size="6.5" font-family="monospace" fill="#aeb8c2">NE555</text><path d="M190 77H238M190 83H226" stroke="#4b5560" stroke-width="2" stroke-linecap="round"/>'+
   shade(270,90,16,3,.5)+
   '<g><rect x="256" y="76" width="30" height="13" rx="6.5" fill="url(#gSteelV)" stroke="#59646f" stroke-width="1"/><rect x="259" y="78" width="24" height="3" rx="1.5" fill="#fff" opacity=".6"/><text x="271" y="86.5" text-anchor="middle" font-size="5" font-family="monospace" fill="#3a444e">16M</text></g>'+
   '<ellipse class="s-led" cx="309" cy="82" rx="30" ry="20" fill="#ff3b30" opacity=".8" filter="url(#fSoft)"/>'+
   '<rect x="299" y="80" width="2.6" height="7" fill="url(#gMetal)"/><rect x="316.6" y="80" width="2.6" height="7" fill="url(#gMetal)"/>'+
   '<path d="M297 80 V60 a12 12 0 0 1 24 0 V80Z" fill="url(#gRed)"/><path d="M297 80 V60 a12 12 0 0 1 24 0 V80Z" fill="url(#gCyl)" opacity=".45"/><rect x="295" y="78" width="28" height="4" rx="1.5" fill="#b92a22"/><ellipse cx="303" cy="58" rx="3" ry="8" fill="#fff" opacity=".8"/>'+
   shade(351,96,18,3,.55)+
   '<path d="M344 92V102M358 92V102" stroke="url(#gMetal)" stroke-width="2"/><rect x="337" y="42" width="28" height="50" rx="4" fill="#245f93"/><rect x="337" y="42" width="28" height="50" rx="4" fill="url(#gCyl)" transform="rotate(90 351 67)" opacity="0"/><rect x="337" y="42" width="28" height="50" rx="4" fill="url(#gSheen)"/><rect x="337" y="84" width="28" height="8" rx="3" fill="#10161c"/><rect x="337" y="42" width="8" height="42" fill="#d6e4f2" opacity=".85"/><text x="341" y="56" font-size="8" font-weight="700" fill="#245f93" text-anchor="middle">−</text><text x="341" y="72" font-size="8" font-weight="700" fill="#245f93" text-anchor="middle">−</text><ellipse cx="351" cy="42" rx="14" ry="3.6" fill="url(#gMetal)"/><path d="M346 42H356M351 38.6V45.4" stroke="#6f7c89" stroke-width="1"/><rect x="341" y="46" width="3" height="34" rx="1.5" fill="#fff" opacity=".35" transform="translate(12 0)"/>'+
   '<rect x="24" y="12" width="352" height="118" rx="8" fill="url(#gSheen)" opacity=".22"/>',
   '#12171d','#2a323b');
},
cars:function(){
  var spokes=function(){var h='';for(var i=0;i<6;i++){var a=i*Math.PI/3;h+='<path d="M0 0 L'+(Math.cos(a-.12)*11).toFixed(1)+' '+(Math.sin(a-.12)*11).toFixed(1)+' L'+(Math.cos(a+.12)*11).toFixed(1)+' '+(Math.sin(a+.12)*11).toFixed(1)+'Z" fill="#dfe6ec"/>';}return h;};
  var wheel=function(x){return '<g transform="translate('+x+' 112)"><circle r="17" fill="#0e1114"/><circle r="17" fill="none" stroke="#2b3036" stroke-width="2"/><circle r="12.5" fill="url(#gSteelV)"/><circle r="9" fill="#2a2f35"/><g class="s-wheel">'+spokes()+'</g><circle r="3.2" fill="#9aa6b1"/><circle r="12.5" fill="none" stroke="#fff" stroke-opacity=".5"/></g>';};
  return sceneWrap(
   '<circle cx="320" cy="78" r="84" fill="url(#gSun)"/>'+
   '<path d="M0 92 Q40 56 90 82 T180 70 T290 86 T400 66 V120 H0Z" fill="#8a7a9a" opacity=".55"/><path d="M0 104 Q70 80 140 98 T260 92 T400 100 V122 H0Z" fill="#5d5470" opacity=".8"/>'+
   '<g stroke="#fff" stroke-opacity=".35" stroke-width="1.4" stroke-linecap="round" class="s-road" stroke-dasharray="26 40"><path d="M0 98 H400"/><path d="M0 104 H400"/></g>'+
   '<rect y="118" width="400" height="22" fill="#2c3037"/><rect y="118" width="400" height="22" filter="url(#fGrain)" opacity=".9"/><rect y="118" width="400" height="2.4" fill="#fff" opacity=".25"/><line x1="0" y1="131" x2="400" y2="131" stroke="#f2e6b0" stroke-width="3" stroke-dasharray="26 22" class="s-road"/>'+
   shade(206,126,102,6,.7)+
   '<circle class="s-puff" cx="106" cy="112" r="6" fill="#ddd" opacity=".5"/><circle class="s-puff b" cx="106" cy="112" r="6" fill="#ddd" opacity=".5"/>'+
   '<g class="s-bounce"><g>'+
   '<path d="M116 114 L120 98 Q124 86 142 83 L174 80 Q184 66 214 65 L248 67 Q268 74 280 88 L296 94 Q306 98 306 114 Z" fill="url(#gPaint)"/>'+
   '<path d="M116 114 L120 98 Q124 86 142 83 L174 80 Q184 66 214 65 L248 67 Q268 74 280 88 L296 94 Q306 98 306 114 Z" fill="none" stroke="#3a0905" stroke-width="1.4"/>'+
   '<path d="M126 92 Q170 84 214 88 T300 98" fill="none" stroke="#fff" stroke-opacity=".5" stroke-width="2.4" stroke-linecap="round"/><path d="M122 104 H304" stroke="#000" stroke-opacity=".28" stroke-width="2"/>'+
   '<path d="M184 80 Q190 71 214 70 L242 72 Q254 77 262 88 H184Z" fill="url(#gWin)"/><path d="M194 86 Q200 76 214 75 L224 75 L208 86Z" fill="#fff" opacity=".4"/><path d="M231 71 V88" stroke="#1b1f24" stroke-width="2"/>'+
   '<rect x="300" y="96" width="9" height="8" rx="3" fill="#fff8c8"/><rect x="298" y="95" width="13" height="10" rx="4" fill="#fff8c8" filter="url(#fBloom)" opacity=".9"/><path d="M308 98 L376 84 L376 116 L308 104Z" fill="#fff8c8" opacity=".16"/><rect x="116" y="100" width="6" height="6" rx="2" fill="#ff3b30"/>'+
   '</g>'+wheel(152)+wheel(266)+'</g>',
   '#ffb27a','#5d5470');
},
machines:function(){
  var spokes='';for(var i=0;i<6;i++){var a=i*Math.PI/3;spokes+='<line x1="0" y1="0" x2="'+(Math.cos(a)*12).toFixed(1)+'" y2="'+(Math.sin(a)*12).toFixed(1)+'" stroke="#4a545e" stroke-width="2"/>';}
  var plank='<rect x="-112" y="-5" width="224" height="11" rx="2" fill="#b98550"/><rect x="-112" y="-5" width="224" height="11" rx="2" filter="url(#fWood)" opacity=".9"/><rect x="-112" y="-5" width="224" height="3" fill="#fff" opacity=".25"/><rect x="-112" y="3" width="224" height="3" fill="#000" opacity=".25"/>';
  return sceneWrap(
   '<polygon points="30,0 130,0 190,140 0,140" fill="#fff" opacity=".12"/><path d="M0 0H400V4H0Z" fill="#000" opacity=".1"/>'+
   '<rect y="120" width="400" height="20" fill="#3b3a38"/><rect y="120" width="400" height="20" filter="url(#fGrain)"/><rect y="120" width="400" height="2" fill="#fff" opacity=".2"/>'+
   shade(200,121,76,5,.7)+
   '<path d="M200 98 L178 120 H222Z" fill="url(#gSteelV)"/><path d="M200 98 L178 120 H190 L200 106Z" fill="#fff" opacity=".35"/><circle cx="200" cy="100" r="4" fill="#59636e"/>'+
   '<g transform="translate(200 96)"><g class="s-rock">'+plank+
   '<g transform="translate(-94 -26)"><rect width="30" height="26" rx="3" fill="#2f353c"/><rect width="30" height="26" rx="3" fill="url(#gSheen)"/><rect x="3" y="3" width="24" height="4" fill="#fff" opacity=".18"/><text x="15" y="19" text-anchor="middle" font-size="10" font-weight="700" fill="#cfd6dc" font-family="Arial,sans-serif">50</text></g>'+
   '<g transform="translate(64 -20)"><rect width="22" height="20" rx="3" fill="#2f353c"/><rect width="22" height="20" rx="3" fill="url(#gSheen)"/><text x="11" y="15" text-anchor="middle" font-size="9" font-weight="700" fill="#cfd6dc" font-family="Arial,sans-serif">10</text></g></g></g>'+
   '<rect x="332" y="8" width="7" height="30" fill="url(#gSteelV)"/><g transform="translate(336 40)"><circle r="17" fill="url(#gSteelV)"/><circle r="12" fill="#2d343b"/><g class="s-spin">'+spokes+'</g><circle r="3.6" fill="#8b97a3"/><circle r="17" fill="none" stroke="#fff" stroke-opacity=".5"/></g>'+
   '<line x1="320" y1="40" x2="320" y2="82" stroke="#cdb98b" stroke-width="2.6"/><line x1="352" y1="40" x2="352" y2="62" stroke="#cdb98b" stroke-width="2.6"/>'+
   '<g class="s-crate"><rect x="304" y="82" width="32" height="30" rx="2" fill="#b27a42"/><rect x="304" y="82" width="32" height="30" filter="url(#fWood)" opacity=".9"/><path d="M304 82 H336 V112 H304Z M304 92 H336 M304 102 H336" fill="none" stroke="#5b3a1c" stroke-width="1.6"/><path d="M306 84 L334 110 M334 84 L306 110" stroke="#5b3a1c" stroke-width="1.6" opacity=".65"/><rect x="304" y="82" width="32" height="3" fill="#fff" opacity=".3"/></g>',
   '#a79f95','#6f6a63');
},
computing:function(){
  var L1='M92 100 C112 100 122 88 152 88',L2='M178 88 C204 88 218 62 246 62',L3='M270 62 C298 62 312 82 336 82',
  leds='';
  for(var i=0;i<4;i++)leds+='<rect x="'+(250+0)+'" y="'+(40+i*9)+'" width="22" height="4" rx="2" fill="'+(i===2?'#ffb43a':'#3dffa0')+'" opacity=".95"/><rect x="250" y="'+(40+i*9)+'" width="22" height="4" rx="2" fill="'+(i===2?'#ffb43a':'#3dffa0')+'" filter="url(#fBloom)" opacity=".7"/>';
  var pk=function(b){return '<g><rect x="-6" y="-6" width="12" height="12" rx="3" fill="#ffd36a" filter="url(#fBloom)"/><rect x="-5" y="-5" width="10" height="10" rx="2.5" fill="#fff3c0"/><animateMotion dur="2.8s" repeatCount="indefinite" begin="'+b+'s" path="'+L1+' L178 88 '+L2.replace('M178 88','')+' L270 62 '+L3.replace('M270 62','')+'"/></g>';};
  return sceneWrap(
   '<g opacity=".18" stroke="#6fd1ff" stroke-width=".8"><path d="M0 100 H400 M0 112 H400 M0 124 H400"/><path d="M40 90 L10 140 M120 90 L100 140 M200 90 V140 M280 90 L300 140 M360 90 L390 140"/></g>'+
   '<ellipse cx="352" cy="116" rx="44" ry="6" fill="#000" opacity=".5" filter="url(#fContact)"/>'+
   '<g fill="none" stroke="#3dc6ff" stroke-width="2.6" stroke-linecap="round" opacity=".85"><path d="'+L1+'"/><path d="'+L2+'"/><path d="'+L3+'"/></g><g fill="none" stroke="#9fe8ff" stroke-width="1" stroke-linecap="round"><path d="'+L1+'"/><path d="'+L2+'"/><path d="'+L3+'"/></g>'+
   '<g fill="none" stroke="#3dc6ff" stroke-width="6" opacity=".25" filter="url(#fBloom)"><path d="'+L1+'"/><path d="'+L2+'"/><path d="'+L3+'"/></g>'+
   shade(60,118,38,4,.6)+
   '<g><rect x="34" y="78" width="56" height="34" rx="3" fill="#10151b"/><rect x="38" y="82" width="48" height="26" fill="#5fc2ff"/><rect x="38" y="82" width="48" height="26" fill="url(#gSheen)" opacity=".7"/><path d="M42 90 h24 M42 96 h34 M42 102 h18" stroke="#fff" stroke-opacity=".7" stroke-width="2"/><path d="M26 114 H98 L92 119 H32Z" fill="url(#gSteelV)"/></g>'+
   shade(165,102,24,3,.6)+
   '<g><rect x="146" y="88" width="38" height="14" rx="5" fill="url(#gSlab)"/><rect x="146" y="88" width="38" height="14" rx="5" fill="url(#gSheen)" opacity=".5"/><rect x="152" y="95" width="3" height="3" rx="1.5" fill="#3dffa0"/><rect x="158" y="95" width="3" height="3" rx="1.5" fill="#3dffa0"/><rect x="150" y="68" width="3" height="21" fill="#1a2028"/><rect x="177" y="68" width="3" height="21" fill="#1a2028"/></g>'+
   shade(260,86,22,3,.6)+
   '<g><rect x="242" y="32" width="38" height="52" rx="4" fill="url(#gSlab)"/><rect x="242" y="32" width="38" height="52" rx="4" fill="none" stroke="#6fd1ff" stroke-opacity=".5"/>'+leds.replace(/x="250"/g,'x="250"')+'</g>'+
   '<g><circle cx="352" cy="82" r="31" fill="url(#gGlobe)"/><g fill="#2f9a62" opacity=".75"><path d="M334 70 q8 -8 18 -2 q4 8 -4 12 q-8 2 -14 -10Z"/><path d="M356 86 q10 -2 14 6 q-4 10 -12 8 q-4 -6 -2 -14Z"/><path d="M340 92 q4 -2 6 4 q-2 6 -6 4Z"/></g><g fill="none" stroke="#fff" stroke-opacity=".35" stroke-width="1"><ellipse cx="352" cy="82" rx="12" ry="31"/><path d="M321 82 H383 M326 66 H378 M326 98 H378"/></g><ellipse cx="342" cy="68" rx="9" ry="13" fill="#fff" opacity=".28" transform="rotate(-25 342 68)"/><circle cx="352" cy="82" r="31" fill="none" stroke="#7fe0ff" stroke-width="1.5" opacity=".7"/><circle cx="352" cy="82" r="34" fill="none" stroke="#3dc6ff" stroke-width="3" opacity=".25" filter="url(#fBloom)"/></g>'+
   '<g fill="none" stroke="#7fe0ff" stroke-width="3" stroke-linecap="round"><path class="s-wf" d="M157 62 a14 14 0 0 1 16 0"/><path class="s-wf b" d="M151 54 a24 24 0 0 1 28 0"/><path class="s-wf c" d="M145 46 a34 34 0 0 1 40 0"/></g>'+
   pk(0)+pk(-1.4),
   '#071426','#12304f');
},
light:function(){
  var cols=['#ff3b30','#ff9f1a','#ffe14a','#3dd16a','#3aa0ff','#4a5bd6','#9a4ad6'],fan='',i;
  for(i=0;i<7;i++)fan+='<path d="M192 76 L404 '+(30+i*13)+'" stroke="'+cols[i]+'" stroke-width="6" stroke-linecap="round" opacity=".9"/>';
  return sceneWrap(
   '<ellipse cx="200" cy="124" rx="120" ry="7" fill="#000" opacity=".5" filter="url(#fContact)"/>'+
   '<g filter="url(#fBlur2)" opacity=".8">'+fan+'</g><g opacity=".95">'+fan+'</g>'+
   '<path d="M0 79 L168 70" stroke="#fff" stroke-width="9" opacity=".35" filter="url(#fBlur4)"/><path d="M0 79 L168 70" stroke="#fff" stroke-width="4" stroke-linecap="round"/>'+
   '<path d="M168 22 L124 108 H212Z" fill="#9fd4f0" fill-opacity=".28" stroke="#e8f6ff" stroke-width="2.4" stroke-linejoin="round"/><path d="M168 22 L124 108 H212Z" fill="url(#gSheen)" opacity=".7"/><path d="M168 32 L136 100" stroke="#fff" stroke-opacity=".6" stroke-width="2"/>'+
   '<circle cx="190" cy="74" r="14" fill="#fff" opacity=".4" filter="url(#fBloom)"/>'+
   '<path d="M20 20 l3 -8 l3 8 l8 3 l-8 3 l-3 8 l-3 -8 l-8 -3Z" fill="#fff" opacity=".7"/><path d="M360 110 l2 -5 l2 5 l5 2 l-5 2 l-2 5 l-2 -5 l-5 -2Z" fill="#fff" opacity=".6"/>',
   '#0b1226','#1d2f52');
},
matter:function(){
  var bub=function(b){return '<circle r="2.6" fill="#fff" opacity=".85"><animateMotion dur="2.4s" repeatCount="indefinite" begin="'+b+'s" path="M110 106 V64"/></circle>';},
  tube=function(x,c,h){return '<g><rect x="'+x+'" y="56" width="15" height="56" rx="7.5" fill="url(#gGlass)" stroke="#e8f3fa" stroke-opacity=".7"/><path d="M'+(x+1.4)+' '+(112-h)+' H'+(x+13.6)+' V104 a6.1 6.1 0 0 1 -12.2 0Z" fill="'+c+'" opacity=".92"/><rect x="'+(x+3)+'" y="60" width="2.6" height="44" rx="1.3" fill="#fff" opacity=".6"/></g>';};
  return sceneWrap(
   '<rect width="400" height="140" fill="#d9ecef"/><rect y="112" width="400" height="28" fill="#8a6a45"/><rect y="112" width="400" height="28" filter="url(#fWood)" opacity=".8"/><rect y="112" width="400" height="2.5" fill="#fff" opacity=".35"/>'+
   shade(110,114,44,5,.5)+shade(236,114,52,5,.5)+shade(330,114,34,5,.5)+
   '<path d="M100 40 H120 V70 L148 112 H72 L100 70Z" fill="url(#gGlass)" stroke="#e8f3fa" stroke-opacity=".8" stroke-width="1.6"/><path d="M85 92 H135 L148 112 H72Z" fill="#3fbf3a" opacity=".85"/><ellipse cx="110" cy="92" rx="25" ry="3" fill="#a5e8a0"/>'+bub(0)+bub(-.8)+bub(-1.6)+'<rect x="98" y="33" width="24" height="9" rx="3" fill="#c44a3a"/><path d="M104 46 V68" stroke="#fff" stroke-opacity=".7" stroke-width="2.4" stroke-linecap="round"/>'+
   '<rect x="188" y="94" width="78" height="9" rx="3" fill="#6e4421"/>'+tube(194,'#ff3b30',38)+tube(220,'#ffd91f',30)+tube(246,'#3a5fd0',44)+
   '<rect x="308" y="62" width="44" height="50" rx="4" fill="url(#gGlass)" stroke="#e8f3fa" stroke-opacity=".8" stroke-width="1.6"/><rect x="310" y="84" width="40" height="26" fill="#4f9fd0" opacity=".85"/><ellipse cx="330" cy="84" rx="20" ry="2.6" fill="#bfe6ff"/>'+
   '<rect x="318" y="76" width="13" height="13" rx="2" fill="#fff" opacity=".85" transform="rotate(-12 324 82)"/><rect x="333" y="80" width="11" height="11" rx="2" fill="#fff" opacity=".8" transform="rotate(10 338 85)"/>'+
   '<circle class="s-sm" cx="326" cy="56" r="6" fill="#fff" opacity=".7" filter="url(#fBlur2)"/><circle class="s-sm b" cx="336" cy="56" r="6" fill="#fff" opacity=".7" filter="url(#fBlur2)"/>'+
   '<rect x="372" y="40" width="7" height="68" rx="3.5" fill="url(#gGlass)" stroke="#e8f3fa"/><rect x="374.5" y="64" width="2" height="44" fill="#d4312d"/><circle cx="375.5" cy="108" r="5" fill="#d4312d"/>',
   '#d9ecef','#b6d3d8');
},
earth:function(){
  var rowsH='',r,k,plant=function(x,y,sc,ear){return '<g transform="translate('+x+' '+y+') scale('+sc+')"><ellipse cx="0" cy="1" rx="7" ry="2" fill="#000" opacity=".25"/><path d="M0 0 V-16" stroke="#3f7a2c" stroke-width="2.4" stroke-linecap="round"/><ellipse cx="-5" cy="-8" rx="6" ry="2.4" fill="#5fae4a" transform="rotate(-30 -5 -8)"/><ellipse cx="5" cy="-11" rx="6" ry="2.4" fill="#7ac35a" transform="rotate(30 5 -11)"/>'+(ear?'<ellipse cx="0" cy="-20" rx="2.6" ry="6" fill="#e5c35a"/>':'')+'</g>';};
  for(r=0;r<3;r++)for(k=0;k<10;k++)rowsH+=plant(18+k*40+(r%2)*20,102+r*14,.8+r*.45,r===2);
  return sceneWrap(
   '<circle cx="342" cy="34" r="70" fill="url(#gSun)"/><circle cx="342" cy="34" r="13" fill="#fffbe6"/>'+
   '<path d="M0 82 Q80 66 160 80 T320 76 T400 82 V100 H0Z" fill="#9dc57a" opacity=".8"/>'+
   '<rect y="92" width="400" height="48" fill="#7a5a30"/><rect y="92" width="400" height="48" filter="url(#fGrain)"/>'+
   '<path d="M0 100 H400 M0 114 H400 M0 130 H400" stroke="#5a4020" stroke-width="3" opacity=".55"/>'+rowsH+
   '<g transform="translate(70 28)"><g fill="#fff" opacity=".92" filter="url(#fBlur2)"><ellipse cx="0" cy="0" rx="28" ry="9"/><ellipse cx="14" cy="-6" rx="17" ry="10"/><ellipse cx="-13" cy="-4" rx="15" ry="8"/></g></g>'+
   '<g fill="#6bb2dc" stroke="#2a7fbd" stroke-width=".8"><ellipse class="s-dr" cx="58" cy="52" rx="2.6" ry="3.8"/><ellipse class="s-dr" style="animation-delay:.5s" cx="72" cy="52" rx="2.6" ry="3.8"/><ellipse class="s-dr" style="animation-delay:1s" cx="86" cy="52" rx="2.6" ry="3.8"/></g>',
   '#8fd0f0','#e6f4d0');
},
money:function(){
  var coin=function(x,y){return '<ellipse cx="'+x+'" cy="'+(y+4)+'" rx="22" ry="6" fill="#7a5a14"/><rect x="'+(x-22)+'" y="'+(y-1)+'" width="44" height="5" fill="url(#gBrass)"/><ellipse cx="'+x+'" cy="'+(y-1)+'" rx="22" ry="6" fill="url(#gBand)" stroke="#8a6414" stroke-width="1"/><ellipse cx="'+x+'" cy="'+(y-1)+'" rx="14" ry="3.4" fill="none" stroke="#fff" stroke-opacity=".5"/>';},
  stack=function(x,n){var h='',i;for(i=0;i<n;i++)h+=coin(x,122-i*6);return shade(x,126,28,4,.6)+h;};
  return sceneWrap(
   '<rect y="124" width="400" height="16" fill="#8a6a45"/><rect y="124" width="400" height="16" filter="url(#fWood)" opacity=".7"/>'+
   stack(70,3)+stack(150,5)+stack(230,8)+stack(310,13)+
   '<path d="M50 84 Q200 80 330 20" fill="none" stroke="#2f7a3a" stroke-width="5" stroke-linecap="round" stroke-dasharray="1 9" opacity=".8"/><path d="M50 84 Q200 80 330 20" fill="none" stroke="#3fae58" stroke-width="3.4" stroke-linecap="round"/><path d="M322 18 L342 14 L334 32Z" fill="#3fae58"/>'+
   '<g transform="translate(366 36)"><circle r="16" fill="#d4512d" stroke="#fff" stroke-width="2"/><text y="6" text-anchor="middle" font-size="18" font-weight="700" fill="#fff" font-family="Arial,sans-serif">%</text></g>'+
   '<circle cx="46" cy="30" r="52" fill="url(#gSun)" opacity=".7"/>',
   '#f7e6bb','#e4bf74');
},
home:function(){
  var cloud='<g fill="#fff" opacity=".9" filter="url(#fBlur2)"><ellipse cx="0" cy="0" rx="26" ry="8"/><ellipse cx="14" cy="-6" rx="16" ry="9"/><ellipse cx="-12" cy="-4" rx="14" ry="7"/></g>',
  drift=function(a,d){return '<animateTransform attributeName="transform" type="translate" values="0 0;'+a+' 0;0 0" dur="'+d+'s" repeatCount="indefinite"/>';},
  rays='',i,tiles='',pw='M365 47 Q340 54 313 66';
  for(i=0;i<12;i++){rays+='<path d="M0 0 L'+(Math.cos(i*Math.PI/6)*90).toFixed(1)+' '+(Math.sin(i*Math.PI/6)*90).toFixed(1)+'" />';}
  for(i=1;i<5;i++){var y=22+i*10,hw=(y-22)/50*83;tiles+='<path d="M'+(209-hw).toFixed(1)+' '+y+' H'+(209+hw).toFixed(1)+'" stroke="#3a1409" stroke-opacity=".35" stroke-width="1"/>';}
  return sceneWrap(
   '<circle cx="48" cy="30" r="70" fill="url(#gSun)"/><g transform="translate(48 30)" stroke="#fff6c8" stroke-width="3" opacity=".35" stroke-linecap="round"><g>'+rays+'<animateTransform attributeName="transform" type="rotate" from="0" to="360" dur="60s" repeatCount="indefinite"/></g></g><circle cx="48" cy="30" r="12" fill="#fffbe6"/>'+
   '<g transform="translate(140 30)"><g>'+cloud+drift(40,30)+'</g></g><g transform="translate(330 22) scale(.8)"><g>'+cloud+drift(-30,26)+'</g></g>'+
   '<path d="M0 98 Q60 74 120 94 T250 90 T400 96 V130 H0Z" fill="#8fb0cf" opacity=".7"/>'+
   '<path d="M0 112 Q80 100 160 110 T320 108 T400 112 V140 H0Z" fill="#6c9d57"/><path d="M0 120 Q100 112 200 120 T400 118 V140 H0Z" fill="#4a7a3a"/><rect y="120" width="400" height="20" fill="#3f6b31"/><rect y="120" width="400" height="20" filter="url(#fGrain)"/>'+
   '<path d="M196 121 Q205 128 180 140 H236 Q214 128 216 121Z" fill="#cdbf9b" opacity=".9"/>'+
   '<path d="M150 120 L134 140 H170 L170 120Z" fill="#ffd36a" opacity=".12"/>'+
   '<g transform="translate(70 76)"><ellipse cx="0" cy="44" rx="24" ry="4" fill="#000" opacity=".3" filter="url(#fContact)"/><rect x="-3.5" y="16" width="7" height="30" fill="#5a3b20"/><rect x="-3.5" y="16" width="2.5" height="30" fill="#fff" opacity=".18"/><ellipse cx="0" cy="8" rx="25" ry="28" fill="#2b5f2f"/><ellipse cx="-7" cy="0" rx="14" ry="16" fill="#47904a" opacity=".85"/><ellipse cx="9" cy="14" rx="10" ry="10" fill="#3a7a3a" opacity=".8"/><ellipse cx="-9" cy="-6" rx="5" ry="7" fill="#9ad47e" opacity=".5"/></g>'+
   shade(210,121,96,6,.55)+
   '<rect x="238" y="22" width="14" height="36" fill="url(#pBrick)"/><rect x="236" y="20" width="18" height="5" fill="#8a4a2e"/><circle class="s-sm" cx="245" cy="18" r="6" fill="#fff" opacity=".7" filter="url(#fBlur2)"/><circle class="s-sm b" cx="245" cy="18" r="6" fill="#fff" opacity=".7" filter="url(#fBlur2)"/>'+
   '<rect x="142" y="68" width="134" height="52" fill="url(#pBrick)"/><rect x="142" y="68" width="134" height="52" fill="url(#gSheen)" opacity=".45"/><rect x="142" y="114" width="134" height="6" fill="#6c5a48"/>'+
   '<path d="M124 73 L209 20 L294 73Z" fill="#5a1f10"/><path d="M126 72 L209 22 L292 72Z" fill="url(#pTile)"/>'+tiles+'<path d="M126 72 L209 22 L292 72Z" fill="url(#gSheen)" opacity=".6"/><path d="M124 73 H294" stroke="#2c0c05" stroke-width="3.4"/>'+
   '<g><path d="M186 40 H232 L238 62 H180Z" fill="#14345e" stroke="#e8eef4" stroke-width="1.6"/><path d="M186 40 H232 L238 62 H180Z" fill="url(#gSheen)" opacity=".7"/><path d="M194 40 L190 62 M202 40 L200 62 M210 40 V62 M218 40 L220 62 M225 40 L229 62 M183 51 H235" stroke="#9fc4ec" stroke-opacity=".6" stroke-width=".8"/><path d="M-30 0 L-14 0 L-24 24 L-40 24Z" fill="#fff" opacity=".45" transform="translate(212 40)"><animateTransform attributeName="transform" type="translate" values="150 40;260 40;150 40" dur="6s" repeatCount="indefinite"/></path></g>'+
   '<rect x="192" y="88" width="24" height="32" rx="2" fill="#6e4421"/><rect x="192" y="88" width="24" height="32" filter="url(#fWood)" opacity=".7"/><path d="M196 96 a8 8 0 0 1 16 0V104H196Z" fill="#cfe9f7" opacity=".7"/><circle cx="212" cy="108" r="1.8" fill="#ffd25a"/>'+
   '<circle cx="224" cy="96" r="12" fill="url(#gGlow)" class="s-win"/><rect x="221.5" y="93" width="5" height="7" rx="2" fill="#fff3c0"/>'+
   '<g class="s-win"><rect x="152" y="80" width="28" height="23" fill="#ffd36a"/><rect x="152" y="80" width="28" height="23" fill="#ffb43a" filter="url(#fBlur2)" opacity=".7"/></g><g class="s-win b"><rect x="236" y="80" width="28" height="23" fill="#ffd36a"/><rect x="236" y="80" width="28" height="23" fill="#ffb43a" filter="url(#fBlur2)" opacity=".7"/></g>'+
   '<path d="M152 80 H160 L156 103 H152Z M180 80 H172 L176 103 H180Z M236 80 H244 L240 103 H236Z M264 80 H256 L260 103 H264Z" fill="#d4512d" opacity=".75"/>'+
   '<g fill="none" stroke="#f4efe2" stroke-width="2.4"><rect x="152" y="80" width="28" height="23"/><rect x="236" y="80" width="28" height="23"/><path d="M166 80 V103 M152 91.5 H180 M250 80 V103 M236 91.5 H264"/></g>'+
   '<rect x="149" y="104" width="34" height="7" rx="1.5" fill="#6e4421"/><g fill="#e8527a"><circle cx="154" cy="104" r="2.4"/><circle cx="162" cy="103" r="2.4"/><circle cx="171" cy="104" r="2.4"/><circle cx="179" cy="103" r="2.4"/></g><g fill="#f2c94c"><circle cx="158" cy="102" r="2"/><circle cx="175" cy="102" r="2"/></g><rect x="233" y="104" width="34" height="7" rx="1.5" fill="#6e4421"/><g fill="#ff9a4a"><circle cx="238" cy="104" r="2.4"/><circle cx="247" cy="103" r="2.4"/><circle cx="256" cy="104" r="2.4"/><circle cx="264" cy="103" r="2.4"/></g>'+
   '<path d="M153 81 L168 81 L153 98Z" fill="#fff" opacity=".3"/><path d="M237 81 L252 81 L237 98Z" fill="#fff" opacity=".3"/>'+
   '<g transform="translate(110 112)"><ellipse cx="0" cy="6" rx="14" ry="4" fill="#000" opacity=".3" filter="url(#fContact)"/><ellipse cx="0" cy="0" rx="14" ry="10" fill="#3c7a3a"/><ellipse cx="-4" cy="-3" rx="7" ry="5" fill="#63a85a" opacity=".8"/></g>'+
   '<rect x="296" y="84" width="34" height="36" rx="3" fill="#cfd6dc" stroke="#7b858e" stroke-width="1"/><rect x="296" y="84" width="34" height="36" fill="url(#gSheen)"/><circle cx="313" cy="98" r="10" fill="#f8f8f4" stroke="#7b858e" stroke-width="1.4"/><g transform="translate(313 98)"><g class="s-spin"><line x1="0" y1="0" x2="0" y2="-8" stroke="#c93a22" stroke-width="2" stroke-linecap="round"/></g></g><circle cx="313" cy="98" r="10" fill="url(#gSheen)" opacity=".5"/><rect x="302" y="110" width="22" height="7" rx="1.5" fill="#10241a"/><text x="313" y="115.8" text-anchor="middle" font-size="5.5" font-family="monospace" fill="#5dff9a">04128</text><path d="M313 84 V66" stroke="#14171c" stroke-width="2.2" fill="none"/>'+
   '<rect x="361" y="34" width="7" height="86" fill="#5a3b20"/><rect x="361" y="34" width="2.4" height="86" fill="#fff" opacity=".2"/><path d="M348 42 H380" stroke="#5a3b20" stroke-width="4.4"/><rect x="351" y="58" width="12" height="18" rx="3" fill="url(#gSteelV)" stroke="#59646f" stroke-width="1"/><circle cx="350" cy="40" r="2.4" fill="#cfe6f4"/><circle cx="378" cy="40" r="2.4" fill="#cfe6f4"/><path d="'+pw+'" stroke="#14171c" stroke-width="1.6" fill="none"/>'+bead(pw,2.2,0,4)+
   '<g stroke="#2b2230" stroke-width="1.6" fill="none" stroke-linecap="round"><path d="M120 18 l4 -3 l4 3"><animateTransform attributeName="transform" type="translate" values="0 0;260 14;0 0" dur="24s" repeatCount="indefinite"/></path><path d="M134 24 l3 -2 l3 2"><animateTransform attributeName="transform" type="translate" values="0 0;250 10;0 0" dur="22s" repeatCount="indefinite"/></path></g>',
   '#7fb8e8','#d8ecf8');
}

};
function courseScene(id){return SCENES[id]?SCENES[id]():'';}

/* ---------- mini toys ---------- */
function toyGear(r,cls,pc,d){
  var h='',i;
  for(i=0;i<5;i++){var a=i*2*Math.PI/5-Math.PI/2;h+='<circle cx="'+(Math.cos(a)*r*.58).toFixed(1)+'" cy="'+(Math.sin(a)*r*.58).toFixed(1)+'" r="'+(r*.15).toFixed(1)+'" fill="#000" fill-opacity=".38" stroke="#fff" stroke-opacity=".4" stroke-width="1"/>';}
  return '<g class="'+cls+'"><path class="'+pc+'" d="'+d+'"/><circle r="'+(r-9)+'" fill="none" stroke="#000" stroke-opacity=".25" stroke-width="2"/><circle r="'+(r-10.5)+'" fill="none" stroke="#fff" stroke-opacity=".4" stroke-width="1.2"/>'+h+'<circle r="'+(r*.22).toFixed(1)+'" fill="url(#gMetal)" stroke="#59646f" stroke-width="2"/><path d="M-3 0H3M0 -3V3" stroke="#59646f" stroke-width="1.8" stroke-linecap="round"/></g>';
}
function toysHTML(){
  var gA=gearPath(24,12),gB=gearPath(36,18),lamps='',btns='',rays='',i;
  [8,4,2,1].forEach(function(v,k){
    var x=30+k*47;
    lamps+='<g class="lamp" id="bl'+k+'"><circle class="halo" cx="'+x+'" cy="38" r="34"/><circle class="gl" cx="'+x+'" cy="38" r="16"/><path class="fl" d="M'+(x-5)+' 47 V41 q2.5 -7 5 0 q2.5 -7 5 0 V47"/><ellipse cx="'+(x-6)+'" cy="31" rx="3.4" ry="6" transform="rotate(25 '+(x-6)+' 31)" fill="#fff" opacity=".7"/><rect x="'+(x-9)+'" y="52" width="18" height="10" rx="3" fill="url(#gMetal)" stroke="#59646f" stroke-width="1.5"/><path d="M'+(x-9)+' 56.5H'+(x+9)+'M'+(x-9)+' 59H'+(x+9)+'" stroke="#6f7c89" stroke-width="1"/></g>';
    btns+='<button type="button" class="bbit" data-k="'+k+'" data-v="'+v+'" aria-pressed="false">'+v+'</button>';
  });
  for(i=0;i<9;i++){var a=(-170+i*20)*Math.PI/180,r2=40+(i%2?8:14);rays+='<line x1="'+(100+Math.cos(a)*40).toFixed(1)+'" y1="'+(50+Math.sin(a)*40).toFixed(1)+'" x2="'+(100+Math.cos(a)*r2).toFixed(1)+'" y2="'+(50+Math.sin(a)*r2).toFixed(1)+'"/>';}
  return '<div class="toys">'+
   '<div class="card toy rv"><h3>Power up</h3><svg viewBox="0 0 200 140" role="img" aria-label="A bulb that gets brighter with more cells"><circle id="tg" cx="100" cy="52" r="62" fill="url(#gGlow)" opacity=".5"/><g id="tz" stroke="#f0a21a" stroke-width="3" stroke-linecap="round" opacity=".5">'+rays+'</g><g id="tc"></g>'+
   '<rect x="84" y="84" width="32" height="22" rx="5" fill="url(#gMetal)" stroke="#59646f" stroke-width="2"/><path d="M85 91H115M85 97H115M85 103H115" stroke="#6f7c89" stroke-width="1.5"/><path d="M92 106H108L104 112H96Z" fill="#3b4048"/>'+
   '<g id="tb"><path class="bulb" d="M100 20C80 20 68 35 68 51C68 63 75 71 83 79L84 84H116L117 79C125 71 132 63 132 51C132 35 120 20 100 20Z"/><path d="M93 84V60M107 84V60" stroke="#6a5a40" stroke-width="2"/><path d="M93 60q3.5 -12 7 0q3.5 -12 7 0" fill="none" stroke="#fff" stroke-width="5" opacity=".8" filter="url(#fBloom)"/><path d="M93 60q3.5 -12 7 0q3.5 -12 7 0" fill="none" stroke="#ff8a00" stroke-width="2" stroke-linecap="round"/><ellipse cx="84" cy="37" rx="5" ry="11" transform="rotate(-25 84 37)" fill="#fff" opacity=".8"/><circle cx="121" cy="62" r="3" fill="#fff" opacity=".55"/></g></svg>'+
   '<label class="tl" for="tr">Cells in series</label><input id="tr" type="range" min="1" max="4" step="1" value="2"><p class="out"><b id="tv">3.0 V</b> <span id="tt">Warm glow</span></p></div>'+
   '<div class="card toy rv"><h3>Gear up</h3><svg viewBox="0 0 200 136" role="img" aria-label="Two meshed gears"><ellipse cx="100" cy="114" rx="86" ry="7" fill="#000" opacity=".28" filter="url(#fContact)"/>'+
   '<g transform="translate(64 68)" filter="url(#fShadow)">'+toyGear(24,'tA','gearA',gA)+'<circle r="30" fill="url(#gSheen)" pointer-events="none"/></g>'+
   '<g transform="translate(124 68)" filter="url(#fShadow)">'+toyGear(36,'tB','gearB',gB)+'<circle r="42" fill="url(#gSheen)" pointer-events="none"/></g>'+
   '<text x="64" y="131" text-anchor="middle" font-size="9" font-weight="700" style="fill:var(--muted)">12 teeth</text><text x="124" y="131" text-anchor="middle" font-size="9" font-weight="700" style="fill:var(--muted)">18 teeth</text></svg>'+
   '<label class="tl" for="gs">Driver speed</label><input id="gs" type="range" min="1" max="10" step="1" value="4"><p class="out"><b id="gv">40 rpm → 27 rpm</b> <span>Big gear: slower, stronger</span></p></div>'+
   '<div class="card toy rv"><h3>Count in binary</h3><svg viewBox="0 0 200 84" role="img" aria-label="Four binary lamps"><rect x="6" y="60" width="188" height="16" rx="7" fill="url(#gSlab)" stroke="#10171f" stroke-width="2"/><rect x="10" y="62" width="180" height="3" rx="1.5" fill="#fff" opacity=".25"/>'+lamps+'</svg><div class="bbits">'+btns+'</div><p class="out"><b id="bv">0</b> <span id="bt">Tap the numbers</span></p></div>'+
  '</div>';
}
function wireToys(){
  var tr=$('#tr');if(!tr)return;
  function cells(n){
    var cw=30,gap=4,tot=n*cw+(n-1)*gap,x0=100-tot/2,x1=x0+tot,i,h='',dur=(3.8-n*.6).toFixed(1),
    L='M'+x0.toFixed(1)+' 126 H18 V95 H84',R='M'+x1.toFixed(1)+' 126 H182 V95 H116';
    [L,R].forEach(function(d){h+='<path d="'+d+'" fill="none" stroke="#2a1a0a" stroke-width="7" stroke-linecap="round" stroke-linejoin="round"/><path d="'+d+'" fill="none" stroke="#c97d33" stroke-width="4.4" stroke-linecap="round" stroke-linejoin="round"/><path d="'+d+'" transform="translate(-.8 -.8)" fill="none" stroke="#ffd9a3" stroke-opacity=".7" stroke-width="1.2" stroke-linecap="round"/>';});
    for(i=0;i<n;i++){var x=x0+i*(cw+gap);h+='<g><rect x="'+x+'" y="118" width="'+cw+'" height="16" rx="5" fill="url(#gBatt)" stroke="#16202b" stroke-width="2"/><rect x="'+(x+11)+'" y="118" width="8" height="16" fill="url(#gBand)"/><rect x="'+(x+3)+'" y="120" width="'+(cw-6)+'" height="3" rx="1.5" fill="#fff" opacity=".35"/></g>';}
    h+=bead(R,dur,0,4)+bead('M84 95 H18 V126 H'+x0.toFixed(1),dur,0,4);
    $('#tc').innerHTML=h;
  }
  function power(){
    var n=+tr.value,msgs=['Dim','Warm glow','Bright','Very bright'];
    $('#tg').setAttribute('opacity',String(.15+n*.22));$('#tz').setAttribute('opacity',String(.1+n*.25));$('#tb').setAttribute('style','filter:brightness('+(.8+n*.18)+')');
    $('#tv').textContent=(n*1.5).toFixed(1)+' V';$('#tt').textContent=msgs[n-1];cells(n);
  }
  tr.addEventListener('input',power);power();
  var gs=$('#gs');
  function gear(){
    var s=+gs.value,rpm=s*10,out=Math.round(rpm*12/18),a=document.querySelectorAll('.tA')[0],b=document.querySelectorAll('.tB')[0],d=(12/s).toFixed(2)+'s';
    if(a)a.style.animationDuration=d;if(b)b.style.animationDuration=d;
    $('#gv').textContent=rpm+' rpm → '+out+' rpm';
  }
  gs.addEventListener('input',gear);gear();
  var bits=[0,0,0,0];
  Array.prototype.forEach.call(document.querySelectorAll('.bbit'),function(b){
    b.addEventListener('click',function(){
      var k=+b.getAttribute('data-k');bits[k]=bits[k]?0:1;b.setAttribute('aria-pressed',String(!!bits[k]));
      var v=bits[0]*8+bits[1]*4+bits[2]*2+bits[3];
      bits.forEach(function(x,j){var l=$('#bl'+j);if(l)l.setAttribute('class','lamp'+(x?' on':''));});
      $('#bv').textContent=v;$('#bt').textContent=v===0?'Tap the numbers':(v===15?'Every bit on: the biggest 4-bit number':bits.join('')+' in binary');
    });
  });
}

/* ---------- trivia teaser on the landing page ---------- */
var tvDay=(function(){var d=new Date();return Math.floor((d-new Date(d.getFullYear(),0,0))/864e5);})();
var tvIdx=tvDay%TRIVIA.length;
function teaserHTML(){
  var t=TRIVIA[tvIdx];
  return '<p class="eb">'+ti('trophy',16)+' Daily trivia · '+t.c+'</p><h3>'+t.q+'</h3><div class="topts">'+t.o.map(function(o,j){return '<button type="button" class="topt" data-j="'+j+'">'+o+'</button>';}).join('')+'</div><div class="fb" id="tfb" hidden></div>';
}
function wireTeaser(){
  var box=$('#tzb');if(!box)return;
  box.addEventListener('click',function(e){
    var b=e.target.closest?e.target.closest('.topt'):null;if(!b||b.disabled)return;
    var t=TRIVIA[tvIdx],j=+b.getAttribute('data-j'),ok=j===t.a;
    Array.prototype.forEach.call(box.querySelectorAll('.topt'),function(x){x.disabled=true;var k=+x.getAttribute('data-j');if(k===t.a)x.classList.add('right');else if(x===b)x.classList.add('wrong');});
    var L=t.l?lessonById(t.l):null,fb=$('#tfb');
    fb.className='fb '+(ok?'good':'bad');fb.hidden=false;
    fb.innerHTML='<b>'+(ok?'Correct!':'Not quite.')+'</b> '+t.f+(L?' <a class="lnk" href="#'+L.id+'">See it in 3D: '+L.title+'</a>':'');
    if(ok){trvStats.correct++;saveTrv();updateXp();}
  });
  $('#bTz').addEventListener('click',function(){tvIdx=(tvIdx+1)%TRIVIA.length;box.innerHTML=teaserHTML();});
}

/* ---------- landing page ---------- */
function showHome(){
  stopTrivia();disposeScene();cur=null;stageEl=null;document.title='Tinker Bench';renderChap('home');
  var n=0,qn=LESSONS.reduce(function(a,l){return a+l.quiz.length;},0);
  var facts=shuffle(TRIVIA).slice(0,14).map(function(t){return t.f.split('. ')[0].replace(/\.$/,'');});
  var tk=facts.map(function(f){return '<span><b>Did you know</b>'+f+'</span>';}).join('');
  var stats=[[LESSONS.length,'3D lessons','--c1'],[TRACKS.length,'learning tracks','--c2'],[qn,'quiz questions','--c3'],[TRIVIA.length,'trivia questions','--c4'],[TIPS.length,'everyday tips','--c5']];
  view.innerHTML=sharedDefs()+'<div class="home">'+
  '<section class="hero2"><div class="hcopy"><p class="eb">Learn how things work</p><h1>Take it apart. <em>Switch it on.</em></h1><p class="d">Tiny working 3D models of the things around you. Poke them, break them, then test yourself.</p>'+
   '<div class="cta"><button type="button" class="btn" id="bPick">Pick your path</button><a class="btn alt" href="#trivia">'+ti('trophy',18)+' Play trivia</a></div></div><div class="hart">'+heroArt()+'</div></section>'+
  '<section class="stats rv">'+stats.map(function(s,i){return '<div class="stat" style="'+'--c:var('+s[2]+')"><b data-n="'+s[0]+'">'+s[0]+'</b><span>'+s[1]+'</span></div>';}).join('')+'</section>'+
  '<div class="ticker rv" aria-label="Did you know facts"><div class="tk" style="animation-duration:'+(facts.length*7)+'s">'+tk+tk+'</div></div>'+
  '<section id="paths" class="rv"><h2 class="sec">Who is this for?</h2><div class="tracks">'+TRACKS.map(function(t){
    var d=trackDone(t),pc=Math.round(d/t.lessons.length*100);
    return '<a class="card trk" href="#track-'+t.id+'"><span class="emb">'+ti(TRACK_ART[t.id],30)+'</span><span class="who">'+t.who+'</span><b>'+t.name+'</b><p>'+t.blurb+'</p><span class="pbar"><i style="width:'+pc+'%"></i></span><small>'+d+' of '+t.lessons.length+' done</small></a>';}).join('')+'</div></section>'+
  '<section class="how rv"><h2 class="sec">How it works</h2><div class="steps3">'+
   [['cap','1','Pick a path','Choose School, College, Engineer, IT or Everyday.'],['hand','2','Play with the model','Drag to orbit. Flip switches. Push it past its limit.'],['trophy','3','Test yourself','Quizzes, trivia and XP as you go.']].map(function(s){return '<div class="card st3"><span class="sn">'+s[1]+'</span><span class="sic">'+ti(s[0],34)+'</span><b>'+s[2]+'</b><p>'+s[3]+'</p></div>';}).join('')+'</div></section>'+
  '<section class="rv"><h2 class="sec">Play with it now</h2>'+toysHTML()+'</section>'+
  '<section class="card tz rv"><div id="tzb">'+teaserHTML()+'</div><div class="acts"><button type="button" id="bTz">Another question</button><a class="lnk" href="#trivia">Play the full round</a></div></section>'+
  '<section class="card tipc rv" id="tipc"><div id="tipb">'+tipHTML(tipIdx)+'</div><div class="acts"><button type="button" id="bTip">Another tip</button><a class="lnk" href="#tips">All tips</a></div></section>'+
  '<section class="rv"><div class="find"><h2 class="sec">All lessons</h2><input id="q" type="search" placeholder="Search: motor, wifi, brakes, school…" aria-label="Search lessons" autocomplete="off"></div>'+
  '<div class="courses" id="crsList">'+COURSES.map(function(c){
    var ls=lessonsOf(c.id),d=ls.filter(function(l){return prog[l.id];}).length,art=COURSE_ART[c.id]||['cog','#8b97a3'];
    return '<article class="card crs" style="--c:'+art[1]+'"><div class="banner">'+courseScene(c.id)+'</div><header><span class="ico">'+ti(art[0],28)+'</span><h2>'+c.name+'<small>'+d+' of '+ls.length+' done</small></h2></header><p>'+c.blurb+'</p><div class="rowsl">'+ls.map(function(l){n++;return lessonRow(l,n);}).join('')+'</div></article>';
  }).join('')+'</div><p class="nores" id="nores" hidden>No lesson matches that search.</p></section>'+
  '<p class="card safety"><strong>Models for learning, simplified on purpose.</strong> Mains electricity can kill and burns down houses. Leave real wiring, gas and car repairs to qualified people.</p></div>';
  var root=$('.home');
  $('#bPick').addEventListener('click',function(){var p=$('#paths');if(p&&p.scrollIntoView)p.scrollIntoView({behavior:reduced?'auto':'smooth',block:'start'});});
  $('#bTip').addEventListener('click',function(){tipIdx=(tipIdx+1)%TIPS.length;$('#tipb').innerHTML=tipHTML(tipIdx);});
  $('#q').addEventListener('input',function(e){
    var q=e.target.value.trim().toLowerCase(),any=false;
    Array.prototype.forEach.call(document.querySelectorAll('.crs'),function(card){
      var vis=0;
      Array.prototype.forEach.call(card.querySelectorAll('.lrow'),function(r){var ok=!q||r.getAttribute('data-s').indexOf(q)>=0;r.hidden=!ok;if(ok)vis++;});
      card.hidden=vis===0;if(vis)any=true;
    });
    $('#nores').hidden=any;
  });
  Array.prototype.forEach.call(document.querySelectorAll('.stat b'),function(b){countUp(b,+b.getAttribute('data-n'));});
  wireToys();wireTeaser();reveal(root);
  var art=$('.art'),hart=$('.hart');
  if(hart&&art&&!reduced&&window.THREE&&THREE.WebGLRenderer){hart.classList.add('h3');hero3D(hart,art);}
  if(reduced){Array.prototype.forEach.call(document.querySelectorAll('.art,.banner svg'),function(v){if(v.pauseAnimations)v.pauseAnimations();});}
  else if(art&&hart){
    hart.addEventListener('pointermove',function(e){var r=hart.getBoundingClientRect(),x=(e.clientX-r.left)/r.width-.5,y=(e.clientY-r.top)/r.height-.5;art.style.transform='perspective(900px) rotateY('+(x*9).toFixed(2)+'deg) rotateX('+(-y*7).toFixed(2)+'deg)';});
    hart.addEventListener('pointerleave',function(){art.style.transform='';});
  }
}

/* ---------- trivia game ---------- */
var TS=null,tTimer=null,trvCat='All',TSEC=15;
function stopTrivia(){clearTimeout(tTimer);tTimer=null;}
function shuffle(a){var b=a.slice(),i,j,t;for(i=b.length-1;i>0;i--){j=Math.floor(Math.random()*(i+1));t=b[i];b[i]=b[j];b[j]=t;}return b;}
function showTrivia(){
  stopTrivia();disposeScene();cur=null;stageEl=null;document.title='Trivia · Tinker Bench';renderChap('trivia');
  TS=null;
  view.innerHTML='<div class="home trv"><section class="trvhero"><p class="eb">Quick-fire quiz</p><h1>Brain <em>Sparks</em></h1><p class="d">8 questions, 15 seconds each. Build a streak, and learn a surprising fact after every answer.</p>'+
   '<div class="chipsrow" id="tcats">'+['All'].concat(TRIVIA_CATS).map(function(c){return '<button type="button" data-c="'+c+'" aria-pressed="'+(c===trvCat)+'">'+c+'</button>';}).join('')+'</div>'+
   '<p><button type="button" class="btn" id="bGo">'+ti('play',16)+' Start round</button></p>'+
   '<div class="tst"><div><b>'+trvStats.best+'</b><span>best score</span></div><div><b>'+trvStats.played+'</b><span>rounds played</span></div><div><b>'+trvStats.correct+'</b><span>right answers</span></div></div></section></div>';
  $('#tcats').addEventListener('click',function(e){
    var b=e.target.closest?e.target.closest('button'):null;if(!b)return;
    trvCat=b.getAttribute('data-c');
    Array.prototype.forEach.call($('#tcats').children,function(x){x.setAttribute('aria-pressed',String(x===b));});
  });
  $('#bGo').addEventListener('click',function(){startRound(trvCat);});
}
function startRound(cat){
  var pool=TRIVIA.filter(function(t){return cat==='All'||t.c===cat;});
  TS={cat:cat,qs:shuffle(pool).slice(0,Math.min(8,pool.length)),i:0,score:0,streak:0,bestStreak:0,locked:false};
  drawQuestion();
}
function pills(){
  return '<span class="tp">Question <b>'+(TS.i+1)+'</b> / '+TS.qs.length+'</span><span class="tp">Score <b>'+TS.score+'</b></span><span class="tp fl'+(TS.streak>=2?' hot':'')+'">'+ti('flame',16)+' Streak <b>'+TS.streak+'</b></span>';
}
function drawQuestion(){
  var q=TS.qs[TS.i],order=shuffle(q.o.map(function(_,i){return i;}));TS.locked=false;
  view.innerHTML='<div class="home trv"><section class="tq"><div class="tpills" id="tpills">'+pills()+'</div>'+
   '<span class="pbar big tprog"><i style="width:'+Math.round(TS.i/TS.qs.length*100)+'%"></i></span>'+
   '<p class="eb">'+q.c+'</p><h2 class="qtext">'+q.q+'</h2><div class="tbar"><i style="animation-duration:'+TSEC+'s"></i></div>'+
   '<div class="topts">'+order.map(function(j,k){return '<button type="button" class="topt" data-j="'+j+'"><span class="k">'+'ABCD'.charAt(k)+'</span>'+q.o[j]+'</button>';}).join('')+'</div>'+
   '<div class="fb" id="tfb" hidden></div><p><button type="button" class="btn" id="bNx" hidden></button></p></section></div>';
  Array.prototype.forEach.call(document.querySelectorAll('.topt'),function(b){b.addEventListener('click',function(){answer(+b.getAttribute('data-j'),b);});});
  $('#bNx').addEventListener('click',function(){if(TS.i+1>=TS.qs.length)finishRound();else{TS.i++;drawQuestion();}});
  stopTrivia();tTimer=setTimeout(function(){answer(-1,null);},TSEC*1000);
}
function answer(j,btn){
  if(!TS||TS.locked)return;TS.locked=true;stopTrivia();
  var q=TS.qs[TS.i],ok=j===q.a;
  sfx(ok?'good':'bad');
  if(ok){TS.score++;TS.streak++;if(TS.streak>TS.bestStreak)TS.bestStreak=TS.streak;trvStats.correct++;saveTrv();updateXp();}else TS.streak=0;
  Array.prototype.forEach.call(document.querySelectorAll('.topt'),function(x){x.disabled=true;var k=+x.getAttribute('data-j');if(k===q.a)x.classList.add('right');else if(x===btn)x.classList.add('wrong');});
  var bar=$('.tbar i');if(bar)bar.style.animationPlayState='paused';
  var L=q.l?lessonById(q.l):null,fb=$('#tfb');
  fb.className='fb '+(ok?'good':'bad');fb.hidden=false;
  fb.innerHTML='<b>'+(j===-1?'Time is up.':(ok?'Correct!'+(TS.streak>=3?' '+TS.streak+' in a row.':''):'Not quite.'))+'</b> '+q.f+(L?' <a class="lnk" href="#'+L.id+'">See it in 3D: '+L.title+'</a>':'');
  $('#tpills').innerHTML=pills();
  var nx=$('#bNx');nx.hidden=false;nx.textContent=TS.i+1>=TS.qs.length?'See results':'Next question';
}
function finishRound(){
  var n=TS.qs.length,sc=TS.score,pc=Math.round(sc/n*100),circ=2*Math.PI*54;
  trvStats.played++;if(sc>trvStats.best)trvStats.best=sc;saveTrv();updateXp();
  var msg=pc>=88?'Brilliant. You could teach this.':(pc>=62?'Solid. A few surprises left.':(pc>=38?'Not bad. Try the lessons, then come back.':'Plenty to discover. Every answer taught you something.'));
  if(pc>=75){confetti();sfx('win');}else sfx('done');
  view.innerHTML='<div class="home trv"><section class="tq res"><p class="eb">Round complete</p><div class="ringw"><svg viewBox="0 0 128 128" class="ring" role="img" aria-label="Score '+sc+' out of '+n+'"><circle class="rb" cx="64" cy="64" r="54"/><circle class="rf" cx="64" cy="64" r="54" style="stroke-dasharray:'+(circ*pc/100).toFixed(1)+' '+circ.toFixed(1)+'"/></svg><div class="rt"><b>'+sc+'</b><span>of '+n+'</span></div></div>'+
   '<h2 class="qtext">'+msg+'</h2><p class="d">Best streak this round: <b>'+TS.bestStreak+'</b> · Best score: <b>'+trvStats.best+'</b></p>'+
   '<div class="cta"><button type="button" class="btn" id="bAgain">Play again</button><button type="button" class="btn alt" id="bShare">Share score card</button><a class="btn alt" href="#home">Back to start</a></div></section></div>';
  $('#bAgain').addEventListener('click',function(){startRound(TS.cat);});
  $('#bShare').addEventListener('click',shareScore);
}
