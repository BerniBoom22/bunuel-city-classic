"use strict";
/* =====================================================================
   BUÑUEL CITY CLASSIC PLUS
   Puesta al día 2D con el contenido de Buñuel City 3D: Alcañiz,
   Andorra, La Calandina, Mohamed, Don Manolito, TORBA, Cristalero,
   Don Síndrome, carretilleros, Don Juanito, VULCAPALOTS, delitos,
   misiones históricas, ojos, teletransporte, pausa y calidad.
   ===================================================================== */

// ---------- Estado ampliado ----------
const PLUS = {
  started: false, mohamedDone: false, mohamedState: "idle", mohamedT: 0,
  missionIndex: 0, missionStep: 0, missionBoxOpen: false, missionDialog: "",
  eyes: new Set(), photos: new Set(), discovered: new Set(), activities: {},
  crystals: 0, loot: 0, pin: null, pinMode: false, quality: "media",
  settings: { fps: false, vibration: true, bigText: false, contrast: false, reduceMotion: false },
  permissions: {}, inside: null, boat: null, swimming: false, radio: 0,
  saveT: 0, playTime: 0, crystalStep: 0, crystalCd: 0, torbaCd: 0, vulcaCd: 0,
  fishing: null, race: null, petancaCd: 0, drumCd: 0, shopRobCd: 0,
  garageCar: null, choice: null, bannerT: 0, bubbleT: 0, lastCrimeT: 0,
  punchT: 0, punchCd: 0, sirenOn: false, shiftCd: 0, museumDone: false, cinemaDone: false,
};
const SAVE_KEY = "bunuel-city-classic-save-v2";
const SETTINGS_KEY = "bunuel-city-classic-settings-v2";
const QUALITIES = {
  baja:  { label: "Baja", dpr: 1, particles: 0.3, shadow: 0.12, detail: 0.45, water: 0.4 },
  media: { label: "Media", dpr: 1.35, particles: 0.65, shadow: 0.2, detail: 0.75, water: 0.7 },
  alta:  { label: "Alta", dpr: 2, particles: 1, shadow: 0.28, detail: 1, water: 1 },
  ultra: { label: "Ultra", dpr: 2.5, particles: 1.45, shadow: 0.36, detail: 1.25, water: 1.3 },
};
function quality() { return QUALITIES[PLUS.quality] || QUALITIES.media; }
function vibrate(ms) { if (PLUS.settings.vibration && navigator.vibrate) try { navigator.vibrate(ms); } catch (e) {} }

// ---------- Ampliación del mundo ----------
WORLD.w = 5800; WORLD.h = 3400;
const ALCANIZ = { x: 4750, y: 620 };
const ANDORRA = { x: 520, y: 470 };
const TERMICA = { x: 270, y: 250 };
const CALANDINA = { x: 3150, y: 1680, spawnX: 3470, spawnY: 1680 };
const HOUSE = { x: 2110, y: 1460 };
const LAB = { x: 2980, y: 1585 };
const TORBA = { x: 3120, y: 1575 };
const VULCA = { x: 3235, y: 1575 };
const CALIBRATOR = { x: 3340, y: 1575 };
const ALMAZARA = { x: 1450, y: 650 };
const EMBARCADERO = { x: 2020, y: 2335 };

ZONES.push(
  { x: 3800, y: 0, w: 2000, h: 1500, color: "#8ba35e" },
  { x: 4300, y: 250, w: 950, h: 760, color: "#b8a888" },
  { x: 0, y: 0, w: 1150, h: 950, color: "#a9a06d" },
  { x: 120, y: 180, w: 850, h: 650, color: "#b3a284" },
  { x: 2850, y: 1400, w: 760, h: 560, color: "#9a9a92" },
  { x: 3800, y: 1500, w: 2000, h: 1900, color: "#7d9a55" },
  { x: 0, y: 2750, w: 5800, h: 650, color: "#81965c" }
);
ROADS.push(
  { pts: [[2450,1250],[3050,1120],[3800,900],[4350,760],[4750,700],[5450,620]], w:34, tipo:"carretera", nombre:"N-420 → Alcañiz" },
  { pts: [[4750,700],[4750,620]], w:28, tipo:"calle", nombre:"Plaza de Alcañiz" },
  { pts: [[4380,620],[5120,620]], w:24, tipo:"calle", nombre:"Calle Mayor de Alcañiz" },
  { pts: [[4750,350],[4750,900]], w:24, tipo:"calle" },
  { pts: [[1250,1080],[900,820],[620,560],[520,500]], w:30, tipo:"carretera", nombre:"A-1407 → Andorra" },
  { pts: [[180,470],[860,470]], w:24, tipo:"calle", nombre:"Calle Mayor de Andorra" },
  { pts: [[520,220],[520,760]], w:24, tipo:"calle" },
  { pts: [[520,470],[350,360],[270,300]], w:26, tipo:"carretera", nombre:"Camino de la central térmica" },
  { pts: [[2450,1250],[2850,1450],[3150,1680],[3600,1680],[4200,1780]], w:32, tipo:"carretera", nombre:"A-226 · La Calandina" },
  { pts: [[2880,1680],[3520,1680]], w:42, tipo:"calle", nombre:"Patio de La Calandina" },
  { pts: [[2075,1320],[2075,1560]], w:22, tipo:"calle", nombre:"Calle Virgen del Campo" },
  { pts: [[1450,980],[1450,650]], w:22, tipo:"camino", nombre:"Camino de la almazara" }
);
// Limpiar edificios base donde van los nuevos complejos/pueblos/casa
function clearBuildings(x, y, w, h) {
  for (let i = buildings.length - 1; i >= 0; i--) {
    const b = buildings[i];
    if (b.x + b.w > x && b.x < x + w && b.y + b.h > y && b.y < y + h) buildings.splice(i, 1);
  }
}
clearBuildings(4300, 250, 950, 760);
clearBuildings(80, 120, 980, 760);
clearBuildings(2850, 1400, 760, 560);
clearBuildings(2050, 1400, 190, 170);
clearBuildings(1380, 580, 180, 150);

const interiors = [];
function addInterior(x, y, w, h, nombre, tipo, color, techo) {
  const b = addBuilding(x, y, w, h, nombre, color, techo);
  b.enterable = true; b.tipo = tipo;
  b.door = { x: x + w / 2, y: y + h, w: 34 };
  interiors.push(b); return b;
}
function markInterior(nombre, tipo) {
  const b = buildings.find(v => v.nombre === nombre);
  if (b) { b.enterable = true; b.tipo = tipo; b.door = { x: b.x + b.w/2, y: b.y + b.h, w: 38 }; interiors.push(b); }
  return b;
}
markInterior("Iglesia de la Esperanza", "iglesia");
markInterior("Centro Buñuel Calanda", "cine");
markInterior("Tienda del pueblo", "tienda");
const barBuilding = addInterior(2025, 1305, 105, 72, "Bar de la Plaza", "bar", "#f0dfbd", "#a5573a");
const houseBuilding = addInterior(HOUSE.x - 62, HOUSE.y - 48, 124, 96, "Tu casa · calle Virgen del Campo", "casa", "#efe3cc", "#b0623f");
addBuilding(HOUSE.x + 82, HOUSE.y - 42, 92, 84, "Garaje", "#d8d2c2", "#5a6a72");
const almazaraBuilding = addInterior(ALMAZARA.x - 80, ALMAZARA.y - 52, 160, 104, "Almazara · Aceite del Bajo Aragón", "almazara", "#e8ddc2", "#6d7a3f");

// Alcañiz: plaza, colegiata, castillo, casas y 3 kebabs
addBuilding(ALCANIZ.x - 70, ALCANIZ.y - 250, 140, 130, "Colegiata de Santa María", "#d8c49a", "#7c4a34");
addBuilding(ALCANIZ.x + 285, ALCANIZ.y - 300, 130, 105, "Castillo calatravo de Alcañiz", "#b7a37e", "#8a7550");
const kebabs = [
  addInterior(ALCANIZ.x - 285, ALCANIZ.y - 55, 150, 105, "KEBAB ALCAÑIZ", "kebab", "#f3dfba", "#c0392b"),
  addInterior(ALCANIZ.x + 150, ALCANIZ.y - 55, 150, 105, "DÖNER PALACE", "kebab", "#ead9ff", "#6c3483"),
  addInterior(ALCANIZ.x - 75, ALCANIZ.y + 145, 150, 105, "KEBAB EL CASTILLO", "kebab", "#ffe4b8", "#b9770e"),
];
for (const [x,y] of [[4420,390],[4550,390],[4920,390],[5050,390],[4420,760],[4550,790],[4920,790],[5050,760],[4620,300],[4880,300]])
  addBuilding(x, y, 78, 62);

// Andorra: iglesia, ayuntamiento, museo, bar, casas, ermita y térmica
addBuilding(ANDORRA.x - 75, ANDORRA.y - 235, 150, 125, "Iglesia de la Natividad", "#d8c49a", "#7c4a34");
addBuilding(ANDORRA.x - 285, ANDORRA.y - 90, 130, 82, "Ayuntamiento de Andorra", "#e9d9b8", "#8f4a30");
const museumBuilding = addInterior(ANDORRA.x + 165, ANDORRA.y - 105, 150, 105, "Museo Minero MWINAS", "museo", "#d9c9a8", "#5d4037");
addInterior(ANDORRA.x - 285, ANDORRA.y + 95, 130, 88, "Bar El Minero", "bar", "#f0dfbd", "#795548");
addBuilding(ANDORRA.x + 300, ANDORRA.y - 330, 70, 60, "Ermita de San Macario", "#e9dcbc", "#8f4a30");
for (const [x,y] of [[230,610],[360,650],[650,650],[790,610],[250,300],[760,300],[850,500],[160,520]])
  addBuilding(x, y, 76, 60);
addBuilding(TERMICA.x - 150, TERMICA.y - 55, 300, 120, "Central Térmica de Andorra · nave de turbinas", "#c9c9c2", "#607d8b");
addBuilding(TERMICA.x + 185, TERMICA.y - 35, 120, 80, "Parque de carbón", "#4e4e4e", "#263238");

// La Calandina: naves, muelles, oficinas, laboratorio y línea
addBuilding(2960, 1455, 560, 105, "LA CALANDINA", "#e8ddc2", "#7d8a4a");
addBuilding(2960, 1780, 300, 110, "Cámaras frigoríficas", "#dfe9ec", "#607d8b");
addBuilding(3300, 1780, 220, 110, "Nave de expediciones", "#e8ddc2", "#7d8a4a");
addBuilding(3385, 1485, 120, 82, "Oficinas", "#efe3cc", "#96502f");
const labBuilding = addInterior(LAB.x - 88, LAB.y - 58, 176, 116, "LABORATORIO · Cristales y química", "laboratorio", "#e8f4f8", "#2e86ab");

// Árboles y farolas de los nuevos lugares
scatterTrees(90, 3950, 80, 5650, 1350, "olivo");
scatterTrees(70, 60, 760, 1200, 1250, "olivo");
scatterTrees(80, 3650, 1500, 5650, 2300, "melocotonero");
for (let x = 4400; x <= 5100; x += 140) lamps.push([x, ALCANIZ.y - 28], [x, ALCANIZ.y + 28]);
for (let x = 220; x <= 820; x += 140) lamps.push([x, ANDORRA.y - 28], [x, ANDORRA.y + 28]);
for (let x = 2920; x <= 3500; x += 145) lamps.push([x, 1625], [x, 1745]);

POIS.push(
  { x: ALCANIZ.x, y: ALCANIZ.y, nombre: "Alcañiz 🥙", desc: "Pueblo pequeño en esta recreación, capital de los kebabs: tres locales alrededor de la plaza, colegiata y castillo calatravo." },
  { x: ANDORRA.x, y: ANDORRA.y, nombre: "Andorra (Teruel) ⛏️", desc: "De Teruel, no del país: plaza, iglesia de la Natividad, Museo Minero y tambores." },
  { x: TERMICA.x, y: TERMICA.y, nombre: "Central Térmica de Andorra 🏭", desc: "Complejo visitable con chimenea, nave de turbinas y parque de carbón. Demolida en la realidad; aquí sigue en pie." },
  { x: CALANDINA.x, y: CALANDINA.y, nombre: "La Calandina 🏭🍑", desc: "Mega complejo del melocotón: naves, muelles, báscula, laboratorio, TORBA y VULCAPALOTS. Manda Don Manolito." },
  { x: TORBA.x, y: TORBA.y, nombre: "La TORBA", desc: "La tolva enorme de recepción. No tocar sin permiso de Don Manolito." },
  { x: VULCA.x, y: VULCA.y, nombre: "VULCAPALOTS", desc: "Vuelca la fruta en la calibradora, bajo la vigilancia heroica de Don Juanito." },
  { x: LAB.x, y: LAB.y, nombre: "Laboratorio del Cristalero 🔬", desc: "Cristales minerales y química escolar entre matraces de colores." },
  { x: HOUSE.x, y: HOUSE.y, nombre: "Tu casa · calle Virgen del Campo", desc: "Tu base en Calanda: duerme, guarda partida y deja el coche en el garaje." },
  { x: ALMAZARA.x, y: ALMAZARA.y, nombre: "Almazara", desc: "Aceite del Bajo Aragón: oro líquido de olivas calandinas." }
);
LABELS.push(
  { x: ALCANIZ.x, y: ALCANIZ.y - 335, t: "ALCAÑIZ 🥙", grande: true },
  { x: ANDORRA.x, y: ANDORRA.y - 300, t: "ANDORRA ⛏️", grande: true },
  { x: TERMICA.x, y: TERMICA.y - 150, t: "Central Térmica 🏭" },
  { x: CALANDINA.x, y: CALANDINA.y - 285, t: "LA CALANDINA 🏭🍑", grande: true },
  { x: TORBA.x, y: TORBA.y - 105, t: "TORBA" },
  { x: VULCA.x, y: VULCA.y - 105, t: "VULCAPALOTS" },
  { x: LAB.x, y: LAB.y - 92, t: "LABORATORIO 🔬" },
  { x: HOUSE.x, y: HOUSE.y - 82, t: "Calle Virgen del Campo" },
  { x: ALMAZARA.x, y: ALMAZARA.y - 88, t: "Almazara" }
);

// Etiquetas de teletransporte con spawnpoints cuidados
const TELEPORTS = [
  ["Plaza de España", PLAZA.x, PLAZA.y + 55, -Math.PI/2], ["Centro Buñuel", 2225, 1305, -Math.PI/2],
  ["Templo del Pilar", 2300, 1445, -Math.PI/2], ["Plaza de la Hoya", 1850, 990, Math.PI/2],
  ["Arco de San Roque", 1415, 1285, -Math.PI/2], ["Plaza de toros", 2555, 1320, 0],
  ["Monte Calvario", 1180, 1035, -Math.PI/2], ["Los Arcos", 2620, 2005, -Math.PI/2],
  ["Puente Nuevo", 1915, 1785, Math.PI/2], ["Embalse", 2020, 2300, Math.PI/2],
  ["Desierto", 3070, 2290, -Math.PI/2], ["Huerta", 900, 1660, 0],
  ["Almazara", ALMAZARA.x, ALMAZARA.y + 82, -Math.PI/2],
  ["La Calandina 🏭🍑", CALANDINA.spawnX, CALANDINA.spawnY, Math.PI],
  ["TORBA", TORBA.x, TORBA.y + 105, -Math.PI/2], ["VULCAPALOTS", VULCA.x, VULCA.y + 105, -Math.PI/2],
  ["Laboratorio 🔬", LAB.x, LAB.y + 92, -Math.PI/2],
  ["Alcañiz 🥙", ALCANIZ.x, ALCANIZ.y + 45, -Math.PI/2],
  ["Andorra ⛏️", ANDORRA.x, ANDORRA.y + 45, -Math.PI/2],
  ["Museo Minero", ANDORRA.x + 240, ANDORRA.y + 28, -Math.PI/2],
  ["Central Térmica 🏭", TERMICA.x + 190, TERMICA.y + 95, Math.PI],
  ["Tu casa 🏠", HOUSE.x, HOUSE.y + 82, -Math.PI/2],
].map(([nombre,x,y,angle]) => ({ nombre, x, y, angle }));

