import AxeBuilder from '@axe-core/playwright';
import { expect, test } from '@playwright/test';

const pages = [
  { path: '/', h1: 'Drop us a problem.' },
  { path: '/services/', h1: 'Start with what hurts.' },
  { path: '/lab/', h1: 'Find out before you pay.' },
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

test('the mistakes calculator follows its sliders', async ({ page }) => {
  await page.goto('/');
  await page.getByRole('slider', { name: /out of 100/ }).fill('90');
  await expect(page.locator('[data-tally-mistakes]')).toHaveText('200');
  await expect(page.locator('[data-tally-hours]')).toHaveText('180');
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

test('the lab exercise misses the line, replies to either choice and can restart', async ({
  page,
}) => {
  await page.goto('/lab/');
  const run = page.getByRole('button', { name: 'Lock it in and run the test' });
  for (const [choice, reply] of [
    ['That’s close enough', 'so it can’t move'],
    ['Keep my line', 'you’d fit in here'],
  ]) {
    await page.getByRole('slider').fill('80');
    await run.click();
    await expect(page.getByText('It got 77. You said 80.')).toBeVisible();
    await page.getByRole('button', { name: choice }).click();
    await expect(page.getByText(reply)).toBeVisible();
    await page.getByRole('button', { name: 'Try it again' }).click();
    await expect(run).toBeVisible();
  }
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

test('the headline figures sit on the first screen and link to their sources', async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto('/');
  const figures = page.getByRole('list', { name: 'Why we test first' });
  await expect(figures).toBeInViewport({ ratio: 1 });
  await expect(figures.getByRole('link', { name: 'Deloitte, 2026' })).toHaveAttribute(
    'href',
    /deloitte\.com/,
  );
  await expect(figures.getByRole('link', { name: 'Gartner, 2025' })).toHaveAttribute(
    'href',
    /gartner\.com/,
  );
});
