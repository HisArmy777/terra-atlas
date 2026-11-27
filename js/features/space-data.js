/* ---------- Space data: bodies, facts, nearby stars, exoplanets, galaxies, spacecraft, constellations ----------
   Radii in km. Facts are kept short and well established. */
{
const LY=9.4607e15,AU=1.495978707e11;
const B=(id,name,kind,r,color,facts,o={})=>({id,name,kind,r,color,facts,...o});
const BODIES=[
 B('sun','Sun','star',696340,'#ffd27a',['A middle-aged yellow dwarf star about 4.6 billion years old.','Holds 99.8% of all the mass in the solar system.','Its light takes about 8 minutes 20 seconds to reach Earth.'],{body:'Sun'}),
 B('mercury','Mercury','planet',2439.7,'#a7a19a',['The smallest planet and the closest to the Sun.','A year lasts 88 Earth days.','It has almost no atmosphere, so nights fall to about −180 °C.'],{body:'Mercury',order:1}),
 B('venus','Venus','planet',6051.8,'#e7c98f',['The hottest planet, about 465 °C at the surface, because of its thick carbon dioxide air.','It spins backwards, very slowly: a day is longer than its year.','The brightest planet in our sky.'],{body:'Venus',order:2}),
 B('earth','Earth','planet',6371,'#4f8fb0',['The only world known to have life.','About 71% of the surface is ocean.','One Moon, and a year of 365.25 days.'],{body:'Earth',order:3}),
 B('mars','Mars','planet',3389.5,'#c8643c',['The red planet: its dust is rich in iron oxide.','Olympus Mons is the tallest volcano in the solar system, about 22 km high.','Two small moons, Phobos and Deimos.'],{body:'Mars',order:4}),
 B('jupiter','Jupiter','planet',69911,'#d8b48a',['The largest planet: more than 1,300 Earths would fit inside.','The Great Red Spot is a storm wider than Earth.','It has nearly 100 known moons.'],{body:'Jupiter',order:5,bands:['#e8d2b0','#c99b6d','#efe0c7','#b8835a']}),
 B('saturn','Saturn','planet',58232,'#e6cf9c',['Its rings are mostly ice, hundreds of thousands of km wide but often only tens of meters thick.','Saturn is less dense than water.','It has the most known moons of any planet.'],{body:'Saturn',order:6,rings:1,bands:['#efe0b8','#d9bf8a','#f3e6c6']}),
 B('uranus','Uranus','planet',25362,'#9fd8df',['It spins on its side, tilted about 98 degrees.','An ice giant made mostly of water, methane and ammonia ices.','A year lasts 84 Earth years.'],{body:'Uranus',order:7}),
 B('neptune','Neptune','planet',24622,'#4f6fd8',['The windiest planet: gusts reach about 2,000 km/h.','Found in 1846 by mathematics before anyone saw it.','A year lasts 165 Earth years.'],{body:'Neptune',order:8}),
 B('pluto','Pluto','dwarf planet',1188.3,'#cdb79e',['A dwarf planet in the Kuiper Belt.','New Horizons flew past it in 2015 and found a heart-shaped plain of nitrogen ice.','Smaller than Earth’s Moon.'],{body:'Pluto'}),
 B('moon','Moon','moon',1737.4,'#cfc8bb',['Earth’s only natural satellite, about 384,400 km away.','The same face always points at Earth.','Twelve people walked on it between 1969 and 1972.'],{parent:'earth'}),
 B('io','Io','moon',1821.6,'#e8d36a',['The most volcanic world in the solar system.','Squeezed by Jupiter’s gravity, its insides stay molten.'],{parent:'jupiter',jm:'io'}),
 B('europa','Europa','moon',1560.8,'#d9d2c2',['An ice shell over a salty ocean that may hold more water than all of Earth’s oceans.','One of the best places to look for life beyond Earth.'],{parent:'jupiter',jm:'europa'}),
 B('ganymede','Ganymede','moon',2634.1,'#a89f92',['The largest moon in the solar system, bigger than Mercury.','The only moon with its own magnetic field.'],{parent:'jupiter',jm:'ganymede'}),
 B('callisto','Callisto','moon',2410.3,'#7d7468',['One of the most heavily cratered surfaces in the solar system.'],{parent:'jupiter',jm:'callisto'}),
 B('titan','Titan','moon',2574.7,'#d99a4a',['The only moon with a thick atmosphere.','It has lakes and seas of liquid methane and ethane.','The Huygens probe landed there in 2005.'],{parent:'saturn',orbit:{a:1221870,P:15.945,ph:0.3}}),
 B('enceladus','Enceladus','moon',252.1,'#f2f4f6',['Geysers at its south pole spray water from an ocean under the ice.','One of the brightest objects in the solar system: its ice reflects almost all sunlight.'],{parent:'saturn',orbit:{a:237948,P:1.370,ph:0.7}})];
const SPACECRAFT=[
 {id:'iss',name:'International Space Station',facts:['Orbits about 420 km up, going round Earth every 92 minutes.','People have lived on board without a break since November 2000.'],where:'Low Earth orbit'},
 {id:'jwst',name:'James Webb Space Telescope',facts:['Launched on 25 December 2021.','It orbits the Sun–Earth L2 point, about 1.5 million km from Earth, away from the Sun.','Its 6.5 m gold-coated mirror sees in infrared.'],where:'Sun–Earth L2'},
 {id:'v1',name:'Voyager 1',facts:['Launched in 1977; the most distant human-made object.','Crossed into interstellar space in 2012.'],ra:257.6,dec:12.1,au0:167,rate:3.57},
 {id:'v2',name:'Voyager 2',facts:['Launched in 1977; the only spacecraft to visit Uranus and Neptune.','Reached interstellar space in 2018.'],ra:300.5,dec:-59.6,au0:139.5,rate:3.2}];
/* Halley’s Comet orbital elements (J2000 ecliptic) */
const HALLEY={id:'halley',name:'Halley’s Comet',a:17.83,e:.96714,i:162.26,node:58.42,peri:111.33,tp:Date.UTC(1986,1,9),P:75.3,facts:['Comes back about every 75 to 76 years.','Last seen from Earth in 1986; next expected in mid-2061.','Its dust makes the Eta Aquariids and Orionids meteor showers.']};
/* nearby stars: RA/Dec in degrees, distance in light-years */
const STARS=[
 ['Proxima Centauri',217.43,-62.68,4.24,'red dwarf','The closest star to the Sun.',['Proxima b (in the habitable zone)','Proxima d']],
 ['Alpha Centauri A & B',219.9,-60.83,4.37,'Sun-like pair','The closest Sun-like stars; visible to the naked eye from the Southern Hemisphere.'],
 ['Barnard’s Star',269.45,4.69,5.96,'red dwarf','The fastest-moving star across our sky.',['Barnard b','Barnard c','Barnard d','Barnard e']],
 ['Wolf 359',164.12,7.01,7.86,'red dwarf','A small, faint flare star.'],
 ['Lalande 21185',165.83,35.97,8.31,'red dwarf','One of the brightest red dwarfs in our sky, though still too faint to see without a telescope.',['Lalande 21185 b']],
 ['Sirius',101.29,-16.72,8.6,'white star + white dwarf','The brightest star in the night sky.'],
 ['Epsilon Eridani',53.23,-9.46,10.5,'young orange dwarf','Surrounded by dusty debris disks.',['Epsilon Eridani b']],
 ['Ross 128',176.94,.8,11,'quiet red dwarf','A calm red dwarf.',['Ross 128 b']],
 ['Procyon',114.83,5.22,11.46,'white star + white dwarf','The brightest star in Canis Minor.'],
 ['61 Cygni',316.73,38.75,11.4,'orange dwarf pair','The first star (after the Sun) to have its distance measured, in 1838.'],
 ['Tau Ceti',26.02,-15.94,11.9,'Sun-like star','One of the nearest single Sun-like stars.',['Tau Ceti e (candidate)','Tau Ceti f (candidate)']],
 ['Luyten’s Star',111.85,5.23,12.3,'red dwarf','A red dwarf in Canis Minor.',['Luyten b','Luyten c']],
 ['Teegarden’s Star',43.25,16.88,12.5,'red dwarf','Very faint and very close.',['Teegarden b','Teegarden c']],
 ['Altair',297.7,8.87,16.7,'white star','It spins so fast it is squashed at the equator.'],
 ['Vega',279.23,38.78,25,'white star','Part of the Summer Triangle; once the north star and will be again in about 12,000 years.'],
 ['Fomalhaut',344.41,-29.62,25.1,'white star','Surrounded by a wide dust ring.'],
 ['Pollux',116.33,28.03,33.8,'orange giant','The brightest star in Gemini.',['Pollux b']],
 ['Arcturus',213.92,19.18,36.7,'orange giant','The brightest star in the northern sky.'],
 ['TRAPPIST-1',346.62,-5.04,40.7,'ultra-cool red dwarf','Seven Earth-sized planets, three or four in the habitable zone.',['TRAPPIST-1 b','c','d','e','f','g','h']],
 ['55 Cancri',133.15,28.33,41,'Sun-like pair','Five known planets.',['55 Cnc b','c','d','e','f']],
 ['Capella',79.17,46,42.9,'pair of yellow giants','The brightest star in Auriga.'],
 ['Aldebaran',68.98,16.51,65,'orange giant','The red eye of Taurus the bull.'],
 ['Regulus',152.09,11.97,79,'blue-white star','The heart of Leo.'],
 ['Betelgeuse',88.79,7.41,550,'red supergiant','A huge, aging star in Orion that will one day explode as a supernova.'],
 ['Rigel',78.63,-8.2,860,'blue supergiant','Orion’s brightest star.'],
 ['Polaris',37.95,89.26,433,'yellow supergiant','The North Star, almost directly above Earth’s North Pole.'],
 ['Deneb',310.36,45.28,2600,'white supergiant','One of the most luminous stars we can see.']].map(s=>({name:s[0],ra:s[1],dec:s[2],ly:s[3],type:s[4],fact:s[5],planets:s[6]||null}));
const GALAXIES=[
 {id:'mw',name:'Milky Way',ra:266.4,dec:-28.94,ly:26700,size:100000,facts:['Our home galaxy: a barred spiral with 100 to 400 billion stars.','The Sun takes about 230 million years to go round it once.','A supermassive black hole, Sagittarius A*, sits at its center.']},
 {id:'lmc',name:'Large Magellanic Cloud',ra:80.89,dec:-69.76,ly:160000,size:14000,facts:['A satellite galaxy of the Milky Way, easy to see from the Southern Hemisphere.']},
 {id:'smc',name:'Small Magellanic Cloud',ra:13.19,dec:-72.83,ly:200000,size:7000,facts:['A small dwarf galaxy orbiting the Milky Way.']},
 {id:'m31',name:'Andromeda Galaxy',ra:10.68,dec:41.27,ly:2.5e6,size:220000,facts:['The nearest big galaxy, about 2.5 million light-years away.','The farthest thing most people can see without a telescope.','It is heading toward the Milky Way; they should merge in a few billion years.']},
 {id:'m33',name:'Triangulum Galaxy',ra:23.46,dec:30.66,ly:2.73e6,size:60000,facts:['The third-largest galaxy in our Local Group.']}];
const CONS_MEAN={And:'the chained princess',Ant:'the air pump',Aps:'the bird of paradise',Aqr:'the water bearer',Aql:'the eagle',Ara:'the altar',Ari:'the ram',Aur:'the charioteer',Boo:'the herdsman',Cae:'the chisel',Cam:'the giraffe',Cnc:'the crab',CVn:'the hunting dogs',CMa:'the great dog',CMi:'the lesser dog',Cap:'the sea goat',Car:'the keel of a ship',Cas:'the queen',Cen:'the centaur',Cep:'the king',Cet:'the whale',Cha:'the chameleon',Cir:'the compass',Col:'the dove',Com:'Berenice’s hair',CrA:'the southern crown',CrB:'the northern crown',Crv:'the crow',Crt:'the cup',Cru:'the southern cross',Cyg:'the swan',Del:'the dolphin',Dor:'the swordfish',Dra:'the dragon',Equ:'the little horse',Eri:'the river',For:'the furnace',Gem:'the twins',Gru:'the crane',Her:'the hero Hercules',Hor:'the clock',Hya:'the water snake',Hyi:'the little water snake',Ind:'the Indian',Lac:'the lizard',Leo:'the lion',LMi:'the little lion',Lep:'the hare',Lib:'the scales',Lup:'the wolf',Lyn:'the lynx',Lyr:'the lyre',Men:'the table mountain',Mic:'the microscope',Mon:'the unicorn',Mus:'the fly',Nor:'the carpenter’s square',Oct:'the octant',Oph:'the serpent bearer',Ori:'the hunter',Pav:'the peacock',Peg:'the winged horse',Per:'the hero Perseus',Phe:'the phoenix',Pic:'the painter’s easel',Psc:'the fishes',PsA:'the southern fish',Pup:'the stern of a ship',Pyx:'the ship’s compass',Ret:'the net',Sge:'the arrow',Sgr:'the archer',Sco:'the scorpion',Scl:'the sculptor',Sct:'the shield',Ser:'the serpent',Sex:'the sextant',Tau:'the bull',Tel:'the telescope',Tri:'the triangle',TrA:'the southern triangle',Tuc:'the toucan',UMa:'the great bear',UMi:'the little bear',Vel:'the sails of a ship',Vir:'the maiden',Vol:'the flying fish',Vul:'the little fox'};
window.SPACE={LY,AU,BODIES,SPACECRAFT,HALLEY,STARS,GALAXIES,CONS_MEAN,CEL:'https://cdn.jsdelivr.net/npm/d3-celestial@0.7.35/data/'};
}