// Spawnpoints y complejos sin árboles que empujen al jugador
for(let i=trees.length-1;i>=0;i--){const t=trees[i];
  if(TELEPORTS.some(s=>dist(t.x,t.y,s.x,s.y)<58)||
     (t.x>2860&&t.x<3560&&t.y>1400&&t.y<1960)||
     (t.x>4300&&t.x<5250&&t.y>250&&t.y<1010)||
     (t.x>80&&t.x<1060&&t.y>100&&t.y<880))trees.splice(i,1);}
// 33 ojos de Buñuel
const EYE_SPOTS = [
  [PLAZA.x+95,PLAZA.y-70,"Calanda"],[2225,1234,"Calanda"],[1800,1345,"Calanda"],[2300,1372,"Calanda"],
  [1850,921,"Calanda"],[1420,880,"Calanda"],[1180,980,"Calanda"],[1415,1208,"Calanda"],
  [2019,1023,"Calanda"],[2395,932,"Calanda"],[900,1660,"Huerta"],[1655,1702,"Huerta"],
  [ALMAZARA.x,ALMAZARA.y,"Almazara"],[2620,1905,"Los Arcos"],[1915,1895,"Río"],[2100,2380,"Embalse"],
  [3070,2195,"Desierto"],[2680,1320,"Calanda"],[3150,1500,"La Calandina"],[TORBA.x,TORBA.y-80,"La Calandina"],
  [LAB.x,LAB.y,"La Calandina"],[VULCA.x,VULCA.y-80,"La Calandina"],[3470,1680,"La Calandina"],
  [ALCANIZ.x,ALCANIZ.y,"Alcañiz"],[ALCANIZ.x-210,ALCANIZ.y,"Alcañiz"],[ALCANIZ.x+225,ALCANIZ.y,"Alcañiz"],
  [ALCANIZ.x,ALCANIZ.y+195,"Alcañiz"],[ALCANIZ.x+350,ALCANIZ.y-245,"Alcañiz"],
  [ANDORRA.x,ANDORRA.y,"Andorra"],[ANDORRA.x+240,ANDORRA.y-50,"Andorra"],[ANDORRA.x+335,ANDORRA.y-300,"Andorra"],
  [TERMICA.x,TERMICA.y,"Andorra"],[HOUSE.x,HOUSE.y,"Calanda"],
];
const eyes = EYE_SPOTS.map(([x,y,zona],i) => ({ id:i, x, y, zona }));

// Personajes con nombre
const npcs = [];
function addNpc(id, nombre, x, y, opts) {
  const n = Object.assign({ id, nombre, x, y, homeX:x, homeY:y, angle:0, phase:rr(0,TAU),
    color:"#34558b", skin:"#e8b98d", hair:"#3a2a1c", speed:42, route:null, routeI:0,
    bubble:"", bubbleT:0, greetCd:0, down:0, panic:0, changeT:2 }, opts || {});
  npcs.push(n); return n;
}
const mohamed = addNpc("mohamed","Mohamed",PLAZA.x-235,PLAZA.y,{color:"#1e7a4f",skin:"#8d5524",hair:"#111",curly:true,tracksuit:true});
const manolito = addNpc("manolito","Don Manolito · ENCARGADO SUPREMO",CALANDINA.spawnX-58,CALANDINA.spawnY-28,
  {color:"#1e7a4f",glasses:true,mouseTeeth:true,corbata:true,clipboard:true,angle:0});
const cristalero = addNpc("cristalero","El Cristalero",LAB.x,LAB.y-18,{color:"#f4f4f4",labcoat:true,safetyGlasses:true});
const sindrome = addNpc("sindrome","Don Síndrome",3150,1680,{color:"#f0b429",cap:"#c0392b",speed:58,
  route:[[3000,1680],[3300,1680],[3400,1800],[3100,1830],[2980,1750],[LAB.x+120,LAB.y+80],[TORBA.x,TORBA.y+110]]});
const juanito = addNpc("juanito","Don Juanito",VULCA.x+72,VULCA.y+58,{color:"#2456c8",superhero:true,cape:"#c0392b"});
const encargado = addNpc("encargado","Encargado de oficina",3445,1605,{color:"#795548"});
const guardias = [
  addNpc("guardia1","Guardia Civil",PLAZA.x-180,PLAZA.y+150,{color:"#1d4d2b",guard:true}),
  addNpc("guardia2","Guardia Civil",2225,1360,{color:"#1d4d2b",guard:true}),
  addNpc("guardia3","Guardia Civil",ALCANIZ.x-130,ALCANIZ.y+120,{color:"#1d4d2b",guard:true}),
];
addNpc("kebab1","Yusuf",kebabs[0].x+75,kebabs[0].y+34,{color:"#7b241c",apron:true});
addNpc("kebab2","Emre",kebabs[1].x+75,kebabs[1].y+34,{color:"#4a235a",apron:true});
addNpc("kebab3","Karim",kebabs[2].x+75,kebabs[2].y+34,{color:"#7e5109",apron:true});
addNpc("camarero","Camarero",barBuilding.x+52,barBuilding.y+28,{color:"#222",apron:true});
const dogs = [];
for (let i=0;i<6;i++) dogs.push({x:PLAZA.x+rr(-260,260),y:PLAZA.y+rr(-180,180),angle:rr(0,TAU),phase:rr(0,TAU),owner:i});
const breakables = [];
for (const [x,y] of [[1580,1210],[2280,1210],[2050,1450],[4750,760],[520,610],[3000,1740],[3400,1740],[1900,1040]])
  breakables.push({x,y,broken:0,kind:"contenedor"});
const photoSpots = [
  [PLAZA.x-150,PLAZA.y+105,"Plaza de España"],[2620,2005,"Los Arcos"],[2100,2300,"Embalse"],
  [1180,1035,"Monte Calvario"],[ALCANIZ.x,ALCANIZ.y+45,"Alcañiz"],[ANDORRA.x,ANDORRA.y+45,"Andorra"],
  [TERMICA.x+190,TERMICA.y+95,"Central térmica"],[3070,2290,"Desierto"],
].map(([x,y,nombre],i)=>({id:i,x,y,nombre}));

// Vehículos especiales y carretilleros
const patrolParked = makeCar(PLAZA.x - 210, PLAZA.y + 92, 0, { parked:true, police:true, color:"#1d3557" });
patrolParked.type = "patrulla";
const tractor = makeCar(980, 1640, 0.2, { parked:true, color:"#2e7d32" }); tractor.type = "tractor";
const bike = makeCar(PLAZA.x + 170, PLAZA.y + 105, 0, { parked:true, color:"#c0392b" }); bike.type = "bici";
const bus = makeCar(2600, 1215, 0, { ai:{ route:[[1900,1215],[3050,1120],[3800,900],[4620,710]], seg:1, speed:130, cruise:130 }, color:"#f39c12" });
bus.type = "autobus";
for (const [x,y,a] of [[4550,735,0],[4920,735,Math.PI],[360,545,0],[680,545,Math.PI],[3380,1745,0]])
  makeCar(x,y,a,{parked:true});
const forklifts = [];
function makeForklift(nombre, x, y, color, route, opts) {
  const c = makeCar(x, y, 0, { color }); c.type = "carretilla"; c.forklift = true;
  const n = addNpc(nombre.toLowerCase().replace(/ /g,""), nombre, x, y,
    Object.assign({ color:"#f39c12", driverCar:c, route, routeI:0, speed:72 }, opts || {}));
  c.driverNpc = n; forklifts.push(c); return c;
}
const patricioCar = makeForklift("Don Patricio", 3020, 1745, "#f1c40f",
  [[3020,1745],[3320,1745],[3420,1820],[3120,1830],[3000,1760]], { cap:"#2456c8" });
const gitanoCar = makeForklift("Don Gitano", 3380, 1625, "#8e44ad",
  [[3380,1625],[3060,1625],[2980,1740],[3260,1830],[3420,1740]], { pumpkin:true });
const boat = { x: EMBARCADERO.x, y: EMBARCADERO.y + 55, angle: Math.PI/2, speed:0, vx:0, vy:0, type:"barca" };

// Colisiones con interiores: paredes con puerta, no bloque entero
const baseCollideCircle = collideCircle;
collideCircle = function(o, radius) {
  let impact = 0;
  const solids = [];
  for (const b of buildings) {
    if (!b.enterable) { solids.push(b); continue; }
    const t = 10, dw = b.door.w;
    solids.push({x:b.x,y:b.y,w:b.w,h:t},{x:b.x,y:b.y,w:t,h:b.h},{x:b.x+b.w-t,y:b.y,w:t,h:b.h});
    const leftW = (b.w - dw) / 2;
    solids.push({x:b.x,y:b.y+b.h-t,w:leftW,h:t},{x:b.x+leftW+dw,y:b.y+b.h-t,w:leftW,h:t});
  }
  solids.push({x:TORBA.x-58,y:TORBA.y-48,w:116,h:82},{x:VULCA.x-58,y:VULCA.y-42,w:116,h:70},
    {x:CALIBRATOR.x-62,y:CALIBRATOR.y-34,w:124,h:58},{x:TERMICA.x-18,y:TERMICA.y-150,w:36,h:170});
  for (const b of solids) {
    const nx = clamp(o.x,b.x,b.x+b.w), ny = clamp(o.y,b.y,b.y+b.h), d = dist(o.x,o.y,nx,ny);
    if (d < radius) {
      impact = Math.max(impact, 1 - d/radius);
      if (d < .01) { o.x = b.x - radius; continue; }
      o.x = nx + (o.x-nx)/d*radius; o.y = ny + (o.y-ny)/d*radius;
    }
  }
  const dt = dist(o.x,o.y,PLAZA_TOROS.x,PLAZA_TOROS.y);
  if (Math.abs(dt-PLAZA_TOROS.r) < radius+8 && !(o.y>PLAZA_TOROS.y+70 && Math.abs(o.x-PLAZA_TOROS.x)<26)) {
    const push = dt < PLAZA_TOROS.r ? PLAZA_TOROS.r-radius-8 : PLAZA_TOROS.r+radius+8;
    o.x = PLAZA_TOROS.x + (o.x-PLAZA_TOROS.x)/(dt||1)*push;
    o.y = PLAZA_TOROS.y + (o.y-PLAZA_TOROS.y)/(dt||1)*push; impact = Math.max(impact,.4);
  }
  for (const t of trees) {
    if (Math.abs(t.x-o.x)>60 || Math.abs(t.y-o.y)>60) continue;
    const d=dist(o.x,o.y,t.x,t.y), min=radius+7;
    if (d<min && d>.01) { o.x=t.x+(o.x-t.x)/d*min; o.y=t.y+(o.y-t.y)/d*min; impact=Math.max(impact,.35); }
  }
  o.x=clamp(o.x,30,WORLD.w-30); o.y=clamp(o.y,30,WORLD.h-30);
  return impact;
};
function currentInterior() {
  return interiors.find(b => player.x>b.x && player.x<b.x+b.w && player.y>b.y && player.y<b.y+b.h) || null;
}

// Diálogos con opciones
function showChoice(nombre, texto, opciones, onPick) {
  PLUS.choice = { nombre, texto, opciones, onPick, sel:0 };
  $("choice-name").textContent = nombre;
  $("choice-text").textContent = texto;
  const box = $("choice-options"); box.innerHTML = "";
  opciones.forEach((op,i) => {
    const btn = document.createElement("button");
    btn.textContent = op; if (i===0) btn.className = "selected";
    btn.addEventListener("click", () => pickChoice(i));
    box.appendChild(btn);
  });
  $("choice-screen").classList.remove("hidden");
}
function pickChoice(i) {
  if (!PLUS.choice) return;
  const c = PLUS.choice; PLUS.choice = null;
  $("choice-screen").classList.add("hidden");
  c.onPick(i);
}
function bubble(n, texto, ms) { n.bubble = texto; n.bubbleT = (ms || 3600)/1000; }
function banner(msg) {
  const el = $("banner"); el.textContent = msg; el.classList.remove("hidden");
  PLUS.bannerT = 3.4; vibrate(45);
}

// Permisos de Don Manolito por actividad
const PERMISSIONS = [
  ["laboratorio","🔬 trabajar en el laboratorio"],["torba","🍑 usar la TORBA"],
  ["vulca","🦸 usar la VULCAPALOTS"],["calibrar","🍑 calibrar melocotones"],
  ["turno","🏭 turno de palets / misión"],["carga","🚚 cargar camión y muelle"],
];
function hasPermission(id) { return !!PLUS.permissions[id]; }
function requirePermission(id) {
  if (hasPermission(id)) return true;
  const label = (PERMISSIONS.find(p=>p[0]===id)||[])[1] || id;
  banner("✋ Primero debes pedir permiso a Don Manolito · " + label);
  bubble(manolito, "¡Alto! Primero pide permiso, con respeto.", 4200);
  AudioSys.beep(220,.22,"square",.12,160);
  return false;
}
function manolitoMenu() {
  const ops = PERMISSIONS.map(([id,label]) => (hasPermission(id)?"✅ ":"🔒 ") + label);
  ops.push("Cerrar");
  showChoice("Don Manolito · Encargado supremo",
    "Respeto absoluto. ¿Para qué quieres permiso?", ops, i => {
      if (i >= PERMISSIONS.length) return;
      const [id,label] = PERMISSIONS[i];
      if (hasPermission(id)) { toast("Ya tienes permiso para " + label + ". ¡A trabajar, con respeto!"); return manolitoMenu(); }
      showChoice("Don Manolito", "Pide permiso para " + label + ".", [
        "🙏 Don Manolito, ¿me da permiso, por favor?", "Eh, Manolito, voy a lo mío"
      ], j => {
        if (j === 0) {
          PLUS.permissions[id] = true; AudioSys.cash(); vibrate(25);
          toast("Permiso concedido: " + label + ". Y con respeto, ¿eh?");
        } else {
          AudioSys.beep(180,.35,"square",.14,110);
          bubble(manolito,"¡Así no! Respeto absoluto o no hay permiso.",4500);
          toast("Permiso denegado. Vuelve y pídelo bien.");
        }
        manolitoMenu();
      });
    });
}
function insideCalandina() { return player.x>2860 && player.x<3560 && player.y>1400 && player.y<1960; }

