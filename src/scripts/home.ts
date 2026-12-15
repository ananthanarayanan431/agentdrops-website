/** The homepage: one problem, dropped in at the top, rewrites everything below it. */
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { site } from '@/config/site';
import { briefEmail, briefLines, tally, writeBrief, type Brief } from '@/lib/brief';
import { startWater, type Water } from './water';

const one = <T extends Element = HTMLElement>(selector: string) =>
  document.querySelector<T>(selector)!;
const isStill = () => matchMedia('(prefers-reduced-motion: reduce)').matches;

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
  for (const el of document.querySelectorAll<HTMLElement>('[data-fill]'))
    el.textContent = text[el.dataset.fill!];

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

  form.addEventListener('submit', (event) => {
    event.preventDefault();
    const { job, who, fear } = Object.fromEntries(new FormData(form)) as Record<string, string>;
    const brief = writeBrief({ job, who, fear });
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
    if (isStill()) land();
    else running = dropIn(water, land);
  });
}

function startTally() {
  const form = one<HTMLFormElement>('[data-tally]');
  const show = (selector: string, n: number) =>
    (one(selector).textContent = n.toLocaleString('en'));
  const update = () => {
    const value = (name: string) => Number(new FormData(form).get(name));
    const dials = { tasks: value('tasks'), right: value('right'), minutes: value('minutes') };
    for (const [name, n] of Object.entries(dials)) show(`[data-dial="${name}"]`, n);
    const { hours, mistakes } = tally(dials);
    show('[data-tally-mistakes]', mistakes);
    show('[data-tally-hours]', hours);
  };
  form.addEventListener('input', update);
  // Browsers restore slider positions on reload.
  update();
}

function startGauge() {
  const gauge = one('[data-gauge]');
  const steps = [...document.querySelectorAll<HTMLElement>('[data-step]')];
  const links = [...gauge.querySelectorAll('a')];
  const reach = (i: number) => {
    links.forEach((a, n) => {
      if (n === i) a.setAttribute('aria-current', 'step');
      else a.removeAttribute('aria-current');
    });
    gauge.toggleAttribute('data-deep', 'deep' in steps[i].dataset);
    // The drop sits beside the current step.
    const y = (gauge.clientHeight - 20) * (i / (steps.length - 1));
    gsap.to('[data-gauge-drop]', { y, duration: isStill() ? 0 : 0.6, ease: 'power3.out' });
  };
  steps.forEach((step, i) =>
    ScrollTrigger.create({
      trigger: step,
      start: 'top 50%',
      end: 'bottom 50%',
      onToggle: ({ isActive }) => isActive && reach(i),
    }),
  );
}

export function startHome() {
  gsap.registerPlugin(ScrollTrigger);
  startPicker(startWater(one<HTMLCanvasElement>('[data-water]')));
  startTally();
  startGauge();
}
