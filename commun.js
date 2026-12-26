/* Outils communs aux pages publiques du site */
window.CSC_COMPTEUR = function (C) {
  // Compteur de visites GoatCounter : sans cookies, statistiques visibles uniquement
  // par les personnes qui ont les identifiants du compte GoatCounter.
  const code = String((C && C.stats && C.stats.goatcounter) || '').trim().toLowerCase();
  if (!/^[a-z0-9-]+$/.test(code)) return;
  if (new URLSearchParams(location.search).has('apercu')) return; // les aperçus de l'admin ne comptent pas
  const s = document.createElement('script');
  s.async = true;
  s.src = 'https://gc.zgo.at/count.js';
  s.setAttribute('data-goatcounter', `https://${code}.goatcounter.com/count`);
  document.head.appendChild(s);
};