// Misiones históricas tranquilas
const MISSIONS = [
  ["El ojo de Buñuel",[["Ve al Centro Buñuel Calanda",2225,1305,"El ojo surrealista te mira desde la calle Mayor."],
    ["Recoge la bobina en Casa Buñuel",1800,1405,"Una bobina imposible: tambores, luna y un ojo."],
    ["Termina ante la iglesia sin torre",2025,1225,"La iglesia de la Esperanza, sin torre y con espadaña."]],120],
  ["El milagro de Pellicer",[["Visita el Museo Miguel Pellicer",2014,1425,"El cojo de Calanda y el milagro de 1640."],
    ["Lleva una vela al Templo del Pilar",2300,1445,"Una vela por la pierna restituida."],
    ["Pasea por la Plaza de la Hoya",1850,990,"Casa Allanegui y solera del casco antiguo."]],110],
  ["La Rompida de la Hora",[["Recoge tu tambor en el Arco de San Roque",1415,1285,"Viernes Santo, 12:00 en punto."],
    ["Sigue la Calle Mayor",1900,1250,"El redoble crece calle abajo."],
    ["Rompe la hora en la Plaza de España",PLAZA.x,PLAZA.y+55,"¡A romper! Miles de tambores."]],140],
  ["Melocotón tardío D.O.",[["Cosecha en la huerta del Guadalope",900,1660,"Melocotón tardío con denominación de origen."],
    ["Entrega en la cooperativa",1655,1760,"Cajas listas para clasificar."]],100],
  ["Oro líquido: aceite del Bajo Aragón",[["Recoge olivas junto a la almazara",ALMAZARA.x-120,ALMAZARA.y+90,"Olivas del Bajo Aragón."],
    ["Muele en la almazara",ALMAZARA.x,ALMAZARA.y+82,"Oro líquido recién prensado."],
    ["Reparte aceite en la tienda",1694,1425,"Aceite nuevo para el pueblo."]],120],
  ["El agua de Los Arcos",[["Cruza el Puente Nuevo",1915,1785,"El Guadalope baja tranquilo."],
    ["Mira el acueducto de Los Arcos",2620,2005,"El agua camino de la huerta."],
    ["Termina en la Nevera",2019,1085,"Hielo de otros siglos en la calle Zaragoza."]],110],
  ["La encomienda calatrava",[["Sube a los restos del castillo",1420,955,"La fortaleza guardaba el pueblo."],
    ["Baja al Templo del Pilar",2300,1445,"Historia en cada piedra."],
    ["Corona el Monte Calvario",1180,1035,"Vistas de la vega."]],120],
  ["Memoria de 1938",[["Lleva flores al Monte Calvario",1180,1035,"Memoria y respeto."],
    ["Guarda un minuto en la plaza",PLAZA.x,PLAZA.y+55,"Que no se repita."]],90],
  ["Del Desierto al embalse",[["Ve al Convento del Desierto",3070,2290,"Silencio entre pinos."],
    ["Termina en la orilla del embalse",2020,2300,"Atardecer de cine."]],150],
  ["La Calandina: turno de melocotón",[["Pide permiso y habla en La Calandina",CALANDINA.spawnX,CALANDINA.spawnY,"Don Manolito manda."],
    ["Recoge 6 cajas en la huerta",900,1660,"Melocotones para el turno."],
    ["Pasa por la báscula",3390,1680,"24.860 kg de respeto."],
    ["Descarga en el muelle",3150,1760,"Palets alineados."],
    ["Calibra en la línea",CALIBRATOR.x,CALIBRATOR.y+82,"Zona verde, sin prisas."],
    ["Carga el camión en expediciones",3410,1760,"Frigorífico listo."],
    ["Escolta la salida hacia Alcañiz",3900,900,"Bonus si llegas pronto; sin castigo si no."]],220],
];
function missionTarget() {
  const m = MISSIONS[PLUS.missionIndex]; if (!m) return null;
  const s = m[1][PLUS.missionStep]; if (!s) return null;
  return { title:m[0], text:s[0], x:s[1], y:s[2], dialog:s[3], reward:m[2] };
}
function newObjectiveToast() {
  toast("📜 Nuevo objetivo · pulsa 📜 o J para verlo", 3200);
  const b=$("btn-mission"); b.classList.add("pulse"); setTimeout(()=>b.classList.remove("pulse"),3600);
}
function advanceMission() {
  const m = MISSIONS[PLUS.missionIndex]; if (!m) return;
  PLUS.missionStep++;
  AudioSys.pickup(); vibrate(30);
  if (PLUS.missionStep >= m[1].length) {
    addMoney(m[2], "misión completada: " + m[0]); AudioSys.cash();
    PLUS.missionIndex++; PLUS.missionStep = 0;
    if (PLUS.missionIndex >= MISSIONS.length) toast("🏆 Historia completada. Mundo libre: a tu ritmo.",5200);
  }
  PLUS.missionDialog = (missionTarget()||{}).dialog || "";
  newObjectiveToast(); saveGame(true);
}
function updateStoryMission(dt) {
  const t = missionTarget(); if (!t || PLUS.choice) return;
  if (dist(player.x,player.y,t.x,t.y) < 72) {
    if (PLUS.missionIndex === 9) {
      const need = [null,null,"carga","carga","calibrar","carga",null][PLUS.missionStep];
      if (need && !requirePermission(need)) return;
    }
    advanceMission();
  }
}

// Guardado / ajustes
function saveGame(quiet) {
  if (!PLUS.started) return;
  const data = { money:G.money, health:G.health, heat:G.heat, time:G.time, x:player.x, y:player.y,
    angle:player.angle, mohamedDone:PLUS.mohamedDone, missionIndex:PLUS.missionIndex,
    missionStep:PLUS.missionStep, eyes:[...PLUS.eyes], photos:[...PLUS.photos],
    discovered:[...PLUS.discovered], activities:PLUS.activities, crystals:PLUS.crystals,
    loot:PLUS.loot, pin:PLUS.pin, garageCar:PLUS.garageCar, museumDone:PLUS.museumDone,
    cinemaDone:PLUS.cinemaDone, playTime:PLUS.playTime,
    vehicle: player.car ? {x:player.car.x,y:player.car.y,angle:player.car.angle,color:player.car.color,type:player.car.type||"coche",police:!!player.car.police} : null,
    boat: PLUS.boat ? {x:boat.x,y:boat.y,angle:boat.angle} : null };
  try { localStorage.setItem(SAVE_KEY, JSON.stringify(data)); } catch(e) {}
  if (!quiet) { const el=$("saved"); el.classList.remove("hidden"); setTimeout(()=>el.classList.add("hidden"),1600); }
}
function loadSave() {
  try { return JSON.parse(localStorage.getItem(SAVE_KEY) || "null"); } catch(e) { return null; }
}
function applySave(d) {
  if (!d) return false;
  G.money=d.money??60; G.health=d.health??100; G.heat=d.heat||0; addHeat(0); G.time=d.time??600;
  player.x=d.x??PLAZA.x; player.y=d.y??PLAZA.y+40; player.angle=d.angle??-Math.PI/2;
  PLUS.mohamedDone=!!d.mohamedDone; PLUS.missionIndex=d.missionIndex||0; PLUS.missionStep=d.missionStep||0;
  PLUS.eyes=new Set(d.eyes||[]); PLUS.photos=new Set(d.photos||[]);
  PLUS.discovered=new Set(d.discovered||[]); PLUS.activities=d.activities||{};
  PLUS.crystals=d.crystals||0; PLUS.loot=d.loot||0; PLUS.pin=d.pin||null;
  PLUS.garageCar=d.garageCar||null; PLUS.museumDone=!!d.museumDone; PLUS.cinemaDone=!!d.cinemaDone;
  PLUS.playTime=d.playTime||0;
  if (d.vehicle) { const c=makeCar(d.vehicle.x,d.vehicle.y,d.vehicle.angle,{color:d.vehicle.color,police:d.vehicle.police});
    c.type=d.vehicle.type; player.car=c; }
  if (d.boat) { boat.x=d.boat.x; boat.y=d.boat.y; boat.angle=d.boat.angle; PLUS.boat=boat; }
  if (PLUS.garageCar) { const c=makeCar(HOUSE.x+128,HOUSE.y+10,0,{parked:true,color:PLUS.garageCar.color});
    c.type=PLUS.garageCar.type; }
  G.cam.x=player.x; G.cam.y=player.y;
  return true;
}
function loadSettings() {
  try {
    const d=JSON.parse(localStorage.getItem(SETTINGS_KEY)||"null");
    if (d) { PLUS.quality=d.quality||PLUS.quality; Object.assign(PLUS.settings,d.settings||{}); }
  } catch(e) {}
  applyQuality(); applySettings();
}
function saveSettings() {
  try { localStorage.setItem(SETTINGS_KEY,JSON.stringify({quality:PLUS.quality,settings:PLUS.settings})); } catch(e) {}
}
function applyQuality() {
  DPR = Math.min(window.devicePixelRatio||1, quality().dpr);
  VW=window.innerWidth; VH=window.innerHeight;
  canvas.width=VW*DPR; canvas.height=VH*DPR;
}
function applySettings() {
  document.body.style.fontSize = PLUS.settings.bigText ? "18px" : "";
  document.body.classList.toggle("contrast", !!PLUS.settings.contrast);
  $("fps").classList.toggle("hidden", !PLUS.settings.fps);
}

// Música de guitarra suave y radio
const Music = { next:0, step:0, chord:0 };
function musicNote(freq, dur, vol, type) {
  if (!AudioSys.ac || G.muted) return;
  const t=AudioSys.ac.currentTime, o=AudioSys.ac.createOscillator(), g=AudioSys.ac.createGain();
  o.type=type||"triangle"; o.frequency.value=freq;
  g.gain.setValueAtTime(0.0001,t); g.gain.exponentialRampToValueAtTime(vol,t+0.03);
  g.gain.exponentialRampToValueAtTime(0.0001,t+dur);
  o.connect(g); g.connect(AudioSys.master); o.start(t); o.stop(t+dur+0.03);
}
function updateMusic(dt) {
  if (!AudioSys.ac || G.muted || !G.running || G.paused) return;
  Music.next -= dt; if (Music.next > 0) return;
  const inVehicle = !!player.car;
  if (inVehicle && PLUS.radio === 3) { Music.next = 0.5; return; }
  const mode = inVehicle ? PLUS.radio : 0;
  const chords = [[220,261.6,329.6],[196,246.9,293.7],[174.6,220,261.6],[164.8,207.7,246.9]];
  if (mode === 2) { AudioSys.drum(); Music.next = 0.42; return; }
  if (mode === 1) {
    musicNote([110,110,130.8,98][Music.step%4],0.22,0.055,"sawtooth");
    if (Music.step%2===0) AudioSys.noise(0.05,0.035,5000);
    Music.next = 0.24;
  } else {
    const ch = chords[Music.chord%4], note = ch[Music.step%3] * (Music.step%6===5?2:1);
    musicNote(note,0.72,0.045,"triangle");
    if (Music.step%6===0) musicNote(ch[0]/2,1.4,0.05,"sine");
    Music.next = 0.36;
  }
  Music.step++; if (Music.step%6===0) Music.chord++;
}
function cycleRadio() {
  if (!player.car) return toast("La radio solo suena en un vehículo 📻");
  PLUS.radio = (PLUS.radio+1)%4;
  toast("📻 Radio: " + ["jota y guitarra","techno suave","tambores de Calanda","apagada"][PLUS.radio]);
}

// Delitos, testigos y botín
function witnesses() {
  let n=0;
  for (const p of peds) if (p.down<=0 && dist(p.x,p.y,player.x,player.y)<270) n++;
  for (const g of guardias) if (dist(g.x,g.y,player.x,player.y)<480) n+=3;
  for (const c of cars) if (c.police && dist(c.x,c.y,player.x,player.y)<650) n+=3;
  return n;
}
function addCrime(points, label, loot) {
  const w = witnesses(), full = w>0;
  addHeat(points * (full?1:0.34));
  if (loot) { PLUS.loot += loot; G.money += loot; }
  PLUS.lastCrimeT = 0;
  toast((full?"🚔 ":"Sin testigos… de momento. ") + label + (loot?` · botín +${loot} €`:""));
  vibrate(55);
}
function punch() {
  if (PLUS.boat) return startFishing();
  if (!G.running || G.paused || PLUS.choice || player.car) return;
  if (PLUS.punchCd > 0) return;
  PLUS.punchCd = 0.38; PLUS.punchT = 0.22; AudioSys.noise(0.08,0.12,900);
  const fx=player.x+Math.cos(player.angle)*34, fy=player.y+Math.sin(player.angle)*34;
  if (dist(fx,fy,manolito.x,manolito.y)<42) {
    bubble(manolito,"¡Respeto absoluto!",3000); PLUS.permissions={};
    toast("Don Manolito esquiva y te retira todos los permisos."); return;
  }
  for (const n of [...npcs]) {
    if (n===manolito || n.driverCar) continue;
    if (dist(fx,fy,n.x,n.y)<42) {
      n.down=2.2; bubble(n, n.guard?"¡Alto ahí!":"¡Eh!",2600);
      addCrime(n.guard?66:24, n.guard?"Has pegado a un guardia":"Has pegado a "+n.nombre);
      return;
    }
  }
  for (const p of peds) if (p.down<=0 && dist(fx,fy,p.x,p.y)<42) {
    p.down=3; p.panic=2; addCrime(24,"Has pegado a un vecino"); return;
  }
  for (const b of breakables) if (!b.broken && dist(fx,fy,b.x,b.y)<48) {
    b.broken=75; AudioSys.crash(0.25); addCrime(12,"Vandalismo en el mobiliario"); return;
  }
}

