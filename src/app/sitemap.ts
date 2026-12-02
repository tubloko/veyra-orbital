import type { MetadataRoute } from 'next';
import { reserveLink } from '@/config/navigation';
import { siteUrl } from '@/config/site';

export default function sitemap(): MetadataRoute.Sitemap {
  return ['/', reserveLink.href].map((path) => ({ url: new URL(path, siteUrl).toString() }));
}
