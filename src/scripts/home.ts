/** The homepage: one problem, dropped in at the top, rewrites everything below it. */
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { site } from '@/config/site';
import { jobs, type Job } from '@/data/problems';
import { briefEmail, briefLines, writeBrief, type Brief } from '@/lib/brief';
import { startWater, type Water } from './water';

const one = <T extends Element = HTMLElement>(selector: string) =>
  document.querySelector<T>(selector)!;
const isStill = () => matchMedia('(prefers-reduced-motion: reduce)').matches;

const write = (text: Record<string, string>) => {
  for (const [name, value] of Object.entries(text))
    for (const el of document.querySelectorAll(`[data-fill="${name}"]`)) el.textContent = value;
};

/** Show the three candidates doing one job. */
function showTrial(job: Job) {
  write({
    goal: job.goal,
    ...Object.fromEntries(job.trial.map((t, i) => [`trial-${i}`, t])),
  });
  one<HTMLInputElement>(`[name="trial-job"][value="${job.id}"]`).checked = true;
}

/** Put a brief everywhere the page mentions the visitor's problem. */
function fill(brief: Brief) {
  const { job } = brief;
  const text: Record<string, string> = {
    question: brief.question,
    job: job.label,
    incident: job.incident.text,
    'incident-when': job.incident.when,
    'incident-source': job.incident.source,
  };
  for (const line of briefLines(brief)) text[line.id] = line.text;
  job.cases.forEach((c, i) => (text[`case-${i}`] = c));
  write(text);
  showTrial(job);

  one<HTMLAnchorElement>('[data-fill="incident-source"]').href = job.incident.href;
  one<HTMLAnchorElement>('[data-brief-email]').href = briefEmail(brief, site.email);
  for (const row of document.querySelectorAll<HTMLElement>('[data-service]'))
    row.toggleAttribute('data-match', row.dataset.service === job.service);
}

/** The drop arcs from the button into the pool; the old brief sinks and the new one surfaces. */
function dropIn(water: Water, onLand: () => void) {
  const drop = one<SVGElement>('[data-falling-drop]');
  const card = one('[data-brief]');
  const from = one<SVGElement>('[data-drop-from]').getBoundingClientRect();
  const pool = card.getBoundingClientRect();
  const to = {
    x: pool.left + pool.width / 2,
    y: Math.min(pool.top + pool.height / 2, innerHeight * 0.8),
  };

  return gsap
    .timeline()
    .to(card, { y: 70, scale: 0.94, autoAlpha: 0, duration: 0.35, ease: 'power2.in' })
    .set(drop, { x: from.left, y: from.top, autoAlpha: 1, scale: 0.8 }, 0)
    .to(drop, { x: to.x - 14, duration: 0.75, ease: 'none' }, 0)
    .to(
      drop,
      { y: Math.min(from.top, to.y) - 130, scale: 1.5, duration: 0.33, ease: 'power2.out' },
      0,
    )
    .to(drop, { y: to.y, duration: 0.42, ease: 'power2.in' }, 0.33)
    .set(drop, { autoAlpha: 0 })
    .add(() => {
      water.splash(to.x, to.y, 190, 9);
      onLand();
    })
    .to(
      card,
      { y: 0, scale: 1, autoAlpha: 1, duration: 0.9, ease: 'elastic.out(1, 0.75)' },
      '+=0.55',
    );
}

function startPicker(water: Water) {
  const form = one<HTMLFormElement>('[data-picker]');
  const status = one('[data-picker-status]');
  let running: gsap.core.Timeline | undefined;
  const chosen = () => {
    const { job, who, fear } = Object.fromEntries(new FormData(form)) as Record<string, string>;
    return writeBrief({ job, who, fear });
  };

  // Links such as /?job=phone arrive with that problem already dropped in.
  const asked = new URLSearchParams(location.search).get('job');
  if (jobs.some((j) => j.id === asked))
    form.querySelector<HTMLSelectElement>('[name="job"]')!.value = asked!;
  // Also covers browsers that restore the last choice on reload.
  fill(chosen());

  form.addEventListener('submit', (event) => {
    event.preventDefault();
    const brief = chosen();
    const land = () => {
      fill(brief);
      status.textContent = `Brief ready: ${brief.question}`;
      // A longer or shorter brief moves everything below it.
      ScrollTrigger.refresh();
      const card = one('[data-brief]');
      if (card.getBoundingClientRect().top > innerHeight * 0.6)
        card.scrollIntoView({ behavior: isStill() ? 'auto' : 'smooth', block: 'center' });
    };
    running?.kill();
    if (isStill()) {
      // Motion may have been turned off mid-drop, which leaves the brief hidden.
      gsap.set('[data-brief], [data-falling-drop]', { clearProps: 'all' });
      land();
    } else running = dropIn(water, land);
  });
}

/** Lets the visitor try other jobs here, without changing the brief they asked for. */
function startTrial() {
  const picker = one<HTMLFieldSetElement>('[data-trial-jobs]');
  picker.hidden = false;
  picker.addEventListener('change', (event) => {
    const id = (event.target as HTMLInputElement).value;
    showTrial(jobs.find((j) => j.id === id)!);
    ScrollTrigger.refresh();
  });
}

export function startHome() {
  gsap.registerPlugin(ScrollTrigger);
  startTrial();
  startPicker(startWater(one<HTMLCanvasElement>('[data-water]')));
}
