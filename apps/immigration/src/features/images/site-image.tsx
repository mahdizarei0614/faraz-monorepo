'use client';

import Image, { type ImageProps, type StaticImageData } from 'next/image';
import emblem48 from './generated/faraz-emblem-48.webp';
import emblem96 from './generated/faraz-emblem-96.webp';
import journey384 from './generated/faraz-journey-384.webp';
import journey640 from './generated/faraz-journey-640.webp';
import journey750 from './generated/faraz-journey-750.webp';
import journey828 from './generated/faraz-journey-828.webp';
import journey1080 from './generated/faraz-journey-1080.webp';
import journey1200 from './generated/faraz-journey-1200.webp';
import journey1920 from './generated/faraz-journey-1920.webp';
import mark48 from './generated/faraz-mark-48.webp';
import mark96 from './generated/faraz-mark-96.webp';

const stockLogos = new Map<string, StaticImageData[]>([
  ['/images/faraz-emblem.webp', [emblem48, emblem96]],
  ['/images/faraz-mark.webp', [mark48, mark96]],
]);

const stockPhotos = new Map<string, StaticImageData[]>([
  [
    '/images/faraz-journey.webp',
    [
      journey384,
      journey640,
      journey750,
      journey828,
      journey1080,
      journey1200,
      journey1920,
    ],
  ],
]);

export function SiteImage(props: ImageProps) {
  const { src, fill } = props;
  const variants =
    typeof src === 'string'
      ? (fill ? stockPhotos : stockLogos).get(src)
      : undefined;
  if (!variants) return <Image {...props} />;

  return (
    <Image
      {...props}
      loader={({ width }) =>
        (variants.find((variant) => variant.width >= width) ?? variants.at(-1)!)
          .src
      }
    />
  );
}
