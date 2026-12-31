import { mkdir } from 'node:fs/promises';
import path from 'node:path';
import { expect, test } from '@playwright/test';

const criticalRoutes = [
  '/',
  '/start-here',
  '/living-library',
  '/journey',
  '/work-with-us',
  '/work-with-benjy',
  '/partners',
  '/eden-designer',
  '/village-vision',
  '/village-research',
  '/heart',
  '/links'
];

const protectedRoutes = [
  '/docs/awakening-eden/README.md',
  '/workers/enquiry.mjs',
  '/deliverables/unserved-sources/orchard-before-dry-monoculture.webp',
  '/orchard-before-dry-monoculture.webp',
  '/orchard-after-abundant-green.webp'
];

const publicPdfs = [
  '/Awakening-Regeneration-Guide.pdf',
  '/Awakening_Eden_Regenerative_Film_Resource_Library.pdf'
];

test.beforeEach(async ({ page }) => {
  await page.route('https://challenges.cloudflare.com/turnstile/v0/api.js*', async (route) => {
    await route.fulfill({ contentType: 'text/javascript', body: '' });
  });
});

async function settleLazyImages(page) {
  await page.evaluate(async () => {
    const images = Array.from(document.images).filter((image) => !image.closest('[hidden]'));
    images.forEach((image) => {
      const source = image.currentSrc || image.src;
      image.loading = 'eager';
      image.removeAttribute('loading');
      if (image.hasAttribute('srcset')) {
        image.removeAttribute('srcset');
        image.removeAttribute('sizes');
        image.src = source;
      }
    });

    for (const image of images) {
      image.scrollIntoView({ block: 'center' });
      await new Promise((resolve) => setTimeout(resolve, 60));
      if (!image.complete) {
        await Promise.race([
          new Promise((resolve) => image.addEventListener('load', resolve, { once: true })),
          new Promise((resolve) => setTimeout(resolve, 3000))
        ]);
      }
    }

    await Promise.all(images.map((image) => Promise.race([
      image.decode().catch(() => {}),
      new Promise((resolve) => setTimeout(resolve, 5000))
    ])));

    window.scrollTo(0, 0);
  });
  await page.waitForTimeout(400);
}

for (const route of criticalRoutes) {
  test(`${route} loads cleanly without overflow or broken local assets`, async ({ page }) => {
    const consoleErrors = [];
    const failedLocalResponses = [];

    page.on('pageerror', (error) => consoleErrors.push(`pageerror: ${error.message}`));
    page.on('console', (message) => {
      const isResourceNoise = message.text().startsWith('Failed to load resource:');
      if (message.type() === 'error' && !isResourceNoise) consoleErrors.push(`console: ${message.text()}`);
    });
    page.on('response', (response) => {
      const url = new URL(response.url());
      if (url.origin === 'http://127.0.0.1:8787' && response.status() >= 400) {
        failedLocalResponses.push(`${response.status()} ${url.pathname}`);
      }
    });

    const response = await page.goto(route, { waitUntil: 'domcontentloaded' });
    expect(response, `No navigation response for ${route}`).not.toBeNull();
    expect(response.status(), `Unexpected status for ${route}`).toBe(200);
    await expect(page.locator('h1').first()).toBeVisible();
    await expect(page.locator('a[href]').first()).toBeVisible();

    await settleLazyImages(page);

    const layout = await page.evaluate(() => {
      const brokenImages = Array.from(document.images)
        .filter((image) => {
          const source = image.currentSrc || image.src;
          if (!source) return false;
          const url = new URL(source, document.baseURI);
          const rect = image.getBoundingClientRect();
          const visible = rect.width > 0 && rect.height > 0;
          return visible && url.origin === window.location.origin && (!image.complete || image.naturalWidth === 0);
        })
        .map((image) => image.getAttribute('src'));

      return {
        brokenImages,
        viewportWidth: window.innerWidth,
        documentWidth: document.documentElement.scrollWidth,
        bodyWidth: document.body.scrollWidth
      };
    });

    expect(layout.documentWidth, `Document overflow on ${route}`).toBeLessThanOrEqual(layout.viewportWidth + 1);
    expect(layout.bodyWidth, `Body overflow on ${route}`).toBeLessThanOrEqual(layout.viewportWidth + 1);
    expect(layout.brokenImages, `Broken local images on ${route}`).toEqual([]);
    expect(failedLocalResponses, `Failed local resources on ${route}`).toEqual([]);
    expect(consoleErrors, `Browser errors on ${route}`).toEqual([]);
  });
}

