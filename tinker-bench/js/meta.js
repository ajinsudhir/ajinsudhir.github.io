'use strict';
/* meta.js: per-lesson level, plain-words summary, deeper notes and quiz; learning tracks; everyday tips.
   Loaded after all lesson files. It merges META into LESSONS and orders them by course. */

var LEVELS=['Beginner','Intermediate','Advanced'];

var META={
cells:{lvl:1,mins:6,
 plain:'Stack batteries one after another and you get more push. Put them side by side and you get more staying power.',
 deep:'<p>Real cells are not ideal: internal resistance rises as they discharge and with cold. Mixing old and new cells in series or parallel makes the weak one a drain on the others. Parallel packs also need matched voltages to avoid large equalising currents.</p>',
 quiz:[
  {q:'Three 1.5 V cells in series give a total of…',o:['1.5 V','3 V','4.5 V','0.5 V'],a:2,why:'Series voltages add: 3 × 1.5 V = 4.5 V.'},
  {q:'With four cells and the same lamp, which pack lasts longest?',o:['Series','Parallel','Both last the same','It depends on the lamp colour'],a:1,why:'In parallel the capacities add (4 × 2 Ah), and each cell shares the current, so the pack runs longest.'},
  {q:'Four 1.5 V cells in parallel give…',o:['6 V','1.5 V','0.375 V','9 V'],a:1,why:'Parallel keeps the voltage of one cell. Only the capacity grows.'}]},
capacitor:{lvl:2,mins:8,
 plain:'A capacitor is a tiny rechargeable bucket for electricity. It fills quickly at first, then more slowly, and empties the same way.',
 deep:'<p>The charge curve is V(t) = V<sub>s</sub>(1 − e<sup>−t/RC</sup>). After 5τ it is above 99% charged. The energy stored is ½CV². Real capacitors also leak and have series resistance (ESR), which limits how fast they can deliver current.</p>',
 quiz:[
  {q:'After one time constant (τ = RC), a charging capacitor reaches about…',o:['37%','50%','63%','100%'],a:2,why:'1 − e⁻¹ ≈ 0.63, so about 63% of the supply voltage.'},
  {q:'A bigger resistor makes the capacitor charge…',o:['Faster','Slower','At the same speed','Only to a lower voltage'],a:1,why:'τ = R × C, so a larger R gives a longer time constant.'},
  {q:'A capacitor stores energy in…',o:['A magnetic field','An electric field','A chemical reaction','Heat'],a:1,why:'The charge on the plates creates an electric field that holds the energy.'}]},
transformer:{lvl:3,mins:8,
 plain:'A transformer raises or lowers voltage using two coils of wire. It is why phone chargers are small and power lines can reach far.',
 deep:'<p>Real transformers lose power to copper resistance in the windings, to eddy currents and hysteresis in the core, and to leakage flux. Laminated cores cut eddy currents. Transformers work only on AC because a steady current produces no changing flux. Power lines step up to tens or hundreds of kilovolts so that I²R losses fall.</p>',
 quiz:[
  {q:'A 120 V supply feeds 200 primary turns. The secondary has 100 turns. The output is about…',o:['240 V','60 V','120 V','30 V'],a:1,why:'Vs = Vp × Ns ÷ Np = 120 × 100 ÷ 200 = 60 V.'},
  {q:'If a transformer steps the voltage up, the secondary current compared with the primary is…',o:['Higher','Lower','The same','Zero'],a:1,why:'Power is almost conserved, so higher voltage means lower current.'},
  {q:'Why do long power lines use very high voltage?',o:['It looks safer','Lower current means less energy lost as heat','Wires conduct better at high voltage','To make transformers smaller'],a:1,why:'Heat loss is I²R. Raising the voltage cuts the current for the same power.'}]},
motor:{lvl:2,mins:7,
 plain:'A motor uses magnets and electric current to push a coil round and round. The faster it spins, the less current it draws.',
 deep:'<p>The model is a brushed DC motor: V = IR + kω, T = kI. Speed-torque is a straight line from the no-load speed to the stall torque. Peak mechanical power occurs at half the no-load speed, but peak efficiency is nearer the no-load end. Brushless motors do the commutation with electronics.</p>',
 quiz:[
  {q:'When does a DC motor draw the most current?',o:['Spinning freely','Stalled','At half speed','Switched off'],a:1,why:'At a stall there is no back-voltage, so the current is V ÷ R.'},
  {q:'The back-voltage in a running motor comes from…',o:['The battery','The spinning coil in the magnetic field','The brushes','The magnets heating up'],a:1,why:'A coil moving in a field generates a voltage that opposes the supply.'},
  {q:'What does the commutator do?',o:['Stores charge','Reverses the current each half turn','Cools the motor','Sets the speed'],a:1,why:'Reversing the current keeps the torque pushing the same way.'}]},
cistern:{lvl:1,mins:5,
 plain:'The float rides the water up and shuts the valve when the tank is full, so nobody has to watch it.',
 deep:'<p>This is a negative feedback loop: the level (output) moves the float, which moves the valve, which changes the inflow. The same idea runs thermostats and cruise control. If the washer in the valve wears, the overflow pipe is the last line of defence.</p>',
 quiz:[
  {q:'What stops the tank from overfilling?',o:['The overflow pipe only','A float that closes the inlet valve','The size of the pipe','The mains pressure'],a:1,why:'As the float rises it closes the valve.'},
  {q:'What is the overflow pipe for?',o:['Filling faster','Carrying water outside if the valve sticks open','Flushing','Reducing pressure'],a:1,why:'It sends excess water outdoors rather than flooding the house.'},
  {q:'As the water level rises, the valve…',o:['Opens wider','Closes gradually','Stays the same','Starts to vibrate'],a:1,why:'The float lifts the arm, which shuts the valve a little more.'}]},
pipe:{lvl:2,mins:7,
 plain:'A slightly wider pipe lets a surprising amount more water through, because the opening grows with the square of the width.',
 deep:'<p>The ideal flow model ignores friction. Real pipes lose pressure with length, roughness, bends and fittings; the Darcy–Weisbach equation puts head loss proportional to length and v². Turbulent flow makes this worse. That is why long runs of narrow pipe give weak showers.</p>',
 quiz:[
  {q:'Doubling a pipe\'s diameter changes the flow by about…',o:['2×','4×','8×','No change'],a:1,why:'Area grows with diameter squared: 2² = 4.'},
  {q:'Raising the supply pressure makes the water…',o:['Slower','Faster','No different','Colder'],a:1,why:'Higher pressure pushes the water through faster.'},
  {q:'A 20 mm pipe has how many times the opening of a 10 mm pipe?',o:['2','3','4','8'],a:2,why:'(20 ÷ 10)² = 4.'}]},
cycle:{lvl:1,mins:5,
 plain:'The sun lifts water from the sea, the cloud holds it, rain brings it back down, and rivers carry it home.',
 deep:'<p>Evaporation takes about 2.26 MJ per kilogram (latent heat), which condensation gives back in clouds. Warm air holds more vapour (Clausius–Clapeyron: about 7% more per °C). Global warming therefore tends to intensify both droughts and heavy rain.</p>',
 quiz:[
  {q:'What drives evaporation from the sea?',o:['The moon','Heat from the sun','The wind only','Salt'],a:1,why:'The sun supplies the energy that turns liquid water into vapour.'},
  {q:'A cloud forms when water vapour…',o:['Heats up','Cools and condenses','Freezes at once','Is absorbed by rock'],a:1,why:'Rising air cools and the vapour condenses into tiny droplets.'},
  {q:'In a steady cycle, evaporation equals…',o:['Rainfall','Nothing','Twice the rainfall','The cloud size'],a:0,why:'Whatever water leaves the sea must come back, or the sea level would keep changing.'}]},
led:{lvl:1,mins:6,
 plain:'An LED needs a resistor in front of it, like a tap on a hose, or it takes too much current and burns out.',
 deep:'<p>An LED is a diode with a fixed forward voltage (about 2 V red, 3 V blue or white). Its current rises steeply with voltage, so it must be current-limited. Choose R = (V<sub>s</sub> − V<sub>f</sub>) ÷ I and round up to the next standard value (E12 or E24). Power in the resistor is I²R.</p>',
 quiz:[
  {q:'What does the resistor do for an LED?',o:['Makes it brighter','Limits the current','Changes the colour','Stores energy'],a:1,why:'Without it the current would be limited only by the battery and the LED would burn out.'},
  {q:'With a 9 V battery, a 2 V LED and a 330 Ω resistor, the current is about…',o:['27 mA','21 mA','9 mA','2 mA'],a:1,why:'I = (9 − 2) ÷ 330 ≈ 21 mA.'},
  {q:'A smaller resistor value gives…',o:['Less current','More current','Exactly the same current','No light'],a:1,why:'I = (V − Vf) ÷ R, so a smaller R means a bigger I.'}]},
gates:{lvl:2,mins:6,
 plain:'Logic gates are tiny decision-makers made from switches. Chain millions of them and you have a computer.',
 deep:'<p>NAND and NOR are universal: any logic function can be built from NAND gates alone. Real gates are built from transistors (CMOS), and they take a few nanoseconds to switch, which sets how fast a processor can run.</p>',
 quiz:[
  {q:'An AND gate outputs 1 when…',o:['Either input is 1','Both inputs are 1','Inputs differ','Both are 0'],a:1,why:'AND needs every input to be 1.'},
  {q:'An XOR gate with inputs 1 and 1 outputs…',o:['1','0','Undefined','2'],a:1,why:'XOR is 1 only when the inputs differ.'},
  {q:'A NAND gate with inputs 1 and 1 outputs…',o:['1','0','Depends','Both'],a:1,why:'NAND is the opposite of AND, and AND(1,1) is 1.'}]},
engine:{lvl:2,mins:8,
 plain:'The piston goes down to suck in fuel, up to squeeze it, down again when it burns, and up to push the smoke out.',
 deep:'<p>The Otto cycle efficiency is 1 − r<sup>1−γ</sup>, where r is the compression ratio and γ ≈ 1.4. A ratio of 10:1 gives about 60% in theory, but real engines reach 25–35% after heat loss and friction. Diesel engines compress further and ignite by compression alone, with no spark plug.</p>',
 quiz:[
  {q:'What is the order of the four strokes?',o:['Intake, power, compression, exhaust','Intake, compression, power, exhaust','Compression, intake, exhaust, power','Power, intake, compression, exhaust'],a:1,why:'Suck in, squeeze, burn, push out.'},
  {q:'Which valve is open during the exhaust stroke?',o:['Intake','Exhaust','Both','Neither'],a:1,why:'Burnt gas leaves through the exhaust valve.'},
  {q:'How many crankshaft turns make one full four-stroke cycle?',o:['1','2','3','4'],a:1,why:'Four strokes of 180° each is 720°, two full turns.'}]},
brakes:{lvl:2,mins:7,
 plain:'Brakes do not stop the car by magic. They rub, turning the car\'s movement into heat.',
 deep:'<p>Stopping distance has a reaction part (proportional to speed) and a braking part (proportional to v² ÷ 2μg). Heat soaks into the disc, so repeated hard stops from high speed can cause brake fade as the pads overheat. Regenerative braking in electric cars turns some of the energy back into electricity instead.</p>',
 quiz:[
  {q:'When a car brakes, its kinetic energy turns mostly into…',o:['Light','Sound','Heat','Fuel'],a:2,why:'Friction between pads and disc makes heat.'},
  {q:'If you double your speed, the braking distance becomes about…',o:['The same','2×','4×','8×'],a:2,why:'Energy goes with v², so twice the speed means four times the energy to lose.'},
  {q:'What presses on the disc to slow it?',o:['The tyre','The pads','The axle','The engine'],a:1,why:'The caliper squeezes the pads against the disc.'}]},
ohm:{lvl:2,mins:7,
 plain:'Current is the flow, voltage is the push and resistance is the brake. Push harder and more flows. Brake harder and less does.',
 deep:'<p>Ohm’s law holds for ordinary resistors, but not for everything. A filament bulb gets hotter and its resistance rises with the current, and a diode barely conducts until a threshold voltage. Household sockets are wired in parallel so every appliance gets the full voltage and one switched off does not affect the others.</p>',
 quiz:[
  {q:'A 6 V battery drives a 30 Ω resistor. What current flows?',o:['0.2 A','5 A','180 A','36 A'],a:0,why:'I = V ÷ R = 6 ÷ 30 = 0.2 A.'},
  {q:'Two 20 Ω resistors are wired in parallel. The total resistance is…',o:['40 Ω','20 Ω','10 Ω','5 Ω'],a:2,why:'1/R = 1/20 + 1/20 = 1/10, so R = 10 Ω. Parallel always gives less than the smallest.'},
  {q:'In a series circuit, what is the same through every resistor?',o:['Voltage','Current','Resistance','Power'],a:1,why:'There is only one road, so the same current passes through each.'}]},
electromag:{lvl:1,mins:5,
 plain:'Run a current through a coil and it becomes a magnet. Put an iron nail inside and it gets much stronger. Switch off and it lets go.',
 deep:'<p>Hans Christian Ørsted noticed in 1820 that a current makes a compass needle turn, the first link between electricity and magnetism. Electromagnets power cranes in scrapyards, relays, electric bells, loudspeakers and MRI machines, where superconducting coils make fields thousands of times stronger than a fridge magnet.</p>',
 quiz:[
  {q:'What happens to an electromagnet when the current is switched off?',o:['It stays magnetic','It loses its magnetism','It becomes stronger','It reverses'],a:1,why:'The field comes from the current. No current, no field (an iron core keeps a trace).'},
  {q:'Which change makes an electromagnet stronger?',o:['Fewer turns','An iron core','A shorter wire','No battery'],a:1,why:'An iron core concentrates the field, and more current or more turns also help.'},
  {q:'Who first showed that a current makes a magnetic field?',o:['Ørsted','Newton','Edison','Galileo'],a:0,why:'Ørsted’s compass needle moved near a wire in 1820.'}]},
reflect:{lvl:1,mins:5,
 plain:'A mirror bounces light so that it leaves at the same angle it arrived. Tilt the mirror and the reflected beam swings twice as far.',
 deep:'<p>The law of reflection follows from light taking the quickest path (Fermat’s principle). Periscopes use two mirrors, and a plane mirror gives an image the same size as you and as far behind the glass as you are in front, reversed left to right. Rough surfaces reflect diffusely, which is why you can read a page from any angle.</p>',
 quiz:[
  {q:'A ray hits a mirror at 40° from the normal. It reflects at…',o:['20°','40°','50°','80°'],a:1,why:'The angle of reflection equals the angle of incidence.'},
  {q:'The mirror turns by 10°. The reflected ray turns by…',o:['5°','10°','20°','40°'],a:2,why:'A mirror turned by θ turns the reflected ray by 2θ.'},
  {q:'Why can you not see your face in a sheet of paper?',o:['Paper absorbs all light','It reflects light in all directions','Paper is white','It is too thin'],a:1,why:'A rough surface scatters light, so no clear image forms.'}]},
refract:{lvl:2,mins:7,
 plain:'Light bends when it passes from air into glass or water, because it travels slower there. The denser the material, the more it bends.',
 deep:'<p>Refraction makes a straw look bent in a glass, a pool look shallower than it is, and lets lenses focus light. Total internal reflection keeps light inside optical fibres, in prisms in binoculars, and is part of why diamonds sparkle: its small critical angle traps light and sends it back out the top.</p>',
 quiz:[
  {q:'A ray goes from air into glass at an angle. It bends…',o:['Away from the normal','Toward the normal','Not at all','Back into the air'],a:1,why:'It slows down in glass, so it bends toward the normal.'},
  {q:'What is total internal reflection?',o:['Light stopped by glass','All light reflected back inside the denser material','Light turning to heat','Light passing straight through'],a:1,why:'Past the critical angle, no light can leave, so it all reflects back in.'},
  {q:'Which material bends light the most?',o:['Water','Glass','Diamond','Air'],a:2,why:'Diamond has the highest refractive index here, 2.42.'}]},
pendulum:{lvl:1,mins:6,
 plain:'A pendulum swings in the same time whether it swings wide or small. Only the length of the string and gravity change the time.',
 deep:'<p>Galileo is said to have timed a swinging chandelier against his pulse. The pendulum clock, built by Christiaan Huygens in 1656, made timekeeping accurate to seconds a day. Because T depends on g, a pendulum can also measure gravity, and was used to find that it is slightly weaker at the equator than at the poles.</p>',
 quiz:[
  {q:'What happens to the period if you quadruple the string length?',o:['Stays the same','Doubles','Quadruples','Halves'],a:1,why:'T depends on the square root of L, and √4 = 2.'},
  {q:'Does the mass of the bob change the period?',o:['Yes, heavier is slower','Yes, heavier is faster','No','Only on the Moon'],a:2,why:'Gravity pulls harder on a heavier bob, but it is also harder to move. The two cancel.'},
  {q:'On the Moon, the same pendulum swings…',o:['Faster','Slower','The same','Not at all'],a:1,why:'Gravity is weaker, so the pull back is weaker and each swing takes longer.'}]},
ramp:{lvl:2,mins:7,
 plain:'On a slope, gravity pulls a block downhill and friction holds it back. It slides only when the pull wins.',
 deep:'<p>The inclined plane is one of the six classical simple machines. A longer, gentler ramp needs less force but a longer push, because the work done is the same. Engineers use the angle at which an object starts to slide, the angle of repose, to design roads, wheelchair ramps and piles of grain or sand.</p>',
 quiz:[
  {q:'A block on a ramp slides only when…',o:['The ramp is wet','The downhill pull beats friction','It is heavy','The ramp is long'],a:1,why:'Sliding starts when mg sin θ is larger than the friction μ mg cos θ.'},
  {q:'Does a heavier block slide at a smaller angle on the same surface?',o:['Yes','No, mass cancels out','Only on ice','Only on wood'],a:1,why:'Both the pull and the friction grow with mass, so the angle depends only on μ.'},
  {q:'As the ramp gets steeper, the force pressing the block into the ramp…',o:['Grows','Stays the same','Shrinks','Doubles'],a:2,why:'N = mg cos θ falls as θ rises, so friction also falls.'}]},
states:{lvl:1,mins:5,
 plain:'Solid, liquid and gas are the same particles with different freedom. Heat gives them energy to break free.',
 deep:'<p>There are more states than three. Plasma, found in lightning and stars, is a gas whose atoms have been torn apart. At very low temperatures, atoms can form a Bose-Einstein condensate. Water is odd: ice is less dense than liquid water because its lattice holds the molecules further apart, so ice floats.</p>',
 quiz:[
  {q:'In a solid, the particles…',o:['Move freely','Vibrate in fixed places','Are far apart','Do not exist'],a:1,why:'Strong bonds hold them in place, so they can only vibrate.'},
  {q:'What happens to the particles as a liquid is heated?',o:['They slow down','They speed up','They stop','They shrink'],a:1,why:'Temperature measures their average kinetic energy.'},
  {q:'A gas fills its container because its particles…',o:['Are heavy','Are strongly attracted','Move freely and spread out','Are frozen'],a:2,why:'The attractions are too weak to hold them together.'}]},
ph:{lvl:2,mins:6,
 plain:'Acids have a pH below 7, bases above 7 and pure water is 7. An indicator changes colour to show you which.',
 deep:'<p>The pH scale is logarithmic: pH 3 is ten times more acidic than pH 4. Your stomach acid sits near pH 1.5, blood is held tightly near 7.4, and ocean water is slowly falling from about 8.2 as it absorbs carbon dioxide. Antacid tablets are bases that neutralise stomach acid.</p>',
 quiz:[
  {q:'A liquid has pH 3. It is…',o:['Neutral','Weakly basic','Acidic','Strongly basic'],a:2,why:'Below 7 is acidic.'},
  {q:'Compared with pH 7, a liquid at pH 5 has…',o:['2× more H⁺','10× more H⁺','100× more H⁺','The same H⁺'],a:2,why:'Each step of 1 is a factor of 10, so two steps is 100.'},
  {q:'What does adding base to an acid do to its pH?',o:['Lowers it','Raises it toward 7','Nothing','Makes it negative'],a:1,why:'The base neutralises some of the acid, so the pH rises.'}]},
float:{lvl:1,mins:5,
 plain:'Things float if they are less dense than the liquid they are in, and sink if they are denser.',
 deep:'<p>Archimedes is said to have found the principle in his bath while checking whether a crown was pure gold. Ships float because their hollow shape displaces a huge volume of water for the weight of steel. The Dead Sea is so salty, near 1,240 kg/m³, that swimmers float high without effort. Submarines dive by filling tanks with water to raise their average density.</p>',
 quiz:[
  {q:'A block of 600 kg/m³ floats in water (1000 kg/m³). How much is under the surface?',o:['40%','60%','100%','0%'],a:1,why:'600 ÷ 1000 = 0.6.'},
  {q:'Why is it easier to float in salt water?',o:['It is colder','It is denser','It is thicker to swim through','It has more waves'],a:1,why:'A denser liquid gives more push for the same volume moved aside.'},
  {q:'The buoyant force equals…',o:['The weight of the object','The weight of liquid displaced','The volume of the object','The density of the liquid'],a:1,why:'That is Archimedes’ principle.'}]},
seasons:{lvl:1,mins:6,
 plain:'Seasons come from the Earth’s tilt, not from its distance from the Sun. The half tilted toward the Sun gets summer.',
 deep:'<p>The Earth is actually closest to the Sun, at 147 million km, in early January, and furthest in early July. Within the tropics the Sun’s height changes little, so India’s “seasons” are driven mostly by monsoon winds rather than temperature swings. Above the Arctic Circle the Sun stays up for months in summer and down for months in winter.</p>',
 quiz:[
  {q:'What causes the seasons?',o:['Distance from the Sun','The tilt of the Earth’s axis','The Moon','Clouds'],a:1,why:'The tilt changes how directly sunlight hits each hemisphere.'},
  {q:'When it is summer in the north, it is ___ in the south.',o:['Summer','Winter','Spring','Monsoon'],a:1,why:'The southern half leans away from the Sun at that time.'},
  {q:'Which place has about 12 hours of daylight all year?',o:['The equator','London','The Arctic Circle','Delhi'],a:0,why:'On the equator, day and night stay close to equal.'}]},
crop:{lvl:1,mins:6,
 plain:'A crop needs enough sunlight, water and nutrients. Whichever one runs short limits how much it grows.',
 deep:'<p>The law of the minimum, from Justus von Liebig in the 1840s, says that growth is set by the scarcest resource, not the total. This is why a field with plenty of water but no nitrogen still gives a poor harvest. The Green Revolution raised wheat and rice yields in India by combining short-strawed varieties, irrigation and fertiliser. Over-irrigating can also leave salt in the soil.</p>',
 quiz:[
  {q:'If sunlight is plentiful but water is short, growth is limited by…',o:['Sunlight','Water','Neither','Both'],a:1,why:'The scarcest resource sets the pace.'},
  {q:'Which soil drains water fastest?',o:['Clay','Loam','Sand','All the same'],a:2,why:'Sand has large gaps, so water runs through quickly.'},
  {q:'Why can too much water harm a crop?',o:['Roots drown for lack of air','Plants cannot drink it','It cools the Sun','Water is heavy'],a:0,why:'Waterlogged soil has no air, and roots need oxygen.'}]},
compound:{lvl:2,mins:7,
 plain:'Compound interest pays interest on your interest, so money grows faster and faster over time.',
 deep:'<p>The rule of 72 gives a quick estimate: at 8%, money doubles in about 9 years. Loans compound against you in the same way, which is why unpaid credit card balances grow quickly. The same maths governs population growth and inflation. This lesson is for learning, and it is not financial advice.</p>',
 quiz:[
  {q:'₹1,000 earns 10% simple interest for 3 years. The total is…',o:['₹1,100','₹1,300','₹1,331','₹3,000'],a:1,why:'Interest is ₹100 a year for 3 years, so ₹1,000 + ₹300 = ₹1,300.'},
  {q:'Over a long time, which grows more: simple or compound interest?',o:['Simple','Compound','They are equal','It depends on the bank'],a:1,why:'Compound earns interest on past interest, so it pulls ahead.'},
  {q:'By the rule of 72, money at 6% doubles in about…',o:['6 years','12 years','18 years','72 years'],a:1,why:'72 ÷ 6 = 12.'}]},
sound:{lvl:1,mins:6,
 plain:'Sound is a wave of squeezing and stretching that travels through air, water or solids. It cannot travel through empty space.',
 deep:'<p>Echoes, sonar and ultrasound scans all use the fact that sound reflects. Bats and dolphins find their way by timing echoes. In astronomy films you hear explosions in space, but in real space there is no air to carry the sound. Sound travels faster in warmer air, which is why the speed in this lesson is quoted at 20 °C.</p>',
 quiz:[
  {q:'Higher frequency means a sound with…',o:['Lower pitch','Higher pitch','Less loudness','A longer wavelength'],a:1,why:'Pitch is how we hear frequency.'},
  {q:'Why can sound not travel through a vacuum?',o:['It is too cold','There are no particles to carry it','It is too fast','Light blocks it'],a:1,why:'Sound is a vibration passed from particle to particle.'},
  {q:'Sound travels fastest in…',o:['Air','Water','Steel','They are equal'],a:2,why:'The particles in a solid are close together and pass the vibration on quickly.'}]},
projectile:{lvl:2,mins:7,
 plain:'A thrown ball goes forward at a steady pace while gravity pulls it down. Together they make a curved path.',
 deep:'<p>Galileo showed that the two motions are independent: a bullet fired horizontally and one dropped at the same moment hit the ground together. Real projectiles also fight air resistance, which shortens the range and makes the path steeper on the way down. Artillery tables, javelin throws and the arc of a basketball shot all use this maths.</p>',
 quiz:[
  {q:'For the same speed, which angle gives the longest range?',o:['30°','45°','60°','90°'],a:1,why:'Range goes with sin 2θ, which is biggest at 45°.'},
  {q:'At the very top of its path, a ball’s vertical speed is…',o:['Maximum','Zero','Equal to g','Negative'],a:1,why:'It stops rising for an instant before it starts to fall.'},
  {q:'On the Moon, the same throw goes…',o:['Shorter','The same','Further','Straight up'],a:2,why:'Gravity is weaker, so it takes longer to pull the ball down.'}]},
lever:{lvl:1,mins:5,
 plain:'Put the pivot close to the heavy thing and a light push can lift it. You just have to push further.',
 deep:'<p>Levers come in three classes by the order of pivot, load and effort: scissors and seesaws (class 1), wheelbarrows and bottle openers (class 2), and tweezers and your forearm (class 3). Work in equals work out, so a mechanical advantage above 1 means the effort moves further than the load.</p>',
 quiz:[
  {q:'Moving the pivot closer to the load makes lifting…',o:['Harder','Easier','No different','Impossible'],a:1,why:'The effort arm becomes longer than the load arm, giving mechanical advantage.'},
  {q:'A 20 kg load sits 2 m from the pivot. How much effort balances it at 4 m on the other side?',o:['5 kg','10 kg','20 kg','40 kg'],a:1,why:'20 × 2 = 40, and 40 ÷ 4 = 10 kg.'},
  {q:'What do you give up when a lever multiplies your force?',o:['Nothing','Distance moved','Time of day','Weight'],a:1,why:'The effort end must move further than the load end.'}]},
gears:{lvl:2,mins:6,
 plain:'Gears swap speed for strength. A small gear turning a big one is slow but strong, like the low gears on a bike.',
 deep:'<p>Gear trains compound: the ratios multiply. A 3:1 stage followed by a 4:1 stage gives 12:1. Real gears lose 1–3% per mesh. Backlash is the small gap between teeth that lets a gear rock slightly, important in precision machinery. Planetary gearsets pack large ratios into small spaces.</p>',
 quiz:[
  {q:'A 12-tooth driver turns a 36-tooth gear. The output speed is…',o:['3 times faster','One third','The same','12 times slower'],a:1,why:'Ratio is 36 ÷ 12 = 3, so the output is slower by a factor of 3.'},
  {q:'A high gear ratio (slow output) gives…',o:['More torque','Less torque','Equal torque','No torque'],a:0,why:'Power is conserved, so lower speed means more torque.'},
  {q:'Two meshed gears turn…',o:['The same way','In opposite directions','Only if equal size','Only when oiled'],a:1,why:'Teeth push against each other, reversing the direction.'}]},
pid:{lvl:3,mins:10,
 plain:'A controller keeps checking how far the level is from the target and nudges the pump, like cruise control for a tank.',
 deep:'<p>PID is the workhorse of industry. Tuning methods include Ziegler–Nichols (raise P until it oscillates, then scale), and software auto-tune. Real systems add integral anti-windup, derivative filtering, and feed-forward terms. Delays in the loop limit how aggressive the gains can be before it goes unstable.</p>',
 quiz:[
  {q:'Proportional (P) control alone usually leaves…',o:['No error','A steady offset','Perfect tracking','Instant response'],a:1,why:'It needs some error to produce any output, so it settles short of the target.'},
  {q:'What does the integral (I) term fix?',o:['Noise','Steady offset','Overheating','Pump size'],a:1,why:'It keeps adding up leftover error until the error disappears.'},
  {q:'Turning the gains too high tends to cause…',o:['Slow response','Overshoot and oscillation','A steady offset','Nothing'],a:1,why:'Aggressive correction overshoots, then over-corrects the other way.'}]},
binary:{lvl:1,mins:5,
 plain:'Computers only know on and off, so they count with just two digits. Each switch is worth double the one next to it.',
 deep:'<p>Negative numbers use two\'s complement: flip all bits and add one. Floating-point numbers store a sign, exponent and mantissa (IEEE 754). Text uses encodings such as ASCII (7 bits) and UTF-8 (1 to 4 bytes per character). Colours are often three bytes: red, green, blue, each 0 to 255.</p>',
 quiz:[
  {q:'What is 00001010 in decimal?',o:['5','10','12','20'],a:1,why:'8 + 2 = 10.'},
  {q:'What is the largest number 8 bits can hold?',o:['128','255','256','512'],a:1,why:'All eight bits on: 128+64+32+16+8+4+2+1 = 255.'},
  {q:'How many different values can 3 bits hold?',o:['3','6','8','9'],a:2,why:'2³ = 8, counting from 0 to 7.'}]},
packet:{lvl:2,mins:8,
 plain:'A download is chopped into small parcels. Delay and lost parcels slow you down more than you would expect.',
 deep:'<p>TCP adjusts its sending rate with congestion control (slow start, then additive increase and multiplicative decrease). Loss is read as congestion, so even a little random loss, common on Wi-Fi and mobile, cuts throughput. Newer protocols such as QUIC and BBR try to cope better. The bandwidth-delay product tells you how much data must be in flight to fill a link.</p>',
 quiz:[
  {q:'Why is a large file split into packets?',o:['To make it prettier','So a lost piece can be re-sent without starting over','To use less electricity','Because cables are thin'],a:1,why:'Packets can take different routes and be re-sent individually.'},
  {q:'Round-trip time measures…',o:['File size','The delay for a message to go out and return','Your Wi-Fi bars','Server memory'],a:1,why:'It is the out-and-back delay, often shown as "ping".'},
  {q:'Which hurts a small web page most?',o:['Low screen resolution','High round-trip delay','Little RAM','A slow disc'],a:1,why:'Setting up the connection takes several round trips, so long delays dominate small downloads.'}]},
pool:{lvl:2,mins:7,
 plain:'Opening a connection to a database is slow. A pool opens a few once and hands them out again and again, so each request only pays for the query.',
 deep:'<p>Real pools also check that a connection is still alive before lending it, retire old ones, and time out callers who wait too long. Database servers have a hard connection limit, and every connection costs memory, so a pool shared by many app instances must be sized as <strong>per-instance pool × number of instances ≤ database limit</strong>. External poolers such as PgBouncer sit between apps and the database for this reason. A common sizing rule of thumb is connections ≈ (cores × 2) + disks, far lower than most people expect.</p>',
 quiz:[
  {q:'Why is a connection pool faster than opening a new connection each time?',o:['It makes queries run faster','It pays the handshake cost once and reuses connections','It stores query results','It encrypts less'],a:1,why:'Opening a connection costs TCP, TLS and login time. A pool does it once and reuses the connection.'},
  {q:'What happens if the pool is much larger than the database allows?',o:['Everything is faster','Extra connections are refused or waste memory','Queries are cached','Nothing changes'],a:1,why:'The database has a connection limit, and every open connection costs memory, so a bigger pool is not better.'},
  {q:'Utilisation ρ above 1 means…',o:['The pool is idle','More requests arrive than the pool can serve, so a queue builds','Queries are failing at random','The database is faster'],a:1,why:'ρ above 1 means demand exceeds capacity, so the waiting line keeps growing.'}]},
cache:{lvl:2,mins:7,
 plain:'A cache keeps copies of popular answers nearby, so most requests never have to reach the slow database.',
 deep:'<p>Real caches decide what to evict when full: LRU drops the least recently used, LFU the least frequently used. Common patterns are cache-aside (the app checks the cache, then loads and stores on a miss), write-through (writes go to both) and write-behind. Hard problems include cache stampedes, when a popular item expires and many requests rebuild it at once, and invalidation, since "there are only two hard things in computer science: cache invalidation and naming things". A CDN is a cache spread around the world.</p>',
 quiz:[
  {q:'Which traffic makes a small cache most effective?',o:['Every item equally popular','A few items take most requests','All requests are unique','Random file names'],a:1,why:'When a few hot items take most of the traffic, caching just those gives a high hit ratio.'},
  {q:'What does a longer TTL do?',o:['Fresher data, more misses','Staler data, fewer misses','Faster database','Nothing'],a:1,why:'A longer time to live keeps copies longer, so there are more hits but more chance of outdated data.'},
  {q:'After a cache is flushed, what happens first?',o:['Hit ratio jumps up','More requests reach the database until it warms up','The database slows down permanently','The app restarts'],a:1,why:'An empty cache misses everything, so the database sees a surge until popular items are stored again.'}]},
lb:{lvl:2,mins:8,
 plain:'A load balancer is a receptionist for servers. It sends each request to one of several machines so none gets swamped.',
 deep:'<p>Layer 4 balancers route by IP and port, while layer 7 balancers read the HTTP request and can route by path or header. Other strategies include weighted round robin, power of two choices (pick two at random and take the less busy) and consistent hashing, which keeps cache servers stable when nodes come and go. Health checks can be active (probes) or passive (watch failures). Sticky sessions help stateful apps but cause uneven load, so storing session data in a shared store is usually better.</p>',
 quiz:[
  {q:'A server dies and health checks are off. What happens?',o:['The balancer notices at once','Requests sent to it fail','Other servers shut down','Nothing'],a:1,why:'Without health checks the balancer keeps sending its share of requests to the dead server.'},
  {q:'Which strategy copes best with one slow server?',o:['Round robin','Least connections','Random','Neither'],a:1,why:'Least connections sends fewer requests to a server whose queue is backing up.'},
  {q:'Why can sticky routing overload one server?',o:['It breaks encryption','One heavy client always lands on the same server','It skips health checks','It uses more memory'],a:1,why:'The same client always goes to the same machine, so a heavy user cannot be spread out.'}]},
stream:{lvl:1,mins:7,
 plain:'Streaming plays a video while it is still arriving. A buffer of already-downloaded seconds keeps it smooth, and it freezes if the buffer runs out.',
 deep:'<p>Adaptive bitrate streaming (HLS, MPEG-DASH) cuts a video into few-second chunks encoded at several qualities. The player measures how fast each chunk arrived and picks the quality of the next one, using throughput and buffer level. CDNs serve the chunks from servers near you. Live streaming adds the trade-off of latency: a bigger buffer survives more network trouble but puts you further behind the live moment.</p>',
 quiz:[
  {q:'Why does a video stall?',o:['The screen is too small','The buffer runs empty because video arrives slower than it plays','The server is full of ads','It has too many colours'],a:1,why:'If bandwidth is lower than the bitrate, the buffer drains and playback has to wait for more video.'},
  {q:'What does adaptive streaming do when the network gets worse?',o:['Stops the video','Switches to a lower quality','Raises the quality','Restarts from the beginning'],a:1,why:'It picks a lower bitrate that the network can keep up with, so the buffer does not run dry.'},
  {q:'What is the benefit of streaming over downloading first?',o:['Higher quality','Playback starts after a few seconds','It uses no data','It never stalls'],a:1,why:'Streaming needs only a few seconds buffered to begin, instead of the whole file.'}]},
queue:{lvl:2,mins:7,
 plain:'A queue holds work until a worker is free. If work comes in faster than workers finish it, the line just gets longer.',
 deep:'<p>Queues such as RabbitMQ, SQS and Kafka decouple producers from consumers, absorb bursts, and let you scale workers independently. Delivery guarantees matter: at-most-once, at-least-once (needs idempotent consumers) and exactly-once (hard). Failed messages go to a dead-letter queue. Backpressure can be a bounded queue, a blocking producer, or rate limiting. Without it, a slow downstream turns into memory growth, rising delay and finally an outage.</p>',
 quiz:[
  {q:'What happens when messages arrive faster than workers can finish them?',o:['The queue empties','The queue grows and waits get longer','Workers speed up','Messages vanish'],a:1,why:'The surplus accumulates in the queue, so each new message waits behind more others.'},
  {q:'What does backpressure do?',o:['Deletes old messages','Slows the producers when the queue is full','Adds more workers','Compresses messages'],a:1,why:'It pushes the limit back to the senders instead of letting the queue grow forever.'},
  {q:'How can you drain a growing queue?',o:['Add workers or reduce arrivals','Wait longer','Add more producers','Restart the queue'],a:0,why:'You need capacity above the arrival rate: more workers, faster workers, or fewer messages.'}]},
wifi:{lvl:1,mins:6,
 plain:'Wi-Fi is radio. It gets weaker with distance and walls, and 5 GHz is fast but short-sighted while 2.4 GHz reaches further.',
 deep:'<p>Free-space path loss rises 6 dB per doubling of distance; indoors it is nearer 9 dB because of reflections and obstacles. Wi-Fi 6 and 7 add wider channels and better coding, but physics still caps the range. Mesh systems place several access points so no device is far from one.</p>',
 quiz:[
  {q:'Which Wi-Fi band usually goes through walls better?',o:['2.4 GHz','5 GHz','Both equally','Neither'],a:0,why:'Lower frequencies lose less strength passing through obstacles.'},
  {q:'A microwave oven mostly interferes with…',o:['5 GHz','2.4 GHz','Bluetooth only','Nothing'],a:1,why:'Microwave ovens leak noise around 2.4 GHz.'},
  {q:'SNR is the…',o:['Speed in Mbps','Signal minus noise, in dB','Number of walls','Router price'],a:1,why:'A strong signal still needs to be well above the noise to carry data quickly.'}]},
breaker:{lvl:1,mins:7,
 plain:'The breaker is there to protect the wires in your walls. If it keeps tripping, something is asking for too much power.',
 deep:'<p>Breakers combine a thermal element (bimetal strip, slow overload response) and a magnetic element (solenoid, instant response to a short circuit). Types B, C and D set the magnetic trip threshold. Residual current devices (RCDs) are separate: they trip on tiny leaks to earth to protect people from shock. Cable ratings depend on installation method and bundling.</p>',
 quiz:[
  {q:'What does a breaker mainly protect?',o:['The appliances','The cable in the wall','Your electricity bill','The meter'],a:1,why:'Overheated cable can start a fire, so the breaker is sized to the cable.'},
  {q:'A 3000 W heater on 230 V draws about…',o:['3 A','13 A','30 A','690 A'],a:1,why:'I = P ÷ V = 3000 ÷ 230 ≈ 13 A.'},
  {q:'Why is a 32 A breaker on a thin 10 A cable dangerous?',o:['It trips too early','It will not trip before the cable overheats','It wastes power','It makes noise'],a:1,why:'The cable can burn with currents the breaker considers normal.'}]},
energy:{lvl:1,mins:6,
 plain:'Your bill depends on how powerful something is and how long it is on. A small thing left on all day can cost more than a big thing used briefly.',
 deep:'<p>Time-of-use tariffs charge more at peak times, so moving the washing machine or EV charging to off-peak saves money. Heat pumps deliver 3 to 4 units of heat per unit of electricity, so a heat pump heater can cost far less to run than a resistive one. Carbon intensity of the grid also varies through the day.</p>',
 quiz:[
  {q:'A 2 kW heater runs for 3 hours. How much energy is that?',o:['2 kWh','5 kWh','6 kWh','60 kWh'],a:2,why:'Energy = power × time = 2 × 3 = 6 kWh.'},
  {q:'Which usually costs more each month?',o:['A kettle used twice a day','A heater used 3 hours a day','They cost the same','Neither costs anything'],a:1,why:'The kettle is powerful but only runs minutes, while the heater runs for hours.'},
  {q:'Compared with an old 60 W bulb, a 9 W LED saves about…',o:['15%','50%','85%','0%'],a:2,why:'(60 − 9) ÷ 60 = 85%.'}]},
tap:{lvl:1,mins:4,
 plain:'A drip a second looks harmless. Over a year it fills dozens of baths and costs next to nothing to fix.',
 deep:'<p>Leaks are also a signal. A toilet that runs on can waste hundreds of litres a day. A water meter that moves when everything is off means a hidden leak. In cold climates, a dripping tap in freezing weather is sometimes left on to stop pipes freezing, but proper pipe insulation is the better answer.</p>',
 quiz:[
  {q:'About how much water does a tap dripping once per second waste each year?',o:['16 L','160 L','1,600 L','160,000 L'],a:2,why:'About 4.3 L per day × 365 ≈ 1,580 L.'},
  {q:'The usual cause of a dripping tap is…',o:['Too much pressure','A worn washer','A blocked drain','Cold water'],a:1,why:'The rubber washer no longer seals against its seat.'},
  {q:'What is the best conclusion from this lesson?',o:['Small leaks do not matter','Small leaks add up and are cheap to fix','Taps always drip','Only big leaks cost money'],a:1,why:'Slow leaks run all day, every day.'}]}
};

