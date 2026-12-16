"use strict";
/* =====================================================================
   BUÑUEL CITY CLASSIC — sandbox urbano 2D original en el navegador
   Recreación estilizada de Calanda (Teruel): no es cartografía GIS,
   pero respeta la orientación y los lugares reales del pueblo.
   Sin dependencias: Canvas 2D + WebAudio. Listo para GitHub Pages.
   ===================================================================== */

// ---------- Utilidades ----------
const TAU = Math.PI * 2;
const clamp = (v, a, b) => v < a ? a : v > b ? b : v;
const lerp = (a, b, t) => a + (b - a) * t;
const dist2 = (x1, y1, x2, y2) => { const dx = x2 - x1, dy = y2 - y1; return dx * dx + dy * dy; };
const dist = (x1, y1, x2, y2) => Math.hypot(x2 - x1, y2 - y1);
function angDiff(a, b) { let d = (a - b) % TAU; if (d > Math.PI) d -= TAU; if (d < -Math.PI) d += TAU; return d; }
// Aleatorio determinista: el pueblo es igual en cada partida
let _seed = 1234567;
function rnd() { _seed = (_seed * 1103515245 + 12345) & 0x7fffffff; return _seed / 0x7fffffff; }
const rr = (a, b) => a + rnd() * (b - a);
const pick = arr => arr[Math.floor(rnd() * arr.length)];

// Distancia de un punto a un segmento (para ríos y carreteras)
function segDist(px, py, x1, y1, x2, y2) {
  const dx = x2 - x1, dy = y2 - y1, L2 = dx * dx + dy * dy || 1;
  let t = ((px - x1) * dx + (py - y1) * dy) / L2; t = clamp(t, 0, 1);
  return Math.hypot(px - (x1 + dx * t), py - (y1 + dy * t));
}
function polyDist(px, py, pts) {
  let m = 1e9;
  for (let i = 0; i < pts.length - 1; i++)
    m = Math.min(m, segDist(px, py, pts[i][0], pts[i][1], pts[i + 1][0], pts[i + 1][1]));
  return m;
}

// ---------- Mundo: dimensiones y geografía ----------
// Norte = -Y. El casco urbano está en el centro; el Guadalope pasa al sur,
// el embalse queda al sur entre sierras y el Desierto al sureste.
const WORLD = { w: 3800, h: 2800 };
const PLAZA = { x: 1900, y: 1250 };            // Plaza de España, corazón del pueblo

// Ríos (polilíneas)
const RIO_GUADALOPE = [[-100, 1980], [700, 1900], [1300, 1960], [1900, 1880], [2500, 1940], [3100, 1860], [3900, 1960]];
const RIO_GUADALOPILLO = [[900, -100], [1050, 500], [1150, 1050], [1250, 1550], [1420, 1905]];
const RIO_ANCHO = 64;

// Embalse de Calanda (polígono, al sur)
const EMBALSE = [[1500, 2380], [1950, 2280], [2450, 2340], [2750, 2520], [2650, 2850], [1600, 2850], [1420, 2580]];

// Carreteras y calles: {pts, w:ancho, tipo, nombre}
const ROADS = [
  // Travesía N-211 / N-420: entra por el noroeste y sale hacia el este
  { pts: [[-100, 760], [700, 920], [1250, 1080], [1600, 1180], [2250, 1180], [2900, 1080], [3900, 980]], w: 34, tipo: "carretera", nombre: "N-211 · N-420" },
  // A-226 hacia Mas de las Matas (este, baja hacia el río)
  { pts: [[2900, 1080], [3250, 1350], [3550, 1700], [3900, 2050]], w: 30, tipo: "carretera", nombre: "A-226 → Mas de las Matas" },
  // A-1407 hacia Andorra (oeste)
  { pts: [[1250, 1080], [800, 1150], [350, 1240], [-100, 1300]], w: 30, tipo: "carretera", nombre: "A-1407 → Andorra" },
  // Camino de Alcañiz (norte, entre olivos)
  { pts: [[1900, 1180], [1920, 800], [1980, 420], [2050, -100]], w: 28, tipo: "carretera", nombre: "Camino de Alcañiz" },
  // Bajada al Puente Nuevo y a la huerta (sur)
  { pts: [[1900, 1250], [1900, 1560], [1910, 1880], [1930, 2150], [2050, 2380]], w: 28, tipo: "carretera", nombre: "Puente Nuevo" },
  // Camino del Desierto (sureste, entre pinos)
  { pts: [[2450, 1180], [2750, 1500], [2950, 1850], [3050, 2200]], w: 24, tipo: "camino", nombre: "Camino del Desierto" },
  // Camino de la huerta (oeste del río, entre melocotoneros)
  { pts: [[1250, 1550], [900, 1700], [500, 1780], [-100, 1820]], w: 22, tipo: "camino", nombre: "Camino de la Huerta" },
  { pts: [[1910, 1880], [1500, 1780], [1100, 1740]], w: 20, tipo: "camino" },
  { pts: [[1930, 2050], [2400, 2020], [2900, 1980]], w: 20, tipo: "camino" },
  // Calle Mayor (este-oeste por el centro) y eje de la plaza
  { pts: [[1450, 1250], [1900, 1250], [2450, 1250]], w: 26, tipo: "calle", nombre: "Calle Mayor" },
  { pts: [[1900, 950], [1900, 1250]], w: 24, tipo: "calle", nombre: "Calle Zaragoza" },
  // Retícula de calles del casco
  { pts: [[1550, 980], [1550, 1520]], w: 20, tipo: "calle" },
  { pts: [[1725, 960], [1725, 1540]], w: 20, tipo: "calle" },
  { pts: [[2075, 960], [2075, 1540]], w: 20, tipo: "calle" },
  { pts: [[2250, 980], [2250, 1520]], w: 20, tipo: "calle" },
  { pts: [[1450, 1080], [2450, 1080]], w: 20, tipo: "calle" },
  { pts: [[1450, 1420], [2450, 1420]], w: 20, tipo: "calle", nombre: "Calle del Pilar" },
  { pts: [[1450, 980], [2450, 980]], w: 18, tipo: "calle" },
  { pts: [[1450, 1520], [2450, 1520]], w: 18, tipo: "calle" },
];

// Puentes: zonas donde se puede cruzar el río sin mojarse
const BRIDGES = [
  { x: 1880, y: 1810, w: 70, h: 170, nombre: "Puente Nuevo" },
  { x: 1180, y: 1470, w: 150, h: 60, nombre: "Puente del Guadalopillo" },
];

// Zonas de suelo (campos, huerta, pinar, monte…)
const ZONES = [
  { x: 0, y: 0, w: 3800, h: 2800, color: "#86a75c" },                       // base: secano
  { x: 0, y: 0, w: 1500, h: 900, color: "#93ad63" },
  { x: 2300, y: 0, w: 1500, h: 850, color: "#7f9c55" },
  { x: 0, y: 1500, w: 1450, h: 520, color: "#6f9e4a" },                     // huerta oeste
  { x: 2000, y: 1560, w: 1800, h: 460, color: "#74a34d" },                  // huerta este
  { x: 1300, y: 820, w: 1300, h: 820, color: "#b8a888" },                   // casco urbano
  { x: 2550, y: 1450, w: 1250, h: 1350, color: "#5d8148" },                 // pinar del Desierto
  { x: 0, y: 2050, w: 1450, h: 750, color: "#8a9a5e" },
  { x: 1150, y: 2150, w: 1750, h: 650, color: "#77875a" },                  // sierras del embalse
];

// Parcelas de cultivo (rectángulos de colores variados, deterministas)
const FIELDS = [];
(function makeFields() {
  const cols = ["#7fa653", "#93b45e", "#c2b06a", "#6d9a4b", "#a8a35e", "#87a856"];
  for (let i = 0; i < 90; i++) {
    const x = rr(-100, 3700), y = rr(-100, 2700), w = rr(180, 460), h = rr(130, 330);
    if (x > 1250 && x < 2650 && y > 760 && y < 1700) continue;              // fuera del casco
    FIELDS.push({ x, y, w, h, color: pick(cols) });
  }
})();

// ---------- Edificios ----------
// {x,y,w,h,color,techo,nombre?,alto} — colisión rectangular
const buildings = [];
const ROOFS = ["#b0623f", "#a5573a", "#bd6f47", "#9c4f36", "#c07a52"];
const WALLS = ["#e8dcc4", "#dfcfae", "#efe3cc", "#e2cfa8", "#d9c49c"];
function addBuilding(x, y, w, h, nombre, color, techo) {
  const b = { x, y, w, h, nombre: nombre || null,
    color: color || pick(WALLS), techo: techo || pick(ROOFS) };
  buildings.push(b); return b;
}
function nearRoad(x, y, pad) {
  for (const r of ROADS) if (polyDist(x, y, r.pts) < r.w / 2 + pad) return true;
  return false;
}
// Manzanas del casco: casas entre las calles de la retícula
(function makeTown() {
  for (let gx = 1472; gx < 2420; gx += 50) {
    for (let gy = 992; gy < 1500; gy += 50) {
      const x = gx + rr(-6, 6), y = gy + rr(-6, 6);
      if (dist(x, y, PLAZA.x, PLAZA.y) < 165) continue;                     // la plaza, libre
      if (nearRoad(x + 20, y + 20, 15)) continue;
      if (rnd() < 0.07) continue;                                           // solares y corrales
      addBuilding(x, y, rr(36, 46), rr(36, 46));
    }
  }
  // Casas sueltas en las afueras y masías
  const spots = [[900, 1000], [1050, 1300], [2700, 950], [2850, 1250], [700, 1500],
    [3050, 1600], [1600, 700], [2250, 650], [1100, 700], [2600, 600], [500, 900], [3300, 900]];
  for (const [x, y] of spots) if (!nearRoad(x, y, 40)) addBuilding(x, y, rr(55, 85), rr(45, 70));
})();