// Interacción contextual única
function talkNpc(n) {
  const lines = {
    cristalero:["¡Mira qué cristal de sulfato me ha salido!","La cristalización quiere paciencia y burbujas."],
    juanito:["¡Ningún melocotón caerá mientras yo vigile la calibradora!","La VULCAPALOTS vuelca, yo protejo. Con permiso de Don Manolito, claro."],
    encargado:["Lo que diga Don Manolito."],
    camarero:["¿Café y bocadillo, como siempre?"],
    kebab1:["¡Pasa, amigo! El rollo gira y gira."],
    kebab2:["Döner Palace: el mejor de la plaza."],
    kebab3:["Kebab El Castillo, digno de la fortaleza."],
    mohamed:["¡Amego!"],
  };
  const arr = lines[n.id] || ["¡Buen día!"];
  bubble(n, arr[Math.floor(Math.random()*arr.length)], 4200);
}
const SINDROME_Q = [
  "¿El melocotón tiene hueso o el hueso tiene melocotón?",
  "¿La TORBA es una tolva con complejo de grandeza?",
  "¿Si Don Manolito pide permiso para pedir permiso, quién se lo da?",
  "¿Los kebabs de Alcañiz cuentan como patrimonio?",
  "¿Un ojo de Buñuel parpadea cuando nadie mira?",
  "¿La VULCAPALOTS vuelca palets o vuelca ideas?",
  "¿El tambor sueña con ser bombo?",
  "¿Andorra es un país o un pueblo con mucha personalidad?",
];
function actionCandidates() {
  const list=[];
  const add=(x,y,label,run,prio,r)=>list.push({x,y,label,run,prio:prio||5,r:r||78,
    d:dist(player.x,player.y,x,y),
    facing:Math.cos(Math.atan2(y-player.y,x-player.x)-player.angle)});
  if (PLUS.boat) {
    add(player.x,player.y,"desembarcar de la barca",()=>{PLUS.boat=null;player.x=boat.x+45;player.y=boat.y;collideCircle(player,13);toast("A tierra firme.");},1,999);
    return list;
  }
  if (player.car) {
    add(player.x,player.y,"salir del vehículo",exitVehicle,1,999);
    if (dist(player.x,player.y,2580,1326)<120) add(2580,1326,"reparar el coche (25 €)",()=>{
      if(G.money<25)return toast("No tienes 25 €.");G.money-=25;player.car.health=100;AudioSys.cash();toast("Coche como nuevo.");},0,140);
    return list;
  }
  // Personas
  add(manolito.x,manolito.y,"pedir permiso a Don Manolito 👓",manolitoMenu,1,92);
  add(cristalero.x,cristalero.y,"ayudar al Cristalero a hacer un cristal 🔬",crystalActivity,2,86);
  add(juanito.x,juanito.y,"hablar con Don Juanito 🦸",()=>talkNpc(juanito),4,82);
  add(sindrome.x,sindrome.y,"escuchar a Don Síndrome 🤔",()=>{
    bubble(sindrome,SINDROME_Q[Math.floor(Math.random()*SINDROME_Q.length)],5200);},4,86);
  for (const c of forklifts) {
    const n=c.driverNpc;
    add(c.x,c.y,"hablar con "+n.nombre,()=>{
      if (n===gitanoCar.driverNpc) bubble(n,"¡Mañana es Halloween, mi día favorito del año! 🎃",5200);
      else bubble(n,"Treinta años de muelles y ni un palet caído.",4200);
    },4,96);
  }
  for (const n of npcs) {
    if ([manolito,cristalero,juanito,sindrome].includes(n) || n.driverCar) continue;
    add(n.x,n.y,"hablar con "+n.nombre,()=>talkNpc(n),6,74);
    // Carterismo solo por la espalda
    const behind = Math.cos(Math.atan2(player.y-n.y,player.x-n.x)-n.angle) < -0.45;
    if (behind && !n.guard) add(n.x,n.y,"carterismo por la espalda",()=>{
      if (Math.random()<0.72) addCrime(10,"Carterismo",6+Math.floor(Math.random()*21));
      else { bubble(n,"¡Ladrón!",3000); addCrime(30,"Te han pillado cartereando"); }
    },3,58);
  }
  // Máquinas de La Calandina
  add(TORBA.x,TORBA.y+72,"echar una caja en la TORBA 🍑",()=>{
    if(!requirePermission("torba"))return;
    if(PLUS.torbaCd>0)return toast("La TORBA aún está digiriendo la caja anterior.");
    PLUS.torbaCd=25; AudioSys.noise(.5,.22,500); addMoney(8,"caja en la TORBA");
    for(let i=0;i<14;i++) particles.push({x:TORBA.x+rr(-35,35),y:TORBA.y+20,vx:rr(30,90),vy:rr(40,100),life:1.1,r:6,color:"rgba(255,150,70,"});
  },2,104);
  add(VULCA.x,VULCA.y+72,"activar la VULCAPALOTS 🦸",()=>{
    if(!requirePermission("vulca"))return;
    if(PLUS.vulcaCd>0)return toast("La VULCAPALOTS está rearmándose.");
    PLUS.vulcaCd=25; PLUS.vulcaAnim=1.4; AudioSys.noise(.7,.2,350); addMoney(10,"vuelco perfecto");
    bubble(juanito,"¡Vuelco heroico!",3000);
  },2,104);
  add(CALIBRATOR.x,CALIBRATOR.y+72,"calibrar melocotones 🍑",()=>{
    if(!requirePermission("calibrar"))return;
    addMoney(12,"calibrado fino"); AudioSys.pickup();
  },2,100);
  add(3410,1760,"cargar camión / turno de palets 🏭",()=>{
    if(!requirePermission(PLUS.missionIndex===9?"carga":"turno"))return;
    if(PLUS.shiftCd>0)return toast("Turno en descanso. Vuelve en un rato.");
    PLUS.shiftCd=75; addMoney(60,"turno de palets completado"); delete PLUS.permissions.turno;
  },2,110);
  // Interiores y servicios
  for (const b of kebabs) add(b.x+b.w/2,b.y+b.h-24,"comprar kebab (6 €, +45 salud) 🥙",()=>{
    if(G.money<6)return toast("¡Sin dinero no hay kebab, amigo!");
    G.money-=6;G.health=clamp(G.health+45,0,100);AudioSys.cash();toast("¡Buen provecho, amigo! 🥙");
  },2,88);
  add(barBuilding.x+52,barBuilding.y+42,"café y bocadillo (4 €, +35 salud)",()=>{
    if(G.money<4)return toast("No tienes 4 €.");G.money-=4;G.health=clamp(G.health+35,0,100);
    AudioSys.cash();toast("Salud recuperada en el bar.");
  },2,88);
  add(2225,1245,"sentarte a ver cine surrealista 🎬",()=>{
    toast("El ojo, la luna y los tambores… Buñuel puro.");
    if(!PLUS.cinemaDone){PLUS.cinemaDone=true;addMoney(30,"primera sesión en el CBC");}
  },3,110);
  add(museumBuilding.x+75,museumBuilding.y+72,"visita guiada al Museo Minero ⛏️",()=>{
    toast("Castillete, vagoneta y carbón: la historia minera de Andorra.");
    if(!PLUS.museumDone){PLUS.museumDone=true;addMoney(40,"visita al Museo Minero");}
  },3,105);
  add(HOUSE.x,HOUSE.y+18,"dormir en tu casa 🏠",()=>{
    G.time=8*60;G.health=100;G.heat=0;G.wanted=0;PLUS.permissions={};saveGame();
    toast("Amanece en la calle Virgen del Campo. Salud a tope.",4200);
  },2,92);
  add(HOUSE.x+128,HOUSE.y+10,"garaje: guardar/recoger vehículo",()=>{
    const near=nearestCar(110);
    if(near && !near.ai){PLUS.garageCar={color:near.color,type:near.type||"coche"};
      cars.splice(cars.indexOf(near),1);toast("Vehículo guardado en el garaje.");saveGame(true);}
    else if(PLUS.garageCar){const c=makeCar(HOUSE.x+128,HOUSE.y+55,0,{parked:true,color:PLUS.garageCar.color});
      c.type=PLUS.garageCar.type;PLUS.garageCar=null;toast("Vehículo fuera del garaje.");saveGame(true);}
    else toast("Trae un vehículo junto al garaje para guardarlo.");
  },3,112);
  add(1694,1395,"comprar bocadillo (10 €)",()=>{
    if(G.money<10)return toast("No tienes 10 €.");G.money-=10;G.health=100;AudioSys.cash();toast("Salud recuperada.");
  },3,86);
  // Atraco solo por el lateral de la tienda
  add(1738,1366,"atracar la tienda",()=>{
    if(PLUS.shopRobCd>0)return toast("La tienda aún está en alerta.");
    PLUS.shopRobCd=100;AudioSys.horn();addCrime(66,"Atraco a la tienda",55+Math.floor(Math.random()*71));
  },3,62);
  add(ALMAZARA.x,ALMAZARA.y+82,"repartir aceite del Bajo Aragón 🫒",()=>{
    addMoney(35,"reparto de aceite");AudioSys.cash();
  },3,96);
  // Actividades tranquilas
  add(EMBARCADERO.x-85,EMBARCADERO.y,"pescar en el embalse 🎣",startFishing,2,105);
  add(boat.x,boat.y,"coger la barca de remos 🛶",()=>{PLUS.boat=boat;player.x=boat.x;player.y=boat.y;toast("A remar. Acción para desembarcar; F para pescar.");},2,92);
  add(PLAZA.x+55,PLAZA.y+55,"tocar el tambor 🥁",()=>{
    if(PLUS.drumCd>0)return;PLUS.drumCd=8;PLUS.activities.drum=(PLUS.activities.drum||0)+1;
    for(let i=0;i<8;i++)setTimeout(()=>AudioSys.drum(),i*170);
    toast("Redoble en la Plaza de España. Los vecinos se acercan.");
  },3,86);
  for (const p of photoSpots) add(p.x,p.y,"hacer foto · "+p.nombre+" 📸",()=>{
    if(PLUS.photos.has(p.id))return toast("Foto ya hecha en "+p.nombre+".");
    PLUS.photos.add(p.id);PLUS.activities.photos=PLUS.photos.size;addMoney(25,"foto en "+p.nombre);saveGame(true);
  },4,72);
  add(1850,990,"jugar a la petanca 🎯",()=>{
    if(PLUS.petancaCd>0)return toast("Los abuelos están midiendo la bola…");
    PLUS.petancaCd=20;PLUS.activities.petanca=(PLUS.activities.petanca||0)+1;
    const good=Math.random()<0.45;addMoney(good?18:5,good?"¡Pegada al boliche!":"Petanca tranquila");
  },4,86);
  add(PLAZA.x-120,PLAZA.y+120,"carrera tranquila por aros 🏁",startRace,4,86);
  // Coches: robar ocupados/patrulla o entrar
  for (const c of cars) {
    if (c.forklift) continue;
    const label = c.police ? "robar la patrulla 🚓" : c.ai ? "robar coche con conductor" : "entrar en el vehículo";
    add(c.x,c.y,label,()=>enterVehicle(c),2,76);
  }
  return list.filter(a=>a.d<=a.r).sort((a,b)=>
    (a.prio-b.prio) || ((a.d-a.facing*34)-(b.d-b.facing*34)));
}
let _actionCache={t:0,key:"",value:null};
function currentAction() {
  const now=performance.now(), key=Math.round(player.x/12)+":"+Math.round(player.y/12)+":"+(player.car?1:0)+":"+(PLUS.boat?1:0)+":"+Object.keys(PLUS.permissions).length;
  if(now-_actionCache.t<110&&_actionCache.key===key)return _actionCache.value;
  const value=actionCandidates()[0]||null;_actionCache={t:now,key,value};return value;
}
function exitVehicle() {
  const c=player.car; if(!c)return;
  player.car=null; player.x=c.x+Math.cos(c.angle+Math.PI/2)*36; player.y=c.y+Math.sin(c.angle+Math.PI/2)*36;
  collideCircle(player,13); AudioSys.door(); AudioSys.setEngine(false,0);
}
function enterVehicle(c) {
  if (c.ai && Math.abs(c.speed)>230) return toast("Va demasiado rápido para robarlo.");
  const wasAi=!!c.ai, wasPolice=c.police;
  if (wasAi) {
    const d=addNpc("conductor"+Date.now(),"Vecino",c.x+30,c.y+30,{color:pick(PED_COLORS),panic:3});
    bubble(d,"¡Mi coche!",3600); AudioSys.horn();
    addCrime(wasPolice?66:30, wasPolice?"Has robado una patrulla":"Has robado un coche con conductor");
  } else if (wasPolice) addCrime(66,"Has robado la patrulla");
  else if (c.parked && Math.random()<0.35) { AudioSys.horn(); addCrime(12,"Alarma del coche robado"); }
  c.ai=null;c.parked=false;player.car=c;AudioSys.door();vibrate(25);
}
function crystalActivity() {
  if (!requirePermission("laboratorio")) return;
  if (PLUS.crystalCd>0) return toast("El cristal anterior aún está formándose.");
  PLUS.crystalStep++;
  AudioSys.beep(520+PLUS.crystalStep*160,.25,"sine",.14,900+PLUS.crystalStep*220);
  for(let i=0;i<12;i++)particles.push({x:LAB.x+rr(-35,35),y:LAB.y-5,vx:rr(-25,25),vy:rr(-70,-25),life:1,r:5,color:"rgba(120,220,255,"});
  if (PLUS.crystalStep<3) return toast("Mezcla "+PLUS.crystalStep+"/3… ¡burbujeo fuerte!");
  PLUS.crystalStep=0;PLUS.crystalCd=60;PLUS.crystals++;
  addMoney(PLUS.crystals===1?40:20,"cristal mineral formado 💎");
  bubble(cristalero,"¡Qué cristal tan bonito!",3600);saveGame(true);
}
function startFishing() {
  if (PLUS.fishing) return;
  PLUS.fishing={t:rr(1.4,3.2),bite:false,window:0};
  toast("Caña lanzada… espera a que pique 🎣");
}
function startRace() {
  PLUS.race={i:0,t:0,rings:[[PLAZA.x,PLAZA.y-180],[2225,1080],[2450,1250],[2225,1450],[1900,1560]]};
  toast("Carrera tranquila: pasa por los 5 aros verdes, sin fallar nunca.");
}
interact = function() {
  if (!G.running || G.paused || PLUS.choice || PLUS.mohamedState==="choice") return;
  const a=currentAction(); if(a)a.run();
};

