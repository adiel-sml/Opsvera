// Vérification du formulaire de contact : node tests/contact.test.cjs
const assert = require('assert'), { verifier } = require('../api/contact.js');
const ok = { nom: 'Léa Martin', email: 'lea@exemple.fr', sujet: 'Aide sur Ça Joue', message: 'Bonjour, une question sur le jeu.', duree: 8000 };
assert.ok(verifier(ok).ok && !verifier(ok).robot, 'formulaire valide');
assert.ok(verifier({ ...ok, email: 'pas-une-adresse' }).erreur, 'e-mail invalide refusé');
assert.ok(verifier({ ...ok, message: 'court' }).erreur, 'message trop court refusé');
assert.strictEqual(verifier({ ...ok, sujet: '<script>' }).sujet, 'Partenariat ou autre', 'sujet inconnu ramené à « autre »');
assert.ok(verifier({ ...ok, site: 'http://spam' }).robot, 'champ piège rempli : robot');
assert.ok(verifier({ ...ok, duree: 800 }).robot, 'envoyé trop vite : robot');
console.log('contact ok');