// Edificios singulares (con nombre y rótulo en el mapa)
const LANDMARKS = [
  addBuilding(1818, 1118, 150, 66, "Ayuntamiento", "#e9d9b8", "#8f4a30"),
  addBuilding(1965, 1110, 120, 92, "Iglesia de la Esperanza", "#d8c49a", "#7c4a34"),
  addBuilding(1748, 1308, 104, 70, "Casa Buñuel", "#efe0c2", "#a5573a"),
  addBuilding(2160, 1196, 130, 76, "Centro Buñuel Calanda", "#e6d3ac", "#96502f"),
  addBuilding(2248, 1330, 104, 84, "Templo del Pilar", "#e2cfa4", "#7c4a34"),
  addBuilding(1968, 1338, 92, 62, "Museo Miguel Pellicer", "#e9dcbc", "#a5573a"),
  addBuilding(1786, 884, 128, 74, "Casa Allanegui · Plaza de la Hoya", "#e5d2aa", "#8f4a30"),
  addBuilding(2320, 880, 150, 104, "Casa de Cultura", "#dfc79c", "#7c4a34"),
  addBuilding(1380, 1160, 70, 96, "Arco de San Roque", "#cbb287", "#8a6a44"),
  addBuilding(1986, 990, 66, 66, "Nevera · C/ Zaragoza", "#d9c9a8", "#6e5138"),
  addBuilding(2985, 2140, 170, 110, "Convento del Desierto", "#e0cda6", "#7c4a34"),
  addBuilding(1580, 1660, 150, 84, "Cooperativa · Melocotón de Calanda", "#e8ddc2", "#7d8a4a"),
  addBuilding(2520, 1286, 120, 80, "Taller y gasolinera", "#d8d2c2", "#5a6a72"),
  addBuilding(1652, 1336, 84, 60, "Tienda del pueblo", "#f0e2c4", "#b0623f"),
];
// Plaza de toros (anillo, colisión por círculo) y castillo (ruinas)
const PLAZA_TOROS = { x: 2680, y: 1320, r: 105 };
const CASTILLO = { x: 1420, y: 880, r: 90 };
const MONTE_CALVARIO = { x: 1180, y: 980, r: 210 };
addBuilding(1392, 852, 58, 58, "Restos del castillo", "#b7a37e", "#8a7550");
addBuilding(1168, 952, 34, 44, "Ermita del Calvario", "#e9dcbc", "#8f4a30");

// ---------- Árboles: melocotoneros, olivos y pinos ----------
const trees = [];   // {x,y,r,tipo,fruta}
function scatterTrees(n, x0, y0, x1, y1, tipo) {
  let placed = 0, guard = 0;
  while (placed < n && guard++ < n * 30) {
    const x = rr(x0, x1), y = rr(y0, y1);
    if (nearRoad(x, y, 16)) continue;
    if (polyDist(x, y, RIO_GUADALOPE) < 60 || polyDist(x, y, RIO_GUADALOPILLO) < 55) continue;
    if (dist(x, y, PLAZA.x, PLAZA.y) < 150) continue;
    let bad = false;
    for (const b of buildings) if (x > b.x - 14 && x < b.x + b.w + 14 && y > b.y - 14 && y < b.y + b.h + 14) { bad = true; break; }
    if (bad) continue;
    trees.push({ x, y, r: tipo === "pino" ? rr(15, 22) : rr(13, 18), tipo, fruta: tipo === "melocotonero", cd: 0 });
    placed++;
  }
}
scatterTrees(230, 60, 1520, 1450, 1980, "melocotonero");    // huerta oeste
scatterTrees(200, 2020, 1580, 3720, 2000, "melocotonero");  // huerta este
scatterTrees(150, 1400, 40, 2600, 760, "olivo");            // olivos camino de Alcañiz
scatterTrees(90, 200, 60, 1300, 700, "olivo");
scatterTrees(340, 2580, 1480, 3780, 2760, "pino");          // Desierto de Calanda
scatterTrees(70, 950, 760, 1450, 1200, "pino");             // Monte Calvario
scatterTrees(60, 60, 2100, 1350, 2760, "pino");
// Árboles de la plaza y calles
for (let i = 0; i < 14; i++) {
  const a = (i / 14) * TAU;
  trees.push({ x: PLAZA.x + Math.cos(a) * 118, y: PLAZA.y + Math.sin(a) * 92, r: 15, tipo: "plaza", fruta: false, cd: 0 });
}

// Farolas en el casco (para la noche)
const lamps = [];
for (let x = 1500; x <= 2400; x += 150) { lamps.push([x, 1062], [x, 1438]); }
for (let y = 1000; y <= 1500; y += 140) { lamps.push([1532, y], [2268, y]); }
lamps.push([PLAZA.x - 90, PLAZA.y], [PLAZA.x + 90, PLAZA.y], [PLAZA.x, PLAZA.y - 70], [PLAZA.x, PLAZA.y + 70]);

// ---------- Puntos de interés ----------
const POIS = [
  { x: PLAZA.x, y: PLAZA.y, nombre: "Plaza de España", desc: "El corazón de Calanda: Ayuntamiento, iglesia de Nuestra Señora de la Esperanza y Casa Buñuel. Aquí se rompe la hora cada Viernes Santo con miles de tambores." },
  { x: 2225, y: 1234, nombre: "Centro Buñuel Calanda (CBC)", desc: "En la calle Mayor 48, el museo dedicado a Luis Buñuel, el cineasta calandino más universal. Surrealismo en pleno Bajo Aragón." },
  { x: 2300, y: 1372, nombre: "Templo del Pilar", desc: "Templo barroco y, junto a él, el museo de Miguel Pellicer, el cojo de Calanda del milagro de la pierna restituida." },
  { x: 1850, y: 921, nombre: "Plaza de la Hoya", desc: "Con la Casa Allanegui, palacio del Conde de Sástago. Uno de los rincones con más solera del casco antiguo." },
  { x: 1420, y: 880, nombre: "Restos del castillo", desc: "Vestigios de la fortaleza que guardaba el pueblo, con vistas a la vega del Guadalope." },
  { x: 1415, y: 1208, nombre: "Arco de San Roque", desc: "Antigua puerta de entrada al pueblo por el camino de Andorra." },
  { x: 2019, y: 1023, nombre: "La Nevera", desc: "Pozo de hielo de la calle Zaragoza: aquí se guardaba la nieve prensada para el verano, siglos antes de las neveras eléctricas." },
  { x: 2395, y: 932, nombre: "Casa de Cultura", desc: "Antiguo convento de Capuchinos, hoy centro cultural del pueblo." },
  { x: PLAZA_TOROS.x, y: PLAZA_TOROS.y, nombre: "Plaza de toros", desc: "La plaza de Calanda, escenario de festejos en las fiestas del Pilar." },
  { x: 1180, y: 980, nombre: "Monte Calvario", desc: "Sube entre pinos hasta la ermita: las mejores vistas del casco y de la huerta." },
  { x: 1915, y: 1895, nombre: "Puente Nuevo", desc: "Cruza el Guadalope hacia la huerta de melocotoneros con denominación de origen." },
  { x: 2620, y: 1905, nombre: "Acueducto de Los Arcos", desc: "El acueducto de Los Arcos llevaba el agua del Guadalope a la huerta. Postal imprescindible de Calanda." },
  { x: 2100, y: 2420, nombre: "Embalse de Calanda", desc: "Aguas tranquilas entre las sierras de Peñas Blancas y Ginebrosa. Baño, pesca y atardeceres de cine." },
  { x: 3070, y: 2195, nombre: "Convento del Desierto", desc: "En el pinar del Desierto de Calanda, un remanso de silencio entre pinos y romero." },
  { x: 1655, y: 1702, nombre: "Cooperativa del melocotón", desc: "Aquí se recoge el famoso melocotón tardío de Calanda. Pide trabajo de repartos si quieres ganar unas perras." },
];

// Rótulos de zonas para el mapa
const LABELS = [
  { x: PLAZA.x, y: PLAZA.y - 150, t: "CALANDA", grande: true },
  { x: 1900, y: 1212, t: "Plaza de España" },
  { x: 2225, y: 1170, t: "Calle Mayor · CBC" },
  { x: 900, y: 1660, t: "Huerta del Guadalope" },
  { x: 2900, y: 1700, t: "Huerta" },
  { x: 2000, y: 350, t: "Olivos · camino de Alcañiz" },
  { x: 3250, y: 2050, t: "Desierto de Calanda" },
  { x: 2100, y: 2560, t: "Embalse de Calanda" },
  { x: 1180, y: 800, t: "Monte Calvario" },
  { x: 2680, y: 1175, t: "Plaza de toros" },
  { x: 2620, y: 1820, t: "Los Arcos" },
  { x: 700, y: 880, t: "N-211 · N-420" },
  { x: 3350, y: 1500, t: "A-226 → Mas de las Matas" },
  { x: 420, y: 1170, t: "A-1407 → Andorra" },
  { x: 1500, y: 2040, t: "Río Guadalope" },
  { x: 1010, y: 800, t: "Río Guadalopillo" },
];

// ---------- Estado del juego ----------
const canvas = document.getElementById("game");
const ctx = canvas.getContext("2d");
const minimap = document.getElementById("minimap");
const mmCtx = minimap.getContext("2d");
let VW = 0, VH = 0, DPR = 1;
function resize() {
  DPR = Math.min(window.devicePixelRatio || 1, 2);
  VW = window.innerWidth; VH = window.innerHeight;
  canvas.width = VW * DPR; canvas.height = VH * DPR;
}
window.addEventListener("resize", resize); resize();

const G = {
  running: false, paused: false, bigmap: false, muted: false,
  time: 10 * 60,               // minutos del día (empieza a las 10:00)
  money: 60, health: 100, wanted: 0, heat: 0,
  cam: { x: PLAZA.x, y: PLAZA.y, zoom: 1 },
  shake: 0, toastT: 0, bustedT: 0, fadeT: 0,
  mission: null, missionDone: 0,
};
const player = {
  x: PLAZA.x, y: PLAZA.y + 40, vx: 0, vy: 0, angle: -Math.PI / 2,
  walkPhase: 0, moving: false, car: null, color: "#c23b2e",
};

