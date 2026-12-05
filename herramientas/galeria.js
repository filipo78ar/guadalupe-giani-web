// Arma la galería a partir de carpetas de imágenes originales.
//
// Uso (desde la carpeta herramientas):  npm install   (solo la primera vez)
//                                       npm run galeria
//
// Lee:     ../../ggweb-originales/galeria/<categoria>/*.jpg|png|webp
//          ../../ggweb-originales/portada/*.jpg|png|webp   (las dos de arriba de todo)
// Escribe: ../img/galeria/<categoria>/*.webp  y  ../img/portada/*.webp  (livianas)
//          ../galeria-datos.js   (la lista que usa index.html)
//
// Reglas:
// - El orden lo da el número al principio del nombre: 01-..., 02-...
// - El resto del nombre se usa como descripción de la imagen: "07-ballenas-nadando.jpg" → "Ballenas nadando".
// - Una carpeta nueva dentro de galeria/ aparece sola como un botón más.
// - Una misma imagen puede estar en "coleccion" y en otra categoría a la vez.

const fs = require('fs');
const path = require('path');
const sharp = require('sharp');

const ORIGINALES = path.resolve(__dirname, '../../ggweb-originales');
const WEB = path.resolve(__dirname, '..');
const LADO_MAX = 1600;   // px del lado más largo
const CALIDAD = 82;

// Nombre del botón y orden de cada carpeta conocida. Las carpetas que no estén acá van al final.
const ETIQUETAS = {
  coleccion: 'Colección',
  personajes: 'Personajes',
  escenas: 'Escenas y cuentos',
  naturaleza: 'Flora y fauna',
  otros: 'Otros',
};

const esImagen = f => /\.(jpe?g|png|webp|tiff?)$/i.test(f);
const descripcion = f => {
  const t = path.parse(f).name.replace(/^\d+[-_ ]*/, '').replace(/[-_]+/g, ' ').trim();
  return t.charAt(0).toUpperCase() + t.slice(1);
};
const etiqueta = carpeta =>
  ETIQUETAS[carpeta] || carpeta.charAt(0).toUpperCase() + carpeta.slice(1).replace(/[-_]+/g, ' ');

async function convertir(origenDir, destinoDir, urlBase) {
  fs.rmSync(destinoDir, { recursive: true, force: true });
  fs.mkdirSync(destinoDir, { recursive: true });
  const archivos = fs.readdirSync(origenDir).filter(esImagen)
    .sort((a, b) => a.localeCompare(b, 'es', { numeric: true }));
  const lista = [];
  for (const f of archivos) {
    const nombre = path.parse(f).name.toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '')
      .replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '') + '.webp';
    const info = await sharp(path.join(origenDir, f))
      .rotate()
      .resize(LADO_MAX, LADO_MAX, { fit: 'inside', withoutEnlargement: true })
      .webp({ quality: CALIDAD })
      .toFile(path.join(destinoDir, nombre));
    lista.push({ src: `${urlBase}/${nombre}`, alt: descripcion(f), w: info.width, h: info.height });
  }
  return lista;
}

(async () => {
  const dirGaleria = path.join(ORIGINALES, 'galeria');
  const carpetas = fs.readdirSync(dirGaleria, { withFileTypes: true })
    .filter(d => d.isDirectory()).map(d => d.name)
    .sort((a, b) => {
      const orden = Object.keys(ETIQUETAS);
      const ia = orden.indexOf(a), ib = orden.indexOf(b);
      return (ia < 0 ? 99 : ia) - (ib < 0 ? 99 : ib) || a.localeCompare(b, 'es');
    });

  fs.rmSync(path.join(WEB, 'img/galeria'), { recursive: true, force: true });
  const categorias = [];
  for (const c of carpetas) {
    const fotos = await convertir(path.join(dirGaleria, c), path.join(WEB, 'img/galeria', c), `img/galeria/${c}`);
    if (fotos.length) categorias.push({ id: c, nombre: etiqueta(c), fotos });
    console.log(`${etiqueta(c)}: ${fotos.length} imágenes`);
  }
  const portada = await convertir(path.join(ORIGINALES, 'portada'), path.join(WEB, 'img/portada'), 'img/portada');
  console.log(`Portada: ${portada.length} imágenes`);

  const js = '// Generado por herramientas/galeria.js — no editar a mano.\n' +
    'const PORTADA=' + JSON.stringify(portada) + ';\n' +
    'const GALERIA=' + JSON.stringify(categorias) + ';\n';
  fs.writeFileSync(path.join(WEB, 'galeria-datos.js'), js);
  console.log('Listo: galeria-datos.js actualizado.');
})().catch(e => { console.error(e.message); process.exit(1); });
