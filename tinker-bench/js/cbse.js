'use strict';
/* cbse.js: a level-by-level map from pre-primary to Class XII (CBSE, ICSE/ISC) or PYP to DP (IB) to the lessons in this site.
   The topics are written as broad ideas, so one list serves every board; only the level names and groupings change.
   Each topic is "Topic name|lessonId". A topic with no lesson id has no lesson yet.
   The topics follow the syllabus in broad terms. Chapter names and order change between editions,
   so students should check them against their own textbook. */
var CBSE_BANDS=['All','Pre-primary','Classes I–V','Classes VI–VIII','Classes IX–X','Classes XI–XII'];
var CBSE_SUBJECTS=['Physics','Chemistry','Agriculture','Finance','History','Computers'];
var CBSE=[
{c:'LKG',b:'Pre-primary',s:{
 Physics:['Light and dark: day and night|seasons','Heavy and light things|float','Hot and cold|states','Push and pull|lever','Sounds we hear|sound'],
 Chemistry:['Solid and liquid: ice and water|states'],
 Agriculture:['Plants need sun and water|crop','Seeds and sprouts|crop']}},
{c:'UKG',b:'Pre-primary',s:{
 Physics:['Sink and float|float','Magnets: stick or not|electromag','Day and night|seasons','Switching a lamp on and off|led','Shadows and light|reflect'],
 Chemistry:['Melting and freezing|states'],
 Agriculture:['How a plant grows|crop','Where our food comes from|crop','Rain and the water we drink|cycle'],
 Finance:['Saving in a piggy bank|compound']}},
{c:'Class I',b:'Classes I–V',s:{
 Physics:['Pushing and pulling|lever','Light from the Sun and lamps|reflect','Things that float|float','Sounds around us|sound','Seasons and weather|seasons'],
 Chemistry:['Water in three forms|states'],
 Agriculture:['Plants around us|crop','Water: sources and uses|cycle']}},
{c:'Class II',b:'Classes I–V',s:{
 Physics:['Moving things and forces|ramp','Light and shadows|reflect','Sources of sound|sound','Day, night and the Sun|seasons','Magnets|electromag'],
 Chemistry:['Water: solid, liquid, gas|states'],
 Agriculture:['Growing plants from seeds|crop','Farm and farmers|crop','Rain and rivers|cycle']}},
{c:'Class III',b:'Classes I–V',s:{
 Physics:['Pushing, pulling and simple tools|lever','Light and mirrors|reflect','Our Earth: day and night|seasons','Floating and sinking|float','Electricity at home: switches and bulbs|led'],
 Chemistry:['Water: evaporation and condensation|states','Changes: melting, freezing and boiling|states'],
 Agriculture:['Crops and farmers|crop','Seeds, soil and water|crop','Saving water|tap','The water cycle|cycle']}},
{c:'Class IV',b:'Classes I–V',s:{
 Physics:['Simple machines|lever','Sound and its sources|sound','Light and shadows|reflect','Our Sun, Earth and seasons|seasons','Electricity and cells|cells'],
 Chemistry:['Solids, liquids and gases|states'],
 Agriculture:['Plants and their parts|crop','Soil and crops|crop','Rivers and the water cycle|cycle','Saving water|tap'],
 Finance:['Money: bills and budgets|energy?','Shopping and profit|compound?']}},
{c:'Class V',b:'Classes I–V',s:{
 Physics:['Levers, pulleys and gears|gears','Light and reflection|reflect','Magnets and electricity|electromag','Motion and forces|ramp','Earth, Moon and seasons|seasons'],
 Chemistry:['Matter: states and changes|states','Air and water pollution|cycle?'],
 Agriculture:['Crops and farming|crop','Soil and its types|crop','The water cycle|cycle','Conserving water and food|tap'],
 Finance:['Money: bills, profit and loss|energy?','Saving for a goal|compound']}},
{c:'Class VI',b:'Classes VI–VIII',s:{
 Physics:['Fun with magnets|electromag','Light, shadows and reflections|reflect','Electricity and circuits|cells','Motion and measurement of distances|pendulum?','Simple machines and levers|lever','Gears and wheels|gears'],
 Chemistry:['Changes around us|states','Water|cycle'],
 Agriculture:['Getting to know plants|crop','Food: where does it come from|crop','Water: sources and cycle|cycle'],
 Finance:['Ratio and proportion|gears?','Percentages and money|compound?','Simple budgets|energy?'],
 Computers:['Parts of a computer and how it works|binary?','Number systems: counting in 2s|binary']}},
{c:'Class VII',b:'Classes VI–VIII',s:{
 Physics:['Heat and temperature|states','Motion and time|pendulum','Electric current and its effects|ohm','Light|refract','Winds, storms and cyclones|cycle?','Weather and climate|seasons'],
 Chemistry:['Acids, bases and salts|ph','Physical and chemical changes|states','Water: a precious resource|cycle'],
 Agriculture:['Nutrition in plants|crop','Soil|crop','Forests: our lifeline|cycle?','Water conservation|tap'],
 Finance:['Comparing quantities: percentages|compound?','Profit and loss|compound?','Simple interest|compound'],
 Computers:['Boolean logic: yes/no thinking|gates']}},
{c:'Class VIII',b:'Classes VI–VIII',s:{
 Physics:['Force and pressure|ramp','Friction|ramp','Sound|sound','Chemical effects of electric current|cells','Some natural phenomena|capacitor?','Light: reflection and refraction|reflect','Pressure in liquids: how a cistern fills|cistern','Stars and the solar system|seasons'],
 Chemistry:['Combustion and flame|engine?','Pollution of air and water|cycle?'],
 Agriculture:['Crop production and management|crop','Conservation of plants and animals|cycle?','Reproduction in plants and animals|crop?'],
 Finance:['Comparing quantities: discount and tax|compound?','Compound interest|compound','Direct and inverse proportion|lever?'],
 Computers:['Networks and the internet|packet','Logic gates and circuits|gates']}},
{c:'Class IX',b:'Classes IX–X',s:{
 Physics:['Motion|ramp','Force and laws of motion|ramp','Gravitation|pendulum','Floating objects and buoyancy|float','Work and energy|brakes','Sound|sound'],
 Chemistry:['Matter in our surroundings|states','Is matter around us pure?|states?','Atoms and molecules|states?','Structure of the atom|states?'],
 Agriculture:['Improvement in food resources|crop','Natural resources: air, water, soil|cycle'],
 Finance:['The story of Palampur (farm economy)|crop'],
 Computers:['Number systems and binary|binary']}},
{c:'Class X',b:'Classes IX–X',s:{
 Physics:['Light: reflection by mirrors|reflect','Refraction of light|refract','The human eye and the colourful world|refract?','Electricity: Ohm’s law, series and parallel|ohm','Magnetic effects of electric current|electromag','Electric motor and generator|motor','Domestic circuits, fuses and safety|breaker','Electric power and energy bills|energy','Sources of energy|energy?'],
 Chemistry:['Chemical reactions and equations|ph?','Acids, bases and salts|ph'],
 Agriculture:['How do organisms reproduce?|crop?','Our environment|cycle?','Management of natural resources|cycle','Sustainable farming|crop'],
 Finance:['Arithmetic progressions and savings|compound?','Money and credit|compound'],
 History:['The age of industrialisation|engine'],
 Computers:['How the internet moves data|packet']}},
{c:'Class XI',b:'Classes XI–XII',s:{
 Physics:['Units and measurement|pendulum?','Motion in a straight line|projectile?','Motion in a plane: projectiles|projectile','Laws of motion: friction|ramp','Work, energy and power|brakes','Rotational motion and torque|lever','Gravitation|pendulum?','Mechanical properties of fluids|float','Fluid flow: Bernoulli and pipes|pipe','Thermal properties of matter|states','Thermodynamics and heat engines|engine','Oscillations: the pendulum|pendulum','Waves|sound'],
 Chemistry:['Structure of the atom|states?','Chemical bonding|states?','States of matter|states','Thermodynamics|engine','Equilibrium and pH|ph','Redox reactions|cells?'],
 Agriculture:['Photosynthesis in higher plants|crop','Mineral nutrition|crop','Plant growth and development|crop','Transport in plants|cycle'],
 Finance:['Applied maths: compound interest|compound'],
 History:['The industrial revolution|engine'],
 Computers:['Computer system and number systems|binary','Boolean logic and gates|gates']}},
{c:'Class XII',b:'Classes XI–XII',s:{
 Physics:['Electric charges and fields|capacitor?','Electrostatic potential and capacitance|capacitor','Current electricity: Ohm’s law and cells|ohm','Moving charges and magnetism|electromag','Electromagnetic induction|transformer','Alternating current and transformers|transformer','Electromagnetic waves|wifi?','Ray optics: reflection and refraction|refract','Wave optics|refract?','Semiconductors: diodes, LEDs and logic gates|led'],
 Chemistry:['Solutions|states?','Electrochemistry|cells','Chemical kinetics|states?'],
 Agriculture:['Reproduction in flowering plants|crop','Ecosystem and environmental issues|cycle','Biodiversity and conservation|cycle?'],
 Finance:['Applied maths: loans, EMI and financial maths|compound'],
 Computers:['Computer networks|packet','Wi-Fi and wireless networks|wifi']}}
];
var cbBand='All',cbSubj='All',cbBoard='CBSE';
try{var sb=localStorage.getItem('cutaway-board');if(sb==='CBSE'||sb==='ICSE'||sb==='IB')cbBoard=sb;}catch(e){}
var IBMAP={'LKG':['PYP · Early years (3–4)','PYP'],'UKG':['PYP · Early years (5)','PYP'],'Class I':['PYP · Grade 1','PYP'],'Class II':['PYP · Grade 2','PYP'],'Class III':['PYP · Grade 3','PYP'],'Class IV':['PYP · Grade 4','PYP'],'Class V':['PYP · Grade 5','PYP'],
 'Class VI':['MYP · Year 1','MYP'],'Class VII':['MYP · Year 2','MYP'],'Class VIII':['MYP · Year 3','MYP'],'Class IX':['MYP · Year 4','MYP'],'Class X':['MYP · Year 5','MYP'],'Class XI':['DP · Year 1','DP'],'Class XII':['DP · Year 2','DP']};