// ---------- Coches ----------
const CAR_COLORS = ["#c0392b", "#2e6fb7", "#e8e8e8", "#2b2b2b", "#f0b429", "#3d9970", "#8e44ad", "#d35400", "#7f8c8d"];
const cars = [];
function makeCar(x, y, angle, opts) {
  opts = opts || {};
  const c = { x, y, angle, vx: 0, vy: 0, speed: 0, w: 46, h: 22,
    color: opts.color || pick(CAR_COLORS), health: 100, parked: !!opts.parked,
    ai: opts.ai || null, police: !!opts.police, siren: 0, hornCd: 0, smoke: 0 };
  cars.push(c); return c;
}
// Aparcados por el pueblo
(function parkedCars() {
  const spots = [[1600, 1215, 0], [1750, 1285, 0], [2050, 1215, 0], [2350, 1285, 0],
    [1865, 1000, Math.PI / 2], [1935, 1450, Math.PI / 2], [1520, 1350, Math.PI / 2],
    [2280, 1050, Math.PI / 2], [1700, 1455, 0], [2150, 1455, 0], [2560, 1215, 0],
    [1655, 1760, 0], [2100, 2050, 0.4], [3050, 2280, 1.2]];
  for (const [x, y, a] of spots) makeCar(x, y, a, { parked: true });
})();
// Rutas de tráfico: circuitos por las carreteras principales
const ROUTES = [
  [[-60, 765], [700, 925], [1250, 1085], [1600, 1185], [2250, 1185], [2900, 1085], [3860, 985]],
  [[3860, 1015], [2900, 1115], [2250, 1215], [1600, 1215], [1250, 1115], [700, 955], [-60, 795]],
  [[1915, 1240], [1915, 1560], [1925, 1880], [1945, 2140], [2060, 2360]],
  [[2040, 2380], [1925, 2140], [1905, 1880], [1895, 1560], [1895, 1260]],
  [[1930, 1160], [1935, 800], [1995, 420], [2060, -60]],
  [[2020, -60], [1960, 420], [1905, 800], [1890, 1160]],
  [[1460, 1265], [1900, 1265], [2440, 1265]],
  [[2440, 1235], [1900, 1235], [1460, 1235]],
];
function spawnTraffic() {
  for (let i = 0; i < 14; i++) {
    const route = ROUTES[i % ROUTES.length];
    const seg = Math.floor(rnd() * (route.length - 1));
    const t = rnd();
    const x = lerp(route[seg][0], route[seg + 1][0], t);
    const y = lerp(route[seg][1], route[seg + 1][1], t);
    const a = Math.atan2(route[seg + 1][1] - route[seg][1], route[seg + 1][0] - route[seg][0]);
    makeCar(x, y, a, { ai: { route, seg: seg + 1, speed: rr(150, 230), cruise: rr(150, 230) } });
  }
}
spawnTraffic();

// ---------- Peatones ----------
const peds = [];
const PED_COLORS = ["#34558b", "#8b3455", "#3f7a4e", "#b7791f", "#5b4a8a", "#a03d2d", "#2d6a6a", "#704214"];
function spawnPeds() {
  for (let i = 0; i < 42; i++) {
    const inTown = rnd() < 0.75;
    peds.push({
      x: inTown ? rr(1480, 2420) : rr(400, 3400),
      y: inTown ? rr(990, 1510) : rr(900, 1900),
      angle: rr(0, TAU), speed: rr(34, 58), phase: rr(0, TAU),
      color: pick(PED_COLORS), panic: 0, changeT: rr(2, 7), down: 0,
    });
  }
}
spawnPeds();

// ---------- Audio (WebAudio, sin assets) ----------
const AudioSys = {
  ac: null, master: null, engineOsc: null, engineGain: null, drumT: 0,
  init() {
    if (this.ac) return;
    try {
      this.ac = new (window.AudioContext || window.webkitAudioContext)();
      this.master = this.ac.createGain(); this.master.gain.value = 0.5;
      this.master.connect(this.ac.destination);
      // Motor: oscilador grave continuo, el tono sigue a la velocidad
      this.engineOsc = this.ac.createOscillator(); this.engineOsc.type = "sawtooth";
      this.engineOsc.frequency.value = 55;
      const lp = this.ac.createBiquadFilter(); lp.type = "lowpass"; lp.frequency.value = 420;
      this.engineGain = this.ac.createGain(); this.engineGain.gain.value = 0;
      this.engineOsc.connect(lp); lp.connect(this.engineGain); this.engineGain.connect(this.master);
      this.engineOsc.start();
    } catch (e) { /* sin audio, no pasa nada */ }
  },
  beep(freq, dur, type, vol, slideTo) {
    if (!this.ac || G.muted) return;
    const t = this.ac.currentTime, o = this.ac.createOscillator(), g = this.ac.createGain();
    o.type = type || "sine"; o.frequency.setValueAtTime(freq, t);
    if (slideTo) o.frequency.exponentialRampToValueAtTime(slideTo, t + dur);
    g.gain.setValueAtTime(vol || 0.18, t);
    g.gain.exponentialRampToValueAtTime(0.001, t + dur);
    o.connect(g); g.connect(this.master); o.start(t); o.stop(t + dur + 0.02);
  },
  noise(dur, vol, freq) {
    if (!this.ac || G.muted) return;
    const t = this.ac.currentTime, len = this.ac.sampleRate * dur;
    const buf = this.ac.createBuffer(1, len, this.ac.sampleRate);
    const d = buf.getChannelData(0);
    for (let i = 0; i < len; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / len);
    const src = this.ac.createBufferSource(); src.buffer = buf;
    const f = this.ac.createBiquadFilter(); f.type = "lowpass"; f.frequency.value = freq || 900;
    const g = this.ac.createGain(); g.gain.value = vol || 0.25;
    src.connect(f); f.connect(g); g.connect(this.master); src.start(t);
  },
  horn() { this.beep(370, 0.35, "square", 0.10); this.beep(466, 0.35, "square", 0.10); },
  pickup() { this.beep(880, 0.12, "sine", 0.16, 1320); },
  cash() { this.beep(990, 0.1, "triangle", 0.18); setTimeout(() => this.beep(1480, 0.16, "triangle", 0.18), 90); },
  crash(v) { this.noise(0.25, clamp(v, 0.08, 0.4), 700); },
  door() { this.noise(0.09, 0.15, 500); },
  siren(t) { if (!G.muted) this.beep(700 + Math.sin(t * 9) * 220, 0.09, "triangle", 0.035); },
  drum() { // golpe de tambor: ruido grave con caída rápida
    if (!this.ac || G.muted) return;
    this.beep(95, 0.16, "sine", 0.35, 48); this.noise(0.06, 0.12, 1800);
  },
  setEngine(on, speedRatio) {
    if (!this.ac) return;
    const t = this.ac.currentTime;
    this.engineGain.gain.setTargetAtTime(on && !G.muted ? 0.055 : 0, t, 0.12);
    this.engineOsc.frequency.setTargetAtTime(55 + Math.abs(speedRatio) * 165, t, 0.08);
  },
};

// ---------- Entrada: teclado y táctil ----------
const keys = {};
let joyVec = { x: 0, y: 0 };
const touchBtn = {};
window.addEventListener("keydown", e => {
  const k = e.key.toLowerCase();
  if (["arrowup", "arrowdown", "arrowleft", "arrowright", " ", "tab"].includes(k)) e.preventDefault();
  if (e.repeat) return;
  keys[k] = true;
  if (!G.running) return;
  if (k === "e" || k === "f") interact();
  if (k === "h") honk();
  if (k === "m") toggleMute();
  if (k === "p" || k === "escape") { if (G.bigmap) toggleBigMap(false); else togglePause(); }
  if (k === "tab") toggleBigMap();
});
window.addEventListener("keyup", e => { keys[e.key.toLowerCase()] = false; });
window.addEventListener("wheel", e => {
  if (G.running) G.cam.zoom = clamp(G.cam.zoom * (e.deltaY < 0 ? 1.1 : 0.9), 0.55, 1.9);
}, { passive: true });

const isTouch = "ontouchstart" in window || navigator.maxTouchPoints > 0;
(function setupTouch() {
  if (!isTouch) return;
  const joy = document.getElementById("joystick");
  const knob = document.getElementById("joystick-knob");
  let joyId = null;
  function setKnob(dx, dy) { knob.style.transform = `translate(calc(-50% + ${dx}px), calc(-50% + ${dy}px))`; }
  joy.addEventListener("touchstart", e => { joyId = e.changedTouches[0].identifier; e.preventDefault(); }, { passive: false });
  window.addEventListener("touchmove", e => {
    for (const t of e.changedTouches) {
      if (t.identifier !== joyId) continue;
      const r = joy.getBoundingClientRect();
      let dx = t.clientX - (r.left + r.width / 2), dy = t.clientY - (r.top + r.height / 2);
      const m = Math.hypot(dx, dy), max = 46;
      if (m > max) { dx = dx / m * max; dy = dy / m * max; }
      setKnob(dx, dy); joyVec = { x: dx / max, y: dy / max };
    }
  }, { passive: false });
  window.addEventListener("touchend", e => {
    for (const t of e.changedTouches) if (t.identifier === joyId) {
      joyId = null; joyVec = { x: 0, y: 0 }; setKnob(0, 0);
    }
  });
  document.querySelectorAll("#touch-buttons button").forEach(btn => {
    const name = btn.dataset.btn;
    btn.addEventListener("touchstart", e => {
      e.preventDefault(); touchBtn[name] = true;
      if (name === "action") interact();
      if (name === "horn") honk();
    }, { passive: false });
    btn.addEventListener("touchend", e => { e.preventDefault(); touchBtn[name] = false; }, { passive: false });
  });
})();

function inputVec() {
  let x = 0, y = 0;
  if (keys["a"] || keys["arrowleft"]) x -= 1;
  if (keys["d"] || keys["arrowright"]) x += 1;
  if (keys["w"] || keys["arrowup"]) y -= 1;
  if (keys["s"] || keys["arrowdown"]) y += 1;
  x += joyVec.x; y += joyVec.y;
  const m = Math.hypot(x, y);
  if (m > 1) { x /= m; y /= m; }
  return { x, y, mag: Math.min(m, 1) };
}
const wantRun = () => keys["shift"] || touchBtn.run;
const wantBrake = () => keys[" "] || touchBtn.brake;

