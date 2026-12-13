import type { Metadata } from 'next';

export const SITE_URL = 'https://rustyspoons-store.uk';
export const SITE_NAME = 'RR1 RustySpoons Remastered';
export const DEFAULT_OG_IMAGE = {
  url: '/opengraph-image',
  width: 1200,
  height: 630,
  alt: 'RR1 RustySpoons Remastered – Rust Console Edition store',
};

type PageMetaInput = {
  title: string;
  description: string;
  path: string;
  image?: { url: string; width?: number; height?: number; alt?: string };
  noIndex?: boolean;
};

// Builds full metadata for a page so shared links (Discord, X, WhatsApp)
// show the page's own title, description and a RustySpoons preview card.
export function pageMetadata({ title, description, path, image, noIndex }: PageMetaInput): Metadata {
  const images = [image ?? DEFAULT_OG_IMAGE];
  const fullTitle = `${title} | RustySpoons Remastered`;

  return {
    title,
    description,
    alternates: { canonical: path },
    openGraph: {
      type: 'website',
      url: path,
      siteName: SITE_NAME,
      locale: 'en_GB',
      title: fullTitle,
      description,
      images,
    },
    twitter: {
      card: 'summary_large_image',
      title: fullTitle,
      description,
      images: images.map((img) => img.url),
    },
    ...(noIndex ? { robots: { index: false, follow: false } } : {}),
  };
}
