/* ==========================================================
   Mise à niveau automatique du contenu
   Si content.js a été créé avec une ancienne version du site,
   les nouvelles rubriques sont ajoutées ici, SANS RIEN EFFACER
   de ce qui a déjà été écrit.
   ========================================================== */

/* Les différentes parties possibles de la page, avec leurs titres par défaut */
window.CSC_PARTIES = {
  chiffres:     { nom: 'Bandeau des chiffres', menu: false },
  association:  { nom: 'L\'association (présentation et valeurs)', sur_titre: 'L\'association', titre: 'Une association de jeunes, au service de tous', menu: true, menu_label: 'L\'association' },
  infos:        { nom: 'Informations clés', sur_titre: 'L\'association en bref', titre: 'Informations clés', intro: 'Les informations officielles de l\'association.', menu: false, menu_label: 'Infos' },
  bureau:       { nom: 'Le bureau', sur_titre: 'Notre équipe', titre: 'Le bureau de l\'association', intro: 'Les membres élus qui coordonnent l\'association au quotidien.', menu: false, menu_label: 'Le bureau', centre: true },
  histoire:     { nom: 'Notre histoire (frise)', sur_titre: 'Notre histoire', titre: 'De quelques jeunes à 150 bénévoles', menu: true, menu_label: 'Notre histoire' },
  poles:        { nom: 'Les pôles', sur_titre: 'Nos pôles d\'action', titre: 'Six pôles, un même engagement', intro: 'Chaque bénévole rejoint le pôle qui lui correspond. Cliquez sur un pôle pour découvrir ses missions, ses actions et ses photos.', menu: true, menu_label: 'Nos pôles', centre: true },
  actions:      { nom: 'Actions réalisées (journal)', sur_titre: 'Sur le terrain', titre: 'Nos dernières actions', intro: 'Maraudes, collectes, distributions, missions : retrouvez ici chacune de nos actions.', menu: true, menu_label: 'Nos actions' },
  territoires:  { nom: 'Où nous agissons', sur_titre: 'Où nous agissons', titre: 'Du Mantois à Paris, et bientôt Créteil', intro: 'Nos actions se concentrent dans le Mantois et à Paris. L\'ouverture prochaine d\'un local et le lancement d\'actions à Créteil nous permettront d\'aller plus loin.', menu: false },
  projets:      { nom: 'Projets & missions', sur_titre: 'Nos projets', titre: 'Missions humanitaires 2027', intro: 'Deux missions sont en préparation. Chaque don, chaque collecte et chaque partage nous rapproche du départ.', menu: true, menu_label: 'Projets' },
  finances:     { nom: 'Bilan financier', sur_titre: 'Bilan financier', titre: 'Comment nous utilisons vos dons', intro: 'Chaque euro reçu sert nos actions. Voici le détail de nos ressources et de nos dépenses.', menu: false, menu_label: 'Bilan financier' },
  transparence: { nom: 'Transparence', sur_titre: 'Transparence', titre: 'Nos engagements', intro: 'Parce que la confiance de nos donateurs et partenaires est essentielle, nous rendons compte de ce que nous faisons.', menu: false, menu_label: 'Transparence' },
  partenaires:  { nom: 'Partenaires', sur_titre: 'Ils nous accompagnent', titre: 'Nos partenaires', intro: 'Enseignes, associations et villes, en France comme à l\'étranger : merci à ceux qui rendent nos actions possibles.', menu: true, menu_label: 'Partenaires', centre: true },
  soutenir:     { nom: 'Nous soutenir', sur_titre: 'Nous soutenir', titre: 'Agir à nos côtés', intro: 'Un don, une adhésion, quelques heures de bénévolat ou un partenariat : chaque contribution compte.', menu: true, menu_label: 'Nous soutenir' },
  contact:      { nom: 'Contact', sur_titre: 'Contact', titre: 'Restons en lien', intro: 'Une question, une envie de rejoindre l\'aventure ou un projet de partenariat ? Écrivez-nous ou suivez nos actions sur les réseaux.', menu: true, menu_label: 'Contact' },
  libre:        { nom: 'Partie libre', sur_titre: '', titre: 'Nouvelle partie', intro: '', menu: false, menu_label: '' }
};

/* Crée une partie à partir de son type, avec ses titres par défaut */
window.CSC_NOUVELLE_PARTIE = function (type, visible) {
  const p = window.CSC_PARTIES[type] || {};
  const s = {
    type,
    id: type === 'libre' ? 'partie-' + Math.random().toString(36).slice(2, 7) : type,
    visible: visible !== false,
    menu: !!p.menu,
    menu_label: p.menu_label || '',
    sur_titre: p.sur_titre || '',
    titre: p.titre || '',
    intro: p.intro || '',
    centre: !!p.centre
  };
  if (type === 'libre') Object.assign(s, { texte: '', image: '', bouton_texte: '', bouton_lien: '', fond: 'clair' });
  return s;
};