// ---------- Colisiones y terreno ----------
function inRect(x, y, r, pad) {
  pad = pad || 0;
  return x > r.x - pad && x < r.x + r.w + pad && y > r.y - pad && y < r.y + r.h + pad;
}
function inPolygon(x, y, poly) {
  let inside = false;
  for (let i = 0, j = poly.length - 1; i < poly.length; j = i++) {
    const xi = poly[i][0], yi = poly[i][1], xj = poly[j][0], yj = poly[j][1];
    if (((yi > y) !== (yj > y)) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) inside = !inside;
  }
  return inside;
}
function onBridge(x, y) { return BRIDGES.some(b => inRect(x, y, b)); }
function inWater(x, y) {
  if (onBridge(x, y)) return false;
  if (polyDist(x, y, RIO_GUADALOPE) < RIO_ANCHO / 2) return true;
  if (polyDist(x, y, RIO_GUADALOPILLO) < RIO_ANCHO / 2 - 6) return true;
  if (inPolygon(x, y, EMBALSE)) return true;
  return false;
}
function onRoad(x, y) {
  for (const r of ROADS) if (polyDist(x, y, r.pts) < r.w / 2 + 4) return true;
  if (dist(x, y, PLAZA.x, PLAZA.y) < 135) return true;
  return false;
}
// Empuja un círculo fuera de edificios, árboles y agua. Devuelve impacto (0..1)
function collideCircle(o, radius) {
  let impact = 0;
  for (const b of buildings) {
    const nx = clamp(o.x, b.x, b.x + b.w), ny = clamp(o.y, b.y, b.y + b.h);
    const d = dist(o.x, o.y, nx, ny);
    if (d < radius) {
      impact = Math.max(impact, 1 - d / radius);
      if (d < 0.01) { o.x = b.x - radius; continue; }
      o.x = nx + (o.x - nx) / d * radius;
      o.y = ny + (o.y - ny) / d * radius;
    }
  }
  // Plaza de toros: anillo sólido salvo la puerta sur
  const dt = dist(o.x, o.y, PLAZA_TOROS.x, PLAZA_TOROS.y);
  if (Math.abs(dt - PLAZA_TOROS.r) < radius + 8 && !(o.y > PLAZA_TOROS.y + 70 && Math.abs(o.x - PLAZA_TOROS.x) < 26)) {
    const push = dt < PLAZA_TOROS.r ? PLAZA_TOROS.r - radius - 8 : PLAZA_TOROS.r + radius + 8;
    o.x = PLAZA_TOROS.x + (o.x - PLAZA_TOROS.x) / (dt || 1) * push;
    o.y = PLAZA_TOROS.y + (o.y - PLAZA_TOROS.y) / (dt || 1) * push;
    impact = Math.max(impact, 0.4);
  }
  for (const t of trees) {
    if (Math.abs(t.x - o.x) > 60 || Math.abs(t.y - o.y) > 60) continue;
    const d = dist(o.x, o.y, t.x, t.y), min = radius + 7;
    if (d < min && d > 0.01) {
      o.x = t.x + (o.x - t.x) / d * min;
      o.y = t.y + (o.y - t.y) / d * min;
      impact = Math.max(impact, 0.35);
    }
  }
  o.x = clamp(o.x, 30, WORLD.w - 30);
  o.y = clamp(o.y, 30, WORLD.h - 30);
  return impact;
}

// ---------- HUD / mensajes ----------
const $ = id => document.getElementById(id);
let toastTimer = null;
function toast(msg, ms) {
  const el = $("toast"); el.textContent = msg; el.classList.remove("hidden");
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => el.classList.add("hidden"), ms || 3200);
}
function addMoney(n, why) {
  G.money = Math.max(0, G.money + n);
  if (why) toast((n >= 0 ? "+" : "") + n + " € · " + why);
}
function addHeat(n) {
  G.heat = clamp(G.heat + n, 0, 100);
  G.wanted = G.heat <= 0 ? 0 : G.heat < 22 ? 1 : G.heat < 45 ? 2 : G.heat < 68 ? 3 : G.heat < 88 ? 4 : 5;
}

// ---------- Interacciones ----------
function nearestCar(maxD) {
  let best = null, bd = maxD;
  for (const c of cars) {
    const d = dist(player.x, player.y, c.x, c.y);
    if (d < bd) { bd = d; best = c; }
  }
  return best;
}
function interact() {
  if (!G.running || G.paused) return;
  if (player.car) { // salir del coche
    const c = player.car;
    player.car = null;
    player.x = c.x + Math.cos(c.angle + Math.PI / 2) * 34;
    player.y = c.y + Math.sin(c.angle + Math.PI / 2) * 34;
    collideCircle(player, 13);
    AudioSys.door(); AudioSys.setEngine(false, 0);
    return;
  }
  // Servicios y misión (antes que entrar en un coche cercano)
  if (tryService()) return;
  const c = nearestCar(58);
  if (c) {
    if (c.ai) { addHeat(14); toast("¡Eh! ¡Ese coche no es tuyo!"); }
    player.car = c; c.ai = null; c.parked = false;
    AudioSys.door();
  }
}
function honk() {
  if (!G.running) return;
  AudioSys.horn();
  for (const p of peds) if (dist(p.x, p.y, player.x, player.y) < 130) p.panic = 1.2;
}

const SERVICES = [
  { x: 2580, y: 1326, r: 95, nombre: "Taller y gasolinera", prompt: "reparar el coche (25 €)",
    can: () => !!player.car, run() {
      if (G.money < 25) return toast("No tienes 25 € para el taller.");
      G.money -= 25; player.car.health = 100; player.car.smoke = 0;
      AudioSys.cash(); toast("Coche como nuevo. ¡A rodar!");
    } },
  { x: 1694, y: 1366, r: 80, nombre: "Tienda del pueblo", prompt: "comprar bocadillo y recuperar salud (10 €)",
    can: () => !player.car, run() {
      if (G.money < 10) return toast("No tienes 10 €.");
      G.money -= 10; G.health = 100; AudioSys.cash(); toast("Salud recuperada. ¡Qué bien entra!");
    } },
  { x: 1655, y: 1740, r: 110, nombre: "Cooperativa", prompt: "aceptar un reparto de melocotones",
    can: () => !G.mission, run: startMission },
];
function nearService() {
  for (const s of SERVICES)
    if (dist(player.x, player.y, s.x, s.y) < s.r && s.can()) return s;
  return null;
}
function tryService() {
  const s = nearService();
  if (s) { s.run(); return true; }
  return false;
}

// ---------- Misión de repartos ----------
const DELIVERIES = [
  { x: 1694, y: 1395, nombre: "la tienda del pueblo" },
  { x: 2225, y: 1285, nombre: "el Centro Buñuel" },
  { x: 2300, y: 1425, nombre: "el Templo del Pilar" },
  { x: 2395, y: 1005, nombre: "la Casa de Cultura" },
  { x: 2680, y: 1455, nombre: "la plaza de toros" },
  { x: 1850, y: 990, nombre: "la Plaza de la Hoya" },
  { x: 2580, y: 1380, nombre: "el taller" },
];
function startMission() {
  const dest = DELIVERIES[Math.floor(Math.random() * DELIVERIES.length)];
  const d = dist(1655, 1740, dest.x, dest.y);
  G.mission = { phase: "recoger", dest, timer: 55 + d / 26, reward: 45 + Math.round(d / 28) };
  AudioSys.pickup();
  toast("Reparto aceptado: recoge las cajas en la cooperativa 🍑");
}
function updateMission(dt) {
  const m = G.mission; if (!m) return;
  m.timer -= dt;
  if (m.timer <= 0) {
    G.mission = null;
    toast("Se acabó el tiempo: los melocotones se han pocho. Otro día será.");
    return;
  }
  const target = m.phase === "recoger" ? { x: 1655, y: 1740 } : m.dest;
  if (dist(player.x, player.y, target.x, target.y) < 62) {
    if (m.phase === "recoger") {
      m.phase = "entregar"; AudioSys.pickup();
      toast("Cajas cargadas. Entrégalas en " + m.dest.nombre + " 🍑");
    } else {
      const bonus = Math.round(m.timer);
      G.mission = null; G.missionDone++;
      AudioSys.cash();
      addMoney(m.reward + bonus, "reparto entregado (bonus " + bonus + " €)");
      if (G.missionDone === 1) setTimeout(() => toast("¡Primer reparto hecho! Vuelve a la cooperativa si quieres más."), 3400);
    }
  }
}

// ---------- Actualización ----------
function updatePlayer(dt) {
  if (player.car) { updateDriving(dt); return; }
  const v = inputVec();
  const run = wantRun();
  const maxSpeed = (run ? 265 : 155) * (inWater(player.x, player.y) ? 0.45 : 1);
  player.vx = lerp(player.vx, v.x * maxSpeed, 1 - Math.pow(0.0001, dt));
  player.vy = lerp(player.vy, v.y * maxSpeed, 1 - Math.pow(0.0001, dt));
  player.x += player.vx * dt; player.y += player.vy * dt;
  const sp = Math.hypot(player.vx, player.vy);
  player.moving = sp > 18;
  if (player.moving) {
    player.angle = Math.atan2(player.vy, player.vx);
    player.walkPhase += dt * sp * 0.055;
  }
  collideCircle(player, 13);
  AudioSys.setEngine(false, 0);
}

function updateDriving(dt) {
  const c = player.car, v = inputVec();
  const throttle = -v.y;                       // W / joystick arriba = acelerar
  const steer = v.x;
  const maxF = 560, maxR = -170;
  if (throttle > 0.05) c.speed += 340 * throttle * dt;
  else if (throttle < -0.05) c.speed += (c.speed > 12 ? 620 : 240) * throttle * dt;
  // rozamiento y límite
  c.speed -= c.speed * (wantBrake() ? 2.6 : 0.55) * dt;
  if (!onRoad(c.x, c.y) && !onBridge(c.x, c.y)) c.speed -= c.speed * 1.1 * dt; // campo: frena
  c.speed = clamp(c.speed, maxR, maxF);
  if (Math.abs(c.speed) < 2 && Math.abs(throttle) < 0.05) c.speed = 0;
  // giro según velocidad; con freno de mano derrapa
  const grip = wantBrake() ? 0.35 : 1;
  const turnRate = 2.35 * clamp(Math.abs(c.speed) / 260, 0, 1) * (wantBrake() ? 1.45 : 1);
  c.angle += steer * turnRate * dt * Math.sign(c.speed || 1);
  const fx = Math.cos(c.angle), fy = Math.sin(c.angle);
  // velocidad real con inercia lateral (derrape)
  c.vx = lerp(c.vx, fx * c.speed, 1 - Math.pow(0.001, dt * grip * 3));
  c.vy = lerp(c.vy, fy * c.speed, 1 - Math.pow(0.001, dt * grip * 3));
  const px = c.x, py = c.y;
  c.x += c.vx * dt; c.y += c.vy * dt;
  const impact = collideCircle(c, 24);
  const realSpeed = Math.hypot(c.vx, c.vy);
  if (impact > 0.25 && realSpeed > 90) {
    const dmg = (realSpeed - 80) / 9;
    c.health = clamp(c.health - dmg, 0, 100);
    G.health = clamp(G.health - dmg * 0.35, 0, 100);
    c.speed *= 0.35; c.vx *= 0.35; c.vy *= 0.35;
    G.shake = Math.min(14, dmg * 0.7);
    AudioSys.crash(realSpeed / 700);
    if (realSpeed > 300) addHeat(9);
  }
  if (inWater(c.x, c.y)) { c.speed *= Math.pow(0.25, dt); c.vx *= 0.9; c.vy *= 0.9; }
  if (c.health < 45) c.smoke = 1;
  player.x = c.x; player.y = c.y; player.angle = c.angle;
  AudioSys.setEngine(true, c.speed / maxF);
  // Choques con otros coches
  for (const o of cars) {
    if (o === c) continue;
    const d = dist(c.x, c.y, o.x, o.y);
    if (d < 52 && d > 0.01) {
      const push = (52 - d) / 2, ux = (c.x - o.x) / d, uy = (c.y - o.y) / d;
      c.x += ux * push; c.y += uy * push;
      if (!o.police) { o.x -= ux * push * 0.7; o.y -= uy * push * 0.7; }
      if (realSpeed > 150) {
        AudioSys.crash(realSpeed / 650); G.shake = Math.min(12, realSpeed / 45);
        c.health = clamp(c.health - realSpeed / 28, 0, 100);
        if (o.ai) { o.ai.speed = 0; setTimeout(() => { if (o.ai) o.ai.speed = o.ai.cruise; }, 1600); }
        addHeat(realSpeed > 320 ? 12 : 5);
        c.speed *= 0.55;
      }
    }
  }
  // Atropellos (con consecuencias)
  for (const p of peds) {
    if (p.down > 0) continue;
    if (dist(c.x, c.y, p.x, p.y) < 34 && realSpeed > 70) {
      p.down = 6; p.x += c.vx * 0.16; p.y += c.vy * 0.16;
      addHeat(26); G.shake = 8; AudioSys.crash(0.3);
      toast("¡Has atropellado a un vecino! La Guardia Civil viene para acá…");
    }
  }
}

