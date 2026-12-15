/** Turns the homepage sentence into an experiment brief. Pure, so page and browser share it. */
import { audiencesServed, fears, jobs } from '@/data/problems';

export interface Choice {
  job: string;
  who: string;
  fear: string;
}

const pick = <T extends { id: string }>(options: T[], id: string) =>
  options.find((o) => o.id === id) ?? options[0];

export function writeBrief(choice: Choice) {
  const job = pick(jobs, choice.job);
  const who = pick(audiencesServed, choice.who);
  const fear = pick(fears, choice.fear);
  return {
    job,
    who,
    fear,
    question: `Can AI ${job.label} for ${who.label} without ${fear.label}?`,
  };
}

export type Brief = ReturnType<typeof writeBrief>;

/** The brief's lines, in the order they are read. */
export const briefLines = ({ job, fear }: Brief) => [
  { id: 'testSet', label: 'We test it on', text: job.testSet },
  { id: 'success', label: 'It passes if', text: job.success },
  { id: 'stop', label: 'We stop if', text: fear.stop },
  { id: 'person', label: 'A person steps in', text: fear.person },
];

export function briefEmail(brief: Brief, address: string) {
  const body = [
    brief.question,
    ...briefLines(brief).map((l) => `${l.label}: ${l.text}`),
    'A bit about us, and what happens today:\n',
  ].join('\n\n');
  // encodeURIComponent, because mail apps show the "+" that URLSearchParams uses for spaces.
  return `mailto:${address}?subject=${encodeURIComponent('A problem to test')}&body=${encodeURIComponent(body)}`;
}

/** What a month looks like at a given accuracy. `right` is out of 100. */
export function tally({
  tasks,
  right,
  minutes,
}: {
  tasks: number;
  right: number;
  minutes: number;
}) {
  return {
    hours: Math.round((tasks * right * minutes) / 6000),
    mistakes: Math.round((tasks * (100 - right)) / 100),
  };
}
