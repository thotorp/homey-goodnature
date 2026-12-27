/* Build-time only: build the app + device PNGs from the A24 product shot.
 * npm install sharp --no-save && node tools/compose-product.js  (sharp removed after). */
const sharp = require('sharp');
const path = require('path');
const root = path.join(__dirname, '..');
const A24 = path.join(root, 'art', 'a24.png');

// Product centred on a white canvas at the given aspect (store images).
async function onWhite(out, w, h) {
  const side = Math.round(Math.min(w, h) * 0.94);
  const prod = await sharp(A24).resize(side, side, { fit: 'inside' }).toBuffer();
  await sharp({ create: { width: w, height: h, channels: 4, background: { r: 255, g: 255, b: 255, alpha: 1 } } })
    .composite([{ input: prod, gravity: 'center' }])
    .png()
    .toFile(path.join(root, out));
  console.log('wrote', out, `${w}x${h}`);
}

// Square device image (product fit on white).
async function square(out, s) {
  await sharp(A24)
    .resize(s, s, { fit: 'contain', background: { r: 255, g: 255, b: 255, alpha: 1 } })
    .png()
    .toFile(path.join(root, out));
  console.log('wrote', out, `${s}x${s}`);
}

(async () => {
  await onWhite('assets/images/small.png', 250, 175);
  await onWhite('assets/images/large.png', 500, 350);
  await onWhite('assets/images/xlarge.png', 1000, 700);
  await square('drivers/trap/assets/images/small.png', 75);
  await square('drivers/trap/assets/images/large.png', 500);
  await square('drivers/trap/assets/images/xlarge.png', 1000);
  console.log('done');
})().catch((e) => { console.error(e); process.exit(1); });