function updateTraffic(dt) {
  for (const c of cars) {
    if (!c.ai || c === player.car) continue;
    const ai = c.ai, target = ai.route[ai.seg];
    if (!target) { // fin de ruta: reaparece al principio
      ai.seg = 1; c.x = ai.route[0][0]; c.y = ai.route[0][1]; continue;
    }
    // Frenar si hay algo delante (jugador, peatones, otros coches)
    let desired = ai.speed;
    const aheadX = c.x + Math.cos(c.angle) * 95, aheadY = c.y + Math.sin(c.angle) * 95;
    if (dist(aheadX, aheadY, player.x, player.y) < 70) desired = 0;
    for (const o of cars) if (o !== c && dist(aheadX, aheadY, o.x, o.y) < 62) desired = Math.min(desired, 40);
    for (const p of peds) if (p.down <= 0 && dist(aheadX, aheadY, p.x, p.y) < 55) desired = 0;
    c.speed = lerp(c.speed, desired, 1 - Math.pow(0.01, dt));
    const want = Math.atan2(target[1] - c.y, target[0] - c.x);
    c.angle += clamp(angDiff(want, c.angle), -2.2 * dt, 2.2 * dt);
    c.x += Math.cos(c.angle) * c.speed * dt;
    c.y += Math.sin(c.angle) * c.speed * dt;
    c.vx = Math.cos(c.angle) * c.speed; c.vy = Math.sin(c.angle) * c.speed;
    if (dist(c.x, c.y, target[0], target[1]) < 46) ai.seg++;
    if (c.hornCd > 0) c.hornCd -= dt;
    else if (desired === 0 && ai.speed > 0 && dist(c.x, c.y, player.x, player.y) < 150 && rnd() < dt * 0.25) {
      c.hornCd = 4; AudioSys.horn();
    }
  }
}

function updatePeds(dt) {
  const threat = player.car && Math.hypot(player.car.vx, player.car.vy) > 120;
  for (const p of peds) {
    if (p.down > 0) { p.down -= dt; continue; }
    p.changeT -= dt;
    if (p.changeT <= 0) { p.changeT = rr(2.5, 7); p.angle += rr(-1.4, 1.4); }
    let sp = p.speed;
    const dPlayer = dist(p.x, p.y, player.x, player.y);
    if ((threat && dPlayer < 190) || p.panic > 0) {
      // Se apartan del coche / del claxon
      p.panic = Math.max(0, p.panic - dt);
      const away = Math.atan2(p.y - player.y, p.x - player.x);
      p.angle = lerp(p.angle, away, 1 - Math.pow(0.001, dt));
      sp = 165;
    }
    p.x += Math.cos(p.angle) * sp * dt;
    p.y += Math.sin(p.angle) * sp * dt;
    p.phase += dt * sp * 0.06;
    collideCircle(p, 11);
    if (inWater(p.x, p.y)) p.angle += Math.PI; // no se bañan con ropa
    // Reaparecen cerca del jugador si quedan muy lejos (pueblo vivo sin coste)
    if (dist(p.x, p.y, player.x, player.y) > 1500) {
      const a = rr(0, TAU);
      p.x = clamp(player.x + Math.cos(a) * rr(650, 950), 60, WORLD.w - 60);
      p.y = clamp(player.y + Math.sin(a) * rr(650, 950), 60, WORLD.h - 60);
      if (inWater(p.x, p.y)) { p.x = PLAZA.x + rr(-300, 300); p.y = PLAZA.y + rr(-220, 220); }
    }
  }
}

// Policía: aparece con estrellas y te persigue; si te para, detenido
let policeTimer = 0;
function updatePolice(dt) {
  const cops = cars.filter(c => c.police);
  policeTimer -= dt;
  if (G.wanted > 0 && cops.length < Math.min(1 + G.wanted, 4) && policeTimer <= 0) {
    policeTimer = 3.5;
    const a = rr(0, TAU);
    const x = clamp(player.x + Math.cos(a) * 780, 60, WORLD.w - 60);
    const y = clamp(player.y + Math.sin(a) * 780, 60, WORLD.h - 60);
    makeCar(x, y, Math.atan2(player.y - y, player.x - x), { police: true, color: "#1d3557" });
    toast("🚓 La Guardia Civil te sigue la pista…");
  }
  for (const c of cops) {
    c.siren += dt;
    if (G.wanted === 0) { // se marchan
      c.speed = lerp(c.speed, 260, dt);
      c.x += Math.cos(c.angle) * c.speed * dt;
      c.y += Math.sin(c.angle) * c.speed * dt;
      if (dist(c.x, c.y, player.x, player.y) > 1300) cars.splice(cars.indexOf(c), 1);
      continue;
    }
    const want = Math.atan2(player.y - c.y, player.x - c.x);
    c.angle += clamp(angDiff(want, c.angle), -2.6 * dt, 2.6 * dt);
    const d = dist(c.x, c.y, player.x, player.y);
    const top = 300 + G.wanted * 62;
    c.speed = lerp(c.speed, d > 90 ? top : 90, 1 - Math.pow(0.02, dt));
    c.x += Math.cos(c.angle) * c.speed * dt;
    c.y += Math.sin(c.angle) * c.speed * dt;
    c.vx = Math.cos(c.angle) * c.speed; c.vy = Math.sin(c.angle) * c.speed;
    collideCircle(c, 24);
    if (d < 300) AudioSys.siren(performance.now() / 1000);
  }
  // Detención: policía pegada y tú casi parado
  const playerSpeed = player.car ? Math.abs(player.car.speed) : Math.hypot(player.vx, player.vy);
  const copNear = cops.some(c => dist(c.x, c.y, player.x, player.y) < 85);
  if (G.wanted > 0 && copNear && playerSpeed < 45) {
    G.bustedT += dt;
    if (G.bustedT > 1.6) return busted();
  } else G.bustedT = Math.max(0, G.bustedT - dt * 2);
  // El calor baja si no la lías
  if (G.heat > 0 && !copNear) { G.heat = Math.max(0, G.heat - dt * 1.15); addHeat(0); }
}
function busted() {
  const fine = Math.min(G.money, 40 + G.wanted * 25);
  G.money -= fine; G.heat = 0; G.wanted = 0; G.bustedT = 0;
  for (let i = cars.length - 1; i >= 0; i--) if (cars[i].police) cars.splice(i, 1);
  if (player.car) { player.car = null; }
  respawn("Detenido. Multa de " + fine + " € y de vuelta a la Plaza de España.");
}
function respawn(msg) {
  const fade = $("fade"); fade.style.opacity = 1;
  setTimeout(() => {
    player.x = PLAZA.x; player.y = PLAZA.y + 40; player.vx = player.vy = 0;
    G.health = Math.max(G.health, 60);
    fade.style.opacity = 0;
    toast(msg, 4200);
  }, 480);
}

// Recoger melocotones de los árboles de la huerta
function updatePeaches(dt) {
  if (player.car) return;
  for (const t of trees) {
    if (!t.fruta) continue;
    if (t.cd > 0) { t.cd -= dt; continue; }
    if (dist(player.x, player.y, t.x, t.y) < 40) {
      t.fruta = false; t.cd = 90;
      setTimeout(() => { t.fruta = true; }, 90000);
      AudioSys.pickup();
      addMoney(4, "melocotón de Calanda 🍑");
    }
  }
}

