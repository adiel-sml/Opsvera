// Fonction serveur (Vercel) : reçoit le formulaire de contact et l'envoie par Brevo à contact@opsvera.fr, avec l'adresse du visiteur en « Répondre à ».
// Variables Vercel : BREVO_API_KEY (obligatoire), CONTACT_DESTINATAIRE (contact@opsvera.fr par défaut), CONTACT_EXPEDITEUR (noreply@opsvera.fr par défaut).
const SUJETS = ["Un projet d'appli", 'Aide sur FlashDevis', 'Aide sur Ça Joue', 'Aide sur SplitEase', 'Partenariat ou autre'];
const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
const echapper = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

/** Vérifie le formulaire : renvoie { erreur } ou { ok, nom, email, sujet, message, robot } */
function verifier(b) {
  const nom = String(b?.nom ?? '').trim(), email = String(b?.email ?? '').trim(), message = String(b?.message ?? '').trim();
  const sujet = SUJETS.includes(b?.sujet) ? b.sujet : SUJETS[SUJETS.length - 1];
  // pièges à robots : champ caché rempli, ou formulaire envoyé moins de 3 s après l'ouverture de la page
  const robot = !!String(b?.site ?? '').trim() || Number(b?.duree ?? 0) < 3000;
  if (nom.length < 2 || nom.length > 100) return { erreur: 'Indiquez votre nom.' };
  if (!EMAIL.test(email) || email.length > 200) return { erreur: 'Indiquez une adresse e-mail valide, pour que je puisse vous répondre.' };
  if (message.length < 10 || message.length > 5000) return { erreur: 'Écrivez un message de quelques mots au moins (5 000 caractères au plus).' };
  return { ok: true, nom, email, sujet, message, robot };
}

async function handler(req, res) {
  res.setHeader('Cache-Control', 'no-store');
  if (req.method !== 'POST') return res.status(405).json({ erreur: 'Méthode non autorisée' });
  let b = req.body; if (typeof b === 'string') { try { b = JSON.parse(b); } catch { b = {}; } }
  const v = verifier(b);
  if (!v.ok) return res.status(400).json({ erreur: v.erreur });
  if (v.robot) return res.status(200).json({ envoye: true });   // on ne dit pas au robot qu'il est repéré
  const cle = process.env.BREVO_API_KEY;
  if (!cle) { console.error('Contact : BREVO_API_KEY manquante'); return res.status(503).json({ erreur: 'Envoi impossible pour le moment. Réessayez dans un instant, ou écrivez à contact@opsvera.fr.' }); }
  const html = `<div style="font-family:Arial,sans-serif;color:#16161a;max-width:560px">
    <p style="font-size:13px;color:#5b5b66;margin:0 0 4px">Formulaire de contact · opsvera.fr</p>
    <p style="font-size:20px;font-weight:bold;margin:0 0 16px">${echapper(v.sujet)}</p>
    <p style="margin:0 0 4px"><b>${echapper(v.nom)}</b> · <a href="mailto:${echapper(v.email)}">${echapper(v.email)}</a></p>
    <div style="margin-top:16px;padding:16px;background:#f7f6f3;border-radius:12px;white-space:pre-wrap;line-height:1.5">${echapper(v.message)}</div>
    <p style="font-size:13px;color:#5b5b66;margin-top:16px">Répondez directement à cet e-mail pour écrire à ${echapper(v.nom)}.</p></div>`;
  const r = await fetch('https://api.brevo.com/v3/smtp/email', {
    method: 'POST', headers: { 'api-key': cle, 'Content-Type': 'application/json', accept: 'application/json' },
    body: JSON.stringify({
      sender: { name: 'Site Opsvera', email: process.env.CONTACT_EXPEDITEUR || 'noreply@opsvera.fr' },
      to: [{ email: process.env.CONTACT_DESTINATAIRE || 'contact@opsvera.fr' }],
      replyTo: { email: v.email, name: v.nom },
      subject: `${v.sujet} · ${v.nom}`, htmlContent: html, textContent: `${v.sujet}\n${v.nom} <${v.email}>\n\n${v.message}`,
    }),
  }).catch(() => null);
  if (!r || !r.ok) { console.error('Brevo :', r && r.status, r && await r.text().catch(() => '')); return res.status(502).json({ erreur: 'Envoi impossible pour le moment. Réessayez dans un instant, ou écrivez à contact@opsvera.fr.' }); }
  return res.status(200).json({ envoye: true });
}
module.exports = handler;
module.exports.verifier = verifier;
