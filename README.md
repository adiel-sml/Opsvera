# opsvera.fr

Site vitrine d'Opsvera (micro-entreprise d'Adiel Sanga) : les applis FlashDevis et Ça Joue, à propos, contact, mentions légales.
Site statique (HTML et CSS, sans étape de construction), clair ou sombre selon l'appareil, sans cookie ni traceur.

## Mettre en ligne sur Vercel

1. Sur vercel.com : **Add New**, puis **Project**, et importer ce dépôt.
2. Framework : **Other**, commande de construction vide, dossier de sortie : la racine.
3. **Deploy**, puis **Settings**, **Domains** : ajouter `opsvera.fr` et `www.opsvera.fr`, et créer chez OVH les entrées DNS que Vercel affiche
   (une entrée A sur le domaine nu, un CNAME pour `www`). Ne pas toucher aux entrées MX et TXT : elles servent à l'adresse contact@opsvera.fr.

## Modifier le contenu

Le texte est dans `index.html` et `mentions-legales.html`, les couleurs et la mise en page dans `style.css`, les captures dans `assets/`.
Les liens des applis pointent vers `flashdevis.opsvera.fr` et `cajoue.opsvera.fr` (sous-domaines à brancher dans Vercel et chez OVH).