window.CSC_MIGRER = function (C) {
  C = C || {};
  C.chiffres = C.chiffres || {};
  const ch = C.chiffres;

  // Ancien format (membres / abonnés fixes) → liste de compteurs libres
  if (!Array.isArray(ch.compteurs)) {
    ch.compteurs = [
      { libelle: 'Personnes aidées', valeur: 13000, avant: '', apres: '+', reseau: '' },
      { libelle: 'Membres', valeur: ch.membres || 150, avant: '', apres: '', reseau: '' },
      { libelle: 'Pôles d\'action', valeur: (C.poles || []).length || 6, avant: '', apres: '', reseau: '' },
      { libelle: 'Abonnés TikTok', valeur: ch.abonnes_tiktok || 0, avant: '', apres: '', reseau: 'tiktok' },
      { libelle: 'Abonnés Snapchat', valeur: 1260, avant: '', apres: '', reseau: 'snapchat' },
      { libelle: 'Abonnés Instagram', valeur: ch.abonnes_instagram || 0, avant: '', apres: '', reseau: 'instagram' },
      { libelle: 'Abonnés Facebook', valeur: ch.abonnes_facebook || 0, avant: '', apres: '', reseau: 'facebook' }
    ];
    ['membres', 'abonnes_instagram', 'abonnes_tiktok', 'abonnes_facebook'].forEach((k) => delete ch[k]);
  }

  C.contact = C.contact || {};
  if (C.contact.paypal === undefined) C.contact.paypal = 'https://www.paypal.com/paypalme/ChaqueSourireCompte';
  if (C.contact.whatsapp === undefined) C.contact.whatsapp = 'https://chat.whatsapp.com/GWmTotTKCaHGXRPcwQzUxV';

  C.partenaires = C.partenaires || {};
  if (!Array.isArray(C.partenaires.groupes) && !Array.isArray(C.partenaires.villes)) {
    C.partenaires.villes = [
      { nom: 'Magnanville', departement: 'Yvelines (78)', texte: 'Commune partenaire qui soutient nos actions.', logo: '', lien: '' }
    ];
  }

  // Partenaires : anciennes catégories fixes → catégories libres (contenu conservé)
  const P = C.partenaires;
  if (!Array.isArray(P.groupes)) {
    P.groupes = [
      { titre: 'Enseignes partenaires', style: 'logos',
        partenaires: (P.enseignes || []).map((e) => ({ nom: e.nom || '', etiquette: '', texte: e.texte || '', logo: e.logo || '', lien: e.lien || '' })) },
      { titre: 'Associations partenaires', style: 'cartes',
        partenaires: (P.associations || []).map((a) => ({ nom: a.nom || '', etiquette: a.pays || '', texte: a.texte || '', logo: a.logo || '', lien: a.lien || '' })) },
      { titre: 'Villes qui nous soutiennent', style: 'cartes',
        partenaires: (P.villes || []).map((v) => ({ nom: v.nom || '', etiquette: v.departement || '', texte: v.texte || '', logo: v.logo || '', lien: v.lien || '' })) }
    ];
    delete P.enseignes; delete P.associations; delete P.villes;
  }

  /* --- Nouvelles rubriques (ajoutées seulement si elles n'existent pas) --- */
  if (!C.infos) {
    C.infos = {
      texte: '',
      elements: [
        { libelle: 'Nom', valeur: C.meta?.nom || 'Chaque Sourire Compte' },
        { libelle: 'Statut juridique', valeur: 'Association loi 1901' },
        { libelle: 'Date de création', valeur: '25 mars 2025' },
        { libelle: 'Siège social', valeur: 'À compléter' },
        { libelle: 'Local', valeur: 'Ouverture prochaine' },
        { libelle: 'Numéro RNA', valeur: 'À compléter' },
        { libelle: 'Zones d\'action', valeur: 'Mantois, Paris, bientôt Créteil' },
        { libelle: 'Contact', valeur: C.contact.email || '' }
      ]
    };
  }
  if (!C.bureau) {
    C.bureau = {
      membres: [
        { nom: 'Nom à compléter', role: 'Président(e)', photo: '', texte: '' },
        { nom: 'Nom à compléter', role: 'Vice-président(e)', photo: '', texte: '' },
        { nom: 'Nom à compléter', role: 'Trésorier(ère)', photo: '', texte: '' },
        { nom: 'Nom à compléter', role: 'Secrétaire', photo: '', texte: '' }
      ]
    };
  }
  if (!C.journal) {
    C.journal = {
      par_page: 6,
      items: [
        { date: '', titre: 'Exemple : maraude à Paris', lieu: 'Paris', pole: 'maraude', chiffre: '', texte: 'Remplacez cet exemple par votre dernière action : ce qui a été fait, avec qui, et pour combien de personnes.', image: '' }
      ]
    };
  }
  if (!C.finances) {
    C.finances = {
      exercice: 'Exercice 2025-2026',
      texte: 'L\'association fonctionne grâce à l\'engagement de ses bénévoles, aux dons et au soutien de ses partenaires.',
      ressources: [
        { libelle: 'Dons', montant: 0 }, { libelle: 'Adhésions', montant: 0 },
        { libelle: 'Subventions des communes', montant: 0 }, { libelle: 'Partenariats et collectes', montant: 0 }
      ],
      depenses: [
        { libelle: 'Actions solidaires (maraudes, collectes)', montant: 0 },
        { libelle: 'Missions humanitaires', montant: 0 }, { libelle: 'Fonctionnement', montant: 0 }
      ],
      chiffres_cles: [],
      document: ''
    };
  }
  if (!C.transparence) {
    C.transparence = {
      texte: 'Chaque Sourire Compte s\'engage à utiliser les dons reçus pour ses actions et à en rendre compte publiquement.',
      engagements: [
        'Publier chaque année notre bilan financier',
        'Rendre compte de chacune de nos actions',
        'Affecter les dons aux actions annoncées',
        'Répondre à toute question sur l\'utilisation des fonds'
      ],
      documents: [
        { titre: 'Statuts de l\'association', description: '', lien: '' },
        { titre: 'Procès-verbal de la dernière assemblée générale', description: '', lien: '' },
        { titre: 'Bilan financier', description: '', lien: '' }
      ]
    };
  }

  /* --- Mentions légales, formulaire de contact, statistiques --- */
  if (!C.legal) {
    C.legal = {
      nom: 'Chaque Sourire Compte',
      forme: 'Association loi 1901',
      rna: 'W781010444',
      siege: '23 rue des Brosses, 78200 Magnanville, France',
      responsable: 'Ayoub Laouar',
      qualite: 'Président',
      hebergeur: 'GitHub, Inc. — 88 Colin P. Kelly Jr. Street, San Francisco, CA 94107, États-Unis — github.com',
      registrar: 'OVH SAS — 2 rue Kellermann, 59100 Roubaix, France — ovhcloud.com',
      conservation: '3 ans après le dernier échange',
      mis_a_jour_le: '2026-12-26'
    };
  }
  if (!C.formulaire) {
    C.formulaire = {
      actif: true,
      cle_web3forms: '',
      sujets: ['Question générale', 'Devenir bénévole', 'Adhésion', 'Partenariat', 'Don', 'Presse', 'Autre']
    };
  }
  if (!C.stats) C.stats = { goatcounter: '' };

  // Complète les informations encore « à compléter » (sans toucher à ce qui a été écrit)
  const remplir = (libelle, valeur) => {
    const e = (C.infos.elements || []).find((x) => (x.libelle || '').toLowerCase() === libelle.toLowerCase());
    if (e && /^\s*à compléter\s*$/i.test(e.valeur || '')) e.valeur = valeur;
  };
  remplir('Siège social', '23 rue des Brosses, 78200 Magnanville');
  remplir('Numéro RNA', 'W781010444');
  const pres = (C.bureau.membres || []).find((m) => /^président/i.test(m.role || '') && /^\s*nom à compléter\s*$/i.test(m.nom || ''));
  if (pres) { pres.nom = 'Ayoub Laouar'; pres.role = 'Président'; }

  /* --- Ordre des parties de la page --- */
  if (!Array.isArray(C.sections)) {
    const N = window.CSC_NOUVELLE_PARTIE;
    C.sections = [
      N('chiffres'), N('association'), N('infos', false), N('histoire'), N('poles'), N('actions', false),
      N('territoires'), N('projets'), N('bureau', false), N('finances', false), N('transparence', false),
      N('partenaires'), N('soutenir'), N('contact')
    ];
    // Reprend les titres déjà personnalisés dans l'ancienne version
    const asso = C.sections.find((s) => s.type === 'association');
    if (C.apropos && C.apropos.titre) { asso.titre = C.apropos.titre; delete C.apropos.titre; }
    const hist = C.sections.find((s) => s.type === 'histoire');
    if (C.histoire && C.histoire.intro !== undefined) { hist.intro = C.histoire.intro; delete C.histoire.intro; }
  }
  return C;
};
