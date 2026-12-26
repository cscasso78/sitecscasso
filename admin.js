/* ==========================================================
   Chaque Sourire Compte — espace administrateur
   ----------------------------------------------------------
   Fonctionnement :
   1. Le contenu publié est lu depuis content.js.
   2. Les modifications sont enregistrées automatiquement comme
      « brouillon » dans ce navigateur (rien n'est perdu si on ferme).
   3. « Aperçu du site » montre le site avec le brouillon.
   4. « Publier » met en ligne : soit directement via GitHub,
      soit en téléchargeant un nouveau content.js à déposer chez l'hébergeur.
   ========================================================== */
(function () {
  const I = window.ICONES;
  const CLE_BROUILLON = 'csc_brouillon';
  const CLE_SESSION = 'csc_admin_ok';
  const CLE_JETON = 'csc_jeton_github';

  const clone = (o) => JSON.parse(JSON.stringify(o));
  const publie = window.CSC_MIGRER(clone(window.SITE_CONTENT || {}));
  let d = clone(publie);
  try {
    const b = localStorage.getItem(CLE_BROUILLON);
    if (b) d = window.CSC_MIGRER(JSON.parse(b));
  } catch (e) { /* brouillon illisible : on repart de la version publiée */ }

  const $ = (s, r = document) => r.querySelector(s);
  const el = (tag, attrs = {}, ...enfants) => {
    const n = document.createElement(tag);
    for (const [k, v] of Object.entries(attrs)) {
      if (k === 'class') n.className = v;
      else if (k === 'html') n.innerHTML = v;
      else if (k.startsWith('on')) n.addEventListener(k.slice(2), v);
      else if (v !== undefined && v !== null && v !== false) n.setAttribute(k, v);
    }
    enfants.flat().forEach((c) => c != null && n.append(c.nodeType ? c : document.createTextNode(c)));
    return n;
  };
  const lire = (o, chemin) => chemin.split('.').reduce((x, k) => (x == null ? undefined : x[k]), o);
  const ecrire = (o, chemin, v) => {
    const ks = chemin.split('.'); const fin = ks.pop();
    const parent = ks.reduce((x, k) => (x[k] = x[k] && typeof x[k] === 'object' ? x[k] : {}), o);
    parent[fin] = v;
  };
  const slug = (t) => String(t || '').normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');

  /* ---------------- Notifications ---------------- */
  let minuteur;
  function toast(msg, type = '') {
    const t = $('#toast');
    t.textContent = msg; t.className = 'toast visible ' + type;
    clearTimeout(minuteur); minuteur = setTimeout(() => (t.className = 'toast'), 4200);
  }

  /* ---------------- Enregistrement du brouillon ---------------- */
  function normaliser() {
    (d.poles || []).forEach((p, i) => { if (!p.id) p.id = slug(p.nom) || 'pole-' + (i + 1); });
  }
  function modifie() { return JSON.stringify(d) !== JSON.stringify(publie); }
  function majEtat() {
    const m = modifie();
    $('#etat').classList.toggle('modifie', m);
    $('#etat-texte').textContent = m ? 'Modifications enregistrées, pas encore publiées' : 'Le site est à jour';
  }
  function changement() {
    normaliser();
    try {
      if (modifie()) localStorage.setItem(CLE_BROUILLON, JSON.stringify(d));
      else localStorage.removeItem(CLE_BROUILLON);
    } catch (e) {
      toast('Mémoire du navigateur pleine : les photos sont trop lourdes. Retirez-en ou utilisez des liens vers des images.', 'erreur');
    }
    majEtat();
  }

  /* ---------------- Description des rubriques ---------------- */
  const ICONES_POLES = [
    ['education', 'Éducation (chapeau de diplômé)'], ['maraude', 'Maraude (lune)'], ['collecte', 'Collecte (carton)'],
    ['social', 'Social (personnes)'], ['humanitaire', 'Humanitaire (globe)'], ['prevention', 'Prévention (bouclier)'],
    ['coeur', 'Cœur'], ['main', 'Main'], ['poignee', 'Poignée de main'], ['livre', 'Livre'], ['maison', 'Maison'],
    ['sante', 'Santé'], ['sport', 'Sport'], ['environnement', 'Environnement (feuille)'], ['etoile', 'Étoile']
  ];
  const image = (c, l, aide) => ({ c, l, t: 'image', aide });

  const SECTIONS = [
    { id: 'general', titre: 'Accueil & général', icone: 'maison',
      aide: 'Les textes principaux affichés en haut du site.',
      blocs: [
        { titre: 'Identité', champs: [
          { c: 'meta.nom', l: 'Nom de l\'association' },
          { c: 'meta.slogan', l: 'Slogan', aide: 'Affiché dans le pied de page.' },
          { c: 'meta.accroche', l: 'Texte d\'accueil', t: 'textarea', aide: 'Le paragraphe sous le grand titre, en haut de la page.' },
          { c: 'meta.zone', l: 'Zones d\'action', aide: 'Petite ligne sous les boutons. Ex. : Mantois · Paris · Yvelines (78)' }
        ] },
        { titre: 'Photo d\'accueil', aide: 'Facultatif. Si une photo est ajoutée, elle apparaît en fond du haut de page, sous un voile vert foncé.', champs: [
          image('image_accueil.src', 'Photo de fond')
        ] }
      ] },

    { id: 'organisation', titre: 'Organisation des parties', icone: 'social', special: rubriqueOrganisation,
      aide: 'Choisissez l\'ordre des parties de la page d\'accueil, masquez-en, ajoutez-en ou retirez-en. Le haut de page (logo, grand titre) reste toujours en premier.' },
    { id: 'chiffres', titre: 'Chiffres & abonnés', icone: 'utilisateurs',
      aide: 'Les chiffres du bandeau sous l\'accueil. Vous pouvez en ajouter, en supprimer et changer leur ordre avec les flèches. Un chiffre à 0 n\'est pas affiché.',
      blocs: [
        { partie: 'chiffres' },
        { titre: 'Les chiffres affichés', champs: [
          { c: 'chiffres.compteurs', t: 'liste', element: 'Chiffre', titreElement: 'libelle', sousTitre: 'valeur',
            nouveau: { libelle: '', valeur: 0, avant: '', apres: '', reseau: '' },
            champs: [
              { c: 'libelle', l: 'Intitulé', aide: 'Ex. : Personnes aidées, Membres, Abonnés Snapchat…' },
              { c: 'valeur', l: 'Nombre', t: 'number' },
              { c: 'avant', l: 'Texte avant le nombre (facultatif)', aide: 'Ex. : « + de »' },
              { c: 'apres', l: 'Texte après le nombre (facultatif)', aide: 'Ex. : « + » pour afficher 13 000+' },
              { c: 'reseau', l: 'Lié à un réseau social ?', t: 'select', aide: 'Si oui, ce chiffre s\'affiche aussi dans la rubrique Contact et peut être mis à jour automatiquement.',
                options: [['', 'Non'], ['instagram', 'Instagram'], ['tiktok', 'TikTok'], ['facebook', 'Facebook'], ['snapchat', 'Snapchat']] }
            ] }
        ] },
        { titre: 'Date du relevé', champs: [
          { c: 'chiffres.mis_a_jour_le', l: 'Chiffres relevés le', t: 'date', aide: 'Pensez à mettre la date du jour quand vous changez les chiffres.' }
        ] },
        { titre: 'Mise à jour automatique (avancé)', aide: 'Si un service de comptage automatique est mis en place un jour, collez ici son adresse. Laissez vide sinon.', champs: [
          { c: 'chiffres.url_compteur_auto', l: 'Adresse du service de comptage', t: 'url', aide: 'Le service doit renvoyer : {"instagram": 1000, "tiktok": 2000, "facebook": 300, "snapchat": 1200}' }
        ] }
      ] },

    { id: 'association', titre: 'L\'association', icone: 'coeur',
      aide: 'La présentation de l\'association et ses valeurs.',
      blocs: [
        { partie: 'association' },
        { titre: 'Présentation', champs: [
          { c: 'apropos.texte', l: 'Texte de présentation', t: 'textarea', aide: 'Laissez une ligne vide pour commencer un nouveau paragraphe.' }
        ] },
        { titre: 'Valeurs', champs: [
          { c: 'apropos.valeurs', t: 'liste', element: 'Valeur', titreElement: 'titre', nouveau: { titre: '', texte: '' }, champs: [
            { c: 'titre', l: 'Valeur' }, { c: 'texte', l: 'Explication', t: 'textarea', court: true }
          ] }
        ] }
      ] },

    { id: 'infos', titre: 'Infos & bureau', icone: 'maison',
      aide: 'Les informations officielles (siège social, local, numéro RNA…) et la présentation des membres du bureau.',
      blocs: [
        { partie: 'infos' },
        { titre: 'Informations clés', aide: 'Chaque ligne s\'affiche comme une petite carte : un intitulé et sa valeur.', champs: [
          { c: 'infos.texte', l: 'Texte d\'introduction (facultatif)', t: 'textarea', court: true },
          { c: 'infos.elements', t: 'liste', element: 'Information', titreElement: 'libelle', sousTitre: 'valeur', nouveau: { libelle: '', valeur: '' }, champs: [
            { c: 'libelle', l: 'Intitulé', aide: 'Ex. : Siège social, Local, Numéro RNA, SIRET, Date de création…' },
            { c: 'valeur', l: 'Valeur', t: 'textarea', court: true }
          ] }
        ] },
        { partie: 'bureau' },
        { titre: 'Membres du bureau', champs: [
          { c: 'bureau.membres', t: 'liste', element: 'Membre', titreElement: 'nom', sousTitre: 'role', nouveau: { nom: '', role: '', photo: '', texte: '' }, champs: [
            { c: 'role', l: 'Rôle', aide: 'Ex. : Président(e), Trésorier(ère), Responsable du pôle Maraude…' },
            { c: 'nom', l: 'Prénom et nom' },
            { c: 'photo', l: 'Photo (facultatif)', t: 'image', max: 600 },
            { c: 'texte', l: 'Petite présentation (facultatif)', t: 'textarea', court: true }
          ] }
        ] }
      ] },
    { id: 'histoire', titre: 'Notre histoire', icone: 'livre',
      aide: 'La frise chronologique de l\'association, de la création à aujourd\'hui.',
      blocs: [
        { partie: 'histoire' },
        { titre: 'Les grandes étapes', aide: 'Elles s\'affichent dans l\'ordre de la liste. Utilisez les flèches pour réordonner.', champs: [
          { c: 'histoire.etapes', t: 'liste', element: 'Étape', titreElement: 'titre', sousTitre: 'date', nouveau: { date: '', titre: '', texte: '' }, champs: [
            { c: 'date', l: 'Date', aide: 'Ex. : 25 mars 2025, Été 2026, 2027…' }, { c: 'titre', l: 'Titre' }, { c: 'texte', l: 'Texte', t: 'textarea', court: true }
          ] }
        ] }
      ] },

    { id: 'poles', titre: 'Les pôles', icone: 'social',
      aide: 'Chaque pôle a une carte sur la page d\'accueil et une page détaillée qui s\'ouvre au clic (texte, actions et photos).',
      blocs: [
        { partie: 'poles' },
        { champs: [
          { c: 'poles', t: 'liste', element: 'Pôle', titreElement: 'nom',
            nouveau: () => ({ id: '', icone: 'coeur', nom: 'Nouveau pôle', resume: '', description: '', actions: [], images: [] }),
            champs: [
              { c: 'nom', l: 'Nom du pôle' },
              { c: 'icone', l: 'Icône', t: 'select', options: ICONES_POLES },
              { c: 'resume', l: 'Résumé (carte de la page d\'accueil)', t: 'textarea', court: true, aide: 'Une ou deux phrases.' },
              { c: 'description', l: 'Description détaillée (page du pôle)', t: 'textarea', aide: 'Laissez une ligne vide pour commencer un nouveau paragraphe.' },
              { c: 'actions', l: 'Liste « Nos actions »', t: 'textes', ajout: 'Ajouter une action' },
              { c: 'images', l: 'Photos du pôle', t: 'liste', sous: true, element: 'Photo', titreElement: 'legende', nouveau: { src: '', legende: '' }, champs: [
                image('src', 'Photo'), { c: 'legende', l: 'Légende' }
              ] },
              { c: 'id', l: 'Identifiant du lien', aide: 'Sert à l\'adresse de la page (ex. : #pole-education). Minuscules, sans espace ni accent. Rempli automatiquement si vide.' }
            ] }
        ] }
      ] },

    { id: 'journal', titre: 'Actions réalisées', icone: 'calendrier',
      aide: 'Le journal de vos actions. Ajoutez une action après chaque maraude, collecte ou mission : la plus récente s\'affiche en premier sur le site.',
      blocs: [
        { partie: 'actions' },
        { titre: 'Les actions', champs: [
          { c: 'journal.items', t: 'liste', element: 'Action', titreElement: 'titre', sousTitre: 'date', ajoutEnHaut: true,
            nouveau: () => ({ date: new Date().toISOString().slice(0, 10), titre: '', lieu: '', pole: '', chiffre: '', texte: '', image: '' }),
            champs: [
              { c: 'titre', l: 'Titre de l\'action', aide: 'Ex. : Maraude de Noël à Paris' },
              { c: 'date', l: 'Date', t: 'date' },
              { c: 'lieu', l: 'Lieu' },
              { c: 'pole', l: 'Pôle concerné', t: 'select', aide: 'L\'action apparaîtra aussi dans la page de ce pôle.',
                options: () => [['', '— Aucun —'], ...(d.poles || []).map((p) => [p.id, p.nom])] },
              { c: 'chiffre', l: 'Chiffre marquant (facultatif)', aide: 'Ex. : 120 repas distribués' },
              { c: 'texte', l: 'Description', t: 'textarea', court: true },
              { c: 'image', l: 'Photo', t: 'image' }
            ] }
        ] },
        { titre: 'Réglage', champs: [
          { c: 'journal.par_page', l: 'Nombre d\'actions affichées avant le bouton « Voir plus »', t: 'number' }
        ] }
      ] },
    { id: 'territoires', titre: 'Où nous agissons', icone: 'lieu',
      aide: 'Les villes et lieux d\'action. « Bientôt » permet d\'annoncer un projet (Créteil, le local…).',
      blocs: [
        { partie: 'territoires' },
        { champs: [
          { c: 'territoires', t: 'liste', element: 'Lieu', titreElement: 'nom', nouveau: { nom: '', statut: 'actif', texte: '' }, champs: [
            { c: 'nom', l: 'Nom du lieu' },
            { c: 'statut', l: 'Statut', t: 'select', options: [['actif', 'Actif'], ['bientot', 'Bientôt']] },
            { c: 'texte', l: 'Description', t: 'textarea', court: true }
          ] }
        ] }
      ] },

    { id: 'projets', titre: 'Projets & missions', icone: 'humanitaire',
      aide: 'Les missions humanitaires et grands projets. Le compte à rebours se règle avec la date de départ.',
      blocs: [
        { partie: 'projets' },
        { champs: [
          { c: 'projets', t: 'liste', element: 'Projet', titreElement: 'titre', sousTitre: 'periode',
            nouveau: { titre: 'Nouveau projet', pays: '', lieu: '', periode: '', date_depart: '', statut: 'En préparation', description: '', image: { src: '', legende: '' } },
            champs: [
              { c: 'titre', l: 'Titre du projet' },
              { c: 'pays', l: 'Pays (affiché en grand sur la photo)' },
              { c: 'lieu', l: 'Lieu précis' },
              { c: 'periode', l: 'Période affichée', aide: 'Ex. : Février 2027' },
              { c: 'date_depart', l: 'Date de départ (compte à rebours)', t: 'date', aide: 'Laissez vide pour ne pas afficher de compte à rebours.' },
              { c: 'statut', l: 'Statut', aide: 'Ex. : En préparation, Terminé, Collecte en cours…' },
              { c: 'description', l: 'Description', t: 'textarea' },
              image('image.src', 'Photo du projet')
            ] }
        ] }
      ] },

    { id: 'finances', titre: 'Bilan financier', icone: 'livre',
      aide: 'Les ressources et dépenses de l\'association. Les barres et les pourcentages sont calculés automatiquement.',
      blocs: [
        { partie: 'finances' },
        { titre: 'Présentation', champs: [
          { c: 'finances.exercice', l: 'Exercice', aide: 'Ex. : Exercice 2025-2026' },
          { c: 'finances.texte', l: 'Texte d\'explication', t: 'textarea', court: true },
          { c: 'finances.document', l: 'Lien vers le bilan complet (PDF, facultatif)', t: 'url', aide: 'Astuce : déposez le PDF sur GitHub à côté de index.html (ex. : bilan-2026.pdf), puis écrivez simplement bilan-2026.pdf ici.' }
        ] },
        { titre: 'Ressources (argent reçu)', champs: [
          { c: 'finances.ressources', t: 'liste', element: 'Ressource', titreElement: 'libelle', sousTitre: 'montant', nouveau: { libelle: '', montant: 0 }, champs: [
            { c: 'libelle', l: 'Intitulé', aide: 'Ex. : Dons, Adhésions, Subventions…' }, { c: 'montant', l: 'Montant (€)', t: 'number' }
          ] }
        ] },
        { titre: 'Dépenses (argent utilisé)', champs: [
          { c: 'finances.depenses', t: 'liste', element: 'Dépense', titreElement: 'libelle', sousTitre: 'montant', nouveau: { libelle: '', montant: 0 }, champs: [
            { c: 'libelle', l: 'Intitulé', aide: 'Ex. : Maraudes, Missions humanitaires, Fonctionnement…' }, { c: 'montant', l: 'Montant (€)', t: 'number' }
          ] }
        ] },
        { titre: 'Chiffres clés (facultatif)', aide: 'De grands chiffres mis en avant au-dessus du bilan. Ex. : « 85 % » — « des dépenses consacrées aux actions ».', champs: [
          { c: 'finances.chiffres_cles', t: 'liste', element: 'Chiffre clé', titreElement: 'valeur', sousTitre: 'libelle', nouveau: { valeur: '', libelle: '' }, champs: [
            { c: 'valeur', l: 'Chiffre', aide: 'Ex. : 85 %' }, { c: 'libelle', l: 'Explication' }
          ] }
        ] }
      ] },

    { id: 'transparence', titre: 'Transparence', icone: 'prevention',
      aide: 'Vos engagements et vos documents officiels (statuts, procès-verbaux, rapports…).',
      blocs: [
        { partie: 'transparence' },
        { titre: 'Texte et engagements', champs: [
          { c: 'transparence.texte', l: 'Texte', t: 'textarea', court: true },
          { c: 'transparence.engagements', l: 'Engagements', t: 'textes', ajout: 'Ajouter un engagement' }
        ] },
        { titre: 'Documents', aide: 'Sans lien, le document est indiqué « disponible sur demande par e-mail ».', champs: [
          { c: 'transparence.documents', t: 'liste', element: 'Document', titreElement: 'titre', nouveau: { titre: '', description: '', lien: '' }, champs: [
            { c: 'titre', l: 'Titre du document' }, { c: 'description', l: 'Description (facultatif)' },
            { c: 'lien', l: 'Lien (facultatif)', t: 'url', aide: 'Déposez le PDF sur GitHub à côté de index.html, puis écrivez son nom ici (ex. : statuts.pdf).' }
          ] }
        ] }
      ] },
    { id: 'partenaires', titre: 'Partenaires', icone: 'poignee',
      aide: 'Vos partenaires, rangés par catégories. Vous pouvez créer, renommer, réordonner ou supprimer des catégories (ex. : « Hôpitaux partenaires »), puis y ajouter des partenaires.',
      blocs: [
        { partie: 'partenaires' },
        { titre: 'Catégories de partenaires', aide: 'Cliquez sur une catégorie pour la modifier et gérer ses partenaires. Une catégorie vide n\'apparaît pas sur le site.', champs: [
          { c: 'partenaires.groupes', t: 'liste', element: 'Catégorie', titreElement: 'titre',
            titreDe: (g, i) => (g.titre || `Catégorie ${i + 1}`) + ` — ${(g.partenaires || []).length} partenaire${(g.partenaires || []).length > 1 ? 's' : ''}`,
            confirmSuppr: (g) => `Supprimer la catégorie « ${g.titre || 'sans titre'} » et TOUS ses partenaires ?`,
            nouveau: () => ({ titre: 'Nouvelle catégorie', style: 'cartes', partenaires: [] }),
            champs: [
              { c: 'titre', l: 'Titre de la catégorie', aide: 'Ex. : Hôpitaux partenaires, Écoles partenaires, Villes qui nous soutiennent…' },
              { c: 'style', l: 'Affichage', t: 'select', options: [
                ['cartes', 'Cartes (nom, petite étiquette, description, logo)'],
                ['logos', 'Logos seuls (ou nom en grand si pas de logo)']] },
              { c: 'partenaires', l: 'Partenaires de cette catégorie', t: 'liste', sous: true, element: 'Partenaire', titreElement: 'nom', sousTitre: 'etiquette',
                nouveau: { nom: '', etiquette: '', texte: '', logo: '', lien: '' },
                champs: [
                  { c: 'nom', l: 'Nom' },
                  { c: 'etiquette', l: 'Petite étiquette (facultatif)', aide: 'Affichée au-dessus du nom, ex. : Maroc, Yvelines (78), Paris… (mode « Cartes » uniquement)' },
                  { c: 'texte', l: 'Description (facultatif)', t: 'textarea', court: true },
                  { c: 'logo', l: 'Logo (facultatif)', t: 'image', logo: true },
                  { c: 'lien', l: 'Site internet (facultatif)', t: 'url' }
                ] }
            ] }
        ] }
      ] },

    { id: 'contact', titre: 'Contact & réseaux', icone: 'mail',
      aide: 'Adresse e-mail, lien de don et réseaux sociaux.',
      blocs: [
        { partie: 'soutenir' },
        { partie: 'contact' },
        { titre: 'Contact', champs: [
          { c: 'contact.email', l: 'E-mail de l\'association', t: 'email' },
          { c: 'contact.paypal', l: 'Lien PayPal (boutons « Faire un don »)', t: 'url' },
          { c: 'contact.whatsapp', l: 'Lien du groupe WhatsApp (bouton « Adhérer »)', t: 'url' },
          { c: 'contact.helloasso', l: 'Page HelloAsso (utilisée si PayPal ou WhatsApp est vide)', t: 'url' }
        ] },
        { titre: 'Réseaux sociaux', aide: 'Laissez le pseudo vide pour masquer un réseau.', grille: true, champs: [
          { c: 'contact.instagram.pseudo', l: 'Instagram — pseudo' }, { c: 'contact.instagram.lien', l: 'Instagram — lien', t: 'url' },
          { c: 'contact.tiktok.pseudo', l: 'TikTok — pseudo' }, { c: 'contact.tiktok.lien', l: 'TikTok — lien', t: 'url' },
          { c: 'contact.facebook.pseudo', l: 'Facebook — nom de la page' }, { c: 'contact.facebook.lien', l: 'Facebook — lien', t: 'url', aide: 'Collez l\'adresse exacte de la page Facebook.' },
          { c: 'contact.snapchat.pseudo', l: 'Snapchat — pseudo' }, { c: 'contact.snapchat.lien', l: 'Snapchat — lien', t: 'url' }
        ] }
      ] },

    { id: 'formulaire', titre: 'Formulaire de contact', icone: 'mail',
      aide: 'Le formulaire affiché dans la partie Contact. Les messages arrivent par e-mail.',
      blocs: [
        { titre: 'Réglages', champs: [
          { c: 'formulaire.actif', t: 'case', defautVrai: true, l: 'Afficher le formulaire de contact sur le site' },
          { c: 'formulaire.cle_web3forms', l: 'Clé d\'accès Web3Forms', aide: 'Sans clé, le formulaire ouvre la messagerie du visiteur avec son message déjà écrit. Avec une clé, les messages sont envoyés directement dans votre boîte mail (voir ci-dessous).' },
          { c: 'formulaire.sujets', l: 'Choix proposés dans « Objet »', t: 'textes', ajout: 'Ajouter un objet' }
        ] },
        { titre: 'Obtenir une clé Web3Forms (gratuit, 2 minutes)', champs: [
          { t: 'note', texte: '1. Allez sur web3forms.com et cliquez sur « Create your Access Key ». 2. Entrez l\'adresse e-mail de l\'association (celle qui recevra les messages). 3. Ouvrez l\'e-mail reçu et copiez la clé (une suite de lettres et de chiffres). 4. Collez-la dans le champ ci-dessus, puis publiez. Pensez à vérifier le dossier « Spam » de la boîte mail les premiers jours.' }
        ] }
      ] },

    { id: 'stats', titre: 'Statistiques', icone: 'utilisateurs', special: rubriqueStatistiques,
      aide: 'Le nombre de visites du site. Ces chiffres ne sont visibles que par le bureau, jamais par le public.' },

    { id: 'legal', titre: 'Mentions légales', icone: 'livre',
      aide: 'Les informations de la page « Mentions légales et confidentialité » (lien en bas du site). À mettre à jour si le président ou le siège change.',
      blocs: [
        { titre: 'Éditeur du site', champs: [
          { c: 'legal.nom', l: 'Nom de l\'association' },
          { c: 'legal.forme', l: 'Forme juridique' },
          { c: 'legal.rna', l: 'Numéro RNA' },
          { c: 'legal.siege', l: 'Adresse du siège social' }
        ] },
        { titre: 'Responsable de la publication', aide: 'En général le ou la président(e) de l\'association.', champs: [
          { c: 'legal.responsable', l: 'Prénom et nom' },
          { c: 'legal.qualite', l: 'Fonction', aide: 'Ex. : Président, Présidente' }
        ] },
        { titre: 'Hébergement et données', champs: [
          { c: 'legal.hebergeur', l: 'Hébergeur du site', t: 'textarea', court: true },
          { c: 'legal.registrar', l: 'Gestionnaire du nom de domaine', t: 'textarea', court: true },
          { c: 'legal.conservation', l: 'Durée de conservation des messages', aide: 'Ex. : 3 ans après le dernier échange' },
          { c: 'legal.mis_a_jour_le', l: 'Date de dernière mise à jour', t: 'date' }
        ] },
        { titre: 'Voir la page', champs: [
          { t: 'note', texte: 'La page se trouve à l\'adresse chaquesourirecompte.org/mentions-legales.html. Pour voir vos changements avant de publier, ouvrez mentions-legales.html?apercu=1.' }
        ] }
      ] },

    { sep: true },
    { id: 'publier', titre: 'Publier', icone: 'etoile', special: rubriquePublier },
    { id: 'parametres', titre: 'Paramètres', icone: 'prevention', special: rubriqueParametres }
  ];

  /* ---------------- Construction des champs ---------------- */
  const ouverts = new WeakSet(); // éléments de liste dépliés

  function champ(f, obj) {
    if (f.t === 'case') {
      const v0 = lire(obj, f.c);
      const coche = f.defautVrai ? v0 !== false : !!v0;
      return el('div', { class: 'champ' }, el('label', { class: 'case' },
        el('input', { type: 'checkbox', checked: coche, onchange: (e) => { ecrire(obj, f.c, e.target.checked); changement(); if (f.apres) f.apres(); } }),
        el('span', {}, f.l)), f.aide ? el('span', { class: 'aide' }, f.aide) : null);
    }
    if (f.t === 'note') {
      return el('div', { class: 'champ' }, el('div', { class: 'encadre' }, f.texte || '',
        f.aller ? el('div', { style: 'margin-top:10px' }, el('button', { type: 'button', class: 'btn btn-contour btn-petit', onclick: () => ouvrir(f.aller) }, 'Modifier le contenu de cette partie →')) : null));
    }
    const w = el('div', { class: 'champ' });
    const id = 'c' + Math.random().toString(36).slice(2, 9);
    if (f.l) w.append(el(f.t === 'liste' || f.t === 'textes' || f.t === 'image' ? 'div' : 'label', { class: 'label', for: id }, f.l));
    if (f.aide) w.append(el('span', { class: 'aide' }, f.aide));
    const v = lire(obj, f.c);

    switch (f.t) {
      case 'textarea': {
        w.append(el('textarea', { id, class: f.court ? 'court' : '', oninput: (e) => { ecrire(obj, f.c, e.target.value); changement(); } }, v ?? ''));
        break;
      }
      case 'select': {
        const s = el('select', { id, onchange: (e) => { ecrire(obj, f.c, e.target.value); changement(); } },
          (typeof f.options === 'function' ? f.options() : f.options).map(([val, txt]) => el('option', { value: val, selected: val === (v ?? '') }, txt)));
        w.append(s);
        break;
      }
      case 'image': w.append(champImage(f, obj)); break;
      case 'textes': w.append(champTextes(f, obj)); break;
      case 'liste': w.append(champListe(f, obj)); break;
      default: {
        const type = f.t || 'text';
        w.append(el('input', { id, type, value: v ?? '', oninput: (e) => {
          ecrire(obj, f.c, type === 'number' ? (e.target.value === '' ? 0 : Number(e.target.value)) : e.target.value); changement();
        } }));
      }
    }
    return w;
  }

  function champTextes(f, obj) {
    if (!Array.isArray(lire(obj, f.c))) ecrire(obj, f.c, []);
    const arr = lire(obj, f.c);
    const box = el('div', { class: 'textes' });
    const dessiner = () => {
      box.replaceChildren(
        ...arr.map((t, i) => el('div', { class: 'texte-ligne' },
          el('input', { type: 'text', value: t, class: '', style: 'padding:9px 12px;border:1px solid var(--ligne);background:var(--papier);font:inherit;border-radius:3px', oninput: (e) => { arr[i] = e.target.value; changement(); } }),
          el('button', { type: 'button', class: 'btn-icone', title: 'Monter', disabled: i === 0, html: '↑', onclick: () => { [arr[i - 1], arr[i]] = [arr[i], arr[i - 1]]; changement(); dessiner(); } }),
          el('button', { type: 'button', class: 'btn-icone suppr', title: 'Supprimer', html: I.fermer, onclick: () => { arr.splice(i, 1); changement(); dessiner(); } })
        )),
        el('div', {}, el('button', { type: 'button', class: 'btn btn-contour btn-petit', onclick: () => { arr.push(''); changement(); dessiner(); box.querySelectorAll('input')[arr.length - 1].focus(); } }, '+ ' + (f.ajout || 'Ajouter')))
      );
    };
    dessiner();
    return box;
  }

  function champListe(f, obj) {
    if (!Array.isArray(lire(obj, f.c))) ecrire(obj, f.c, []);
    const arr = lire(obj, f.c);
    const box = el('div', { class: f.sous ? 'sous-liste' : '' });
    const titreDe = (it, i) => {
      if (f.titreDe) return f.titreDe(it, i);
      const t = (it[f.titreElement] || '').trim();
      const st = f.sousTitre && it[f.sousTitre] ? ' — ' + it[f.sousTitre] : '';
      return (t || `${f.element} ${i + 1}`) + st;
    };
    const dessiner = () => {
      const liste = el('div', { class: 'liste' });
      arr.forEach((it, i) => {
        const titre = el('span', { class: 'titre' }, titreDe(it, i));
        const elem = el('div', { class: 'element' + (ouverts.has(it) ? ' ouvert' : '') });
        const bouton = (html, title, action, opts = {}) => el('button', { type: 'button', class: 'btn-icone' + (opts.suppr ? ' suppr' : ''), title, disabled: opts.disabled, html, onclick: (e) => { e.stopPropagation(); action(); } });
        const tete = el('div', { class: 'element-tete', onclick: () => { elem.classList.toggle('ouvert'); elem.classList.contains('ouvert') ? ouverts.add(it) : ouverts.delete(it); } },
          el('span', { class: 'chevron', html: I.fleche }),
          el('span', { class: 'num' }, String(i + 1)),
          titre,
          bouton('↑', 'Monter', () => { [arr[i - 1], arr[i]] = [arr[i], arr[i - 1]]; changement(); dessiner(); }, { disabled: i === 0 }),
          bouton('↓', 'Descendre', () => { [arr[i + 1], arr[i]] = [arr[i], arr[i + 1]]; changement(); dessiner(); }, { disabled: i === arr.length - 1 }),
          bouton(I.fermer, 'Supprimer', () => {
            if (confirm(f.confirmSuppr ? f.confirmSuppr(it) : `Supprimer « ${titreDe(it, i)} » ?`)) { arr.splice(i, 1); changement(); dessiner(); }
          }, { suppr: true })
        );
        const corps = el('div', { class: 'element-corps', oninput: () => { titre.textContent = titreDe(it, i); } });
        corps.append(...(typeof f.champs === 'function' ? f.champs(it) : f.champs).map((sf) => champ(sf, it)));
        elem.append(tete, corps);
        liste.append(elem);
      });
      const ajouter = f.ajouteur
        ? f.ajouteur(arr, (n) => { ouverts.add(n); changement(); dessiner(); })
        : el('button', { type: 'button', class: 'btn btn-contour btn-petit ajouter', onclick: () => {
          const n = typeof f.nouveau === 'function' ? f.nouveau() : clone(f.nouveau || {});
          f.ajoutEnHaut ? arr.unshift(n) : arr.push(n); ouverts.add(n); changement(); dessiner();
        } }, `+ Ajouter : ${f.element.toLowerCase()}`);
      box.replaceChildren(...(f.ajoutEnHaut && !f.ajouteur ? [ajouter, liste] : [liste, ajouter]));
    };
    dessiner();
    return box;
  }

  function champImage(f, obj) {
    const box = el('div', { class: 'image-champ' });
    const vignette = el('div', { class: 'vignette' });
    const lien = el('input', { type: 'text', placeholder: 'ou collez un lien / chemin, ex. : images/maraude-1.jpg' });
    const info = el('small');
    const majVue = () => {
      const v = lire(obj, f.c) || '';
      vignette.replaceChildren(v ? el('img', { src: v, alt: '' }) : el('span', {}, 'Aucune photo'));
      if (v.startsWith('data:')) { lien.value = ''; info.textContent = `Photo importée depuis l'ordinateur (${Math.round(v.length * 0.75 / 1024)} Ko).`; }
      else { lien.value = v; info.textContent = v ? '' : 'JPG ou PNG. Les grandes photos sont réduites automatiquement.'; }
    };
    const fichier = el('input', { type: 'file', accept: 'image/*', hidden: true, onchange: async (e) => {
      const file = e.target.files[0]; if (!file) return;
      try {
        const url = await reduireImage(file, f.max || (f.logo ? 500 : 1400), f.logo);
        ecrire(obj, f.c, url); changement(); majVue();
        toast('Photo ajoutée. Pensez à publier pour la mettre en ligne.', 'ok');
      } catch (err) { toast('Impossible de lire cette image.', 'erreur'); }
      e.target.value = '';
    } });
    lien.addEventListener('change', () => { ecrire(obj, f.c, lien.value.trim()); changement(); majVue(); });
    box.append(vignette, el('div', { class: 'image-outils' },
      el('div', { class: 'boutons' },
        el('button', { type: 'button', class: 'btn btn-vert btn-petit', onclick: () => fichier.click() }, 'Choisir une photo…'),
        el('button', { type: 'button', class: 'btn btn-danger btn-petit', onclick: () => { ecrire(obj, f.c, ''); changement(); majVue(); } }, 'Retirer')),
      lien, info, fichier));
    majVue();
    return box;
  }

  function reduireImage(file, max, garderPng) {
    return new Promise((ok, ko) => {
      const lecteur = new FileReader();
      lecteur.onerror = ko;
      lecteur.onload = () => {
        const img = new Image();
        img.onerror = ko;
        img.onload = () => {
          const r = Math.min(1, max / Math.max(img.width, img.height));
          const c = document.createElement('canvas');
          c.width = Math.round(img.width * r); c.height = Math.round(img.height * r);
          const ctx = c.getContext('2d');
          const png = garderPng && /png|svg|webp/.test(file.type);
          if (!png) { ctx.fillStyle = '#fff'; ctx.fillRect(0, 0, c.width, c.height); }
          ctx.drawImage(img, 0, 0, c.width, c.height);
          ok(png ? c.toDataURL('image/png') : c.toDataURL('image/jpeg', 0.8));
        };
        img.src = lecteur.result;
      };
      lecteur.readAsDataURL(file);
    });
  }

  /* ---------------- Parties de la page ---------------- */
  const ONGLET_DE = { chiffres: 'chiffres', association: 'association', infos: 'infos', bureau: 'infos', histoire: 'histoire', poles: 'poles',
    actions: 'journal', territoires: 'territoires', projets: 'projets', finances: 'finances', transparence: 'transparence',
    partenaires: 'partenaires', soutenir: 'contact', contact: 'contact' };
  const nomPartie = (s) => s.type === 'libre' ? (s.titre || 'Partie libre') : (window.CSC_PARTIES[s.type] || {}).nom || s.type;

  function blocPartie(type) {
    d.sections = d.sections || [];
    const s = d.sections.find((x) => x.type === type);
    const nom = (window.CSC_PARTIES[type] || {}).nom || type;
    const bloc = el('div', { class: 'bloc bloc-partie' }, el('h3', {}, 'Partie « ' + nom + ' »'));
    if (!s) {
      bloc.append(el('span', { class: 'aide' }, 'Cette partie a été retirée du site. Son contenu est conservé.'),
        el('button', { class: 'btn btn-vert btn-petit', onclick: () => {
          d.sections.push(window.CSC_NOUVELLE_PARTIE(type, true)); changement(); ouvrir(rubriqueActive);
          toast('Partie remise sur le site (en bas de page). Changez sa place dans « Organisation des parties ».', 'ok');
        } }, 'Remettre cette partie sur le site'));
      return bloc;
    }
    bloc.append(champ({ c: 'visible', t: 'case', defautVrai: true, l: 'Partie publiée (visible par le public)', aide: 'Décochez pour préparer la partie sans la montrer. Elle reste visible dans « Aperçu du site ».' }, s));
    if (type !== 'chiffres') {
      const g = el('div', { class: 'grille-2' });
      g.append(champ({ c: 'sur_titre', l: 'Petit titre (au-dessus)' }, s), champ({ c: 'titre', l: 'Titre' }, s));
      bloc.append(g, champ({ c: 'intro', l: 'Texte d\'introduction (facultatif)', t: 'textarea', court: true }, s));
    }
    bloc.append(el('span', { class: 'aide', style: 'margin-top:8px' }, 'Pour changer sa place dans la page ou son lien dans le menu : onglet « Organisation des parties ».'));
    return bloc;
  }

  function rubriqueOrganisation(c) {
    d.sections = d.sections || [];
    const f = {
      c: 'sections', t: 'liste', element: 'Partie',
      titreDe: (s) => nomPartie(s) + (s.visible === false ? '  ·  masquée' : ''),
      confirmSuppr: (s) => s.type === 'libre'
        ? `Supprimer définitivement la partie « ${nomPartie(s)} » et son contenu ?`
        : `Retirer « ${nomPartie(s)} » du site ?\n\nSon contenu n'est PAS effacé : vous pourrez la remettre avec « Ajouter une partie ». Pour simplement la cacher, décochez plutôt « Partie publiée ».`,
      champs: (s) => {
        const base = [{ c: 'visible', t: 'case', defautVrai: true, l: 'Partie publiée (visible par le public)', apres: () => ouvrir('organisation') }];
        if (s.type !== 'chiffres') base.push(
          { c: 'menu', t: 'case', l: 'Afficher un lien vers cette partie dans le menu du haut' },
          { c: 'menu_label', l: 'Texte du lien dans le menu', aide: 'Court, ex. : Nos actions' });
        if (s.type === 'libre') return base.concat([
          { c: 'sur_titre', l: 'Petit titre (au-dessus)' }, { c: 'titre', l: 'Titre' },
          { c: 'intro', l: 'Phrase d\'introduction (facultatif)', t: 'textarea', court: true },
          { c: 'texte', l: 'Texte', t: 'textarea', aide: 'Laissez une ligne vide pour commencer un nouveau paragraphe.' },
          { c: 'image', l: 'Photo (facultatif)', t: 'image' },
          { c: 'bouton_texte', l: 'Texte du bouton (facultatif)', aide: 'Ex. : Participer, En savoir plus…' },
          { c: 'bouton_lien', l: 'Lien du bouton', aide: 'Une adresse internet, ou #contact pour renvoyer vers une partie de la page.' },
          { c: 'fond', l: 'Couleur de fond', t: 'select', options: [['clair', 'Clair'], ['creme', 'Crème'], ['vert', 'Vert foncé'], ['bordeaux', 'Bordeaux']] },
          { c: 'centre', t: 'case', l: 'Centrer le titre' }
        ]);
        return base.concat([{ t: 'note', texte: 'Le contenu de cette partie se modifie dans son onglet.', aller: ONGLET_DE[s.type] }]);
      },
      ajouteur: (arr, apresAjout) => {
        const choix = el('select', { style: 'padding:9px 12px;border:1px solid var(--ligne);background:#fff;font:inherit;border-radius:3px' },
          Object.keys(window.CSC_PARTIES).filter((t) => t === 'libre' || !arr.some((s) => s.type === t))
            .map((t) => el('option', { value: t }, t === 'libre' ? 'Partie libre (texte, photo, bouton) — à créer' : window.CSC_PARTIES[t].nom)));
        return el('div', { class: 'bloc', style: 'margin:18px 0 0;background:var(--papier)' },
          el('h3', { style: 'font-size:1.25rem' }, 'Ajouter une partie'),
          el('div', { class: 'ligne-boutons', style: 'align-items:center' }, choix,
            el('button', { type: 'button', class: 'btn btn-bordeaux btn-petit', onclick: () => {
              const t = choix.value, libre = t === 'libre';
              const n = window.CSC_NOUVELLE_PARTIE(t, !libre);
              arr.push(n); apresAjout(n);
              toast(libre ? 'Partie libre ajoutée en bas de la liste, masquée : remplissez-la, puis cochez « Partie publiée ».' : 'Partie ajoutée en bas de la liste. Déplacez-la avec les flèches.', 'ok');
            } }, 'Ajouter')),
          el('span', { class: 'aide', style: 'margin-top:10px' }, 'Les parties déjà présentes sur la page ne sont pas proposées. Une « partie libre » permet de créer une rubrique de votre choix.'));
      }
    };
    c.append(el('div', { class: 'bloc' },
      el('span', { class: 'aide' }, 'Utilisez ↑ et ↓ pour changer l\'ordre. Cliquez sur une partie pour la régler. Vérifiez le résultat avec « Aperçu du site ».'),
      champListe(f, d)));
  }

  function rubriqueStatistiques(c) {
    d.stats = d.stats || {};
    const code = () => String(d.stats.goatcounter || '').trim().toLowerCase();
    const bloc1 = el('div', { class: 'bloc' }, el('h3', {}, 'Voir les statistiques'));
    if (code()) {
      bloc1.append(
        el('span', { class: 'aide' }, 'Le tableau de bord s\'ouvre sur GoatCounter. Connectez-vous avec l\'e-mail et le mot de passe du compte GoatCounter de l\'association.'),
        el('div', { class: 'ligne-boutons' },
          el('a', { class: 'btn btn-bordeaux', href: `https://${code()}.goatcounter.com`, target: '_blank', rel: 'noopener' }, 'Ouvrir le tableau de bord ↗')));
    } else {
      bloc1.append(el('div', { class: 'encadre' }, 'Le compteur n\'est pas encore activé. Suivez les étapes ci-dessous.'));
    }
    c.append(bloc1);

    const b2 = el('div', { class: 'bloc' }, el('h3', {}, 'Activer le compteur (une seule fois)'),
      el('ol', { class: 'etapes-pub' },
        el('li', {}, el('span', { html: 'Allez sur <b>goatcounter.com</b> et cliquez sur <b>Sign up</b>. Service gratuit pour les associations, sans publicité et sans cookies.' })),
        el('li', {}, el('span', { html: 'Dans <b>Code</b>, choisissez un nom court, par exemple <code>chaquesourirecompte</code>. Utilisez l\'e-mail de l\'association et un mot de passe à garder précieusement.' })),
        el('li', {}, el('span', {}, 'Recopiez ce code ci-dessous, puis publiez les modifications.'))));
    b2.append(champ({ c: 'goatcounter', l: 'Code GoatCounter', aide: 'Uniquement le code, ex. : chaquesourirecompte (sans « https:// » ni « .goatcounter.com »)' }, d.stats));
    c.append(b2);

    const exclu = localStorage.getItem('skipgc') === 't';
    c.append(el('div', { class: 'bloc' }, el('h3', {}, 'Ne pas compter mes propres visites'),
      el('span', { class: 'aide' }, 'À faire sur chaque ordinateur ou téléphone utilisé par un membre du bureau, pour que vos visites ne gonflent pas les chiffres.'),
      el('div', { class: 'ligne-boutons' },
        el('button', { class: 'btn ' + (exclu ? 'btn-contour' : 'btn-vert'), onclick: () => {
          exclu ? localStorage.removeItem('skipgc') : localStorage.setItem('skipgc', 't');
          toast(exclu ? 'Vos visites seront de nouveau comptées sur cet appareil.' : 'Vos visites ne seront plus comptées sur cet appareil.', 'ok');
          ouvrir('stats');
        } }, exclu ? 'Recompter mes visites sur cet appareil' : 'Ne plus compter mes visites sur cet appareil'))));
  }

  /* ---------------- Affichage des rubriques ---------------- */
  let rubriqueActive = 'general';

  function afficherOnglets() {
    $('#onglets').replaceChildren(...SECTIONS.map((s) => s.sep ? el('li', { class: 'sep' }) :
      el('li', {}, el('button', { class: s.id === rubriqueActive ? 'actif' : '', html: (I[s.icone] || '') + `<span>${s.titre}</span>`, onclick: () => ouvrir(s.id) }))));
  }

  function ouvrir(id) {
    rubriqueActive = id;
    const s = SECTIONS.find((x) => x.id === id);
    const c = $('#contenu');
    c.replaceChildren(el('h2', {}, s.titre));
    if (s.aide) c.append(el('p', { class: 'aide-section' }, s.aide));
    if (s.special) s.special(c);
    else s.blocs.forEach((b) => {
      if (b.partie) { c.append(blocPartie(b.partie)); return; }
      const bloc = el('div', { class: 'bloc' });
      if (b.titre) bloc.append(el('h3', {}, b.titre));
      if (b.aide) bloc.append(el('span', { class: 'aide' }, b.aide));
      const zone = b.grille ? el('div', { class: 'grille-2' }) : bloc;
      b.champs.forEach((f) => zone.append(champ(f, d)));
      if (b.grille) bloc.append(zone);
      c.append(bloc);
    });
    afficherOnglets();
    scrollTo(0, 0);
  }

  /* ---------------- Publication ---------------- */
  function texteContenu() {
    normaliser();
    const date = new Date().toLocaleString('fr-FR');
    return `/* =====================================================================\n   CONTENU DU SITE — Chaque Sourire Compte\n   Généré par l'espace administrateur le ${date}.\n   Ne pas modifier à la main : utilisez admin.html.\n   ===================================================================== */\nwindow.SITE_CONTENT = ${JSON.stringify(d, null, 2)};\n`;
  }

  function telecharger() {
    const blob = new Blob([texteContenu()], { type: 'text/javascript;charset=utf-8' });
    const a = el('a', { href: URL.createObjectURL(blob), download: 'content.js' });
    document.body.append(a); a.click(); a.remove();
    setTimeout(() => URL.revokeObjectURL(a.href), 2000);
    toast('Fichier content.js téléchargé. Déposez-le chez votre hébergeur pour mettre le site à jour.', 'ok');
  }

  function base64Utf8(s) {
    const octets = new TextEncoder().encode(s);
    let bin = '';
    for (let i = 0; i < octets.length; i += 0x8000) bin += String.fromCharCode.apply(null, octets.subarray(i, i + 0x8000));
    return btoa(bin);
  }

  async function publierGithub(jeton) {
    const g = d.admin?.github || {};
    if (!g.proprietaire || !g.depot) throw new Error('GitHub n\'est pas configuré (onglet Paramètres).');
    const branche = g.branche || 'main';
    const url = `https://api.github.com/repos/${encodeURIComponent(g.proprietaire)}/${encodeURIComponent(g.depot)}/contents/${(g.chemin || 'content.js').split('/').map(encodeURIComponent).join('/')}`;
    const entetes = { Authorization: 'Bearer ' + jeton, Accept: 'application/vnd.github+json' };
    let sha;
    const r = await fetch(`${url}?ref=${encodeURIComponent(branche)}`, { headers: entetes });
    if (r.ok) sha = (await r.json()).sha;
    else if (r.status === 401) throw new Error('Clé d\'accès GitHub refusée ou expirée.');
    else if (r.status !== 404) throw new Error(`GitHub a répondu : erreur ${r.status}.`);
    const corps = { message: 'Mise à jour du contenu depuis l\'espace administrateur', content: base64Utf8(texteContenu()), branch: branche };
    if (sha) corps.sha = sha;
    const p = await fetch(url, { method: 'PUT', headers: { ...entetes, 'Content-Type': 'application/json' }, body: JSON.stringify(corps) });
    if (!p.ok) {
      const m = await p.json().catch(() => ({}));
      throw new Error(p.status === 404 || p.status === 403 ? 'Accès refusé : vérifiez le dépôt et les droits de la clé.' : (m.message || `Erreur ${p.status}`));
    }
  }

  function rubriquePublier(c) {
    const g = d.admin?.github || {};
    const githubPret = g.proprietaire && g.depot;
    c.append(el('p', { class: 'aide-section' }, 'Vos modifications sont enregistrées automatiquement sur cet ordinateur, mais elles ne sont visibles par le public qu\'après publication.'));

    // État
    c.append(el('div', { class: 'bloc' },
      el('h3', {}, modifie() ? 'Des modifications attendent d\'être publiées' : 'Le site est à jour'),
      el('span', { class: 'aide' }, modifie() ? 'Vérifiez-les avec « Aperçu du site », puis publiez.' : 'Aucune modification en attente.'),
      el('div', { class: 'ligne-boutons' }, el('button', { class: 'btn btn-contour', onclick: apercu }, 'Aperçu du site'))));

    // Méthode 1 : GitHub
    const jetonMemo = localStorage.getItem(CLE_JETON) || '';
    const jeton = el('input', { type: 'password', id: 'jeton', value: jetonMemo, placeholder: 'github_pat_…' });
    const memo = el('input', { type: 'checkbox', id: 'memo', checked: !!jetonMemo });
    const bloc1 = el('div', { class: 'bloc' },
      el('h3', {}, 'Méthode 1 — Publication directe (recommandée)'),
      el('span', { class: 'aide' }, 'Si le site est hébergé sur GitHub (GitHub Pages, Netlify, Vercel…), un clic suffit : le site est mis à jour en 1 à 2 minutes.'));
    if (!githubPret) {
      bloc1.append(el('div', { class: 'encadre' }, 'La publication directe n\'est pas encore configurée. Renseignez le dépôt GitHub dans l\'onglet ', el('b', {}, 'Paramètres'), '.'));
    } else {
      bloc1.append(
        el('div', { class: 'champ' }, el('label', { for: 'jeton' }, 'Clé d\'accès GitHub'),
          el('span', { class: 'aide' }, `Dépôt : ${g.proprietaire}/${g.depot} (branche ${g.branche || 'main'}). La clé est fournie par la personne qui gère l'hébergement.`), jeton),
        el('label', { class: 'case' }, memo, 'Mémoriser la clé sur cet ordinateur (uniquement sur un ordinateur personnel)'),
        el('button', { class: 'btn btn-bordeaux', onclick: async (e) => {
          const j = jeton.value.trim();
          if (!j) return toast('Saisissez la clé d\'accès GitHub.', 'erreur');
          memo.checked ? localStorage.setItem(CLE_JETON, j) : localStorage.removeItem(CLE_JETON);
          const b = e.currentTarget; b.disabled = true; b.textContent = 'Publication en cours…';
          try {
            await publierGithub(j);
            Object.assign(publie, clone(d)); Object.keys(publie).forEach((k) => { if (!(k in d)) delete publie[k]; });
            localStorage.removeItem(CLE_BROUILLON); majEtat();
            toast('Publié ! Le site sera à jour d\'ici 1 à 2 minutes.', 'ok');
            ouvrir('publier');
          } catch (err) { toast(err.message, 'erreur'); b.disabled = false; b.textContent = 'Publier sur le site'; }
        } }, 'Publier sur le site'));
    }
    c.append(bloc1);

    // Méthode 2 : fichier
    c.append(el('div', { class: 'bloc' },
      el('h3', {}, 'Méthode 2 — Fichier à déposer'),
      el('span', { class: 'aide' }, 'Fonctionne avec n\'importe quel hébergeur.'),
      el('ol', { class: 'etapes-pub' },
        el('li', {}, el('span', {}, 'Cliquez sur « Télécharger content.js ».')),
        el('li', {}, el('span', {}, 'Ouvrez l\'espace de votre hébergeur (ou le dossier du site).')),
        el('li', {}, el('span', { html: 'Remplacez l\'ancien fichier <code>content.js</code> (à la racine du site, à côté de <code>index.html</code>) par le nouveau.' }))),
      el('div', { class: 'ligne-boutons' }, el('button', { class: 'btn btn-vert', onclick: telecharger }, 'Télécharger content.js'))));

    // Autres actions
    c.append(el('div', { class: 'bloc' },
      el('h3', {}, 'Autres actions'),
      el('div', { class: 'ligne-boutons' },
        el('button', { class: 'btn btn-contour', onclick: () => $('#fichier-import').click() }, 'Importer un fichier content.js'),
        el('button', { class: 'btn btn-danger', onclick: () => {
          if (!modifie()) return toast('Aucune modification à annuler.');
          if (confirm('Annuler toutes les modifications non publiées et revenir à la version en ligne ?')) {
            d = clone(publie); localStorage.removeItem(CLE_BROUILLON); majEtat(); toast('Modifications annulées.', 'ok'); ouvrir('publier');
          }
        } }, 'Annuler les modifications non publiées')),
      el('div', { class: 'encadre' }, 'Les modifications non publiées sont propres à ce navigateur : un autre membre du bureau ne les voit pas tant qu\'elles ne sont pas publiées.')));
  }

  function rubriqueParametres(c) {
    // Mot de passe
    const m1 = el('input', { type: 'password', id: 'm1', autocomplete: 'new-password' });
    const m2 = el('input', { type: 'password', id: 'm2', autocomplete: 'new-password' });
    c.append(el('div', { class: 'bloc' },
      el('h3', {}, 'Mot de passe de l\'espace administrateur'),
      el('div', { class: 'grille-2' },
        el('div', { class: 'champ' }, el('label', { for: 'm1' }, 'Nouveau mot de passe'), m1),
        el('div', { class: 'champ' }, el('label', { for: 'm2' }, 'Confirmer'), m2)),
      el('button', { class: 'btn btn-bordeaux', onclick: async () => {
        if (m1.value.length < 8) return toast('8 caractères minimum.', 'erreur');
        if (m1.value !== m2.value) return toast('Les deux mots de passe ne correspondent pas.', 'erreur');
        d.admin = d.admin || {}; d.admin.mot_de_passe_sha256 = await sha256(m1.value);
        m1.value = m2.value = ''; changement();
        toast('Nouveau mot de passe enregistré : il sera actif après publication.', 'ok');
      } }, 'Changer le mot de passe'),
      el('div', { class: 'encadre' }, 'Ce mot de passe évite les modifications par erreur. La vraie protection, c\'est l\'accès à l\'hébergement (ou la clé GitHub) : sans lui, personne ne peut mettre le site à jour.')));

    // GitHub
    const bloc = el('div', { class: 'bloc' },
      el('h3', {}, 'Publication directe via GitHub'),
      el('span', { class: 'aide' }, 'À remplir une seule fois par la personne qui a mis le site en ligne.'));
    const zone = el('div', { class: 'grille-2' });
    [
      { c: 'admin.github.proprietaire', l: 'Propriétaire du dépôt', aide: 'Nom du compte ou de l\'organisation GitHub.' },
      { c: 'admin.github.depot', l: 'Nom du dépôt', aide: 'Ex. : site-chaque-sourire-compte' },
      { c: 'admin.github.branche', l: 'Branche', aide: 'Généralement « main ».' },
      { c: 'admin.github.chemin', l: 'Chemin du fichier de contenu', aide: 'Généralement « content.js ».' }
    ].forEach((f) => zone.append(champ(f, d)));
    bloc.append(zone, el('div', { class: 'encadre vert', html:
      'Pour obtenir une clé d\'accès : GitHub → <b>Settings</b> → <b>Developer settings</b> → <b>Fine-grained tokens</b> → créer une clé limitée à ce seul dépôt, avec la permission <b>Contents : Read and write</b>. Les réglages ci-dessus deviennent actifs après une première publication.' }));
    c.append(bloc);
  }

  function apercu() {
    changement();
    window.open('index.html?apercu=1', '_blank');
  }

  /* ---------------- Import ---------------- */
  $('#fichier-import').addEventListener('change', async (e) => {
    const f = e.target.files[0]; if (!f) return;
    try {
      const t = await f.text();
      const obj = JSON.parse(t.slice(t.indexOf('{'), t.lastIndexOf('}') + 1));
      if (!obj.meta || !Array.isArray(obj.poles)) throw new Error();
      if (!confirm('Remplacer le contenu en cours d\'édition par celui de ce fichier ?')) return;
      d = window.CSC_MIGRER(obj); changement(); toast('Fichier importé. Vérifiez puis publiez.', 'ok'); ouvrir('general');
    } catch (err) { toast('Ce fichier n\'est pas un content.js valide.', 'erreur'); }
    e.target.value = '';
  });

  /* ---------------- Connexion ---------------- */
  async function sha256(texte) {
    if (window.crypto && crypto.subtle) {
      const h = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(texte));
      return [...new Uint8Array(h)].map((b) => b.toString(16).padStart(2, '0')).join('');
    }
    return sha256Secours(unescape(encodeURIComponent(texte)));
  }
  // Version de secours (navigateurs sans crypto.subtle, ex. fichier ouvert en local)
  function sha256Secours(ascii) {
    const rr = (v, n) => (v >>> n) | (v << (32 - n));
    const maxW = 2 ** 32; const H = [], K = []; const comp = {};
    for (let cand = 2, n = 0; n < 64; cand++) {
      if (!comp[cand]) { for (let i = 0; i < 313; i += cand) comp[i] = cand; H[n] = (cand ** .5 * maxW) | 0; K[n++] = (cand ** (1 / 3) * maxW) | 0; }
    }
    const bits = ascii.length * 8; ascii += '\x80';
    while (ascii.length % 64 - 56) ascii += '\x00';
    const w = [];
    for (let i = 0; i < ascii.length; i++) w[i >> 2] |= ascii.charCodeAt(i) << ((3 - i) % 4) * 8;
    w[w.length] = (bits / maxW) | 0; w[w.length] = bits;
    let h = H.slice(0, 8);
    for (let j = 0; j < w.length;) {
      const m = w.slice(j, j += 16); const old = h; h = h.slice(0, 8);
      for (let i = 0; i < 64; i++) {
        const w15 = m[i - 15], w2 = m[i - 2], a = h[0], e = h[4];
        const t1 = h[7] + (rr(e, 6) ^ rr(e, 11) ^ rr(e, 25)) + ((e & h[5]) ^ (~e & h[6])) + K[i] +
          (m[i] = i < 16 ? m[i] : (m[i - 16] + (rr(w15, 7) ^ rr(w15, 18) ^ (w15 >>> 3)) + m[i - 7] + (rr(w2, 17) ^ rr(w2, 19) ^ (w2 >>> 10))) | 0);
        const t2 = (rr(a, 2) ^ rr(a, 13) ^ rr(a, 22)) + ((a & h[1]) ^ (a & h[2]) ^ (h[1] & h[2]));
        h = [(t1 + t2) | 0].concat(h); h[4] = (h[4] + t1) | 0;
      }
      for (let i = 0; i < 8; i++) h[i] = (h[i] + old[i]) | 0;
    }
    return h.slice(0, 8).map((x) => (x >>> 0).toString(16).padStart(8, '0')).join('');
  }
  window.__sha256Secours = sha256Secours; // utilisé pour les tests

  function demarrer() {
    $('#ecran-connexion').hidden = true;
    $('#ecran-admin').hidden = false;
    normaliser(); majEtat(); ouvrir('general');
    if (modifie()) toast('Vos modifications non publiées ont été retrouvées.');
  }

  $('#form-connexion').addEventListener('submit', async (e) => {
    e.preventDefault();
    const attendu = publie.admin?.mot_de_passe_sha256;
    if (attendu && (await sha256($('#mdp').value)) !== attendu) {
      $('#erreur-connexion').textContent = 'Mot de passe incorrect.';
      $('#mdp').select();
      return;
    }
    sessionStorage.setItem(CLE_SESSION, '1');
    demarrer();
  });
  $('#deconnexion').addEventListener('click', () => { sessionStorage.removeItem(CLE_SESSION); location.reload(); });
  $('#btn-apercu').addEventListener('click', apercu);
  $('#btn-publier').addEventListener('click', () => ouvrir('publier'));
  addEventListener('beforeunload', () => changement());

  if (sessionStorage.getItem(CLE_SESSION) === '1') demarrer();
})();
