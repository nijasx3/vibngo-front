// Parcours d'inscription puis capture de tous les écrans (contrôle visuel).
process.env.PLAYWRIGHT_PATH ||= '/opt/npm-tools/node_modules/playwright'; process.env.CHROME ||= '/usr/bin/google-chrome';
const { serve, launch } = require('./lib.cjs');
const ROUTES = process.argv.slice(2);
(async () => {
  const srv = await serve(__dirname + '/../dist'); const t = await launch(); const { p } = t;
  await t.click('Créer un compte'); await p.fill('input[aria-label=Pseudo]', 'Louis'); await t.click('Créer mon compte');
  await p.waitForSelector('text=Ton profil voyageur'); await t.click('Commencer');
  const ans = 'ABCDDCBAABCD'.split('');
  for (let i = 0; i < 12; i++) { await p.waitForSelector(`text=Question ${i + 1} sur 12`); await p.locator('[role=button]').filter({ hasText: new RegExp('^' + ans[i]) }).first().click(); await p.waitForTimeout(450); }
  await p.waitForSelector('text=Quels pays'); await t.click('Italie'); await t.shot('t-countries'); await t.click('Voir mon profil');
  await p.waitForSelector('[data-testid=profile-name]', { timeout: 8000 }); await t.shot('t-result');
  await t.click('Voir les recommandations'); await p.waitForTimeout(300); await t.shot('t-destinations');
  await t.tid('dest-rome').click(); await t.click('Voir mon itinéraire'); await p.waitForTimeout(500); await t.shot('t-prepare');
  await p.waitForURL(() => true); await p.waitForSelector('[data-testid=validate]', { timeout: 12000 }); await t.shot('t-proposal');
  await t.tid('validate').click(); await p.waitForSelector('[data-testid=saved-title]'); await t.shot('t-saved');
  for (const r of ROUTES) { await t.go(r); await p.waitForTimeout(300); await t.shot('r' + r.replace(/[\/?=&]/g, '_')); }
  console.log(t.errs.slice(0, 20).join('\n'));
  await t.b.close(); srv.close();
})().catch((e) => { console.error(e); process.exit(1); });
