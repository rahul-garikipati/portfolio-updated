import { expect, test as base } from '@playwright/test';
import { projects, profile } from '../src/data/profile';

// Every browser test also fails on console errors, page errors or failed requests.
const test = base.extend<{ problems: string[] }>({
  problems: [
    async ({ page }, use) => {
      const problems: string[] = [];
      page.on('console', (m) => ['error', 'warning'].includes(m.type()) && problems.push(m.text()));
      page.on('pageerror', (e) => problems.push(e.message));
      page.on('response', (r) => r.status() >= 400 && problems.push(`${r.status()} ${r.url()}`));
      await use(problems);
      expect(problems).toEqual([]);
    },
    { auto: true },
  ],
});

test('navigation scrolls to each section and highlights it', async ({ page }) => {
  await page.setViewportSize({ width: 1366, height: 800 });
  await page.goto('/');
  const nav = page.getByRole('navigation', { name: 'Main' });
  for (const label of ['About', 'Projects', 'Skills', 'Training', 'Certifications', 'Education', 'Contact', 'Home']) {
    await nav.getByRole('link', { name: label, exact: true }).click();
    await expect(nav.getByRole('link', { name: label, exact: true })).toHaveAttribute('aria-current', 'location');
  }
});

test('theme toggles and persists', async ({ page }) => {
  await page.emulateMedia({ colorScheme: 'dark' });
  await page.goto('/');
  const html = page.locator('html');
  await expect(html).toHaveAttribute('data-theme', 'dark');
  await page.getByRole('button', { name: 'Switch to light theme' }).click();
  await expect(html).toHaveAttribute('data-theme', 'light');
  await page.reload();
  await expect(html).toHaveAttribute('data-theme', 'light');
});

test('resume downloads and matches the supplied file', async ({ page }) => {
  await page.goto('/');
  const [download] = await Promise.all([page.waitForEvent('download'), page.getByRole('link', { name: 'Download Resume' }).click()]);
  expect(download.suggestedFilename()).toBe('Rahul-Garikipati-Resume.pdf');
  expect(await download.failure()).toBeNull();
});

test('portrait loads and no placeholder metrics or phone number appear', async ({ page }) => {
  await page.goto('/');
  const image = page.getByRole('img', { name: /Rahul Garikipati smiling/ });
  await expect.poll(() => image.evaluate((i: HTMLImageElement) => i.naturalWidth)).toBeGreaterThan(0);
  for (const path of ['/', ...projects.map((p) => `/projects/${p.slug}`)]) {
    await page.goto(path);
    const text = await page.locator('body').innerText();
    expect(text).not.toMatch(/X%|X ms|9347226118|CGPA/);
  }
});

test('project filters', async ({ page }) => {
  await page.goto('/');
  const filters = page.getByRole('group', { name: 'Filter projects by domain' });
  const cards = page.locator('#projects article');
  for (const [filter, count] of [['Generative AI', 2], ['Machine Learning', 1], ['NLP', 1], ['Backend & Cloud', 2], ['All', 3]] as const) {
    await filters.getByRole('button', { name: filter }).click();
    await expect(cards).toHaveCount(count);
  }
});

for (const project of projects) {
  test(`case study: ${project.slug}`, async ({ page }) => {
    await page.goto('/');
    await page.getByRole('link', { name: `Read case study: ${project.short}` }).click();
    await expect(page.getByRole('heading', { level: 1 })).toHaveText(project.title);
    await expect.poll(() => page.evaluate(() => window.scrollY)).toBeLessThan(5);
    const flow = page.getByRole('list', { name: `${project.short} workflow` });
    await expect(flow.getByRole('button')).toHaveCount(project.workflow.length);
    for (const [i, node] of project.workflow.entries()) {
      await flow.getByRole('button').nth(i).click();
      await expect(page.getByText(node.detail)).toBeVisible();
    }
    await page.getByRole('button', { name: 'Run flow' }).click();
    await expect(page.getByRole('button', { name: 'Pause' })).toBeVisible();
    await page.getByRole('button', { name: new RegExp(project.layers[1].name) }).click();
    await expect(page.getByText(project.layers[1].details[0], { exact: true }).first()).toBeVisible();
    // No invented repository or demo buttons.
    await expect(page.getByRole('link', { name: /Repository|Live demo/ })).toHaveCount(0);
    await page.reload();
    await expect(page.getByRole('heading', { level: 1 })).toHaveText(project.title);
    await page.getByRole('link', { name: 'All projects' }).click();
    await expect(page.locator('#projects-title')).toBeInViewport();
  });
}

test('skills filter, evidence panel and domain explorer', async ({ page }) => {
  await page.goto('/');
  const skills = page.locator('#skills');
  await skills.getByRole('button', { name: 'Certified', exact: true }).click();
  await expect(skills.getByRole('button', { name: 'PyTorch' })).toBeDisabled();
  await skills.getByRole('button', { name: 'Java' }).click();
  await expect(page.getByTestId('skill-evidence')).toContainText('January 2024');
  await skills.getByRole('button', { name: 'NLP & Conversational AI' }).click();
  await expect(page.getByTestId('domain-panel')).toContainText('Hugging Face Transformers');
  await expect(page.getByTestId('domain-panel').getByRole('link')).toHaveCount(1);
});

test('training timeline and terminal', async ({ page }) => {
  await page.goto('/');
  await page.getByRole('button', { name: 'Dynamic programming' }).click();
  await expect(page.locator('#training')).toContainText('overlapping subproblems');
  const input = page.getByRole('textbox', { name: 'Terminal command' });
  const screen = page.getByRole('log', { name: 'Terminal output' });
  for (const [command, expected] of [['help', 'Commands:'], ['education', 'Sanskruti Global'], ['skills', 'LangGraph'], ['nope', 'command not found']]) {
    await input.fill(command);
    await input.press('Enter');
    await expect(screen).toContainText(expected);
  }
  await input.press('ArrowUp');
  await expect(input).toHaveValue('nope');
  await input.fill('open 2');
  await input.press('Enter');
  await expect(page).toHaveURL(/predictive-maintenance$/);
});