test('homepage exposes the final opening journey and approved visual choices', async ({ page }, testInfo) => {
  await page.goto('/', { waitUntil: 'domcontentloaded' });

  await expect(page.getByRole('heading', { level: 1, name: 'Awakening Eden' })).toBeVisible();
  await expect(page.locator('.home-together')).toHaveText('We love regenerating land, life & relationship.');
  await expect(page.locator('.hero-promise')).toContainText('already taking root within thousands of beautiful hearts like yours.');
  await expect(page.locator('.home-intro')).toContainText('We help people and projects restore soil, hold water');
  await expect(page.locator('.home-intro')).toContainText('Remembering our true nature.');
  await expect(page.locator('#to-the-brave-hearts')).toContainText('the wolves and the eagles');
  const philosophy = page.locator('#regenerative-interbeing');
  await expect(philosophy.getByRole('heading', {level:2})).toHaveText('We are life creating the conditions for more life to thrive.');
  await expect(philosophy.locator('a[href="/regenerate-together"]')).toBeVisible();
  await expect(page.locator('.home-circle-header picture img')).toHaveAttribute('src', /circle-of-belonging-painted-tree-home-oct23-1448\.webp/);
  await expect(page.locator('img[src$="circle-of-belonging-painted-tree-home-oct23-1448.webp"]')).toHaveCount(1);
  const headerOrder = await page.locator('#hero-title, .leaf-sounds, .home-doorways, .home-welcome, .home-intro, .home-invitation, .home-circle-header, .home-interbeing, .home-outcomes, .home-land-invite, .home-opening__harmonics').evaluateAll(nodes => nodes.map(node => node.getBoundingClientRect().top + scrollY));
  expect(headerOrder).toEqual([...headerOrder].sort((a,b)=>a-b));

  await expect(page.locator('main img[src$="-divider.svg"]')).toHaveCount(0);
  await expect(page.locator('.home-interbeing .painted-divider img')).toHaveAttribute('src', /celtic-tree-of-life\.webp/);

  const welcome = page.locator('.home-welcome');
  await expect(welcome.locator('img')).toHaveAttribute('src', /benjy-sofia-tree-planting-1280\.webp/);
  await expect(welcome).toContainText('Welcome, beautiful soul.');
  await expect(page.locator('img[src$="benjy-sofia-tree-planting-1280.webp"]')).toHaveCount(1);
  const openingActions = page.locator('.home-hero-doorways');
  await expect(openingActions.getByRole('heading', {name:'Choose the doorway that calls you.'})).toBeVisible();
  await expect(openingActions.locator('a[href="/start-here"]')).toContainText('principles of regenerative living, farming and agroforestry');
  await expect(openingActions.locator('a[href="/work-with-benjy"]')).toContainText('Online and on-land consulting');
  await expect(openingActions.locator('a.door-card')).toHaveCount(6);

  await expect(page.getByRole('heading', { level: 2, name: 'We are Benjy & Sofia.' })).toBeVisible();
  await expect(page.locator('.hero-manifesto')).toContainText('A more beautiful future begins when inner care becomes visible');
  const openingOrder = await page.evaluate(() => {
    const selectors = ['.home-opening', '.home-hero-doorways', '.home-opening__harmonics', '.home-founders-intro', '.hero-manifesto'];
    return selectors.map(selector => document.querySelector(selector).getBoundingClientRect().top + scrollY);
  });
  expect(openingOrder).toEqual([...openingOrder].sort((a, b) => a - b));
  // The doorway leads to Benjy; the land-support invitation explains the offer.
  await expect(page.locator('.home-land-invite').getByRole('link', {name:'Work with Benjy'})).toHaveAttribute('href','/work-with-benjy');
  await expect(page.locator('#hero-land-invitation')).toHaveCount(0);
  await expect(page.locator('.founders-welcome__portrait')).toHaveCount(0);

  const circle = page.locator('.home-circle-header');
  await expect(circle.locator('.exact-lotus-art > picture > img')).toHaveAttribute('src', /circle-of-belonging-painted-tree-home-oct23-1448\.webp/);
  await expect(circle.locator('.exact-lotus-art__lotus')).toHaveCount(0);
  await expect(circle.getByText('Our Vision · a New Earth centre & village', { exact: true })).toBeVisible();
  await expect(circle).toContainText('regenerative interbeing');
  await expect(circle).toContainText('still dreaming, planting and walking toward the land');

  const fourDoors = page.locator('.grow-section--oct03 .door-card');
  await expect(fourDoors).toHaveCount(6);
  await expect(fourDoors.nth(0)).toHaveAttribute('href', '/start-here');
  await expect(fourDoors.nth(1)).toHaveAttribute('href', '/living-library');
  await expect(fourDoors.nth(2)).toHaveAttribute('href', '/work-with-benjy');
  const lotusPositions = await page.locator('.door-card__lotus').evaluateAll(images => images.map(image => {
    const art = image.parentElement.getBoundingClientRect();
    const lotus = image.getBoundingClientRect();
    return {kind:image.classList.contains('door-card__lotus--library')?'library':'begin',x:(lotus.x+lotus.width/2-art.x)/art.width,y:(lotus.y+lotus.height/2-art.y)/art.height,aspect:art.width/art.height};
  }));
  const beginLotus = lotusPositions.find(position => position.kind === 'begin');
  const libraryLotus = lotusPositions.find(position => position.kind === 'library');
  expect(beginLotus.x).toBeCloseTo(.5127,2);
  const visible = (632/1160)/(4/5), offset = (1-visible)/2;
  expect(beginLotus.y).toBeCloseTo((.2672-offset)/visible,2);
  expect(libraryLotus.x).toBeCloseTo(.356,2);
  expect(libraryLotus.y).toBeCloseTo((.7103-offset)/visible,2);
  expect(beginLotus.aspect).toBeCloseTo(4/5,2);
  await expect(page.locator('.library-doorway .library-exact-lotus')).toHaveAttribute('src', /lotus-of-life-12-exact\.svg/);

  const fieldBanner = page.locator('.field-banner');
  await expect(fieldBanner.getByRole('heading', { name: /Co-creating a more beautiful Earth/ })).toBeVisible();
  await expect(fieldBanner.getByRole('link', { name: 'Explore ORIGIN' })).toHaveAttribute('href', 'https://ourorigin.earth/');
  await expect(fieldBanner.getByRole('link', { name: 'Explore the Biological Renaissance' })).toHaveAttribute('href', 'https://zachbushmd.com/pages/explore');

  const community = page.locator('#community');
  await expect(community.getByRole('link', { name: '@awakening_eden' })).toHaveAttribute('href', 'https://www.instagram.com/awakening_eden/');
  await expect(community.getByRole('link', { name: '@benjy_inspirit' })).toHaveAttribute('href', 'https://www.instagram.com/benjy_inspirit/');
  await expect(community.getByRole('link', { name: '@sofia_wildflower' })).toHaveAttribute('href', 'https://www.instagram.com/sofia_wildflower/');

  await expect(page.locator('#soundtrack')).toContainText('Songs for the Soil, Soul & Regenerative Hope');
  await mkdir('test-results/review', {recursive:true});
  await page.locator('.home-opening').screenshot({path:`test-results/review/home-opening-${testInfo.project.name}.png`});
  await page.locator('.hero-copy__body').screenshot({path:`test-results/review/home-intro-${testInfo.project.name}.png`});
  await page.locator('.home-hero-doorways').screenshot({path:`test-results/review/home-doorways-${testInfo.project.name}.png`});
  if (!testInfo.project.name.startsWith('mobile')) await page.setViewportSize({width:1440,height:1250});
  await page.evaluate(()=>window.scrollTo({top:0,behavior:'instant'}));
  await page.screenshot({path:`test-results/review/home-top-${testInfo.project.name}.png`});
});

