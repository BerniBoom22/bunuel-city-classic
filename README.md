# Buñuel City Classic 🥁🍑

Videojuego web 2D **original** de mundo abierto (sandbox urbano), la versión
clásica de **Buñuel City**, ambientado en una
**recreación estilizada de Calanda, Teruel**. Sin dependencias ni build: HTML,
CSS y JavaScript con Canvas 2D y WebAudio. Se juega en el navegador, en
ordenador y en móvil.

> **Nota cartográfica:** no es cartografía GIS ni pretende exactitud
> topográfica. El mapa respeta la orientación general y los lugares reales
> del pueblo —Plaza de España, Calle Mayor y Centro Buñuel Calanda, Templo
> del Pilar, Plaza de la Hoya, Arco de San Roque, la Nevera, Casa de Cultura,
> plaza de toros, Monte Calvario, ríos Guadalope y Guadalopillo, acueducto
> de Los Arcos, Puente Nuevo, carreteras N-211/N-420, A-226 y A-1407,
> embalse de Calanda y el pinar del Desierto con su convento— dentro de un
> mundo de juego manejable.

Es una obra original inspirada en el género sandbox; no usa nombres, logos,
personajes ni assets de ninguna saga comercial.

## Cómo jugar

Abre `index.html` en el navegador, o sírvelo en local:

```bash
python3 -m http.server 8000
# abre http://localhost:8000
```

### Controles

| Tecla | Acción |
|---|---|
| `W A S D` / flechas | Moverse · conducir |
| `Shift` | Correr |
| `E` (o `F`) | Entrar/salir del coche · interactuar |
| `Espacio` | Freno de mano / derrape |
| `H` | Claxon (los peatones se apartan) |
| `Tab` | Mapa completo |
| `P` / `Esc` | Pausa |
| `M` | Silencio |
| Rueda del ratón | Zoom |

En móvil: joystick virtual a la izquierda y botones de acción, correr, freno
y claxon a la derecha.

### Qué se puede hacer

- **Explorar** el pueblo y su término: casco urbano, huerta de melocotoneros,
  olivos camino de Alcañiz, Monte Calvario, Los Arcos, el embalse y el
  Desierto de Calanda. Al acercarte a un lugar singular aparece su cartel.
- **Conducir** cualquier coche aparcado (o robar uno en marcha, con
  consecuencias), con física arcade, derrapes, daños y humo.
- **Tráfico y peatones** vivos: los coches siguen las carreteras y frenan;
  los vecinos pasean y se apartan si conduces cerca o tocas el claxon.
- **Ganar dinero**: recoge melocotones en la huerta (4 €) o haz **repartos**
  desde la cooperativa contra reloj.
- **Servicios**: taller/gasolinera para reparar el coche y tienda para
  recuperar salud.
- **Nivel de búsqueda**: si atropellas o chocas mucho, la Guardia Civil te
  persigue; si te detienen, multa y de vuelta a la Plaza de España.
- **Ciclo día/noche** con farolas, faros y reloj; y si te acercas a la plaza,
  suena el tambor de la Rompida. 🥁

## Publicar en GitHub Pages

1. Crea un repositorio en GitHub (por ejemplo `bunuel-city-classic`) y sube estos
   archivos a la rama `main`.
2. En **Settings → Pages**, elige *GitHub Actions* como fuente. El workflow
   incluido (`.github/workflows/pages.yml`) publica el sitio en cada push.
   - Alternativa sin workflow: *Deploy from a branch* → `main` / `/ (root)`.
3. El juego quedará en `https://<tu-usuario>.github.io/bunuel-city-classic/`.

No hay paso de compilación: lo que hay en el repo es lo que se sirve.

## Estructura

```
index.html                  Pantallas, HUD y controles táctiles
style.css                   Estilos
game.js                     Todo el juego (mundo, entidades, dibujo, audio)
.github/workflows/pages.yml Publicación en GitHub Pages
```

## Hoja de ruta

- [ ] Más misiones: la Rompida de la Hora, ruta del melocotón, recados entre
      pueblos (Andorra, Mas de las Matas, Alcañiz).
- [ ] Personajes con diálogo (el tamborilero, la cooperativa, el CBC…).
- [ ] Interior visitable del Centro Buñuel con minijuego surrealista.
- [ ] Barcas en el embalse y pesca.
- [ ] Guardado de partida en `localStorage` (dinero, repartos, posición).
- [ ] Más vehículos: tractor, moto, el coche de la Guardia Civil jugable.
- [ ] Semana Santa: procesión y rompida multitudinaria en la plaza.

## Licencia

Código libre para aprender y trastear. Calanda y sus lugares pertenecen a su
gente; este juego es un homenaje.
