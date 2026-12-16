<p align="center"><img src="logo.svg" alt="Buñuel City: La ciudad sin ley" width="420"></p>

# Buñuel City Classic 🥁🍑

Versión **2D cenital** de **Buñuel City: La ciudad sin ley**, puesta al día
para ser consistente con la versión 3D: mismo mundo libre, personajes,
misiones, permisos y bromas, cada una en su dimensión. Sandbox original en
una recreación estilizada de **Calanda, Alcañiz y Andorra (Teruel)**. Sin
dependencias ni build: HTML, CSS, Canvas 2D y WebAudio.

> No es cartografía GIS: respeta orientación y lugares reales dentro de un
> mundo manejable. No usa nombres, logos, personajes ni assets de ninguna
> saga comercial. La casa del jugador es anónima, en la calle Virgen del
> Campo.

## Cómo jugar

```bash
python3 -m http.server 8000
# abre http://localhost:8000
```

La pantalla inicial es mínima, con el logo y el botón de jugar. Toda la
información vive en el menú de pausa, por secciones: Continuar, Cómo jugar,
Mundo, Misiones y coleccionables, Diario, Sonido y radio, Calidad/ajustes,
Reiniciar historia y enlace a la versión 3D:
https://berniboom22.github.io/bunuel-city/

### Controles

| Tecla / botón | Acción |
|---|---|
| `W A S D` / flechas / joystick | Moverse · conducir · remar |
| `E` / botón ✋ | Acción contextual única: hablar, recoger, entrar, robar, calibrar, comprar… |
| `F` / 👊 | Puñetazo (en barca: pescar) |
| `Shift` | Correr |
| `Espacio` | Freno de mano / derrape |
| `H` | Claxon |
| `G` | Sirena si conduces una patrulla |
| `Q` | Radio en vehículo |
| `J` / 📜 | Mostrar u ocultar el objetivo de misión |
| `Tab` / 🗺 | Mapa, teletransporte por etiquetas y pin |
| `P` / `Esc` | Pausa |
| `M` | Silencio |

En móvil: joystick flotante y botones grandes de Acción, puñetazo, correr,
freno y claxon. Mando compatible básico.

## El mundo

- **Calanda**: Plaza de España, iglesia de la Esperanza sin torre, Calle
  Mayor y Centro Buñuel, Templo del Pilar, Museo Pellicer, Plaza de la Hoya,
  Arco de San Roque, Nevera, Casa de Cultura, plaza de toros, Monte
  Calvario, huerta del Guadalope, almazara, Los Arcos, Puente Nuevo, embalse
  y Desierto con su convento.
- **Alcañiz 🥙**: pueblo pequeño al noreste, colegiata, castillo calatravo y
  **3 kebabs** visitables por dentro —Kebab Alcañiz, Döner Palace y Kebab El
  Castillo— con el rollo de carne girando y kebab comprable.
- **Andorra (Teruel) ⛏️**: plaza, iglesia de la Natividad, Museo Minero
  MWINAS visitable, Bar El Minero, ermita de San Macario y la **central
  térmica como complejo**: chimenea, nave de turbinas, torres, parque de
  carbón y cintas.
- **La Calandina 🏭🍑**: mega complejo con naves, muelles, báscula,
  carretillas, laboratorio, línea de calibrado, TORBA y VULCAPALOTS.
- **Interiores 2D** con tejado que se oculta al entrar: iglesia, cine del
  Centro Buñuel, bar, casa del jugador en calle Virgen del Campo con garaje,
  kebabs, laboratorio, museo y almazara.
- **Teletransporte solo por etiquetas** del mapa, con spawnpoints cuidados;
  el pin 📌 solo guía con flecha y distancia. Minimapa giratorio estilo
  sandbox urbano, con la N orbitando.

## Personajes y escenas

- **Mohamed** al empezar: «Amego, ¿tienes un segarro?». Sí: «Le has dado un
  cigarro. Estás a salvo.». No: puñetazo, **HAS MUERTO** y a empezar.
- **Don Manolito**, encargado supremo de La Calandina, frente a su
  spawnpoint, con gafas y dientes de ratón. Diálogo principal con permisos
  por actividad (laboratorio, TORBA, VULCAPALOTS, calibrado, turno y carga);
  sin permiso salta el banner «Primero debes pedir permiso a Don Manolito».
- **La TORBA** enorme y la **VULCAPALOTS** antes de la calibración.
- **El Cristalero** en su laboratorio de cristales minerales, con actividad
  en 3 pasos y vitrina.
- **Don Síndrome** paseando y preguntando tonterías.
- **Don Patricio y Don Gitano** carretilleros; Don Gitano siempre dice que
  mañana es Halloween, su día favorito del año 🎃.
- **Don Juanito**, encargado del melocotón vestido de superhéroe.

## Gameplay

- Mundo libre primero; **10 misiones históricas tranquilas** como
  secundarias: Buñuel, Pellicer, Rompida, melocotón, aceite, Los Arcos,
  calatravos, memoria de 1938, Desierto-embalse y turno de La Calandina.
  Objetivo oculto por defecto con 📜/`J`.
- **Libertad delictiva** de comedia, sin gore: puñetazos, robar coches
  ocupados y patrulla con sirena, carterismo por la espalda, atraco a la
  tienda, vandalismo, estrellas con testigos y botín confiscado al detenerte.
- **33 ojos de Buñuel** coleccionables al pasar por encima, con contador y
  progreso por zonas en pausa.
- Actividades tranquilas: pesca, nadar y barca en el embalse, tambor, fotos
  en miradores, petanca, carrera por aros, cristales, turnos y repartos.
- Música de guitarra suave, radio en coche, campanas/tambor y botón de
  silencio. Guardado en `localStorage` y continuar donde lo dejaste.
- **Calidad gráfica elegible** Baja/Media/Alta/Ultra: resolución, sombras,
  partículas, detalle y agua; medidor FPS opcional y ajustes de
  accesibilidad.

## Publicar en GitHub Pages

Sube `index.html`, `style.css`, `game.js`, `classic-plus.js`, `logo.svg` y
este README a `main`, y activa Pages desde la rama o con el workflow
incluido si existe. Sin paso de compilación.

## Estructura

```
index.html       Pantallas, HUD, pausa por secciones y mapa
style.css        Estilos
game.js          Motor 2D base: mundo, conducción, tráfico, dibujo y audio
classic-plus.js  Contenido consistente con el 3D y sistemas nuevos
logo.svg         Logo original compartido con la versión 3D
```

## Licencia

Código libre para aprender y trastear. Calanda, Alcañiz y Andorra pertenecen
a su gente; este juego es un homenaje.
