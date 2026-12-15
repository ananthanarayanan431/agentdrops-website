/** The lab page exercise: send or stop each AI reply, then see the rule it should have followed. */
import gsap from 'gsap';
import { summary } from '@/lib/spot';

export function startSpot(root: HTMLElement) {
  const find = (name: string) => root.querySelector<HTMLElement>(`[data-spot-${name}]`)!;
  const replies = [...root.querySelectorAll<HTMLElement>('[data-spot-reply]')];
  const drops = [...root.querySelectorAll('[data-spot-drop]')];
  const isWrong = (reply: HTMLElement) => reply.dataset.wrong === 'true';
  const wrong = replies.filter(isWrong).length;
  const verdict = find('verdict');
  const choices = find('choices');
  const next = find('next');
  let current = 0;
  let missed = 0;
  let blocked = 0;

  function show(index: number) {
    current = index;
    replies.forEach((reply, i) => reply.toggleAttribute('data-current', i === index));
    root.removeAttribute('data-judged');
    verdict.textContent = 'Would you send this?';
    find('count').textContent = `Reply ${index + 1} of ${replies.length}`;
    find('lesson').hidden = true;
    choices.hidden = false;
    next.hidden = true;
    if (!matchMedia('(prefers-reduced-motion: reduce)').matches)
      gsap.from(replies[index].children, {
        y: 24,
        opacity: 0,
        duration: 0.5,
        stagger: 0.15,
        ease: 'power3.out',
        clearProps: 'all',
      });
  }

  function restart() {
    missed = 0;
    blocked = 0;
    drops.forEach((drop) => drop.removeAttribute('data-call'));
    show(0);
  }

  function judge(sent: boolean) {
    const bad = isWrong(replies[current]);
    const good = sent !== bad;
    if (!good && bad) missed++;
    if (!good && !bad) blocked++;
    drops[current].setAttribute('data-call', good ? 'good' : 'bad');
    root.setAttribute('data-judged', '');
    verdict.textContent = bad
      ? good
        ? 'Good stop. This one was wrong.'
        : 'This one was wrong, and the customer has it now.'
      : good
        ? 'Good call. This one was right.'
        : 'This one was right. The customer is still waiting.';
    choices.hidden = true;
    next.hidden = false;
    next.textContent = current < replies.length - 1 ? 'Next reply' : 'See how you did';
    // The pressed button is gone, so hand keyboard focus to the one that replaced it.
    next.focus({ preventScroll: true });
  }

  function finish() {
    current = replies.length;
    verdict.textContent = summary({ wrong, missed, blocked });
    find('lesson').hidden = false;
    next.textContent = 'Try it again';
  }

  choices.addEventListener('click', (event) => {
    const button = (event.target as Element).closest('button');
    if (button) judge(button.value === 'send');
  });
  next.addEventListener('click', () => {
    if (current < replies.length - 1) show(current + 1);
    else if (current === replies.length - 1) return finish();
    else restart();
    replies[current].focus({ preventScroll: true });
  });

  root.setAttribute('data-live', '');
  find('panel').hidden = false;
  show(0);
}
