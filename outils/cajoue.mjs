// Pages Google de Ça Joue sur opsvera.fr/ca-joue : node outils/cajoue.mjs [chemin du dépôt ca-joue]
// Les règles, exemples et noms viennent directement de l'appli : relancer après un changement de contenu.
import { readFileSync, writeFileSync, mkdirSync, copyFileSync, existsSync } from "node:fs";
import { join, resolve, dirname } from "node:path";
import { fileURLToPath } from "node:url";

const R = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const CJ = resolve(process.argv[2] || join(R, "..", "ca-joue"));
const imp = f => import("file://" + join(CJ, "src", f));
const { GAMES } = await imp("content.js");
const { RULES, EN_BREF } = await imp("content-rules.js");
const GR = await imp("content-gratuit.js");
const { FICHES } = await imp("fiches-plus.js");

const APP = "https://cajoue.opsvera.fr";
const SITE = "https://opsvera.fr/ca-joue";
const DUREE = { heritage: 30, taboo: 20, quiz: 15, av: 15, nhie: 10, wyr: 10, bomb: 10, tvm: 15, uc: 15, lg: 30, most: 10, bunker: 25, psy: 10, pair: 5, pari: 10, contact: 15, house: 90 };
const PLUS = new Set(["house", "heritage", "bunker", "psy"]);
const esc = s => String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
// Pages publiques : pas d'alcool ni de cartes avec un prénom à compléter
const SOBRE = s => !/\{|boi[st]|boire|verre|cul sec|shot|alcool|bi[èe]re|\bvin\b|vodka|ivre|bourr[ée]|so[uû]l|cuite|gorg[ée]e|tequila|rhum|mojito|capir|caïpi|sexe|nu[ e]|\+18/i.test(s);
const prendre = (l, n) => l.filter(SOBRE).slice(0, n);

/* Chaque page : slug, id du jeu dans l'appli, titre Google, description, mot-clé du titre */
const P = {
  av: { slug: "action-ou-verite", t: "Action ou Vérité : questions, défis et règles du jeu", d: "Des questions Action ou Vérité pour toutes les soirées, de Chill à Épicé, avec les règles et une appli pour jouer sur un seul téléphone, sans compte.",
    ex: () => [...prendre(GR.AV_GRATUIT.chill.v || [], 6).map(x => "Vérité : " + x), ...prendre(GR.AV_GRATUIT.fun.v || [], 4).map(x => "Vérité : " + x), ...prendre(GR.AV_GRATUIT.chill.a || [], 3).map(x => "Action : " + x), ...prendre(GR.AV_GRATUIT.fun.a || [], 3).map(x => "Action : " + x)], exT: "Exemples de questions et d'actions" },
  nhie: { slug: "je-n-ai-jamais", t: "Je n'ai jamais : phrases et règles du jeu", d: "Des phrases « Je n'ai jamais » pour animer une soirée entre amis, les règles du jeu et une appli qui compte les aveux, sur un seul téléphone.",
    ex: () => [...prendre(GR.NHIE_GRATUIT.soft, 8), ...prendre(GR.NHIE_GRATUIT.fun, 8)].map(x => "Je n'ai jamais " + x + "."), exT: "Exemples de phrases « Je n'ai jamais »" },
  wyr: { slug: "tu-preferes", t: "Tu préfères : questions et règles du jeu", d: "Des questions « Tu préfères » drôles et gênantes pour une soirée, les règles du vote et une appli pour jouer en groupe sur un seul téléphone.",
    ex: () => prendre(GR.WYR_GRATUIT.map(([a, b]) => `Tu préfères ${a.charAt(0).toLowerCase() + a.slice(1)} ou ${b.charAt(0).toLowerCase() + b.slice(1)} ?`), 14), exT: "Exemples de questions « Tu préfères »" },
  most: { slug: "le-plus-susceptible-de", t: "Qui est le plus susceptible de : questions et règles", d: "Des questions « Qui est le plus susceptible de… » pour voter entre amis, les règles et une appli pour jouer sur un seul téléphone.",
    ex: () => prendre(GR.MOST_GRATUIT, 14).map(x => `Qui ici est le plus susceptible de ${x} ?`), exT: "Exemples de questions" },
  uc: { slug: "undercover", t: "Undercover : règles du jeu et paires de mots", d: "Les règles d'Undercover, le jeu de l'intrus aux mots secrets, des exemples de paires de mots et une appli qui distribue les mots sur un seul téléphone.",
    ex: () => prendre(GR.UC_GRATUIT.map(([a, b]) => `${a} / ${b}`), 14), exT: "Exemples de paires de mots" },
  lg: { slug: "loup-garou", t: "Loup-garou en ligne : l'appli qui fait le meneur de jeu", d: "Jouez au Loup-garou sans meneur : l'appli distribue les rôles et une voix mène la partie en appelant chaque joueur par son prénom. Règles et rôles.", exT: "" },
  tvm: { slug: "2-verites-1-mensonge", t: "2 vérités 1 mensonge : règles et thèmes", d: "Les règles de 2 vérités 1 mensonge, des idées de thèmes pour vos anecdotes et une appli pour jouer et compter les points.",
    ex: () => prendre(GR.TVM_GRATUIT, 14), exT: "Exemples de thèmes" },
  bomb: { slug: "la-bombe", t: "La Bombe : le jeu du mot qui passe vite", d: "Les règles de La Bombe : un thème, la bombe tourne, chacun dit un mot et passe le téléphone avant l'explosion. Thèmes et appli pour jouer.",
    ex: () => prendre(GR.BOMB_GRATUIT, 14), exT: "Exemples de thèmes" },
  pari: { slug: "je-parie-que-je-peux", t: "Je parie que je peux : défis et règles", d: "Les règles de Je parie que je peux : chacun mise en secret, la plus grosse mise relève le défi. Exemples de défis et appli pour jouer.",
    ex: () => prendre(GR.PARIS_GRATUIT.map(x => `${x.d} (en ${x.u})`), 12), exT: "Exemples de défis" },
  taboo: { slug: "faire-deviner", t: "Faire deviner : mots interdits, mimes et fredonnés", d: "Les règles de Faire deviner, en équipes : décrire sans les mots interdits, mimer ou fredonner. Une appli avec chrono et cartes, sur un seul téléphone.", exT: "" },
  quiz: { slug: "quiz", t: "Quiz de soirée en équipes : règles et appli", d: "Un quiz de culture générale en équipes, à quatre choix et estimations, pour vos soirées. Règles et appli pour jouer sur un seul téléphone.", exT: "" },
  contact: { slug: "contact", t: "Contact : règles du jeu de mots", d: "Les règles de Contact : trouvez le mot secret du gardien, lettre par lettre, en vous comprenant à demi-mot. Une appli pour jouer en groupe.", exT: "" },
  pair: { slug: "trouve-ton-duo", t: "Trouve ton duo : le jeu des chansons fredonnées", d: "Chacun reçoit une chanson en secret, tout le monde fredonne en même temps : retrouve ton binôme. Règles et appli pour jouer.", exT: "" },
  house: { slug: "la-house", t: "La House : un jeu de soirée de secrets mené par une Voix", d: "La House : chacun cache un secret, une Voix mène la soirée, convoque, donne des missions et appelle chaque joueur par son prénom. Règles et déroulement.", exT: "" },
  heritage: { slug: "l-heritage", t: "L'Héritage : le jeu du testament et des complices", d: "L'Héritage : un testament, des Complices cachés, un seul héritier. Un jeu de rôles secrets pour 5 joueurs et plus, mené par l'appli.", exT: "" },
  bunker: { slug: "bunker", t: "Bunker : le jeu de survie et de débat", d: "Bunker : une catastrophe, la moitié des places. Chaque joueur défend sa place avec sa fiche secrète. Règles et appli pour jouer.", exT: "" },
  psy: { slug: "le-psy", t: "Le Psy : deviner la règle secrète du groupe", d: "Le Psy : tout le groupe suit une règle secrète, le psy doit la trouver en posant des questions. Règles, exemples et appli.", exT: "" },
};
const DUOS = ["meme", "connais", "onde", "tele", "contrat", "souv"];
const SOLOS = ["motus", "ws", "cw"];
const CATS = [["Tous ensemble", ["av", "nhie", "wyr", "most", "tvm", "bomb", "pari"]], ["Bluff et rôles secrets", ["lg", "uc", "pair", "contact"]], ["Grandes soirées", ["house", "heritage", "bunker", "psy"]], ["En équipes", ["taboo", "quiz"]]];
const jeu = id => GAMES.find(g => g.id === id);
const nom = id => (jeu(id) || {}).name || (FICHES[id] || {}).nom || id;
const meta = id => { const g = jeu(id); return g ? `Dès ${g.min} joueurs${DUREE[id] ? ` · ${DUREE[id]} min` : ""}` : ""; };
const affiche = id => existsSync(join(CJ, "public/affiches", id + ".webp")) ? `/assets/cajoue/${id}.webp` : "";

const LOGO = `<img src="/assets/cajoue.svg" alt="" width="34" height="34">`;
function gabarit({ url, titre, desc, corps, ld = [], image = `${SITE.replace("/ca-joue", "")}/assets/cajoue/og.jpg` }) {
  return `<!doctype html>
<html lang="fr">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
<title>${esc(titre)}</title>
<meta name="description" content="${esc(desc)}">
<link rel="canonical" href="${url}">
<meta property="og:type" content="website">
<meta property="og:site_name" content="Ça Joue">
<meta property="og:locale" content="fr_FR">
<meta property="og:url" content="${url}">
<meta property="og:title" content="${esc(titre)}">
<meta property="og:description" content="${esc(desc)}">
<meta property="og:image" content="${image}">
<meta name="twitter:card" content="summary_large_image">
<meta name="theme-color" content="#101416">
<link rel="icon" href="/assets/cajoue.svg" type="image/svg+xml">
<link rel="stylesheet" href="/ca-joue/cajoue.css">
${ld.map(x => `<script type="application/ld+json">${JSON.stringify(x)}</script>`).join("\n")}
</head>
<body>
<header class="cj-top"><div class="cj-w"><a class="cj-logo" href="/ca-joue">${LOGO}<span>Ça Joue</span></a><a class="cj-btn sm" href="${APP}/">Jouer</a></div></header>
<main>
${corps}
</main>
<footer class="cj-foot"><div class="cj-w">
  <nav aria-label="Jeux"><a href="/ca-joue">Tous les jeux</a><a href="/ca-joue/secret-santa">Secret Santa</a><a href="/ca-joue/jeux-a-deux">Jeux à deux</a><a href="/ca-joue/jeux-solo">Jeux solo</a></nav>
  <p>Ça Joue est une appli d'<a href="/">Opsvera</a> · Adiel Sanga, entrepreneur individuel, Marseille · <a href="${APP}/cgv.html">CGV</a> · <a href="${APP}/confidentialite.html">Confidentialité</a> · <a href="/mentions-legales">Mentions légales</a></p>
</div></footer>
</body>
</html>
`;
}
const fil = (titre, url) => ({ "@context": "https://schema.org", "@type": "BreadcrumbList", itemListElement: [{ "@type": "ListItem", position: 1, name: "Ça Joue", item: SITE }, { "@type": "ListItem", position: 2, name: titre, item: url }] });
const faqLd = faq => ({ "@context": "https://schema.org", "@type": "FAQPage", mainEntity: faq.map(([q, r]) => ({ "@type": "Question", name: q, acceptedAnswer: { "@type": "Answer", text: r } })) });
const faqHtml = faq => `<section class="cj-sec"><h2>Questions fréquentes</h2>${faq.map(([q, r]) => `<details class="cj-faq"><summary>${esc(q)}</summary><p>${esc(r)}</p></details>`).join("")}</section>`;
const cta = (id, txt = "Jouer maintenant") => `<a class="cj-btn" href="${APP}/?jeu=${id}">${txt}</a>`;
const carte = id => { const p = P[id]; const href = p ? `/ca-joue/${p.slug}` : DUOS.includes(id) ? "/ca-joue/jeux-a-deux" : "/ca-joue/jeux-solo";
  return `<a class="cj-carte" href="${href}">${affiche(id) ? `<img src="${affiche(id)}" alt="" loading="lazy" width="220" height="330">` : ""}<span><b>${esc(nom(id))}</b><small>${esc(meta(id) || "À deux")}</small></span>${PLUS.has(id) ? `<i class="cj-plus">Ça Joue+</i>` : ""}</a>`; };
const autres = id => `<section class="cj-sec"><h2>D'autres jeux de soirée</h2><div class="cj-rang">${CATS.flatMap(c => c[1]).filter(x => x !== id).slice(0, 8).map(carte).join("")}</div></section>`;

const pages = {};
for (const [id, p] of Object.entries(P)) {
  const g = jeu(id), r = RULES[id] || {}, b = EN_BREF[id] || {}, f = FICHES[id] || {};
  const url = `${SITE}/${p.slug}`, plus = PLUS.has(id);
  const ex = p.ex ? p.ex() : [];
  const exemples = ex.length ? `<section class="cj-sec"><h2>${p.exT}</h2><ul class="cj-ex">${ex.map(x => `<li>${esc(x)}</li>`).join("")}</ul><p class="cj-note">Des centaines d'autres dans l'appli, rangées par niveau.</p></section>`
    : b.ex ? `<section class="cj-sec"><h2>Exemple</h2><ul class="cj-ex"><li>${esc(b.ex)}</li></ul></section>` : "";
  const faq = [
    [`Combien de joueurs pour ${nom(id)} ?`, `${nom(id)} se joue dès ${g.min} joueurs${DUREE[id] ? `, une partie dure environ ${DUREE[id]} minutes` : ""}. Un seul téléphone suffit : on le passe de main en main.`],
    [`Faut-il installer une appli ou créer un compte ?`, `Non. Ça Joue s'ouvre dans le navigateur, sans compte et sans publicité. On peut l'ajouter à l'écran d'accueil pour jouer en plein écran, même sans réseau.`],
    plus ? [`${nom(id)} est-il gratuit ?`, `${nom(id)} fait partie de Ça Joue+, un achat unique sans abonnement. Il suffit qu'une personne du groupe l'ait.`]
      : [`${nom(id)} est-il gratuit ?`, `Oui, ${nom(id)} se joue gratuitement avec les cartes de base. Ça Joue+ (achat unique, sans abonnement) ajoute des centaines de cartes et les niveaux Épicé et +18.`],
  ];
  const corps = `<section class="cj-hero cj-w">
  ${affiche(id) ? `<img class="cj-aff" src="${affiche(id)}" alt="${esc(nom(id))}" width="220" height="330">` : ""}
  <div><p class="cj-sur">${esc(meta(id))}${plus ? " · Ça Joue+" : ""}</p><h1>${esc(p.t.split(" : ")[0])}</h1><p class="cj-lead">${esc(f.idee || r.but || g.desc)}</p>${cta(id)}</div>
</section>
<div class="cj-w">
${b.s ? `<section class="cj-sec"><h2>En bref</h2><ol class="cj-bref">${b.s.map(x => `<li>${esc(x)}</li>`).join("")}</ol></section>` : ""}
${r.steps ? `<section class="cj-sec"><h2>Les règles de ${esc(nom(id))}</h2><ol class="cj-regles">${r.steps.map(x => `<li>${esc(x)}</li>`).join("")}</ol>${r.pts ? `<p class="cj-pts"><b>Les points.</b> ${esc(r.pts)}</p>` : ""}</section>` : ""}
${exemples}
<section class="cj-band"><div><h2>Prêts à jouer ?</h2><p>Ouvrez ${esc(nom(id))} sur votre téléphone : l'appli lit les cartes, tient les scores et le chrono.</p></div>${cta(id, `Jouer à ${nom(id)}`)}</section>
${faqHtml(faq)}
${autres(id)}
</div>`;
  pages[p.slug] = gabarit({ url, titre: `${p.t} | Ça Joue`, desc: p.d, corps, ld: [fil(nom(id), url), faqLd(faq)] });
}

/* Jeux à deux */
{
  const url = `${SITE}/jeux-a-deux`, d = GR.DUO_GRATUIT;
  const corps = `<section class="cj-hero cj-w"><div><p class="cj-sur">À deux · 10 min</p><h1>Jeux de couple à deux</h1><p class="cj-lead">Six jeux pour se découvrir, se faire rire et se rappeler vos souvenirs : sur un seul téléphone, ou chacun sur le sien.</p>${cta("meme")}</div></section>
<div class="cj-w">${DUOS.map(k => { const f = FICHES[k] || {};
    const exs = k === "meme" || k === "connais" ? prendre(d[k] || [], 5) : (f.ex && f.ex.t ? [f.ex.t] : []);
    return `<section class="cj-sec"><h2>${esc(f.nom || k)}${["onde", "tele", "contrat", "souv"].includes(k) ? ` <i class="cj-plus">Ça Joue+</i>` : ""}</h2><p>${esc(f.accroche || "")}</p>${f.steps ? `<ol class="cj-bref">${f.steps.map(x => `<li>${esc(x)}</li>`).join("")}</ol>` : ""}${exs.length ? `<ul class="cj-ex">${exs.map(x => `<li>${esc(x)}</li>`).join("")}</ul>` : ""}</section>`; }).join("")}
<section class="cj-band"><div><h2>Une soirée à deux ?</h2><p>Lancez un premier jeu, l'appli s'occupe des questions et des points.</p></div>${cta("meme", "Jouer à deux")}</section></div>`;
  pages["jeux-a-deux"] = gabarit({ url, titre: "Jeux de couple à deux : questions et jeux pour se découvrir | Ça Joue", desc: "Six jeux de couple à deux : questions « Qui de nous deux », devine les réponses de l'autre, télépathie, souvenirs. Une appli sans compte, sur un seul téléphone.", corps, ld: [fil("Jeux à deux", url)] });
}
/* Jeux solo */
{
  const url = `${SITE}/jeux-solo`, desc = { motus: "Trouve le mot de cinq lettres en six essais.", ws: "Retrouve les mots cachés dans la grille.", cw: "Une petite grille de mots croisés, des définitions simples." };
  const corps = `<section class="cj-hero cj-w"><div><p class="cj-sur">Seul · 3 à 5 min</p><h1>Mot mystère, mots mêlés et mini mots croisés</h1><p class="cj-lead">Une grille par jour de chaque jeu, pour une pause de quelques minutes.</p>${cta("motus")}</div></section>
<div class="cj-w">${SOLOS.map(k => `<section class="cj-sec"><h2>${esc(nom(k))}</h2><p>${esc(desc[k])}</p>${EN_BREF[k] ? `<ol class="cj-bref">${EN_BREF[k].s.map(x => `<li>${esc(x)}</li>`).join("")}</ol>` : ""}</section>`).join("")}</div>`;
  pages["jeux-solo"] = gabarit({ url, titre: "Mot mystère, mots mêlés et mots croisés : une grille par jour | Ça Joue", desc: "Trois jeux de lettres solo, une grille par jour : mot mystère en six essais, mots mêlés et mini mots croisés. Dans l'appli Ça Joue, sans compte.", corps, ld: [fil("Jeux solo", url)] });
}
/* Secret Santa */
{
  const url = `${SITE}/secret-santa`;
  const faq = [
    ["Comment faire un Secret Santa à distance ?", "Créez le Secret Santa dans Ça Joue, envoyez le lien au groupe. Chacun rejoint avec son prénom et son e-mail, puis l'organisateur lance le tirage : chacun découvre seul à qui il offre un cadeau."],
    ["L'organisateur voit-il le tirage ?", "Non. Le tirage est fait par le serveur et personne ne voit celui des autres, l'organisateur non plus. Il peut même organiser sans participer."],
    ["Peut-on empêcher deux personnes de se tirer au sort ?", "Oui. Avant le tirage, l'organisateur peut séparer des duos, par exemple un couple, pour qu'ils ne se tirent pas l'un l'autre."],
    ["Le Secret Santa est-il gratuit ?", "Oui, le tirage au sort, les listes d'envies et les idées de cadeaux sont gratuits, sans compte et sans publicité."],
    ["Et si quelqu'un change de téléphone ?", "Il rouvre le lien et confirme son e-mail avec un code reçu : il retrouve son tirage et sa liste d'envies."],
  ];
  const corps = `<section class="cj-hero cj-w"><img class="cj-aff" src="/assets/cajoue/santa.webp" alt="Secret Santa" width="220" height="330"><div><p class="cj-sur">Dès 3 personnes · à distance</p><h1>Secret Santa en ligne : le tirage au sort</h1><p class="cj-lead">Un lien à partager, chacun rejoint avec son prénom, le tirage se fait tout seul. Listes d'envies et idées de cadeaux comprises.</p>${cta("santa", "Créer un Secret Santa")}</div></section>
<div class="cj-w">
<section class="cj-sec"><h2>Comment ça marche</h2><ol class="cj-regles">
<li>Donnez un nom à votre Secret Santa (« Noël en famille »), choisissez le budget : 10, 20, 30, 50 ou 100 € par cadeau.</li>
<li>Envoyez le lien au groupe, par message ou sur WhatsApp.</li>
<li>Chacun rejoint avec son prénom et confirme son e-mail avec un code. Il le retrouve ainsi sur n'importe quel téléphone.</li>
<li>Chacun remplit sa liste d'envies : centres d'intérêt, ce qu'il adore, ce qu'il n'aime pas, sa taille.</li>
<li>L'organisateur lance le tirage. Chacun découvre seul le prénom de la personne à gâter, et sa liste d'envies.</li>
<li>En panne d'idée ? L'appli propose des idées de cadeaux dans le budget, à partir de la liste d'envies.</li>
</ol></section>
<section class="cj-sec"><h2>Tout le monde est dans la même pièce ?</h2><p>Faites le tirage en direct, chacun sur son téléphone, avec le mode salon de Ça Joue.</p></section>
<section class="cj-band"><div><h2>Prêts pour le tirage ?</h2><p>Créez votre Secret Santa en une minute.</p></div>${cta("santa", "Créer un Secret Santa")}</section>
${faqHtml(faq)}
${autres("santa")}
</div>`;
  pages["secret-santa"] = gabarit({ url, titre: "Secret Santa en ligne : tirage au sort à distance, listes d'envies | Ça Joue", desc: "Organisez un Secret Santa en ligne : un lien à partager, chacun rejoint avec son prénom, tirage au sort automatique, listes d'envies et idées de cadeaux. Sans compte.", corps, ld: [fil("Secret Santa", url), faqLd(faq)] });
}
/* Accueil */
{
  const faq = [
    ["Qu'est-ce que Ça Joue ?", "Une appli de jeux de soirée en français : plus de 25 jeux qui se jouent sur un seul téléphone qu'on passe de main en main, ou en salon, chacun sur son téléphone avec la télé en écran commun."],
    ["Faut-il télécharger une appli ?", "Non. Ça Joue s'ouvre dans le navigateur, sans compte et sans publicité. On peut l'ajouter à l'écran d'accueil pour jouer en plein écran, même sans réseau."],
    ["Ça Joue est-il gratuit ?", "La plupart des jeux se jouent gratuitement. Ça Joue+ est un achat unique, sans abonnement, qui débloque La House, L'Héritage, Bunker, Le Psy, toutes les cartes et les niveaux Épicé et +18. Il suffit qu'une personne du groupe l'ait."],
    ["Combien de joueurs ?", "De 2 à plus de 20 selon les jeux. Il y a aussi des jeux à deux pour les couples et des grilles à faire seul."],
  ];
  const corps = `<section class="cj-hero cj-w cj-accueil"><div><p class="cj-sur">Sans compte · sans pub · un seul téléphone</p><h1>Les jeux de soirée sur un seul téléphone</h1><p class="cj-lead">Action ou Vérité, Loup-garou avec un meneur qui parle, Undercover, La House… Plus de 25 jeux pour vos soirées entre amis, en famille ou à deux.</p><a class="cj-btn" href="${APP}/">Ouvrir Ça Joue</a></div><div class="cj-mur" aria-hidden="true">${["house", "lg", "av", "santa"].map(x => `<img src="/assets/cajoue/${x}.webp" alt="" width="220" height="330">`).join("")}</div></section>
<div class="cj-w">
${CATS.map(([t, ids]) => `<section class="cj-sec"><h2>${t}</h2><div class="cj-rang">${ids.map(carte).join("")}</div></section>`).join("")}
<section class="cj-sec"><h2>À deux et en solo</h2><div class="cj-liens"><a href="/ca-joue/jeux-a-deux"><b>Jeux de couple</b><small>Six jeux pour se découvrir à deux</small></a><a href="/ca-joue/jeux-solo"><b>Jeux de lettres</b><small>Mot mystère, mots mêlés, mots croisés</small></a><a href="/ca-joue/secret-santa"><b>Secret Santa en ligne</b><small>Tirage au sort à distance</small></a></div></section>
<section class="cj-band"><div><h2>Ce soir, ça joue ?</h2><p>Ajoutez les prénoms, choisissez un jeu, passez le téléphone.</p></div><a class="cj-btn" href="${APP}/">Ouvrir Ça Joue</a></section>
${faqHtml(faq)}
</div>`;
  pages["index"] = gabarit({ url: SITE, titre: "Ça Joue : jeux de soirée sur un seul téléphone, sans compte", desc: "Plus de 25 jeux de soirée sur un seul téléphone : Action ou Vérité, Je n'ai jamais, Loup-garou avec meneur vocal, Undercover, La House, jeux à deux et Secret Santa en ligne.", corps,
    ld: [faqLd(faq), { "@context": "https://schema.org", "@type": "WebApplication", name: "Ça Joue", url: APP, applicationCategory: "GameApplication", operatingSystem: "Web", inLanguage: "fr", offers: { "@type": "Offer", price: "0", priceCurrency: "EUR" }, publisher: { "@type": "Organization", name: "Opsvera", url: "https://opsvera.fr" } }] });
}

mkdirSync(join(R, "ca-joue"), { recursive: true }); mkdirSync(join(R, "assets/cajoue"), { recursive: true });
for (const [s, html] of Object.entries(pages)) writeFileSync(join(R, "ca-joue", s + ".html"), html);
for (const id of [...Object.keys(P), "santa"]) if (existsSync(join(CJ, "public/affiches", id + ".webp"))) copyFileSync(join(CJ, "public/affiches", id + ".webp"), join(R, "assets/cajoue", id + ".webp"));
copyFileSync(join(CJ, "public/og.jpg"), join(R, "assets/cajoue/og.jpg"));
// sitemap du site : pages Opsvera + pages Ça Joue
const sm = readFileSync(join(R, "sitemap.xml"), "utf8").replace(/\s*<url><loc>https:\/\/opsvera\.fr\/ca-joue[^<]*<\/loc><\/url>/g, "");
const urls = Object.keys(pages).map(s => `  <url><loc>${s === "index" ? SITE : `${SITE}/${s}`}</loc></url>`).join("\n");
writeFileSync(join(R, "sitemap.xml"), sm.replace("</urlset>", urls + "\n</urlset>"));
console.log(Object.keys(pages).length, "pages Ça Joue");
