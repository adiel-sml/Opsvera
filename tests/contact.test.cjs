// Vérification du formulaire de contact : node tests/contact.test.cjs
const assert = require('assert'), { verifier, transmettreAuHub } = require('../api/contact.js');
const ok = { nom: 'Léa Martin', email: 'lea@exemple.fr', sujet: 'Aide sur Ça Joue', message: 'Bonjour, une question sur le jeu.', duree: 8000 };
assert.ok(verifier(ok).ok && !verifier(ok).robot, 'formulaire valide');
assert.ok(verifier({ ...ok, email: 'pas-une-adresse' }).erreur, 'e-mail invalide refusé');
assert.ok(verifier({ ...ok, message: 'court' }).erreur, 'message trop court refusé');
assert.strictEqual(verifier({ ...ok, sujet: '<script>' }).sujet, 'Partenariat ou autre', 'sujet inconnu ramené à « autre »');
assert.ok(verifier({ ...ok, site: 'http://spam' }).robot, 'champ piège rempli : robot');
assert.ok(verifier({ ...ok, duree: 800 }).robot, 'envoyé trop vite : robot');

// Transmission au hub des agents
(async () => {
  const v = verifier(ok), appels = [];
  const faux = async (url, init) => { appels.push({ url, init }); return { ok: true, status: 202 }; };
  assert.strictEqual(await transmettreAuHub(v, { url: '', secret: 's', envoyer: faux }), false, 'sans HUB_URL : rien n\'est transmis');
  assert.strictEqual(appels.length, 0);
  assert.strictEqual(await transmettreAuHub(v, { url: 'https://hub/entrees/contact', secret: 's3cret', envoyer: faux }), true);
  assert.strictEqual(appels[0].url, 'https://hub/entrees/contact');
  assert.strictEqual(appels[0].init.headers.Authorization, 'Bearer s3cret');
  assert.deepStrictEqual(JSON.parse(appels[0].init.body), { nom: v.nom, email: v.email, sujet: v.sujet, message: v.message });
  const enPanne = async () => { throw new Error('timeout'); };
  const err = console.error; console.error = () => {};
  assert.strictEqual(await transmettreAuHub(v, { url: 'https://hub', secret: 's', envoyer: enPanne }), false, 'hub en panne : pas d\'erreur levée');
  assert.strictEqual(await transmettreAuHub(v, { url: 'https://hub', secret: 's', envoyer: async () => ({ ok: false, status: 401 }) }), false);
  console.error = err;
  console.log('contact ok');
})().catch(e => { console.error(e); process.exit(1); });
