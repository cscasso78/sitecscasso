/* ==========================================================
   Chaque Sourire Compte — affichage du site
   Le contenu vient de content.js (modifiable via admin.html).
   Les parties de la page sont construites dans l'ordre choisi
   dans l'espace administrateur (rubrique « Organisation des parties »).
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
      document.body.insertAdjacentHTML('beforeend', '<div class="bandeau-apercu">Mode aperçu — les parties masquées sont signalées</div>');
    } catch (e) { /* brouillon illisible : on garde la version publiée */ }
  }
  C = window.CSC_MIGRER(C);

  /* --- Outils --- */
  const $ = (s) => document.querySelector(s);
  const esc = (t) => String(t ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const paragraphes = (t) => String(t || '').split(/\n\s*\n/).filter(Boolean).map((p) => `<p>${esc(p).replace(/\n/g, '<br>')}</p>`).join('');
  const lire = (chemin) => chemin.split('.').reduce((o, k) => (o ? o[k] : ''), C);
  const nombre = (n) => Number(n || 0).toLocaleString('fr-FR');
  const euros = (n) => Number(n || 0).toLocaleString('fr-FR', { style: 'currency', currency: 'EUR', maximumFractionDigits: 0 });
  const lienExt = (url) => (url ? `href="${esc(url)}" target="_blank" rel="noopener"` : '');
  const photo = (src, alt, sombre) =>
    src ? `<img src="${esc(src)}" alt="${esc(alt || '')}" loading="lazy">`
        : `<div class="ph${sombre ? ' sombre' : ''}" role="img" aria-label="${esc(alt || 'Photo à venir')}"><img src="${sombre ? 'embleme-clair' : 'embleme-bordeaux'}.png" alt=""></div>`;
  const dateLongue = (d) => { const x = new Date(d + 'T00:00:00'); return isNaN(x) ? '' : x.toLocaleDateString('fr-FR', { day: 'numeric', month: 'long', year: 'numeric' }); };

  const k = C.contact || {};
  const poles = C.poles || [];
  const ch = C.chiffres || {};
  const compteurs = ch.compteurs || [];
  const valeurReseau = (r) => { const x = compteurs.find((c) => c.reseau === r); return x ? Number(x.valeur) || 0 : 0; };
  const formatChiffre = (c, n) => esc(c.avant || '') + nombre(n) + esc(c.apres || '');

  /* --- Parties affichées (les parties masquées n'apparaissent qu'en aperçu) --- */
  const sections = (C.sections || []).filter((s) => s.visible !== false || apercu);
  const idDe = (type) => (sections.find((s) => s.type === type) || {}).id || type;

  /* --- En-tête commun à chaque partie --- */
  function entete(s, classe) {
    const centre = s.centre ? ' centre' : '';
    return `<div class="entete-section${centre} apparait ${classe || ''}">
      ${s.sur_titre ? `<div class="sur-titre">${esc(s.sur_titre)}</div>` : ''}
      ${s.titre ? `<h2>${esc(s.titre)}</h2>` : ''}
      ${s.intro ? `<p class="intro">${esc(s.intro)}</p>` : ''}
    </div>`;
  }

  /* ======================================================
     Modèles des différentes parties
     ====================================================== */
  const MODELES = {
    chiffres: () => `
      <section class="chiffres" aria-label="L'association en chiffres">
        <div class="wrap"><div class="chiffres-grille" id="chiffres-grille"></div><p class="chiffres-note" id="chiffres-note"></p></div>
      </section>`,

    association: (s) => `
      <div class="wrap apropos-grille">
        <div class="apropos-texte apparait">
          ${s.sur_titre ? `<div class="sur-titre">${esc(s.sur_titre)}</div>` : ''}
          ${s.titre ? `<h2>${esc(s.titre)}</h2>` : ''}
          ${s.intro ? `<p class="intro" style="margin-bottom:18px">${esc(s.intro)}</p>` : ''}
          ${paragraphes(C.apropos?.texte)}
        </div>
        <div class="valeurs apparait">${(C.apropos?.valeurs || []).map((v, i) => `
          <div class="valeur"><span class="n">${String(i + 1).padStart(2, '0')}</span>
            <div><h3>${esc(v.titre)}</h3><p>${esc(v.texte)}</p></div></div>`).join('')}</div>
      </div>`,

    infos: (s) => `
      <div class="wrap">
        ${entete(s)}
        ${C.infos?.texte ? `<div class="infos-texte apparait">${paragraphes(C.infos.texte)}</div>` : ''}
        <dl class="infos-grille apparait">${(C.infos?.elements || []).filter((e) => e.libelle || e.valeur).map((e) => `
          <div class="info"><dt>${esc(e.libelle)}</dt><dd>${esc(e.valeur).replace(/\n/g, '<br>')}</dd></div>`).join('')}</dl>
      </div>`,

    bureau: (s) => `
      <div class="wrap">
        ${entete(s)}
        <div class="bureau-grille apparait">${(C.bureau?.membres || []).map((m) => `
          <article class="membre">
            <div class="membre-photo">${photo(m.photo, m.nom)}</div>
            <span class="role">${esc(m.role)}</span>
            <h3>${esc(m.nom)}</h3>
            ${m.texte ? `<p>${esc(m.texte)}</p>` : ''}
          </article>`).join('')}</div>
      </div>`,

    histoire: (s) => `
      <div class="wrap">
        ${entete(s)}
        <div class="frise">${(C.histoire?.etapes || []).map((e) => `
          <div class="etape apparait"><div class="date">${esc(e.date)}</div>
            <div><h3>${esc(e.titre)}</h3><p>${esc(e.texte)}</p></div></div>`).join('')}</div>
      </div>`,

    poles: (s) => `
      <div class="wrap">
        ${entete(s)}
        <div class="poles-grille apparait" id="poles-grille">${poles.map((p, i) => `
          <button class="pole-carte" data-pole="${esc(p.id)}" aria-label="Découvrir le pôle ${esc(p.nom)}">
            <span class="num">${String(i + 1).padStart(2, '0')}</span>
            <span class="icone">${I[p.icone] || I.coeur}</span>
            <h3>${esc(p.nom)}</h3>
            <p>${esc(p.resume)}</p>
            <span class="lien-fleche">Découvrir le pôle ${I.fleche}</span>
          </button>`).join('')}</div>
      </div>`,

    actions: (s) => {
      const items = actionsTriees();
      const polesUtilises = poles.filter((p) => items.some((a) => a.pole === p.id));
      return `
      <div class="wrap">
        ${entete(s)}
        ${polesUtilises.length > 1 ? `<div class="filtres apparait" role="group" aria-label="Filtrer par pôle">
          <button class="filtre actif" data-filtre="">Toutes</button>
          ${polesUtilises.map((p) => `<button class="filtre" data-filtre="${esc(p.id)}">${esc(p.nom)}</button>`).join('')}
        </div>` : ''}
        <div class="journal apparait" id="journal"></div>
        <div class="centre"><button class="btn btn-contour" id="journal-plus" hidden>Voir plus d'actions</button></div>
      </div>`;
    },

    territoires: (s) => `
      <div class="wrap">
        ${entete(s)}
        <div class="territoires-grille apparait">${(C.territoires || []).map((t) => `
          <div class="territoire">
            <span class="pastille ${t.statut === 'bientot' ? 'bientot' : 'actif'}">${t.statut === 'bientot' ? 'Bientôt' : 'Actif'}</span>
            <h3>${I.lieu}${esc(t.nom)}</h3><p>${esc(t.texte)}</p>
          </div>`).join('')}</div>
      </div>`,

    projets: (s) => `
      <div class="wrap">
        ${entete(s)}
        <div class="projets-liste">${(C.projets || []).map((p) => `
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
              <a class="btn btn-bordeaux" ${k.paypal ? lienExt(k.paypal) : `href="#${idDe('soutenir')}"`}>${I.coeur} Soutenir cette mission</a>
            </div>
          </article>`).join('')}</div>
      </div>`,

    finances: (s) => {
      const F = C.finances || {};
      const bloc = (titre, lignes, classe) => {
        const l = (lignes || []).filter((x) => x.libelle);
        const total = l.reduce((t, x) => t + (Number(x.montant) || 0), 0);
        return `<div class="compte ${classe}">
          <div class="compte-tete"><h3>${titre}</h3><b>${euros(total)}</b></div>
          <ul class="barres">${l.map((x) => {
            const m = Number(x.montant) || 0, pc = total ? Math.round((m / total) * 100) : 0;
            return `<li title="${esc(x.libelle)} : ${euros(m)} (${pc} %)">
              <div class="barre-libelle"><span>${esc(x.libelle)}</span><span>${euros(m)}<small>${pc} %</small></span></div>
              <div class="barre-fond"><div class="barre" style="width:${pc}%"></div></div>
            </li>`;
          }).join('')}</ul>
        </div>`;
      };
      const tR = (F.ressources || []).reduce((t, x) => t + (Number(x.montant) || 0), 0);
      const tD = (F.depenses || []).reduce((t, x) => t + (Number(x.montant) || 0), 0);
      return `
      <div class="wrap">
        ${entete(s)}
        <div class="finances-tete apparait">
          ${F.exercice ? `<span class="exercice">${esc(F.exercice)}</span>` : ''}
          ${paragraphes(F.texte)}
        </div>
        ${(F.chiffres_cles || []).length ? `<div class="cles apparait">${F.chiffres_cles.map((c) => `<div class="cle"><b>${esc(c.valeur)}</b><span>${esc(c.libelle)}</span></div>`).join('')}</div>` : ''}
        <div class="comptes apparait">
          ${bloc('Ressources', F.ressources, 'ressources')}
          ${bloc('Dépenses', F.depenses, 'depenses')}
        </div>
        <div class="resultat apparait">
          <span>Résultat de l'exercice</span><b>${euros(tR - tD)}</b>
          ${F.document ? `<a class="btn btn-contour" ${lienExt(F.document)}>${I.livre} Télécharger le bilan complet</a>` : ''}
        </div>
      </div>`;
    },

    transparence: (s) => {
      const T = C.transparence || {};
      return `
      <div class="wrap">
        ${entete(s)}
        <div class="transparence-grille apparait">
          <div>
            ${paragraphes(T.texte)}
            <ul class="engagements">${(T.engagements || []).filter(Boolean).map((e) => `<li>${I.check}<span>${esc(e)}</span></li>`).join('')}</ul>
          </div>
          <div class="documents">
            <h3>Documents</h3>
            ${(T.documents || []).filter((d) => d.titre).map((d) => `
              <a class="document" ${d.lien ? lienExt(d.lien) : `href="mailto:${esc(k.email)}?subject=${encodeURIComponent('Demande de document : ' + d.titre)}"`}>
                <span class="ic">${I.livre}</span>
                <span><b>${esc(d.titre)}</b><small>${esc(d.description || (d.lien ? 'Consulter le document' : 'Disponible sur demande par e-mail'))}</small></span>
                ${I.fleche}
              </a>`).join('')}
          </div>
        </div>
      </div>`;
    },

    partenaires: (s) => {
      const groupes = (C.partenaires?.groupes || []).filter((g) => (g.partenaires || []).some((x) => x.nom || x.logo));
      const carte = (a) => `
        <a class="association" ${lienExt(a.lien)}>
          ${a.logo ? `<img src="${esc(a.logo)}" alt="">` : ''}
          ${a.etiquette ? `<span class="pays">${I.lieu}${esc(a.etiquette)}</span>` : ''}
          <h4>${esc(a.nom)}</h4>${a.texte ? `<p>${esc(a.texte)}</p>` : ''}
        </a>`;
      const logo = (e) => `
        <a class="enseigne" ${lienExt(e.lien)}>${e.logo ? `<img src="${esc(e.logo)}" alt="${esc(e.nom)}">` : `<span>${esc(e.nom)}</span>`}</a>`;
      return `
      <div class="wrap">
        ${entete(s)}
        <div class="apparait">
          ${groupes.map((g) => {
            const liste = (g.partenaires || []).filter((x) => x.nom || x.logo);
            return `<div class="groupe-partenaires">
              ${g.titre ? `<h3 class="groupe-titre">${esc(g.titre)}</h3>` : ''}
              ${g.style === 'logos'
                ? `<div class="enseignes">${liste.map(logo).join('')}</div>`
                : `<div class="associations">${liste.map(carte).join('')}</div>`}
            </div>`;
          }).join('')}
          <p class="devenir-partenaire">Vous représentez une entreprise, une association ou une commune ? <a href="#${idDe('contact')}">Devenons partenaires.</a></p>
        </div>
      </div>`;
    },

    soutenir: (s) => {
      const mail = (sujet) => `mailto:${esc(k.email)}?subject=${encodeURIComponent(sujet)}`;
      const soutiens = [
        ['don', 'Faire un don', 'Financez nos maraudes, nos collectes et nos missions humanitaires, en toute sécurité via PayPal.', k.paypal || k.helloasso, 'Donner'],
        ['utilisateurs', 'Adhérer', 'Rejoignez le groupe WhatsApp de l\'association pour devenir membre et suivre nos actions.', k.whatsapp || k.helloasso, 'Rejoindre le groupe'],
        ['main', 'Devenir bénévole', 'Rejoignez nos bénévoles sur le terrain, selon vos disponibilités.', mail('Devenir bénévole'), 'Nous écrire'],
        ['poignee', 'Devenir partenaire', 'Entreprises, enseignes, associations : construisons ensemble des actions utiles.', mail('Proposition de partenariat'), 'Nous contacter']
      ];
      return `
      <div class="wrap">
        ${entete(s)}
        <div class="soutien-grille apparait">${soutiens.map(([ic, t, d, url, l]) => `
          <a class="soutien" href="${esc(url)}" ${url && url.startsWith('http') ? 'target="_blank" rel="noopener"' : ''}>
            ${I[ic] || ''}
            <h3>${t}</h3><p>${d}</p><span class="lien-fleche">${l} ${I.fleche}</span>
          </a>`).join('')}</div>
      </div>`;
    },

    contact: (s) => {
      const F = C.formulaire || {};
      const avecForm = F.actif !== false;
      const sujets = (F.sujets || []).filter(Boolean);
      const blocEmail = `
          <div class="email-bloc">
            <h3>Écrivez-nous</h3>
            <p>Nous répondons à toutes les demandes : bénévolat, partenariats, presse ou simples questions.</p>
            <a class="mail" href="mailto:${esc(k.email)}">${I.mail}${esc(k.email)}</a>
          </div>`;
      if (!avecForm) return `
      <div class="wrap">
        ${entete(s)}
        <div class="contact-grille apparait">${blocEmail}<div class="reseaux" id="reseaux"></div></div>
      </div>`;
      return `
      <div class="wrap">
        ${entete(s)}
        <div class="contact-grille avec-formulaire apparait">
          <form class="formulaire" id="formulaire-contact" novalidate>
            <h3>Envoyer un message</h3>
            <div class="ligne">
              <div><label for="f-nom">Nom et prénom *</label><input id="f-nom" name="nom" required autocomplete="name"></div>
              <div><label for="f-email">E-mail *</label><input id="f-email" name="email" type="email" required autocomplete="email"></div>
            </div>
            ${sujets.length ? `<div><label for="f-sujet">Objet</label><select id="f-sujet" name="sujet">${sujets.map((x) => `<option>${esc(x)}</option>`).join('')}</select></div>` : ''}
            <div><label for="f-message">Message *</label><textarea id="f-message" name="message" required></textarea></div>
            <input class="pot" type="checkbox" name="botcheck" tabindex="-1" autocomplete="off" aria-hidden="true">
            <label class="accord"><input type="checkbox" id="f-accord" required>
              <span>J'accepte que mes données soient utilisées uniquement pour répondre à ma demande. <a href="mentions-legales.html#confidentialite">En savoir plus</a></span></label>
            <div class="etat-envoi" role="status" aria-live="polite"></div>
            <button class="btn btn-bordeaux" type="submit">${I.mail} Envoyer le message</button>
          </form>
          <div class="contact-cote">${blocEmail}<div class="reseaux" id="reseaux"></div></div>
        </div>
      </div>`;
    },

    libre: (s) => `
      <div class="wrap libre-grille${s.image ? ' avec-image' : ''}">
        <div class="apparait">
          ${entete(s, 'sans-marge')}
          <div class="libre-texte">${paragraphes(s.texte)}</div>
          ${s.bouton_texte && s.bouton_lien ? `<a class="btn ${s.fond === 'vert' || s.fond === 'bordeaux' ? 'btn-or' : 'btn-bordeaux'}" ${s.bouton_lien.startsWith('#') ? `href="${esc(s.bouton_lien)}"` : lienExt(s.bouton_lien)}>${esc(s.bouton_texte)}</a>` : ''}
        </div>
        ${s.image ? `<div class="libre-image apparait">${photo(s.image, s.titre)}</div>` : ''}
      </div>`
  };

  /* --- Construction de la page --- */
  const html = sections.map((s) => {
    const modele = MODELES[s.type];
    if (!modele) return '';
    const contenu = modele(s);
    const masquee = s.visible === false ? ' partie-masquee' : '';
    const fond = s.type === 'libre' ? ' fond-' + (s.fond || 'clair') : '';
    if (s.type === 'chiffres') return contenu.replace('<section class="chiffres"', `<section id="${esc(s.id)}" class="chiffres${masquee}"`);
    return `<section id="${esc(s.id)}" class="partie ${s.type}${fond}${masquee}">${contenu}</section>`;
  }).join('');
  $('#parties').innerHTML = html;

  /* --- Menu et pied de page --- */
  const liens = sections.filter((s) => s.visible !== false && s.menu && (s.menu_label || s.titre));
  $('#menu').innerHTML = liens.map((s) => s.type === 'soutenir'
    ? `<li><a href="#${esc(s.id)}" class="btn btn-bordeaux">${esc(s.menu_label || s.titre)}</a></li>`
    : `<li><a href="#${esc(s.id)}">${esc(s.menu_label || s.titre)}</a></li>`).join('');
  // « Nous soutenir » en dernier dans le menu
  const bouton = $('#menu .btn'); if (bouton) $('#menu').append(bouton.parentElement);
  $('#pied-liens').innerHTML = liens.map((s) => `<li><a href="#${esc(s.id)}">${esc(s.menu_label || s.titre)}</a></li>`).join('');

  /* --- Textes simples de l'accueil --- */
  document.querySelectorAll('[data-texte]').forEach((el) => { const v = lire(el.dataset.texte); if (v) el.textContent = v; });
  document.querySelectorAll('[data-icone]').forEach((el) => el.insertAdjacentHTML('afterbegin', I[el.dataset.icone] || ''));
  document.querySelectorAll('[data-icone-avant]').forEach((el) => el.insertAdjacentHTML('afterbegin', I[el.dataset.iconeAvant] || ''));
  $('#annee').textContent = new Date().getFullYear();
  if (C.image_accueil && C.image_accueil.src) {
    const acc = $('#accueil');
    acc.classList.add('avec-photo');
    acc.style.backgroundImage = `url("${C.image_accueil.src}")`;
  }
  const ext = (a, url) => { if (a && url) { a.href = url; a.target = '_blank'; a.rel = 'noopener'; } };
  ext($('#btn-don-accueil'), k.paypal);
  ext($('#btn-rejoindre-accueil'), k.whatsapp);

  /* ======================================================
     Comportements
     ====================================================== */

  /* --- Chiffres --- */
  function afficherChiffres() {
    const zone = $("#chiffres-grille"); if (!zone) return;
    const visibles = compteurs.filter((c) => Number(c.valeur) > 0);
    zone.innerHTML = visibles.map((c, i) =>
      `<div class="chiffre"><b data-i="${i}" data-cible="${Number(c.valeur)}">${formatChiffre(c, c.valeur)}</b><span>${esc(c.libelle)}</span></div>`).join('');
    zone.querySelectorAll('[data-i]').forEach((b) => { b._c = visibles[+b.dataset.i]; });
    const d = new Date(ch.mis_a_jour_le);
    $('#chiffres-note').textContent = ch.mis_a_jour_le && !isNaN(d)
      ? `Chiffres au ${d.toLocaleDateString('fr-FR', { day: 'numeric', month: 'long', year: 'numeric' })}` : '';
    animerCompteurs();
  }

  /* --- Réseaux sociaux (rubrique Contact + pied de page) --- */
  function afficherReseaux() {
    const r = [
      ['instagram', 'Instagram', k.instagram, valeurReseau('instagram')],
      ['tiktok', 'TikTok', k.tiktok, valeurReseau('tiktok')],
      ['facebook', 'Facebook', k.facebook, valeurReseau('facebook')],
      ['snapchat', 'Snapchat', k.snapchat, valeurReseau('snapchat')]
    ].filter(([, , c]) => c && c.pseudo);
    const zone = $('#reseaux');
    if (zone) zone.innerHTML = r.map(([ic, nom, c, n]) => `
      <a class="reseau" ${lienExt(c.lien)}>
        <span class="ic">${I[ic]}</span>
        <span><b>${nom}</b><span>${ic === 'facebook' ? '' : '@'}${esc(c.pseudo)}${Number(n) > 0 ? ` · <em>${nombre(n)} abonnés</em>` : ''}</span></span>
      </a>`).join('');
    $('#pied-reseaux').innerHTML = r.map(([, nom, c]) => `<li><a ${lienExt(c.lien)}>${nom}</a></li>`).join('') +
      `<li><a href="mailto:${esc(k.email)}">E-mail</a></li>` +
      (k.whatsapp ? `<li><a ${lienExt(k.whatsapp)}>Groupe WhatsApp</a></li>` : '') +
      (k.paypal ? `<li><a ${lienExt(k.paypal)}>Faire un don</a></li>` : '');
  }

  afficherChiffres();
  afficherReseaux();

  // Mise à jour automatique des abonnés, si un service de comptage est configuré dans l'admin
  if (ch.url_compteur_auto) {
    fetch(ch.url_compteur_auto, { cache: 'no-store' })
      .then((r) => r.json())
      .then((d) => {
        compteurs.forEach((c) => { if (c.reseau && d[c.reseau] != null) c.valeur = Number(d[c.reseau]); });
        ch.mis_a_jour_le = new Date().toISOString().slice(0, 10);
        afficherChiffres();
        afficherReseaux();
      })
      .catch(() => { /* service indisponible : on garde les chiffres saisis */ });
  }

  /* --- Journal des actions --- */
  function actionsTriees() {
    return (C.journal?.items || []).filter((a) => a.titre)
      .slice().sort((a, b) => String(b.date || '').localeCompare(String(a.date || '')));
  }
  const nomPole = (id) => (poles.find((p) => p.id === id) || {}).nom || '';
  const carteAction = (a) => `
    <article class="action">
      <div class="action-visuel">${photo(a.image, a.titre)}</div>
      <div class="action-corps">
        <div class="action-meta">
          ${a.date ? `<span>${I.calendrier}${esc(dateLongue(a.date))}</span>` : ''}
          ${a.lieu ? `<span>${I.lieu}${esc(a.lieu)}</span>` : ''}
        </div>
        ${a.pole && nomPole(a.pole) ? `<span class="action-pole">Pôle ${esc(nomPole(a.pole))}</span>` : ''}
        <h3>${esc(a.titre)}</h3>
        ${a.chiffre ? `<p class="action-chiffre">${esc(a.chiffre)}</p>` : ''}
        ${a.texte ? `<p>${esc(a.texte)}</p>` : ''}
      </div>
    </article>`;
  (function journal() {
    const zone = $('#journal'); if (!zone) return;
    const parPage = Number(C.journal?.par_page) || 6;
    const plus = $('#journal-plus');
    let filtre = '', nb = parPage;
    const dessiner = () => {
      const liste = actionsTriees().filter((a) => !filtre || a.pole === filtre);
      zone.innerHTML = liste.slice(0, nb).map(carteAction).join('') || '<p class="vide">Aucune action pour le moment.</p>';
      plus.hidden = liste.length <= nb;
    };
    plus.addEventListener('click', () => { nb += parPage; dessiner(); });
    document.querySelectorAll('[data-filtre]').forEach((b) => b.addEventListener('click', () => {
      document.querySelectorAll('[data-filtre]').forEach((x) => x.classList.toggle('actif', x === b));
      filtre = b.dataset.filtre; nb = parPage; dessiner();
    }));
    dessiner();
  })();

  /* --- Page détaillée d'un pôle --- */
  const panneau = $('#panneau');
  let dernierFocus = null;
  function ouvrirPole(id) {
    const i = poles.findIndex((p) => p.id === id);
    if (i < 0) return;
    const p = poles[i];
    const prec = poles[(i - 1 + poles.length) % poles.length];
    const suiv = poles[(i + 1) % poles.length];
    const images = (p.images || []).filter((im) => im && (im.src || im.legende));
    const journalVisible = sections.some((s) => s.type === 'actions');
    const actionsPole = journalVisible ? actionsTriees().filter((a) => a.pole === p.id).slice(0, 3) : [];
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
              <a class="btn btn-bordeaux" href="mailto:${esc(k.email)}?subject=${encodeURIComponent('Rejoindre le pôle ' + p.nom)}">${I.main} Rejoindre ce pôle</a>
            </aside>
          </div>
          ${actionsPole.length ? `
          <div class="galerie-titre"><h3>Dernières actions du pôle</h3></div>
          <div class="journal">${actionsPole.map(carteAction).join('')}</div>` : ''}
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
    history.replaceState(null, '', location.pathname + location.search + '#' + idDe('poles'));
    if (dernierFocus) dernierFocus.focus({ preventScroll: true });
  }
  const grillePoles = $('#poles-grille');
  if (grillePoles) grillePoles.addEventListener('click', (e) => {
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

  /* --- Comptes à rebours des projets --- */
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

  /* --- Formulaire de contact --- */
  (function formulaire() {
    const f = $('#formulaire-contact'); if (!f) return;
    const etat = f.querySelector('.etat-envoi');
    const bouton = f.querySelector('button[type=submit]');
    const afficher = (msg, type) => { etat.textContent = msg; etat.className = 'etat-envoi ' + type; };
    f.addEventListener('submit', async (e) => {
      e.preventDefault();
      const v = (n) => (f.elements[n] ? f.elements[n].value.trim() : '');
      if (!v('nom') || !v('email') || !v('message')) return afficher('Merci de remplir votre nom, votre e-mail et votre message.', 'erreur');
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v('email'))) return afficher('Cette adresse e-mail ne semble pas valide.', 'erreur');
      if (!$('#f-accord').checked) return afficher('Merci de cocher la case d\'accord pour l\'utilisation de vos données.', 'erreur');
      if (f.elements.botcheck.checked) return; // robot
      const sujet = v('sujet') || 'Message';
      const cle = (C.formulaire && C.formulaire.cle_web3forms || '').trim();
      if (!cle) {
        // Pas encore de service d'envoi configuré : on ouvre la messagerie du visiteur
        const corps = `${v('message')}\n\n— ${v('nom')} (${v('email')})`;
        location.href = `mailto:${k.email}?subject=${encodeURIComponent('[Site] ' + sujet)}&body=${encodeURIComponent(corps)}`;
        return afficher('Votre messagerie va s\'ouvrir avec votre message : il ne reste qu\'à l\'envoyer.', 'ok');
      }
      bouton.disabled = true; afficher('Envoi en cours…', 'ok');
      try {
        const r = await fetch('https://api.web3forms.com/submit', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
          body: JSON.stringify({
            access_key: cle, subject: '[Site] ' + sujet, from_name: 'Site Chaque Sourire Compte',
            name: v('nom'), email: v('email'), objet: sujet, message: v('message'), botcheck: false
          })
        });
        const d = await r.json().catch(() => ({}));
        if (!r.ok || d.success === false) throw new Error();
        f.reset();
        afficher('Merci ! Votre message a bien été envoyé. Nous vous répondrons rapidement.', 'ok');
      } catch (err) {
        afficher(`L'envoi n'a pas fonctionné. Vous pouvez nous écrire directement à ${k.email}.`, 'erreur');
      }
      bouton.disabled = false;
    });
  })();

  /* --- Compteur de visites (si configuré dans l'admin) --- */
  if (window.CSC_COMPTEUR) window.CSC_COMPTEUR(C);

  /* --- En-tête & menu mobile --- */
  const entete_ = $('#entete'), menu = $('#menu'), burger = $('#burger');
  const surDefilement = () => entete_.classList.toggle('defile', scrollY > 40);
  addEventListener('scroll', surDefilement, { passive: true }); surDefilement();
  burger.addEventListener('click', () => {
    const o = menu.classList.toggle('ouvert');
    entete_.classList.toggle('ouvert', o);
    burger.setAttribute('aria-expanded', o);
  });
  menu.querySelectorAll('a').forEach((a) => a.addEventListener('click', () => {
    menu.classList.remove('ouvert'); entete_.classList.remove('ouvert'); burger.setAttribute('aria-expanded', false);
  }));

  // Si on arrive avec une ancre (#projets…), on y va une fois la page construite
  if (location.hash && !location.hash.startsWith('#pole-')) {
    const cible = document.getElementById(decodeURIComponent(location.hash.slice(1)));
    if (cible) setTimeout(() => cible.scrollIntoView(), 0);
  }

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
      const pas = (t) => { const p = Math.min((t - t0) / 1500, 1); const v = Math.round(fin * (1 - Math.pow(1 - p, 3))); el.innerHTML = el._c ? formatChiffre(el._c, v) : nombre(v); if (p < 1) requestAnimationFrame(pas); };
      requestAnimationFrame(pas);
    }), { threshold: 0.6 });
    document.querySelectorAll('[data-cible]').forEach((el) => o.observe(el));
  }
})();
