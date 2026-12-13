import { describe, it, expect } from 'vitest';
import {
  contactConfirmationEmail,
  esc,
  resultEmail,
  resultHeadline,
  welcomeEmail,
  type ResultEmailInput,
} from './emails';

const base: ResultEmailInput = {
  firstName: 'Aysel',
  examTitle: 'IELTS Academic — Practice Test 1',
  examType: 'ielts',
  attemptNumber: 2,
  scorePercent: 71.4,
  overallBand: 6.5,
  durationSeconds: 9000,
  modules: [
    { name: 'Listening', correct: 30, total: 40, percent: 75, band: 7 },
    { name: 'Reading', correct: 27, total: 40, percent: 67.5, band: 6.5 },
  ],
  reviewUrl: 'https://www.testcentre.az/dashboard/analytics/ielts-academic-1/2/review',
};

describe('esc', () => {
  it('escapes HTML metacharacters', () => {
    expect(esc(`<a href="x">'&'</a>`)).toBe('&lt;a href=&quot;x&quot;&gt;&#39;&amp;&#39;&lt;/a&gt;');
  });
});

describe('contactConfirmationEmail', () => {
  it('echoes nothing a visitor could type', () => {
    // No parameters at all: the template cannot carry visitor text.
    expect(contactConfirmationEmail.length).toBe(0);
    const { subject, text, html } = contactConfirmationEmail();
    expect(subject).toContain('Mesajınızı aldıq');
    expect(text).toContain('24 saat');
    expect(html).toContain('24 saat');
  });
});

describe('welcomeEmail', () => {
  it('greets by name and links to the catalog', () => {
    const m = welcomeEmail({ firstName: 'Aysel', examsUrl: 'https://www.testcentre.az/exams' });
    expect(m.text).toContain('Salam, Aysel!');
    expect(m.html).toContain('href="https://www.testcentre.az/exams"');
  });

  it('falls back to a plain greeting and escapes the name', () => {
    expect(welcomeEmail({ firstName: null, examsUrl: '/x' }).text.startsWith('Salam!')).toBe(true);
    const m = welcomeEmail({ firstName: '<b>x</b>', examsUrl: '/x' });
    expect(m.html).not.toContain('<b>x</b>');
    expect(m.html).toContain('&lt;b&gt;x&lt;/b&gt;');
  });
});

describe('resultHeadline', () => {
  it('uses the IELTS band once everything is graded', () => {
    expect(resultHeadline(base)).toBe('Band 6.5');
  });

  it('withholds the IELTS band while writing is pending', () => {
    const pending = { ...base, modules: [...base.modules, { name: 'Writing', correct: 0, total: 2, percent: 0, pending: true }] };
    expect(resultHeadline(pending)).toBe('Yazı hissəsi qiymətləndirilir');
  });

  it('uses the SAT scale, then the percentage', () => {
    expect(resultHeadline({ ...base, examType: 'sat', totalScaled: 1340 })).toBe('1340 / 1600');
    expect(resultHeadline({ ...base, examType: 'toefl', overallBand: undefined })).toBe('71%');
  });
});

describe('resultEmail', () => {
  it('carries the headline, every module and the review link', () => {
    const m = resultEmail(base);
    expect(m.subject).toBe('Nəticəniz: IELTS Academic — Practice Test 1 — Band 6.5');
    expect(m.text).toContain('- Listening: band 7.0');
    expect(m.text).toContain('cəhd #2, 150 dəq');
    expect(m.html).toContain(base.reviewUrl);
  });

  it('explains a pending essay', () => {
    const m = resultEmail({ ...base, modules: [{ name: 'Writing', correct: 0, total: 2, percent: 0, pending: true }] });
    expect(m.text).toContain('Writing: qiymətləndirilir');
    expect(m.text).toContain('rəsmi rubrika');
  });

  it('keeps a hostile exam title out of the subject line and the markup', () => {
    const m = resultEmail({ ...base, examTitle: 'A\r\nBcc: x@y.z <script>' });
    expect(m.subject).not.toMatch(/[\r\n]/);
    expect(m.html).not.toContain('<script>');
  });
});
