import { describe, expect, it } from 'vitest';
import { services } from '@/data/company';
import { audiencesServed, fears, jobs } from '@/data/problems';
import { briefEmail, tally, writeBrief } from '@/lib/brief';

describe('writeBrief', () => {
  it('turns the sentence into a question, using the parts that were chosen', () => {
    const brief = writeBrief({ job: 'invoices', who: 'suppliers', fear: 'approval' });
    expect(brief.question).toBe(
      'Can AI process invoices for suppliers without overstepping its limits?',
    );
    expect(brief.job.id).toBe('invoices');
    expect(brief.fear.id).toBe('approval');
  });

  it('falls back to the first option for anything unknown', () => {
    const brief = writeBrief({ job: 'nope', who: '', fear: 'nope' });
    expect([brief.job, brief.who, brief.fear]).toEqual([jobs[0], audiencesServed[0], fears[0]]);
  });

  it('points every job at a service that exists', () => {
    const slugs = services.map((s) => s.slug);
    for (const job of jobs) expect(slugs).toContain(job.service);
  });
});

describe('briefEmail', () => {
  it('carries the whole brief, safely encoded', () => {
    const brief = writeBrief({ job: 'phone', who: 'customers', fear: 'stuck' });
    const url = new URL(briefEmail(brief, 'hello@example.com'));
    const body = url.searchParams.get('body')!;
    for (const part of [brief.question, brief.job.testSet, brief.job.success, brief.fear.stop])
      expect(body).toContain(part);
  });
});

describe('tally', () => {
  it('counts the hours handed over and the mistakes left to catch', () => {
    expect(tally({ tasks: 2000, right: 95, minutes: 6 })).toEqual({ hours: 190, mistakes: 100 });
  });

  it('does not lose mistakes to floating point', () => {
    expect(tally({ tasks: 100, right: 93, minutes: 1 }).mistakes).toBe(7);
  });
});
