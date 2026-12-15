/* Icônes (traits fins) utilisées sur le site et dans l'espace administrateur */
window.ICONES = (function () {
  const s = (d) => `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${d}</svg>`;
  return {
    education: s('<path d="M2 9l10-5 10 5-10 5-10-5z"/><path d="M6 11v5c0 1.7 2.7 3 6 3s6-1.3 6-3v-5"/><path d="M22 9v6"/>'),
    maraude: s('<path d="M20 14.5A8 8 0 0 1 9.5 4a8 8 0 1 0 10.5 10.5z"/><path d="M15 3.5l.6 1.4 1.4.6-1.4.6-.6 1.4-.6-1.4-1.4-.6 1.4-.6z"/>'),
    collecte: s('<path d="M3 7.5L12 3l9 4.5v9L12 21l-9-4.5z"/><path d="M3 7.5l9 4.5 9-4.5"/><path d="M12 12v9"/><path d="M7.5 5.2l9 4.6"/>'),
    social: s('<circle cx="9" cy="8" r="3.2"/><path d="M3 20c0-3.3 2.7-6 6-6s6 2.7 6 6"/><circle cx="17" cy="9" r="2.5"/><path d="M16 14.2c2.9.2 5 2.6 5 5.8"/>'),
    humanitaire: s('<circle cx="12" cy="12" r="9"/><path d="M3 12h18"/><path d="M12 3c2.5 2.6 3.8 5.6 3.8 9s-1.3 6.4-3.8 9c-2.5-2.6-3.8-5.6-3.8-9S9.5 5.6 12 3z"/>'),
    prevention: s('<path d="M12 3l8 3v6c0 4.6-3.3 8.1-8 9-4.7-.9-8-4.4-8-9V6z"/><path d="M8.5 12l2.5 2.5 4.5-5"/>'),
    coeur: s('<path d="M12 20s-7.5-4.6-7.5-10.2A4.3 4.3 0 0 1 12 7.2a4.3 4.3 0 0 1 7.5 2.6C19.5 15.4 12 20 12 20z"/>'),
    main: s('<path d="M7 11V5.5a1.5 1.5 0 0 1 3 0V10"/><path d="M10 9.5v-6a1.5 1.5 0 0 1 3 0V10"/><path d="M13 5.5a1.5 1.5 0 0 1 3 0V11"/><path d="M16 8.5a1.5 1.5 0 0 1 3 0v5.5a7 7 0 0 1-7 7h-.6a6 6 0 0 1-4.6-2.2L4 15.2a1.6 1.6 0 0 1 2.4-2.1L8 14.5"/>'),
    poignee: s('<path d="M11 17l2 2a1.4 1.4 0 0 0 2-2"/><path d="M14 14l2.5 2.5a1.4 1.4 0 0 0 2-2L15 11"/><path d="M5.5 11.5L3 9l5-5 3 3"/><path d="M21 9l-5-5-4 4-2-.5-3 3 3.2 3.2a1.4 1.4 0 0 0 2-2"/><path d="M18 12l1.5 1.5a1.4 1.4 0 0 1-2 2"/>'),
    livre: s('<path d="M4 4.5A1.5 1.5 0 0 1 5.5 3H20v16H5.5A1.5 1.5 0 0 0 4 20.5z"/><path d="M4 20.5A1.5 1.5 0 0 0 5.5 22H20"/>'),
    lieu: s('<path d="M12 21s-7-6-7-11.5a7 7 0 0 1 14 0C19 15 12 21 12 21z"/><circle cx="12" cy="9.5" r="2.5"/>'),
    calendrier: s('<rect x="3.5" y="5" width="17" height="15.5" rx="1.5"/><path d="M3.5 10h17M8 3v4M16 3v4"/>'),
    fleche: s('<path d="M5 12h14M13 6l6 6-6 6"/>'),
    check: s('<path d="M5 12.5l4.5 4.5L19 7.5"/>'),
    fermer: s('<path d="M6 6l12 12M18 6L6 18"/>'),
    mail: s('<rect x="3" y="5" width="18" height="14" rx="1.5"/><path d="M3.5 6l8.5 7 8.5-7"/>'),
    utilisateurs: s('<circle cx="12" cy="8" r="3.5"/><path d="M5 20c0-3.9 3.1-7 7-7s7 3.1 7 7"/>'),
    don: s('<path d="M12 20s-7.5-4.6-7.5-10.2A4.3 4.3 0 0 1 12 7.2a4.3 4.3 0 0 1 7.5 2.6C19.5 15.4 12 20 12 20z"/><path d="M12 10.5v5M9.5 13h5"/>'),
    instagram: s('<rect x="3" y="3" width="18" height="18" rx="5"/><circle cx="12" cy="12" r="4"/><circle cx="17.5" cy="6.5" r=".6" fill="currentColor"/>'),
    tiktok: s('<path d="M14 3v11.5a3.5 3.5 0 1 1-3.5-3.5"/><path d="M14 3c.4 2.6 2.4 4.6 5 5"/>'),
    facebook: s('<path d="M15 3.5h-2.3A3.7 3.7 0 0 0 9 7.2V10H6.5v3.5H9V21h3.5v-7.5h2.8l.7-3.5h-3.5V7.6c0-.6.5-1 1-1H15z"/>'),
    snapchat: s('<path d="M12 3.2c2.9 0 4.8 2.2 4.8 4.9v2.4l1.8-.6c.6 0 .8.7.3 1l-2 1c.6 1.8 1.9 3 3.6 3.5.4.1.4.6 0 .8-.8.3-1.6.4-2 .6-.2.4-.1 1-.5 1.1-.8.1-1.6-.2-2.6.2-.9.4-1.8 1.5-3.4 1.5s-2.5-1.1-3.4-1.5c-1-.4-1.8-.1-2.6-.2-.4-.1-.3-.7-.5-1.1-.4-.2-1.2-.3-2-.6-.4-.2-.4-.7 0-.8 1.7-.5 3-1.7 3.6-3.5l-2-1c-.5-.3-.3-1 .3-1l1.8.6V8.1c0-2.7 1.9-4.9 4.8-4.9z"/>'),
    etoile: s('<path d="M12 3l2.7 5.6 6.1.9-4.4 4.3 1 6.1L12 17l-5.4 2.9 1-6.1-4.4-4.3 6.1-.9z"/>'),
    maison: s('<path d="M3 10.5L12 3l9 7.5"/><path d="M5 9v11.5h14V9"/><path d="M10 20.5v-6h4v6"/>'),
    sante: s('<rect x="3.5" y="3.5" width="17" height="17" rx="2"/><path d="M12 8v8M8 12h8"/>'),
    sport: s('<circle cx="12" cy="12" r="9"/><path d="M12 3v18M3 12h18M5.6 5.6c3.5 3.5 3.5 9.3 0 12.8M18.4 5.6c-3.5 3.5-3.5 9.3 0 12.8"/>'),
    environnement: s('<path d="M5 19c0-8 5.5-13 15-14-1 9.5-6 15-14 15"/><path d="M5 19l7-7"/>')
  };
})();
