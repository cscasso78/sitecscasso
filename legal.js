/* Page « Mentions légales et confidentialité » : textes construits à partir de content.js */
(function () {
  let C = window.SITE_CONTENT;
  if (new URLSearchParams(location.search).has('apercu')) {
    try { const b = localStorage.getItem('csc_brouillon'); if (b) C = JSON.parse(b); } catch (e) { /* version publiée */ }
  }
  C = window.CSC_MIGRER(C);
  const L = C.legal || {}, k = C.contact || {};
  const esc = (t) => String(t ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const mail = `<a href="mailto:${esc(k.email)}">${esc(k.email)}</a>`;
  const formulaire = C.formulaire && C.formulaire.actif !== false;
  const compteur = C.stats && C.stats.goatcounter;
  const date = (() => { const d = new Date((L.mis_a_jour_le || '') + 'T00:00:00'); return isNaN(d) ? '' : d.toLocaleDateString('fr-FR', { day: 'numeric', month: 'long', year: 'numeric' }); })();

  document.getElementById('legal').innerHTML = `
    <div class="sur-titre">Informations légales</div>
    <h1>Mentions légales</h1>
    <p class="intro">Conformément à la loi n° 2004-575 du 21 juin 2004 pour la confiance dans l'économie numérique (LCEN).</p>

    <h2>Éditeur du site</h2>
    <dl class="legal-liste">
      <dt>Nom</dt><dd>${esc(L.nom)}</dd>
      <dt>Forme juridique</dt><dd>${esc(L.forme)}</dd>
      ${L.rna ? `<dt>Numéro RNA</dt><dd>${esc(L.rna)}</dd>` : ''}
      <dt>Siège social</dt><dd>${esc(L.siege)}</dd>
      <dt>Contact</dt><dd>${mail}</dd>
    </dl>

    <h2>Responsable de la publication</h2>
    <p>${esc(L.responsable)}${L.qualite ? `, ${esc(L.qualite)} de l'association` : ''}.</p>

    <h2>Hébergement</h2>
    <p>Le site est hébergé par ${esc(L.hebergeur)}.</p>
    ${L.registrar ? `<p>Le nom de domaine est enregistré auprès de ${esc(L.registrar)}.</p>` : ''}

    <h2>Propriété intellectuelle</h2>
    <p>Les textes, photos, logos et éléments graphiques de ce site sont la propriété de l'association ${esc(L.nom)}, sauf mention contraire. Toute reproduction, même partielle, nécessite son accord préalable. Les logos des partenaires restent la propriété de leurs titulaires respectifs.</p>
    <p>Polices de caractères : EB Garamond et Inter, sous licence SIL Open Font License.</p>

    <h2>Liens externes</h2>
    <p>Le site contient des liens vers d'autres services (PayPal, HelloAsso, WhatsApp, Instagram, TikTok, Facebook, Snapchat, sites partenaires). L'association n'est pas responsable de leur contenu ni de leur fonctionnement.</p>

    <div class="sur-titre" id="confidentialite" style="margin-top:80px">Vos données</div>
    <h1>Politique de confidentialité</h1>
    <p class="intro">L'association attache une grande importance à la protection de vos données personnelles, conformément au Règlement général sur la protection des données (RGPD).</p>

    <h2>Responsable du traitement</h2>
    <p>L'association ${esc(L.nom)}, ${esc(L.siege)}. Contact : ${mail}.</p>

    <h2>Données collectées</h2>
    ${formulaire ? `<p><b>Formulaire de contact.</b> Lorsque vous nous écrivez, nous recevons votre nom, votre adresse e-mail, l'objet et le contenu de votre message. Ces données servent uniquement à vous répondre. Elles sont transmises par l'intermédiaire du service d'envoi de formulaires Web3Forms, puis reçues dans la messagerie de l'association. Elles ne sont jamais vendues ni utilisées à des fins publicitaires, et sont supprimées au plus tard ${esc(L.conservation || '3 ans après le dernier échange')}.</p>` : ''}
    <p><b>E-mail.</b> Si vous nous écrivez directement par e-mail, les mêmes règles s'appliquent.</p>
    ${compteur ? `<p><b>Mesure d'audience.</b> Nous utilisons GoatCounter pour compter les visites de manière anonyme (pages vues, pays, type d'appareil). Ce service n'utilise aucun cookie et ne permet pas de vous identifier. Les statistiques sont consultables uniquement par les membres du bureau.</p>` : ''}
    <p><b>Dons et adhésions.</b> Les dons (PayPal, HelloAsso) et l'inscription au groupe WhatsApp se font sur ces services, qui traitent vos données selon leur propre politique de confidentialité.</p>

    <h2>Cookies</h2>
    <p>Ce site n'utilise aucun cookie publicitaire ni de suivi. Les polices de caractères sont hébergées directement sur le site : aucune donnée n'est transmise à Google lors de votre visite.</p>

    <h2>Vos droits</h2>
    <p>Vous disposez d'un droit d'accès, de rectification, d'effacement, d'opposition, de limitation et de portabilité de vos données. Pour les exercer, écrivez-nous à ${mail}. Si vous estimez que vos droits ne sont pas respectés, vous pouvez adresser une réclamation à la CNIL (<a href="https://www.cnil.fr" target="_blank" rel="noopener">www.cnil.fr</a>).</p>

    ${date ? `<p class="legal-date">Dernière mise à jour : ${date}.</p>` : ''}
  `;
  document.getElementById('annee').textContent = new Date().getFullYear();
  if (location.hash) { const c = document.getElementById(location.hash.slice(1)); if (c) c.scrollIntoView(); }
  window.CSC_COMPTEUR(C);
})();
