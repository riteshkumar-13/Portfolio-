import { useEffect } from 'react';

interface SEOHeadProps {
  title: string;
  description: string;
  type?: string;
}

function setMetaTag(attrName: 'name' | 'property', key: string, content: string) {
  let tag = document.querySelector<HTMLMetaElement>(`meta[${attrName}="${key}"]`);
  if (!tag) {
    tag = document.createElement('meta');
    tag.setAttribute(attrName, key);
    document.head.appendChild(tag);
  }
  tag.setAttribute('content', content);
}

export function SEOHead({ title, description, type = 'website' }: SEOHeadProps) {
  useEffect(() => {
    document.title = title;
    setMetaTag('name', 'description', description);
    setMetaTag('property', 'og:title', title);
    setMetaTag('property', 'og:description', description);
    setMetaTag('property', 'og:type', type);
    setMetaTag('property', 'og:url', window.location.href);
  }, [title, description, type]);

  return null;
}
