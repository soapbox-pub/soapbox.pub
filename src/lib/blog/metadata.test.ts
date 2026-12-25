import { describe, expect, it } from 'vitest';
import { getAllPostsIncludingResources } from './utils';

describe('blog metadata', () => {
  it('has no em dashes in titles, descriptions, or structured data', () => {
    const found = getAllPostsIncludingResources().filter((post) => JSON.stringify(post).includes('\u2014')).map((post) => post.slug);
    expect(found).toEqual([]);
  });
});