// Actualización de personajes y sistemas nuevos
function moveNpc(n, dt, tx, ty, speed) {
  const d=dist(n.x,n.y,tx,ty); if(d<8)return true;
  const want=Math.atan2(ty-n.y,tx-n.x);
  n.angle+=clamp(angDiff(want,n.angle),-3*dt,3*dt);
  n.x+=Math.cos(n.angle)*(speed||n.speed)*dt;
  n.y+=Math.sin(n.angle)*(speed||n.speed)*dt;
  n.phase+=dt*(speed||n.speed)*0.06; collideCircle(n,11); return d<28;
}
function updateNpcs(dt) {
  for (const n of npcs) {
    if (n.bubbleT>0)n.bubbleT-=dt;
    if (n.greetCd>0)n.greetCd-=dt;
    if (n.down>0){n.down-=dt;continue;}
    if (n.driverCar) {
      const c=n.driverCar, target=n.route[n.routeI%n.route.length];
      const aheadX=c.x+Math.cos(c.angle)*82, aheadY=c.y+Math.sin(c.angle)*82;
      const blocked=dist(aheadX,aheadY,player.x,player.y)<62 && !player.car;
      if (blocked) {
        c.speed=lerp(c.speed,0,dt*5);
        if(n.greetCd<=0){n.greetCd=5;bubble(n,n===gitanoCar.driverNpc?"¡Piiip! ¡Que mañana es Halloween! 🎃":"¡Piiip! Aparta, que llevo palets.",2800);AudioSys.horn();}
      } else {
        const want=Math.atan2(target[1]-c.y,target[0]-c.x);
        c.angle+=clamp(angDiff(want,c.angle),-1.8*dt,1.8*dt);
        c.speed=lerp(c.speed,72,dt*2);
        c.x+=Math.cos(c.angle)*c.speed*dt;c.y+=Math.sin(c.angle)*c.speed*dt;
        if(dist(c.x,c.y,target[0],target[1])<42)n.routeI++;
      }
      n.x=c.x;n.y=c.y;n.angle=c.angle;n.phase+=dt*4;
      if(n===gitanoCar.driverNpc && dist(n.x,n.y,player.x,player.y)<150 && n.greetCd<=0){
        n.greetCd=14;bubble(n,"¡Mañana es Halloween, mi día favorito del año! 🎃",4600);
      }
      continue;
    }
    if (n===mohamed) { updateMohamed(dt); continue; }
    if (n===manolito) {
      const d=dist(n.x,n.y,player.x,player.y);
      if(d<190)n.angle=Math.atan2(player.y-n.y,player.x-n.x);
      if(d<150 && n.greetCd<=0){n.greetCd=12;bubble(n,Object.keys(PLUS.permissions).length?"¡A trabajar, con respeto!":"¡Alto! ¿Permiso?",3400);}
      continue;
    }
    if (n===cristalero || n===juanito || n.id.startsWith("kebab") || n.id==="camarero" || n===encargado) {
      n.phase+=dt*2.2; n.angle=Math.sin(performance.now()/1400+n.phase)*0.35+Math.PI/2; continue;
    }
    if (n===sindrome) {
      const d=dist(n.x,n.y,player.x,player.y);
      if(d<170 && n.greetCd<=0){n.greetCd=16;bubble(n,SINDROME_Q[Math.floor(Math.random()*SINDROME_Q.length)],5200);}
      if(d<260 && d>72) moveNpc(n,dt,player.x,player.y,62);
      else { const t=n.route[n.routeI%n.route.length]; if(moveNpc(n,dt,t[0],t[1],58))n.routeI++; }
      continue;
    }
    if (n.guard) {
      const d=dist(n.x,n.y,player.x,player.y);
      if(G.wanted>0 && d<620) moveNpc(n,dt,player.x,player.y,118+G.wanted*10);
      else { n.changeT-=dt; if(n.changeT<=0){n.changeT=rr(3,7);n.angle+=rr(-1.2,1.2);}
        n.x+=Math.cos(n.angle)*34*dt;n.y+=Math.sin(n.angle)*34*dt;n.phase+=dt*2;collideCircle(n,11); }
      continue;
    }
    if (n.panic>0) { n.panic-=dt; moveNpc(n,dt,n.x+(n.x-player.x),n.y+(n.y-player.y),150); }
  }
  for (const dog of dogs) {
    const p=peds[dog.owner%peds.length]; if(!p)continue;
    moveNpc(dog,dt,p.x+34,p.y+24,95);
  }
  if (!insideCalandina() && Object.keys(PLUS.permissions).length) {
    PLUS.permissions={}; toast("Permisos de La Calandina caducados al salir. Don Manolito vigila.");
  }
}
function updateMohamed(dt) {
  if (PLUS.mohamedDone) {
    const d=dist(mohamed.x,mohamed.y,player.x,player.y);
    if(d<150 && mohamed.greetCd<=0){mohamed.greetCd=16;bubble(mohamed,"¡Amego!",2800);}
    if(d>110)moveNpc(mohamed,dt,PLAZA.x+120,PLAZA.y+90,48);
    return;
  }
  if (PLUS.mohamedState==="approach") {
    if(moveNpc(mohamed,dt,player.x+42,player.y,105)) {
      PLUS.mohamedState="choice"; bubble(mohamed,"¡Amego!",3000);
      showChoice("Mohamed","Amego, ¿tienes un segarro?",["🚬 Sí, toma uno","No tengo"],i=>{
        if(i===0){
          PLUS.mohamedDone=true;PLUS.mohamedState="done";
          bubble(mohamed,"Gracias, amigo.",4200);
          newObjectiveToast();toast("Le has dado un cigarro. Estás a salvo.",4600);AudioSys.cash();saveGame(true);
        } else {
          PLUS.mohamedState="angry";bubble(mohamed,"¿Cómo que no, amigo?",3000);
          setTimeout(()=>{ $("death-screen").classList.remove("hidden");AudioSys.crash(.4);vibrate(180); },900);
          setTimeout(()=>{
            $("death-screen").classList.add("hidden");
            localStorage.removeItem(SAVE_KEY);
            PLUS.mohamedDone=false;PLUS.missionIndex=0;PLUS.missionStep=0;PLUS.eyes.clear();PLUS.photos.clear();
            G.money=60;G.health=100;G.heat=0;G.wanted=0;player.car=null;PLUS.boat=null;
            player.x=PLAZA.x;player.y=PLAZA.y+40;mohamed.x=PLAZA.x-235;mohamed.y=PLAZA.y;
            PLUS.mohamedState="approach";toast("Otra vez en la plaza… Mohamed se acerca.",4200);
          },3300);
        }
      });
    }
  }
}
function updatePlus(dt) {
  PLUS.playTime+=dt; if(PLUS.settings.reduceMotion)G.shake=0; PLUS.punchCd=Math.max(0,PLUS.punchCd-dt); PLUS.punchT=Math.max(0,PLUS.punchT-dt);
  PLUS.crystalCd=Math.max(0,PLUS.crystalCd-dt); PLUS.torbaCd=Math.max(0,PLUS.torbaCd-dt);
  PLUS.vulcaCd=Math.max(0,PLUS.vulcaCd-dt); PLUS.shiftCd=Math.max(0,PLUS.shiftCd-dt);
  PLUS.petancaCd=Math.max(0,PLUS.petancaCd-dt); PLUS.drumCd=Math.max(0,PLUS.drumCd-dt);
  PLUS.shopRobCd=Math.max(0,PLUS.shopRobCd-dt);
  if(PLUS.vulcaAnim>0)PLUS.vulcaAnim-=dt;
  if(PLUS.bannerT>0){PLUS.bannerT-=dt;if(PLUS.bannerT<=0)$("banner").classList.add("hidden");}
  PLUS.inside=currentInterior();
  PLUS.swimming=!player.car && !PLUS.boat && inPolygon(player.x,player.y,EMBALSE);
  if(PLUS.swimming && Math.hypot(player.vx,player.vy)>35 && Math.random()<dt*7*quality().particles)
    particles.push({x:player.x+rr(-16,16),y:player.y+rr(-12,12),vx:rr(-25,25),vy:rr(-25,25),life:.7,r:5,color:"rgba(180,230,255,"});
  if(player.car && wantBrake() && Math.abs(player.car.speed)>180 && Math.random()<dt*18*quality().particles)
    particles.push({x:player.car.x,y:player.car.y,vx:rr(-25,25),vy:rr(-25,25),life:.8,r:7,color:"rgba(210,190,150,"});
  if(Math.random()<dt*1.4*quality().particles)
    particles.push({x:player.x+rr(-420,420),y:player.y+rr(-320,320),vx:rr(-18,18),vy:rr(12,34),life:2.2,r:4,color:"rgba(140,190,90,"});
  updateNpcs(dt); updateStoryMission(dt); updateMusic(dt);
  // Ojos coleccionables
  for(const e of eyes) if(!PLUS.eyes.has(e.id) && dist(player.x,player.y,e.x,e.y)<46){
    PLUS.eyes.add(e.id);AudioSys.pickup();vibrate(35);
    toast("👁 Ojo de Buñuel "+PLUS.eyes.size+"/33 · "+e.zona);
    if(PLUS.eyes.size===33)addMoney(500,"¡33 ojos de Buñuel completados!");
    saveGame(true);
  }
  // Lugares descubiertos
  for(const p of POIS) if(dist(player.x,player.y,p.x,p.y)<170)PLUS.discovered.add(p.nombre);
  // Pesca
  if(PLUS.fishing){
    const f=PLUS.fishing;
    if(!f.bite){f.t-=dt;if(f.t<=0){f.bite=true;f.window=1.15;toast("¡Pica! Pulsa Acción/E 🎣");AudioSys.pickup();}}
    else{f.window-=dt;if(f.window<=0){PLUS.fishing=null;toast("Se escapó… otra vez será.");}}
  }
  // Carrera tranquila
  if(PLUS.race){
    PLUS.race.t+=dt;const r=PLUS.race.rings[PLUS.race.i];
    if(r && dist(player.x,player.y,r[0],r[1])<62){PLUS.race.i++;AudioSys.pickup();
      if(PLUS.race.i>=PLUS.race.rings.length){PLUS.activities.race=(PLUS.activities.race||0)+1;
        addMoney(Math.max(25,90-Math.round(PLUS.race.t)),"carrera tranquila completada");PLUS.race=null;}}
  }
  // Pin
  if(PLUS.pin && dist(player.x,player.y,PLUS.pin.x,PLUS.pin.y)<55){
    PLUS.pin=null;toast("📌 Has llegado a tu pin.");vibrate(40);saveGame(true);
  }
  // Barca
  if(PLUS.boat){
    const v=inputVec(), throttle=-v.y;
    boat.speed=clamp(boat.speed+throttle*150*dt,-55,150);
    boat.speed-=boat.speed*0.7*dt;
    boat.angle+=v.x*1.25*dt*Math.sign(boat.speed||1);
    boat.x+=Math.cos(boat.angle)*boat.speed*dt;boat.y+=Math.sin(boat.angle)*boat.speed*dt;
    if(!inPolygon(boat.x,boat.y,EMBALSE)){boat.x-=Math.cos(boat.angle)*boat.speed*dt;boat.y-=Math.sin(boat.angle)*boat.speed*dt;boat.speed=0;}
    player.x=boat.x;player.y=boat.y;player.angle=boat.angle;
    if(Math.abs(boat.speed)>35 && Math.random()<dt*10)
      particles.push({x:boat.x-Math.cos(boat.angle)*34,y:boat.y-Math.sin(boat.angle)*34,vx:rr(-15,15),vy:rr(-15,15),life:.9,r:6,color:"rgba(190,235,255,"});
  }
  // Sirena propia
  if(player.car && player.car.police && PLUS.sirenOn)AudioSys.siren(performance.now()/1000);
  // Autoguardado
  PLUS.saveT-=dt; if(PLUS.saveT<=0){PLUS.saveT=6;saveGame();}
  pollGamepad(dt);
}
// Enganches sobre el bucle base
const baseUpdatePeaches=updatePeaches;
updatePeaches=function(dt){baseUpdatePeaches(dt);updatePlus(dt);};
const baseBusted=busted;
busted=function(){
  const loot=PLUS.loot;PLUS.loot=0;PLUS.permissions={};
  baseBusted();
  if(loot)setTimeout(()=>toast("Botín confiscado: "+loot+" €. Multa incluida."),500);
};
const baseRespawn=respawn;
respawn=function(msg){PLUS.boat=null;PLUS.permissions={};baseRespawn(msg);};

// Entrada adicional: F puñetazo, J objetivo, Q radio, G sirena, 1/2 diálogos
window.addEventListener("keydown",e=>{
  const k=e.key.toLowerCase();
  if(PLUS.choice){
    if(k==="1")pickChoice(0); else if(k==="2")pickChoice(1);
    else if(k==="3")pickChoice(2); else if(k==="4")pickChoice(3);
    else if(k==="5")pickChoice(4); else if(k==="6")pickChoice(5);
    else if(k==="arrowdown"||k==="arrowup"){
      PLUS.choice.sel=(PLUS.choice.sel+(k==="arrowdown"?1:-1)+PLUS.choice.opciones.length)%PLUS.choice.opciones.length;
      [...$("choice-options").children].forEach((b,i)=>b.classList.toggle("selected",i===PLUS.choice.sel));
    } else if(k==="enter"||k===" ")pickChoice(PLUS.choice.sel);
    else if(k==="escape" && PLUS.mohamedState!=="choice")pickChoice(PLUS.choice.opciones.length-1);
    e.preventDefault();e.stopPropagation();return;
  }
  if(!G.running)return;
  if(k==="f"){e.preventDefault();e.stopPropagation();punch();}
  if(k==="j")toggleMissionBox();
  if(k==="q")cycleRadio();
  if(k==="g" && player.car && player.car.police){PLUS.sirenOn=!PLUS.sirenOn;toast("Sirena "+(PLUS.sirenOn?"encendida 🚓":"apagada"));}
  if(k==="r"){const a=currentAction();if(a && /carterismo|atracar/.test(a.label))a.run();}
},true);
function toggleMissionBox(force){
  PLUS.missionBoxOpen=force!==undefined?force:!PLUS.missionBoxOpen;
  $("mission-box").classList.toggle("hidden",!PLUS.missionBoxOpen || !missionTarget());
}
// Mando básico
let padPrev=[];
function pollGamepad(dt){
  if(!navigator.getGamepads)return;
  const gp=[...navigator.getGamepads()].find(Boolean);if(!gp)return;
  const ax=gp.axes[0]||0, ay=gp.axes[1]||0;
  if(Math.hypot(ax,ay)>0.18){joyVec={x:ax,y:ay};}
  else if(!isTouch)joyVec={x:0,y:0};
  const press=i=>gp.buttons[i]&&gp.buttons[i].pressed&&!padPrev[i];
  if(press(0))interact(); if(press(2))punch(); if(press(3))honk();
  if(press(8))toggleBigMap(); if(press(9))togglePause();
  touchBtn.run=!!(gp.buttons[7]&&gp.buttons[7].pressed);
  touchBtn.brake=!!(gp.buttons[1]&&gp.buttons[1].pressed);
  padPrev=gp.buttons.map(b=>b.pressed);
}

