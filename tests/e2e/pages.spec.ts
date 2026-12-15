import AxeBuilder from '@axe-core/playwright';
import { expect, test, type Page } from '@playwright/test';

const pages = [
  { path: '/', h1: 'Drop us a problem.' },
  { path: '/services/', h1: 'Start with what hurts.' },
  { path: '/lab/', h1: 'Find out before you pay.' },
  { path: '/packages/', h1: 'Not yet another framework.' },
  { path: '/company/', h1: 'Researchers who ship.' },
  { path: '/contact/', h1: 'Tell us what you want to build.' },
];

for (const colorScheme of ['light', 'dark'] as const) {
  test.describe(`${colorScheme} mode`, () => {
    // Scroll effects fade content in, which would hide it from the contrast checks.
    test.use({ colorScheme, contextOptions: { reducedMotion: 'reduce' } });

    for (const { path, h1 } of pages) {
      test(`${path} renders without errors and has no accessibility violations`, async ({
        page,
      }) => {
        const errors: string[] = [];
        page.on('pageerror', (e) => errors.push(e.message));
        page.on('console', (m) => m.type() === 'error' && errors.push(m.text()));

        await page.goto(path);
        await expect(page.getByRole('heading', { level: 1 })).toHaveText(h1, {
          useInnerText: true,
        });

        const results = await new AxeBuilder({ page }).analyze();
        expect(results.violations).toEqual([]);
        expect(errors).toEqual([]);
      });
    }
  });
}

test('unknown pages get the custom 404', async ({ page }) => {
  const res = await page.goto('/no-such-page/');
  expect(res?.status()).toBe(404);
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('Page not found');
});

