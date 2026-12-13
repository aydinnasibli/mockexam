import { describe, it, expect } from 'vitest';
import {
  blobPathnameFor,
  collectLocalMediaRefs,
  isLocalMediaRef,
  normaliseLocalRef,
  rewriteLocalMediaRefs,
} from './content-media';

describe('isLocalMediaRef', () => {
  it('accepts folder-relative paths', () => {
    expect(isLocalMediaRef('media/part1.mp3')).toBe(true);
    expect(isLocalMediaRef('./chart.png')).toBe(true);
  });

  it('rejects empty values, URLs and site paths', () => {
    for (const v of ['', '   ', undefined, null, 3,
      'https://x.public.blob.vercel-storage.com/a.mp3', 'data:image/png;base64,AA', '/images/a.png', '//evil.com/a']) {
      expect(isLocalMediaRef(v)).toBe(false);
    }
  });
});

describe('normaliseLocalRef', () => {
  it('collapses ./ and backslashes', () => {
    expect(normaliseLocalRef('./media\\part1.mp3')).toBe('media/part1.mp3');
  });

  it('refuses to leave the exam folder', () => {
    expect(normaliseLocalRef('../other/a.mp3')).toBeNull();
    expect(normaliseLocalRef('media/../../a.mp3')).toBeNull();
  });
});

describe('collect + rewrite', () => {
  const bundle = {
    examId: 'x',
    questions: [
      { audioUrl: 'media/p1.mp3', imageUrl: '' },
      { audioUrl: './media/p1.mp3', imageUrl: 'img/map.png' },
      { audioUrl: 'https://a.public.blob.vercel-storage.com/keep.mp3' },
      { imageUrl: '../escape.png' },
    ],
  };

  it('collects distinct normalised refs and reports escapes', () => {
    const { refs, invalid } = collectLocalMediaRefs(bundle);
    expect(refs).toEqual(['media/p1.mp3', 'img/map.png']);
    expect(invalid).toEqual(['../escape.png']);
  });

  it('rewrites every local ref and leaves the original untouched', () => {
    const ok = { examId: 'x', questions: bundle.questions.slice(0, 3) };
    const out = rewriteLocalMediaRefs(ok, new Map([
      ['media/p1.mp3', 'https://s.public.blob.vercel-storage.com/p1.mp3'],
      ['img/map.png', 'https://s.public.blob.vercel-storage.com/map.png'],
    ]));
    expect(out.questions[0].audioUrl).toBe('https://s.public.blob.vercel-storage.com/p1.mp3');
    expect(out.questions[1].audioUrl).toBe('https://s.public.blob.vercel-storage.com/p1.mp3');
    expect(out.questions[1].imageUrl).toBe('https://s.public.blob.vercel-storage.com/map.png');
    expect(out.questions[2].audioUrl).toBe('https://a.public.blob.vercel-storage.com/keep.mp3');
    expect(ok.questions[0].audioUrl).toBe('media/p1.mp3');
  });

  it('throws when a ref was not uploaded', () => {
    expect(() => rewriteLocalMediaRefs(bundle, new Map())).toThrow(/No uploaded URL/);
  });
});

describe('blobPathnameFor', () => {
  it('namespaces by exam and prefixes a content hash', () => {
    expect(blobPathnameFor('ielts-1', 'media/Part 1.MP3', 'abcdef0123456789ffff'))
      .toBe('exams/ielts-1/abcdef0123456789-part-1.mp3');
  });
});
