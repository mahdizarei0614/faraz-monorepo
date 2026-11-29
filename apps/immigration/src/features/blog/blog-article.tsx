'use client';
import { useLocale } from '../i18n/locale-provider';
import {
  blogImagePath,
  type BlogBlock,
  type BlogImage,
} from '@faraz/contracts';
import Image from 'next/image';

function ArticleImage({
  image,
  caption,
}: {
  image: BlogImage;
  caption?: string;
}) {
  const { t } = useLocale();
  return (
    <figure className="blog-figure">
      <Image
        src={blogImagePath(image.id)}
        alt={t(image.alt)}
        width={1000}
        height={625}
        unoptimized
      />
      {caption && <figcaption>{t(caption)}</figcaption>}
    </figure>
  );
}

export function BlogArticleBlock({ block }: { block: BlogBlock }) {
  const { t } = useLocale();
  switch (block.type) {
    case 'heading': {
      const Heading = block.level === 2 ? 'h2' : 'h3';
      return block.text && <Heading>{t(block.text)}</Heading>;
    }
    case 'text':
      return block.text && <p className="blog-prose">{t(block.text)}</p>;
    case 'image':
      return (
        block.image && (
          <ArticleImage image={block.image} caption={block.caption} />
        )
      );
    case 'split':
      return (
        <div className="blog-split" data-side={block.side}>
          {block.image && <ArticleImage image={block.image} />}
          <p className="blog-prose">{t(block.text)}</p>
        </div>
      );
    case 'list': {
      const List = block.style === 'numbered' ? 'ol' : 'ul';
      return (
        <List>
          {block.text
            .split('\n')
            .map(
              (line, index) =>
                line.trim() && <li key={index}>{t(line.trim())}</li>,
            )}
        </List>
      );
    }
    case 'quote':
      return (
        block.text && (
          <blockquote>
            <p className="blog-prose">{t(block.text)}</p>
            {block.credit && <cite>{t(block.credit)}</cite>}
          </blockquote>
        )
      );
    case 'divider':
      return <hr />;
  }
}
