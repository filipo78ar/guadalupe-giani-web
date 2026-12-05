# Web de Guadalupe Giani

Sitio de la ilustradora Guadalupe Giani: portada, galería, publicaciones (con una página por libro), sobre mí y contacto.

Es una web estática: `index.html` + la carpeta `img/`. No necesita compilación; Vercel la publica tal cual en cada cambio de la rama `main`.

- Las publicaciones se abren en `#libro-<nombre>` (por ejemplo `#libro-ojala`).
- Las imágenes son copias reducidas (800 px); reemplazarlas por los originales en alta antes del lanzamiento final.

## Galería

Las imágenes de la galería salen de carpetas, una por botón, fuera del repo:

```
D:\Proyectos\GG-web\ggweb-originales\galeria\coleccion\   ← "Colección" (se ve al entrar)
                                         \personajes\
                                         \escenas\        ← "Escenas y cuentos"
                                         \naturaleza\     ← "Flora y fauna"
                                         \otros\
D:\Proyectos\GG-web\ggweb-originales\portada\             ← las dos de arriba de todo
```

- El número al principio del nombre da el orden: `01-...`, `02-...`.
- El resto del nombre es la descripción de la imagen (para buscadores y lectores de pantalla): `07-ballenas-nadando.jpg` → "Ballenas nadando".
- Una carpeta nueva aparece sola como un botón más.

Después de cambiar las carpetas, desde `herramientas/`: `npm install` (solo la primera vez) y `npm run galeria`. Eso crea las versiones livianas en `img/galeria/` y `img/portada/` y actualiza `galeria-datos.js`.

Marcas opcionales al final del nombre (antes de la extensión):
- `--ancha`: la imagen va sola, de lado a lado, recortada a una franja apaisada. Ej: `07-ballenas--ancha.jpg`
- `--fila`: la imagen empieza una fila nueva. Ej: `12-tigre--fila.jpg`

La fila anterior a una de estas marcas puede quedar incompleta (con un hueco a la derecha); se arregla moviendo alguna imagen de lugar.
