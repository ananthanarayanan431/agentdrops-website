/** Scroll motion for every page. Without it, or with reduced motion, all content is visible. */
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

gsap.registerPlugin(ScrollTrigger);

gsap.matchMedia().add('(prefers-reduced-motion: no-preference)', () => {
  // Blocks already on screen stay put, so nothing flashes as the page loads.
  const below = gsap.utils
    .toArray<HTMLElement>('[data-reveal]')
    .filter((el) => el.getBoundingClientRect().top > innerHeight);
  // Opacity only: hidden content must stay reachable by keyboard and screen reader.
  gsap.set(below, { opacity: 0, y: 28 });
  ScrollTrigger.batch(below, {
    start: 'top 88%',
    once: true,
    onEnter: (els) =>
      gsap.to(els, {
        opacity: 1,
        y: 0,
        duration: 0.7,
        // Capped, so a jump past many blocks never leaves the visitor waiting on a blank screen.
        stagger: { amount: Math.min(0.4, els.length * 0.08) },
        ease: 'power3.out',
      }),
  });

  // Long copy inks in word by word as it is read.
  for (const block of document.querySelectorAll<HTMLElement>('[data-ink]')) {
    const words = block.textContent!.trim().split(/\s+/);
    block.replaceChildren(
      ...words.flatMap((word) => {
        const span = document.createElement('span');
        span.textContent = word;
        return [span, ' '];
      }),
    );
    gsap.from(block.children, {
      opacity: 0.2,
      stagger: 0.1,
      ease: 'none',
      scrollTrigger: { trigger: block, start: 'top 80%', end: 'bottom 50%', scrub: true },
    });
  }

  const method = document.querySelector<HTMLElement>('[data-method]');
  if (method) {
    gsap.from('[data-method-progress]', {
      scaleY: 0,
      ease: 'none',
      scrollTrigger: { trigger: method, start: 'top 60%', end: 'bottom 60%', scrub: true },
    });
    for (const step of method.querySelectorAll<HTMLElement>('[data-method-step]')) {
      step.dataset.pending = '';
      ScrollTrigger.create({
        trigger: step,
        start: 'top 60%',
        onEnter: () => delete step.dataset.pending,
        onLeaveBack: () => (step.dataset.pending = ''),
      });
    }
  }
});
