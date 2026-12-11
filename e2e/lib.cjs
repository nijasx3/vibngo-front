// Utilitaires de test de bout en bout : sert le build web (dist/) et pilote Chrome via Playwright.
const { chromium } = require(process.env.PLAYWRIGHT_PATH || 'playwright');
const http = require('http'), fs = require('fs'), path = require('path');
const mime = { '.html': 'text/html', '.js': 'text/javascript', '.png': 'image/png', '.jpg': 'image/jpeg', '.webp': 'image/webp', '.ttf': 'font/ttf', '.ico': 'image/x-icon', '.json': 'application/json' };
exports.serve = (root, port = 4173) => new Promise((res) => {
  const srv = http.createServer((q, r) => { const p = decodeURIComponent(q.url.split('?')[0]); let f = path.join(root, p); if (!fs.existsSync(f) || fs.statSync(f).isDirectory()) f = path.join(root, 'index.html'); r.setHeader('content-type', mime[path.extname(f)] || 'application/octet-stream'); fs.createReadStream(f).pipe(r); }).listen(port, () => res(srv));
});
exports.launch = async (url = 'http://localhost:4173/') => {
  const b = await chromium.launch({ executablePath: process.env.CHROME || undefined, args: ['--no-sandbox'] });
  const ctx = await b.newContext({ viewport: { width: 393, height: 852 }, deviceScaleFactor: 1 });
  const p = await ctx.newPage(); const errs = [];
  p.on('pageerror', (e) => errs.push('PAGEERROR ' + e.message));
  p.on('console', (m) => { if (['error', 'warning'].includes(m.type())) errs.push(m.type() + ': ' + m.text().slice(0, 240)); });
  await p.goto(url);
  const api = {
    b, p, errs,
    go: async (to) => { await p.evaluate((x) => window.__go(x), to); await p.waitForTimeout(250); },
    btn: (t) => p.locator('[role=button],[role=link],[role=tab]').filter({ hasText: t }),
    click: async (t) => { await p.locator('[role=button],[role=link],[role=tab]').filter({ hasText: t }).first().click(); await p.waitForTimeout(150); },
    tid: (id) => p.locator(`[data-testid="${id}"]`),
    body: async () => p.locator('body').innerText(),
    shot: (name) => p.screenshot({ path: `/home/claude/rn/shots/${name}.png` }),
    signup: async (name = 'Louis') => {
      await p.waitForSelector('text=Créer un compte');
      await api.click('Créer un compte');
      await p.fill('input[aria-label=Pseudo]', name);
      await p.locator('[role=button]:has-text("Continuer"), [role=button]:has-text("Créer")').last().click().catch(() => {});
    },
  };
  return api;
};
