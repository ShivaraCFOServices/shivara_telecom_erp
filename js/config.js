/**
 * Shivara Telecom ERP — frontend config
 * 1) Deploy the Apps Script as a Web App and paste its /exec URL below (ONE backend serves every shop).
 * 2) Push this folder to GitHub Pages. Done.
 *
 * Shops: every client gets the same link with their shop code: https://<pages-link>/?shop=<code>
 *        (created from Console ▸ + New client). Branding (name, logo, colours) comes from that shop's own settings.
 * DEMO mode: when API_URL is empty, the app runs the real backend code INSIDE the browser
 * with an in-memory "Google Sheet" (saved in this browser only) — perfect for trying the UI.
 */
window.APP_CONFIG = {
  API_URL: 'https://script.google.com/macros/s/AKfycbw6y3zM1JyvOe_E6PtVDzeABLzd4wkU3hY_ZI4wibEs2lk1JheTCx_P5jCCNK7I7K1x-w/exec',
  APP_VERSION: '4.0.0',
  PRODUCT_NAME: 'Shivara Telecom ERP',
  PRODUCT_TAGLINE: 'Efficiency · Visibility · Growth',
  PRODUCT_LOGO: 'icons/product.png',
  PRODUCT_THEME: { primary: '#C9A227', dark: '#0B2A5B', accent: '#1B9AAA', mode: 'light' },
  DEMO_LOGIN: { username: 'admin', password: 'admin@123' }
};