test('Work with Benjy makes the practical offer and evidence clear', async ({ page }) => {
  await page.goto('/work-with-benjy', { waitUntil: 'domcontentloaded' });

  await expect(page.getByRole('heading', { level: 1, name: 'Regenerating Portugal' })).toBeVisible();
  await expect(page.locator('.vnext-hero')).toContainText('We follow the water');
  await expect(page.locator('.hero-positioning')).toContainText('From overwhelm to a clear plan. From a plan to co-creating a thriving landscape. Creating your Eden.');
  const outcomes = page.locator('.vnext-hero__landscape + .living-outcomes');
  await expect(outcomes.getByRole('heading')).toHaveText('Regenerative Interbeing');
  await expect(outcomes.locator('.roots-heart')).toHaveText('We are life creating the conditions for more life to thrive.');
  await expect(outcomes.locator('li > span')).toHaveText(['Healthy, living soil', 'Living water', 'Abundant, nourishing food', 'Thriving ecosystems', 'Connected, healthy, happy people']);
  await expect(outcomes.locator('li img')).toHaveCount(5);
  await expect(page.locator('main form')).toHaveCount(1);
  await expect(page.locator('.painted-divider img')).toHaveCount(2);
  // The Eden Designer rests off this page until Benjy says it is ready.
  await expect(page.locator('main a[href*="designer"]')).toHaveCount(0);
  await outcomes.locator('summary').click();
  await expect(outcomes.locator('dd').last()).toBeVisible();
  await outcomes.locator('summary').click();
  const firstSteps = page.locator('#get-clarity');
  await expect(firstSteps).toBeVisible();
  await expect(firstSteps.getByRole('heading', {name:'Get clarity & guidance'})).toBeVisible();
  await expect(firstSteps.locator('a[href="#land-vision"]')).toContainText('introductory call');
  await expect(page.locator('.vnext-hero__photo + .vnext-hero__landscape')).toContainText('Regenerating Portugal');
  await expect(page.locator('link[rel="preload"][href*="benjy-in-garden"]')).toHaveCount(0);
  expect(await page.evaluate(() => document.querySelector('.vnext-hero__copy .vnext-hero__lead').nextElementSibling.id)).toBe('who-we-love');
  await expect(page.locator('#who-we-love')).toContainText('We love working with regenerative earth stewards');
  const opening = page.locator('.vnext-hero');
  for (const price of ['€111', '€150']) {
    expect((await opening.innerText()).split(price).length - 1).toBe(1);
  }
  expect(await page.evaluate(() => {
    const top = sel => document.querySelector(sel).getBoundingClientRect().top;
    return ['#work-hero-title', '.hero-positioning', '#who-we-love', '#eden-price-overview-title', '#garden-evidence', '#illustrated-ideas']
      .every((sel, i, order) => !i || top(sel) > top(order[i-1]));
  })).toBe(true);
  await expect(page.locator('#start-together-title')).toHaveCount(0);
  await expect(page.locator('#start-here .eden-price-overview__card')).toHaveCount(2);
  await expect(page.locator('.sketch-welcome__action a')).toHaveCount(3);
  await expect(page.locator('.fieldstrip img')).toHaveCount(3);
  await expect(page.locator('#field-handpan')).toHaveJSProperty('paused', true);
  await expect(page.locator('#field-play')).toBeVisible();
  const journey = page.locator('#start-here');
  await expect(journey.locator('.package-sketch')).toHaveCount(0);
  await expect(journey.locator('a[href="#services"]')).toBeVisible();
  await expect(opening).not.toContainText(/920\s*067\s*347/);
  expect((await page.locator('head script[type="application/ld+json"]').allTextContents()).join('')).not.toContain('920067347');
  for (const outcome of await journey.locator('.eden-price-overview__outcome').all()) await expect(outcome).toBeVisible();
  for (const price of ['€111', '€150']) await expect(page.locator('#start-here')).toContainText(price);
  await expect(page.locator('#services .eden-offer-fit')).toHaveCount(5);
  for (const price of ['€250–650', '€1,500']) await expect(page.locator('#services')).toContainText(price);
  // Preserve all three original hero images, and verify the owner-approved opening gallery.
  await expect(page.locator('.vnext-hero img:not(.package-sketch):not(.sketch-welcome img):not(.meet-us img):not(#design-inspiration img):not(#illustrated-ideas img):not(#watch img):not(.fieldstrip img):not(.living-outcomes img):not(.painted-divider img)')).toHaveCount(3);
  const gallery = page.locator('#design-inspiration');
  await expect(gallery).toBeVisible();
  const galleryImages = page.locator('#illustrated-ideas .gallery-feature img, #illustrated-ideas .gallery-beds img');
  await expect(galleryImages).toHaveCount(5);
  const expectedArt = ['board_we-mimic-the-forest-800.webp', 'contour-olive-sketch.webp', 'garden-keyhole-800.webp', 'garden-round-800.webp', 'garden-radial-800.webp'];
  expect(await galleryImages.evaluateAll(images => images.map(img => img.getAttribute('src').split('/').pop()))).toEqual(expectedArt);
  for (const image of await galleryImages.all()) {
    await image.scrollIntoViewIfNeeded();
    await expect.poll(() => image.evaluate(img => img.complete && img.naturalWidth > 0)).toBe(true);
    await image.evaluate(img => img.decode());
  }
  const galleryIsBeforeFilms = await page.evaluate(() => Boolean(document.querySelector('#design-inspiration').compareDocumentPosition(document.querySelector('#from-the-land')) & Node.DOCUMENT_POSITION_FOLLOWING));
  expect(galleryIsBeforeFilms).toBe(true);
  expect(await page.evaluate(() => ['#who-we-love','.fieldstrip','.painted-divider','#get-clarity','#watch','#design-inspiration','#from-the-land','#illustrated-ideas'].every((sel,i,arr)=>i===0||Boolean(document.querySelector(arr[i-1]).compareDocumentPosition(document.querySelector(sel)) & Node.DOCUMENT_POSITION_FOLLOWING)))).toBe(true);
  await expect(firstSteps).toContainText('free 15–30 minute introductory call');
  await expect(gallery.getByRole('link', { name: /Explore all services/ })).toHaveAttribute('href', '#services');
  await expect(page.locator('.vnext-hero__photo figcaption blockquote p')).toHaveText('“We are the architects of the future, co-creating the New Earth, one living ecosystem at a time.”');
  const portfolio = page.locator('#quick-project-portfolio .ae-project-portfolio__card');
  await expect(portfolio).toHaveCount(3);
  await expect(portfolio.nth(0)).toContainText('Moinhos Retreat, Algarve');
  await expect(portfolio.nth(1)).toContainText('Design concept · Luísa & Sim');
  await expect(portfolio.nth(2)).toContainText('Adam & Sandra’s Family Oasis');
  const order = await page.evaluate(() => ['.vnext-hero', '#quick-project-portfolio', '#design-journey', '#services', '#land-vision', '#selected-work'].map(sel => document.querySelector(sel).getBoundingClientRect().top + scrollY));
  expect(order).toEqual([...order].sort((a, b) => a - b));
  await expect(page.locator('.eden-faq details')).toHaveCount(6);
  await expect(page.locator('#design-journey')).toContainText('Adam & Sandra’s Family Oasis');
  await expect(page.locator('#selected-work .eden-project-story')).toHaveCount(4);
  await expect(page.locator('#selected-work .eden-project-story').first()).toContainText('Moinhos');
  await expect(page.locator('#how-i-can-help')).toContainText('Paths, fences & beautiful outdoor spaces');
  await expect(page.locator('#services .vnext-offer')).toHaveCount(5);
  await expect(page.locator('#services')).toContainText('75-minute video call');
  for (const [id, price] of [['online-consulting','111'],['begin-on-the-land','150']]) {
    await journey.locator('a[href="#'+id+'"]').click();
    const offer = page.locator('#'+id);
    await expect(offer).toBeVisible();
    const chat = offer.locator('.vnext-offer__action a').first();
    await expect(chat).toContainText('WhatsApp Benjy · €'+price);
    const url = new URL(await chat.getAttribute('href'));
    expect(url.hostname).toBe('wa.me');
    expect(url.searchParams.get('text')).toContain('€'+price);
    await offer.locator('[data-enquiry-service]').click();
    await expect(page.locator('#enquiry-service')).toHaveValue(new RegExp(price));
  }
  await expect(page.locator('#start-here a[href="#begin-on-the-land"]')).toHaveCount(1);
  await expect(page.locator('#start-here a[href="#online-consulting"]')).toHaveCount(1);
  await expect(page.locator('.eden-offer-outcomes')).toHaveCount(5);
  await page.locator('#services .field-fold > summary').filter({ hasText: 'Whole-property master plan' }).click();
  await page.locator('#services [data-enquiry-service="Whole-Property Regenerative Design + Action Plan"]').click();
  await expect(page.locator('#enquiry-service')).toHaveValue('Whole-Property Regenerative Design + Action Plan');
  const photos = await page.locator('main figure img:not(.fieldstrip img):not(#design-inspiration img):not(#illustrated-ideas img):not(#garden-evidence img)').evaluateAll(nodes => nodes.map(n => n.getAttribute('src')));
  expect(new Set(photos).size).toBe(photos.length);
  const openingPhotos = await galleryImages.evaluateAll(nodes => nodes.map(n => n.getAttribute('src')));
  expect(new Set(openingPhotos).size).toBe(5);
  // Only the two deliberately repeated teaching visuals may overlap the existing portfolio.
  expect(openingPhotos.filter(src => photos.includes(src)).sort()).toEqual([
    'assets/partners/board_we-mimic-the-forest-800.webp',
    'assets/work-with-benjy/recent/contour-olive-sketch.webp'
  ].sort());
  await expect(page.locator('#recent-design')).toContainText('Proposed food-forest gardens beside the levada');
  await expect(page.locator('#workshops')).toContainText('Learn it with your hands in the soil');
  await expect(page.getByRole('link', { name: 'Explore the Living Library' })).toHaveAttribute('href', '/living-library');

  const form = page.locator('form[data-land-enquiry-form]');
  await expect(form).toBeVisible();
  await expect(form).toHaveAttribute('data-netlify', 'true');
  await expect(form).toHaveAttribute('action', '/work-with-benjy/thank-you');
  await expect(form).toHaveAttribute('data-cloudflare-enquiry-endpoint', '/api/enquiry');
  await expect(page.locator('[data-enquiry-turnstile]')).toHaveCount(1);
  await expect(page.locator('header .brand img')).toHaveAttribute('src', 'assets/brand/awakening-eden-mark-painted-192.webp');
  await expect(page.locator('footer .footer-brand img')).toHaveAttribute('src', 'assets/brand/awakening-eden-mark-painted-192.webp');
});

