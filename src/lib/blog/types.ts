import type { ComponentType } from 'react';
import type { ProductId } from '@/lib/ecosystem';

export interface BlogAuthor {
  name: string;
  slug: string;
  picture?: string;
}

/** A single FAQ entry for FAQPage JSON-LD structured data. */
export interface BlogFAQ {
  question: string;
  answer: string;
}

/** A single step for HowTo JSON-LD structured data. */
export interface BlogHowToStep {
  name: string;
  text: string;
  url?: string;
  image?: string;
}

/** HowTo metadata for JSON-LD structured data. */
export interface BlogHowTo {
  name: string;
  description?: string;
  totalTime?: string; // ISO 8601 duration, e.g. "PT5M"
  steps: BlogHowToStep[];
}

/** The one action a reader should take after the post, shown in a panel where the article ends. */
export interface BlogNextStep {
  product: ProductId;
  title: string;
  body: string;
  /** The button. */
  label: string;
  /** A path on this site, or a full URL. URLs get utm tags with the post's slug. */
  to: string;
  image: string;
  imageAlt: string;
}

export interface BlogPostMeta {
  slug: string;
  title: string;
  excerpt: string;
  coverImage: string;
  date: string;
  /** The day the post last changed in a way readers would notice (YYYY-MM-DD). `date` stays the publish date. */
  updated?: string;
  author: {
    name?: string;
    picture?: string;
  };
  ogImage: {
    url?: string;
  };
  featured?: boolean;
  tags?: string[];
  hidden?: boolean;
  /** The post draws its own header and full-width bands, so the page adds only "Read next". */
  wide?: boolean;
  /**
   * SEO keywords for this post (comma-separated when used as a meta tag).
   * Merged with site-wide defaults by `extractSEOData`.
   */
  keywords?: string;
  /**
   * FAQ entries. When present, an `FAQPage` JSON-LD block is emitted
   * alongside the `BlogPosting` schema for rich SERP results.
   */
  faq?: BlogFAQ[];
  /**
   * HowTo steps. When present, a `HowTo` JSON-LD block is emitted for
   * step-by-step SERP rich results.
   */
  howTo?: BlogHowTo;
  nextStep?: BlogNextStep;
}

export interface BlogPost extends BlogPostMeta {
  content: string;
  Component?: ComponentType;
}