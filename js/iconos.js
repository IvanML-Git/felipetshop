/* ==========================================================================
   ÍCONOS SVG CENTRALIZADOS - FELIPET SHOP
   Cada ícono se define una sola vez y se reutiliza en toda la web.
   ========================================================================== */

const ICONOS = {
  huella: `
    <svg width="24" height="24" viewBox="0 0 64 64" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
      <circle cx="18" cy="25" r="5.8" fill="#FFFDF9"/>
      <circle cx="28" cy="15.5" r="5.8" fill="#FFFDF9"/>
      <circle cx="40" cy="16.5" r="5.8" fill="#FFFDF9"/>
      <circle cx="48" cy="27" r="5.8" fill="#FFFDF9"/>
      <path d="M32 28.5c-8.8 0-15.5 7.8-15.5 14.8 0 5.6 4.7 9.2 10 9.2 2.3 0 3.8-.8 5.5-.8s3.2.8 5.5.8c5.3 0 10-3.6 10-9.2 0-7-6.7-14.8-15.5-14.8z" fill="#FFFDF9"/>
    </svg>`,

  reloj: (tamano = 22, grosor = 2) => `
    <svg width="${tamano}" height="${tamano}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="${grosor}" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
      <circle cx="12" cy="12" r="10"></circle>
      <polyline points="12 6 12 12 16 14"></polyline>
    </svg>`,

  camion: (tamano = 22, stroke = "currentColor", grosor = 2) => `
    <svg width="${tamano}" height="${tamano}" viewBox="0 0 24 24" fill="none" stroke="${stroke}" stroke-width="${grosor}" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
      <rect x="1" y="3" width="15" height="13"></rect>
      <polygon points="16 8 20 8 23 11 23 16 16 16 16 8"></polygon>
      <circle cx="5.5" cy="18.5" r="2.5"></circle>
      <circle cx="18.5" cy="18.5" r="2.5"></circle>
    </svg>`,

  pin: (tamano = 22) => `
    <svg width="${tamano}" height="${tamano}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
      <path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z"></path>
      <circle cx="12" cy="10" r="3"></circle>
    </svg>`,

  instagram: `
    <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
      <rect x="2" y="2" width="20" height="20" rx="5" ry="5"></rect>
      <path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z"></path>
      <line x1="17.5" y1="6.5" x2="17.51" y2="6.5"></line>
    </svg>`,

  navegacion: `
    <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
      <polygon points="3 11 22 2 13 21 11 13 3 11"></polygon>
    </svg>`,

  externo: `
    <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
      <path d="M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6"></path>
      <polyline points="15 3 21 3 21 9"></polyline>
      <line x1="10" y1="14" x2="21" y2="3"></line>
    </svg>`,

  carrito: (tamano = 18) => `
    <svg width="${tamano}" height="${tamano}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
      <circle cx="9" cy="21" r="1"></circle>
      <circle cx="20" cy="21" r="1"></circle>
      <path d="M1 1h4l2.68 13.39a2 2 0 0 0 2 1.61h9.72a2 2 0 0 0 2-1.61L23 6H6"></path>
    </svg>`,

  admin: `
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
      <circle cx="12" cy="12" r="3"></circle>
      <path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 0 1-2.83 2.83l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 0 1-4 0v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 0 1-2.83-2.83l.06-.06a1.65 1.65 0 0 0 .33-1.82 1.65 1.65 0 0 0-1.51-1H3a2 2 0 0 1 0-4h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 0 1 2.83-2.83l.06.06a1.65 1.65 0 0 0 1.82.33H9a1.65 1.65 0 0 0 1-1.51V3a2 2 0 0 1 4 0v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 0 1 2.83 2.83l-.06.06a1.65 1.65 0 0 0-.33 1.82V9a1.65 1.65 0 0 0 1.51 1H21a2 2 0 0 1 0 4h-.09a1.65 1.65 0 0 0-1.51 1z"></path>
    </svg>`,

  // Íconos de categorías del catálogo
  categorias: {
    alimentos: `
      <svg width="46" height="46" viewBox="0 0 24 24" fill="none" stroke="#E81762" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
        <path d="M4 13a8 8 0 0 0 16 0H4z"></path>
        <path d="M6 13c0-2 1.5-4 3-4s2.5 1 3 1 1.5-1 3-1 3 2 3 4"></path>
      </svg>`,
    accesorios: `
      <svg width="46" height="46" viewBox="0 0 24 24" fill="none" stroke="#267B5B" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
        <ellipse cx="12" cy="11" rx="8" ry="4"></ellipse>
        <path d="M4 11v2c0 2.2 3.6 4 8 4s8-1.8 8-4v-2"></path>
        <circle cx="12" cy="19" r="2"></circle>
      </svg>`,
    juguetes: `
      <svg width="46" height="46" viewBox="0 0 24 24" fill="none" stroke="#E81762" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
        <circle cx="12" cy="12" r="9"></circle>
        <path d="M6.5 5.5a9 9 0 0 0 0 13"></path>
        <path d="M17.5 5.5a9 9 0 0 1 0 13"></path>
      </svg>`,
    higiene: `
      <svg width="46" height="46" viewBox="0 0 24 24" fill="none" stroke="#267B5B" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
        <path d="M12 3l1.8 5.2L19 10l-5.2 1.8L12 17l-1.8-5.2L5 10l5.2-1.8L12 3z"></path>
        <path d="M19 17l.7 2.3L22 20l-2.3.7L19 23l-.7-2.3L16 20l2.3-.7L19 17z"></path>
      </svg>`
  }
};