test('Tree of Life closing, boat memory and starter path are visible', async ({ page }, testInfo) => {
  await page.goto('/');
  const closing = page.locator('.final-blessing');
  await expect(closing.getByRole('heading', { name: /Rooted in Love/ })).toBeVisible();
  await closing.scrollIntoViewIfNeeded();
  await expect.poll(() => closing.locator('.final-blessing__painting').evaluate(img => img.naturalWidth)).toBeGreaterThan(0);
  await expect(closing.locator('.final-blessing__painting')).toHaveAttribute('src', /welcome-home-benjy-sofia-rooted-lotus-v34-1536\.webp/);
  await expect(closing.locator('.final-blessing__lotus')).toHaveCount(0);
  await mkdir('test-results/review', { recursive: true });
  await closing.screenshot({ path: `test-results/review/tree-of-life-closing-${testInfo.project.name}.png` });
  await page.goto('/journey');
  await page.locator('.journey-moments__boat').scrollIntoViewIfNeeded();
  await expect.poll(() => page.locator('.journey-moments__boat img').evaluate(img => img.naturalWidth)).toBeGreaterThan(0);
  await page.goto('/Awakening-Regeneration.html');
  await expect(page.locator('.guide-starter-path__grid article')).toHaveCount(3);
  await expect(page.locator('.guide-starter-path')).toContainText('In preparation');
});

test('Old collaboration route leads to one clear service page', async ({ page }) => {
  const response = await page.goto('/work-with-us', { waitUntil: 'domcontentloaded' });
  expect(response.status()).toBe(200);
  await expect(page).toHaveURL(/\/work-with-benjy\/?$/);
  await expect(page.getByRole('heading', { level: 1, name: 'Regenerating Portugal' })).toBeVisible();
  await page.goto('/village-homes', { waitUntil: 'domcontentloaded' });
  await expect(page.locator('body')).toContainText('future village');
});

// Count what a visitor can actually see. A stale immutable stylesheet once
// displayed hidden cards, so DOM attributes alone are not enough here.
const renderedLibraryCards = (page) => page.locator('.resource-card').evaluateAll(
  (cards) => cards.filter((card) => getComputedStyle(card).display !== 'none').length
);

test('Living Library search turns a large collection into a calm, useful doorway', async ({ page }) => {
  await page.goto('/living-library', { waitUntil: 'domcontentloaded' });

  const search = page.getByRole('searchbox', { name: 'Search Living Library resources' });
  const status = page.locator('.library-search__status');
  const cards = page.locator('.resource-card');

  await expect(search).toBeVisible();
  await expect(page.getByRole('navigation', { name: 'Popular Living Library pathways' })).toBeVisible();

  const cardCount = await cards.count();
  expect(cardCount).toBeGreaterThan(50);
  // The total also counts featured links without their own card, once each.
  const total = Number((await status.textContent()).match(/Browse (\d+) curated/)[1]);
  expect(total).toBeGreaterThanOrEqual(cardCount);

  await search.fill('Fukuoka');
  await expect(page.getByRole('heading', { level: 3, name: 'The One-Straw Revolution' })).toBeVisible();
  await expect(status).toContainText('Showing');
  await expect(page.locator('.resource-card:not([hidden])')).toHaveCount(1);
  expect(await renderedLibraryCards(page)).toBe(1);

  await search.fill('a-resource-that-does-not-exist-eden');
  await expect(status).toContainText('No direct match yet');
  await expect(page.locator('.resource-card:not([hidden])')).toHaveCount(0);
  expect(await renderedLibraryCards(page)).toBe(0);

  await page.getByRole('link', { name: 'Expand Perspective', exact: true }).click();
  await expect(search).toHaveValue('');
  await expect(page.locator('#films')).toBeVisible();

  await search.fill('Fukuoka');
  await search.press('Escape');
  await expect(search).toHaveValue('');
  await expect(status).toContainText(`Browse ${total} curated resources`);
  expect(await renderedLibraryCards(page)).toBe(cardCount);

  // Featured links in the networks list are searchable, and Hydropunk is found by name.
  await search.fill('hydropunk');
  await expect(page.locator('#hydropunk')).toBeVisible();
  await expect(page.locator('#change-platforms .path-card:not([hidden])').first()).toContainText('Hydropunk');
  await expect(page.locator('#change-platforms .path-card:not([hidden])')).toHaveCount(1);
  await search.fill('Aluna');
  await expect(page.locator('#change-platforms .path-card:not([hidden])')).toHaveCount(1);
  await expect(status).toContainText('Showing');
  await search.press('Escape');
  await expect(page.locator('#change-platforms .path-card[hidden]')).toHaveCount(0);

  // The topic bar sits directly under search and the four pathways, before the long lists.
  const barTop = await page.locator('.quicknav').evaluate((node) => node.getBoundingClientRect().top + window.scrollY);
  const networksTop = await page.locator('#change-platforms').evaluate((node) => node.getBoundingClientRect().top + window.scrollY);
  expect(barTop).toBeLessThan(networksTop);
});

test('Living Library field-guide routes open their intended guide pages', async ({ page }) => {
  const guides = [
    ['/thriving-in-these-times', 'Thriving in These Times'],
    ['/7-first-steps-regenerate-your-land', 'Regenerate Your'],
    ['/abundant-edge-index', 'The Abundant Edge'],
    ['/small-scale-regenerative-farm-playbook', 'Small-Scale Regenerative Farm Playbook']
  ];

  for (const [route, expectedText] of guides) {
    await page.goto(route, { waitUntil: 'domcontentloaded' });
    await expect(page).toHaveURL(new RegExp(`${route}$`, 'i'));
    await expect(page.locator('h1')).toContainText(expectedText);
  }
});

test('future pathways are honest, connected and lightly surfaced', async ({ page }) => {
  await page.goto('/', { waitUntil: 'domcontentloaded' });
  const paths = page.locator('.future-paths');
  // The Eden Designer rests off the homepage until Benjy says it is ready.
  await expect(page.locator('main a[href*="designer"]')).toHaveCount(0);
  await expect(paths.getByRole('link', { name: /Affordable regenerative village vision/ })).toHaveAttribute('href', '/village-vision');
  await expect(paths.getByRole('link', { name: /Village research garden/ })).toHaveAttribute('href', '/village-research');

  await page.goto('/eden-designer', { waitUntil: 'domcontentloaded' });
  await expect(page.getByText('Public beta · free · please help us test it', { exact: true })).toBeVisible();
  const beta = page.getByRole('link', { name: 'Try the Eden Designer beta' });
  await expect(beta).toHaveAttribute('href', 'https://designer.awakeningeden.org/');
  await expect(beta).toHaveAttribute('target', '_blank');
  await expect(page.locator('#help-us-test')).toContainText('Please help us test and improve it.');
  for (const guide of ['winter', 'rain', 'roads']) {
    await expect(page.locator(`#help-us-test a[href="https://designer.awakeningeden.org/#/guides/${guide}"]`)).toHaveCount(1);
  }
  await expect(page.locator('a[href*="emergentagent"]')).toHaveCount(0);
  await expect(page.getByText('Clarity without false certainty.', { exact: true })).toBeVisible();

  await page.goto('/village-vision', { waitUntil: 'domcontentloaded' });
  await expect(page.getByText('Future vision · not yet a physical village', { exact: true })).toBeVisible();
  await expect(page.getByText(/No final village site, legal structure, planning permission/)).toBeVisible();

  await page.goto('/village-research', { waitUntil: 'domcontentloaded' });
  await expect(page.getByText('Research scaffold · growing openly', { exact: true })).toBeVisible();
  await expect(page.getByRole('heading', { name: 'Seven shelves before a site or offer.' })).toBeVisible();
});