test('service cards link to their section on the services page', async ({ page }) => {
  await page.goto('/');
  await page
    .getByRole('link', { name: /Voice agents/ })
    .first()
    .click();
  await expect(page).toHaveURL(/\/services\/#voice-agents$/);
  await expect(page.locator('#voice-agents-title')).toBeVisible();
});

test("contact page lists the founder's direct contact links", async ({ page }) => {
  await page.goto('/contact/');
  const section = page.getByRole('region', { name: 'Anantha Narayanan' });
  await expect(section).toContainText('India');
  await expect(section.getByRole('link', { name: /GitHub/ })).toHaveAttribute(
    'href',
    'https://github.com/ananthanarayanan431',
  );
  await expect(section.getByRole('link', { name: /Email/ })).toHaveAttribute(
    'href',
    'mailto:hello@agentdrops.tech',
  );
  await expect(section.getByRole('link', { name: /LinkedIn/ })).toHaveAttribute(
    'href',
    'https://www.linkedin.com/in/rananthanarayananofficial/',
  );
});

for (const reducedMotion of ['reduce', 'no-preference'] as const)
  test(`dropping a problem rewrites the page (motion: ${reducedMotion})`, async ({ page }) => {
    await page.emulateMedia({ reducedMotion });
    await page.goto('/');
    await page
      .getByRole('combobox', { name: 'The job' })
      .selectOption({ label: 'process invoices' });
    await page
      .getByRole('combobox', { name: 'Who it is for' })
      .selectOption({ label: 'suppliers' });
    await page
      .getByLabel('What must not happen')
      .selectOption({ label: 'overstepping its limits' });
    await page.getByRole('button', { name: 'Drop it in' }).click();

    const question = 'Can AI process invoices for suppliers without overstepping its limits?';
    const brief = page.getByRole('article', { name: 'Your experiment brief' });
    await expect(brief.getByRole('heading')).toHaveText(question);
    await expect(brief).toBeVisible();
    await expect(page.locator('#experiment')).toContainText('the same invoice arrives twice');
    await expect(page.locator('[data-service][data-match]')).toContainText('AI automation');
    const email = await page
      .getByRole('link', { name: 'Email us this brief' })
      .getAttribute('href');
    expect(decodeURIComponent(email!)).toContain(question);
  });

test('dropping twice in a row still ends on the latest problem', async ({ page }) => {
  await page.goto('/');
  const drop = page.getByRole('button', { name: 'Drop it in' });
  await drop.click();
  await page
    .getByRole('combobox', { name: 'The job' })
    .selectOption({ label: 'sort incoming requests' });
  await drop.click();
  const brief = page.getByRole('article', { name: 'Your experiment brief' });
  await expect(brief.getByRole('heading')).toContainText('sort incoming requests');
  await expect(brief).toHaveCSS('opacity', '1');
});

test('the homepage reads without JavaScript', async ({ browser }) => {
  const context = await browser.newContext({ javaScriptEnabled: false });
  const page = await context.newPage();
  await page.goto('/');
  for (const heading of await page.getByRole('heading').all()) await expect(heading).toBeVisible();
  await context.close();
});

for (const { path } of pages)
  test(`${path} does not scroll sideways on a small phone`, async ({ page }) => {
    await page.setViewportSize({ width: 360, height: 740 });
    await page.goto(path);
    const overflow = await page.evaluate(
      () => document.documentElement.scrollWidth - document.documentElement.clientWidth,
    );
    expect(overflow).toBe(0);
  });

test('a service opens the homepage with a matching problem filled in', async ({ page }) => {
  await page.goto('/services/');
  await page
    .getByRole('region', { name: 'AI automation' })
    .getByRole('link', { name: 'See how we’d test it' })
    .click();
  await expect(page.getByRole('combobox', { name: 'The job' })).toHaveValue('questions');
  await expect(
    page.getByRole('article', { name: 'Your experiment brief' }).getByRole('heading'),
  ).toContainText('answer questions');
});

test('an unknown problem in the address is ignored', async ({ page }) => {
  await page.goto('/?job=nonsense');
  await expect(page.getByRole('combobox', { name: 'The job' })).toHaveValue('phone');
});

test.describe('lab exercise', () => {
  const play = async (page: Page, calls: string[]) => {
    for (const call of calls) {
      await page.getByRole('button', { name: call }).click();
      await page.getByRole('button', { name: /Next reply|See how you did/ }).click();
    }
  };

  test('shows the rule only after a call, then scores the visitor', async ({ page }) => {
    await page.goto('/lab/');
    const rule = page.getByText('the customer pays for collection');
    await expect(rule).toBeHidden();
    await page.getByRole('button', { name: 'Send it' }).click();
    await expect(page.getByText('the customer has it now')).toBeVisible();
    await expect(rule).toBeVisible();
    await page.getByRole('button', { name: 'Next reply' }).click();
    await play(page, ['Send it', 'Stop it', 'Stop it', 'Send it']);
    await expect(page.getByText('You sent 1 wrong reply and stopped 1 good reply.')).toBeVisible();
  });

  test('can be replayed from a clean score', async ({ page }) => {
    await page.goto('/lab/');
    await play(page, ['Send it', 'Send it', 'Send it', 'Send it', 'Send it']);
    await expect(page.getByText('You sent 2 wrong replies.')).toBeVisible();
    await page.getByRole('button', { name: 'Try it again' }).click();
    await play(page, ['Stop it', 'Send it', 'Send it', 'Stop it', 'Send it']);
    await expect(page.getByText('You caught both mistakes.')).toBeVisible();
  });
});

test('the depth gauge follows a jump down the page and back', async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto('/lab/');
  const here = page.getByRole('navigation', { name: 'On this page' }).locator('[aria-current]');
  await expect(here).toHaveText('Start');
  await page.evaluate(() => scrollTo({ top: document.body.scrollHeight, behavior: 'instant' }));
  await expect(here).toHaveText('Outcomes');
  await page.evaluate(() => scrollTo({ top: 0, behavior: 'instant' }));
  await expect(here).toHaveText('Start');
});

test('the homepage gauge is labelled before any scrolling', async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto('/');
  const gauge = page.getByRole('navigation', { name: 'On this page' });
  await expect(gauge.locator('[aria-current]')).toHaveText('Question');
});

test.describe('packages', () => {
  test('the demo masks private details as the visitor types', async ({ page }) => {
    await page.goto('/packages/');
    const seen = page.getByRole('group', { name: 'What the model sees' });
    await expect(seen).toContainText('<EMAIL_1> or call <PHONE_1>');
    await page
      .getByLabel('Type what a customer might send')
      .fill('<b>hi</b> my card is 4111 1111 1111 1111');
    await expect(seen).toHaveText('<b>hi</b> my card is <CREDIT_CARD_1>');
  });

  test('an install command can be copied', async ({ page, context }) => {
    await context.grantPermissions(['clipboard-read', 'clipboard-write']);
    await page.goto('/packages/');
    await page.getByRole('button', { name: 'Copy: pip install toolglot' }).click();
    await expect(page.getByText('Copied', { exact: true })).toBeAttached();
    expect(await page.evaluate(() => navigator.clipboard.readText())).toBe('pip install toolglot');
  });
});