// ---------- Dibujo ----------
function viewRect() {
  const z = G.cam.zoom;
  return { x: G.cam.x - VW / 2 / z, y: G.cam.y - VH / 2 / z, w: VW / z, h: VH / z };
}
function drawPolyline(pts, width, color) {
  ctx.strokeStyle = color; ctx.lineWidth = width;
  ctx.lineJoin = "round"; ctx.lineCap = "round";
  ctx.beginPath(); ctx.moveTo(pts[0][0], pts[0][1]);
  for (let i = 1; i < pts.length; i++) ctx.lineTo(pts[i][0], pts[i][1]);
  ctx.stroke();
}
function drawWorld() {
  const v = viewRect();
  const vis = (x, y, pad) => x > v.x - pad && x < v.x + v.w + pad && y > v.y - pad && y < v.y + v.h + pad;

  // Suelo por zonas y parcelas
  for (const z of ZONES) { ctx.fillStyle = z.color; ctx.fillRect(z.x, z.y, z.w, z.h); }
  for (const f of FIELDS) {
    if (!vis(f.x + f.w / 2, f.y + f.h / 2, 320)) continue;
    ctx.fillStyle = f.color; ctx.fillRect(f.x, f.y, f.w, f.h);
    ctx.strokeStyle = "rgba(90,70,40,.35)"; ctx.lineWidth = 3; ctx.strokeRect(f.x, f.y, f.w, f.h);
  }
  // Sierras alrededor del embalse y Monte Calvario (relieve suave)
  for (const [hx, hy, hr] of [[1300, 2450, 420], [2900, 2400, 460], [2100, 2780, 520],
      [MONTE_CALVARIO.x, MONTE_CALVARIO.y, MONTE_CALVARIO.r], [CASTILLO.x, CASTILLO.y, 150]]) {
    if (!vis(hx, hy, hr)) continue;
    const g = ctx.createRadialGradient(hx, hy, 10, hx, hy, hr);
    g.addColorStop(0, "rgba(150,128,92,.85)"); g.addColorStop(0.7, "rgba(140,125,88,.45)");
    g.addColorStop(1, "rgba(140,125,88,0)");
    ctx.fillStyle = g; ctx.beginPath(); ctx.arc(hx, hy, hr, 0, TAU); ctx.fill();
  }

  // Embalse y ríos
  ctx.fillStyle = "#3d7ea6";
  ctx.beginPath(); ctx.moveTo(EMBALSE[0][0], EMBALSE[0][1]);
  for (const p of EMBALSE) ctx.lineTo(p[0], p[1]);
  ctx.closePath(); ctx.fill();
  ctx.strokeStyle = "rgba(255,255,255,.35)"; ctx.lineWidth = 4; ctx.stroke();
  drawPolyline(RIO_GUADALOPE, RIO_ANCHO + 14, "#c9b183");       // ribera arenosa
  drawPolyline(RIO_GUADALOPILLO, RIO_ANCHO + 6, "#c9b183");
  drawPolyline(RIO_GUADALOPE, RIO_ANCHO, "#4588ad");
  drawPolyline(RIO_GUADALOPILLO, RIO_ANCHO - 12, "#4b90b5");
  // Brillos del agua
  ctx.strokeStyle = "rgba(255,255,255,.28)"; ctx.lineWidth = 3;
  const tNow = performance.now() / 900;
  for (let i = 0; i < 26; i++) {
    const x = 120 + i * 145 + Math.sin(tNow + i) * 16;
    if (vis(x, 1925, 80)) { ctx.beginPath(); ctx.moveTo(x, 1912 + (i % 3) * 16); ctx.lineTo(x + 44, 1912 + (i % 3) * 16); ctx.stroke(); }
  }

  // Acueducto de Los Arcos (arcos sobre el río, al este)
  if (vis(2620, 1905, 260)) {
    ctx.save(); ctx.translate(2620, 1905); ctx.rotate(0.06);
    ctx.fillStyle = "#c8a878"; ctx.fillRect(-150, -13, 300, 26);
    ctx.fillStyle = "#a8895c";
    for (let i = -3; i <= 3; i++) { ctx.beginPath(); ctx.arc(i * 42, 13, 15, 0, Math.PI); ctx.fill(); }
    ctx.fillStyle = "#8a6f47"; ctx.fillRect(-150, -17, 300, 6);
    ctx.restore();
  }

  // Plaza de España: pavimento, fuente y templete
  ctx.fillStyle = "#c9b28c";
  ctx.beginPath(); ctx.ellipse(PLAZA.x, PLAZA.y, 148, 112, 0, 0, TAU); ctx.fill();
  ctx.strokeStyle = "rgba(120,90,55,.5)"; ctx.lineWidth = 3;
  for (const r of [42, 78, 112]) { ctx.beginPath(); ctx.ellipse(PLAZA.x, PLAZA.y, r * 1.3, r, 0, 0, TAU); ctx.stroke(); }
  ctx.fillStyle = "#7fb2c9"; ctx.beginPath(); ctx.arc(PLAZA.x, PLAZA.y, 26, 0, TAU); ctx.fill();
  ctx.fillStyle = "#e8e2d2"; ctx.beginPath(); ctx.arc(PLAZA.x, PLAZA.y, 9, 0, TAU); ctx.fill();

  // Carreteras y calles
  for (const r of ROADS) {
    const mid = r.pts[Math.floor(r.pts.length / 2)];
    if (!vis(mid[0], mid[1], 1600)) continue;
    if (r.tipo === "camino") { drawPolyline(r.pts, r.w, "#c2a878"); continue; }
    drawPolyline(r.pts, r.w + 12, "#b7a888");                    // aceras / arcenes
    drawPolyline(r.pts, r.w, r.tipo === "carretera" ? "#4c4c52" : "#5d5d63");
    ctx.setLineDash([22, 20]);
    drawPolyline(r.pts, 3, r.tipo === "carretera" ? "#f5e9c8" : "rgba(255,255,255,.55)");
    ctx.setLineDash([]);
  }
  // Puentes
  for (const b of BRIDGES) {
    ctx.fillStyle = "#6a6a70"; ctx.fillRect(b.x, b.y, b.w, b.h);
    ctx.fillStyle = "#8f8f96";
    if (b.h > b.w) { ctx.fillRect(b.x, b.y, 6, b.h); ctx.fillRect(b.x + b.w - 6, b.y, 6, b.h); }
    else { ctx.fillRect(b.x, b.y, b.w, 6); ctx.fillRect(b.x, b.y + b.h - 6, b.w, 6); }
  }

  // Plaza de toros
  if (vis(PLAZA_TOROS.x, PLAZA_TOROS.y, 220)) {
    ctx.fillStyle = "#d9b98a"; ctx.beginPath(); ctx.arc(PLAZA_TOROS.x, PLAZA_TOROS.y, PLAZA_TOROS.r, 0, TAU); ctx.fill();
    ctx.fillStyle = "#b0623f"; ctx.beginPath(); ctx.arc(PLAZA_TOROS.x, PLAZA_TOROS.y, PLAZA_TOROS.r, 0, TAU);
    ctx.arc(PLAZA_TOROS.x, PLAZA_TOROS.y, PLAZA_TOROS.r - 26, 0, TAU, true); ctx.fill();
    ctx.strokeStyle = "rgba(255,255,255,.75)"; ctx.lineWidth = 3;
    ctx.beginPath(); ctx.arc(PLAZA_TOROS.x, PLAZA_TOROS.y, 34, 0, TAU); ctx.stroke();
  }

  // Edificios (sombra + tejado + cumbrera)
  for (const b of buildings) {
    if (!vis(b.x + b.w / 2, b.y + b.h / 2, 220)) continue;
    ctx.fillStyle = "rgba(0,0,0,.28)";
    ctx.fillRect(b.x + 9, b.y + 12, b.w, b.h);
    ctx.fillStyle = b.color; ctx.fillRect(b.x, b.y, b.w, b.h);
    ctx.fillStyle = b.techo; ctx.fillRect(b.x + 4, b.y + 4, b.w - 8, b.h - 8);
    ctx.strokeStyle = "rgba(0,0,0,.22)"; ctx.lineWidth = 2;
    ctx.beginPath();
    if (b.w >= b.h) { ctx.moveTo(b.x + 8, b.y + b.h / 2); ctx.lineTo(b.x + b.w - 8, b.y + b.h / 2); }
    else { ctx.moveTo(b.x + b.w / 2, b.y + 8); ctx.lineTo(b.x + b.w / 2, b.y + b.h - 8); }
    ctx.stroke();
    if (b.nombre && G.cam.zoom > 0.62 && dist(player.x, player.y, b.x + b.w / 2, b.y + b.h / 2) < 620) {
      ctx.font = "700 15px 'Segoe UI', sans-serif"; ctx.textAlign = "center";
      ctx.fillStyle = "rgba(0,0,0,.55)";
      const tw = ctx.measureText(b.nombre).width;
      ctx.fillRect(b.x + b.w / 2 - tw / 2 - 6, b.y - 26, tw + 12, 20);
      ctx.fillStyle = "#ffe9c4"; ctx.fillText(b.nombre, b.x + b.w / 2, b.y - 11);
    }
  }

  // Árboles
  for (const t of trees) {
    if (!vis(t.x, t.y, 60)) continue;
    ctx.fillStyle = "rgba(0,0,0,.22)";
    ctx.beginPath(); ctx.ellipse(t.x + 6, t.y + 8, t.r, t.r * 0.8, 0, 0, TAU); ctx.fill();
    const base = t.tipo === "pino" ? "#2f6136" : t.tipo === "olivo" ? "#6d8a4f" : "#3e7d3a";
    ctx.fillStyle = base;
    ctx.beginPath(); ctx.arc(t.x, t.y, t.r, 0, TAU); ctx.fill();
    ctx.fillStyle = "rgba(255,255,255,.14)";
    ctx.beginPath(); ctx.arc(t.x - t.r * 0.32, t.y - t.r * 0.32, t.r * 0.58, 0, TAU); ctx.fill();
    if (t.tipo === "melocotonero" && t.fruta) {
      ctx.fillStyle = "#ffb26b";
      for (let i = 0; i < 6; i++) {
        const a = i * 1.13 + t.x * 0.01;
        ctx.beginPath(); ctx.arc(t.x + Math.cos(a) * t.r * 0.62, t.y + Math.sin(a) * t.r * 0.62, 3.4, 0, TAU); ctx.fill();
      }
    }
  }
}

function drawCar(c) {
  ctx.save(); ctx.translate(c.x, c.y); ctx.rotate(c.angle);
  ctx.fillStyle = "rgba(0,0,0,.32)";
  ctx.beginPath(); ctx.ellipse(4, 6, 27, 14, 0, 0, TAU); ctx.fill();
  // ruedas
  ctx.fillStyle = "#181818";
  for (const [wx, wy] of [[15, -12], [15, 8], [-17, -12], [-17, 8]]) ctx.fillRect(wx, wy, 10, 5);
  // carrocería
  ctx.fillStyle = c.color;
  ctx.beginPath();
  if (ctx.roundRect) ctx.roundRect(-25, -12, 50, 24, 7); else ctx.rect(-25, -12, 50, 24);
  ctx.fill();
  ctx.fillStyle = "rgba(255,255,255,.16)"; ctx.fillRect(-25, -12, 50, 6);
  // habitáculo y cristales
  ctx.fillStyle = "#22303c";
  ctx.beginPath();
  if (ctx.roundRect) ctx.roundRect(-11, -10, 24, 20, 5); else ctx.rect(-11, -10, 24, 20);
  ctx.fill();
  ctx.fillStyle = "rgba(170,220,255,.55)"; ctx.fillRect(8, -9, 4, 18);
  if (c.police) {
    ctx.fillStyle = "#fff"; ctx.fillRect(-25, -4, 50, 8);
    const flash = Math.sin(c.siren * 14) > 0;
    ctx.fillStyle = flash ? "#2e7bff" : "#ff3b30";
    ctx.beginPath(); ctx.arc(-2, -5, 4.5, 0, TAU); ctx.fill();
    ctx.fillStyle = flash ? "#ff3b30" : "#2e7bff";
    ctx.beginPath(); ctx.arc(-2, 5, 4.5, 0, TAU); ctx.fill();
  }
  // faros
  ctx.fillStyle = "#ffeeb0";
  ctx.beginPath(); ctx.arc(24, -8, 3, 0, TAU); ctx.arc(24, 8, 3, 0, TAU); ctx.fill();
  ctx.fillStyle = "#ff5040";
  ctx.beginPath(); ctx.arc(-24, -8, 2.6, 0, TAU); ctx.arc(-24, 8, 2.6, 0, TAU); ctx.fill();
  // daños
  if (c.health < 70) {
    ctx.fillStyle = "rgba(30,30,30,.45)";
    ctx.beginPath(); ctx.arc(16, 4, 7, 0, TAU); ctx.fill();
  }
  ctx.restore();
  // humo si está tocado
  if (c.smoke && c.health < 60 && rnd() < 0.5) {
    particles.push({ x: c.x + Math.cos(c.angle) * 22, y: c.y + Math.sin(c.angle) * 22,
      vx: rr(-8, 8), vy: rr(-34, -18), life: rr(0.7, 1.4), r: rr(5, 11), color: "rgba(70,70,70," });
  }
}

