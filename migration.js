/* ==========================================================
   Mise à niveau automatique du contenu
   Si content.js a été créé avec une ancienne version du site,
   les nouvelles rubriques sont ajoutées ici, sans rien perdre.
   ========================================================== */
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
  if (!Array.isArray(C.partenaires.villes)) {
    C.partenaires.villes = [
      { nom: 'Magnanville', departement: 'Yvelines (78)', texte: 'Commune partenaire qui soutient nos actions.', logo: '', lien: '' }
    ];
  }
  return C;
};