// ---------- Dibujo ampliado ----------
function makePattern(kind){
  const c=document.createElement("canvas");c.width=c.height=64;const x=c.getContext("2d");
  x.fillStyle=kind==="piedra"?"#cbb287":"#cbb287";
  return c;
}
function roundRectPath(x,y,w,h,r){
  ctx.beginPath();
  if(ctx.roundRect)ctx.roundRect(x,y,w,h,r);else ctx.rect(x,y,w,h);
}
function sign(x,y,text,bg,fg,size){
  ctx.font="900 "+(size||17)+"px 'Segoe UI',sans-serif";ctx.textAlign="center";
  const w=ctx.measureText(text).width+22;
  ctx.fillStyle=bg||"rgba(30,20,10,.88)";roundRectPath(x-w/2,y-17,w,30,8);ctx.fill();
  ctx.fillStyle=fg||"#ffe9c4";ctx.fillText(text,x,y+5);
}
function drawInterior(b){
  const inside=PLUS.inside===b;
  // Puerta y rótulo siempre; interior solo al entrar (tejado oculto)
  ctx.fillStyle="#4a2f1d";ctx.fillRect(b.door.x-17,b.y+b.h-8,34,10);
  if(!inside)return;
  ctx.fillStyle=b.tipo==="laboratorio"?"#dff3f7":b.tipo==="cine"?"#24182e":b.tipo==="iglesia"?"#efe3cc":"#e8d9ba";
  ctx.fillRect(b.x+8,b.y+8,b.w-16,b.h-16);
  ctx.strokeStyle="rgba(90,60,30,.35)";ctx.lineWidth=2;
  for(let x=b.x+24;x<b.x+b.w-10;x+=24){ctx.beginPath();ctx.moveTo(x,b.y+10);ctx.lineTo(x,b.y+b.h-10);ctx.stroke();}
  const cx=b.x+b.w/2, cy=b.y+b.h/2;
  if(b.tipo==="kebab"){
    ctx.fillStyle="#8d5524";ctx.fillRect(b.x+18,b.y+22,b.w-36,24);
    // Rollo de carne girando
    ctx.save();ctx.translate(cx,b.y+42);ctx.rotate(performance.now()/900);
    ctx.fillStyle="#7b341e";ctx.beginPath();ctx.ellipse(0,0,17,25,0,0,TAU);ctx.fill();
    ctx.strokeStyle="#d98c4a";ctx.lineWidth=4;
    for(let i=-2;i<=2;i++){ctx.beginPath();ctx.arc(0,i*9,13,0.2,Math.PI-0.2);ctx.stroke();}
    ctx.restore();
    ctx.strokeStyle="#ff5722";ctx.lineWidth=4;ctx.beginPath();ctx.moveTo(cx+28,b.y+18);ctx.lineTo(cx+28,b.y+66);ctx.stroke();
    sign(cx,b.y+16,"🥙 ROLLO DE CARNE","rgba(90,30,10,.9)","#fff",13);
    ctx.fillStyle="#fff";for(const dx of[-42,42]){ctx.beginPath();ctx.arc(cx+dx,cy+28,17,0,TAU);ctx.fill();}
  }else if(b.tipo==="laboratorio"){
    for(let i=0;i<5;i++){
      const x=b.x+28+i*(b.w-56)/4;
      ctx.fillStyle=["#35c4dc","#e84393","#7ed957","#ffb020","#8e6be8"][i];
      ctx.beginPath();ctx.arc(x,b.y+42+Math.sin(performance.now()/300+i)*2,11,0,TAU);ctx.fill();
      ctx.strokeStyle="#dff8ff";ctx.lineWidth=3;ctx.stroke();
    }
    sign(cx,b.y+18,"CuSO₄ → 💎 azul · alumbre → 💎","rgba(10,60,80,.9)","#dff8ff",12);
    ctx.fillStyle="#8d6e63";ctx.fillRect(b.x+18,b.y+b.h-34,b.w-36,18);
    for(let i=0;i<Math.min(8,PLUS.crystals);i++){
      ctx.fillStyle="#7ee7ff";ctx.save();ctx.translate(b.x+34+i*18,b.y+b.h-25);ctx.rotate(Math.PI/4);
      ctx.fillRect(-6,-6,12,12);ctx.restore();
    }
  }else if(b.tipo==="iglesia"){
    ctx.fillStyle="#b03a2e";ctx.fillRect(cx-12,b.y+12,24,b.h-24);
    ctx.fillStyle="#8d6e63";for(let i=0;i<4;i++){ctx.fillRect(b.x+18,b.y+28+i*24,34,13);ctx.fillRect(b.x+b.w-52,b.y+28+i*24,34,13);}
    ctx.fillStyle="#f5c542";ctx.beginPath();ctx.arc(cx,b.y+24,15,0,TAU);ctx.fill();
    for(let i=0;i<4;i++){ctx.fillStyle=["#e84393","#35c4dc","#ffb020","#7ed957"][i];
      ctx.fillRect(b.x+12+i*((b.w-24)/4),b.y+10,(b.w-24)/4-5,16);}
  }else if(b.tipo==="cine"){
    ctx.fillStyle="#111";ctx.fillRect(b.x+18,b.y+14,b.w-36,48);
    const t=performance.now()/1000;
    ctx.fillStyle="#f7ead0";ctx.beginPath();ctx.ellipse(cx,b.y+38,42,17,0,0,TAU);ctx.fill();
    ctx.fillStyle="#35a7dc";ctx.beginPath();ctx.arc(cx+Math.sin(t)*12,b.y+38,11,0,TAU);ctx.fill();
    ctx.fillStyle="#111";ctx.beginPath();ctx.arc(cx+Math.sin(t)*12,b.y+38,5,0,TAU);ctx.fill();
    ctx.fillStyle="#7b241c";for(let r=0;r<2;r++)for(let i=0;i<5;i++)ctx.fillRect(b.x+24+i*22,b.y+72+r*18,16,12);
  }else if(b.tipo==="casa"){
    ctx.fillStyle="#5b7fa6";roundRectPath(b.x+18,cy-8,54,30,9);ctx.fill();
    ctx.fillStyle="#111";ctx.fillRect(cx+18,b.y+18,58,34);
    ctx.fillStyle="#7ee7ff";ctx.font="800 11px sans-serif";ctx.textAlign="center";
    ctx.fillText("CINE DE BUÑUEL",cx+47,b.y+39);
    ctx.fillStyle="#a1887f";ctx.fillRect(b.x+18,b.y+18,44,52);
    ctx.fillStyle="#fff";ctx.fillRect(b.x+b.w-58,b.y+b.h-42,42,28);
    sign(cx,b.y+14,"TU CASA","rgba(70,45,20,.9)","#fff",12);
  }else if(b.tipo==="bar"){
    ctx.fillStyle="#6d4c41";ctx.fillRect(b.x+14,b.y+18,b.w-28,24);
    ctx.fillStyle="#fff";for(const dx of[-34,0,34]){ctx.beginPath();ctx.arc(cx+dx,cy+24,15,0,TAU);ctx.fill();}
  }else if(b.tipo==="museo"){
    ctx.strokeStyle="#37474f";ctx.lineWidth=6;
    ctx.beginPath();ctx.moveTo(b.x+24,b.y+b.h-20);ctx.lineTo(cx,b.y+18);ctx.lineTo(b.x+b.w-24,b.y+b.h-20);ctx.stroke();
    ctx.fillStyle="#263238";ctx.fillRect(cx-24,cy+18,48,24);
    ctx.fillStyle="#111";ctx.beginPath();ctx.arc(cx-14,cy+46,8,0,TAU);ctx.arc(cx+14,cy+46,8,0,TAU);ctx.fill();
  }else if(b.tipo==="almazara"){
    ctx.fillStyle="#6d7a3f";ctx.beginPath();ctx.arc(cx,cy,30,0,TAU);ctx.fill();
    ctx.fillStyle="#c9a227";ctx.beginPath();ctx.arc(cx,cy,17,0,TAU);ctx.fill();
    sign(cx,b.y+18,"ACEITE DEL BAJO ARAGÓN","rgba(70,80,20,.92)","#fff",12);
  }
}
function drawComplexes(v){
  const vis=(x,y,p)=>x>v.x-p&&x<v.x+v.w+p&&y>v.y-p&&y<v.y+v.h+p;
  // Plazas de Alcañiz y Andorra
  for(const p of [ALCANIZ,ANDORRA]){
    ctx.fillStyle="#c9b28c";ctx.beginPath();ctx.ellipse(p.x,p.y,150,105,0,0,TAU);ctx.fill();
    ctx.fillStyle="#7fb2c9";ctx.beginPath();ctx.arc(p.x,p.y,25,0,TAU);ctx.fill();
  }
  // Central térmica: chimenea, torres, carbón y cintas
  if(vis(TERMICA.x,TERMICA.y,520)){
    ctx.strokeStyle="rgba(255,255,255,.75)";ctx.lineWidth=5;ctx.strokeRect(90,105,560,360);
    sign(TERMICA.x+190,TERMICA.y+82,"CENTRAL TÉRMICA DE ANDORRA","rgba(40,50,60,.92)","#fff",16);
    for(let i=0;i<7;i++){ctx.fillStyle=i%2?"#e8e8e8":"#c0392b";
      ctx.fillRect(TERMICA.x-16,TERMICA.y-150+i*22,32,22);}
    ctx.fillStyle="rgba(255,255,255,.65)";
    for(let i=0;i<5;i++){ctx.beginPath();ctx.arc(TERMICA.x+Math.sin(performance.now()/700+i)*14,TERMICA.y-165-i*24,16+i*5,0,TAU);ctx.fill();}
    for(const dx of[105,175]){ctx.fillStyle="#b0bec5";ctx.beginPath();ctx.ellipse(TERMICA.x+dx,TERMICA.y+25,42,58,0,0,TAU);ctx.fill();
      ctx.fillStyle="rgba(255,255,255,.55)";ctx.beginPath();ctx.arc(TERMICA.x+dx,TERMICA.y-42,24,0,TAU);ctx.fill();}
    ctx.fillStyle="#222";for(let i=0;i<7;i++){ctx.beginPath();ctx.arc(TERMICA.x+215+(i%3)*38,TERMICA.y+35+Math.floor(i/3)*30,27,0,TAU);ctx.fill();}
  }
  // La Calandina: patio, muelles, báscula, palets, línea y máquinas
  if(vis(CALANDINA.x,CALANDINA.y,760)){
    ctx.fillStyle="rgba(70,70,70,.28)";ctx.fillRect(2870,1425,720,520);
    ctx.strokeStyle="rgba(255,255,255,.8)";ctx.lineWidth=5;ctx.strokeRect(2870,1425,720,520);
    sign(CALANDINA.x,1442,"LA CALANDINA","rgba(50,70,25,.94)","#fff",24);
    ctx.fillStyle="#455a64";ctx.fillRect(3340,1638,105,58);
    sign(3392,1628,"24.860 kg","rgba(0,0,0,.85)","#7CFC00",15);
    for(let i=0;i<6;i++){ctx.fillStyle="#37474f";ctx.fillRect(3000+i*82,1552,58,18);}
    for(let i=0;i<18;i++){const x=2925+(i%9)*72,y=1815+Math.floor(i/9)*48;
      ctx.fillStyle="#c89b62";ctx.fillRect(x,y,46,30);ctx.fillStyle="#ffb26b";
      for(let j=0;j<5;j++){ctx.beginPath();ctx.arc(x+9+j*8,y+10+(j%2)*10,4,0,TAU);ctx.fill();}}
    // Cinta y calibradora
    ctx.fillStyle="#546e7a";ctx.fillRect(3060,1560,360,30);
    ctx.fillStyle="#ffb26b";
    for(let i=0;i<16;i++){const x=3075+((i*37+performance.now()/28)%340);
      ctx.beginPath();ctx.arc(x,1575,7,0,TAU);ctx.fill();}
    ctx.fillStyle="#2e7d32";ctx.fillRect(CALIBRATOR.x-62,CALIBRATOR.y-34,124,58);
    sign(CALIBRATOR.x,CALIBRATOR.y-48,"CALIBRADORA","rgba(20,70,30,.92)","#fff",14);
    // TORBA enorme
    ctx.fillStyle="#78909c";ctx.beginPath();
    ctx.moveTo(TORBA.x-72,TORBA.y-72);ctx.lineTo(TORBA.x+72,TORBA.y-72);
    ctx.lineTo(TORBA.x+28,TORBA.y+28);ctx.lineTo(TORBA.x-28,TORBA.y+28);ctx.closePath();ctx.fill();
    ctx.fillStyle="#ffb26b";for(let i=0;i<18;i++){ctx.beginPath();
      ctx.arc(TORBA.x-52+(i%6)*21,TORBA.y-66+Math.floor(i/6)*13,9,0,TAU);ctx.fill();}
    ctx.strokeStyle="#37474f";ctx.lineWidth=9;
    ctx.beginPath();ctx.moveTo(TORBA.x-52,TORBA.y+24);ctx.lineTo(TORBA.x-66,TORBA.y+78);
    ctx.moveTo(TORBA.x+52,TORBA.y+24);ctx.lineTo(TORBA.x+66,TORBA.y+78);ctx.stroke();
    sign(TORBA.x,TORBA.y-92,"TORBA","rgba(160,60,10,.95)","#fff",28);
    // VULCAPALOTS
    ctx.strokeStyle="#6a1b9a";ctx.lineWidth=11;
    ctx.beginPath();ctx.moveTo(VULCA.x-62,VULCA.y+58);ctx.lineTo(VULCA.x-62,VULCA.y-58);
    ctx.lineTo(VULCA.x+62,VULCA.y-58);ctx.lineTo(VULCA.x+62,VULCA.y+58);ctx.stroke();
    ctx.save();ctx.translate(VULCA.x,VULCA.y-12);
    ctx.rotate(PLUS.vulcaAnim>0?Math.sin((1.4-PLUS.vulcaAnim)/1.4*Math.PI)*0.85:0);
    ctx.fillStyle="#c89b62";ctx.fillRect(-42,-24,84,48);
    ctx.fillStyle="#ffb26b";for(let i=0;i<10;i++){ctx.beginPath();ctx.arc(-32+(i%5)*16,-12+Math.floor(i/5)*22,7,0,TAU);ctx.fill();}
    ctx.restore();
    sign(VULCA.x,VULCA.y-82,"VULCAPALOTS","rgba(80,20,110,.95)","#fff",22);
    sign(manolito.x,manolito.y-58,"ENCARGADO SUPREMO · Pida permiso","rgba(20,70,35,.94)","#fff",14);
  }
  // Ojos, fotos, aros, rompibles
  const t=performance.now()/1000;
  for(const e of eyes)if(!PLUS.eyes.has(e.id)&&vis(e.x,e.y,90)){
    const bob=Math.sin(t*2.4+e.id)*5;
    ctx.fillStyle="rgba(255,210,62,.35)";ctx.beginPath();ctx.arc(e.x,e.y+bob,25,0,TAU);ctx.fill();
    ctx.fillStyle="#fff8e7";ctx.beginPath();ctx.ellipse(e.x,e.y+bob,22,13,0,0,TAU);ctx.fill();
    ctx.fillStyle="#35a7dc";ctx.beginPath();ctx.arc(e.x,e.y+bob,8,0,TAU);ctx.fill();
    ctx.fillStyle="#111";ctx.beginPath();ctx.arc(e.x,e.y+bob,4,0,TAU);ctx.fill();
  }
  for(const p of photoSpots)if(vis(p.x,p.y,80)){
    ctx.fillStyle="#5d4037";ctx.fillRect(p.x-3,p.y-28,6,32);
    sign(p.x,p.y-38,"📸 FOTO","rgba(30,30,30,.82)","#fff",12);
  }
  if(PLUS.race)PLUS.race.rings.forEach((r,i)=>{
    ctx.strokeStyle=i===PLUS.race.i?"#3ddc5a":"rgba(120,255,150,.45)";ctx.lineWidth=7;
    ctx.beginPath();ctx.arc(r[0],r[1],42,0,TAU);ctx.stroke();
  });
  for(const b of breakables)if(vis(b.x,b.y,80)){
    ctx.save();ctx.translate(b.x,b.y);if(b.broken>0)ctx.rotate(1.25);
    ctx.fillStyle="#2e7d32";roundRectPath(-17,-22,34,44,6);ctx.fill();
    ctx.fillStyle="#1b4d20";ctx.fillRect(-19,-27,38,9);ctx.restore();
  }
  // Barca
  ctx.save();ctx.translate(boat.x,boat.y);ctx.rotate(boat.angle);
  ctx.fillStyle="#8d5524";ctx.beginPath();ctx.ellipse(0,0,42,17,0,0,TAU);ctx.fill();
  ctx.fillStyle="#d7a86a";ctx.beginPath();ctx.ellipse(0,0,32,11,0,0,TAU);ctx.fill();
  ctx.strokeStyle="#5d4037";ctx.lineWidth=5;
  const row=Math.sin(performance.now()/260)*(PLUS.boat?1:.25);
  ctx.beginPath();ctx.moveTo(0,-8);ctx.lineTo(-18+row*8,-34);ctx.moveTo(0,8);ctx.lineTo(-18-row*8,34);ctx.stroke();
  ctx.restore();
}
const baseDrawWorld=drawWorld;
drawWorld=function(){
  baseDrawWorld();
  const v=viewRect();
  // Textura/grano suave según calidad
  if(quality().detail>0.6){
    ctx.fillStyle="rgba(255,255,255,.025)";
    for(let x=Math.floor(v.x/90)*90;x<v.x+v.w;x+=90)ctx.fillRect(x,v.y,2,v.h);
  }
  drawComplexes(v);
  for(const b of interiors)drawInterior(b);
  // Agua animada
  ctx.strokeStyle="rgba(255,255,255,"+(0.16*quality().water)+")";ctx.lineWidth=3;
  const t=performance.now()/700;
  for(let i=0;i<18;i++){const x=1550+i*72+Math.sin(t+i)*18,y=2420+(i%5)*70;
    ctx.beginPath();ctx.moveTo(x,y);ctx.lineTo(x+42,y);ctx.stroke();}
};

