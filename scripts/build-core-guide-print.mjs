// Run from the repository root after pnpm install and playwright install chromium.
import { chromium } from '@playwright/test';
import { readFile, stat } from 'node:fs/promises';
import { resolve, extname, sep } from 'node:path';

const origin = 'https://awakeningeden.org';
const root = process.cwd();
const browser = await chromium.launch();
try {
  const page = await browser.newPage({viewport: {width: 840, height: 1100}});
  const types = {'.css':'text/css', '.svg':'image/svg+xml', '.webp':'image/webp', '.woff2':'font/woff2', '.jpg':'image/jpeg', '.png':'image/png'};
  await page.route('**/*', async route => {
    const url = new URL(route.request().url());
    if (url.origin !== origin) return route.abort();
    const path = resolve(root, '.' + decodeURIComponent(url.pathname));
    if (!path.startsWith(root + sep)) return route.abort();
    if (url.pathname === '/start-here') {
      const html = await readFile('Awakening-Regeneration.html', 'utf8');
      return route.fulfill({contentType:'text/html', body:html.replace(/<script\b[^>]*>[\s\S]*?<\/script>/gi,'')});
    }
    try {
      await route.fulfill({contentType: types[extname(path)], body: await readFile(path)});
    } catch { await route.abort(); }
  });
  await page.goto(origin + '/start-here', {waitUntil:'domcontentloaded'});
  await page.evaluate(workHtml => {
    const main = document.querySelector('main');
    const challenge = document.querySelector('.ec-challenge');
    if (challenge && !main.contains(challenge)) main.append(challenge);
    document.body.replaceChildren(main);
    document.querySelectorAll('link[rel=stylesheet],style').forEach(el => el.remove());
    const fonts = document.createElement('link');
    Object.assign(fonts, {rel:'stylesheet', href:'/eden-fonts.css'});
    document.head.append(fonts);
    main.querySelectorAll('.guide-controls,.guide-edge,.guide-hero-art__corner,.guide-starter-path,.guide-meta,.chapter-nav,.community-row,[aria-hidden=true],button:not(:has(img))').forEach(el => el.remove());
    for (const detail of main.querySelectorAll('details')) {
      detail.open = true;
      const group = document.createElement('div');
      group.append(...detail.childNodes);
      detail.replaceWith(group);
    }
    for (const picture of main.querySelectorAll('picture')) picture.replaceWith(picture.querySelector('img'));
    const work = new DOMParser().parseFromString(workHtml,'text/html');
    const examples = document.createElement('section');
    examples.className = 'examples';
    examples.innerHTML = '<p class="chapter-kicker">Design notebook · Central Portugal</p><h2>From field observations to a design</h2>';
    for (const card of work.querySelectorAll('#design-journey .design-journey__card')) {
      const fig = card.querySelector('figure');
      const heading = card.querySelector('h3');
      if (!fig || !heading) continue;
      const entry = document.createElement('article');
      entry.append(heading.cloneNode(true),fig.cloneNode(true));
      const note = card.querySelector('.design-journey__note');
      if(note) entry.append(note.cloneNode(true));
      examples.append(entry);
    }
    if (examples.querySelectorAll('figure').length < 2) throw Error('Expected two published design examples');
    main.querySelector('#field-journey').after(examples);
    for (const img of main.querySelectorAll('img')) {img.loading='eager'; img.removeAttribute('srcset');}
    for (const a of main.querySelectorAll('a[href]')) a.href = new URL(a.getAttribute('href'), location.href).href;
    const version = document.createElement('p');
    version.className='credit'; version.textContent='Benjy & Sofia · Awakening Eden · November 2026 field edition';
    main.querySelector('.guide-masthead').append(version);
  }, await readFile('work-with-benjy.html','utf8'));
  await page.addStyleTag({content: await readFile('scripts/core-guide-print.css','utf8')});
  await page.evaluate(async () => {
    await document.fonts.ready;
    await Promise.all(Array.from(document.images, async img => {
      await img.decode();
      if(!img.naturalWidth) throw Error(img.src);
      if (/\.svg(?:\?|$)/i.test(img.src)) return;
      const scale = Math.min(1, 1650/Math.max(img.naturalWidth,img.naturalHeight));
      const canvas = document.createElement('canvas');
      canvas.width = Math.round(img.naturalWidth*scale);
      canvas.height = Math.round(img.naturalHeight*scale);
      const context = canvas.getContext('2d');
      context.fillStyle = '#ffffff';
      context.fillRect(0,0,canvas.width,canvas.height);
      context.drawImage(img,0,0,canvas.width,canvas.height);
      img.src = canvas.toDataURL('image/jpeg',0.87);
      await img.decode();
    }));
  });
  const file = process.argv[2] || 'Awakening-Regeneration-Guide.pdf';
  await page.pdf({path:file, format:'A4', printBackground:true, tagged:true, outline:true, displayHeaderFooter:true,
    margin:{top:'16mm',bottom:'19mm',left:'17mm',right:'17mm'}, headerTemplate:'<span></span>',
    footerTemplate:'<div style="width:100%;margin:0 17mm;border-top:1px solid #adc0ac;padding-top:5px;font:9px sans-serif;color:#415348;display:flex;justify-content:space-between"><span>AWAKENING EDEN · LIVING GUIDE 01</span><span class="pageNumber"></span></div>'});
  if ((await stat(file)).size >= 25*1024*1024) throw Error('PDF exceeds the public asset limit');
} finally { await browser.close(); }
