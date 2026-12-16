import { mkdir, rename, rm } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import sharp from 'sharp';

const source = new URL('../public/images/', import.meta.url);
const output = new URL('../src/features/images/generated/', import.meta.url);
const variants = {
  'faraz-mark': [48, 96],
  'faraz-emblem': [48, 96],
  'faraz-journey': [384, 640, 750, 828, 1080, 1200, 1920],
};

await mkdir(output, { recursive: true });
for (const [image, widths] of Object.entries(variants)) {
  const input = fileURLToPath(new URL(`${image}.webp`, source));
  for (const width of widths) {
    const destination = fileURLToPath(
      new URL(`${image}-${width}.webp`, output),
    );
    const temporary = `${destination}.${process.pid}.tmp`;
    try {
      await sharp(input)
        .rotate()
        .resize({ width, withoutEnlargement: true })
        .webp({ quality: 75 })
        .toFile(temporary);
      await rename(temporary, destination);
    } finally {
      await rm(temporary, { force: true });
    }
  }
}
