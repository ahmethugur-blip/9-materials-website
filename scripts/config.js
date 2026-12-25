/**
 * 9 MATERIALS — Runtime Configuration
 *
 * When deployed on Vercel, `/api/contact` automatically handles email delivery
 * via Resend once `RESEND_API_KEY` and `CONTACT_TO_EMAIL` are set in Vercel.
 *
 * Alternatively, if deploying on static-only hosting (GitHub Pages / Netlify),
 * paste your Formspree or Web3Forms endpoint URL into `EXTERNAL_FORM_ENDPOINT`.
 */
export const SITE_CONFIG = {
  CONTACT_API_ENDPOINT: "/api/contact",
  EXTERNAL_FORM_ENDPOINT: "",
  WHATSAPP_NUMBER: "905323161454",
};
