# Site de Chaque Sourire Compte — guide

## Contenu du dossier

| Fichier / dossier | Rôle |
|---|---|
| `index.html` | Le site public |
| `admin.html` | L'espace administrateur du bureau |
| `content.js` | **Tous les textes, chiffres et photos du site** (créé par l'espace admin) |
| autres fichiers (.css, .js, .png) | Mise en page, scripts, logo (ne pas toucher) |

## Voir le site

Double-cliquez sur `index.html` : le site s'ouvre dans le navigateur, même sans connexion.

## Mettre le site en ligne (une seule fois)

Le site n'a besoin d'aucun serveur particulier. Quelques hébergeurs gratuits :

- **Netlify** (le plus simple) : sur app.netlify.com, glissez-déposez le dossier entier.
- **GitHub Pages** : créez un dépôt, déposez-y les fichiers, puis activez *Settings → Pages*.
  Cette solution permet aussi la **publication en un clic** depuis l'espace admin.

## Modifier le site (membres du bureau)

1. Ouvrez `admin.html` (ou `votre-site/admin.html` une fois en ligne).
2. Mot de passe par défaut : **`sourire78`**. Changez-le dans *Paramètres*.
3. Modifiez les rubriques dans le menu de gauche. Tout est enregistré automatiquement sur votre ordinateur.
4. Cliquez sur **Aperçu du site** pour vérifier.
5. Cliquez sur **Publier les modifications** :
   - *Méthode 1* (si le site est sur GitHub) : saisissez la clé d'accès, puis cliquez sur « Publier sur le site ».
   - *Méthode 2* : téléchargez `content.js` et remplacez l'ancien fichier chez l'hébergeur
     (sur Netlify : glissez-déposez à nouveau le dossier avec le nouveau `content.js`).

### Photos

Dans chaque pôle, projet ou partenaire, cliquez sur « Choisir une photo… ». Les photos sont réduites
automatiquement et intégrées dans `content.js`. Si vous en ajoutez beaucoup, il vaut mieux les déposer dans le
dossier `images/` et indiquer leur chemin (ex. : `images/maraude-1.jpg`) : la page reste ainsi plus légère.

### Nombre d'abonnés

Instagram, TikTok et Facebook ne permettent pas à un site de lire librement le nombre d'abonnés.
Pour l'instant, mettez à jour les chiffres dans *Chiffres & abonnés* (une fois par mois, par exemple).
Pour un comptage entièrement automatique, il faut un petit service relié aux API officielles
(Instagram et Facebook via un compte professionnel Meta, TikTok via une application développeur).
Il suffira ensuite de coller son adresse dans le champ « Mise à jour automatique ».

### Sécurité

Le mot de passe de l'espace admin évite les modifications par erreur, mais ce n'est pas une protection forte.
La vraie protection, c'est l'accès à l'hébergement ou la clé GitHub : sans eux, personne ne peut changer le site en ligne.
Ne partagez la clé GitHub qu'avec les membres du bureau.

## Mentions légales, formulaire et statistiques

- **Mentions légales** : page `mentions-legales.html` (lien en bas du site). Les informations se modifient dans l'onglet « Mentions légales » de l'admin.
- **Formulaire de contact** : onglet « Formulaire de contact ». Sans clé Web3Forms, il ouvre la messagerie du visiteur ; avec une clé (gratuite sur web3forms.com), les messages arrivent directement par e-mail.
- **Statistiques de visites** : onglet « Statistiques ». Compteur GoatCounter, sans cookies, visible uniquement par le bureau.
- **Page 404** : `404.html`, affichée automatiquement par GitHub quand une adresse n'existe pas.
- Les polices d'écriture sont hébergées sur le site (`polices.css` et fichiers `police-*.woff2`) : ne pas les supprimer.
