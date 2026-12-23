import type { Metadata } from 'next';

export const siteUrl = 'https://www.islandtoweruae.ae';
export const organizationId = siteUrl + '/#organization';

export function pageLinks(path: string, locale: string) {
  const en = siteUrl + path;
  const ar = siteUrl + '/ar' + (path === '/' ? '' : path);
  return { canonical: locale === 'ar' ? ar : en, languages: { en, ar, 'x-default': en } };
}

export type PageInfo = {
  title: string;
  description: string;
  keywords: string[];
  image: string;
  published?: string;
};

export function pageMetadata(path: string, locale: string, info: PageInfo): Metadata {
  const { title, description, keywords, image, published } = info;
  const alternates = pageLinks(path, locale);
  const brand = locale === 'ar' ? 'جزيرة البرج' : 'Island Tower';
  const shareTitle = title + ' | ' + brand;
  return {
    title, description, keywords, alternates,
    openGraph: {
      ...(published ? { type: 'article' as const, publishedTime: published } : { type: 'website' as const }),
      title: shareTitle, description, siteName: brand, url: alternates.canonical,
      locale: locale === 'ar' ? 'ar_AE' : 'en_AE',
      images: [{ url: image, alt: title }],
    },
    twitter: { card: 'summary_large_image', title: shareTitle, description, images: [image] },
  };
}
