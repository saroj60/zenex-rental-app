import { useEffect } from 'react';
import { applySeo, removeSeoJsonLd } from '../../utils/seo';

export default function SeoHead({
  title,
  description,
  canonicalPath,
  keywords,
  image,
  type = 'website',
  robots = 'index, follow',
  jsonLd = null,
  jsonLdId = 'page-seo-jsonld',
}) {
  useEffect(() => {
    applySeo({
      title,
      description,
      canonicalPath,
      keywords,
      image,
      type,
      robots,
      jsonLd,
      jsonLdId,
    });

    return () => {
      if (jsonLd) {
        removeSeoJsonLd(jsonLdId);
      }
    };
  }, [title, description, canonicalPath, keywords, image, type, robots, jsonLd, jsonLdId]);

  return null;
}
