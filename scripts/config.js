/**
 * 9 MATERIALS — Runtime Configuration
 *
 * Delivery priority:
 * 1. Vercel Serverless API (`/api/contact`) when deployed with RESEND_API_KEY.
 * 2. Automatic email delivery via FormSubmit AJAX (`FORMSUBMIT_EMAIL`) — works on
 *    both Vercel and GitHub Pages without extra API keys.
 * 3. Instant WhatsApp (+90 532 316 14 54) & clipboard brief handoff.
 */
export const SITE_CONFIG = {
  CONTACT_API_ENDPOINT: "/api/contact",
  FORMSUBMIT_EMAIL: "ahmet.h.ugur@gmail.com",
  WHATSAPP_NUMBER: "905323161454",
};
