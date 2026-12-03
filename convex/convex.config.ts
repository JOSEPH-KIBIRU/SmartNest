import { defineApp } from "convex/server";
import { v } from "convex/values";

import auth from "@convex-dev/auth/convex.config.js";
import authPassword from "@convex-dev/auth/components/password/convex.config.js";
import authEmail from "@convex-dev/auth/components/email/convex.config.js";
import resend from "@convex-dev/resend/convex.config.js";

const app = defineApp({
  env: {
    // Required: Resend API key used by the auth email component.
    RESEND_API_KEY: v.string(),
    // Required: From address. Must be on a domain verified in Resend, or
    // "onboarding@resend.dev" while testing (delivers only to the account
    // owner's email address).
    SENDER_EMAIL: v.string(),
    // Optional sender display name, e.g. "SmartNest".
    SENDER_NAME: v.optional(v.string()),
    // Origin of the frontend; emailed links point here. Defaults to
    // http://localhost:3000 in convex/auth.ts.
    SITE_URL: v.optional(v.string()),
    // Optional: the address of the first administrator, recorded so the
    // bootstrap helper can report it. Not used for authorization.
    ADMIN_EMAIL: v.optional(v.string()),
  },
});

app.use(auth);
app.use(authPassword);
app.use(authEmail);
app.use(resend);

export default app;
