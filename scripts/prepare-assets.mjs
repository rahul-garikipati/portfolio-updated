// Derives web images from the original files in ./assets. The originals are never modified.
import { mkdir, readdir, readFile } from 'node:fs/promises';
import sharp from 'sharp';

const photo = (await readdir('assets')).find((f) => /\.(jpe?g|png)$/i.test(f));
if (!photo) throw new Error('No photograph found in ./assets');

// 4:5 head-and-torso crop. Crop and resize only: the face and appearance are untouched.
const crop = { left: 140, top: 110, width: 600, height: 750 };
const base = () => sharp(`assets/${photo}`).rotate().extract(crop);

await mkdir('public/images', { recursive: true });
await base().webp({ quality: 86 }).toFile('public/images/rahul-600.webp');
await base().resize(400).webp({ quality: 84 }).toFile('public/images/rahul-400.webp');
await base().jpeg({ quality: 86, mozjpeg: true }).toFile('public/images/rahul-600.jpg');

const portrait = await base().resize(440, 550).png().toBuffer();
const card = Buffer.from(`<svg xmlns="http://www.w3.org/2000/svg" width="1200" height="630">
  <defs><linearGradient id="g" x1="0" x2="1"><stop stop-color="#5b8cff"/><stop offset="1" stop-color="#22d3ee"/></linearGradient></defs>
  <rect width="1200" height="630" fill="#060b1c"/>
  <g font-family="Helvetica, Arial, sans-serif">
    <text x="70" y="190" font-size="30" fill="#22d3ee">AI/ML &amp; Generative AI Developer</text>
    <text x="70" y="290" font-size="68" font-weight="700" fill="#ffffff">Rahul Garikipati</text>
    <rect x="70" y="325" width="130" height="6" rx="3" fill="url(#g)"/>
    <text x="70" y="400" font-size="30" fill="#aebbdc">Building Intelligent Systems.</text>
    <text x="70" y="444" font-size="30" fill="#aebbdc">Transforming Data into Intelligence.</text>
  </g>
</svg>`);
await sharp(card).composite([{ input: portrait, left: 710, top: 40 }]).jpeg({ quality: 88 }).toFile('public/og-image.jpg');

const icon = await readFile('public/favicon.svg');
await sharp(icon, { density: 600 }).resize(180, 180).png().toFile('public/apple-touch-icon.png');
console.log('Images written to public/');
