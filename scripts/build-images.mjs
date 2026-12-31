/**
 * Genera cada foto local en varios anchos, en WebP: public/img/<ruta de la foto>/<ancho>.webp
 * Así las fotos son archivos estáticos y no gastan la cuota de optimización de Vercel.
 * Corre solo antes de `dev` y `build`; omite lo que ya está al día.
 */
import fs from "node:fs";
import sharp from "sharp";

const widths = JSON.parse(fs.readFileSync("scripts/image-widths.json", "utf8"));
const OUT = "public/img";
const PHOTO = /\.(jpe?g|png|webp|avif)$/i;

/** Rutas relativas de todas las fotos dentro de una carpeta. */
const photos = (dir) =>
  fs.existsSync(dir)
    ? fs
        .readdirSync(dir, { recursive: true })
        .map((f) => f.replaceAll("\\", "/"))
        .filter((f) => PHOTO.test(f))
    : [];

const jobs = photos("public")
  .filter((f) => !f.startsWith("img/"))
  .map((f) => ({ from: `public/${f}`, to: `${OUT}/${f}` }));

const isFresh = (file, since) => fs.existsSync(file) && fs.statSync(file).mtimeMs >= since;

let made = 0;
async function build({ from, to }) {
  const changed = fs.statSync(from).mtimeMs;
  const pending = widths.filter((w) => !isFresh(`${to}/${w}.webp`, changed));
  if (!pending.length) return;
  fs.mkdirSync(to, { recursive: true });
  const { width, format } = await sharp(from).metadata();
  for (const w of pending) {
    const file = `${to}/${w}.webp`;
    // Un WebP que no hay que reducir ya está comprimido: se copia tal cual.
    if (format === "webp" && width <= w) fs.writeFileSync(file, fs.readFileSync(from));
    else await sharp(from).rotate().resize({ width: w, withoutEnlargement: true }).webp({ quality: 78 }).toFile(file);
    made++;
  }
}

const queue = [...jobs];
await Promise.all(
  Array.from({ length: 4 }, async () => {
    for (let job; (job = queue.shift()); ) await build(job);
  }),
);
console.log(`Fotos: ${jobs.length} revisadas, ${made} tamaños generados`);