/* Merge META into the lesson objects, then order lessons by course. */
LESSONS.forEach(function(L){
  var m=META[L.id]||{};
  L.lvl=m.lvl||L.lvl||2;L.mins=m.mins||L.mins||6;L.plain=m.plain||L.plain||'';L.deep=m.deep||L.deep||'';L.quiz=m.quiz||L.quiz||[];
});
LESSONS.sort(function(a,b){
  var ia=COURSES.map(function(c){return c.id;}).indexOf(a.course),ib=COURSES.map(function(c){return c.id;}).indexOf(b.course);
  return ia-ib;
});

/* Learning tracks: each lesson belongs to exactly one track. */
var TRACKS=[
 {id:'school',name:'School',who:'Pre-primary to Grade 12 (CBSE, ICSE, IB)',blurb:'Hands-on science for every class: forces, light, electricity, matter, the Earth, crops and money. Pick your board (CBSE, ICSE/ISC or IB) and level in the map to find the lesson that goes with your syllabus topic.',
  lessons:['seasons','crop','states','float','lever','cells','led','electromag','reflect','refract','pendulum','ramp','projectile','sound','ohm','gears','cycle','ph']},
 {id:'college',name:'College',who:'Undergraduates',blurb:'The same ideas with the equations next to them: capacitors, transformers, motors and digital logic.',
  lessons:['capacitor','gates','motor','transformer']},
 {id:'engineer',name:'Engineer',who:'Mechanical, electrical, controls',blurb:'Quantitative models you can push to their limits: control loops, flow in pipes, engines and brakes.',
  lessons:['pipe','engine','brakes','pid']},
 {id:'it',name:'IT',who:'Developers, support, sysadmins',blurb:'Binary at the bottom, how a download crosses the internet, why Wi-Fi drops, and how backends stay fast: pools, caches, load balancers, streams and queues.',
  lessons:['binary','packet','wifi','pool','cache','lb','stream','queue']},
 {id:'everyday',name:'Everyday',who:'Everyone else',blurb:'Practical know-how for your home, your bills and your savings, with no jargon.',
  lessons:['breaker','energy','tap','cistern','compound']}
];