function drawPerson(x, y, angle, phase, moving, color, down) {
  ctx.save(); ctx.translate(x, y);
  ctx.fillStyle = "rgba(0,0,0,.3)";
  ctx.beginPath(); ctx.ellipse(3, 6, 11, 6, 0, 0, TAU); ctx.fill();
  if (down) { // tumbado, recuperándose
    ctx.rotate(angle);
    ctx.fillStyle = color; ctx.fillRect(-13, -5, 26, 10);
    ctx.fillStyle = "#e8b98d"; ctx.beginPath(); ctx.arc(16, 0, 6, 0, TAU); ctx.fill();
    ctx.restore(); return;
  }
  ctx.rotate(angle);
  const swing = moving ? Math.sin(phase) * 7 : 0;
  // piernas
  ctx.strokeStyle = "#2e3440"; ctx.lineWidth = 5; ctx.lineCap = "round";
  ctx.beginPath(); ctx.moveTo(0, -3); ctx.lineTo(swing, -6); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(0, 3); ctx.lineTo(-swing, 6); ctx.stroke();
  // brazos
  ctx.strokeStyle = color; ctx.lineWidth = 4.5;
  ctx.beginPath(); ctx.moveTo(1, -6); ctx.lineTo(-swing * 0.8, -10); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(1, 6); ctx.lineTo(swing * 0.8, 10); ctx.stroke();
  // torso y cabeza
  ctx.fillStyle = color;
  ctx.beginPath(); ctx.ellipse(0, 0, 9, 8, 0, 0, TAU); ctx.fill();
  ctx.fillStyle = "#e8b98d";
  ctx.beginPath(); ctx.arc(2, 0, 6, 0, TAU); ctx.fill();
  ctx.fillStyle = "#3a2a1c"; // pelo / gorra
  ctx.beginPath(); ctx.arc(0, 0, 6, Math.PI * 0.6, Math.PI * 1.7); ctx.fill();
  ctx.restore();
}

const particles = [];
function drawParticles(dt) {
  for (let i = particles.length - 1; i >= 0; i--) {
    const p = particles[i];
    p.life -= dt; if (p.life <= 0) { particles.splice(i, 1); continue; }
    p.x += p.vx * dt; p.y += p.vy * dt; p.r += dt * 9;
    ctx.fillStyle = p.color + clamp(p.life * 0.4, 0, 0.4) + ")";
    ctx.beginPath(); ctx.arc(p.x, p.y, p.r, 0, TAU); ctx.fill();
  }
}

// Marcadores de misión y servicios
function drawMarkers() {
  const t = performance.now() / 1000;
  function marker(x, y, color, label) {
    const bob = Math.sin(t * 3.2) * 6;
    ctx.fillStyle = "rgba(0,0,0,.35)";
    ctx.beginPath(); ctx.ellipse(x, y + 4, 17, 7, 0, 0, TAU); ctx.fill();
    ctx.fillStyle = color;
    ctx.beginPath();
    ctx.moveTo(x, y - 18 + bob); ctx.lineTo(x - 13, y - 44 + bob); ctx.lineTo(x + 13, y - 44 + bob);
    ctx.closePath(); ctx.fill();
    ctx.beginPath(); ctx.arc(x, y - 50 + bob, 15, 0, TAU); ctx.fill();
    ctx.fillStyle = "#fff"; ctx.font = "800 16px 'Segoe UI', sans-serif"; ctx.textAlign = "center";
    ctx.fillText(label, x, y - 44 + bob);
  }
  if (!G.mission) marker(1655, 1700, "#ff8f1f", "🍑");
  else if (G.mission.phase === "recoger") marker(1655, 1700, "#ffd23e", "!");
  else marker(G.mission.dest.x, G.mission.dest.y, "#3ddc5a", "✓");
  marker(2580, 1250, "#5aa2ff", "🔧");
  marker(1694, 1310, "#ff6b9d", "🛒");
}

// Rótulos de zonas
function drawLabels() {
  ctx.textAlign = "center";
  for (const l of LABELS) {
    const d = dist(player.x, player.y, l.x, l.y);
    if (!l.grande && d > 1050) continue;
    ctx.font = l.grande ? "900 54px 'Segoe UI', sans-serif" : "700 19px 'Segoe UI', sans-serif";
    ctx.lineWidth = l.grande ? 8 : 4; ctx.strokeStyle = "rgba(40,26,10,.65)";
    ctx.strokeText(l.t, l.x, l.y);
    ctx.fillStyle = l.grande ? "rgba(255,240,210,.92)" : "rgba(255,248,230,.95)";
    ctx.fillText(l.t, l.x, l.y);
  }
}

// Noche: oscuridad, farolas y faros
function darkness() {
  const h = G.time / 60;
  if (h > 7.5 && h < 19.5) return 0;
  if (h >= 19.5 && h < 21.5) return (h - 19.5) / 2 * 0.52;
  if (h > 5.5 && h <= 7.5) return (7.5 - h) / 2 * 0.52;
  return 0.52;
}
function drawNight(v) {
  const d = darkness(); if (d <= 0.01) return;
  ctx.fillStyle = `rgba(8,12,38,${d})`;
  ctx.fillRect(v.x, v.y, v.w, v.h);
  ctx.globalCompositeOperation = "lighter";
  for (const [x, y] of lamps) {
    if (x < v.x - 90 || x > v.x + v.w + 90 || y < v.y - 90 || y > v.y + v.h + 90) continue;
    const g = ctx.createRadialGradient(x, y, 2, x, y, 78);
    g.addColorStop(0, `rgba(255,196,96,${0.34 * d * 2})`); g.addColorStop(1, "rgba(255,196,96,0)");
    ctx.fillStyle = g; ctx.beginPath(); ctx.arc(x, y, 78, 0, TAU); ctx.fill();
  }
  // Cono de faros del coche del jugador
  if (player.car) {
    const c = player.car;
    const g = ctx.createRadialGradient(c.x, c.y, 10, c.x, c.y, 240);
    g.addColorStop(0, `rgba(255,240,180,${0.30 * d * 2})`); g.addColorStop(1, "rgba(255,240,180,0)");
    ctx.fillStyle = g;
    ctx.beginPath(); ctx.moveTo(c.x, c.y);
    ctx.arc(c.x, c.y, 240, c.angle - 0.42, c.angle + 0.42);
    ctx.closePath(); ctx.fill();
  }
  ctx.globalCompositeOperation = "source-over";
}

// ---------- Minimapa y mapa completo ----------
function drawMapInto(c2, cx, cy, scale, w, h, full) {
  c2.save();
  c2.fillStyle = "#6f9450"; c2.fillRect(0, 0, w, h);
  c2.translate(w / 2, h / 2); c2.scale(scale, scale); c2.translate(-cx, -cy);
  for (const z of ZONES) { c2.fillStyle = z.color; c2.fillRect(z.x, z.y, z.w, z.h); }
  c2.fillStyle = "#3d7ea6";
  c2.beginPath(); c2.moveTo(EMBALSE[0][0], EMBALSE[0][1]);
  for (const p of EMBALSE) c2.lineTo(p[0], p[1]);
  c2.closePath(); c2.fill();
  const line = (pts, width, color) => {
    c2.strokeStyle = color; c2.lineWidth = width; c2.lineJoin = "round"; c2.lineCap = "round";
    c2.beginPath(); c2.moveTo(pts[0][0], pts[0][1]);
    for (let i = 1; i < pts.length; i++) c2.lineTo(pts[i][0], pts[i][1]);
    c2.stroke();
  };
  line(RIO_GUADALOPE, RIO_ANCHO, "#4588ad");
  line(RIO_GUADALOPILLO, RIO_ANCHO - 12, "#4b90b5");
  for (const r of ROADS) line(r.pts, r.w, r.tipo === "camino" ? "#c2a878" : "#55555c");
  c2.fillStyle = "#c9b28c";
  c2.beginPath(); c2.ellipse(PLAZA.x, PLAZA.y, 148, 112, 0, 0, TAU); c2.fill();
  if (full) {
    c2.fillStyle = "rgba(120,85,55,.8)";
    for (const b of buildings) c2.fillRect(b.x, b.y, b.w, b.h);
    c2.textAlign = "center";
    for (const l of LABELS) {
      c2.font = l.grande ? "900 64px 'Segoe UI', sans-serif" : "700 30px 'Segoe UI', sans-serif";
      c2.lineWidth = 6; c2.strokeStyle = "rgba(40,26,10,.7)";
      c2.strokeText(l.t, l.x, l.y);
      c2.fillStyle = "#fff6e0"; c2.fillText(l.t, l.x, l.y);
    }
    for (const p of POIS) {
      c2.fillStyle = "#ff8f1f";
      c2.beginPath(); c2.arc(p.x, p.y, 13, 0, TAU); c2.fill();
      c2.fillStyle = "#fff"; c2.font = "800 17px 'Segoe UI', sans-serif";
      c2.fillText("★", p.x, p.y + 6);
    }
  }
  // Objetivo de misión
  if (G.mission) {
    const t = G.mission.phase === "recoger" ? { x: 1655, y: 1700 } : G.mission.dest;
    c2.fillStyle = "#ffd23e";
    c2.beginPath(); c2.arc(t.x, t.y, full ? 20 : 46, 0, TAU); c2.fill();
    c2.strokeStyle = "#fff"; c2.lineWidth = full ? 5 : 12; c2.stroke();
  }
  // Policía en el minimapa
  for (const c of cars) if (c.police) {
    c2.fillStyle = Math.sin(performance.now() / 160) > 0 ? "#2e7bff" : "#ff3b30";
    c2.beginPath(); c2.arc(c.x, c.y, full ? 15 : 34, 0, TAU); c2.fill();
  }
  c2.restore();
  // Jugador (flecha) y norte
  c2.save(); c2.translate(w / 2, h / 2);
  const px = full ? (player.x - cx) * scale : 0;
  const py = full ? (player.y - cy) * scale : 0;
  c2.translate(px, py); c2.rotate(player.angle);
  c2.fillStyle = "#fff"; c2.strokeStyle = "rgba(0,0,0,.6)"; c2.lineWidth = 2;
  c2.beginPath(); c2.moveTo(11, 0); c2.lineTo(-8, -7); c2.lineTo(-4, 0); c2.lineTo(-8, 7);
  c2.closePath(); c2.fill(); c2.stroke();
  c2.restore();
  c2.fillStyle = "#fff"; c2.font = "900 17px 'Segoe UI', sans-serif"; c2.textAlign = "center";
  c2.shadowColor = "rgba(0,0,0,.8)"; c2.shadowBlur = 4;
  c2.fillText("N", w / 2, 20);
  c2.beginPath(); c2.moveTo(w / 2, 24); c2.lineTo(w / 2 - 5, 36); c2.lineTo(w / 2 + 5, 36);
  c2.closePath(); c2.fill();
  c2.shadowBlur = 0;
}
function drawMinimap() {
  const s = minimap.width;
  mmCtx.clearRect(0, 0, s, s);
  mmCtx.save();
  mmCtx.beginPath(); mmCtx.arc(s / 2, s / 2, s / 2, 0, TAU); mmCtx.clip();
  drawMapInto(mmCtx, player.x, player.y, s / 1150, s, s, false);
  mmCtx.restore();
}
function drawBigMap() {
  const bm = $("bigmap"), c2 = bm.getContext("2d");
  const scale = Math.min(bm.width / WORLD.w, bm.height / WORLD.h) * 0.98;
  drawMapInto(c2, WORLD.w / 2, WORLD.h / 2, scale, bm.width, bm.height, true);
}

