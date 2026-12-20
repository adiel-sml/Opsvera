"""Assemble les pages du site : python3 outils/pages.py
Chaque page = la même tête, le même en-tête et le même pied de page, autour de son contenu (contenu/<page>.html).
Modifier le texte dans contenu/, la navigation ici, puis relancer le script."""
import pathlib

R = pathlib.Path(__file__).resolve().parent.parent
LOGO = '<svg viewBox="0 0 32 32" aria-hidden="true"><rect width="32" height="32" rx="9" fill="currentColor"/><circle cx="16" cy="16" r="7.5" fill="none" stroke="var(--bg)" stroke-width="3.6"/><circle cx="23.5" cy="8.5" r="3.4" fill="#ff5a36"/></svg>'
PERSO = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="8" r="4"/><path d="M4 21c0-4.4 3.6-7 8-7s8 2.6 8 7"/></svg>'

# (fichier, titre, description, rubrique de la navigation)
PAGES = [
  ('index', "Opsvera · Applis web et mobiles, de l'idée à la mise en ligne", "Opsvera, micro-entreprise d'Adiel Sanga : conception, développement et hébergement d'applis web et mobiles. FlashDevis, Ça Joue, SplitEase, et des projets sur mesure.", 'accueil'),
  ('services', 'Services · Opsvera', "Applis web et mobiles sur mesure, mise en ligne et hébergement, suivi : ce qu'Opsvera propose et comment on travaille ensemble.", 'services'),
  ('a-propos', 'À propos · Opsvera', "Adiel Sanga, ingénieur logiciel et DevOps, fondateur de la micro-entreprise Opsvera : sa façon de travailler et son parcours.", 'apropos'),
  ('contact', 'Contact · Opsvera', "Un projet d'appli, une question sur FlashDevis, Ça Joue ou SplitEase : écrivez à Opsvera.", 'contact'),
  ('mentions-legales', 'Mentions légales · Opsvera', "Mentions légales et politique de confidentialité du site opsvera.fr.", ''),
]
NAV = [('projets', '/#projets', 'Projets'), ('services', '/services', 'Services'), ('apropos', '/a-propos', 'À propos')]

def page(fichier, titre, desc, rub):
    url = 'https://opsvera.fr/' + ('' if fichier == 'index' else fichier)
    nav = ''.join(f'<a href="{h}"{" aria-current=\"page\"" if k == rub else ""}>{t}</a>' for k, h, t in NAV)
    corps = (R / 'contenu' / ('accueil.html' if fichier == 'index' else f'{fichier}.html')).read_text()
    if fichier == 'mentions-legales': corps = f'<section class="container legal">{corps}</section>'
    return f'''<!doctype html>
<html lang="fr">
<head>
<meta charset="utf-8">
<meta name="google-site-verification" content="cVekxuwoK10dw-vKNUgIx-qquyEju-Q5_67yqJHCeQU" />
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
<title>{titre}</title>
<meta name="description" content="{desc}">
<meta property="og:title" content="{titre}">
<meta property="og:description" content="{desc}">
<meta property="og:url" content="{url}">
<meta property="og:type" content="website">
<meta property="og:locale" content="fr_FR">
<meta name="theme-color" content="#f7f6f3" media="(prefers-color-scheme: light)">
<meta name="theme-color" content="#0c0c0e" media="(prefers-color-scheme: dark)">
<link rel="canonical" href="{url}">
<link rel="icon" href="/assets/logo.svg" type="image/svg+xml">
<link rel="preload" href="/assets/inter.woff2" as="font" type="font/woff2" crossorigin>
<link rel="stylesheet" href="/style.css">
{'<script type="application/ld+json">{"@context":"https://schema.org","@type":"Organization","name":"Opsvera","url":"https://opsvera.fr","email":"contact@opsvera.fr","founder":{"@type":"Person","name":"Adiel Sanga"},"address":{"@type":"PostalAddress","addressLocality":"Marseille","postalCode":"13003","addressCountry":"FR"}}</script>' if fichier == 'index' else ''}
</head>
<body id="haut">
<header class="top">
  <div class="container">
    <a class="logo" href="/#haut" aria-label="Opsvera, retour en haut de l'accueil">{LOGO}Opsvera</a>
    <nav class="nav" aria-label="Pages">{nav}</nav>
    <div class="top-actions">
      <a class="icon-btn" href="/a-propos" aria-label="À propos d'Adiel Sanga"{' aria-current="page"' if rub == 'apropos' else ''}>{PERSO}</a>
      <a class="btn sm" href="/contact"{' aria-current="page"' if rub == 'contact' else ''}>Me contacter</a>
    </div>
  </div>
</header>

<main>
{corps}</main>

<footer class="foot">
  <div class="container">
    <div class="foot-grid">
      <div><a class="logo" href="/#haut">{LOGO}Opsvera</a><p style="margin-top:12px;max-width:28em">Applis web et mobiles, de l'idée à la mise en ligne.</p></div>
      <div><h2>Applis</h2><ul><li><a href="https://flashdevis.opsvera.fr">FlashDevis</a></li><li><a href="https://cajoue.opsvera.fr">Ça Joue</a></li><li><a href="/ca-joue">Jeux de soirée</a></li><li><a href="https://splitease.opsvera.fr">SplitEase</a></li></ul></div>
      <div><h2>Opsvera</h2><ul><li><a href="/services">Services</a></li><li><a href="/a-propos">À propos</a></li><li><a href="https://adiel-sanga.opsvera.fr">Portfolio</a></li></ul></div>
      <div><h2>Contact</h2><ul><li><a href="/contact">Formulaire</a></li><li><a href="mailto:contact@opsvera.fr">Écrire un e-mail</a></li><li><a href="/mentions-legales">Mentions légales</a></li></ul></div>
    </div>
    <div class="legal-line"><span>© 2026 Opsvera · Adiel Sanga, entrepreneur individuel (micro-entreprise)</span><span>SIRET 133 059 097 00013 · Marseille</span></div>
  </div>
</footer>
</body>
</html>
'''

for p in PAGES:
    (R / f'{p[0]}.html').write_text(page(*p))
print('pages :', ', '.join(p[0] for p in PAGES))
