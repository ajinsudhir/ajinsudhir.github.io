'use strict';
/* lessons-school.js: syllabus-style lessons for school: physics, chemistry, agriculture and finance.
   Same contract as the other lesson files; META for these lives in meta.js. */

/* A straight beam between two points, drawn as a thin glowing cylinder you can re-aim every frame. */
function beam(parent,col,r){
  var m=new THREE.Mesh(new THREE.CylinderGeometry(r||.05,r||.05,1,8),new THREE.MeshBasicMaterial({color:col}));
  parent.add(m);return m;
}
function aim(m,a,b){
  var d=new THREE.Vector3().subVectors(new THREE.Vector3(b[0],b[1],b[2]),new THREE.Vector3(a[0],a[1],a[2])),len=d.length();
  m.visible=len>.02;
  m.position.set((a[0]+b[0])/2,(a[1]+b[1])/2,(a[2]+b[2])/2);
  m.scale.set(1,Math.max(len,.001),1);
  m.quaternion.setFromUnitVectors(new THREE.Vector3(0,1,0),d.normalize());
}
var inr=function(v){return '₹'+Math.round(v).toLocaleString('en-IN');};

LESSONS.push(

/* OHM'S LAW */
{id:'ohm',course:'electricity',title:"Ohm's law",
 blurb:'Change the voltage and the resistance, then wire two resistors in series or in parallel.',
 lead:'Voltage is the push on the charge, resistance is what holds it back, and current is how much flows. Double the push and the current doubles. Double the resistance and it halves. Two resistors in a row add up. Side by side they give the current two roads, so the total resistance falls.',
 steps:['Keep series wiring. Raise the voltage and watch the current rise in step.','Raise one resistor. The current drops, and that resistor gets hotter.','Switch to parallel. The total resistance is now smaller than either resistor.'],
 parts:[['Battery','Supplies the voltage, the push on the charge.'],['Resistor','Holds back the current. It turns some energy into heat, so it warms up.'],['Series','One road: the same current goes through both resistors.'],['Parallel','Two roads: the same voltage is across both, and the two currents add.']],
 maths:'<p><strong>V = I × R</strong>, so I = V ÷ R. Power: <strong>P = V × I = I²R</strong>.</p><p>Series: <strong>R = R₁ + R₂</strong>, same current. Parallel: <strong>1/R = 1/R₁ + 1/R₂</strong>, same voltage.</p>',
 cam:{r:17,theta:.15,phi:1.05,target:[0,0,.4]},
 init:function(){return {V:6,r1:30,r2:60,mode:'Series'};},
 controls:[
  {type:'range',key:'V',label:'Battery voltage',min:1.5,max:12,step:1.5,fmt:function(v){return v.toFixed(1)+' V';}},
  {type:'range',key:'r1',label:'Resistor 1',min:10,max:100,step:10,fmt:function(v){return v+' Ω';}},
  {type:'range',key:'r2',label:'Resistor 2',min:10,max:100,step:10,fmt:function(v){return v+' Ω';}},
  {type:'choice',key:'mode',label:'Wiring',options:['Series','Parallel']}],
 build:function(g,s){
  put(g,Bx(13,.3,10,mat(0xc9b88a)),0,-.15,.5);
  var wm=mat(0x3a4a5e),loopB=[[-.9,4],[-4.5,4],[-4.5,-3],[4.5,-3],[4.5,4],[.9,4]].map(function(p){return [p[0],.5,p[1]];}),
  loopA=[[-.9,4],[-4.5,4],[-4.5,0],[4.5,0],[4.5,4],[.9,4]].map(function(p){return [p[0],.5,p[1]];});
  wire(g,loopB,.09,wm);var wA=wire(g,[[-4.5,.5,0],[4.5,.5,0]],.09,wm);
  put(g,Bx(2.2,1.1,1.4,mat(0x2b3b4a)),0,.55,4);put(g,Bx(.5,1.12,1.42,mat(0xe5a93a)),0,.55,4);
  var m1=mat(0xdcc99a),m2=mat(0xdcc99a),R1=put(g,Bx(1.6,.9,1,m1),0,.5,0),R2=put(g,Bx(1.6,.9,1,m2),0,.5,0);
  tag(g,'battery',0,1.9,4);var t1=tag(g,'resistor 1',0,1.9,0),t2=tag(g,'resistor 2',0,1.9,0),v1=vtag(g,0,1.3,0),v2=vtag(g,0,1.3,0);
  var fB=new Flow(g,loopB,10,0xffcf4d,.1),fA=new Flow(g,loopA,10,0xffcf4d,.1);
  function calc(){
   var V=s.V,a=s.r1,b=s.r2,ser=s.mode==='Series',Rt=ser?a+b:a*b/(a+b),I=V/Rt;
   return ser?{ser:1,Rt:Rt,I:I,I1:I,I2:I,V1:I*a,V2:I*b}:{ser:0,Rt:Rt,I:I,I1:V/a,I2:V/b,V1:V,V2:V};
  }
  return {
   update:function(dt){
    var c=calc();wA.visible=!c.ser;
    var p1=c.ser?[-1.8,-3]:[0,0],p2=c.ser?[1.8,-3]:[0,-3];
    R1.position.set(p1[0],.5,p1[1]);R2.position.set(p2[0],.5,p2[1]);
    t1.position.set(p1[0],1.9,p1[1]);t2.position.set(p2[0],1.9,p2[1]);v1.m.position.set(p1[0],1.3,p1[1]+1.1);v2.m.position.set(p2[0],1.3,p2[1]+1.1);
    m1.color.setHex(lerpHex(0xdcc99a,0xd4512d,clamp(c.V1*c.I1/6,0,1)));m2.color.setHex(lerpHex(0xdcc99a,0xd4512d,clamp(c.V2*c.I2/6,0,1)));
    v1.set(s.r1+' Ω · '+c.I1.toFixed(2)+' A');v2.set(s.r2+' Ω · '+c.I2.toFixed(2)+' A');
    fB.update(dt,1+clamp(c.ser?c.I:c.I2,0,2.5)*2.5,true);fA.update(dt,1+clamp(c.I1,0,2.5)*2.5,!c.ser);
   },
   readout:function(){
    var c=calc();
    return rows([['Total resistance',c.Rt.toFixed(1)+' Ω'],['Total current',c.I.toFixed(2)+' A'],['Resistor 1',c.V1.toFixed(1)+' V, '+c.I1.toFixed(2)+' A'],['Resistor 2',c.V2.toFixed(1)+' V, '+c.I2.toFixed(2)+' A'],['Power from battery',(s.V*c.I).toFixed(2)+' W']])+
     '<p class="formula">I = V ÷ R = '+s.V.toFixed(1)+' ÷ '+c.Rt.toFixed(1)+' = '+c.I.toFixed(2)+' A</p>';
   }};
 }},

/* ELECTROMAGNET */
{id:'electromag',course:'electricity',title:'The electromagnet',
 blurb:'Wind a coil, switch on a current and pick up paper clips. See what makes it stronger.',
 lead:'A wire carrying current makes a magnetic field. Wind the wire into a coil and the fields add up. Put an iron core inside and the field jumps by a large factor. Switch the current off and the magnet disappears, which is why cranes and electric bells use them.',
 steps:['Switch on with the air core and few turns. Almost nothing is lifted.','Swap to the iron nail. The same coil lifts far more clips.','Add turns and cells. Notice that turns help, but the wire also resists the current.'],
 parts:[['Coil','Many turns of insulated wire. Each turn adds to the same field.'],['Iron core','Concentrates the field. Iron becomes a magnet only while current flows.'],['Cells','Push the current round the coil.'],['Paper clips','Small steel pieces the magnet pulls up.']],
 maths:'<p>The field inside a long coil: <strong>B = μ × n × I</strong>, where n is turns per metre and I is the current. An iron core multiplies μ by hundreds.</p><p>This model uses current <strong>I = V ÷ (2 + 0.05 × turns)</strong>, because more wire means more resistance.</p>',
 cam:{r:14,theta:.5,phi:1.05,target:[.6,.8,-.6]},
 init:function(){return {n:20,cells:2,core:'Iron nail',on:true};},
 controls:[
  {type:'range',key:'n',label:'Turns of wire',min:5,max:50,step:5,fmt:function(v){return v+' turns';}},
  {type:'range',key:'cells',label:'Cells',min:1,max:4,step:1,fmt:function(v){return v+' ('+(v*1.5).toFixed(1)+' V)';}},
  {type:'choice',key:'core',label:'Core',options:['Air','Iron nail']},
  {type:'toggle',key:'on',label:'Switch on'}],
 build:function(g,s){
  put(g,Bx(12,.3,9,mat(0xc9b88a)),0,-.15,-.5);
  var nail=Cy(.2,.2,5.4,mat(0x9aa6b1,{metalness:.7}),16);nail.rotation.z=Math.PI/2;nail.position.set(0,1.3,0);g.add(nail);
  var coil=new THREE.Group();coil.position.set(0,1.3,0);g.add(coil);var rings=[],cm=mat(0xc97d33),i;
  for(i=0;i<10;i++){var r=new THREE.Mesh(new THREE.TorusGeometry(.5,.08,8,20),cm);r.rotation.y=Math.PI/2;r.position.x=-1.8+i*.4;coil.add(r);rings.push(r);}
  put(g,Bx(2.4,1,1.4,mat(0x2b3b4a)),0,.5,-3.6);put(g,Bx(.5,1.02,1.42,mat(0xe5a93a)),0,.5,-3.6);
  var wm=mat(0x3a4a5e),loop=[[-2,1.3,0],[-2,1.3,-3.2],[-1,.8,-3.6],[1,.8,-3.6],[2,1.3,-3.2],[2,1.3,0]];
  wire(g,loop,.08,wm);var fl=new Flow(g,[[-2,1.3,0],[-2,1.3,-3.2],[-1,.8,-3.6],[1,.8,-3.6],[2,1.3,-3.2],[2,1.3,0]],8,0xffcf4d,.09);
  var clips=[],cmat=mat(0xcfd6dc,{metalness:.6});
  for(i=0;i<10;i++){var c=Bx(.5,.12,.22,cmat);c.userData.home=[2.4+(i%5)*.5,.07,.2+Math.floor(i/5)*.5];c.position.set(c.userData.home[0],c.userData.home[1],c.userData.home[2]);g.add(c);clips.push(c);}
  tag(g,'coil',-.4,2.6,0);tag(g,'iron nail',-3.4,1.3,0);tag(g,'paper clips',3.4,.9,.9);tag(g,'cells',0,1.9,-3.6);
  var vt=vtag(g,3.4,2.4,0);
  function calc(){var I=s.on?s.cells*1.5/(2+.05*s.n):0,S=s.n*I*(s.core==='Air'?1:60);return {I:I,S:S,lift:Math.min(10,Math.floor(S/35))};}
  return {
   update:function(dt){
    var c=calc(),i;
    for(i=0;i<10;i++)rings[i].visible=i<s.n/5;
    for(i=0;i<10;i++){
     var cl=clips[i],h=cl.userData.home,up=i<c.lift,tx=up?2.72:h[0],ty=up?1.05-i*.1:h[1],tz=up?0:h[2];
     cl.position.set(ease(cl.position.x,tx,dt,8),ease(cl.position.y,ty,dt,8),ease(cl.position.z,tz,dt,8));
    }
    fl.update(dt,1+c.I*3,s.on&&c.I>0);vt.set(c.lift+' clips lifted');
   },
   readout:function(){
    var c=calc();
    return rows([['Current',c.I.toFixed(2)+' A'],['Ampere-turns',(s.n*c.I).toFixed(0)],['Relative strength',c.S.toFixed(0)],['Clips lifted',c.lift+' of 10',c.lift>5?'good':''],['Core',s.core==='Air'?'air (weak)':'iron (about ×60 here)']])+
     '<p class="note">Strength here is the ampere-turns, multiplied by 60 when there is an iron core. The factor is simplified.</p>';
   }};
 }},

/* REFLECTION */
{id:'reflect',course:'light',title:'Reflection in a mirror',
 blurb:'Aim a ray at a mirror, tilt the mirror, and compare a smooth mirror with rough paper.',
 lead:'Light reflects off a smooth surface so that the angle it leaves at equals the angle it arrived at, both measured from the normal, the line standing straight out of the surface. Tilt the mirror by a small angle and the reflected ray turns by twice as much. A rough surface sends light everywhere, so you see paper but not your face in it.',
 steps:['Set the angle to 30°. The reflected ray leaves at 30° on the other side of the normal.','Tilt the mirror by 10°. Watch the reflected ray move twice as far.','Switch to rough paper. The same law holds for each tiny bump, but the rays scatter.'],
 parts:[['Mirror','A smooth, shiny surface that reflects almost all the light.'],['Normal','An imaginary line at 90° to the surface. Angles are measured from it.'],['Incident ray','The ray arriving at the surface.'],['Reflected ray','The ray leaving the surface.']],
 maths:'<p>Law of reflection: <strong>angle of incidence = angle of reflection</strong>, and the incident ray, reflected ray and normal lie in one plane.</p><p>If the mirror turns by θ with the incident ray fixed, the reflected ray turns by <strong>2θ</strong>.</p>',
 cam:{r:13,theta:0,phi:1.2,target:[0,2,0]},
 init:function(){return {a:35,t:0,surf:'Smooth mirror'};},
 controls:[
  {type:'range',key:'a',label:'Angle of the incoming ray',min:10,max:70,step:5,fmt:function(v){return v+'°';}},
  {type:'range',key:'t',label:'Mirror tilt',min:-20,max:20,step:5,fmt:function(v){return v+'°';}},
  {type:'choice',key:'surf',label:'Surface',options:['Smooth mirror','Rough paper']}],
 build:function(g,s){
  put(g,Bx(12,.3,6,mat(0xc9b88a)),0,-.15,0);
  var O=[0,.25,0],mir=new THREE.Group();mir.position.set(0,.25,0);g.add(mir);
  var mmat=mat(0xcfe3f0,{metalness:.8,roughness:.2}),pmat=mat(0xf4efe2);
  var mm=Bx(8,.2,3,mmat);mm.position.y=-.1;mir.add(mm);
  var inc=beam(g,0xffb020,.06),ref=beam(g,0xff3b30,.06),nor=beam(g,0x59646f,.025),scat=[],i,J=[-.7,-.4,-.15,.15,.4,.7];
  for(i=0;i<6;i++)scat.push(beam(g,0xff6a55,.035));
  var torch=put(g,Bx(.9,.5,.5,mat(0x2b3b4a)),0,0,0);
  tag(g,'mirror',3.6,.4,1.6);var tn=tag(g,'normal',0,5.3,0),ti=tag(g,'incident ray',0,0,0),tr=tag(g,'reflected ray',0,0,0);
  function calc(){
   var i=s.a*Math.PI/180,t=s.t*Math.PI/180,D=[Math.sin(i),-Math.cos(i)],n=[-Math.sin(t),Math.cos(t)],dot=D[0]*n[0]+D[1]*n[1],
   R=[D[0]-2*dot*n[0],D[1]-2*dot*n[1]],ai=Math.acos(clamp(-dot,-1,1))*180/Math.PI;
   return {D:D,n:n,R:R,ai:ai};
  }
  return {
   update:function(dt){
    var c=calc(),L=5,S=[O[0]-c.D[0]*L,O[1]-c.D[1]*L,0],rough=s.surf!=='Smooth mirror',i;
    mir.rotation.z=s.t*Math.PI/180;mm.material=rough?pmat:mmat;
    aim(inc,S,[O[0],O[1],0]);torch.position.set(S[0]-c.D[0]*.4,S[1]-c.D[1]*.4,0);
    aim(nor,[O[0],O[1],0],[O[0]+c.n[0]*4.8,O[1]+c.n[1]*4.8,0]);tn.position.set(c.n[0]*5.2,O[1]+c.n[1]*5.2,0);
    var E=[O[0]+c.R[0]*L,O[1]+c.R[1]*L,0];
    if(rough){ref.visible=false;
     for(i=0;i<6;i++){var a=Math.atan2(c.n[1],c.n[0])+J[i],nk=[Math.cos(a),Math.sin(a)],d=c.D[0]*nk[0]+c.D[1]*nk[1],R=[c.D[0]-2*d*nk[0],c.D[1]-2*d*nk[1]];
      if(R[1]<0.05){scat[i].visible=false;continue;}
      aim(scat[i],[O[0],O[1],0],[O[0]+R[0]*3.4,O[1]+R[1]*3.4,0]);}
    }else{for(i=0;i<6;i++)scat[i].visible=false;aim(ref,[O[0],O[1],0],E);}
    ti.position.set(S[0]-.2,S[1]+.7,0);tr.position.set(E[0]*.8,E[1]*.8+.7,0);tr.visible=!rough;
   },
   readout:function(){
    var c=calc(),ang=2*c.ai;
    return rows([['Angle of incidence',c.ai.toFixed(0)+'° from the normal'],['Angle of reflection',s.surf==='Smooth mirror'?c.ai.toFixed(0)+'° from the normal':'varies, ray by ray'],['Angle between the rays',s.surf==='Smooth mirror'?ang.toFixed(0)+'°':'spread out'],['Mirror tilt',s.t+'°'+(s.t?', reflected ray turns '+(2*s.t)+'°':'')]])+
     '<p class="formula">angle of incidence = angle of reflection = '+c.ai.toFixed(0)+'°</p>';
   }};
 }},

/* REFRACTION */
{id:'refract',course:'light',title:'Refraction and glass',
 blurb:'Bend a ray through water, glass or diamond, and find the angle where it cannot escape.',
 lead:'Light travels more slowly in glass than in air, so a ray that enters at an angle bends toward the normal. The denser the material, the more it bends. Going the other way, from glass into air, the ray bends away, and past a certain angle it cannot leave at all. It reflects back inside. That is total internal reflection, the trick behind optical fibres.',
 steps:['Send the ray from air into glass at 40°. It bends toward the normal. It leaves the slab parallel to where it started, but shifted sideways.','Choose diamond. It bends more than water or glass.','Switch to inside → out and raise the angle until the ray no longer leaves.'],
 parts:[['Slab','A block of transparent material with a refractive index n.'],['Normal','The line at 90° to the surface. Angles are measured from it.'],['Critical angle','The angle inside the material beyond which light cannot get out.'],['Refractive index n','How much slower light travels in the material than in air.']],
 maths:'<p>Snell’s law: <strong>sin i × n₁ = sin r × n₂</strong>. From air, n₁ = 1.</p><p>Speed of light in the material: <strong>v = c ÷ n</strong>. Critical angle: <strong>sin θc = 1 ÷ n</strong>. Water is about 49°, glass 42°, diamond 24°.</p>',
 cam:{r:13,theta:0,phi:1.25,target:[0,-.6,0]},
 init:function(){return {a:40,mat:'Glass 1.50',dir:'Air → material'};},
 controls:[
  {type:'range',key:'a',label:'Angle of the ray',min:5,max:80,step:5,fmt:function(v){return v+'°';}},
  {type:'choice',key:'mat',label:'Material',options:['Water 1.33','Glass 1.50','Diamond 2.42']},
  {type:'choice',key:'dir',label:'Direction',options:['Air → material','Inside → out']}],
 build:function(g,s){
  put(g,Bx(14,.3,6,mat(0xc9b88a)),0,-2.55,0);
  var slab=Bx(10,2.4,3.4,glass(0x9fd4f0,.35));slab.position.set(0,-1.2,0);g.add(slab);
  var inc=beam(g,0xffb020,.06),ins=beam(g,0xffb020,.06),out=beam(g,0xffb020,.06),ghost=beam(g,0x8b97a3,.025),nor=beam(g,0x59646f,.025),nor2=beam(g,0x59646f,.025);
  tag(g,'air',-4.2,1.6,0);tag(g,'slab',-4.2,-1.2,1.8);var ti=tag(g,'ray',0,0,0);
  function N(){return parseFloat(s.mat.split(' ')[1]);}
  function calc(){
   var n=N(),i=s.a*Math.PI/180,tir=false,r,shift=0;
   if(s.dir==='Air → material'){r=Math.asin(Math.sin(i)/n);shift=2.4*Math.sin(i-r)/Math.cos(r);}
   else{var x=Math.sin(i)*n;if(x>1){tir=true;r=i;}else r=Math.asin(x);}
   return {n:n,i:i,r:r,tir:tir,shift:shift,crit:Math.asin(1/n)};
  }
  return {
   update:function(dt){
    var c=calc(),L=4.5,i=c.i,r=c.r,O=[0,0,0];
    aim(nor,[0,-1,0],[0,3,0]);
    if(s.dir==='Air → material'){
     var S=[-Math.sin(i)*L,Math.cos(i)*L,0],P=[Math.tan(r)*2.4,-2.4,0],E=[P[0]+Math.sin(i)*L,-2.4-Math.cos(i)*L,0];
     aim(inc,S,O);aim(ins,O,P);aim(out,P,E);aim(ghost,O,[Math.sin(i)*L,-Math.cos(i)*L,0]);aim(nor2,[P[0],-3.4,0],[P[0],-1.4,0]);
     ti.position.set(S[0],S[1]+.6,0);
    }else{
     var S2=[-Math.sin(i)*2,-Math.cos(i)*2,0];
     aim(inc,S2,O);ghost.visible=false;nor2.visible=false;
     if(c.tir){aim(ins,O,[Math.sin(i)*2,-Math.cos(i)*2,0]);out.visible=false;}
     else{aim(out,O,[Math.sin(r)*L,Math.cos(r)*L,0]);ins.visible=false;}
     ti.position.set(S2[0],S2[1]-.6,0);
    }
   },
   readout:function(){
    var c=calc(),deg=function(x){return (x*180/Math.PI).toFixed(1)+'°';},v=(300/c.n).toFixed(0);
    var a=s.dir==='Air → material'?[['Angle in air',deg(c.i)],['Angle in '+s.mat.split(' ')[0].toLowerCase(),deg(c.r)],['Sideways shift out the back',c.shift.toFixed(2)+' units']]:
     [['Angle inside',deg(c.i)],['Angle in air',c.tir?'none':deg(c.r)],['Result',c.tir?'Total internal reflection':'Ray escapes',c.tir?'warn':'good']];
    return rows(a.concat([['Refractive index',c.n.toFixed(2)],['Light speed in it',v+' million m/s'],['Critical angle',deg(c.crit)]]))+
     '<p class="formula">sin r = sin i ÷ n = '+Math.sin(c.i).toFixed(2)+' ÷ '+c.n.toFixed(2)+'</p>';
   }};
 }},

/* PENDULUM */
{id:'pendulum',course:'machines',title:'The pendulum',
 blurb:'Change the length, the mass and the planet, and time the swing.',
 lead:'A pendulum keeps time because its swing takes almost the same time whether it swings wide or narrow. What changes the time is the length of the string and the strength of gravity. The mass of the bob makes no difference, which surprised Galileo’s readers as much as it may surprise you.',
 steps:['Press Release and let it swing. The measured period appears after two swings.','Make the string four times longer. The period doubles.','Change the planet to the Moon. Gravity is weaker, so the swing is slower.'],
 parts:[['Pivot','The fixed point the string swings from.'],['String','Its length is the only size that matters.'],['Bob','The weight at the end. Changing it does not change the period.'],['Period','The time for one full swing out and back.']],
 maths:'<p>For small swings: <strong>T = 2π √(L ÷ g)</strong>.</p><p>Quadruple L and T doubles. Large swings take a little longer: about <strong>T ≈ T₀ (1 + θ²/16)</strong> with θ in radians.</p>',
 cam:{r:20,theta:.2,phi:1.2,target:[0,5,0]},
 init:function(){return {L:1,amp:30,m:1,g:'Earth 9.8',rel:true};},
 controls:[
  {type:'range',key:'L',label:'String length',min:.25,max:2,step:.25,fmt:function(v){return v.toFixed(2)+' m';}},
  {type:'range',key:'amp',label:'Starting angle',min:5,max:60,step:5,fmt:function(v){return v+'°';}},
  {type:'range',key:'m',label:'Bob mass',min:1,max:5,step:1,fmt:function(v){return v+' kg';}},
  {type:'choice',key:'g',label:'Planet',options:['Earth 9.8','Moon 1.6','Mars 3.7','Jupiter 24.8']},
  {type:'buttons',label:'Action',buttons:[{label:'Release',action:function(s){s.rel=true;}}]}],
 build:function(g,s){
  put(g,Bx(9,.3,5,mat(0xc9b88a)),0,-.15,0);
  var wm=mat(0x4b5866);put(g,Bx(.4,10.4,.4,wm),-3.6,5.2,0);put(g,Bx(.4,10.4,.4,wm),3.6,5.2,0);put(g,Bx(7.6,.4,.5,wm),0,10.4,0);
  var pv=[0,10.2,0],str=beam(g,0x1c2b26,.04),bm=mat(0xd4512d),bob=Sp(1,bm);g.add(bob);
  tag(g,'pivot',1.2,10.9,0);var tb=tag(g,'bob',0,0,0),tl=tag(g,'string',0,0,0),vt=vtag(g,0,0,0);
  var th=0,om=0,t=0,last=-1,per=0,prev=0,swings=0;
  function G(){return parseFloat(s.g.split(' ')[1]);}
  return {
   update:function(dt){
    var gg=G(),pl=s.L*4.5;
    if(s.rel){th=s.amp*Math.PI/180;om=0;t=0;last=-1;per=0;prev=th;swings=0;s.rel=false;}
    var n=10,h=dt/n,k;
    for(k=0;k<n&&dt>0;k++){om+=-(gg/s.L)*Math.sin(th)*h;th+=om*h;
     if(prev<0&&th>=0){if(last>=0){per=t-last;swings++;}last=t;}prev=th;t+=h;}
    var b=[pv[0]+Math.sin(th)*pl,pv[1]-Math.cos(th)*pl,0],rad=.3+s.m*.07;
    bob.scale.set(rad,rad,rad);bob.position.set(b[0],b[1],0);aim(str,pv,b);
    tb.position.set(b[0]+1.1,b[1]-.3,0);tl.position.set(b[0]/2-1.3,(pv[1]+b[1])/2,0);vt.m.position.set(b[0],b[1]+rad+.6,0);vt.set(s.m+' kg');
   },
   readout:function(){
    var gg=G(),T0=2*Math.PI*Math.sqrt(s.L/gg),a=s.amp*Math.PI/180,T=T0*(1+a*a/16);
    return rows([['Small-swing period',T0.toFixed(2)+' s'],['With your angle',T.toFixed(2)+' s'],['Measured',per?per.toFixed(2)+' s ('+swings+' swings)':'swing it…'],['Frequency',(1/T).toFixed(2)+' Hz'],['Mass effect','none']])+
     '<p class="formula">T = 2π √(L ÷ g) = 2π √('+s.L.toFixed(2)+' ÷ '+gg+') = '+T0.toFixed(2)+' s</p>';
   }};
 }},

/* INCLINED PLANE */
{id:'ramp',course:'machines',title:'Ramp and friction',
 blurb:'Tilt a ramp, change the surface and the mass, and find when the block starts to slide.',
 lead:'On a slope, gravity splits in two. One part pulls the block down the slope, the other presses it into the ramp. Friction fights the pull. The block slides only when the pull wins, and the mass cancels out of that contest: a heavy block and a light block start to slide at the same angle.',
 steps:['Pick wood and press Release at 10°. Nothing moves, because friction beats the pull.','Raise the ramp until the block starts to slide.','Change to ice. It slides at almost any angle. Try rubber for the opposite.'],
 parts:[['Ramp','An inclined plane. A steeper ramp has a bigger downhill pull.'],['Block','Its weight acts straight down.'],['Friction','Pushes uphill, against the sliding. It depends on the surface.'],['Normal force','The ramp pushing back on the block, at 90° to the surface.']],
 maths:'<p>Down the slope: <strong>F = mg sin θ</strong>. Pressing into the ramp: <strong>N = mg cos θ</strong>. Friction: <strong>f = μN</strong>.</p><p>The block slides when <strong>tan θ &gt; μ</strong>. Then <strong>a = g (sin θ − μ cos θ)</strong>.</p>',
 cam:{r:17,theta:0,phi:1.2,target:[-.5,2,0]},
 init:function(){return {ang:25,surf:'Wood 0.40',m:5,rel:true};},
 controls:[
  {type:'range',key:'ang',label:'Ramp angle',min:0,max:60,step:5,fmt:function(v){return v+'°';}},
  {type:'choice',key:'surf',label:'Surface',options:['Ice 0.05','Wood 0.40','Rubber 0.90']},
  {type:'range',key:'m',label:'Mass',min:1,max:20,step:1,fmt:function(v){return v+' kg';}},
  {type:'buttons',label:'Action',buttons:[{label:'Release the block',action:function(s){s.rel=true;}}]}],
 build:function(g,s){
  put(g,Bx(18,.3,6,mat(0xc9b88a)),-2,-.15,0);
  var ramp=new THREE.Group();ramp.position.set(5,0,0);g.add(ramp);
  var plank=Bx(10,.4,3.4,mat(0xb98550));plank.position.set(-5,-.2,0);ramp.add(plank);
  var bmat=mat(0x4f8fb5),blk=Bx(1,1,1,bmat);ramp.add(blk);
  tag(g,'ramp',0,2.2,1.9);var tb=tag(g,'block',0,0,0),vt=vtag(g,0,0,0);
  var pos=0,v=0;
  function mu(){return parseFloat(s.surf.split(' ')[1]);}
  return {
   update:function(dt){
    var a=s.ang*Math.PI/180,m=mu(),g0=9.8;
    ramp.rotation.z=-a;plank.position.y=-.2;
    if(s.rel){pos=0;v=0;s.rel=false;}
    if(dt>0){var acc=g0*(Math.sin(a)-m*Math.cos(a));
     if(v>0||acc>0){v=Math.max(0,v+acc*dt);pos+=v*dt*1.2;}
     if(pos>=9){pos=9;v=0;}}
    var sz=.6+Math.cbrt(s.m)*.22;blk.scale.set(sz,sz,sz);blk.position.set(-10+.5+pos,.2+sz/2,0);
    var up=new THREE.Vector3(0,0,0);tb.position.set(5-Math.cos(a)*(9.5-pos)-.0,Math.sin(a)*(9.5-pos)+1.8,0);
    vt.m.position.set(tb.position.x,tb.position.y+.7,0);vt.set(s.m+' kg');
    bmat.color.setHex(lerpHex(0x4f8fb5,0xd4512d,clamp(v/6,0,1)));
   },
   readout:function(){
    var a=s.ang*Math.PI/180,m=mu(),W=s.m*9.8,pull=W*Math.sin(a),N=W*Math.cos(a),fr=m*N,slides=Math.tan(a)>m;
    return rows([['Weight (mg)',W.toFixed(0)+' N'],['Pull down the slope',pull.toFixed(0)+' N'],['Pressed into ramp (N)',N.toFixed(0)+' N'],['Friction available',fr.toFixed(0)+' N'],['Result',slides?'Slides, a = '+(9.8*(Math.sin(a)-m*Math.cos(a))).toFixed(2)+' m/s²':'Stays put',slides?'warn':'good'],['Slides above',(Math.atan(m)*180/Math.PI).toFixed(1)+'°']])+
     '<p class="formula">slides when tan θ &gt; μ: tan '+s.ang+'° = '+Math.tan(a).toFixed(2)+', μ = '+m.toFixed(2)+'</p>';
   }};
 }},

/* STATES OF MATTER */
{id:'states',course:'matter',title:'Solid, liquid, gas',
 blurb:'Heat water from ice to steam and watch the particles break free.',
 lead:'Everything around you is made of tiny particles. In a solid they are locked in place and only vibrate. Heat them and they shake harder until they slip past each other as a liquid. Heat more and they fly apart as a gas that fills its container. Same particles, different freedom.',
 steps:['Start at −10 °C. The particles are packed and only wobble: ice.','Warm to 20 °C. They still touch, but slide past each other: liquid water.','Go above 100 °C. They spread out to fill the whole box: steam.'],
 parts:[['Particles','Molecules of water. They stay the same in every state.'],['Bonds','Attractions between particles. Strong in a solid, weak in a gas.'],['Box','Shows how a gas spreads out to fill any container.'],['Heater','Adds energy, which makes the particles move faster.']],
 maths:'<p>Temperature measures the <strong>average kinetic energy</strong> of the particles. Water melts at 0 °C and boils at 100 °C at sea level.</p><p>Melting and boiling need extra energy, the <strong>latent heat</strong>, which breaks bonds without raising the temperature.</p>',
 cam:{r:17,theta:.5,phi:1.1,target:[0,3,0]},
 init:function(){return {T:20};},
 controls:[{type:'range',key:'T',label:'Temperature',min:-20,max:130,step:5,fmt:function(v){return v+' °C';}}],
 build:function(g,s){
  var heater=mat(0x59646f);put(g,Bx(8,.3,8,mat(0xc9b88a)),0,-.15,0);put(g,Bx(5.6,.3,5.6,heater),0,.15,0);
  var box=Bx(5.2,6,5.2,glass(0xcfe3f0,.14));box.position.set(0,3.3,0);g.add(box);
  var N=48,P=[],V=[],H=[],M=[],pm=mat(0x9fd4f0),i,j,k,idx=0;
  for(i=0;i<4;i++)for(j=0;j<3;j++)for(k=0;k<4;k++){H.push([(i-1.5)*1.05,.9+j*1.05,(k-1.5)*1.05]);}
  for(i=0;i<N;i++){var m=Sp(.34,pm);m.position.set(H[i][0],H[i][1]+.3,H[i][2]);g.add(m);M.push(m);P.push([H[i][0],H[i][1]+.3,H[i][2]]);V.push([0,0,0]);}
  var ks=20,gb=0,rnd=function(){return Math.random()-.5;};
  tag(g,'particles',3.3,2,0);tag(g,'heater',3,.6,2.6);var vt=vtag(g,0,6.9,0);
  function state(T){return T<=0?'Solid (ice)':(T<100?'Liquid (water)':'Gas (steam)');}
  return {
   update:function(dt){
    var T=s.T,tks=T<=0?20:(T<100?1.3:0),nz=T<=0?(.5+(T+20)*.04):(T<100?3.5+T*.02:0);
    ks=ease(ks,tks,dt,3);gb=ease(gb,T>=100?1:0,dt,2);
    var q,d,sp;
    for(q=0;q<N&&dt>0;q++){
     var p=P[q],v=V[q],h=H[q];
     for(d=0;d<3;d++){var off=d===1?.3:0;v[d]+=(-ks*(p[d]-(h[d]+off))+rnd()*nz*10)*dt;}
     if(gb>.5){sp=Math.sqrt(v[0]*v[0]+v[1]*v[1]+v[2]*v[2])||1;var want=4.2;for(d=0;d<3;d++)v[d]*=want/sp;}
     else for(d=0;d<3;d++)v[d]*=Math.max(0,1-dt*3);
     for(d=0;d<3;d++)p[d]+=v[d]*dt;
     if(p[0]>2.3){p[0]=2.3;v[0]*=-1;}if(p[0]<-2.3){p[0]=-2.3;v[0]*=-1;}
     if(p[2]>2.3){p[2]=2.3;v[2]*=-1;}if(p[2]<-2.3){p[2]=-2.3;v[2]*=-1;}
     if(p[1]>5.8){p[1]=5.8;v[1]*=-1;}if(p[1]<.55){p[1]=.55;v[1]*=-1;}
     M[q].position.set(p[0],p[1],p[2]);
    }
    pm.color.setHex(T<=0?0xe6f3fb:(T<100?0x4f9fd0:0xc9d6df));
    heater.color.setHex(lerpHex(0x59646f,0xd4512d,clamp((T+20)/150,0,1)));
    vt.set(T+' °C · '+state(T).split(' ')[0]);
   },
   readout:function(){
    var T=s.T,st=state(T),sp=T<=0?'vibrating in place':(T<100?'sliding past each other':'flying freely'),sep=T<=0?'touching, in a pattern':(T<100?'touching, no pattern':'far apart');
    return rows([['State',st],['Particles',sp],['Spacing',sep],['Shape',T<=0?'fixed':(T<100?'takes the container’s shape':'fills the container')],['Volume',T<100?'fixed':'fills the whole box']])+
     '<p class="note">At exactly 0 °C and 100 °C real water also needs latent heat to change state. This model jumps straight across.</p>';
   }};
 }},

/* ACIDS AND BASES */
{id:'ph',course:'matter',title:'Acids, bases and pH',
 blurb:'Test everyday liquids with an indicator and neutralise them by adding acid or base.',
 lead:'Acids taste sour and have a pH below 7. Bases feel soapy and have a pH above 7. Pure water sits in the middle. An indicator is a dye that changes colour with pH, so you can see which side a liquid is on. Add base to an acid, or acid to a base, and the pH moves toward 7.',
 steps:['Pick lemon juice. The universal indicator turns red: strongly acidic.','Add base drops one at a time and watch the pH climb toward 7.','Try soap with litmus. It shows only red or blue, so it tells acid from base but not how strong.'],
 parts:[['Beaker','Holds the liquid being tested.'],['Indicator','A dye that changes colour with pH.'],['Dropper','Adds acid (−) or base (+) a drop at a time.'],['pH scale','0 is strongly acidic, 7 is neutral, 14 is strongly basic.']],
 maths:'<p><strong>pH = −log₁₀[H⁺]</strong>, where [H⁺] is the hydrogen ion concentration in mol/L. Each step of 1 in pH is a tenfold change.</p><p>Lemon juice at pH 2 has 100,000 times more H⁺ than water at pH 7. The drop model here is simplified: a real titration curve is steeper near pH 7.</p>',
 cam:{r:15,theta:.3,phi:1.1,target:[0,2.6,0]},
 init:function(){return {sol:'Water',x:0,ind:'Universal indicator'};},
 controls:[
  {type:'choice',key:'sol',label:'Liquid',options:['Lemon juice','Vinegar','Milk','Water','Baking soda','Soap','Bleach']},
  {type:'range',key:'x',label:'Add acid (−) or base (+)',min:-10,max:10,step:1,fmt:function(v){return v===0?'none':(v<0?-v+' drops of acid':v+' drops of base');}},
  {type:'choice',key:'ind',label:'Indicator',options:['Universal indicator','Litmus','Red cabbage']}],
 build:function(g,s){
  var P0={'Lemon juice':2,'Vinegar':2.9,'Milk':6.5,'Water':7,'Baking soda':8.3,'Soap':10,'Bleach':12.5};
  var STOPS={'Universal indicator':[[0,0xff2a1a],[2,0xff5a1f],[4,0xffa21f],[5,0xffd91f],[6,0xc4e01f],[7,0x3fbf3a],[8,0x2fb8a6],[9,0x2f8fd0],[10,0x3a5fd0],[12,0x6a3fb0],[14,0x4a1f80]],
   'Litmus':[[0,0xe84040],[4.9,0xe84040],[5,0x9a6ad0],[8,0x9a6ad0],[8.1,0x3a6fe0],[14,0x3a6fe0]],
   'Red cabbage':[[0,0xe8335c],[3,0xe8335c],[4,0xc93a8e],[6,0xa050b8],[7,0x7a5bc8],[9,0x3b6fd0],[11,0x3fae8a],[13,0xd8d23a],[14,0xd8d23a]]};
  function col(ind,ph){var st=STOPS[ind],i;for(i=0;i<st.length-1;i++)if(ph<=st[i+1][0]){return lerpHex(st[i][1],st[i+1][1],(ph-st[i][0])/(st[i+1][0]-st[i][0]||1));}return st[st.length-1][1];}
  put(g,Bx(12,.3,8,mat(0xc9b88a)),0,-.15,0);
  var bk=Cy(2,2,4.4,glass(0xcfe3f0,.2),32,true);bk.position.set(0,2.2,0);g.add(bk);
  var lm=mat(0x3fbf3a),liq=Cy(1.9,1.9,2.6,lm,32);liq.position.set(0,1.45,0);g.add(liq);
  var dr=Cy(.12,.28,1.6,mat(0xcdd4da,{metalness:.5}),12);dr.position.set(0,6.4,0);g.add(dr);put(g,Sp(.5,mat(0xd4512d)),0,7.4,0);
  var drop=Sp(.15,mat(0x9fd4f0)),strip=[],i,sm=[];g.add(drop);
  for(i=0;i<15;i++){var b=mat(0xffffff),bx=Bx(.62,.5,.5,b);bx.position.set(-4.4+i*.63,.25,3.2);g.add(bx);strip.push(bx);sm.push(b);}
  var ptr=Cy(0,.3,.7,mat(0x1f3a33),12);ptr.position.set(0,1.1,3.2);g.add(ptr);
  tag(g,'beaker',3,3.2,0);tag(g,'dropper',1.8,6.4,0);tag(g,'acid',-4.2,1.5,3.2);tag(g,'base',4.2,1.5,3.2);var vt=vtag(g,0,5.1,0),tm=0,lx=s.x;
  function pH(){return clamp(P0[s.sol]+s.x*.45,0,14);}
  return {
   update:function(dt){
    var p=pH(),c=col(s.ind,p),i;lm.color.setHex(c);
    for(i=0;i<15;i++)sm[i].color.setHex(col(s.ind,i));
    ptr.position.x=-4.4+clamp(p,0,14)*.63;
    if(s.x!==lx){tm=1;lx=s.x;}tm=Math.max(0,tm-dt*.8);
    drop.visible=tm>0;drop.position.set(0,6.1-(1-tm)*3.4,0);
    vt.set('pH '+p.toFixed(1));
   },
   readout:function(){
    var p=pH(),k=p<6.5?'Acidic':(p>7.5?'Basic':'Neutral'),h=Math.pow(10,-p);
    return rows([['Starting liquid',s.sol+' (pH '+P0[s.sol]+')'],['Now','pH '+p.toFixed(1)],['Type',k,k==='Neutral'?'good':''],['[H⁺]',h.toExponential(1)+' mol/L'],['Compared with water',p===7?'same':(p<7?Math.pow(10,7-p).toFixed(0)+'× more H⁺':Math.pow(10,p-7).toFixed(0)+'× less H⁺')]])+
     '<p class="formula">pH = −log₁₀[H⁺] = −log₁₀('+h.toExponential(1)+') = '+p.toFixed(1)+'</p>';
   }};
 }},

/* FLOATING AND SINKING */
{id:'float',course:'matter',title:'Float or sink',
 blurb:'Change the density of an object and the liquid, and see where the block settles.',
 lead:'An object in a liquid is pushed up by the weight of the liquid it moves out of the way. If the object is less dense than the liquid, it only needs to push aside a part of itself to match its own weight, so it floats with the rest above the surface. If it is denser, even fully under it cannot push aside enough, and it sinks.',
 steps:['Set the block to 600 kg/m³ in water. It floats, with 60% under the surface.','Switch to salt water. The block rises, because the liquid is denser.','Raise the density above the liquid’s. The block sinks.'],
 parts:[['Block','A 10 cm cube, so it takes up exactly one litre.'],['Liquid','Its density decides how much push you get per litre moved aside.'],['Buoyant force','Equal to the weight of the liquid displaced.'],['Waterline','Where the surface meets the block.']],
 maths:'<p><strong>Buoyant force = ρ<sub>liquid</sub> × g × V<sub>under</sub></strong> (Archimedes).</p><p>Floating: weight = buoyant force, so <strong>fraction under = ρ<sub>object</sub> ÷ ρ<sub>liquid</sub></strong>. If that comes to 1 or more, the object sinks.</p>',
 cam:{r:15,theta:.4,phi:1.2,target:[0,3,0]},
 init:function(){return {dens:600,liq:'Water 1000'};},
 controls:[
  {type:'range',key:'dens',label:'Block density',min:100,max:3000,step:100,fmt:function(v){return v+' kg/m³';}},
  {type:'choice',key:'liq',label:'Liquid',options:['Oil 900','Water 1000','Salt water 1200','Honey 1400']}],
 build:function(g,s){
  put(g,Bx(10,.3,6,mat(0xc9b88a)),0,-.15,0);
  var tk=Bx(7,6.4,4,glass(0xcfe3f0,.12));tk.position.set(0,3.2,0);g.add(tk);
  var lm=mat(0x4f9fd0,{transparent:true,opacity:.7}),lq=Bx(6.8,4,3.8,lm);lq.position.set(0,2,0);g.add(lq);
  var cm=mat(0xc9a86a),cube=Bx(2,2,2,cm);cube.position.set(0,1,0);g.add(cube);
  var tw=tag(g,'waterline',3.8,4.2,1),tc=tag(g,'block',0,0,0),vt=vtag(g,0,0,0);
  function RL(){return parseFloat(s.liq.split(' ').pop());}
  var y=3.2;
  return {
   update:function(dt){
    var rl=RL(),f=Math.min(1,s.dens/rl),fl=s.dens<rl,target=fl?4-f*2+1:1.05;
    y=ease(y,target,dt,5);cube.position.y=y;
    var cols={'Oil 900':0xe8c84a,'Water 1000':0x4f9fd0,'Salt water 1200':0x6fb0c8,'Honey 1400':0xd89a2a};
    lm.color.setHex(cols[s.liq]);cm.color.setHex(lerpHex(0xeadfb5,0x59646f,clamp(s.dens/3000,0,1)));
    tc.position.set(2.2,y+1.3,0);vt.m.position.set(0,y+1.7,0);vt.set(s.dens+' kg/m³');
   },
   readout:function(){
    var rl=RL(),f=Math.min(1,s.dens/rl),W=s.dens*9.8/1000,B=rl*9.8*f/1000;
    return rows([['Weight of block',W.toFixed(1)+' N'],['Buoyant force',B.toFixed(1)+' N'],['Under the surface',Math.round(f*100)+'%'],['Result',s.dens<rl?'Floats':(s.dens===rl?'Hovers':'Sinks'),s.dens<rl?'good':'warn']])+
     '<p class="formula">fraction under = '+s.dens+' ÷ '+rl+' = '+(s.dens/rl).toFixed(2)+'</p>';
   }};
 }},

/* SEASONS */
{id:'seasons',course:'earth',title:'Why we have seasons',
 blurb:'Move the Earth round the Sun and see how its tilt changes day length.',
 lead:'The seasons are not caused by the Earth getting closer to or further from the Sun. They come from the tilt of its axis. When the northern half leans toward the Sun, sunlight hits it more directly and the days are long: summer. Half a year later it leans away: winter. Turn off the tilt and the seasons disappear.',
 steps:['Set the month to June. The north leans toward the Sun, so the northern days are long.','Move to December. Now the south leans toward the Sun.','Turn the tilt off and step through the year. Day length never changes.'],
 parts:[['Sun','The light source. It is actually closest to Earth in early January.'],['Earth','Spins once a day and orbits once a year.'],['Axis','Tilted 23.5°, and always pointing the same way in space.'],['Pin','Marks a city. Watch how long it stays in the light.']],
 maths:'<p>The Sun’s declination: <strong>δ ≈ 23.44° × sin(360° × (d − 80) ÷ 365)</strong>, where d is the day of the year.</p><p>Daylight hours: <strong>24 ÷ π × arccos(−tan φ × tan δ)</strong>, where φ is the latitude.</p>',
 cam:{r:20,theta:.3,phi:1.0,target:[0,0,0]},
 init:function(){return {m:5,tilt:true,lat:'Delhi 28°N'};},
 controls:[
  {type:'range',key:'m',label:'Month',min:0,max:11,step:1,fmt:function(v){return ['January','February','March','April','May','June','July','August','September','October','November','December'][v];}},
  {type:'toggle',key:'tilt',label:'Axis tilted'},
  {type:'choice',key:'lat',label:'City',options:['Equator 0°','Delhi 28°N','London 51°N','Arctic Circle 66°N']}],
 build:function(g,s){
  var sun=Sp(1.7,mat(0xffd25a,{emissive:0xffb020,emissiveIntensity:.9}));g.add(sun);var gl=glowSprite(0xffc040,9,.5);g.add(gl);
  var orb=new THREE.Mesh(new THREE.TorusGeometry(6.5,.03,6,80),mat(0x8b97a3));orb.rotation.x=Math.PI/2;g.add(orb);
  var E=new THREE.Group(),tiltG=new THREE.Group(),spin=new THREE.Group();g.add(E);E.add(tiltG);tiltG.add(spin);
  var earth=Sp(1.1,mat(0x4f8fb5));spin.add(earth);
  var eq=new THREE.Mesh(new THREE.TorusGeometry(1.12,.02,6,40),mat(0xffffff));eq.rotation.x=Math.PI/2;spin.add(eq);
  var ax=Cy(.03,.03,3.2,mat(0x1c2b26),8);tiltG.add(ax);
  var pin=Sp(.12,mat(0xd4512d));spin.add(pin);
  var night=new THREE.Mesh(new THREE.SphereGeometry(1.14,24,12,0,Math.PI*2,0,Math.PI/2),new THREE.MeshBasicMaterial({color:0x0b1a2e,transparent:true,opacity:.55,depthWrite:false}));E.add(night);
  tag(g,'Sun',0,2.8,0);var te=tag(g,'Earth',0,0,0),vt=vtag(g,0,0,0);tag(g,'June',-6.5,1.6,0);tag(g,'December',6.5,1.6,0);
  var spinA=0;
  function L(){return {'Equator 0°':0,'Delhi 28°N':28.6,'London 51°N':51.5,'Arctic Circle 66°N':66.5}[s.lat];}
  function calc(){
   var d=15+s.m*30.4,decl=s.tilt?23.44*Math.sin(2*Math.PI*(d-80)/365):0,lat=L(),x=-Math.tan(lat*Math.PI/180)*Math.tan(decl*Math.PI/180),h=x>=1?0:(x<=-1?24:24/Math.PI*Math.acos(x));
   return {d:d,decl:decl,h:h,a:Math.PI+2*Math.PI*(d-172)/365};
  }
  return {
   update:function(dt){
    var c=calc();spinA+=dt*1.6;
    E.position.set(Math.cos(c.a)*6.5,0,Math.sin(c.a)*6.5);
    tiltG.rotation.z=s.tilt?23.44*Math.PI/180:0;spin.rotation.y=spinA;
    var lat=L()*Math.PI/180;pin.position.set(Math.cos(lat)*1.14,Math.sin(lat)*1.14,0);
    var away=new THREE.Vector3(Math.cos(c.a),0,Math.sin(c.a));night.quaternion.setFromUnitVectors(new THREE.Vector3(0,1,0),away);
    te.position.set(E.position.x,2.2,E.position.z);vt.m.position.set(E.position.x,-2.2,E.position.z);vt.set(c.h.toFixed(1)+' h daylight');
   },
   readout:function(){
    var c=calc(),m=s.m,N4=['winter','winter','spring','spring','spring','summer','summer','summer','autumn','autumn','autumn','winter'],S4={winter:'summer',summer:'winter',spring:'autumn',autumn:'spring'},north=!s.tilt?'no seasons':N4[m],south=!s.tilt?'no seasons':S4[N4[m]];
    return rows([['Daylight at '+s.lat.split(' ')[0],c.h.toFixed(1)+' hours'],['Sun overhead at',(c.decl>=0?c.decl.toFixed(1)+'° N':(-c.decl).toFixed(1)+'° S')],['Northern hemisphere',north],['Southern hemisphere',south],['Axis tilt',s.tilt?'23.5°':'0° (switched off)']])+
     '<p class="note">The Earth is closest to the Sun in early January, in the middle of the northern winter, so distance cannot be the cause.</p>';
   }};
 }},

/* CROP GROWTH */
{id:'crop',course:'earth',title:'What a crop needs',
 blurb:'Set sunlight, water, soil and fertiliser, then grow a season of wheat in ten seconds.',
 lead:'A crop turns sunlight, water and nutrients into grain. If any one of them runs short, that one limits the growth, however much you give of the others. Too much water is as bad as too little, because roots need air. Soil decides how much water stays for the roots: sand drains fast, clay holds it, loam sits in between.',
 steps:['Use the starting settings and watch a normal season.','Cut the water to 1 mm a day on sandy soil. The plants wilt and the yield falls.','Push the water to 10 mm on clay. The roots drown. Find the range that works best.'],
 parts:[['Sunlight','Power for photosynthesis. Few hours of light means slow growth.'],['Water','Dissolves and carries nutrients. Too much starves the roots of air.'],['Soil','Decides how much of the water stays near the roots.'],['Fertiliser','Adds nitrogen, phosphorus and potassium, the main plant nutrients.']],
 maths:'<p>The growth each day is <strong>sunlight factor × water factor × nutrient factor</strong>, each between 0 and 1. The smallest one limits the crop (the law of the minimum).</p><p>Water reaching the roots = <strong>irrigation × soil retention</strong>. Wheat grows best at about 4–8 mm a day in this model.</p>',
 cam:{r:17,theta:.4,phi:1.1,target:[0,2.5,0]},
 init:function(){return {sun:8,water:5,soil:'Loam',fert:'Compost',day:0,restart:true};},
 controls:[
  {type:'range',key:'sun',label:'Sunlight',min:0,max:12,step:1,fmt:function(v){return v+' hours a day';}},
  {type:'range',key:'water',label:'Irrigation',min:0,max:10,step:1,fmt:function(v){return v+' mm a day';}},
  {type:'choice',key:'soil',label:'Soil',options:['Sand','Loam','Clay']},
  {type:'choice',key:'fert',label:'Fertiliser',options:['None','Compost','NPK fertiliser']},
  {type:'buttons',label:'Season',buttons:[{label:'Start a new season',action:function(s){s.restart=true;}}]}],
 build:function(g,s){
  put(g,Bx(12,.4,7,mat(0x6b4a2a)),0,-.2,0);
  var puddle=Bx(11,.06,6.2,mat(0x4f9fd0,{transparent:true,opacity:.0}));puddle.position.y=.22;g.add(puddle);
  var plants=[],lm=mat(0x5fae4a),i;
  for(i=0;i<8;i++){var pg=new THREE.Group();pg.position.set(-4+(i%4)*2.6+.2,.1,i<4?-1.6:1.6);g.add(pg);
   var st=Cy(.1,.14,1,lm,8);st.position.y=.5;pg.add(st);var l1=Sp(.5,lm);l1.scale.set(1.6,.2,.6);pg.add(l1);var l2=Sp(.5,lm);l2.scale.set(1.6,.2,.6);pg.add(l2);var hd=Sp(.28,mat(0xe5c35a));hd.scale.set(.6,1.5,.6);pg.add(hd);
   plants.push({g:pg,st:st,l1:l1,l2:l2,hd:hd});}
  var sunM=Sp(1,mat(0xffd25a,{emissive:0xffb020,emissiveIntensity:.8}));sunM.position.set(-5.5,8.5,-2);g.add(sunM);var sg=glowSprite(0xffc040,6,.5);sg.position.copy(sunM.position);g.add(sg);
  var drops=[];for(i=0;i<14;i++){var d=Sp(.1,mat(0x4f9fd0));d.userData={x:-5+Math.random()*10,z:-3+Math.random()*6,p:Math.random()};g.add(d);drops.push(d);}
  tag(g,'wheat',4.6,2.4,1.6);tag(g,'soil',-5.4,.6,3.4);tag(g,'sun',-5.5,10,-2);var vt=vtag(g,0,6.5,0);
  var day=0,cum=0;
  var RET={'Sand':.5,'Loam':1,'Clay':1.35},NUT={'None':.7,'Compost':.9,'NPK fertiliser':1.1};
  function fac(){
   var avail=s.water*RET[s.soil],fS=Math.min(1,s.sun/8),fW=avail<4?avail/4:(avail<=8?1:Math.max(.15,1-(avail-8)*.2)),fN=Math.min(1,NUT[s.fert]);
   return {avail:avail,fS:fS,fW:fW,fN:fN,rate:fS*fW*fN};
  }
  return {
   update:function(dt){
    if(s.restart){day=0;cum=0;s.restart=false;}
    var f=fac();if(day<120&&dt>0){day+=dt*12;cum+=f.rate*dt*12;if(day>120)day=120;}
    var h=1-Math.exp(-cum/40),H=.2+h*3.6,stress=f.rate<.45,i;
    for(i=0;i<8;i++){var p=plants[i];p.st.scale.y=H;p.st.position.y=H/2;p.l1.position.set(.5,H*.55,0);p.l2.position.set(-.5,H*.4,0);p.hd.position.y=H+.2;p.hd.visible=h>.55;
     p.g.rotation.z=stress?Math.sin(i)*.25*(1-f.rate/.45):0;}
    lm.color.setHex(lerpHex(0xb08a3a,0x5fae4a,clamp(f.rate*1.6,0,1)));
    puddle.material.opacity=f.avail>9?.45:0;
    sg.material.opacity=.1+s.sun/12*.5;
    for(i=0;i<14;i++){var d=drops[i];d.visible=s.water>0&&i<s.water*1.4;d.userData.p=(d.userData.p+dt*.9)%1;d.position.set(d.userData.x,7-d.userData.p*7,d.userData.z);}
    vt.m.position.set(0,H+1.8,0);vt.set('Day '+Math.round(day));s.day=day;
   },
   readout:function(){
    var f=fac(),lim=f.fS<=f.fW&&f.fS<=f.fN?'sunlight':(f.fW<=f.fN?(f.avail>8?'too much water':'water'):'nutrients'),y=clamp(cum/120*100,0,100),st=f.rate>.75?'Thriving':(f.rate>.45?'Slow':'Stressed');
    return rows([['Day',Math.round(day)+' of 120'],['Water at the roots',f.avail.toFixed(1)+' mm a day'],['Sunlight factor',(f.fS*100).toFixed(0)+'%'],['Water factor',(f.fW*100).toFixed(0)+'%'],['Nutrient factor',(f.fN*100).toFixed(0)+'%'],['Limiting',f.rate>.95?'nothing':lim],['Crop','<b>'+st+'</b>',f.rate>.75?'good':'warn'],['Yield so far',y.toFixed(0)+' / 100']])+
     '<p class="note">A teaching model with made-up numbers. Real crops also depend on temperature, pests and variety.</p>';
   }};
 }},

/* COMPOUND INTEREST */
{id:'compound',course:'money',title:'Simple and compound interest',
 blurb:'Watch savings grow year by year, with and without interest on the interest.',
 lead:'Simple interest pays the same amount every year, based only on the money you first put in. Compound interest also pays interest on the interest already added, so the growth speeds up. Over a few years the two look alike. Over decades they are far apart, which is why starting early matters.',
 steps:['Set ₹10,000 at 8% for 5 years. The two bars are close.','Stretch the time to 30 years. The compound bar races away.','Raise the compounding to monthly. The gain is small. Time and rate matter far more.'],
 parts:[['Principal','The money you start with.'],['Rate','The interest paid each year, as a percentage.'],['Gold bars','Simple interest: the same amount added every year.'],['Green bars','Compound interest: interest is earned on the interest too.']],
 maths:'<p>Simple: <strong>A = P (1 + r t ÷ 100)</strong>.</p><p>Compound: <strong>A = P (1 + r ÷ (100 n))<sup>n t</sup></strong>, where n is the number of times a year it is added.</p><p>Rule of 72: the money doubles in about <strong>72 ÷ r</strong> years.</p>',
 cam:{r:18,theta:0,phi:1.2,target:[0,4,0]},
 init:function(){return {P:10000,r:8,yr:15,n:'Yearly'};},
 controls:[
  {type:'range',key:'P',label:'Money put in',min:1000,max:100000,step:1000,fmt:function(v){return inr(v);}},
  {type:'range',key:'r',label:'Interest rate',min:2,max:15,step:.5,fmt:function(v){return v+'% a year';}},
  {type:'range',key:'yr',label:'Years',min:1,max:30,step:1,fmt:function(v){return v+' years';}},
  {type:'choice',key:'n',label:'Compounded',options:['Yearly','Half-yearly','Quarterly','Monthly']}],
 build:function(g,s){
  put(g,Bx(13,.3,4,mat(0xc9b88a)),0,-.15,0);
  var A=[],B=[],i,sm=mat(0xe5a93a),cmat=mat(0x4f9f5a);
  for(i=0;i<30;i++){var a=Bx(.3,1,.9,sm),b=Bx(.3,1,.9,cmat);a.position.set(-5.2+i*.36,.5,-.3);b.position.set(-5.2+i*.36+.15,.5,.3);g.add(a);g.add(b);A.push(a);B.push(b);}
  tag(g,'simple',-5.2,.5,2);tag(g,'compound',-3.4,.5,2);var va=vtag(g,0,0,0),vb=vtag(g,0,0,0),sc=1;
  function N(){return {'Yearly':1,'Half-yearly':2,'Quarterly':4,'Monthly':12}[s.n];}
  function simple(t){return s.P*(1+s.r*t/100);}
  function comp(t){var n=N();return s.P*Math.pow(1+s.r/(100*n),n*t);}
  return {
   update:function(dt){
    var top=Math.max(comp(s.yr),simple(s.yr)),want=11/top,i;sc=dt===0?want:ease(sc,want,dt,4);
    for(i=0;i<30;i++){var t=i+1,on=t<=s.yr,ha=on?Math.max(.05,simple(t)*sc):.001,hb=on?Math.max(.05,comp(t)*sc):.001;
     A[i].scale.y=ha;A[i].position.y=ha/2;B[i].scale.y=hb;B[i].position.y=hb/2;A[i].visible=on;B[i].visible=on;}
    var x=-5.2+(s.yr-1)*.36;va.m.position.set(x,simple(s.yr)*sc+.9,-.3);vb.m.position.set(x+.15,comp(s.yr)*sc+1.7,.3);
    va.set(inr(simple(s.yr)));vb.set(inr(comp(s.yr)));
   },
   readout:function(){
    var S=simple(s.yr),C=comp(s.yr),eff=(Math.pow(1+s.r/(100*N()),N())-1)*100;
    return rows([['Simple interest total',inr(S)],['Compound total',inr(C)],['Extra from compounding',inr(C-S),C-S>0?'good':''],['Interest earned (compound)',inr(C-s.P)],['Doubles in about',(72/s.r).toFixed(1)+' years (rule of 72)'],['Effective yearly rate',eff.toFixed(2)+'%']])+
     '<p class="formula">A = P (1 + r ÷ 100n)^(nt) = '+inr(s.P)+' × '+(C/s.P).toFixed(2)+' = '+inr(C)+'</p>';
   }};
 }},

/* SOUND WAVES */
{id:'sound',course:'light',title:'Sound waves',
 blurb:'Watch air particles squeeze and stretch as a sound passes, and change pitch, loudness and medium.',
 lead:'Sound is a vibration that travels as a wave of squeezing and stretching. A speaker pushes on the air next to it, those particles push their neighbours, and the pattern moves on while each particle only wobbles to and fro. Higher frequency means higher pitch, and bigger amplitude means louder. Sound needs something to travel through, so it cannot cross a vacuum.',
 steps:['Start in air at 300 Hz. Red particles are squeezed together (compressions) and blue ones are spread out (rarefactions).','Raise the frequency. The waves get shorter and the pitch rises.','Switch from air to steel. Sound travels much faster, so the same pitch has a much longer wavelength. Then try a vacuum.'],
 parts:[['Speaker','Its cone moves back and forth and pushes the air.'],['Air particles','Each one only moves to and fro. The wave travels, the particles do not.'],['Compression','A place where particles are squeezed together. Pressure is high.'],['Rarefaction','A place where particles are spread out. Pressure is low.']],
 maths:'<p>Wave speed: <strong>v = f × λ</strong>, so λ = v ÷ f.</p><p>Speed of sound: about 343 m/s in air, 1,480 m/s in water and 5,960 m/s in steel. Humans hear about 20 Hz to 20,000 Hz. Below that is infrasound, above it is ultrasound.</p>',
 cam:{r:16,theta:0,phi:1.2,target:[0,2,0]},
 init:function(){return {f:3,A:.7,med:'Air 343'};},
 controls:[
  {type:'range',key:'f',label:'Frequency (pitch)',min:1,max:8,step:1,fmt:function(v){return v*100+' Hz';}},
  {type:'range',key:'A',label:'Loudness (amplitude)',min:0,max:1,step:.1,fmt:function(v){return Math.round(v*100)+'%';}},
  {type:'choice',key:'med',label:'Medium',options:['Air 343','Water 1480','Steel 5960','Vacuum 0']}],
 build:function(g,s){
  put(g,Bx(15,.3,5,mat(0xc9b88a)),0,-.15,0);
  put(g,Bx(1.4,2.4,1.8,mat(0x2b3b4a)),-7.2,1.3,0);
  var cone=put(g,Cy(.25,.75,.5,mat(0xd4512d),20),-6.35,1.3,0);cone.rotation.z=-Math.PI/2;
  var N=48,P=[],B=[],geo=new THREE.SphereGeometry(.1,10,8),bgeo=new THREE.BoxGeometry(.2,1,.2),i,r;
  for(r=0;r<2;r++)for(i=0;i<N;i++){var m=new THREE.Mesh(geo,new THREE.MeshBasicMaterial({color:0x4f8fb5}));m.userData.x0=-5.6+i*.25;m.position.set(m.userData.x0,.6+r*.8,0);g.add(m);P.push(m);}
  for(i=0;i<N;i++){var b=new THREE.Mesh(bgeo,new THREE.MeshBasicMaterial({color:0x4f8fb5}));b.position.set(-5.6+i*.25,3.7,0);g.add(b);B.push(b);}
  tag(g,'speaker',-7.2,3,0);tag(g,'air particles',2,.1,1.6);tag(g,'pressure',-5.6,4.6,0);var vt=vtag(g,3,2.4,0),t=0;
  function V(){return parseFloat(s.med.split(' ')[1]);}
  function lam(){var v=V();return v?v/(s.f*100):0;}
  return {
   update:function(dt){
    t+=dt;var v=V(),fv=s.f/2,lv=v?clamp(lam()*3,1.2,30):1,vac=v===0,i,ph;
    cone.position.x=-6.35+Math.sin(-2*Math.PI*fv*t)*.12*s.A;
    for(i=0;i<P.length;i++){var m=P[i];m.visible=!vac;ph=2*Math.PI*(m.userData.x0/lv-fv*t);
     m.position.x=m.userData.x0+s.A*.35*Math.sin(ph);m.material.color.setHex(lerpHex(0x4f8fb5,0xd4512d,clamp(.5-.5*Math.cos(ph)*s.A*1.2,0,1)));}
    for(i=0;i<N;i++){var q=B[i];ph=2*Math.PI*((-5.6+i*.25)/lv-fv*t);var h=vac?.05:.15+(.5-.5*Math.cos(ph)*s.A)*1.2;q.scale.y=h;q.position.y=3.2+h/2;q.material.color.setHex(lerpHex(0x4f8fb5,0xd4512d,vac?0:clamp(.5-.5*Math.cos(ph)*s.A*1.2,0,1)));}
    vt.set(vac?'No air, no sound':s.f*100+' Hz');
   },
   readout:function(){
    var v=V(),f=s.f*100,l=v?v/f:0;
    return rows([['Medium',s.med.split(' ')[0]],['Speed of sound',v?v+' m/s':'none, sound cannot travel'],['Frequency',f+' Hz'],['Wavelength',v?l.toFixed(2)+' m':'none'],['Time for one wave',(1000/f).toFixed(1)+' ms'],['Loudness',Math.round(s.A*100)+'%'],['Heard as',f<20?'infrasound':(f>20000?'ultrasound':'audible')]])+
     '<p class="formula">λ = v ÷ f = '+(v||0)+' ÷ '+f+' = '+l.toFixed(2)+' m</p><p class="note">The animation is slowed down. Real sound vibrates hundreds of times a second.</p>';
   }};
 }},

/* PROJECTILE */
{id:'projectile',course:'machines',title:'Projectile motion',
 blurb:'Aim a cannon, change the speed and the planet, and see how far and how high the ball goes.',
 lead:'A thrown ball moves sideways at a steady speed while gravity pulls it down, and the two motions do not affect each other. Together they trace a parabola. For the same speed, 45° gives the longest range, and two angles that add up to 90° land in the same place.',
 steps:['Fire at 45° and 15 m/s. Note the range.','Fire at 30°, then at 60°. They land in the same place.','Switch to the Moon. Gravity is weaker, so the ball flies much further and higher.'],
 parts:[['Cannon','Sets the launch angle.'],['Dotted path','The parabola the ball follows, drawn at equal time steps.'],['Flag','Marks where it lands.'],['Gravity','Pulls the ball down at the same rate, whatever its sideways speed.']],
 maths:'<p>Horizontal speed stays <strong>v cos θ</strong>. Vertical speed starts at <strong>v sin θ</strong> and changes by g every second.</p><p>Range <strong>R = v² sin 2θ ÷ g</strong>. Greatest height <strong>H = v² sin² θ ÷ 2g</strong>. Flight time <strong>T = 2 v sin θ ÷ g</strong>.</p>',
 cam:{r:17,theta:0,phi:1.2,target:[0,3,0]},
 init:function(){return {ang:45,v:15,pl:'Earth 9.8',fire:true};},
 controls:[
  {type:'range',key:'ang',label:'Launch angle',min:10,max:80,step:5,fmt:function(v){return v+'°';}},
  {type:'range',key:'v',label:'Launch speed',min:5,max:25,step:1,fmt:function(v){return v+' m/s';}},
  {type:'choice',key:'pl',label:'Planet',options:['Earth 9.8','Moon 1.6','Mars 3.7']},
  {type:'buttons',label:'Action',buttons:[{label:'Fire',action:function(s){s.fire=true;}}]}],
 build:function(g,s){
  put(g,Bx(18,.3,5,mat(0xc9b88a)),0,-.15,0);
  var cg=new THREE.Group();cg.position.set(-7,.45,0);g.add(cg);put(g,Cy(.5,.5,.5,mat(0x4b5866),16),-7,.25,0);
  var barrel=Cy(.24,.32,1.8,mat(0x2b3b4a),16);barrel.rotation.z=-Math.PI/2;barrel.position.x=.8;cg.add(barrel);
  var ball=Sp(.3,mat(0xd4512d));g.add(ball);var dots=[],i;for(i=0;i<24;i++){var d=Sp(.09,mat(0x8b97a3));g.add(d);dots.push(d);}
  var pole=Cy(.05,.05,1.6,mat(0x4b5866),8),flag=Bx(.8,.5,.06,mat(0xd4512d));g.add(pole);g.add(flag);
  tag(g,'cannon',-7,1.8,0);var tf=tag(g,'lands here',0,0,0),vt=vtag(g,0,0,0),t=0;
  function G(){return parseFloat(s.pl.split(' ')[1]);}
  function calc(){var th=s.ang*Math.PI/180,gg=G(),v=s.v,R=v*v*Math.sin(2*th)/gg,H=v*v*Math.pow(Math.sin(th),2)/(2*gg),T=2*v*Math.sin(th)/gg,sc=Math.min(12/R,7/H);return {th:th,g:gg,v:v,R:R,H:H,T:T,sc:sc};}
  return {
   update:function(dt){
    var c=calc();if(s.fire){t=0;s.fire=false;}
    t=Math.min(1,t+dt/3.5);cg.rotation.z=c.th;
    function pos(u){var tau=u*c.T;return [-7+c.v*Math.cos(c.th)*tau*c.sc,.45+(c.v*Math.sin(c.th)*tau-.5*c.g*tau*tau)*c.sc];}
    var i,p;
    for(i=0;i<24;i++){p=pos((i+1)/25);dots[i].position.set(p[0],Math.max(.12,p[1]),0);}
    p=pos(t);ball.position.set(p[0],Math.max(.3,p[1]),0);
    var e=pos(1);pole.position.set(e[0],.8,0);flag.position.set(e[0]+.4,1.3,0);tf.position.set(e[0],2.3,0);
    vt.m.position.set(ball.position.x,ball.position.y+.8,0);vt.set(c.R.toFixed(1)+' m range');
   },
   readout:function(){
    var c=calc();
    return rows([['Range',c.R.toFixed(1)+' m'],['Greatest height',c.H.toFixed(1)+' m'],['Flight time',c.T.toFixed(2)+' s'],['Gravity',c.g+' m/s²'],['Same range at',(90-s.ang)+'°'],['Longest range at','45°']])+
     '<p class="formula">R = v² sin 2θ ÷ g = '+c.v+'² × '+Math.sin(2*c.th).toFixed(2)+' ÷ '+c.g+' = '+c.R.toFixed(1)+' m</p><p class="note">The flight is replayed over about 3.5 seconds whatever its real time, and the scale changes to fit the screen.</p>';
   }};
 }}

);
