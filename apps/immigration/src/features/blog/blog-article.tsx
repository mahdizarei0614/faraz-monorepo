'use client';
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
  return (
    <figure className="blog-figure">
      <Image
        src={blogImagePath(image.id)}
        alt={image.alt}
        width={1000}
        height={625}
        unoptimized
      />
      {caption && <figcaption>{caption}</figcaption>}
    </figure>
  );
}

export function BlogArticleBlock({ block }: { block: BlogBlock }) {
  switch (block.type) {
    case 'table':
      return (
        <div className="knowledge-table overflow-x-auto">
          <table>
            <tbody>
              {block.text.split('\n').map((row, i) => (
                <tr key={i}>
                  {row.split('|').map((cell, j) =>
                    i ? (
                      <td className="border p-2" key={j}>
                        {cell.trim()}
                      </td>
                    ) : (
                      <th className="border p-2" key={j}>
                        {cell.trim()}
                      </th>
                    ),
                  )}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      );
    case 'link':
      return (
        <a
          href={/^https?:\/\//i.test(block.url) ? block.url : undefined}
          rel="noopener noreferrer"
          target="_blank"
        >
          {block.text} ↗
        </a>
      );
    case 'heading': {
      const Heading = block.level === 2 ? 'h2' : 'h3';
      return block.text && <Heading>{block.text}</Heading>;
    }
    case 'text':
      return block.text && <p className="blog-prose">{block.text}</p>;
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
          <p className="blog-prose">{block.text}</p>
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
                line.trim() && <li key={index}>{line.trim()}</li>,
            )}
        </List>
      );
    }
    case 'quote':
      return (
        block.text && (
          <blockquote>
            <p className="blog-prose">{block.text}</p>
            {block.credit && <cite>{block.credit}</cite>}
          </blockquote>
        )
      );
    case 'divider':
      return <hr />;
  }
}
