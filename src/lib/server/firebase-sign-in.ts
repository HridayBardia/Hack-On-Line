// Turns a Firebase Google sign-in into our own session.
import type { BetterAuthPlugin } from "better-auth";
import { APIError, createAuthEndpoint } from "better-auth/api";
import { setSessionCookie } from "better-auth/cookies";
import { createRemoteJWKSet, jwtVerify } from "jose";
import { z } from "zod";
import { firebaseConfig } from "../firebase-config";

const keys = createRemoteJWKSet(new URL("https://www.googleapis.com/service_accounts/v1/jwk/securetoken@system.gserviceaccount.com"));

/** A token is only good for signing in just after the person chose their account. */
const MAX_AGE_SECONDS = 5 * 60;

export type FirebaseIdentity = { uid: string; email: string; name: string; image?: string };

export async function verifyFirebaseToken(idToken: string): Promise<FirebaseIdentity> {
  const { payload } = await jwtVerify(idToken, keys, {
    algorithms: ["RS256"],
    audience: firebaseConfig.projectId,
    issuer: `https://securetoken.google.com/${firebaseConfig.projectId}`,
  });
  const provider = (payload.firebase as { sign_in_provider?: string } | undefined)?.sign_in_provider;

  // Only Google: other Firebase providers could let someone claim an address they do not own
  if (provider !== "google.com" || payload.email_verified !== true || typeof payload.email !== "string" || !payload.sub) {
    throw new Error("Not a verified Google sign-in");
  }
  if (typeof payload.auth_time !== "number" || Date.now() / 1000 - payload.auth_time > MAX_AGE_SECONDS) {
    throw new Error("Sign-in is too old");
  }

  const email = payload.email.toLowerCase();
  return {
    uid: payload.sub,
    email,
    name: typeof payload.name === "string" && payload.name ? payload.name : email.split("@")[0],
    image: typeof payload.picture === "string" ? payload.picture : undefined,
  };
}

export const firebaseSignIn = (verify = verifyFirebaseToken) =>
  ({
    id: "firebase-sign-in",
    endpoints: {
      signInFirebase: createAuthEndpoint(
        "/sign-in/firebase",
        { method: "POST", body: z.object({ idToken: z.string().min(1).max(8000) }) },
        async (ctx) => {
          let identity: FirebaseIdentity;
          try {
            identity = await verify(ctx.body.idToken);
          } catch (error) {
            ctx.context.logger.warn("Firebase sign-in refused", error);
            throw new APIError("UNAUTHORIZED", { message: "Google sign-in could not be verified." });
          }

          const { internalAdapter } = ctx.context;
          let user = (await internalAdapter.findUserByEmail(identity.email))?.user;
          if (!user) {
            const created = await internalAdapter.createOAuthUser(
              { email: identity.email, name: identity.name, image: identity.image, emailVerified: true },
              { providerId: "firebase", accountId: identity.uid },
            );
            user = created.user;
          }

          const session = await internalAdapter.createSession(user.id);
          await setSessionCookie(ctx, { session, user });
          return ctx.json({ ok: true });
        },
      ),
    },
  }) satisfies BetterAuthPlugin;