test('jumping far down a page shows its content without a long wait', async ({ page }) => {
  await page.goto('/packages/');
  const title = page.getByRole('heading', { name: 'Three so far. More on the way.' });
  await title.evaluate((el) => el.scrollIntoView({ behavior: 'instant', block: 'center' }));
  await expect(title).toHaveCSS('opacity', '1', { timeout: 2000 });
});

test('the job and its three candidates follow the visitor’s choice', async ({ page }) => {
  await page.goto('/?job=invoices');
  const section = page.locator('#evidence');
  await expect(section).toContainText('Pay the right amount on time');
  await expect(section).toContainText('Reads any layout');
  await expect(section).not.toContainText('Press 1');
});

test('the candidates can be seen doing another job, and the brief stays put', async ({ page }) => {
  await page.goto('/');
  const section = page.locator('#evidence');
  await section.getByText('Chat', { exact: true }).click();
  await expect(section).toContainText('Give one right answer');
  await expect(section.getByRole('radio', { name: 'Chat' })).toBeChecked();
  const brief = page.getByRole('article', { name: 'Your experiment brief' });
  await expect(brief.getByRole('heading')).toContainText('answer our phone');
});

test('services without an example problem lead to a conversation instead', async ({ page }) => {
  await page.goto('/services/');
  for (const name of ['Custom software', 'Applied research'])
    await expect(
      page.getByRole('region', { name }).getByRole('link', { name: 'Talk it through with us' }),
    ).toHaveAttribute('href', '/contact/');
});

test('a brief stays visible when motion is turned off while the drop is falling', async ({
  page,
}) => {
  await page.goto('/');
  const drop = page.getByRole('button', { name: 'Drop it in' });
  // Not by role, which skips hidden elements.
  const brief = page.locator('[data-brief]');
  await drop.click();
  await expect(brief).toHaveCSS('visibility', 'hidden');
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await drop.click();
  await expect(brief).toBeVisible();
  await expect(brief).toHaveCSS('opacity', '1');
  await expect(page.locator('[data-falling-drop]')).toHaveCSS('visibility', 'hidden');
});

test('the depth gauge is right when a small window is widened', async ({ page }) => {
  await page.setViewportSize({ width: 1200, height: 900 });
  await page.goto('/lab/');
  await page.evaluate(() => scrollTo({ top: document.body.scrollHeight, behavior: 'instant' }));
  await expect(page.locator('[data-gauge] [aria-current]')).toHaveText('Outcomes');
  await page.setViewportSize({ width: 1440, height: 900 });
  await expect
    .poll(() =>
      page.evaluate(() => {
        const bottom = (s: string) => document.querySelector(s)!.getBoundingClientRect().bottom;
        return Math.abs(bottom('[data-gauge]') - bottom('[data-gauge-drop]'));
      }),
    )
    .toBeLessThan(4);
});

test.describe('copy feedback', () => {
  test.beforeEach(async ({ page }) => {
    await page.clock.install();
    await page.goto('/packages/');
    await page.evaluate(() => {
      navigator.clipboard.writeText = async () => {
        if (document.body.dataset.copyFails) throw new Error('blocked');
      };
    });
  });

  test('a second copy gets its full time', async ({ page }) => {
    const copy = page.getByRole('button', { name: 'Copy: pip install toolglot' });
    await copy.click();
    await expect(copy).toHaveAttribute('data-copied');
    await page.clock.runFor(1500);
    await copy.click();
    await page.clock.runFor(1000);
    await expect(copy).toHaveAttribute('data-copied');
    await page.clock.runFor(1500);
    await expect(copy).not.toHaveAttribute('data-copied');
  });

  test('a failed copy clears the tick and keeps its message', async ({ page }) => {
    const copy = page.getByRole('button', { name: 'Copy: pip install toolglot' });
    await copy.click();
    await expect(copy).toHaveAttribute('data-copied');
    await page.evaluate(() => (document.body.dataset.copyFails = 'yes'));
    await copy.click();
    await expect(copy).not.toHaveAttribute('data-copied');
    await page.clock.runFor(2500);
    await expect(page.getByText('Couldn’t copy.')).toBeAttached();
  });
});