// ---------- HUD ----------
function zoneName() {
  const { x, y } = player;
  if (dist(x, y, PLAZA.x, PLAZA.y) < 190) return "Plaza de España";
  if (inPolygon(x, y, EMBALSE) || dist(x, y, 2100, 2420) < 430) return "Embalse de Calanda";
  if (x > 2550 && y > 1450) return "Desierto de Calanda";
  if (dist(x, y, MONTE_CALVARIO.x, MONTE_CALVARIO.y) < 260) return "Monte Calvario";
  if (x > 1300 && x < 2600 && y > 820 && y < 1640) return "Casco urbano";
  if (y > 1500 && y < 2050) return "Huerta del Guadalope";
  if (y < 780) return "Olivos · camino de Alcañiz";
  return "Término de Calanda";
}
let lastPoi = null;
function updateHUD() {
  $("money").textContent = G.money + " €";
  const hh = Math.floor(G.time / 60) % 24, mm = Math.floor(G.time % 60);
  $("clock").textContent = String(hh).padStart(2, "0") + ":" + String(mm).padStart(2, "0");
  $("health-fill").style.width = clamp(G.health, 0, 100) + "%";
  $("health-text").textContent = Math.round(G.health);
  let stars = "";
  for (let i = 0; i < 5; i++) stars += i < G.wanted ? "★" : '<span class="off">★</span>';
  $("stars").innerHTML = G.wanted > 0 ? stars : "";
  $("zone-label").textContent = zoneName();
  const speedEl = $("speed");
  if (player.car) {
    speedEl.classList.remove("hidden");
    speedEl.textContent = Math.round(Math.abs(player.car.speed) * 0.32) + " km/h";
  } else speedEl.classList.add("hidden");
  // Misión
  const mb = $("mission-box");
  if (G.mission) {
    mb.classList.remove("hidden");
    $("mission-text").textContent = G.mission.phase === "recoger"
      ? "Recoge las cajas en la cooperativa 🍑"
      : "Entrega los melocotones en " + G.mission.dest.nombre + " 🍑";
    $("mission-timer").textContent = Math.max(0, Math.ceil(G.mission.timer)) + " s";
    $("mission-timer").style.color = G.mission.timer < 15 ? "#ff5040" : "#ffd23e";
  } else mb.classList.add("hidden");
  // Cartel de punto de interés
  let poi = null, pd = 150;
  for (const p of POIS) {
    const d = dist(player.x, player.y, p.x, p.y);
    if (d < pd) { pd = d; poi = p; }
  }
  const card = $("poi-card");
  if (poi) {
    if (poi !== lastPoi) { $("poi-name").textContent = poi.nombre; $("poi-desc").textContent = poi.desc; }
    card.classList.remove("hidden");
  } else card.classList.add("hidden");
  lastPoi = poi;
  // Prompt de interacción
  const prompt = $("prompt");
  const svc = nearService();
  if (player.car) {
    prompt.innerHTML = svc ? `<kbd>E</kbd> ${svc.prompt}` : "<kbd>E</kbd> salir del coche";
    prompt.classList.remove("hidden");
  } else if (svc) {
    prompt.innerHTML = `<kbd>E</kbd> ${svc.prompt}`;
    prompt.classList.remove("hidden");
  } else if (nearestCar(58)) {
    prompt.innerHTML = "<kbd>E</kbd> entrar en el coche";
    prompt.classList.remove("hidden");
  } else prompt.classList.add("hidden");
}

// ---------- Bucle principal ----------
let lastTs = 0;
function frame(ts) {
  requestAnimationFrame(frame);
  if (!G.running || G.paused || G.bigmap) { lastTs = ts; return; }
  const dt = clamp((ts - lastTs) / 1000, 0, 0.05);
  lastTs = ts;
  if (dt <= 0) return;

  // Reloj: 1 minuto de juego ≈ 1 segundo real
  G.time = (G.time + dt) % (24 * 60);
  updatePlayer(dt);
  updateTraffic(dt);
  updatePeds(dt);
  updatePolice(dt);
  updateMission(dt);
  updatePeaches(dt);
  if (G.health <= 0) { G.health = 60; if (player.car) player.car = null; respawn("Te has quedado sin fuerzas. Despiertas en la Plaza de España."); }

  // Tambor en la plaza: si estás cerca, suena la Rompida
  AudioSys.drumT -= dt;
  if (dist(player.x, player.y, PLAZA.x, PLAZA.y) < 330 && AudioSys.drumT <= 0) {
    AudioSys.drumT = 0.46;
    AudioSys.drum();
    if (rnd() < 0.4) setTimeout(() => AudioSys.drum(), 150);
  }

  // Cámara suave (adelanta un poco en coche)
  const look = player.car ? 0.55 : 0.18;
  const tx = player.x + (player.car ? player.car.vx : player.vx) * look;
  const ty = player.y + (player.car ? player.car.vy : player.vy) * look;
  G.cam.x = lerp(G.cam.x, tx, 1 - Math.pow(0.001, dt));
  G.cam.y = lerp(G.cam.y, ty, 1 - Math.pow(0.001, dt));
  const targetZoom = (player.car ? 0.82 : 1.05) * clamp(Math.min(VW, VH) / 760, 0.72, 1.15);
  if (!keys["zoomlock"]) G.cam.zoom = lerp(G.cam.zoom, targetZoom, 1 - Math.pow(0.01, dt));
  G.shake = Math.max(0, G.shake - dt * 34);

  // Dibujo
  ctx.setTransform(DPR, 0, 0, DPR, 0, 0);
  ctx.fillStyle = "#5d7a43"; ctx.fillRect(0, 0, VW, VH);
  ctx.translate(VW / 2, VH / 2);
  ctx.scale(G.cam.zoom, G.cam.zoom);
  ctx.translate(-G.cam.x + (rnd() - 0.5) * G.shake, -G.cam.y + (rnd() - 0.5) * G.shake);
  const v = viewRect();
  drawWorld();
  drawMarkers();
  for (const p of peds) {
    if (p.x < v.x - 60 || p.x > v.x + v.w + 60 || p.y < v.y - 60 || p.y > v.y + v.h + 60) continue;
    drawPerson(p.x, p.y, p.angle, p.phase, p.down <= 0, p.color, p.down > 0);
  }
  for (const c of cars) {
    if (c.x < v.x - 90 || c.x > v.x + v.w + 90 || c.y < v.y - 90 || c.y > v.y + v.h + 90) continue;
    drawCar(c);
  }
  if (!player.car) drawPerson(player.x, player.y, player.angle, player.walkPhase, player.moving, player.color, false);
  drawParticles(dt);
  drawLabels();
  drawNight(v);

  drawMinimap();
  updateHUD();
}

// ---------- UI ----------
function toggleMute() {
  G.muted = !G.muted;
  $("btn-mute").textContent = G.muted ? "🔇" : "🔊";
  if (G.muted) AudioSys.setEngine(false, 0);
}
function togglePause(force) {
  if (!G.running) return;
  G.paused = force !== undefined ? force : !G.paused;
  $("pause-screen").classList.toggle("hidden", !G.paused);
  if (G.paused) AudioSys.setEngine(false, 0);
}
function toggleBigMap(force) {
  if (!G.running) return;
  G.bigmap = force !== undefined ? force : !G.bigmap;
  $("bigmap-screen").classList.toggle("hidden", !G.bigmap);
  if (G.bigmap) drawBigMap();
}
function startGame() {
  AudioSys.init();
  if (AudioSys.ac && AudioSys.ac.state === "suspended") AudioSys.ac.resume();
  G.running = true;
  $("start-screen").classList.add("hidden");
  $("hud").classList.remove("hidden");
  if (isTouch) $("touch").classList.remove("hidden");
  toast("Bienvenido a Calanda. Recoge melocotones o pide un reparto en la cooperativa 🍑", 4600);
}
$("btn-play").addEventListener("click", startGame);
$("btn-mute").addEventListener("click", toggleMute);
$("btn-pause").addEventListener("click", () => togglePause());
$("btn-map").addEventListener("click", () => toggleBigMap());
if ($("btn-resume")) $("btn-resume").addEventListener("click", () => togglePause(false));
if ($("btn-restart")) $("btn-restart").addEventListener("click", () => location.reload());
$("bigmap-screen").addEventListener("click", e => { if (e.target === $("bigmap-screen")) toggleBigMap(false); });

// Pantalla de fondo tras el menú: el pueblo, quieto
G.cam.x = PLAZA.x; G.cam.y = PLAZA.y; G.cam.zoom = 0.62;
(function menuBackdrop() {
  ctx.setTransform(DPR, 0, 0, DPR, 0, 0);
  ctx.fillStyle = "#5d7a43"; ctx.fillRect(0, 0, VW, VH);
  ctx.translate(VW / 2, VH / 2); ctx.scale(G.cam.zoom, G.cam.zoom);
  ctx.translate(-G.cam.x, -G.cam.y);
  drawWorld(); drawLabels();
})();
requestAnimationFrame(frame);
