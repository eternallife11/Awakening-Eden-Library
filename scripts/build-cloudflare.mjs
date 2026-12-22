import { cp, mkdir, readFile, readdir, rm, stat, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { createHash } from 'node:crypto';

const ROOT = typeof process !== 'undefined'
  ? process.cwd()
  : globalThis.__AWAKENING_EDEN_BUILD_ROOT__;
const BUILD_ENV = typeof process !== 'undefined'
  ? process.env
  : (globalThis.__AWAKENING_EDEN_BUILD_ENV__ || {});

if (!ROOT) {
  throw new Error('Could not determine the repository root for the public build.');
}

const OUT = path.join(ROOT, 'dist');
const MAX_FILE = 25 * 1024 * 1024; // Cloudflare Workers Static Assets per-file limit: 25 MiB.
const LEGACY_ORIGIN = 'https://awakening-eden-library.netlify.app';
const PUBLIC_ORIGIN = BUILD_ENV.AWAKENING_EDEN_PUBLIC_ORIGIN || '';
const PREMIUM_MARK = 'assets/brand/awakening-eden-mark-painted-192.webp';
const PREMIUM_LOGO = 'assets/brand/awakening-eden-logo-primary-700.webp';
const LEGACY_PUBLIC_IDENTITY = [
  'assets/brand/awakening-eden-mark-reversed.svg',
  'assets/brand/awakening-eden-mark-one-colour.svg',
  'assets/brand/awakening-eden-mark-primary.svg',
  'assets/illustrations/ae-logo-tree-heart.svg'
];
if (PUBLIC_ORIGIN && PUBLIC_ORIGIN !== 'https://awakeningeden.org') {
  throw new Error('Production origin must be exactly https://awakeningeden.org.');
}
// CI supplies Cloudflare's official test key. Staging otherwise embeds the
// public key of the isolated enquiry widget (the secret stays in Workers).
const TURNSTILE_SITE_KEY = BUILD_ENV.ENQUIRY_TURNSTILE_SITE_KEY || '0x4AAAAAAEPRpGQHyAWttNLs';

if (!TURNSTILE_SITE_KEY) {
  throw new Error('ENQUIRY_TURNSTILE_SITE_KEY is required to build the Cloudflare enquiry preview.');
}

if (!/^[A-Za-z0-9_-]{8,200}$/.test(TURNSTILE_SITE_KEY)) {
  throw new Error('ENQUIRY_TURNSTILE_SITE_KEY has an unexpected format.');
}

const excludedDirs = new Set([
  '.git', '.github', '.idea', '.vscode', '.wrangler',
  'node_modules', 'dist', 'docs', 'deliverables', 'scripts', 'tests', 'workers',
  'playwright-report', 'test-results', '.lighthouseci', 'lhci-reports'
]);

const excludedNames = new Set([
  '.gitignore', '.gitattributes', '.DS_Store',
  'netlify.toml', 'wrangler.toml', 'wrangler.jsonc', 'wrangler.production.jsonc',
  'package.json', 'package-lock.json', 'pnpm-lock.yaml', 'pnpm-workspace.yaml', 'yarn.lock',
  'playwright.config.mjs',
  '.lighthouserc.cjs',
  'AGENTS.md'
]);

const excludedPublicAssets = new Set([
  'assets/work-with-benjy/recent/luisa-sim-berrylicious-terrace-concept-v2.webp',
  // Preserve private/superseded client masters in source. Publish only the
  // owner-selected journey derivative with identifying property names removed.
  'assets/work-with-benjy/design-journeys/fionas-oasis-journey-overview.webp',
  'assets/work-with-benjy/design-journeys/fionas-oasis-design-process.webp',
  'assets/work-with-benjy/design-journeys/fionas-oasis-finished-concept.webp',
  // Superseded generated geometry: keep the repository masters for provenance,
  // but never copy them into a public Cloudflare artifact.
  'assets/film-previews/inner-worlds-outer-worlds.webp',
  'assets/hero/garden-of-harmony-benjy-sofia-1672.webp',
  'assets/dividers/flowing-suns-living-codes-divider-640.avif',
  'assets/dividers/flowing-suns-living-codes-divider-640.webp',
  'assets/dividers/flowing-suns-living-codes-divider-1280.avif',
  'assets/dividers/flowing-suns-living-codes-divider-1280.webp',
  'assets/dividers/flowing-suns-living-codes-divider-1600.avif',
  'assets/dividers/flowing-suns-living-codes-divider-1600.webp',
  // Legacy line-art identity files are kept in git for provenance only. Their
  // old public URLs are forced through _redirects to the premium painted mark.
  'assets/brand/awakening-eden-mark-reversed.svg',
  'assets/brand/awakening-eden-mark-one-colour.svg',
  'assets/brand/awakening-eden-mark-primary.svg',
  'assets/illustrations/ae-logo-tree-heart.svg'
]);

function shouldExclude(rel, isDir) {
  const parts = rel.split(path.sep);
  if (parts.some((part) => excludedDirs.has(part))) return true;
  if (!isDir && excludedPublicAssets.has(rel)) return true;
  const name = path.basename(rel);
  if (!isDir && excludedNames.has(name)) return true;
  if (!isDir && /^CLAUDE/i.test(name)) return true;
  if (!isDir && /\.(md|markdown|zip|psd|xcf|ai|sketch)$/i.test(name)) return true;
  if (!isDir && /\.txt$/i.test(name) && name !== 'robots.txt' && name !== 'ea56777892f87d87153dea0fbaf304ef.txt' && !/^assets\/fonts\/(caveat|cormorantgaramond|sourcesans3)-OFL\.txt$/.test(rel)) return true;
  return false;
}

let filesCopied = 0;
let bytesCopied = 0;

async function readRedirectRules() {
  const source = await readFile(path.join(ROOT, '_redirects'), 'utf8');
  return source
    .split(/\r?\n/)
    .map((line) => line.trim())
    .filter((line) => line && !line.startsWith('#'));
}

async function copyTree(srcDir, dstDir, relBase = '') {
  await mkdir(dstDir, { recursive: true });
  const entries = await readdir(srcDir, { withFileTypes: true });

  for (const entry of entries) {
    const rel = path.join(relBase, entry.name);
    if (shouldExclude(rel, entry.isDirectory())) continue;

    const src = path.join(srcDir, entry.name);
    const dst = path.join(dstDir, entry.name);

    if (entry.isDirectory()) {
      await copyTree(src, dst, rel);
      continue;
    }

    const info = await stat(src);
    if (info.size > MAX_FILE) {
      throw new Error(`Public asset exceeds Cloudflare's 25 MiB limit: ${rel} (${(info.size / 1024 / 1024).toFixed(1)} MiB)`);
    }

    await mkdir(path.dirname(dst), { recursive: true });
    await cp(src, dst);
    filesCopied += 1;
    bytesCopied += info.size;
  }
}

async function versionFinalHomepageRuntime() {
  const indexPath = path.join(OUT, 'index.html');
  const source = await readFile(indexPath, 'utf8');
  const currentNeedle = 'eden-v23.js?v=23.4';
  const versionedRuntime = 'eden-v23.js?v=2026-10-03.1';

  if (!source.includes(currentNeedle) && !source.includes(versionedRuntime)) {
    throw new Error('Could not safely version the final homepage runtime.');
  }

  await writeFile(indexPath, source.replace(currentNeedle, versionedRuntime));
}

async function bundleHomepageStyles() {
  const page = path.join(OUT, 'index.html');
  let html = await readFile(page, 'utf8');
  const links = [...html.matchAll(/<link\s+rel="stylesheet"\s+href="([^"?]+\.css)(?:\?[^" ]*)?"\s*>/g)];
  if (links.length < 2) throw new Error('Homepage stylesheet list changed; review bundling.');
  const sheets = [];
  for (const match of links) {
    const name = match[1];
    if (!/^eden-[a-z0-9-]+\.css$/.test(name)) throw new Error(`Unexpected homepage stylesheet: ${name}`);
    sheets.push(`/* ${name} */\n${await readFile(path.join(OUT, name), 'utf8')}`);
  }
  // Keep source order and root-relative asset resolution. A content hash prevents
  // an older immutable stylesheet from masking a released style change.
  const css = sheets.join('\n');
  const file = `eden-home-bundle-${createHash('sha256').update(css).digest('hex').slice(0, 12)}.css`;
  await writeFile(path.join(OUT, file), css);
  html = html.replace(links[0][0], `<link rel="stylesheet" href="${file}">`);
  for (const match of links.slice(1)) html = html.replace(match[0], '');
  await writeFile(page, html);
  filesCopied += 1;
  bytesCopied += Buffer.byteLength(css);
}

async function writeCloudflareRedirects() {
  const sourceRules = await readRedirectRules();
  const rules = [];

  for (const line of sourceRules) {
    // The protected source folders and rights-unconfirmed masters are not copied
    // into dist at all, so they naturally 404. Workers Static Assets does not
    // support Netlify's forced 404! rewrite syntax.
    if (/\s404!\s*$/.test(line)) continue;

    // Workers Static Assets supports redirects but not Netlify-style 200
    // rewrites. Canonical HTML aliases are generated below instead.
    if (/\s200!?\s*$/.test(line)) continue;

    // Cloudflare uses numeric redirect codes without Netlify's trailing force '!'.
    rules.push(line.replace(/\s(301|302|303|307|308)!\s*$/, ' $1'));
  }

  const header = [
    '# Generated by scripts/build-cloudflare.mjs',
    '# Internal docs/deliverables are excluded from dist and therefore naturally 404.',
    '# Keep canonical public routes below in source _redirects; Netlify force markers are removed here.',
    ''
  ].join('\n');

  await writeFile(path.join(OUT, '_redirects'), `${header}${rules.join('\n')}\n`);
}

async function writeCloudflareRouteAliases() {
  const sourceRules = await readRedirectRules();

  for (const line of sourceRules) {
    if (!/\s200!?\s*$/.test(line)) continue;

    const [sourceRoute, destination] = line.split(/\s+/);
    const isSimpleHtmlRewrite =
      sourceRoute?.startsWith('/') &&
      destination?.startsWith('/') &&
      destination.toLowerCase().endsWith('.html') &&
      !/[?*:#]/.test(sourceRoute) &&
      !sourceRoute.includes('..') &&
      !destination.includes('..');

    if (!isSimpleHtmlRewrite) {
      throw new Error(`Cannot convert Cloudflare 200 rewrite into a safe HTML alias: ${line}`);
    }

    const sourceFile = path.join(OUT, destination.slice(1));
    const aliasFile = path.join(OUT, `${sourceRoute.slice(1)}.html`);
    if (sourceFile === aliasFile) continue;

    const info = await stat(sourceFile);
    const existingAlias = await stat(aliasFile).catch(() => null);
    // macOS commonly uses a case-insensitive filesystem. A lower-case clean
    // route can therefore resolve to the mixed-case source file already copied
    // into dist; copying a file onto its own inode fails with ERR_FS_CP_EINVAL.
    if (existingAlias?.dev === info.dev && existingAlias?.ino === info.ino) {
      // The live host is case-sensitive even when the build filesystem is not.
      // Preserve the lower-case public route with a redirect to the real asset.
      await writeFile(path.join(OUT, '_redirects'), `${sourceRoute} ${destination.slice(0, -5)} 301\n`, { flag: 'a' });
      continue;
    }
    await mkdir(path.dirname(aliasFile), { recursive: true });
    await cp(sourceFile, aliasFile);
    filesCopied += 1;
    bytesCopied += info.size;
  }
}

async function writeCloudflareHeaders() {
  const sourceHeaders = await readFile(path.join(ROOT, '_headers'), 'utf8');
  const sourceRules = await readRedirectRules();
  const cleanHtmlRoutes = sourceRules
    .filter((line) => /\s200!?\s*$/.test(line))
    .map((line) => line.split(/\s+/)[0]);

  // Keep the future form origin permitted so activation remains a deliberate
  // content change. A CSP allowance does not load Turnstile by itself.
  const deploymentHeaders = sourceHeaders
    .replace("script-src 'self' ", "script-src 'self' https://challenges.cloudflare.com ")
    .replace("frame-src https://open.spotify.com;", "frame-src https://open.spotify.com https://challenges.cloudflare.com;");

  const additions = [
    '',
    '# Cloudflare Workers Static Assets preview safeguards.',
    '# Keep temporary workers.dev and version-preview hosts out of search indexes.',
    'https://:worker.:subdomain.workers.dev/*',
    '  X-Robots-Tag: noindex, nofollow',
    '',
    '# Clean HTML routes need the same browser-cache policy as direct *.html URLs.',
    '/',
    '  Cache-Control: no-cache, no-store, must-revalidate',
    ...cleanHtmlRoutes.flatMap((route) => [
      '',
      route,
      '  Cache-Control: no-cache, no-store, must-revalidate'
    ]),
    '',
    '/eden-enquiry.js',
    '  Cache-Control: public, max-age=31536000, immutable',
    ''
  ].join('\n');

  await writeFile(path.join(OUT, '_headers'), `${deploymentHeaders.trimEnd()}\n${additions}`);
}

async function prepareCloudflareEnquiryForm() {
  const formPath = path.join(OUT, 'work-with-benjy.html');
  const source = await readFile(formPath, 'utf8');
  const formNeedle = 'data-netlify="true" netlify-honeypot="bot-field" data-land-enquiry-form>';
  const consentNeedle = '          <button class="button button--primary form-submit" type="submit">Send to Benjy <span aria-hidden="true">→</span></button>';
  const bodyNeedle = '</body>';

  if (!source.includes(formNeedle) || !source.includes(consentNeedle) || !source.includes(bodyNeedle)) {
    throw new Error('Could not safely prepare the Cloudflare-only enquiry form.');
  }

  // The public page currently keeps this future form inside a hidden aside and
  // offers WhatsApp/email instead. Do not load Turnstile until a human review
  // explicitly activates the form and its production hostname is authorised.
  if (source.includes('<aside hidden aria-hidden="true">')) {
    return false;
  }

  // Production email delivery has not been configured or verified. Preserve the
  // questionnaire as a visitor-controlled draft until server delivery is enabled.
  if (PUBLIC_ORIGIN && BUILD_ENV.ENQUIRY_SERVER_DELIVERY !== 'verified') {
    const prepared = source
      .replace(formNeedle, 'data-netlify="true" netlify-honeypot="bot-field" data-land-enquiry-form data-enquiry-draft="regenerativeeden@gmail.com">')
      .replace('action="/work-with-benjy/thank-you"', 'action="/work-with-benjy#land-vision"')
      .replace(consentNeedle, '          <p class="enquiry-status" data-enquiry-status role="status" aria-live="polite" hidden></p>\n          <button class="button button--primary form-submit" type="submit">Prepare my enquiry <span aria-hidden="true">→</span></button>')
      .replace('Take 2–3 minutes. You do not need', 'Take 2–3 minutes to prepare an email you can review and send from your own email app. Nothing is sent automatically. You do not need')
      .replace(bodyNeedle, '  <script src="eden-enquiry.js?v=2026-10-25" defer></script>\n</body>');
    await writeFile(formPath, prepared);
    return false;
  }

  const turnstileMarkup = [
    '          <div class="enquiry-turnstile cf-turnstile" data-enquiry-turnstile',
    `               data-sitekey="${TURNSTILE_SITE_KEY}" data-action="enquiry" data-theme="light"`,
    '               data-response-field-name="turnstile-token"></div>',
    '          <p class="enquiry-status" data-enquiry-status role="status" aria-live="polite" hidden></p>'
  ].join('\n');

  const prepared = source
    .replace(
      formNeedle,
      'data-netlify="true" netlify-honeypot="bot-field" data-land-enquiry-form data-cloudflare-enquiry-endpoint="/api/enquiry">'
    )
    .replace(consentNeedle, `${turnstileMarkup}\n${consentNeedle}`)
    .replace(
      bodyNeedle,
      '  <script src="https://challenges.cloudflare.com/turnstile/v0/api.js" async defer></script>\n  <script src="eden-enquiry.js" defer></script>\n</body>'
    );

  await writeFile(formPath, prepared);
  return true;
}

function withOrganizationLogo(html) {
  const logoOrigin = 'https://awakeningeden.org';
  const logoUrl = `${logoOrigin}/${PREMIUM_LOGO}`;
  const scriptPattern = /<script([^>]*)type=["']application\/ld\+json["']([^>]*)>([\s\S]*?)<\/script>/gi;

  return html.replace(scriptPattern, (match, before, after, jsonText) => {
    try {
      const data = JSON.parse(jsonText);
      let changed = false;
      const visit = (node) => {
        if (Array.isArray(node)) {
          for (const item of node) visit(item);
          return;
        }
        if (!node || typeof node !== 'object') return;
        const rawType = node['@type'];
        const types = Array.isArray(rawType) ? rawType : [rawType];
        if (types.includes('Organization') && !node.logo) {
          node.logo = logoUrl;
          changed = true;
        }
        for (const value of Object.values(node)) visit(value);
      };
      visit(data);
      if (!changed) return match;
      return `<script${before}type="application/ld+json"${after}>\n${JSON.stringify(data, null, 2)}\n  </script>`;
    } catch {
      return match;
    }
  });
}

async function normalizePremiumBrandMetadata(dir) {
  for (const entry of await readdir(dir, { withFileTypes: true })) {
    const file = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      await normalizePremiumBrandMetadata(file);
      continue;
    }
    if (!/\.html$/i.test(entry.name)) continue;

    const source = await readFile(file, 'utf8');
    const normalized = withOrganizationLogo(source);
    if (normalized !== source) await writeFile(file, normalized);
  }

  const redirectRules = await readFile(path.join(OUT, '_redirects'), 'utf8');
  for (const legacy of LEGACY_PUBLIC_IDENTITY) {
    const expected = `/${legacy} /${PREMIUM_MARK} 302`;
    if (!redirectRules.includes(expected)) {
      throw new Error(`Public build is missing premium identity redirect: ${expected}`);
    }
    const leaked = await stat(path.join(OUT, legacy)).catch(() => null);
    if (leaked) throw new Error(`Legacy line-art identity leaked into public build: ${legacy}`);
  }
}

async function rewriteProductionOrigins(dir) {
  for (const entry of await readdir(dir, { withFileTypes: true })) {
    const file = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      await rewriteProductionOrigins(file);
      continue;
    }
    // PDFs and images are binary. Historic PDF links continue to work through
    // the Netlify fallback until those guides receive their next editorial pass.
    if (!/\.(?:html|xml|txt|css|js|json|webmanifest)$/i.test(entry.name)) continue;
    const source = await readFile(file, 'utf8');
    if (source.includes(LEGACY_ORIGIN)) {
      await writeFile(file, source.replaceAll(LEGACY_ORIGIN, PUBLIC_ORIGIN));
    }
  }
}

await rm(OUT, { recursive: true, force: true });
await copyTree(ROOT, OUT);
await versionFinalHomepageRuntime();
await prepareCloudflareEnquiryForm();
await writeCloudflareRedirects();
await writeCloudflareRouteAliases();
await writeCloudflareHeaders();
await normalizePremiumBrandMetadata(OUT);
if (PUBLIC_ORIGIN) await rewriteProductionOrigins(OUT);
await bundleHomepageStyles();

const indexPath = path.join(OUT, 'index.html');
const notFoundPath = path.join(OUT, '404.html');
await stat(indexPath);
await stat(notFoundPath);

console.log(`Cloudflare public build complete: ${filesCopied} files, ${(bytesCopied / 1024 / 1024).toFixed(1)} MiB`);
console.log('Excluded from deployment: docs/, deliverables/, legacy line-art identity assets, source ZIPs, markdown/internal prompts, repository/build tooling.');
console.log(`Public origin: ${PUBLIC_ORIGIN || 'staging preview (legacy canonical until domain cutover)'}`);
