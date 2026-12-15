/** The lab page exercise. The result is always just short of the visitor's own pass mark. */
import gsap from 'gsap';

const SHORT_BY = 3;

const replies = {
  move: 'Almost everyone wants to. It’s only three, and there’s a launch date. That’s how a weak pilot becomes a weak product. Our line is in writing before the first result, so it can’t move.',
  keep: 'Then you’d fit in here. We’d change one thing, write a new record and run it again. If it keeps missing, the kill rule ends the work and you keep the data.',
};

export function startLine(form: HTMLFormElement) {
  const find = <T extends HTMLElement = HTMLElement>(name: string) =>
    form.querySelector<T>(`[data-line-${name}]`)!;
  const slider = form.querySelector<HTMLInputElement>('input[name="line"]')!;
  const runButton = find<HTMLButtonElement>('run');
  const choices = find('choices');
  let count: gsap.core.Tween | undefined;

  const showMark = () => (find('mark').textContent = slider.value);

  function setLocked(locked: boolean) {
    slider.disabled = locked;
    runButton.hidden = locked;
    find('result').hidden = !locked;
  }

  form.addEventListener('submit', (event) => {
    event.preventDefault();
    const line = Number(slider.value);
    const score = line - SHORT_BY;
    setLocked(true);
    find('gap').textContent = 'Testing…';
    choices.hidden = true;
    find('reply').hidden = true;

    const counter = { n: 0 };
    const still = matchMedia('(prefers-reduced-motion: reduce)').matches;
    count?.kill();
    count = gsap.to(counter, {
      n: score,
      duration: still ? 0 : 2.2,
      ease: 'power2.out',
      onUpdate: () => (find('score').textContent = String(Math.round(counter.n))),
      onComplete: () => {
        find('gap').textContent = `It got ${score}. You said ${line}.`;
        choices.hidden = false;
      },
    });
  });

  choices.addEventListener('click', (event) => {
    const button = (event.target as Element).closest('button');
    if (!button) return;
    choices.hidden = true;
    find('reply').hidden = false;
    find('reply-text').textContent = replies[button.value as keyof typeof replies];
    // The pressed button is gone, so hand keyboard focus to the next one.
    find('reset').focus({ preventScroll: true });
  });

  find('reset').addEventListener('click', () => {
    setLocked(false);
    slider.focus({ preventScroll: true });
  });

  slider.addEventListener('input', showMark);
  // Browsers restore the slider position on reload.
  showMark();
}