function drawPersonPlus(n, isPlayer) {
  const x=n.x,y=n.y,angle=n.angle,phase=n.phase||player.walkPhase;
  ctx.save();ctx.translate(x,y);
  ctx.fillStyle="rgba(0,0,0,"+quality().shadow+")";
  ctx.beginPath();ctx.ellipse(4,7,13,7,0,0,TAU);ctx.fill();
  if(n.down>0){ctx.rotate(angle);ctx.fillStyle=n.color;roundRectPath(-15,-6,30,12,6);ctx.fill();
    ctx.fillStyle=n.skin||"#e8b98d";ctx.beginPath();ctx.arc(18,0,7,0,TAU);ctx.fill();ctx.restore();
    drawNpcLabel(n);return;}
  ctx.rotate(angle);
  const moving=isPlayer?player.moving:true, swing=moving?Math.sin(phase)*7:0;
  if(n.superhero){ctx.fillStyle=n.cape;ctx.beginPath();ctx.moveTo(-6,-9);
    ctx.quadraticCurveTo(-34,Math.sin(performance.now()/240)*7,-38,0);
    ctx.quadraticCurveTo(-34,-Math.sin(performance.now()/240)*7,-6,9);ctx.closePath();ctx.fill();}
  ctx.strokeStyle="#2e3440";ctx.lineWidth=5.5;ctx.lineCap="round";
  ctx.beginPath();ctx.moveTo(0,-3);ctx.lineTo(swing,-7);ctx.stroke();
  ctx.beginPath();ctx.moveTo(0,3);ctx.lineTo(-swing,7);ctx.stroke();
  ctx.strokeStyle=n.color;ctx.lineWidth=5;
  const punch=isPlayer&&PLUS.punchT>0?18:0;
  ctx.beginPath();ctx.moveTo(1,-7);ctx.lineTo(-swing*.8+punch,-11);ctx.stroke();
  ctx.beginPath();ctx.moveTo(1,7);ctx.lineTo(swing*.8,11);ctx.stroke();
  ctx.fillStyle=n.color;ctx.beginPath();ctx.ellipse(0,0,10.5,9,0,0,TAU);ctx.fill();
  if(n.apron){ctx.fillStyle="#fff";ctx.fillRect(-4,-7,13,14);}
  if(n.superhero){ctx.fillStyle="#ffb26b";ctx.beginPath();ctx.arc(5,0,5.5,0,TAU);ctx.fill();
    ctx.fillStyle="#2e7d32";ctx.fillRect(3,-8,4,4);}
  if(n.corbata){ctx.fillStyle="#c0392b";ctx.beginPath();ctx.moveTo(7,-3);ctx.lineTo(15,0);ctx.lineTo(7,3);ctx.closePath();ctx.fill();}
  ctx.fillStyle=n.skin||"#e8b98d";ctx.beginPath();ctx.arc(3,0,7,0,TAU);ctx.fill();
  if(n.curly){ctx.fillStyle=n.hair;for(let i=0;i<9;i++){const a=i/9*TAU;
    ctx.beginPath();ctx.arc(1+Math.cos(a)*5.5,Math.sin(a)*5.5,3.2,0,TAU);ctx.fill();}}
  else{ctx.fillStyle=n.cap||n.hair||"#3a2a1c";ctx.beginPath();ctx.arc(1,0,7,Math.PI*.55,Math.PI*1.72);ctx.fill();
    if(n.cap)ctx.fillRect(5,-7,8,14);}
  if(n.glasses||n.safetyGlasses){
    ctx.strokeStyle=n.safetyGlasses?"#35c4dc":"#111";ctx.lineWidth=1.8;
    ctx.beginPath();ctx.arc(7,-3.4,3.4,0,TAU);ctx.stroke();
    ctx.beginPath();ctx.arc(7,3.4,3.4,0,TAU);ctx.stroke();
    ctx.beginPath();ctx.moveTo(7,-0.2);ctx.lineTo(7,0.2);ctx.stroke();
  }
  if(n.mouseTeeth){ctx.fillStyle="#fff";ctx.fillRect(9,-3.2,5,2.7);ctx.fillRect(9,0.6,5,2.7);
    ctx.strokeStyle="#999";ctx.lineWidth=.7;ctx.strokeRect(9,-3.2,5,2.7);ctx.strokeRect(9,0.6,5,2.7);}
  if(n.superhero){ctx.fillStyle="#111";ctx.fillRect(6,-6,5,12);}
  if(PLUS.swimming&&isPlayer){ctx.strokeStyle="rgba(190,235,255,.8)";ctx.lineWidth=3;
    ctx.beginPath();ctx.ellipse(0,0,24,15,0,0,TAU);ctx.stroke();}
  ctx.restore();drawNpcLabel(n);
}
function drawNpcLabel(n){
  if(!n.nombre||dist(player.x,player.y,n.x,n.y)>520)return;
  ctx.font="800 13px 'Segoe UI',sans-serif";ctx.textAlign="center";
  const w=ctx.measureText(n.nombre).width+14;
  ctx.fillStyle="rgba(0,0,0,.58)";roundRectPath(n.x-w/2,n.y-48,w,20,8);ctx.fill();
  ctx.fillStyle="#fff6e0";ctx.fillText(n.nombre,n.x,n.y-34);
  if(n.bubbleT>0&&n.bubble){
    ctx.font="800 15px 'Segoe UI',sans-serif";
    const bw=Math.min(360,ctx.measureText(n.bubble).width+24);
    ctx.fillStyle="rgba(255,255,255,.96)";roundRectPath(n.x-bw/2,n.y-92,bw,34,12);ctx.fill();
    ctx.fillStyle="#222";ctx.fillText(n.bubble,n.x,n.y-70);
  }
}
const baseDrawPerson=drawPerson;
drawPerson=function(x,y,angle,phase,moving,color,down){
  drawPersonPlus({x,y,angle,phase,color,down:down?1:0,skin:"#e8b98d"},x===player.x&&y===player.y);
};
const baseDrawCar=drawCar;
drawCar=function(c){
  if(!c.type||c.type==="coche"||c.type==="patrulla")return baseDrawCar(c);
  ctx.save();ctx.translate(c.x,c.y);ctx.rotate(c.angle);
  ctx.fillStyle="rgba(0,0,0,.32)";ctx.beginPath();ctx.ellipse(4,7,c.type==="autobus"?48:30,16,0,0,TAU);ctx.fill();
  ctx.fillStyle="#181818";
  const L=c.type==="autobus"?88:c.type==="tractor"?58:c.type==="carretilla"?54:42;
  const W=c.type==="bici"?10:28;
  for(const [wx,wy] of [[L/2-12,-W/2],[L/2-12,W/2-6],[-L/2+3,-W/2],[-L/2+3,W/2-6]])ctx.fillRect(wx,wy,11,6);
  ctx.fillStyle=c.color;roundRectPath(-L/2,-W/2,L,W,9);ctx.fill();
  ctx.fillStyle="rgba(255,255,255,.2)";ctx.fillRect(-L/2,-W/2,L,6);
  if(c.type==="carretilla"){
    ctx.strokeStyle="#37474f";ctx.lineWidth=6;
    ctx.beginPath();ctx.moveTo(L/2-4,-14);ctx.lineTo(L/2-4,14);ctx.stroke();
    ctx.fillStyle="#c89b62";ctx.fillRect(L/2+2,-17,30,34);
    ctx.fillStyle="#ffb26b";for(let i=0;i<6;i++){ctx.beginPath();ctx.arc(L/2+9+(i%3)*9,-9+Math.floor(i/3)*17,5,0,TAU);ctx.fill();}
    if(c.driverNpc&&c.driverNpc.pumpkin){ctx.fillStyle="#e67e22";ctx.beginPath();ctx.arc(-8,0,10,0,TAU);ctx.fill();
      ctx.fillStyle="#2e7d32";ctx.fillRect(-10,-13,4,6);}
    ctx.font="900 10px sans-serif";ctx.textAlign="center";ctx.fillStyle="#222";
    ctx.fillText(c.driverNpc?c.driverNpc.nombre.toUpperCase():"",-4,3);
  }else if(c.type==="tractor"){
    ctx.fillStyle="#22303c";roundRectPath(-8,-11,24,22,5);ctx.fill();
    ctx.fillStyle="#111";ctx.beginPath();ctx.arc(-20,-15,13,0,TAU);ctx.arc(-20,15,13,0,TAU);ctx.fill();
  }else if(c.type==="autobus"){
    ctx.fillStyle="#dff4ff";for(let i=0;i<6;i++)ctx.fillRect(-34+i*13,-11,9,22);
    ctx.fillStyle="#7b241c";ctx.font="900 11px sans-serif";ctx.textAlign="center";ctx.fillText("CALANDA · ALCAÑIZ",0,4);
  }else if(c.type==="bici"){
    ctx.strokeStyle="#222";ctx.lineWidth=4;ctx.beginPath();ctx.moveTo(-18,0);ctx.lineTo(0,-7);ctx.lineTo(18,0);ctx.lineTo(0,7);ctx.closePath();ctx.stroke();
  }
  ctx.restore();
};
const baseDrawParticles=drawParticles;
drawParticles=function(dt){
  const v=viewRect();
  for(const dog of dogs)if(dog.x>v.x-60&&dog.x<v.x+v.w+60&&dog.y>v.y-60&&dog.y<v.y+v.h+60){
    ctx.save();ctx.translate(dog.x,dog.y);ctx.rotate(dog.angle);
    ctx.fillStyle="#a9744f";ctx.beginPath();ctx.ellipse(0,0,14,7,0,0,TAU);ctx.fill();
    ctx.beginPath();ctx.arc(15,0,6,0,TAU);ctx.fill();
    ctx.strokeStyle="#8d5a35";ctx.lineWidth=4;ctx.beginPath();ctx.moveTo(-13,0);
    ctx.lineTo(-22,Math.sin(performance.now()/130+dog.phase)*6);ctx.stroke();ctx.restore();
  }
  for(const n of npcs)if(!n.driverCar&&n.x>v.x-90&&n.x<v.x+v.w+90&&n.y>v.y-90&&n.y<v.y+v.h+90)drawPersonPlus(n,false);
  const a=currentAction();
  if(a&&!player.car&&!PLUS.boat){
    ctx.strokeStyle="rgba(61,220,90,.95)";ctx.lineWidth=4;
    ctx.beginPath();ctx.arc(a.x,a.y,34+Math.sin(performance.now()/220)*4,0,TAU);ctx.stroke();
  }
  baseDrawParticles(dt);
};
const baseDrawMarkers=drawMarkers;
drawMarkers=function(){
  const t=missionTarget();if(!t)return;
  const bob=Math.sin(performance.now()/300)*6;
  ctx.fillStyle="#ffd23e";ctx.beginPath();ctx.arc(t.x,t.y-48+bob,17,0,TAU);ctx.fill();
  ctx.fillStyle="#222";ctx.font="900 19px sans-serif";ctx.textAlign="center";ctx.fillText("!",t.x,t.y-41+bob);
  if(PLUS.pin){ctx.font="28px sans-serif";ctx.fillText("📌",PLUS.pin.x,PLUS.pin.y-24+bob);}
};

// Minimapa giratorio estilo GTA
drawMinimap=function(){
  const s=minimap.width,c=mmCtx;c.clearRect(0,0,s,s);
  c.save();c.beginPath();c.arc(s/2,s/2,s/2,0,TAU);c.clip();
  c.fillStyle="#6f9450";c.fillRect(0,0,s,s);
  c.translate(s/2,s/2);c.rotate(-player.angle-Math.PI/2);c.scale(s/1250,s/1250);c.translate(-player.x,-player.y);
  for(const z of ZONES){c.fillStyle=z.color;c.fillRect(z.x,z.y,z.w,z.h);}
  const line=(pts,w,col)=>{c.strokeStyle=col;c.lineWidth=w;c.lineJoin="round";c.lineCap="round";
    c.beginPath();c.moveTo(pts[0][0],pts[0][1]);for(let i=1;i<pts.length;i++)c.lineTo(pts[i][0],pts[i][1]);c.stroke();};
  c.fillStyle="#3d7ea6";c.beginPath();c.moveTo(EMBALSE[0][0],EMBALSE[0][1]);
  for(const p of EMBALSE)c.lineTo(p[0],p[1]);c.closePath();c.fill();
  line(RIO_GUADALOPE,RIO_ANCHO,"#4588ad");line(RIO_GUADALOPILLO,RIO_ANCHO-12,"#4b90b5");
  for(const r of ROADS)line(r.pts,r.w,r.tipo==="camino"?"#c2a878":"#55555c");
  c.fillStyle="rgba(120,85,55,.85)";for(const b of buildings)c.fillRect(b.x,b.y,b.w,b.h);
  const dot=(x,y,col,r)=>{c.fillStyle=col;c.beginPath();c.arc(x,y,r||34,0,TAU);c.fill();
    c.strokeStyle="#fff";c.lineWidth=9;c.stroke();};
  const t=missionTarget();if(t)dot(t.x,t.y,"#ffd23e",42);
  if(PLUS.pin)dot(PLUS.pin.x,PLUS.pin.y,"#a55eea",38);
  for(const car of cars)if(car.police)dot(car.x,car.y,Math.sin(performance.now()/160)>0?"#2e7bff":"#ff3b30",32);
  dot(manolito.x,manolito.y,"#2ecc71",28);
  c.restore();
  // Norte orbitando y jugador hacia arriba
  const na=-player.angle-Math.PI/2;
  const nx=s/2+Math.sin(na)*(s/2-17), ny=s/2-Math.cos(na)*(s/2-17);
  c.fillStyle="rgba(0,0,0,.65)";c.beginPath();c.arc(nx,ny,13,0,TAU);c.fill();
  c.fillStyle="#fff";c.font="900 15px sans-serif";c.textAlign="center";c.fillText("N",nx,ny+5);
  c.save();c.translate(s/2,s/2);c.fillStyle="#fff";c.strokeStyle="rgba(0,0,0,.65)";c.lineWidth=2;
  c.beginPath();c.moveTo(0,-13);c.lineTo(-8,9);c.lineTo(0,4);c.lineTo(8,9);c.closePath();c.fill();c.stroke();c.restore();
};
// Mapa completo con etiquetas tocables
let bigmapTransform=null;
drawBigMap=function(){
  const bm=$("bigmap"),c=bm.getContext("2d");
  const scale=Math.min(bm.width/WORLD.w,bm.height/WORLD.h)*0.98;
  bigmapTransform={scale,ox:bm.width/2-WORLD.w/2*scale,oy:bm.height/2-WORLD.h/2*scale};
  drawMapInto(c,WORLD.w/2,WORLD.h/2,scale,bm.width,bm.height,true);
  c.save();c.translate(bigmapTransform.ox,bigmapTransform.oy);c.scale(scale,scale);
  c.textAlign="center";
  for(const t of TELEPORTS){
    c.font="900 27px 'Segoe UI',sans-serif";
    const w=c.measureText(t.nombre).width+34;
    t._box={x:t.x-w/2,y:t.y-58,w,h:48};
    c.fillStyle="rgba(20,14,6,.88)";c.beginPath();
    if(c.roundRect)c.roundRect(t._box.x,t._box.y,w,48,14);else c.rect(t._box.x,t._box.y,w,48);
    c.fill();c.strokeStyle="#ffbe5a";c.lineWidth=4;c.stroke();
    c.fillStyle="#ffe9c4";c.fillText(t.nombre,t.x,t.y-25);
    c.fillStyle="#3ddc5a";c.beginPath();c.arc(t.x,t.y,13,0,TAU);c.fill();
  }
  if(PLUS.pin){c.font="42px sans-serif";c.fillText("📌",PLUS.pin.x,PLUS.pin.y);}
  c.restore();
};
function teleportTo(t){
  if(PLUS.choice||PLUS.mohamedState==="approach"||PLUS.mohamedState==="choice")
    return toast("Ahora no: termina la conversación.");
  if(player.car){player.car.x=t.x;player.car.y=t.y;player.car.angle=t.angle;player.car.speed=0;player.car.vx=player.car.vy=0;}
  if(PLUS.boat)PLUS.boat=null;
  player.x=t.x;player.y=t.y;player.angle=t.angle;player.vx=player.vy=0;
  G.cam.x=t.x;G.cam.y=t.y;toggleBigMap(false);
  for(let i=0;i<22;i++)particles.push({x:t.x+rr(-35,35),y:t.y+rr(-25,25),vx:rr(-35,35),vy:rr(-70,-15),life:1,r:6,color:"rgba(255,210,90,"});
  AudioSys.pickup();vibrate(35);toast("⚡ "+t.nombre);saveGame(true);
}

