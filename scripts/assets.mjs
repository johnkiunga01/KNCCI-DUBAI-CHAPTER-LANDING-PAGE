import sharp from 'sharp';
const root = '../kncci-design/handoff/assets/';
for (const [source, name, widths] of [
  ['integrated-hero-v2.png', 'hero', [960, 1536]],
  ['kenyan-produce-packing.png', 'packing', [480, 800]],
  ['shipment-coordination.png', 'coordination', [480, 900]],
]) {
  for (const width of widths)
    await sharp(root + source)
      .resize({ width, withoutEnlargement: true })
      .webp({ quality: 86 })
      .toFile(`public/assets/${name}-${width}.webp`);
}
