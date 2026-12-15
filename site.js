/* ==========================================================
   Chaque Sourire Compte — affichage du site
   Le contenu vient de content.js (modifiable via admin.html).
   ========================================================== */
(function () {
  const I = window.ICONES;
  const CLE_BROUILLON = 'csc_brouillon';

  /* --- Contenu : version publiée, ou brouillon en mode aperçu --- */
  let C = window.SITE_CONTENT;
  const apercu = new URLSearchParams(location.search).has('apercu');
  if (apercu) {
    try {
      const b = localStorage.getItem(CLE_BROUILLON);
      if (b) C = JSON.parse(b);
      document.body.insertAdjacentHTML('beforeend', '<div class="bandeau-apercu">Mode aperçu — brouillon non publié</div>');
    } catch (e) { /* brouillon illisible : on garde la version publiée */ }
  }

  /* --- Outils --- */
  const $ = (s) => document.querySelector(s);
  const esc = (t) => String(t ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const paragraphes = (t) => String(t || '').split(/\n\s*\n/).filter(Boolean).map((p) => `<p>${esc(p).replace(/\n/g, '<br>')}</p>`).join('');
  const lire = (chemin) => chemin.split('.').reduce((o, k) => (o ? o[k] : ''), C);
  const nombre = (n) => Number(n || 0).toLocaleString('fr-FR');
  const lienExt = (url) => (url ? `href="${esc(url)}" target="_blank" rel="noopener"` : '');
  const photo = (src, alt, sombre) =>
    src ? `<img src="${esc(src)}" alt="${esc(alt || '')}" loading="lazy">`
        : `<div class="ph${sombre ? ' sombre' : ''}" role="img" aria-label="${esc(alt || 'Photo à venir')}"><img src="assets/img/${sombre ? 'embleme-clair' : 'embleme-bordeaux'}.png" alt=""></div>`;

  /* --- Textes simples --- */
  document.querySelectorAll('[data-texte]').forEach((el) => { el.textContent = lire(el.dataset.texte); });
  document.querySelectorAll('[data-icone]').forEach((el) => el.insertAdjacentHTML('afterbegin', I[el.dataset.icone] || ''));
  document.querySelectorAll('[data-icone-avant]').forEach((el) => el.insertAdjacentHTML('afterbegin', I[el.dataset.iconeAvant] || ''));
  $('#annee').textContent = new Date().getFullYear();

  /* --- Photo d'accueil (facultative) --- */
  if (C.image_accueil && C.image_accueil.src) {
    const acc = $('#accueil');
    acc.classList.add('avec-photo');
    acc.style.backgroundImage = `url("${C.image_accueil.src}")`;
  }

  /* --- Chiffres --- */
  const ch = C.chiffres || {};
  function afficherChiffres(v) {
    const lignes = [
      [v.membres, 'Membres'],
      [(C.poles || []).length, 'Pôles d\'action'],
      [v.abonnes_tiktok, 'Abonnés TikTok'],
      [v.abonnes_instagram, 'Abonnés Instagram'],
      [v.abonnes_facebook, 'Abonnés Facebook']
    ].filter(([n]) => Number(n) > 0);
    $('#chiffres').innerHTML = lignes.map(([n, l]) => `<div class="chiffre"><b data-cible="${Number(n)}">${nombre(n)}</b><span>${l}</span></div>`).join('');
    if (v.mis_a_jour_le) {
      const d = new Date(v.mis_a_jour_le);
      $('#chiffres-note').textContent = isNaN(d) ? '' : `Chiffres des réseaux sociaux au ${d.toLocaleDateString('fr-FR', { day: 'numeric', month: 'long', year: 'numeric' })}`;
    }
    animerCompteurs();
  }
  afficherChiffres(ch);

  // Mise à jour automatique des abonnés, si un service de comptage est configuré dans l'admin
  if (ch.url_compteur_auto) {
    fetch(ch.url_compteur_auto, { cache: 'no-store' })
      .then((r) => r.json())
      .then((d) => {
        const v = Object.assign({}, ch, {
          abonnes_instagram: d.instagram ?? ch.abonnes_instagram,
          abonnes_tiktok: d.tiktok ?? ch.abonnes_tiktok,
          abonnes_facebook: d.facebook ?? ch.abonnes_facebook,
          mis_a_jour_le: new Date().toISOString().slice(0, 10)
        });
        Object.assign(ch, v);
        afficherChiffres(v);
        afficherReseaux();
      })
      .catch(() => { /* service indisponible : on garde les chiffres saisis */ });
  }

  /* --- À propos & valeurs --- */
  $('#apropos-texte').innerHTML = paragraphes(C.apropos?.texte);
  $('#valeurs').innerHTML = (C.apropos?.valeurs || []).map((v, i) => `
    <div class="valeur"><span class="n">${String(i + 1).padStart(2, '0')}</span>
      <div><h3>${esc(v.titre)}</h3><p>${esc(v.texte)}</p></div></div>`).join('');

  /* --- Histoire --- */
  $('#frise').innerHTML = (C.histoire?.etapes || []).map((e) => `
    <div class="etape apparait"><div class="date">${esc(e.date)}</div>
      <div><h3>${esc(e.titre)}</h3><p>${esc(e.texte)}</p></div></div>`).join('');

  /* --- Pôles --- */
  const poles = C.poles || [];
  $('#poles-grille').innerHTML = poles.map((p, i) => `
    <button class="pole-carte" data-pole="${esc(p.id)}" aria-label="Découvrir le pôle ${esc(p.nom)}">
      <span class="num">${String(i + 1).padStart(2, '0')}</span>
      <span class="icone">${I[p.icone] || I.coeur}</span>
      <h3>${esc(p.nom)}</h3>
      <p>${esc(p.resume)}</p>
      <span class="lien-fleche">Découvrir le pôle ${I.fleche}</span>
    </button>`).join('');

  const panneau = $('#panneau');
  let dernierFocus = null;

  function ouvrirPole(id) {
    const i = poles.findIndex((p) => p.id === id);
    if (i < 0) return;
    const p = poles[i];
    const prec = poles[(i - 1 + poles.length) % poles.length];
    const suiv = poles[(i + 1) % poles.length];
    const images = (p.images || []).filter((im) => im && (im.src || im.legende));
    panneau.innerHTML = `
      <div class="panneau-haut">
        <div class="wrap">
          <div class="panneau-barre">
            <div class="fil">Nos pôles · <b>${esc(p.nom)}</b></div>
            <button class="fermer" data-fermer>${I.fermer} Fermer</button>
          </div>
          <div class="panneau-titre">
            <div class="icone">${I[p.icone] || I.coeur}</div>
            <div><h2 id="panneau-titre">Pôle ${esc(p.nom)}</h2><p>${esc(p.resume)}</p></div>
          </div>
        </div>
      </div>
      <div class="panneau-corps">
        <div class="wrap">
          <div class="panneau-grille">
            <div class="panneau-texte">
              <div class="sur-titre">Notre mission</div>
              ${paragraphes(p.description)}
            </div>
            <aside class="encart">
              <h3>Nos actions</h3>
              <ul>${(p.actions || []).filter(Boolean).map((a) => `<li>${I.check}<span>${esc(a)}</span></li>`).join('')}</ul>
              <a class="btn btn-bordeaux" href="mailto:${esc(C.contact?.email)}?subject=${encodeURIComponent('Rejoindre le pôle ' + p.nom)}">${I.main} Rejoindre ce pôle</a>
            </aside>
          </div>
          ${images.length ? `
          <div class="galerie-titre"><h3>En images</h3></div>
          <div class="galerie">${images.map((im) => `<figure><div class="cadre">${photo(im.src, im.legende)}</div>${im.legende ? `<figcaption>${esc(im.legende)}</figcaption>` : ''}</figure>`).join('')}</div>` : ''}
          <div class="panneau-nav">
            <button data-aller="${esc(prec.id)}"><small>← Pôle précédent</small><span>${esc(prec.nom)}</span></button>
            <button data-aller="${esc(suiv.id)}"><small>Pôle suivant →</small><span>${esc(suiv.nom)}</span></button>
          </div>
        </div>
      </div>`;
    if (!panneau.classList.contains('ouvert')) dernierFocus = document.activeElement;
    panneau.classList.add('ouvert');
    panneau.scrollTop = 0;
    document.body.classList.add('bloque');
    if (location.hash !== '#pole-' + id) history.replaceState(null, '', '#pole-' + id);
    panneau.querySelector('[data-fermer]').focus({ preventScroll: true });
  }

  function fermerPole() {
    if (!panneau.classList.contains('ouvert')) return;
    panneau.classList.remove('ouvert');
    document.body.classList.remove('bloque');
    history.replaceState(null, '', location.pathname + location.search + '#poles');
    if (dernierFocus) dernierFocus.focus({ preventScroll: true });
  }

  $('#poles-grille').addEventListener('click', (e) => {
    const b = e.target.closest('[data-pole]');
    if (b) ouvrirPole(b.dataset.pole);
  });
  panneau.addEventListener('click', (e) => {
    if (e.target.closest('[data-fermer]')) fermerPole();
    const a = e.target.closest('[data-aller]');
    if (a) ouvrirPole(a.dataset.aller);
  });
  document.addEventListener('keydown', (e) => { if (e.key === 'Escape') fermerPole(); });
  if (location.hash.startsWith('#pole-')) ouvrirPole(location.hash.slice(6));

  /* --- Territoires --- */
  $('#territoires-grille').innerHTML = (C.territoires || []).map((t) => `
    <div class="territoire">
      <span class="pastille ${t.statut === 'bientot' ? 'bientot' : 'actif'}">${t.statut === 'bientot' ? 'Bientôt' : 'Actif'}</span>
      <h3>${I.lieu}${esc(t.nom)}</h3><p>${esc(t.texte)}</p>
    </div>`).join('');

  /* --- Projets --- */
  $('#projets-liste').innerHTML = (C.projets || []).map((p) => `
    <article class="projet apparait">
      <div class="projet-visuel">
        ${p.image?.src ? `<img class="photo" src="${esc(p.image.src)}" alt="${esc(p.image.legende || p.titre)}" loading="lazy">` : photo('', p.titre, true)}
        <div class="voile"></div>
        <div class="legende-pays"><small>${esc(p.periode)}</small><b>${esc(p.pays)}</b></div>
      </div>
      <div class="projet-corps">
        <span class="statut">${esc(p.statut)}</span>
        <h3>${esc(p.titre)}</h3>
        <div class="projet-infos"><span>${I.lieu}${esc(p.lieu)}</span><span>${I.calendrier}${esc(p.periode)}</span></div>
        <p>${esc(p.description)}</p>
        ${p.date_depart ? `<div class="decompte" data-date="${esc(p.date_depart)}"><div><b class="j">–</b><small>jours</small></div><div><b class="h">–</b><small>heures</small></div><div><b class="m">–</b><small>minutes</small></div></div>` : ''}
        <a class="btn btn-bordeaux" href="#soutenir">${I.coeur} Soutenir cette mission</a>
      </div>
    </article>`).join('');

  function decomptes() {
    document.querySelectorAll('.decompte').forEach((d) => {
      const ms = new Date(d.dataset.date + 'T00:00:00') - new Date();
      if (isNaN(ms)) return;
      if (ms <= 0) { d.innerHTML = '<div><b>En cours</b><small>mission</small></div>'; return; }
      d.querySelector('.j').textContent = Math.floor(ms / 864e5);
      d.querySelector('.h').textContent = Math.floor(ms / 36e5) % 24;
      d.querySelector('.m').textContent = Math.floor(ms / 6e4) % 60;
    });
  }
  decomptes(); setInterval(decomptes, 30000);

  /* --- Partenaires --- */
  const P = C.partenaires || {};
  $('#enseignes').innerHTML = (P.enseignes || []).map((e) => `
    <a class="enseigne" ${lienExt(e.lien)}>${e.logo ? `<img src="${esc(e.logo)}" alt="${esc(e.nom)}">` : `<span>${esc(e.nom)}</span>`}</a>`).join('');
  $('#associations').innerHTML = (P.associations || []).map((a) => `
    <a class="association" ${lienExt(a.lien)}>
      ${a.logo ? `<img src="${esc(a.logo)}" alt="">` : ''}
      <span class="pays">${I.lieu}${esc(a.pays)}</span>
      <h4>${esc(a.nom)}</h4><p>${esc(a.texte)}</p>
    </a>`).join('');

  /* --- Soutenir --- */
  const k = C.contact || {};
  const mail = (sujet) => `mailto:${esc(k.email)}?subject=${encodeURIComponent(sujet)}`;
  const soutiens = [
    ['don', 'Faire un don', 'Financez nos maraudes, nos collectes et nos missions humanitaires, en toute sécurité via HelloAsso.', k.helloasso, 'Donner'],
    ['utilisateurs', 'Adhérer', 'Devenez membre de l\'association et participez à la vie de nos pôles.', k.helloasso, 'Adhérer'],
    ['main', 'Devenir bénévole', 'Rejoignez nos 150 bénévoles sur le terrain, selon vos disponibilités.', mail('Devenir bénévole'), 'Nous écrire'],
    ['poignee', 'Devenir partenaire', 'Entreprises, enseignes, associations : construisons ensemble des actions utiles.', mail('Proposition de partenariat'), 'Nous contacter']
  ];
  $('#soutien-grille').innerHTML = soutiens.map(([ic, t, d, url, l]) => `
    <a class="soutien" href="${esc(url)}" ${url && url.startsWith('http') ? 'target="_blank" rel="noopener"' : ''}>
      ${I[ic] || ''}
      <h3>${t}</h3><p>${d}</p><span class="lien-fleche">${l} ${I.fleche}</span>
    </a>`).join('');

  /* --- Contact & réseaux --- */
  const lienMail = $('#lien-email');
  lienMail.href = 'mailto:' + (k.email || '');
  lienMail.innerHTML = I.mail + esc(k.email);

  function afficherReseaux() {
    const r = [
      ['instagram', 'Instagram', k.instagram, ch.abonnes_instagram],
      ['tiktok', 'TikTok', k.tiktok, ch.abonnes_tiktok],
      ['facebook', 'Facebook', k.facebook, ch.abonnes_facebook],
      ['snapchat', 'Snapchat', k.snapchat, 0]
    ].filter(([, , c]) => c && c.pseudo);
    $('#reseaux').innerHTML = r.map(([ic, nom, c, n]) => `
      <a class="reseau" ${lienExt(c.lien)}>
        <span class="ic">${I[ic]}</span>
        <span><b>${nom}</b><span>${ic === 'facebook' ? '' : '@'}${esc(c.pseudo)}${Number(n) > 0 ? ` · <em>${nombre(n)} abonnés</em>` : ''}</span></span>
      </a>`).join('');
    $('#pied-reseaux').innerHTML = r.map(([, nom, c]) => `<li><a ${lienExt(c.lien)}>${nom}</a></li>`).join('') +
      `<li><a href="mailto:${esc(k.email)}">E-mail</a></li>`;
  }
  afficherReseaux();

  /* --- En-tête & menu mobile --- */
  const entete = $('#entete'), menu = $('#menu'), burger = $('#burger');
  const surDefilement = () => entete.classList.toggle('defile', scrollY > 40);
  addEventListener('scroll', surDefilement, { passive: true }); surDefilement();
  burger.addEventListener('click', () => {
    const o = menu.classList.toggle('ouvert');
    entete.classList.toggle('ouvert', o);
    burger.setAttribute('aria-expanded', o);
  });
  menu.querySelectorAll('a').forEach((a) => a.addEventListener('click', () => {
    menu.classList.remove('ouvert'); entete.classList.remove('ouvert'); burger.setAttribute('aria-expanded', false);
  }));

  /* --- Animations --- */
  const obs = new IntersectionObserver((es) => es.forEach((e) => {
    if (e.isIntersecting) { e.target.classList.add('vu'); obs.unobserve(e.target); }
  }), { threshold: 0.1 });
  document.querySelectorAll('.apparait').forEach((el) => obs.observe(el));

  function animerCompteurs() {
    const o = new IntersectionObserver((es) => es.forEach((e) => {
      if (!e.isIntersecting) return;
      o.unobserve(e.target);
      const el = e.target, fin = +el.dataset.cible, t0 = performance.now();
      const pas = (t) => { const p = Math.min((t - t0) / 1500, 1); el.textContent = nombre(Math.round(fin * (1 - Math.pow(1 - p, 3)))); if (p < 1) requestAnimationFrame(pas); };
      requestAnimationFrame(pas);
    }), { threshold: 0.6 });
    document.querySelectorAll('[data-cible]').forEach((el) => o.observe(el));
  }
})();
