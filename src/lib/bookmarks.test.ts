import assert from 'node:assert/strict';
import test from 'node:test';
import {
  formatBookmark,
  generateSlug,
  normalizeUrl,
  parseStoredBookmarks,
} from './bookmarks.ts';

test('normalizes URLs with and without https to the same value', () => {
  assert.equal(
    normalizeUrl('www.example.com'),
    normalizeUrl('https://www.example.com'),
  );
});

test('recovers from empty, corrupted, legacy, and non-array storage', () => {
  for (const value of [
    null,
    '',
    '{broken json',
    JSON.stringify(['https://legacy.example']),
    JSON.stringify({ url: 'https://example.com', slug: 'mona-1' }),
  ]) {
    assert.deepEqual(parseStoredBookmarks(value), []);
  }

  assert.deepEqual(
    parseStoredBookmarks(JSON.stringify([
      { url: 'https://valid.example', slug: 'mona-1' },
      { url: 'javascript:alert(1)', slug: 'mona-2' },
      { url: 'https://bad.example', slug: 'invalid' },
    ])),
    [{ url: 'https://valid.example/', slug: 'mona-1' }],
  );
});

test('formats a saved bookmark with the exact visible separator', () => {
  assert.equal(
    formatBookmark({ url: 'https://www.example.com/', slug: 'mona-7fk2' }),
    'https://www.example.com/ :: mona-7fk2',
  );
});

test('generates a base62 slug that does not collide with saved slugs', () => {
  assert.equal(
    generateSlug([
      { url: 'https://one.example/', slug: 'mona-1' },
      { url: 'https://two.example/', slug: 'mona-3' },
    ]),
    'mona-4',
  );
});