// HUD, zona y objetivo oculto
const baseZoneName=zoneName;
zoneName=function(){
  const {x,y}=player;
  if(PLUS.inside)return PLUS.inside.nombre;
  if(insideCalandina())return "La Calandina 🏭🍑";
  if(dist(x,y,ALCANIZ.x,ALCANIZ.y)<430)return "Alcañiz 🥙";
  if(dist(x,y,TERMICA.x,TERMICA.y)<360)return "Central Térmica 🏭";
  if(dist(x,y,ANDORRA.x,ANDORRA.y)<430)return "Andorra (Teruel) ⛏️";
  if(dist(x,y,HOUSE.x,HOUSE.y)<180)return "Calle Virgen del Campo";
  if(dist(x,y,ALMAZARA.x,ALMAZARA.y)<220)return "Almazara";
  return baseZoneName();
};
const baseUpdateHUD=updateHUD;
updateHUD=function(){
  baseUpdateHUD();
  $("money").textContent=G.money+" €"+(PLUS.loot?" · botín "+PLUS.loot+" €":"");
  $("eyes").textContent="👁 "+PLUS.eyes.size+"/33";
  const t=missionTarget(), mb=$("mission-box");
  if(t&&PLUS.missionBoxOpen){
    mb.classList.remove("hidden");
    $("mission-title").textContent=t.title;
    $("mission-text").textContent=t.text;
    $("mission-dialog").textContent=t.dialog||"";
    $("mission-timer").textContent="Sin prisas · marcador en el minimapa";
  }else mb.classList.add("hidden");
  const prompt=$("prompt"), a=currentAction();
  if(a&&!PLUS.choice){prompt.innerHTML="<kbd>E</kbd> "+a.label;prompt.classList.remove("hidden");}
  else if(PLUS.fishing&&PLUS.fishing.bite){prompt.innerHTML="<kbd>E</kbd> ¡tirar de la caña! 🎣";prompt.classList.remove("hidden");}
  else prompt.classList.add("hidden");
  const pin=$("pin-label");
  if(PLUS.pin){pin.classList.remove("hidden");
    pin.textContent="📌 "+Math.round(dist(player.x,player.y,PLUS.pin.x,PLUS.pin.y)/10)+" m";}
  else pin.classList.add("hidden");
};
// Tirar de la caña con Acción
const baseInteract=interact;
interact=function(){
  if(PLUS.fishing&&PLUS.fishing.bite){
    PLUS.fishing=null;PLUS.activities.fish=(PLUS.activities.fish||0)+1;
    const peces=["barbo","carpa","lucio despistado","trucha de embalse"];
    addMoney(14+Math.floor(Math.random()*20),"pez: "+peces[Math.floor(Math.random()*peces.length)]+" 🎣");
    AudioSys.cash();saveGame(true);return;
  }
  baseInteract();
};

// Pausa por secciones
function progressHtml(){
  const done=Math.min(PLUS.missionIndex,MISSIONS.length);
  const byZone={};for(const e of eyes){byZone[e.zona]=byZone[e.zona]||[0,0];byZone[e.zona][1]++;
    if(PLUS.eyes.has(e.id))byZone[e.zona][0]++;}
  return `<p><strong>Misiones:</strong> ${done}/${MISSIONS.length} · <strong>Ojos:</strong> ${PLUS.eyes.size}/33 ·
   <strong>Fotos:</strong> ${PLUS.photos.size}/8 · <strong>Dinero:</strong> ${G.money} € ·
   <strong>Tiempo:</strong> ${Math.floor(PLUS.playTime/60)} min</p>
   <h3>Historia</h3><ul>${MISSIONS.map((m,i)=>`<li>${i<done?"✅":i===done?"📜":"🔒"} ${m[0]}${i===done&&missionTarget()?" — "+missionTarget().text:""}</li>`).join("")}</ul>
   <h3>Ojos por zonas</h3><ul>${Object.entries(byZone).map(([z,v])=>`<li>${z}: ${v[0]}/${v[1]}</li>`).join("")}</ul>`;
}
function settingRow(label,key,values){
  return `<div class="setting"><span>${label}</span><button data-setting="${key}">${values}</button></div>`;
}
function showPauseSection(name){
  const titles={controls:"🎮 Cómo jugar / Controles",world:"🌍 Mundo",missions:"📜 Misiones y coleccionables",
    diary:"🧭 Diario",sound:"🔊 Sonido y radio",quality:"🎨 Calidad / ajustes"};
  let html="";
  if(name==="controls")html=`<ul>
    <li><strong>WASD/flechas o joystick:</strong> moverse y conducir.</li>
    <li><strong>E / botón ✋:</strong> acción contextual única: hablar, recoger, robar, entrar, calibrar, comprar…</li>
    <li><strong>F / 👊:</strong> puñetazo. <strong>Shift:</strong> correr. <strong>Espacio:</strong> freno/derrape.</li>
    <li><strong>H:</strong> claxon. <strong>G:</strong> sirena en patrulla. <strong>Q:</strong> radio en vehículo.</li>
    <li><strong>Tab/🗺:</strong> mapa, teletransporte por etiquetas y pin. <strong>J/📜:</strong> objetivo.</li>
    <li><strong>P/Esc:</strong> pausa. <strong>M:</strong> silencio. Mando compatible básico.</li></ul>`;
  else if(name==="world")html=`<p>Calanda, Alcañiz 🥙 y Andorra ⛏️ en un mismo mundo libre 2D.
    Iglesia sin torre, Centro Buñuel, Pellicer, huerta, almazara, Los Arcos, embalse, Desierto,
    La Calandina con Don Manolito, TORBA, VULCAPALOTS, laboratorio del Cristalero, Don Síndrome,
    Don Patricio, Don Gitano, Don Juanito, Museo Minero y central térmica.</p>
    <p>Interiores: iglesia, cine, bar, casa anónima en calle Virgen del Campo, kebabs, laboratorio y museo.
    Teletransporte solo tocando etiquetas del mapa; el pin solo guía.</p>
    <p>Actividades: pesca, barca, nadar, tambor, fotos, petanca, carrera, cristales, turnos y delitos de comedia.</p>`;
  else if(name==="missions")html=`<p>El mundo libre manda; las misiones son secundarias y sin prisas.
    El objetivo va oculto por defecto y se despliega con 📜/J. Al empezar, Mohamed te pedirá un segarro.</p>`+progressHtml();
  else if(name==="diary")html=`<p>Lugares descubiertos: <strong>${PLUS.discovered.size}</strong>. 
    Ojos que faltan: <strong>${33-PLUS.eyes.size}</strong>. Fotos que faltan: <strong>${8-PLUS.photos.size}</strong>.</p>
    <ul><li>Peces: ${PLUS.activities.fish||0}</li><li>Redobles: ${PLUS.activities.drum||0}</li>
    <li>Petancas: ${PLUS.activities.petanca||0}</li><li>Carreras: ${PLUS.activities.race||0}</li>
    <li>Cristales en vitrina: ${PLUS.crystals}</li></ul>
    <p>Pistas: busca ojos en kebabs, laboratorio, TORBA, museo, ermita y central térmica.</p>`;
  else if(name==="sound")html=`<p>Guitarra suave a pie; en vehículo, radio con Q: jota, techno, tambores o apagada.
    Campanas, tambor, motor, sirenas y efectos con WebAudio.</p>
    ${settingRow("Sonido","mute",G.muted?"🔇 Silencio":"🔊 Activado")}`;
  else if(name==="quality")html=`<p>Calidad elegible en 2D: resolución, sombras, partículas, detalle y agua.</p>
    ${settingRow("Calidad gráfica","quality",quality().label)}
    ${settingRow("Medidor FPS","fps",PLUS.settings.fps?"Activado":"Desactivado")}
    ${settingRow("Vibración","vibration",PLUS.settings.vibration?"Activada":"Desactivada")}
    ${settingRow("Texto HUD grande","bigText",PLUS.settings.bigText?"Activado":"Desactivado")}
    ${settingRow("Contraste alto","contrast",PLUS.settings.contrast?"Activado":"Desactivado")}
    ${settingRow("Reducir movimiento","reduceMotion",PLUS.settings.reduceMotion?"Activado":"Desactivado")}`;
  $("pause-section-title").textContent=titles[name]||"Pausa";
  $("pause-section-body").innerHTML=html;
  $("pause-menu").classList.add("hidden");
  $("pause-section").classList.remove("hidden");
}
document.querySelectorAll("[data-pause]").forEach(btn=>{
  btn.addEventListener("click",()=>{
    const a=btn.dataset.pause;
    if(a==="resume")togglePause(false);
    else if(a==="restart"){
      if(btn.dataset.confirm){localStorage.removeItem(SAVE_KEY);location.reload();}
      else{btn.dataset.confirm="1";btn.textContent="↺ ¿Seguro? Toca otra vez para reiniciar";}
    }else showPauseSection(a);
  });
});
$("btn-pause-back").addEventListener("click",()=>{
  $("pause-section").classList.add("hidden");$("pause-menu").classList.remove("hidden");
});
$("pause-section-body").addEventListener("click",e=>{
  const btn=e.target.closest("[data-setting]");if(!btn)return;
  const k=btn.dataset.setting;
  if(k==="mute")toggleMute();
  else if(k==="quality"){
    const order=["baja","media","alta","ultra"];
    PLUS.quality=order[(order.indexOf(PLUS.quality)+1)%4];applyQuality();saveSettings();
    toast("Calidad gráfica: "+quality().label);
  }else{PLUS.settings[k]=!PLUS.settings[k];applySettings();saveSettings();}
  showPauseSection(k==="mute"?"sound":"quality");
});
$("btn-mission").addEventListener("click",()=>toggleMissionBox());

const baseTogglePause=togglePause;
togglePause=function(force){baseTogglePause(force);if(G.paused){
  $("pause-section").classList.add("hidden");$("pause-menu").classList.remove("hidden");}};
// Mapa: etiquetas y pin
$("btn-pin-mode").addEventListener("click",e=>{
  PLUS.pinMode=!PLUS.pinMode;e.currentTarget.classList.toggle("active",PLUS.pinMode);
  toast(PLUS.pinMode?"📌 Toca el mapa para poner el pin":"Modo pin desactivado");
});
$("btn-pin-clear").addEventListener("click",()=>{PLUS.pin=null;PLUS.pinMode=false;drawBigMap();saveGame(true);});
$("btn-map-close").addEventListener("click",()=>toggleBigMap(false));
$("bigmap").addEventListener("click",e=>{
  e.stopPropagation();
  const bm=$("bigmap"),r=bm.getBoundingClientRect();
  const px=(e.clientX-r.left)*bm.width/r.width, py=(e.clientY-r.top)*bm.height/r.height;
  if(!bigmapTransform)drawBigMap();
  const wx=(px-bigmapTransform.ox)/bigmapTransform.scale;
  const wy=(py-bigmapTransform.oy)/bigmapTransform.scale;
  if(PLUS.pinMode){
    PLUS.pin={x:clamp(wx,40,WORLD.w-40),y:clamp(wy,40,WORLD.h-40)};
    PLUS.pinMode=false;$("btn-pin-mode").classList.remove("active");
    drawBigMap();toast("📌 Pin puesto. Sigue la flecha del minimapa.");saveGame(true);return;
  }
  const t=TELEPORTS.find(t=>t._box&&wx>t._box.x&&wx<t._box.x+t._box.w&&wy>t._box.y&&wy<t._box.y+t._box.h)
    || TELEPORTS.find(t=>dist(wx,wy,t.x,t.y)<95);
  if(t)teleportTo(t);else toast("Toca una etiqueta para teletransportarte, o activa 📌 para poner un pin.");
},true);

// Arranque, continuar y nueva partida
function beginGame(continueSave){
  AudioSys.init();
  if(AudioSys.ac&&AudioSys.ac.state==="suspended")AudioSys.ac.resume();
  const save=continueSave?loadSave():null;
  if(save)applySave(save);
  else{
    PLUS.mohamedDone=false;PLUS.missionIndex=0;PLUS.missionStep=0;
    player.x=PLAZA.x;player.y=PLAZA.y+40;mohamed.x=PLAZA.x-235;mohamed.y=PLAZA.y;
  }
  PLUS.started=true;G.running=true;G.paused=false;
  $("start-screen").classList.add("hidden");$("hud").classList.remove("hidden");
  if(isTouch)$("touch").classList.remove("hidden");
  G.cam.x=player.x;G.cam.y=player.y;
  PLUS.missionDialog=(missionTarget()||{}).dialog||"";
  if(!PLUS.mohamedDone){PLUS.mohamedState="approach";toast("Mohamed se acerca por la plaza…",3600);}
  else toast("Mundo libre: misiones secundarias y sin prisas. 📜 para ver el objetivo.",4600);
}
$("btn-play").addEventListener("click",e=>{e.stopPropagation();beginGame(!!loadSave());},true);
$("btn-continue").addEventListener("click",()=>beginGame(true));
$("btn-new").addEventListener("click",()=>{
  localStorage.removeItem(SAVE_KEY);PLUS.eyes.clear();PLUS.photos.clear();PLUS.crystals=0;PLUS.loot=0;
  G.money=60;G.health=100;G.heat=0;G.wanted=0;beginGame(false);
});
if(loadSave()){
  $("btn-play").textContent="▶  Continuar";
  $("btn-continue").classList.remove("hidden");
  $("btn-new").classList.remove("hidden");
}
// Táctil: puñetazo y joystick flotante
document.querySelectorAll("#touch-buttons button").forEach(btn=>{
  if(btn.dataset.btn==="punch")btn.addEventListener("touchstart",e=>{e.preventDefault();punch();},{passive:false});
  if(btn.dataset.btn==="action")btn.addEventListener("touchstart",e=>{e.preventDefault();interact();},{passive:false});
});
window.addEventListener("touchstart",e=>{
  if(!G.running||G.paused)return;
  const t=e.changedTouches[0];
  if(t.clientX<window.innerWidth*0.45&&t.clientY>window.innerHeight*0.35){
    const joy=$("joystick");
    joy.style.left=(t.clientX-62)+"px";joy.style.top=(t.clientY-62)+"px";joy.style.bottom="auto";
  }
},{passive:true});
window.addEventListener("resize",()=>setTimeout(applyQuality,0));
window.addEventListener("beforeunload",()=>saveGame(true));
document.addEventListener("visibilitychange",()=>{if(document.hidden)saveGame(true);});
// FPS
let fpsFrames=0,fpsT=performance.now();
(function fpsLoop(now){
  requestAnimationFrame(fpsLoop);fpsFrames++;
  if(now-fpsT>=600){$("fps").textContent=Math.round(fpsFrames*1000/(now-fpsT))+" FPS";
    fpsFrames=0;fpsT=now;}
})(performance.now());
loadSettings();
// Fondo inicial con el mundo ampliado
G.cam.x=PLAZA.x;G.cam.y=PLAZA.y;G.cam.zoom=0.62;
(function plusBackdrop(){
  ctx.setTransform(DPR,0,0,DPR,0,0);ctx.fillStyle="#5d7a43";ctx.fillRect(0,0,VW,VH);
  ctx.translate(VW/2,VH/2);ctx.scale(G.cam.zoom,G.cam.zoom);ctx.translate(-G.cam.x,-G.cam.y);
  drawWorld();drawLabels();
})();
// Exportaciones para el arnés de pruebas
window.__classicPlus={PLUS,TELEPORTS,eyes,missions:MISSIONS,npcs,mohamed,manolito,cristalero,sindrome,
  juanito,patricioCar,gitanoCar,TORBA,VULCA,LAB,CALANDINA,ALCANIZ,ANDORRA,TERMICA,
  beginGame,player,G,cars,frame,toggleMissionBox,updateHUD,interact,missionTarget,togglePause,applyQuality,manolitoMenu,requirePermission,hasPermission,teleportTo,currentAction,punch,saveGame,loadSave};
