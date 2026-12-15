/** Moves the depth gauge's drop to whichever section is in the middle of the screen. */
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

gsap.registerPlugin(ScrollTrigger);

export function startGauge(gauge: HTMLElement) {
  const links = [...gauge.querySelectorAll('a')];
  const sections = links.map((a) => document.querySelector<HTMLElement>(a.hash)!);

  const reach = (i: number) => {
    links.forEach((a, n) => {
      if (n === i) a.setAttribute('aria-current', 'step');
      else a.removeAttribute('aria-current');
    });
    gauge.toggleAttribute('data-deep', sections[i].classList.contains('theme-dark'));
    gauge.style.setProperty('--depth', String(i / (links.length - 1)));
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
