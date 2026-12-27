/* Build-time only: rasterize the SVG art into the PNGs Homey requires.
 * Run with: npm install sharp --no-save && node tools/render-icons.js
 * sharp is NOT a runtime dependency and is removed afterwards. */
const sharp = require('sharp');
const path = require('path');
const root = path.join(__dirname, '..');

async function render(src, out, w, h) {
  await sharp(path.join(root, src), { density: 384 })
    .resize(w, h, { fit: 'fill' })
    .png()
    .toFile(path.join(root, out));
  console.log('wrote', out, `${w}x${h}`);
}

(async () => {
  // App Store images
  await render('assets/_appimage.svg', 'assets/images/small.png', 250, 175);
  await render('assets/_appimage.svg', 'assets/images/large.png', 500, 350);
  await render('assets/_appimage.svg', 'assets/images/xlarge.png', 1000, 700);
  // Driver/device images
  await render('drivers/trap/assets/_deviceimage.svg', 'drivers/trap/assets/images/small.png', 75, 75);
  await render('drivers/trap/assets/_deviceimage.svg', 'drivers/trap/assets/images/large.png', 500, 500);
  await render('drivers/trap/assets/_deviceimage.svg', 'drivers/trap/assets/images/xlarge.png', 1000, 1000);
  console.log('done');
})().catch((e) => { console.error(e); process.exit(1); });
