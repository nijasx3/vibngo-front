// Parcours fonctionnels (6 flux de test utilisateur + retours techlead) sur le build web react-native-web.
process.env.PLAYWRIGHT_PATH ||= '/opt/npm-tools/node_modules/playwright'; process.env.CHROME ||= '/usr/bin/google-chrome';
const { serve, launch } = require('./lib.cjs');
let ok = 0, ko = 0;
const check = (name, cond) => { cond ? ok++ : ko++; console.log((cond ? 'OK  ' : 'KO  ') + name); };
(async () => {
  const srv = await serve(__dirname + '/../dist'); const t = await launch(); const { p } = t;
  const has = async (txt) => (await t.body()).includes(txt);
  const wait = (txt, ms = 8000) => p.waitForSelector(`text=${txt}`, { timeout: ms }).then(() => true).catch(() => false);
  // Flux 1 : inscription + questionnaire + profil
  await t.click('Créer un compte'); await p.fill('input[aria-label=Pseudo]', 'Louis'); await t.click('Créer mon compte');
  await p.waitForSelector('text=Ton profil voyageur'); await t.click('Commencer');
  const ans = 'ABCDDCBAABCD'.split('');
  for (let i = 0; i < 12; i++) { await p.waitForSelector(`text=Question ${i + 1} sur 12`); await p.locator('[role=button]').filter({ hasText: new RegExp('^' + ans[i]) }).first().click(); await p.waitForTimeout(450); }
  await p.waitForSelector('text=Quels pays'); await t.click('Italie'); await t.click('Voir mon profil');
  check('F1 profil voyageur affiché', await wait('Ton profil', 10000) || await t.tid('profile-name').count() > 0);
  await t.click('Voir les recommandations'); await t.tid('dest-rome').click(); await t.click('Voir mon itinéraire');
  await p.waitForSelector('[data-testid=validate]', { timeout: 15000 }); await t.tid('validate').click(); await p.waitForSelector('[data-testid=saved-title]');
  check('Itinéraire Vibi enregistré', true);
  // Home + menus ⋮ (techlead)
  await t.go('/home'); await p.waitForTimeout(500);
  await t.go('/trip');
  check('Trip : menus ⋮ présents', await t.tid('stop-menu').count() > 0);
  await t.tid('stop-menu').first().click(); await p.waitForTimeout(250);
  check('Menu : Changer / Reporter / Retarder', (await has('Changer l’activité')) && (await has('Reporter')) && (await has('Retarder')));
  await t.tid('menu-delay').click(); await p.waitForTimeout(300);
  check('Retarder → Modifier l’activité', await has('Modifier l’activité'));
  await t.go('/home');
  // Flux 3 : paramètres
  await t.go('/settings');
  check('Paramètres : outils de test retirés', !(await has('Outils de test')) && !(await has('Charger un voyage')));
  check('Paramètres : image profil voyageur', await t.tid('traveler-image').count() > 0);
  await t.tid('acc-privacy').click(); await t.click('Géolocalisation').catch(() => {});
  check('Paramètres : accordéon ouvert (géoloc)', await has('Géolocalisation'));
  await t.tid('acc-notif').click(); check('Paramètres : notifications', await has('Événements à proximité'));
  // Création : critères
  await t.go('/create'); await p.waitForTimeout(300);
  check('Création : liste de critères', (await has('Créer un voyage')) && (await has('Villes intermédiaires')) && (await has('Participants')));
  await t.tid('crit-budget').click(); await p.fill('[data-testid=budget-amount]', '1800'); await t.tid('save-budget').click(); await p.waitForTimeout(250);
  check('Budget enregistré', await has('Maximum 1 800'));
  await t.tid('crit-travelers').click(); await t.tid('children-plus').click(); await t.tid('validate-travelers').click(); await p.waitForTimeout(250);
  check('Participants : 2 adultes · 1 enfant', await has('2 adultes · 1 enfant'));
  await t.tid('crit-depart').click(); await t.tid('mode-toggle').first().click(); await t.tid('mode-train').first().click(); await t.tid('validate-transport').click(); await p.waitForTimeout(250);
  check('Départ : Train', await has('Train'));
  // Quitter ?
  await t.click('Accueil'); await p.waitForTimeout(300);
  check('Quitter : confirmation affichée', (await has('Quitter la création ?')) && (await has('Continuer la création')));
  await t.tid('leave-stay').click(); await p.waitForTimeout(250);
  check('Continuer la création : reste sur le formulaire', await has('Créer un voyage'));
  // Choix avec/sans Vibi
  await t.tid('continue').click(); await p.waitForTimeout(300);
  check('Choix : avec / sans Vibi (pas de chat)', (await has('Générer avec Vibi')) && (await has('Générer sans Vibi')));
  await t.tid('create-without-vibi').click(); await p.waitForTimeout(300);
  check('Sans Vibi : Mon itinéraire + Jour du voyage', (await has('Mon itinéraire')) && (await has('Jour du voyage')));
  await t.tid('add-activity-1').click(); await p.waitForTimeout(300);
  await t.go('/create'); await t.tid('continue').click(); await t.tid('create-with-vibi').click();
  check('Avec Vibi : proposition', await p.waitForSelector('[data-testid=validate]', { timeout: 15000 }).then(() => true).catch(() => false));
  check('Proposition : ⋮ sur les étapes', await t.tid('stop-menu').count() > 0);
  // Communauté → profils
  await t.go('/community'); await p.waitForTimeout(400);
  await t.tid('author-tom').click(); await p.waitForTimeout(300);
  check('Profil de Tom : niveau/XP/amis', (await has('Profil de Tom')) && (await has('Niveau 4 · 620 XP · 16 amis')));
  check('Profil : Ajouter + Message', (await t.tid('vibe-add').count()) > 0 && (await t.tid('vibe-message').count()) > 0);
  check('Tom est déjà ami : « Dans ton réseau »', await has('Dans ton réseau'));
  await t.tid('vibe-message').click(); await p.waitForTimeout(300);
  check('Message → conversation', await t.tid('vibe-message').count() === 0);
  await t.go('/viber/lucas'); check('Profil de Lucas (données d’exemple)', await has('Profil de Lucas'));
  // Destination
  await t.go('/destination/rome'); check('Rome : espace Événements', await t.tid('dest-events').count() > 0);
  await t.go('/destination/kyoto'); check('Kyoto : À découvrir + Événements', (await has('Higashiyama')) && (await has('Explorer les événements')));
  await t.go('/destination/patagonie'); check('Patagonie : Fitz Roy', await has('Fitz Roy'));
  // Mes voyages
  await t.go('/trips'); await p.waitForTimeout(300);
  check('Mes voyages : Ouvrir le voyage', await t.tid('open-trip').count() === 1);
  console.log('\nconsole:', t.errs.filter((e) => !/useNativeDriver/.test(e)).slice(0, 10).join('\n') || 'aucune erreur');
  console.log(`\n${ok} OK, ${ko} KO`);
  await t.b.close(); srv.close(); process.exit(ko ? 1 : 0);
})().catch((e) => { console.error(e); process.exit(1); });