test('contact validation, draft and copy', async ({ page, context }) => {
  await context.grantPermissions(['clipboard-read', 'clipboard-write']);
  await page.goto('/#contact');
  await page.getByRole('button', { name: 'Compose email' }).click();
  await expect(page.getByText('Please enter your name.')).toBeVisible();
  await expect(page.getByLabel('Your name')).toBeFocused();
  await page.getByLabel('Your name').fill('Test Person');
  await page.getByLabel('Your email').fill('bad@address');
  await page.getByLabel('Message').fill('Hello, I would like to talk.');
  await page.getByRole('button', { name: 'Compose email' }).click();
  await expect(page.getByText('Please enter a valid email address.')).toBeVisible();
  await page.getByLabel('Your email').fill('test@example.com');
  await page.getByRole('button', { name: 'Compose email' }).click();
  await expect(page.getByRole('link', { name: 'compose it in Gmail' })).toHaveAttribute('href', /to=raahu235%40gmail\.com&su=/);
  await page.getByRole('button', { name: 'Copy email' }).click();
  await expect(page.getByRole('button', { name: 'Copied' })).toBeVisible();
  expect(await page.evaluate(() => navigator.clipboard.readText())).toBe(profile.email);
});

test('assistant answers from verified facts', async ({ page }) => {
  await page.goto('/');
  await page.getByRole('button', { name: 'Ask Rahul' }).click();
  const dialog = page.getByRole('dialog', { name: 'Ask Rahul assistant' });
  const input = dialog.getByRole('textbox', { name: 'Your question' });
  await expect(input).toBeFocused();
  const last = dialog.locator('[data-role="assistant"]').last();
  for (const [question, expected] of [
    ['What are Rahul’s technical skills?', /XGBoost/],
    ['Explain his RAG project.', /BM25/],
    ['What is his educational background?', /Lovely Professional University/],
    ['Which cloud technologies does he know?', /AWS/],
    ['How can I contact him?', /raahu235@gmail\.com/],
    ['Does he know Java?', /certified/],
    ['Does he know C++?', /C\+\+/],
    ['What is his phone number?', /isn't published/],
    ['Where did he intern?', /doesn't list any employment/],
    ['What accuracy did the model reach?', /No verified performance/],
    ['What is his CGPA?', /not displayed/],
    ['How do I reach him?', /raahu235/],
    ['What number of projects has he built?', /three featured projects/],
    ['Does he know Kubernetes?', /don't have verified information/],
  ] as const) {
    await input.fill(question);
    await input.press('Enter');
    await expect(last).toContainText(expected);
  }
  await input.press('Escape');
  await expect(dialog).toBeHidden();
});

test('mobile menu, back to top and keyboard skip link', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto('/');
  await page.keyboard.press('Tab');
  await expect(page.getByRole('link', { name: 'Skip to content' })).toBeFocused();
  await page.getByRole('button', { name: 'Open menu' }).click();
  await page.locator('#mobile-menu').getByRole('link', { name: 'Education' }).click();
  await expect(page.locator('#mobile-menu')).toBeHidden();
  await expect(page.locator('#education-title')).toBeInViewport();
  await page.getByRole('button', { name: 'Back to top' }).click();
  await expect.poll(() => page.evaluate(() => window.scrollY)).toBeLessThan(5);
});

test('no horizontal overflow or clipped controls at common widths', async ({ page }) => {
  test.setTimeout(90_000);
  for (const width of [320, 390, 768, 1024, 1280, 1440]) {
    await page.setViewportSize({ width, height: 900 });
    for (const path of ['/', ...projects.map((p) => `/projects/${p.slug}`)]) {
      await page.goto(path);
      await page.locator('main h1').waitFor();
      const overflow = await page.evaluate(() => {
        const limit = document.documentElement.clientWidth + 1;
        return [...document.querySelectorAll('main button, main a, main input, main h1, main h2, main h3, header button, header a')]
          .filter((el) => !el.closest('.marquee-wrap') && el.getBoundingClientRect().width > 1)
          .filter((el) => el.getBoundingClientRect().right > limit || (el.tagName === 'BUTTON' && el.scrollWidth > el.clientWidth + 1))
          .map((el) => el.textContent?.trim().slice(0, 40));
      });
      expect(overflow, `${path} at ${width}px`).toEqual([]);
      expect(await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth)).toBeLessThanOrEqual(0);
    }
  }
});

test('internal links and assets resolve; unknown routes show 404', async ({ page, request }) => {
  await page.goto('/');
  const local = await page.locator('a[href^="/"]').evaluateAll((links) => [...new Set(links.map((l) => l.getAttribute('href')!))]);
  for (const href of [...local, '/favicon.svg', '/og-image.jpg', '/apple-touch-icon.png', '/robots.txt']) {
    expect((await request.get(href)).ok(), href).toBe(true);
  }
  for (const id of local.filter((h) => h.startsWith('/#')).map((h) => h.slice(2))) await expect(page.locator(`#${id}`)).toHaveCount(1);
  await page.goto('/projects/does-not-exist');
  await expect(page.getByRole('heading', { name: 'That page doesn’t exist' })).toBeVisible();
});

test('reduced motion shows static typing text', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto('/');
  await expect(page.locator('#home')).toContainText('AI/ML · Generative AI · Multi-Agent Systems · Backend Development');
});
