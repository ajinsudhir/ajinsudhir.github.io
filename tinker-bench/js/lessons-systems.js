'use strict';
/* lessons-systems.js: how backend systems stay fast. Connection pooling, caching, load balancing,
   streaming and message queues. Each model is deliberately simple, so the cause and effect is easy to see. */

LESSONS.push(

/* CONNECTION POOLING */
{id:'pool',course:'computing',title:'Connection pooling',
 blurb:'Opening a database connection is slow. A pool keeps a few open and lends them out.',
 lead:'Before an app can run a query it must open a connection: a network handshake, encryption and a login. That can take far longer than the query itself. A connection pool opens a few connections once and lends them to each request. Too few and requests queue. Too many and the database refuses them.',
 steps:['Start with "New connection each time" at 60 requests a second. See the latency and the number of open connections.','Switch to Pooled with 4 connections. Latency drops to little more than the query time.','Raise the load until the pool saturates, then add connections. Go past the database limit of 10 and see what happens.'],
 parts:[['App','The servers sending queries. Each request needs a connection.'],['Pool','A set of connections kept open and reused. Teal means idle, gold means busy.'],['Database','Accepts at most 10 connections at once in this model.'],['Handshake','The time to open a fresh connection: TCP, TLS and login.']],
 maths:'<p>Every request uses a connection for a time W. With <strong>λ</strong> requests a second, the connections in use at once follow <strong>Little\'s law: L = λ × W</strong>.</p><p>Without a pool, W = open time + query time. With a pool, W is just the query time, and capacity is <strong>pool size ÷ query time</strong>.</p><p>Utilisation <strong>ρ = λ × query ÷ pool size</strong>. Waiting grows sharply as ρ nears 1, so latency is roughly query ÷ (1 − ρ).</p>',
 cam:{r:15,theta:.3,phi:1.0,target:[0,1,0]},
 init:function(){return {mode:'Pooled',size:4,rps:60,qms:10,open:40};},
 controls:[
  {type:'choice',key:'mode',label:'How connections are used',options:['New connection each time','Pooled']},
  {type:'range',key:'size',label:'Pool size',min:1,max:12,step:1,fmt:function(v){return v+(v===1?' connection':' connections');}},
  {type:'range',key:'rps',label:'Requests per second',min:5,max:300,step:5,fmt:function(v){return v+' / s';}},
  {type:'range',key:'qms',label:'Query time',min:2,max:50,step:1,fmt:function(v){return v+' ms';}},
  {type:'range',key:'open',label:'Time to open a connection',min:10,max:120,step:5,fmt:function(v){return v+' ms';}}],
 build:function(g,s){
  var DBMAX=10,N=12,i;
  put(g,Bx(19,.3,6.4,mat(0xc9b88a)),0,-.15,0);
  var cm=[];
  for(i=0;i<4;i++){var m=mat(0x4f8fb5);put(g,Bx(1.2,1.2,1.2,m),-8,.6,-2.2+i*1.47);cm.push(m);}
  put(g,Bx(1.6,.2,6,mat(0x4b5866)),-7.8,.1,0);
  put(g,Bx(7.6,.3,3.6,mat(0x3a4a5e)),-.5,.15,0);
  var cyl=[],cm2=[];
  for(i=0;i<N;i++){var mm=mat(0x9fb0ab,{transparent:true,opacity:.35});var c=Cy(.4,.4,1.3,mm,20);c.position.set(-3.3+(i%6)*1.3,.9,(i<6?-.85:.85));g.add(c);cyl.push(c);cm2.push(mm);}
  var dbM=mat(0x7d5ba6);for(i=0;i<3;i++)put(g,Cy(1.4,1.4,.65,dbM,32),7.4,.4+i*.75,0);
  var lim=put(g,Bx(.15,2.2,3,mat(0xd4512d)),5.3,1.1,0);lim.visible=true;
  tag(g,'app servers',-8,2.2,0);tag(g,'connection pool',-.5,2.4,0);tag(g,'database',7.4,3.1,0);tag(g,'limit '+DBMAX,5.3,2.6,0);
  var vt=vtag(g,-.5,3.3,0),vt2=vtag(g,7.4,3.9,0);
  var fa=new Flow(g,[[-7.2,.9,-.4],[-4,.9,-.4]],12,0xe5a93a,.1),fb=new Flow(g,[[3.8,.9,.3],[6.2,.9,.3]],12,0x7fe0ff,.1);
  wire(g,[[-7.2,.5,0],[-4,.5,0]],.05,mat(0x8b97a3));wire(g,[[3.8,.5,0],[6.2,.5,0]],.05,mat(0x8b97a3));
  function calc(){
   var Q=s.qms,O=s.open,lam=s.rps,r={};
   if(s.mode==='Pooled'){
    var eff=Math.min(s.size,DBMAX);r.cap=eff/Q*1000;r.rho=lam*Q/1000/eff;
    r.lat=r.rho<.97?Q/(1-r.rho):1000;r.thr=Math.min(lam,r.cap);r.open=eff;r.busy=Math.min(eff,r.rho*eff);r.over=s.size>DBMAX;r.sat=r.rho>=.97;
   }else{
    var W=O+Q,dem=lam*W/1000;r.cap=DBMAX/W*1000;r.lat=W;r.thr=dem<=DBMAX?lam:lam*DBMAX/dem;r.open=Math.min(DBMAX,dem);r.busy=r.open;r.rho=dem/DBMAX;r.sat=dem>DBMAX;r.over=false;r.dem=dem;
   }
   return r;
  }
  function fl(ms){return ms>=1000?'over 1 s':(ms<10?ms.toFixed(1):Math.round(ms))+' ms';}
  var lit=[];for(i=0;i<N;i++)lit.push(0);
  return {
   update:function(dt){
    var c=calc(),pooled=s.mode==='Pooled',show=pooled?Math.min(s.size,DBMAX):Math.ceil(c.open-.001);
    for(var i=0;i<N;i++){
     var on=i<show,bz=on&&i<Math.round(c.busy+.01);
     lit[i]=ease(lit[i],bz?1:0,dt,10);
     cm2[i].opacity=ease(cm2[i].opacity,on?1:(pooled&&i<s.size?.9:.3),dt,10);
     cm2[i].color.setHex(on?lerpHex(pooled?0x2a9d8f:0xd4512d,0xe5a93a,lit[i]):(pooled&&i<s.size?0xd4512d:0x9fb0ab));
    }
    var sp=1+4*clamp(c.thr/300,0,1);fa.update(dt,sp,true);fb.update(dt,sp,c.thr>0);
    for(i=0;i<4;i++)cm[i].color.setHex(c.sat?lerpHex(0x4f8fb5,0xd4512d,.7):0x4f8fb5);
    vt.set(fl(c.lat));vt2.set(Math.round(c.open)+' / '+DBMAX+' open');
   },
   readout:function(){
    var c=calc(),pooled=s.mode==='Pooled';
    var st=pooled?(c.sat?'Pool saturated: requests queue and time out':(c.over?'Pool larger than the database limit: extra connections refused':'Healthy')):(c.sat?'Database refusing connections':'Works, but every request pays the handshake');
    return rows([['Latency per request',fl(c.lat),c.lat>200?'bad':''],['Throughput',Math.round(c.thr)+' req/s',c.thr<s.rps?'bad':''],['Most it can handle',Math.round(c.cap)+' req/s'],['Connections open at the database',Math.round(c.open*10)/10+' of '+DBMAX],['Status',st,c.sat||c.over?'bad':'good']])+
     '<p class="formula">'+(pooled?'ρ = '+s.rps+' × '+s.qms+' ÷ ('+Math.min(s.size,DBMAX)+' × 1000) = '+c.rho.toFixed(2):'In use = '+s.rps+' × ('+s.open+' + '+s.qms+') ÷ 1000 = '+c.dem.toFixed(1)+' connections')+'</p>'+
     '<p class="note">'+(pooled?'The pool pays the handshake once. Past ρ = 1 more requests arrive than the pool can serve, so the line grows.':'Each request opens, uses and closes its own connection, so most of the time goes on the handshake.')+'</p>';
   }};
 }},

/* CACHING */
{id:'cache',course:'computing',title:'Caching',
 blurb:'Keep popular answers close. See hit ratio, speed, database load and stale data.',
 lead:'A cache keeps copies of answers that are asked for often, so most requests never reach the slow database. How well it works depends on how big it is and on how uneven the traffic is. A time-to-live (TTL) keeps answers fresh by throwing copies away, at the cost of more misses.',
 steps:['Set the cache to 0 and watch every request travel to the database.','Raise the cache to 20 items of 100 with skewed traffic. The hit ratio jumps well above 20%.','Switch to Even traffic and see the same cache barely help. Then press Flush cache and watch it warm up.'],
 parts:[['App','Sends requests for items. Green dots are hits, red dots are misses.'],['Cache','Fast memory holding recent answers. Each shelf slot holds 5 of the 100 items.'],['Database','The slow source of truth. Slower, and easily overloaded.'],['TTL','How long a copy may be used before it is thrown away and fetched again.']],
 maths:'<p><strong>Hit ratio</strong> is the share of requests answered by the cache. With skewed (Zipf) traffic, item k is asked for in proportion to 1 ÷ k, so a few items take most of the traffic. A cache holding the top K items hits about <strong>H(K) ÷ H(100)</strong> of requests, where H(n) = 1 + ½ + ⅓ + … + 1/n.</p><p><strong>Average time = hit × 1 ms + miss × 81 ms.</strong> Database load = miss ratio × requests per second.</p><p>A shorter TTL gives fresher data but forces re-fetching, so the model scales hits by TTL ÷ (TTL + 5 s).</p>',
 cam:{r:15,theta:.3,phi:1.0,target:[0,1,0]},
 init:function(){return {size:20,pop:'Skewed (a few hot items)',ttl:30,rps:600,warm:1,flush:false};},
 controls:[
  {type:'range',key:'size',label:'Cache size (of 100 items)',min:0,max:50,step:5,fmt:function(v){return v+' items';}},
  {type:'choice',key:'pop',label:'Traffic',options:['Skewed (a few hot items)','Even (all items alike)']},
  {type:'range',key:'ttl',label:'Time to live (TTL)',min:1,max:120,step:1,fmt:function(v){return v+' s';}},
  {type:'range',key:'rps',label:'Requests per second',min:100,max:2000,step:100,fmt:function(v){return v+' / s';}},
  {type:'buttons',buttons:[{label:'Flush cache',action:function(s){s.flush=true;}}]}],
 build:function(g,s){
  var DBCAP=400,i,j;
  put(g,Bx(19,.3,6.4,mat(0xc9b88a)),0,-.15,0);
  put(g,Bx(1.4,1.4,1.4,mat(0x4f8fb5)),-8,.7,0);
  put(g,Bx(5.2,.3,3.2,mat(0x3a4a5e)),-1.6,.15,0);
  var slots=[],sm=[];
  for(i=0;i<10;i++){var m=mat(0xcfd8d4);var b=Bx(.85,.85,.85,m);b.position.set(-3.5+(i%5)*1.0,.7+Math.floor(i/5)*.95,0);g.add(b);slots.push(b);sm.push(m);}
  var dbM=mat(0x7d5ba6);for(i=0;i<3;i++)put(g,Cy(1.4,1.4,.65,dbM,32),7.2,.4+i*.75,0);
  tag(g,'app',-8,2.2,0);tag(g,'cache',-1.6,3.1,0);tag(g,'database',7.2,3.1,0);
  var vt=vtag(g,-1.6,3.9,0),vt2=vtag(g,7.2,3.9,0);
  var C=[-7,1,0],K=[-4.2,1,0],D=[5.8,1,0],hitP=makePath([C,K,C]),missP=makePath([C,K,D,K,C]);
  var N=14,pk=[],gm=mat(0x2fb36a),rm=mat(0xd4512d);
  for(i=0;i<N;i++){var p={m:Bx(.38,.3,.3,gm),t:i/N,hit:true};p.m.visible=false;g.add(p.m);pk.push(p);}
  function calc(){
   var K2=s.size,tot=0,top=0,r={};
   for(j=1;j<=100;j++){var w=s.pop.indexOf('Skewed')===0?1/j:1;tot+=w;if(j<=K2)top+=w;}
   r.h0=top/tot;r.h=r.h0*s.ttl/(s.ttl+5)*s.warm;
   r.lat=r.h*1+(1-r.h)*81;r.db=(1-r.h)*s.rps;r.over=r.db>DBCAP;
   r.stale=Math.min(1,s.ttl/60)*r.h;
   return r;
  }
  return {
   update:function(dt){
    if(s.flush){s.warm=0;s.flush=false;}
    if(dt>0)s.warm=Math.min(1,s.warm+dt/6);
    var c=calc(),k;
    for(k=0;k<10;k++){var on=k<s.size/5*s.warm;sm[k].color.setHex(on?0x2fb36a:0xcfd8d4);slots[k].scale.y=ease(slots[k].scale.y,on?1:.6,dt,10);}
    var sp=2.2+2*clamp(s.rps/2000,0,1);
    for(k=0;k<N;k++){
     var p=pk[k],path=p.hit?hitP:missP;
     if(dt>0){p.t+=sp*dt/path.len;if(p.t>=1){p.t-=1;p.hit=Math.random()<c.h;}}
     path=p.hit?hitP:missP;p.m.visible=true;p.m.position.copy(path.at(p.t));p.m.material=p.hit?gm:rm;
    }
    vt.set(Math.round(c.h*100)+' % hits');vt2.set(Math.round(c.db)+' req/s');
   },
   readout:function(){
    var c=calc();
    return rows([['Hit ratio',Math.round(c.h*100)+' %'+(s.warm<1?' (warming up)':''),c.h<.3?'bad':'good'],['Average response',c.lat.toFixed(1)+' ms'],['Reaches the database',Math.round(c.db)+' req/s of '+DBCAP,c.over?'bad':''],['Outdated answers served',Math.round(c.stale*100)+' % of requests',c.stale>.25?'bad':''],['Database',c.over?'Overloaded: queries time out':'Coping',c.over?'bad':'good']])+
     '<p class="formula">Average = '+c.h.toFixed(2)+' × 1 + '+(1-c.h).toFixed(2)+' × 81 = '+c.lat.toFixed(1)+' ms</p>'+
     '<p class="note">Skewed traffic is why caches pay off: the hot few items stay in. With even traffic the cache needs to hold nearly everything to help.</p>';
   }};
 }},

/* LOAD BALANCING */
{id:'lb',course:'computing',title:'Load balancing',
 blurb:'Spread requests over four servers. Compare strategies, break a server and test health checks.',
 lead:'A load balancer sits in front of several servers and decides where each request goes. Round robin deals them out in turn. Least connections picks the least busy. Sticky routing keeps a user on one server, which can leave it overloaded. Health checks let the balancer stop sending requests to a server that has failed.',
 steps:['Keep Round robin at 100 requests a second. Every server takes a quarter.','Click a server to take it down with health checks off. A quarter of requests now fail.','Turn health checks on, then make one server slow and compare Round robin with Least connections.'],
 parts:[['Clients','Users sending requests. One of them is far busier than the rest.'],['Load balancer','Chooses a server for each request using the selected strategy.'],['Servers','Each handles up to 40 requests a second. A slow server manages 15. Boxes on top are waiting requests.'],['Health check','Lets the balancer notice a dead server and skip it.']],
 maths:'<p>A server with capacity μ and arriving load λ has utilisation <strong>ρ = λ ÷ μ</strong>. Above 1 its queue grows without limit.</p><p>Round robin gives every server λ ÷ n, so it overloads a slow server. <strong>Least connections</strong> sends more to servers that clear their queue faster, so it adapts to speed. <strong>Sticky (hash of client)</strong> sends a given client always to the same server, so one heavy client loads one server.</p>',
 cam:{r:16,theta:.35,phi:1.0,target:[0,1,0]},
 init:function(){return {algo:'Round robin',rps:100,health:false,slow:false,f0:false,f1:false,f2:false,f3:false};},
 controls:[
  {type:'choice',key:'algo',label:'Strategy',options:['Round robin','Random','Least connections','Sticky (by client)']},
  {type:'range',key:'rps',label:'Requests per second',min:20,max:200,step:10,fmt:function(v){return v+' / s';}},
  {type:'toggle',group:'Problems and protection',key:'health',label:'Health checks on'},
  {type:'toggle',key:'slow',label:'Server 2 is slow'},
  {type:'toggle',key:'f0',label:'Server 1 down'},{type:'toggle',key:'f1',label:'Server 2 down'},{type:'toggle',key:'f2',label:'Server 3 down'},{type:'toggle',key:'f3',label:'Server 4 down'}],
 build:function(g,s){
  var i,Z=[-2.4,-.8,.8,2.4],MU=40,CW=[4,1,1,1,1,1];
  put(g,Bx(19,.3,6.6,mat(0xc9b88a)),0,-.15,0);
  for(i=0;i<6;i++)put(g,Bx(.9,.9,.9,mat(i===0?0xd4512d:0x4f8fb5)),-8.2,.45,-2.5+i);
  put(g,Bx(2.2,1.6,3.2,mat(0x2a9d8f)),-3,.8,0);
  var sv=[],sm=[],qb=[],qm=[];
  for(i=0;i<4;i++){
   (function(i){
    var m=mat(0x5a6877);sm.push(m);var b=Bx(2.2,1.2,1.2,m);b.position.set(5.5,.6,Z[i]);g.add(b);sv.push(b);
    hitbox(g,2.4,1.6,1.4,5.5,.8,Z[i],'f'+i);
    var col=[];for(var k=0;k<8;k++){var mq=mat(0xe5a93a);var q=Bx(.4,.3,.4,mq);q.position.set(4.7+(k%4)*.45,1.45+Math.floor(k/4)*.35,Z[i]);q.visible=false;g.add(q);col.push({m:q,mt:mq});}
    qb.push(col);
    tag(g,'server '+(i+1),5.5,2.9-(i%2)*.0,Z[i]);
   })(i);
  }
  tag(g,'clients',-8.2,1.9,0);tag(g,'load balancer',-3,2.5,0);
  var vt=vtag(g,-3,3.3,0);
  var inLn=wire(g,[[-7.5,.5,0],[-4.2,.5,0]],.05,mat(0x8b97a3));
  for(i=0;i<4;i++)wire(g,[[-1.9,.5,0],[1.5,.5,Z[i]],[4.3,.5,Z[i]]],.04,mat(0x8b97a3));
  var pu=[],NP=16;for(i=0;i<NP;i++){var m=Bx(.3,.3,.3,mat(0xe5a93a));m.visible=false;g.add(m);pu.push({m:m,t:1,i:0});}
  var st={q:[0,0,0,0],acc:0,rr:0,ar:[0,0,0,0],err:0,ok:0,lcp:0};
  function dead(i){return !!s['f'+i];}
  function mu(i){return i===1&&s.slow?15:MU;}
  function pick(){
   var alive=[],i;for(i=0;i<4;i++)if(!s.health||!dead(i))alive.push(i);
   if(!alive.length)return -1;
   if(s.algo==='Round robin'){var k=alive[st.rr%alive.length];st.rr++;return k;}
   if(s.algo==='Random')return alive[Math.floor(Math.random()*alive.length)];
   if(s.algo==='Least connections'){var b=alive[0];alive.forEach(function(a,n){if(st.q[a]<st.q[b]-.001)b=a;});if(alive.every(function(a){return Math.abs(st.q[a]-st.q[b])<.5;})){b=alive[st.lcp%alive.length];st.lcp++;}return b;}
   var tot=CW.reduce(function(a,b){return a+b;},0),r=Math.random()*tot,c=0;for(i=0;i<CW.length;i++){c+=CW[i];if(r<c)break;}
   i=Math.min(i,5);var h=i%4;
   if(s.health&&dead(h)){for(var d=1;d<4;d++){if(!dead((h+d)%4)){h=(h+d)%4;break;}}}
   return h;
  }
  function step(dt){
   var cnt=[0,0,0,0],lost=0,tot=0,i;
   st.acc+=s.rps*dt;
   while(st.acc>=1){
    st.acc-=1;tot++;var t=pick();
    if(t<0||dead(t)){lost++;continue;}
    if(st.q[t]>=60){lost++;continue;}
    st.q[t]+=1;cnt[t]++;
    for(i=0;i<NP;i++)if(pu[i].t>=1){pu[i].t=0;pu[i].i=t;pu[i].m.visible=true;break;}
   }
   for(i=0;i<4;i++){if(!dead(i))st.q[i]=Math.max(0,st.q[i]-mu(i)*dt);else st.q[i]=0;}
   if(dt>0){var k=Math.min(1,dt*2);for(i=0;i<4;i++)st.ar[i]+=(cnt[i]/dt-st.ar[i])*k;st.err+=((tot?lost/dt:0)-st.err)*k;st.ok+=((s.rps-(tot?lost/dt:0))-st.ok)*k;}
  }
  return {
   update:function(dt){
    if(dt>0)step(dt);else step(0);
    var i,k;
    for(i=0;i<4;i++){
     var u=dead(i)?2:clamp(st.ar[i]/mu(i),0,2);
     sm[i].color.setHex(dead(i)?0x3a2a2a:lerpHex(0x5a6877,u>1?0xd4512d:0x2fb36a,clamp(u,0,1)*.9+(u>1?.1:0)));
     var show=Math.min(8,Math.round(st.q[i]/2));
     for(k=0;k<8;k++){qb[i][k].m.visible=k<show;qb[i][k].mt.color.setHex(st.q[i]>20?0xd4512d:0xe5a93a);}
    }
    for(i=0;i<NP;i++){var p=pu[i];if(p.t<1){p.t=Math.min(1,p.t+dt*3.2);var f=p.t,zt=Z[p.i];p.m.position.set(-1.9+f*6.2,.7,zt*f);if(p.t>=1)p.m.visible=false;}}
    vt.set(st.err>1?Math.round(st.err/Math.max(1,s.rps)*100)+' % failing':'all served');
   },
   readout:function(){
    var rw=[],i;
    for(i=0;i<4;i++){var u=st.ar[i]/mu(i);rw.push(['Server '+(i+1)+(s.slow&&i===1?' (slow)':''),dead(i)?'down':Math.round(st.ar[i])+' req/s · '+Math.round(u*100)+' % busy',dead(i)||u>1?'bad':'']);}
    var pct=Math.round(st.err/Math.max(1,s.rps)*100);
    rw.push(['Failed requests',pct+' %',pct>0?'bad':'good']);
    var wmax=Math.max.apply(null,[0,1,2,3].map(function(i){return dead(i)?0:st.q[i]/mu(i);}));
    rw.push(['Longest queue wait',Math.round(wmax*1000)+' ms',wmax>.5?'bad':'']);
    return rows(rw)+'<p class="note">'+([0,1,2,3].some(dead)?(s.health?'Health checks are on, so a dead server is skipped. ':'Health checks are off, so requests keep going to a dead server and fail. '):'')+' Busy % is the load against a capacity of '+MU+' req/s per server (15 when slow).</p>';
   }};
 }},

/* STREAMING */
{id:'stream',course:'computing',title:'Streaming and buffering',
 blurb:'Watch a video buffer fill and drain. See why it stalls and how adaptive quality helps.',
 lead:'Streaming plays a video while it is still arriving. The player keeps a buffer of seconds of video. As long as the network delivers video faster than it plays, the buffer fills. If the network falls behind, the buffer drains and the picture freezes while it refills. Adaptive streaming lowers the quality when the network is poor so it never runs dry.',
 steps:['Pick 1080p (5 Mbps) at 8 Mbps. The buffer fills and playback is smooth.','Press Network dip. The network falls to 0.5 Mbps for 20 s, so a fixed 1080p stream drains and stalls.','Switch to Adaptive and dip again. The quality drops, but the video keeps playing.'],
 parts:[['Server','Holds the video and sends it in small chunks.'],['Network','Its speed in megabits a second is your bandwidth.'],['Buffer','Seconds of video already downloaded. The tank holds at most 15 s.'],['Screen','Plays when the buffer has at least 3 s. Red means stalled.']],
 maths:'<p>A video at bitrate <strong>b</strong> Mbps needs b megabits for each second of playback. At bandwidth <strong>B</strong> the buffer changes by <strong>(B ÷ b − 1)</strong> seconds every second while playing.</p><p>If B &lt; b the buffer drains and the video stalls when it reaches zero. Adaptive streaming picks the highest bitrate that fits within about 80% of the measured bandwidth.</p><p>Downloading first needs <strong>duration × b ÷ B</strong> seconds of waiting before it plays.</p>',
 cam:{r:15,theta:.3,phi:1.0,target:[0,1.4,0]},
 init:function(){return {bw:8,q:'1080p (5 Mbps)',mode:'Stream',dip:0,buf:0,play:false,pos:0,started:false,stalls:0,wait:0,dl:0,reset:true,t:0};},
 controls:[
  {type:'choice',key:'mode',label:'How it is delivered',options:['Stream','Download first']},
  {type:'choice',key:'q',label:'Quality',options:['Adaptive','1080p (5 Mbps)','720p (2.5 Mbps)','480p (1 Mbps)']},
  {type:'range',key:'bw',label:'Network speed',min:.5,max:12,step:.5,fmt:function(v){return v+' Mbps';}},
  {type:'buttons',buttons:[{label:'Network dip (20 s)',action:function(s){s.dip=20;}},{label:'Restart video',action:function(s){s.reset=true;}}]}],
 build:function(g,s){
  var BR={'1080p (5 Mbps)':5,'720p (2.5 Mbps)':2.5,'480p (1 Mbps)':1},LEVELS=[5,2.5,1,.4],DUR=120,MAXB=15,i;
  put(g,Bx(19,.3,6,mat(0xc9b88a)),0,-.15,0);
  put(g,Bx(2.4,2.4,2,mat(0x4b5866)),-7.5,1.2,0);for(i=0;i<3;i++)put(g,Bx(1.9,.2,1.5,mat(0x8b97a3)),-7.5,.6+i*.6,.4);
  var tk=put(g,Bx(2.8,3.6,2.2,glass(0xbfd8ea,.25)),-.5,1.8,0);
  var lq=mat(0x4f8fb5,{transparent:true,opacity:.85}),liq=Bx(2.5,1,1.9,lq);liq.position.set(-.5,.3,0);g.add(liq);
  put(g,Bx(3.1,.15,2.5,mat(0x4b5866)),-.5,.08,0);
  var bz=mat(0x2b3b4a),scr=mat(0x1c2b26,{emissive:0x000000,emissiveIntensity:1});
  put(g,Bx(4.4,3.1,.4,bz),6.4,2.0,0);put(g,Bx(.4,.8,.4,bz),6.4,.4,0);put(g,Bx(1.6,.15,1.2,bz),6.4,.08,0);
  var face=Bx(3.8,2.5,.12,scr);face.position.set(6.4,2.0,.28);g.add(face);
  var bar=Bx(3.6,.18,.14,mat(0xe5a93a));bar.position.set(6.4,.88,.36);g.add(bar);
  tag(g,'server',-7.5,3.1,0);tag(g,'buffer',-.5,4.2,0);tag(g,'screen',6.4,4.1,0);
  var vt=vtag(g,-.5,5,0),vt2=vtag(g,6.4,4.9,0);
  wire(g,[[-6.2,.9,0],[-2.1,.9,0]],.07,mat(0x8b97a3));wire(g,[[1.1,.9,0],[4.1,.9,0]],.07,mat(0x8b97a3));
  var fa=new Flow(g,[[-6.2,.9,0],[-2.1,.9,0]],10,0x7fe0ff,.11),fb=new Flow(g,[[1.1,.9,0],[4.1,.9,0]],8,0xe5a93a,.11);
  function eff(){return s.dip>0?Math.min(s.bw,.5):s.bw;}
  function br(){if(s.q==='Adaptive'){var e=eff()*.8,k;for(k=0;k<LEVELS.length;k++)if(LEVELS[k]<=e)return LEVELS[k];return LEVELS[LEVELS.length-1];}return BR[s.q];}
  function step(dt){
   if(s.reset){s.buf=0;s.play=false;s.pos=0;s.started=false;s.stalls=0;s.wait=0;s.dl=0;s.reset=false;s.t=0;}
   if(dt<=0)return;
   s.t+=dt;if(s.dip>0)s.dip=Math.max(0,s.dip-dt);
   var e=eff(),b=br();
   if(s.mode==='Stream'){
    if(!s.play){s.buf=Math.min(MAXB,s.buf+e/b*dt);if(s.buf>=3){s.play=true;if(!s.started){s.started=true;s.wait=s.t;}}}
    else{
     var rate=e/b;s.buf+=(s.buf>=MAXB&&rate>1?0:(rate-1))*dt;s.buf=Math.min(MAXB,s.buf);
     s.pos+=dt;if(s.pos>=DUR){s.pos=0;}
     if(s.buf<=0){s.buf=0;s.play=false;s.stalls++;}
    }
   }else{
    if(s.dl<1){s.dl=Math.min(1,s.dl+e*dt/(DUR*b));s.buf=s.dl*MAXB;if(s.dl>=1){s.play=true;s.started=true;s.wait=s.t;}}
    else{s.pos+=dt;if(s.pos>=DUR)s.pos=0;}
   }
  }
  return {
   update:function(dt){
    step(dt);
    var f=clamp(s.buf/MAXB,0,1);
    liq.scale.y=Math.max(.02,f*3.2);liq.position.y=.2+liq.scale.y*.5;
    lq.color.setHex(s.play||s.mode!=='Stream'?0x4f8fb5:0xd4512d);
    var st=s.play,lit=st?0x8fd6f2:(s.started||s.t>0?0xd4512d:0x1c2b26);
    scr.color.setHex(lit);scr.emissive.setHex(lit);scr.emissiveIntensity=st?.55:.8;
    bar.scale.x=Math.max(.01,s.pos/DUR);bar.position.x=6.4-1.8*(1-bar.scale.x);
    var e=eff(),b=br();
    fa.update(dt,1+3*clamp(e/12,0,1),true);fb.update(dt,2.4,st);
    vt.set(s.mode==='Stream'?s.buf.toFixed(1)+' s buffered':Math.round(s.dl*100)+' % downloaded');
    vt2.set(st?b+' Mbps video':(s.mode==='Stream'?(s.started?'buffering…':'loading…'):'waiting…'));
   },
   readout:function(){
    var e=eff(),b=br(),rate=e/b,q=s.q==='Adaptive'?'Adaptive (now '+b+' Mbps)':s.q;
    var rw=[['Network',e.toFixed(1)+' Mbps'+(s.dip>0?' (dip)':'')],['Video bitrate',b+' Mbps'],['Quality choice',q],['Network ÷ bitrate',rate.toFixed(2)+'×',rate<1?'bad':'good']];
    if(s.mode==='Stream'){rw.push(['Buffer',s.buf.toFixed(1)+' s of '+MAXB]);rw.push(['Stalls so far',String(s.stalls),s.stalls?'bad':'good']);}
    else rw.push(['Download',Math.round(s.dl*100)+' %']);
    rw.push(['Time to first picture',s.started?s.wait.toFixed(1)+' s':'not yet',s.wait>10?'bad':'']);
    rw.push(['Now',s.play?'Playing':(s.started||s.t>0?'Buffering':'Starting'),s.play?'good':'bad']);
    return rows(rw)+'<p class="formula">Buffer change = ('+e.toFixed(1)+' ÷ '+b+' − 1) = '+(rate-1>=0?'+':'')+(rate-1).toFixed(2)+' s each second</p><p class="note">'+(s.mode==='Stream'?'Streaming starts after about 3 s of video is buffered, instead of waiting for the whole file.':'Downloading first avoids stalls, but you wait for 120 s of video to arrive before it starts.')+'</p>';
   }};
 }},

/* MESSAGE QUEUES */
{id:'queue',course:'computing',title:'Queues and backpressure',
 blurb:'Producers send, workers consume. See what happens when messages arrive faster than they can be handled.',
 lead:'A message queue sits between a service that produces work and workers that do it. It smooths out bursts. But if work arrives faster than the workers can finish it, the queue just grows, and every message waits longer. Backpressure limits the queue and slows the producers instead of letting it grow forever.',
 steps:['Start with 15 messages a second and 4 workers. The queue stays empty.','Raise the rate to 30. Watch the queue grow and the wait time climb.','Switch to Bounded with backpressure. The queue stops at its limit and producers are slowed. Press Burst of 60 to see it absorb a spike.'],
 parts:[['Producers','Services that send messages. They slow down if the queue is full and backpressure is on.'],['Queue','Messages waiting. The belt shows the first 24, boxes turn red as it fills.'],['Workers','Each handles 5 messages a second. Lit workers are busy.'],['Limit','In bounded mode the queue holds at most 40 messages.']],
 maths:'<p>The workers can clear <strong>capacity = workers × 5</strong> messages a second. If the arrival rate λ is above capacity, the queue grows by <strong>(λ − capacity)</strong> messages every second.</p><p>A new message waits about <strong>queue length ÷ capacity</strong> seconds (Little\'s law). With a bounded queue and backpressure the producers are held to the capacity, so waiting stops growing, at the cost of slowing the senders.</p>',
 cam:{r:16,theta:.3,phi:1.0,target:[0,1,0]},
 init:function(){return {rate:15,n:4,mode:'Unbounded queue',depth:0,burst:false,clr:false};},
 controls:[
  {type:'range',key:'rate',label:'Messages sent per second',min:1,max:40,step:1,fmt:function(v){return v+' / s';}},
  {type:'range',key:'n',label:'Workers',min:1,max:6,step:1,fmt:function(v){return v+(v===1?' worker':' workers');}},
  {type:'choice',key:'mode',label:'Queue',options:['Unbounded queue','Bounded (backpressure)']},
  {type:'buttons',buttons:[{label:'Burst of 60',action:function(s){s.burst=true;}},{label:'Empty the queue',action:function(s){s.clr=true;}}]}],
 build:function(g,s){
  var MU=5,LIM=40,NB=24,i;
  put(g,Bx(19,.3,6,mat(0xc9b88a)),0,-.15,0);
  for(i=0;i<3;i++)put(g,Bx(1.1,1.1,1.1,mat(0x4f8fb5)),-8,.55,-1.6+i*1.6);
  put(g,Bx(10.4,.3,2,mat(0x4b5866)),-.6,.15,0);
  var items=[],im=[];
  for(i=0;i<NB;i++){var m=mat(0xe5a93a);var b=Bx(.36,.5,1.2,m);b.position.set(4.3-i*.42,.55,0);b.visible=false;g.add(b);items.push(b);im.push(m);}
  var wk=[],wm=[];
  for(i=0;i<6;i++){var mw=mat(0x5a6877);var w=Bx(1.2,1.2,.9,mw);w.position.set(7.2,.6,-2.4+i*.96);g.add(w);wk.push(w);wm.push(mw);}
  tag(g,'producers',-8,2.2,0);tag(g,'queue',-.6,1.9,0);tag(g,'workers',7.2,2.3,0);
  var vt=vtag(g,-.6,2.8,0),vt2=vtag(g,7.2,3.1,0);
  var fa=new Flow(g,[[-7.2,.9,0],[-5.4,.9,0]],7,0x7fe0ff,.1),fb=new Flow(g,[[4.7,.9,0],[6.4,.9,0]],6,0xe5a93a,.1);
  var served=0,arr=0;
  function calc(){
   var cap=s.n*MU,bounded=s.mode!=='Unbounded queue';
   var full=bounded&&s.depth>=LIM-.01;
   return {cap:cap,bounded:bounded,full:full,wait:s.depth/cap};
  }
  function step(dt){
   if(s.clr){s.depth=0;s.clr=false;}
   if(s.burst){s.depth=Math.min(s.mode==='Unbounded queue'?1e9:LIM,s.depth+60);s.burst=false;}
   if(dt<=0)return;
   var cap=s.n*MU,bounded=s.mode!=='Unbounded queue';
   var a=s.rate;if(bounded&&s.depth>=LIM-.01)a=Math.min(s.rate,cap);
   var sv=(s.depth>0.001||a>cap)?cap:a;
   s.depth=Math.max(0,s.depth+(a-sv)*dt);if(bounded)s.depth=Math.min(LIM,s.depth);
   var k=Math.min(1,dt*2);arr+=(a-arr)*k;served+=(sv-served)*k;
  }
  return {
   update:function(dt){
    step(dt);
    var c=calc(),i,vis=Math.min(NB,Math.ceil(s.depth-.001));
    for(i=0;i<NB;i++){items[i].visible=i<vis;im[i].color.setHex(s.depth>LIM*.75||(!c.bounded&&s.depth>20)?0xd4512d:0xe5a93a);}
    var busy=Math.min(s.n,Math.ceil(served/MU-.01));
    for(i=0;i<6;i++){wk[i].visible=i<s.n;wm[i].color.setHex(i<busy?0xe5a93a:0x5a6877);}
    fa.update(dt,1+3*clamp(arr/40,0,1),true);fb.update(dt,1+3*clamp(served/30,0,1),served>.5);
    vt.set(Math.round(s.depth)+(c.bounded?' / '+LIM:'')+' queued');vt2.set(Math.round(served)+' / s done');
   },
   readout:function(){
    var c=calc(),slow=c.bounded&&s.rate>arr+.5?Math.round((1-arr/s.rate)*100):0;
    var st=s.rate<=c.cap?'Keeping up':(c.bounded?'Producers are being slowed':'Queue growing without limit');
    return rows([['Workers can clear',c.cap+' msg/s'],['Messages arriving',Math.round(arr)+' msg/s'],['Messages done',Math.round(served)+' msg/s'],['Queue length',Math.round(s.depth)+(c.bounded?' of '+LIM:''),s.depth>20?'bad':''],['Wait for a new message',c.wait<10?c.wait.toFixed(1)+' s':Math.round(c.wait)+' s',c.wait>2?'bad':'good'],['Producers slowed',slow+' %',slow?'bad':''],['Status',st,s.rate>c.cap?'bad':'good']])+
     '<p class="formula">Queue changes by ('+Math.round(arr)+' − '+Math.round(served)+') per second · wait = '+Math.round(s.depth)+' ÷ '+c.cap+' = '+c.wait.toFixed(1)+' s</p>'+
     '<p class="note">'+(c.bounded?'The queue is held at '+LIM+'. Messages are not lost, but senders have to wait their turn.':'There is no limit, so a long burst can fill memory and every message waits longer and longer.')+'</p>';
   }};
 }}

);
