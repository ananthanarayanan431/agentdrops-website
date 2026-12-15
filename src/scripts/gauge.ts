/** Moves the depth gauge's drop to whichever section is in the middle of the screen. */
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

gsap.registerPlugin(ScrollTrigger);

const DROP_HEIGHT = 20;

export function startGauge(gauge: HTMLElement) {
  const links = [...gauge.querySelectorAll('a')];
  const sections = links.map((a) => document.querySelector<HTMLElement>(a.hash)!);

  const reach = (i: number) => {
    links.forEach((a, n) => {
      if (n === i) a.setAttribute('aria-current', 'step');
      else a.removeAttribute('aria-current');
    });
    gauge.toggleAttribute('data-deep', sections[i].classList.contains('theme-dark'));
    const still = matchMedia('(prefers-reduced-motion: reduce)').matches;
    gsap.to('[data-gauge-drop]', {
      y: (gauge.clientHeight - DROP_HEIGHT) * (i / (links.length - 1)),
      duration: still ? 0 : 0.6,
      ease: 'power3.out',
    });
  };

  reach(0);
  // Only the top of each section counts, so a fast jump still passes every one in order.
  sections.forEach((trigger, i) =>
    ScrollTrigger.create({
      trigger,
      start: 'top 50%',
      onEnter: () => reach(i),
      onLeaveBack: () => reach(Math.max(0, i - 1)),
    }),
  );
}