var BOARDS={
 CBSE:{name:'CBSE',bands:CBSE_BANDS,lab:function(k){return k.c;},band:function(k){return k.b;},note:'The topics follow the CBSE and NCERT syllabus in broad terms.'},
 ICSE:{name:'ICSE / ISC',bands:['All','Pre-primary','Classes I–V','Classes VI–VIII','Classes IX–X','Classes XI–XII (ISC)'],lab:function(k){return /XI/.test(k.c)&&k.c.indexOf('XI')===6?k.c+' (ISC)':k.c;},band:function(k){return k.b==='Classes XI–XII'?'Classes XI–XII (ISC)':k.b;},note:'ICSE covers Classes IX–X and ISC covers Classes XI–XII. The ideas are the same as in other Indian boards, though ICSE goes deeper in places.'},
 IB:{name:'IB',bands:['All','PYP','MYP','DP'],lab:function(k){return IBMAP[k.c][0];},band:function(k){return IBMAP[k.c][1];},note:'PYP is the Primary Years Programme, MYP the Middle Years Programme and DP the Diploma Programme. Levels are matched to the usual ages, and the ideas are the same as in other boards.'}
};
function cbParse(t){var p=t.split('|'),l=p[1]||'';return {t:p[0],l:l.replace('?',''),rel:l.indexOf('?')>=0};}
function cbseStats(){
  var tot=0,lin=0,rel=0,ids={};
  CBSE.forEach(function(k){CBSE_SUBJECTS.forEach(function(s){(k.s[s]||[]).forEach(function(t){var x=cbParse(t);tot++;if(x.l){lin++;if(x.rel)rel++;ids[x.l]=1;}});});});
  return {tot:tot,lin:lin,rel:rel,lessons:Object.keys(ids).length};
}
function cbseCards(){
  var BD=BOARDS[cbBoard];
  return CBSE.filter(function(k){return cbBand==='All'||BD.band(k)===cbBand;}).map(function(k){
    var n=0,m=0,body=CBSE_SUBJECTS.filter(function(s){return (cbSubj==='All'||cbSubj===s)&&k.s[s];}).map(function(s){
      return '<div class="cbs"><h4>'+s+'</h4><ul>'+k.s[s].map(function(t){
        var x=cbParse(t),L=x.l?lessonById(x.l):null;n++;if(L)m++;
        return '<li>'+(L?'<a class="cb on'+(x.rel?' rel':'')+'" href="#'+L.id+'">'+x.t+'<small>'+(x.rel?'Related 3D: ':'3D: ')+L.title+'</small></a>':'<span class="cb">'+x.t+'</span>')+'</li>';}).join('')+'</ul></div>';}).join('');
    return '<article class="card cbk"><header><h3>'+BD.lab(k)+'</h3><span>'+BD.band(k)+' · '+m+' of '+n+' with a 3D lesson</span></header>'+(body||'<p class="cbn">No topics in this subject for this class.</p>')+'</article>';}).join('');
}
function cbseHTML(){
  var st=cbseStats(),BD=BOARDS[cbBoard];
  return '<section class="cbse" id="cbse"><h2 class="sec">Find your level</h2><p class="cbi">Choose your board, then your level. '+st.tot+' syllabus topics across physics, chemistry, agriculture, finance, history and computers link to one of '+st.lessons+' 3D lessons ('+(st.lin-st.rel)+' directly, '+st.rel+' as related).</p>'+
   '<div class="chipsrow" id="cbD" role="group" aria-label="Board">'+Object.keys(BOARDS).map(function(k){return '<button type="button" data-v="'+k+'" aria-pressed="'+(k===cbBoard)+'">'+BOARDS[k].name+'</button>';}).join('')+'</div>'+
   '<div class="chipsrow" id="cbB">'+BD.bands.map(function(b){return '<button type="button" data-v="'+b+'" aria-pressed="'+(b===cbBand)+'">'+b+'</button>';}).join('')+'</div>'+
   '<div class="chipsrow" id="cbS">'+['All'].concat(CBSE_SUBJECTS).map(function(b){return '<button type="button" data-v="'+b+'" aria-pressed="'+(b===cbSubj)+'">'+b+'</button>';}).join('')+'</div>'+
   '<div class="cbgrid" id="cbG">'+cbseCards()+'</div>'+
   '<p class="cbi">'+BD.note+' Chapter names and their order differ between boards and editions, so check them against your own syllabus.</p></section>';
}
function wireCbse(){
  var B=$('#cbB'),S=$('#cbS'),G=$('#cbG');if(!B||!S||!G)return;
  function pick(box,set){box.addEventListener('click',function(e){var b=e.target.closest?e.target.closest('button'):null;if(!b)return;
    set(b.getAttribute('data-v'));
    Array.prototype.forEach.call(box.querySelectorAll('button'),function(x){x.setAttribute('aria-pressed',String(x===b));});
    G.innerHTML=cbseCards();});}
  pick(B,function(v){cbBand=v;});pick(S,function(v){cbSubj=v;});
  var D=$('#cbD');if(D)D.addEventListener('click',function(e){var b=e.target.closest?e.target.closest('button'):null;if(!b)return;
    cbBoard=b.getAttribute('data-v');cbBand='All';try{localStorage.setItem('cutaway-board',cbBoard);}catch(x){}
    var sec=$('#cbse');sec.outerHTML=cbseHTML();wireCbse();});
}
