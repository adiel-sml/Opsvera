# opsvera.fr

Site vitrine d'Opsvera (micro-entreprise d'Adiel Sanga) : les applis FlashDevis et Ça Joue, à propos, contact, mentions légales.
Site statique (HTML et CSS, sans étape de construction), clair ou sombre selon l'appareil, sans cookie ni traceur.

## Mettre en ligne sur Vercel

1. Sur vercel.com : **Add New**, puis **Project**, et importer ce dépôt.
2. Framework : **Other**, commande de construction vide, dossier de sortie : la racine.
3. **Deploy**, puis **Settings**, **Domains** : ajouter `opsvera.fr` et `www.opsvera.fr`, et créer chez OVH les entrées DNS que Vercel affiche
   (une entrée A sur le domaine nu, un CNAME pour `www`). Ne pas toucher aux entrées MX et TXT : elles servent à l'adresse contact@opsvera.fr.

## Modifier le contenu

Pages : accueil, `services`, `a-propos`, `contact` et `mentions-legales`. Le texte de chaque page est dans `contenu/<page>.html`
(l'accueil dans `contenu/accueil.html`) ; l'en-tête, la navigation et le pied de page, communs à toutes les pages, sont dans `outils/pages.py`.
Après une modification : `python3 outils/pages.py` pour regénérer les pages, puis pousser. Les couleurs et la mise en page sont dans `style.css`.

## Formulaire de contact

Le formulaire envoie le message par Brevo (fonction `api/contact.js`) à contact@opsvera.fr, avec l'adresse du visiteur en « Répondre à ».
Dans Vercel (projet opsvera, Settings > Environment Variables) : `BREVO_API_KEY` (type Secret, la même clé API que FlashDevis), puis redéployer.
Facultatif : `CONTACT_DESTINATAIRE` (contact@opsvera.fr par défaut) et `CONTACT_EXPEDITEUR` (noreply@opsvera.fr par défaut). Test : `node tests/contact.test.cjs`.
