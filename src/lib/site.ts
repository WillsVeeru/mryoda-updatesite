/* The production origin. Static export cannot read the request host, so canonical URLs,
   Open Graph URLs, the sitemap, robots and JSON-LD all build from this one constant.
   Override at build time with NEXT_PUBLIC_APP_URL when deploying elsewhere. */
export const SITE_ORIGIN = (process.env.NEXT_PUBLIC_APP_URL ?? "https://www.mryoda.com").replace(/\/+$/, "");

/* the My Health portal (the member app). The account's "My Health" item and the members' My Health
   links open it; the old /account/myhealth dashboard was retired on 2026-09-30. */
export const MY_HEALTH_PORTAL_URL = process.env.NEXT_PUBLIC_MY_HEALTH_PORTAL_URL ?? "https://mryoda-my-health.netlify.app/";

/* Launch bridge (2026-10-07): until the standalone product ships, a member's "My Health" is the
   account overview (membership, two testing visits, results). Every member-facing My Health link
   (home hero ring, account tab, Welcome screen, order confirmation) reads this one constant, so the
   migration later is setting it back to MY_HEALTH_PORTAL_URL. */
export const MY_HEALTH_HREF = "/account/myhealth";