test('Work with Benjy exposes implementation guidance at its direct anchor', async ({ page }) => {
  await page.goto('/work-with-benjy#implementation', { waitUntil: 'domcontentloaded' });
  const implementation = page.locator('#implementation');
  await expect(implementation.getByRole('heading', { name: 'Hands in the soil, together' })).toBeVisible();
  await implementation.locator('summary').click();
  await expect(implementation).toContainText('Project coordination, talking with contractors');
});

test('partnership page exposes the referral pathway and current service ladder', async ({ page }) => {
  await page.goto('/partners?ref=Maria%20Silva');
  await expect(page.locator('h1')).toHaveText('What could your land become?');
  await expect(page.locator('.quinta-intro')).toContainText('15–30 minute');
  await expect(page.locator('#walk')).toContainText('hour’s drive');
  await expect(page.locator('#online')).toContainText('Introductory winter price');
  await expect(page.locator('#services')).not.toContainText('€450');
  for (const price of ['€250–650', '€1,500', '€45–55', '€25–35']) {
    await expect(page.locator('#deeper-support')).toContainText(price);
  }

  const schema = JSON.parse(await page.locator('script[type="application/ld+json"]').first().textContent());
  const offers = schema['@graph'].find(entry => entry['@type'] === 'Service').offers;
  expect(offers).toHaveLength(3);
  expect(offers[2].priceSpecification).toMatchObject({ minPrice: 250, maxPrice: 650, priceCurrency: 'EUR' });
  for (const [index, id, price] of [[0, 'walk', '150'], [1, 'online', '111']]) {
    expect(offers[index]).toMatchObject({ price, priceCurrency: 'EUR', url: 'https://awakeningeden.org/partners#' + id });
    await expect(page.locator('#' + id + ' h3')).toContainText('€' + price);
    await expect(page.locator('#' + id + ' a[data-land-contact]')).toContainText('€' + price);
  }
  const contact = new URL(await page.locator('.quinta-intro [data-land-contact]').getAttribute('href'));
  expect(contact.pathname).toBe('/351920067347');
  expect(contact.searchParams.get('text')).toContain('Who referred you? Maria Silva');
  const welcomeContact = new URL(await page.locator('.sketch-welcome [data-land-contact]').getAttribute('href'));
  expect(welcomeContact.searchParams.get('text')).toContain('Who referred you? Maria Silva');
  await page.getByRole('link', { name: /Refer a client/ }).click();
  await expect(page).toHaveURL(/#agents$/);
  await expect(page.locator('#agents li')).toHaveCount(4);
  await expect(page.locator('#home-builders li')).toHaveCount(4);
  await expect(page.locator('#home-builders a[data-land-contact]')).toHaveAttribute('href', /^https:\/\/wa\.me\/351920067347\?text=/);
  await page.evaluate(() => Object.defineProperty(navigator, 'clipboard', {
    value: { writeText: async text => { window.copied = text; } }
  }));
  for (const lang of ['en', 'pt']) {
    await page.locator('[data-copy="message-' + lang + '"]').click();
    const message = await page.evaluate(() => window.copied);
    expect(message).toContain(lang === 'pt' ? '150 €' : '€150');
    expect(message).toContain(lang === 'pt' ? '111 €' : '€111');
    expect(message).toContain((lang === 'pt' ? '/partners-pt' : '/partners') + '?ref=Maria+Silva');
  }
  await expect(page.locator('#questions summary')).toHaveCount(7);
  await expect(page.locator('#questions a[href="#deeper-support"]')).toHaveText('land management and project coordination');
  const question = page.locator('#questions summary').first();
  await question.press('Enter');
  await expect(page.locator('#questions details[open]')).toHaveCount(1);
  await question.press('Enter');
  await expect(page.locator('#questions details[open]')).toHaveCount(0);
  const films = page.locator('#see-the-work');
  await expect(films.locator('.field-films figure, .more-films figure')).toHaveCount(5);
  await expect(films.locator('video[preload="none"]:not([muted])[playsinline][poster]')).toHaveCount(4);
  expect(await films.locator('figure:has(video)').evaluateAll(cards => cards.map(card => card.id)))
    .toEqual(['melides', 'lesson-mulch', 'lesson-mini-swales', 'lesson-living-soil']);
  await expect(films.locator('details')).toHaveCount(0);
  await expect(page.locator('#family-quinta .land-story__steps > li')).toHaveCount(4);
  await expect(page.locator('#family-quinta')).toContainText('water still races along the compacted machine tracks');
  await expect(page.locator('#family-quinta details')).toHaveCount(0);
  await expect(page.locator('#outcomes figure > figcaption')).toHaveCount(3);
  const sticky = page.locator('.mobile-contact');
  await page.evaluate(() => window.scrollTo({ top: 0, behavior: 'instant' }));
  await expect(sticky).toBeHidden();
  if ((page.viewportSize()?.width ?? 1440) <= 768) {
    await page.locator('#family-quinta').scrollIntoViewIfNeeded();
    await expect(sticky).toBeVisible();
  }
  await expect(page.locator('footer')).toHaveCount(1);
  await expect(page.locator('.botanical-divider img')).toHaveAttribute('srcset', /05-seed-water-roots.*720w, .*05-seed-water-roots.*1440w/);
  await expect(page.locator('#family-quinta h2')).toHaveText('A Family Quinta, Brought Back to Life');
  await expect(page.locator('main')).not.toContainText(/Adam|Sandra|Luísa/);
  await expect(page.locator('main img[src*="luisa-sim"]')).toHaveCount(0);
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
  await page.goto('/work-with-benjy');
  await expect(page.locator('.eden-price-overview__price').nth(0)).toHaveText('€111');
  await expect(page.locator('.eden-price-overview__price').nth(1)).toHaveText('€150');
});

test('partners preserve language, referral and section, with a full teaching portrait', async ({ page }) => {
  await page.goto('/partners?ref=Ana%20Silva#agents');
  await page.locator('.languages [lang="pt-PT"]').click();
  await expect(page).toHaveURL(/partners-pt\?ref=Ana\+Silva#agents$/);
  await expect(page.locator('html')).toHaveAttribute('lang', 'pt-PT');
  await expect(page.locator('h1')).toHaveText('O que pode nascer no seu terreno?');
  await expect(page.locator('.languages [aria-current]')).toHaveText('Português');
  await expect(page.locator('#walk img')).toHaveCSS('object-fit', 'contain');
  await expect(page.locator('#online img')).toHaveCSS('object-fit', 'contain');
  const message = new URL(await page.locator('#walk [data-land-contact]').getAttribute('href')).searchParams.get('text');
  expect(message).toContain('150 €');
  expect(message).toContain('Quem recomendou? Ana Silva');
  await expect(page.locator('#message-pt')).toContainText('/partners-pt?ref=Ana+Silva');
  await expect(page.locator('#collaborate')).toContainText('agosto');
  await page.locator('.languages [lang="en"]').click();
  await expect(page).toHaveURL(/partners\?ref=Ana\+Silva#agents$/);
  await page.goto('/partners-pt');
  await expect(page.locator('#walk [data-land-contact]')).not.toHaveAttribute('href', /Quem/);
  for (const label of await page.locator('.languages a').all()) {
    await expect(label).toHaveCSS('white-space', 'nowrap');
  }
  await expect(page.locator('#gardens img:visible')).toHaveCount(3);
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
});

test('partners and Work with Benjy display the forest cross-section and enlarge illustrations', async ({ page }) => {
  for (const path of ['/partners', '/partners-pt', '/work-with-benjy']) {
    await page.goto(path);
    const pt = path === '/partners-pt';
    const work = path === '/work-with-benjy';
    const price = page.locator(work ? '#focused-roadmap' : '#deeper-support summary');
    await expect(price).toContainText(pt ? '250–650 €' : '€250–650');
    await expect(page.locator('main')).not.toContainText('€450');
    await expect(page.locator('main img[src*="board_we-mimic"]')).toHaveCount(work ? 2 : 1);
    if (work) {
      await expect(page.locator('#illustrated-ideas img[src*="board_we-mimic"]')).toBeVisible();
      await expect(page.locator('#illustrated-ideas .gallery-beds img')).toHaveCount(3);
      await page.locator('#quick-project-portfolio .field-fold > summary').click();
      await expect(page.locator('#we-mimic-the-forest img')).toBeVisible();
    }
    if (!work) {
      await expect(page.locator('.quinta-intro #we-mimic-the-forest img')).toBeVisible();
      await expect(page.locator('.quinta-intro #gardens img:visible')).toHaveCount(3);
    }
    const dialog = page.getByRole('dialog');
    if (!work) {
      // Reopen before the previous native close event has been delivered.
      const src = await page.locator('#gardens a.enlarge').evaluateAll(async ([first, second]) => {
        first.click();
        const viewer = document.querySelector('dialog.board-lightbox');
        const closed = new Promise(resolve => viewer.addEventListener('close', resolve, { once: true }));
        viewer.close();
        second.click();
        await closed;
        return viewer.querySelector('img')?.src;
      });
      expect(src).toContain('garden-round-1600.webp');
      await page.keyboard.press('Escape');
    }
    const previews = page.locator('#we-mimic-the-forest a.enlarge, #gardens a.enlarge');
    await expect(previews).toHaveCount(work ? 1 : 4);
    for (const preview of await previews.all()) {
      await preview.press('Enter');
      await expect(dialog).toBeVisible();
      const full = dialog.locator('img');
      await expect(full).toHaveAttribute('src', new URL(await preview.getAttribute('href'), page.url()).href);
      await full.evaluate(image => image.decode());
      await expect(dialog.getByRole('button', { name: pt ? 'Fechar' : 'Close' })).toBeFocused();
      await page.keyboard.press('Escape');
      await expect(preview).toBeFocused();
    }
  }
});

test('partners and Work with Benjy show the contour site and proposed planting separately', async ({ page }) => {
  for (const path of ['/partners', '/partners-pt', '/work-with-benjy']) {
    await page.goto(path);
    const study = page.locator('#contour-forest');
    await expect(study.locator('img')).toHaveCount(2);
    await expect(study.locator('figcaption').first()).toHaveText(/Site photograph|Fotografia/);
    await expect(study.locator('figcaption').last()).toHaveText(/Illustration|Ilustração/);
    await expect(study.locator('a img')).toHaveAttribute('src', path === '/work-with-benjy' ? /contour-olive-sketch/ : /contour-food-forest-concept-v2/);
    await study.locator('a img').scrollIntoViewIfNeeded();
    await study.locator('img').evaluateAll(images => Promise.all(images.map(image => { image.loading = 'eager'; return image.decode(); })));
  }
});

test('partner media and QR handouts resolve and each story uses distinct images', async ({ page, request }) => {
  await page.goto('/partners');
  for (const link of await page.locator('#agents [download]').all()) {
    const response = await request.get('/' + await link.getAttribute('href'));
    expect(response.status()).toBe(200);
    expect(response.headers()['content-type']).toMatch(/application\/pdf|image\/jpeg/);
  }
  const sources = await page.locator('main img').evaluateAll(images => images.map(image => image.src));
  expect(new Set(sources).size).toBe(sources.length);
  await page.evaluate(() => Promise.all([...document.images].map(image => {
    image.loading = 'eager';
    return image.decode();
  })));
});

test('real project gallery and illustrative concepts respect the owner-approved page order', async ({ page }) => {
  const expectedConcepts = ["assets/partners/garden-syntropic-market-concept-1200.webp","assets/partners/garden-living-sanctuary-concept-1200.webp"];
  const expectedPartner = ["assets/work-with-us/gallery/casa-oasis-garden-detail.jpg","assets/projects-benjy-created/benjy-finished-deep-raised-bed-960w.webp","assets/work-with-us/gallery/moinhos-citrus-gardens.jpg","assets/projects-benjy-created/benjy-thriving-mulched-kitchen-garden-960w.webp"];
  const expectedWork = ["assets/work-with-benjy/projects/moinhos-process/benjy-working-orange-tree-640.webp","assets/projects-benjy-created/benjy-pumpkin-tomato-flower-polyculture-480w.webp","assets/work-with-benjy/gallery/cairns-syntropic-research.jpeg","assets/work-with-benjy/projects/moinhos-process/04-planted-mulched-640.webp","assets/work-with-us/gallery/moinhos-citrus-gardens.jpg","assets/projects-benjy-created/benjy-thriving-mulched-kitchen-garden-960w.webp","assets/work-with-us/gallery/casa-oasis-garden-detail.jpg","assets/photos/living-story/pool-garden-context-1280.webp","assets/projects-benjy-created/benjy-finished-deep-raised-bed-960w.webp"];
  for (const path of ['/work-with-benjy', '/partners', '/partners-pt']) {
    await page.goto(path);
    const work = path === '/work-with-benjy';
    const pt = path === '/partners-pt';
    const gallery = page.locator('#garden-evidence');
    const concepts = page.locator(work ? '#illustrated-ideas .garden-concepts' : '#garden-evidence .garden-concepts');
    const real = gallery.locator('.garden-real');
    await expect(gallery).toHaveCount(1);
    await expect(gallery).toBeVisible();
    await expect(concepts.locator('img')).toHaveCount(2);
    await expect(real.locator('img')).toHaveCount(work ? 6 : 4);
    await expect(concepts).toContainText(pt ? 'Conceito ilustrado' : 'Illustrated concept');
    await expect(real).toContainText(pt ? 'Projeto real' : 'Real project');
    if (work) {
      expect(await page.locator('.fieldstrip img').evaluateAll(nodes=>nodes.map(n=>n.getAttribute('src'))))
        .toEqual([expectedWork[0],expectedWork[1],expectedWork[7]]);
    }
    for (const [container, expected] of [[concepts,expectedConcepts],[real,work?expectedWork.filter((_,i)=>![0,1,7].includes(i)):expectedPartner]]) {
      const sources = await container.locator('img').evaluateAll(images => images.map(img => img.getAttribute('src')));
      expect(sources).toEqual(expected);
      expect(new Set(sources).size).toBe(expected.length);
      for (const image of await container.locator('img').all()) {
        await image.scrollIntoViewIfNeeded();
        await expect.poll(() => image.evaluate(img => img.complete && img.naturalWidth > 0)).toBe(true);
        await image.evaluate(img => img.decode());
        expect(await image.getAttribute('alt')).toBeTruthy();
      }
      for (const [i, link] of (await container.locator('figure a').all()).entries()) {
        await expect(link).toHaveAttribute('href', expected[i]);
        await expect(link).toHaveAttribute('target', '_blank');
      }
    }
    const order = await page.evaluate(({work}) => {
      const gallery = document.querySelector('#garden-evidence');
      const after = (first, second) => Boolean(first.compareDocumentPosition(second) & Node.DOCUMENT_POSITION_FOLLOWING);
      if (work) {
        const opening = document.querySelector('#design-inspiration');
        return opening.contains(gallery)
          && after(gallery, opening.querySelector('.gallery-next'))
          && after(document.querySelector('#who-we-love'), document.querySelector('#get-clarity'))
          && after(document.querySelector('#eden-price-overview-title'), gallery)
          && after(gallery, document.querySelector('#garden-outcomes'))
          && ['#from-the-land', '#illustrated-ideas', '#services'].every(sel => after(gallery, document.querySelector(sel)))
          && after(document.querySelector('#from-the-land'),document.querySelector('#illustrated-ideas'))
          && after(document.querySelector('#lesson-mulch'),document.querySelector('#lesson-mini-swales'));
      }
      return ['#services', '#see-the-work'].every(sel => after(document.querySelector(sel), gallery));
    }, {work});
    expect(order).toBe(true);
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
  }
});

test('public PDFs remain reachable', async ({ request }) => {
  for (const route of publicPdfs) {
    const response = await request.get(route);
    expect(response.status(), `Unexpected status for ${route}`).toBe(200);
    expect(response.headers()['content-type'], `Unexpected content type for ${route}`).toContain('application/pdf');
  }
});

test('protected sources and rights-unconfirmed images stay unavailable', async ({ request }) => {
  for (const route of protectedRoutes) {
    const response = await request.get(route);
    expect(response.status(), `Protected path became public: ${route}`).toBe(404);
    expect(await response.text()).not.toContain('AWAKENING_EDEN_CANONICAL_KNOWLEDGE_MAP');
  }
});

for (const reviewPage of [
  { route: '/', name: 'homepage' },
  { route: '/living-library', name: 'living-library' },
  { route: '/start-here', name: 'start-here' },
  { route: '/work-with-benjy', name: 'work-with-benjy' },
  { route: '/work-with-us', name: 'work-with-us' },
  { route: '/partners', name: 'partners' },
  { route: '/eden-designer', name: 'eden-designer' },
  { route: '/village-vision', name: 'village-vision' },
  { route: '/village-research', name: 'village-research' }
]) {
  test(`capture ${reviewPage.name} review screenshot`, async ({ page }, testInfo) => {
    test.setTimeout(120_000);
    await page.goto(reviewPage.route, { waitUntil: 'domcontentloaded' });
    if (reviewPage.name === 'work-with-benjy' && testInfo.project.name === 'desktop-chromium') {
      await page.setViewportSize({ width: 1180, height: 1000 });
    }
    await settleLazyImages(page);
    const reviewDirectory = path.join('test-results', 'review', testInfo.project.name);
    await mkdir(reviewDirectory, { recursive: true });
    await page.screenshot({
      path: path.join(reviewDirectory, `${reviewPage.name}.png`),
      fullPage: true
    });
    if (reviewPage.name === 'homepage') {
      await page.locator('.home-circle-header').screenshot({
        path: path.join(reviewDirectory, 'homepage-circle-of-belonging.png')
      });
      await page.locator('.grow-section--oct03').screenshot({
        path: path.join(reviewDirectory, 'homepage-botanical-doors.png')
      });
      await page.locator('.library-doorway').screenshot({
        path: path.join(reviewDirectory, 'homepage-living-library-doorway.png')
      });
    }
    if (reviewPage.name === 'start-here') {
      await page.locator('.eden-field-proof').screenshot({ path: path.join(reviewDirectory, 'start-here-real-project-photos.png') });
      await page.locator('.eden-orchard-comparison').screenshot({ path: path.join(reviewDirectory, 'start-here-regeneration-comparison.png') });
      await page.locator('.eden-grow-with-us').screenshot({ path: path.join(reviewDirectory, 'start-here-founder-invitations.png') });
    }
    if (reviewPage.name === 'living-library') {
      await page.locator('.library-art-hero').screenshot({
        path: path.join(reviewDirectory, 'living-library-header.png')
      });
    }
    if (reviewPage.name === 'village-vision') {
      await page.locator('.future-hero__art').screenshot({
        path: path.join(reviewDirectory, 'village-vision-artwork.png')
      });
      await page.locator('.village-oct03').screenshot({
        path: path.join(reviewDirectory, 'village-vision-community-roots.png')
      });
    }
  });
}

test('Start Here keeps field evidence distinct from design concepts and exposes both founder pathways', async ({ page, request }) => {
  await page.goto('/start-here', { waitUntil: 'domcontentloaded' });
  await expect(page.getByRole('heading', { name: 'The land teaches us where to begin.' })).toBeVisible();
  await expect(page.locator('.eden-field-proof__photo')).toHaveCount(2);
  await expect(page.locator('.eden-field-proof__photo img')).toHaveCount(2);
  await expect(page.locator('.eden-orchard-comparison__grid article')).toHaveCount(4);
  await expect(page.locator('.eden-orchard-comparison img')).toBeVisible();
  await expect(page.locator('.eden-field-proof')).toContainText('not matched before-and-after views');
  await expect(page.locator('.eden-orchard-comparison')).toContainText('not a survey or engineering drawing');
  await expect(page.locator('.eden-grow-with-us').getByRole('link', { name: /Explore Regenerative Land Support/ })).toHaveAttribute('href', '/work-with-benjy');
  await expect(page.locator('.land-invite').getByRole('link', { name: /Work with Benjy/ })).toHaveAttribute('href', '/work-with-benjy');
  await expect(page.getByRole('link', { name: /Read the guide online/ }).first()).toHaveAttribute('href', '#contents');
  await expect(page.locator('.guide-begins')).toContainText('The online guide begins here');
  await expect(page.locator('.opening-letter')).toContainText('It is our journey and our offering');
  await expect(page.locator('.opening-letter').getByRole('heading', {name:'Our story: From hustle and separation to interbeing'})).toBeVisible();
  await expect(page.locator('.opening-letter')).toContainText('PR and communications');
  await expect(page.locator('.opening-letter')).toContainText('industrial mechanic');
  await expect(page.locator('.opening-letter')).toContainText('Ulysses butterflies');
  await expect(page.locator('.opening-letter').getByRole('heading', {name:'With gratitude: the roots beneath this guide'})).toBeVisible();
  await expect(page.locator('.interbeing-contrast li')).toHaveCount(12);
  await expect(page.getByRole('link', { name: /Meet Sofia · Yoga/ })).toHaveAttribute('href', '/sofia');
  for (const board of ['13-living-orchard-relationships-v2', '09-regenerative-engine-v2']) {
    for (const variant of ['', '-portrait']) {
      const diagram = await request.get(`/assets/educational-boards/${board}${variant}.svg`);
      expect(diagram.status()).toBe(200);
      expect(diagram.headers()['content-type']).toContain('image/svg+xml');
    }
  }
  // Two retired diagrams remain on disk for rollback but must not render on this guide.
  for (const retired of ['10-living-soil-sponge-water-v2', '12-biomass-loop-v2']) {
    await expect(page.locator(`img[src*="${retired}"], source[srcset*="${retired}"]`)).toHaveCount(0);
  }
  for (const [file, width, height] of [
    ['guide-water-one-rain-two-landscapes-v2.webp', 1440, 811],
    ['guide-power-of-pruning-and-biomass.webp', 1440, 810]
  ]) {
    const route = `/assets/guide-one/${file}`;
    const response = await request.get(route);
    expect(response.status()).toBe(200);
    expect(response.headers()['content-type']).toContain('image/webp');
    const image = page.locator(`img[src="assets/guide-one/${file}"]`);
    await expect(image).toHaveCount(1);
    const details = page.locator('details.board-details').filter({ has: image });
    await details.locator('summary').click();
    await expect(details).toHaveAttribute('open', '');
    await image.scrollIntoViewIfNeeded();
    await expect.poll(() => image.evaluate(img => [img.naturalWidth, img.naturalHeight])).toEqual([width, height]);
    await expect(image).toHaveCSS('object-fit', 'contain');
    const trigger = details.locator('.board-zoom').filter({ has: image });
    await expect(trigger).toHaveAttribute('aria-haspopup', 'dialog');
    await trigger.click();
    await expect(page.locator('.board-lightbox')).toBeVisible();
    await expect(page.locator('.board-lightbox img')).toHaveAttribute('src', new RegExp(file.replace('.', '\\.')));
    await page.locator('.board-lightbox__close').click();
    await expect(page.locator('.board-lightbox')).not.toBeVisible();
    await expect.poll(() => page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth)).toBeLessThanOrEqual(1);
    await details.locator('summary').click();
  }
  await expect(page.locator('.board-details').filter({ hasText: 'what a percentage point of water really means' })).toContainText('30,000');
  await expect(page.locator('.board-details').filter({ hasText: 'the power of selective pruning and biomass' })).toContainText('In Mediterranean summers, biomass is also fuel');
  // Phones receive the portrait board, so labels stay readable without sideways scrolling.
  if ((page.viewportSize()?.width ?? 1440) <= 640) {
    const board = page.locator('.eden-orchard-comparison img');
    await board.scrollIntoViewIfNeeded(); // lazy-loaded: currentSrc is empty until it loads
    await expect.poll(() => board.evaluate((img) => img.currentSrc)).toContain('-portrait.svg');
  }
  await expect(page.locator('.eden-grow-with-us__card')).toHaveCount(2);
});

test('Living Library has a direct, human invitation to work with Benjy', async ({ page }) => {
  await page.goto('/living-library', { waitUntil: 'domcontentloaded' });
  const pathways = page.locator('.library-founders__next');
  await expect(pathways.getByRole('link', { name: /Explore Regenerative Land Support/ })).toHaveAttribute('href', '/work-with-benjy');
  await expect(pathways.getByRole('link', { name: /Meet Sofia/ })).toHaveAttribute('href', '/sofia');
});

test('Homepage introduces Benjy’s land support near the beginning with one clear button', async ({ page }) => {
  await page.goto('/', { waitUntil: 'domcontentloaded' });
  const invite = page.locator('.home-land-invite');
  await expect(invite.getByRole('heading', { name: 'Have land you’d love to bring to life?' })).toBeVisible();
  await expect(invite.getByRole('link', { name: 'Work with Benjy', exact: true })).toHaveAttribute('href', '/work-with-benjy');
  // The five topics are supporting text, not links to sections that do not exist.
  await expect(invite.locator('.home-land-invite__topics li')).toHaveCount(5);
  await expect(invite.locator('.home-land-invite__topics a')).toHaveCount(0);
  // The village vision comes first now; the land invitation follows the five outcomes.
  const inviteTop = await invite.evaluate((node) => node.getBoundingClientRect().top + window.scrollY);
  const outcomesTop = await page.locator('.home-outcomes').evaluate((node) => node.getBoundingClientRect().top + window.scrollY);
  expect(inviteTop).toBeGreaterThan(outcomesTop);
});


test('Living Library favoured films and communities are easy to find, with linked official previews', async ({page}) => {
  await page.goto('/living-library', {waitUntil:'domcontentloaded'});
  const favorites = page.locator('#films-favorites');
  await expect(favorites.getByRole('heading', {name:'Regenerative empowerment films'})).toBeVisible();
  expect(await favorites.locator('h4').allTextContents()).toEqual(['Kiss the Ground','Cowspiracy','The Biggest Little Farm','Farmer’s Footprint: Regeneration – The Beginning','Common Ground','Groundswell (2026)','The Economics of Eating','How to Live on Earth','The Eternal Song']);
  await expect(favorites.locator('#film-groundswell .film-preview-link')).toHaveAttribute('href','https://www.youtube.com/watch?v=yjd6Sylmukc');
  await expect(favorites.locator('#film-economics-eating .film-preview-link')).toHaveAttribute('href','https://www.youtube.com/watch?v=2WdGvF9zXf8');
  await expect(favorites.locator('#film-economics-eating .film-btn')).toHaveAttribute('href','https://www.localfutures.org/films/the-economics-of-eating/');
  await expect(page.locator('.library-start__more a[href="#film-economics-eating"]')).toBeVisible();
  await expect(favorites.locator('#film-earth img')).toHaveAttribute('src', /how-to-live-on-earth-official.jpg/);
  await expect(page.locator('#films-platforms').getByRole('heading',{name:'Films For Action'})).toBeVisible();
  const search = page.getByRole('searchbox',{name:'Search Living Library resources'});
  await search.fill('The Economics of Eating');
  await expect(page.locator('#film-economics-eating')).toBeVisible();
  await expect(page.locator('#film-eternal')).toBeHidden();
  await search.fill('The Eternal Song');
  await expect(page.locator('#film-eternal')).toBeVisible();
  await expect(page.locator('#films-earth')).toBeHidden();
  await search.press('Escape');
  await expect(page.locator('#village-foundations').getByRole('heading',{name:'Portuguese Bar · find a lawyer'})).toBeVisible();
  await expect(page.locator('#regeneration-examples').getByRole('heading',{name:'Mulloon Institute · Australia'})).toBeVisible();
});

for (const [route, title] of [
  ['/work-with-benjy', 'Bringing your land back to life.'],
  ['/partners', 'Bringing your land back to life.'],
  ['/partners-pt', 'Devolver a vida à sua terra.']
]) {
  test(`${route} opens with the hand-sketched welcome before the page heading`, async ({ page }) => {
    await page.goto(route, { waitUntil: 'load' });
    const welcome = page.locator('.sketch-welcome');
    await expect(welcome.getByText(title, { exact: true })).toBeVisible();
    await expect.poll(() => welcome.locator('> img').evaluate((img) => img.complete && img.naturalWidth)).toBeGreaterThan(0);
    const box = await page.evaluate(() => {
      const img = document.querySelector('.sketch-welcome > img').getBoundingClientRect();
      return { centre: img.left + img.width / 2, half: document.documentElement.clientWidth / 2, before: img.top < document.querySelector('h1').getBoundingClientRect().top, overflow: document.documentElement.scrollWidth - innerWidth };
    });
    expect(Math.abs(box.centre - box.half)).toBeLessThan(3);
    expect(box.before).toBe(true);
    expect(box.overflow).toBeLessThanOrEqual(1);
  });
}

test('Work with Benjy offers WhatsApp in the welcome, and phones show Benjy teaching next', async ({ page }) => {
  await page.goto('/work-with-benjy', { waitUntil: 'load' });
  await expect(page.locator('.sketch-welcome').getByRole('link', { name: 'WhatsApp Benjy' })).toHaveAttribute('href', /^https:\/\/wa\.me\/351920067347/);
  if ((page.viewportSize()?.width ?? 1440) <= 768) {
    expect(await page.evaluate(() => {
      const top = (sel) => document.querySelector(sel).getBoundingClientRect().top;
      return top('.sketch-welcome') < top('.vnext-hero__photo') && top('.vnext-hero__photo') < top('#work-hero-title');
    })).toBe(true);
  }
});