/* Everyday tips. c = category, l = lesson to link to (optional). */
var TIP_CATS=['Electrical safety','Save energy','Water','Car care','Digital life','Study smart'];
var TIPS=[
 {c:'Electrical safety',t:'Add up the watts',b:'Before plugging several heaters or kettles into one extension lead, add up their wattage and check the lead\'s rating. Heaters and kettles are the usual culprits.',l:'breaker'},
 {c:'Electrical safety',t:'Do not just keep resetting a breaker',b:'If a breaker trips again soon after you reset it, unplug everything on that circuit and find the cause. Repeated tripping needs an electrician.',l:'breaker'},
 {c:'Electrical safety',t:'Water and electricity',b:'Never handle plugs or switches with wet hands, and keep mains-powered appliances away from baths, sinks and showers.',l:'breaker'},
 {c:'Electrical safety',t:'Label your fuse box',b:'Knowing which breaker controls which room saves time in an emergency. Label them once, in pencil on a card.',l:'breaker'},
 {c:'Electrical safety',t:'Warm plugs are a warning',b:'A plug or socket that feels hot or looks discoloured is a sign of a loose connection. Stop using it and have it checked.',l:'breaker'},
 {c:'Electrical safety',t:'Test smoke alarms monthly',b:'Press the test button once a month and replace the batteries or the whole unit as the maker advises.',l:'breaker'},
 {c:'Save energy',t:'Swap to LED',b:'An LED uses about 85% less power than an old incandescent bulb for the same light, and lasts far longer.',l:'energy'},
 {c:'Save energy',t:'Hunt the standby drain',b:'Small standby loads run 24 hours a day. Switch gadgets off at the wall or use a switched strip for TVs and consoles.',l:'energy'},
 {c:'Save energy',t:'Turn the thermostat down a degree',b:'Heating is usually the biggest bill. Lowering the thermostat by 1 °C can often save around 10% of heating costs.',l:'energy'},
 {c:'Save energy',t:'Wash cooler, wash full',b:'Most of a washing machine\'s energy goes into heating water. Modern detergents work well at 30 °C, and full loads use less energy per item.',l:'energy'},
 {c:'Save energy',t:'Look after the fridge',b:'Keep the door seals clean, leave a gap behind the fridge, and set it to about 3 to 5 °C. The freezer should be −18 °C.',l:'energy'},
 {c:'Save energy',t:'Boil only what you need',b:'Heating a full kettle for one cup wastes energy. Measure the water you need.',l:'energy'},
 {c:'Water',t:'Fix drips early',b:'A tap dripping once a second wastes more than a thousand litres a year. A new washer costs very little.',l:'tap'},
 {c:'Water',t:'Find your stopcock',b:'Know where your main water shut-off is and check twice a year that it turns. In a leak, it is the first thing you need.',l:'pipe'},
 {c:'Water',t:'Check the toilet for silent leaks',b:'Put a few drops of food colouring in the cistern and wait 15 minutes. If colour shows in the bowl, the valve is leaking.',l:'cistern'},
 {c:'Water',t:'Fat does not belong in the drain',b:'Cooking fat cools and sticks inside pipes. Wipe pans with paper and bin it.',l:'pipe'},
 {c:'Water',t:'Insulate pipes before winter',b:'Frozen pipes burst when the ice expands. Insulate exposed pipes, and keep heating on low if you go away in freezing weather.',l:'pipe'},
 {c:'Water',t:'Weak shower? Check the head',b:'Limescale blocks the small holes in a shower head. Soaking it in white vinegar often brings the flow back.',l:'pipe'},
 {c:'Car care',t:'Tyre pressure, monthly',b:'Check pressure when the tyres are cold, using the figure in the door frame or handbook. The right pressure improves grip, wear and fuel use.',l:'brakes'},
 {c:'Car care',t:'Listen to your brakes',b:'Squealing, grinding or a soft pedal means get them checked soon. Pads are cheap, discs less so.',l:'brakes'},
 {c:'Car care',t:'Speed doubles the danger',b:'Twice the speed means about four times the braking distance. Leave a bigger gap than you think you need.',l:'brakes'},
 {c:'Car care',t:'Check the oil level',b:'Check the oil with the engine off and the car level, and top up as the handbook says. Low oil ruins engines.',l:'engine'},
 {c:'Car care',t:'Slow to crank? Test the battery',b:'Cold weather and corroded terminals both hurt a 12 V battery. A cleaning and a quick test often saves a breakdown.',l:'cells'},
 {c:'Car care',t:'Red warning lights mean stop',b:'A red light such as oil pressure or temperature means pull over safely. Amber means get it checked soon.',l:'engine'},
 {c:'Digital life',t:'Place the router well',b:'Put the router high, central and in the open, not in a cupboard or behind the TV.',l:'wifi'},
 {c:'Digital life',t:'Pick the right band',b:'Use 5 GHz for speed when you are close, and 2.4 GHz when you need range through walls.',l:'wifi'},
 {c:'Digital life',t:'Use two-factor sign-in',b:'Turn on two-factor authentication for email and banking. It stops most account takeovers.',l:'gates'},
 {c:'Digital life',t:'Back up with 3-2-1',b:'Keep three copies of important files, on two different kinds of storage, with one stored somewhere else.',l:'binary'},
 {c:'Digital life',t:'Be kind to your phone battery',b:'Heat is the enemy. Avoid leaving the phone in a hot car, and charging to 100% and draining to 0% all the time wears the battery faster.',l:'cells'},
 {c:'Study smart',t:'Predict before you play',b:'Before moving a slider, guess what will happen. Being wrong is when you learn the most.',l:'lever'},
 {c:'Study smart',t:'Explain it out loud',b:'If you can explain a lesson to someone else without looking, you understand it. If you get stuck, that is the part to revisit.',l:'gears'},
 {c:'Study smart',t:'Always check the units',b:'Most calculation errors are unit mistakes: mA against A, kW against W, mm against m. Write the units next to every number.',l:'energy'}
];
