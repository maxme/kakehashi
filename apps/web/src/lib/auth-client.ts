import { adminClient } from "better-auth/client/plugins";
import { createAuthClient } from "better-auth/react";
import { BASE_PATH } from "./base-path";

/** Sign-in, sign-up, sign-out, the current session, and user administration (admins only). */
export const authClient = createAuthClient({
  basePath: `${BASE_PATH}/api/auth`,
  plugins: [adminClient()],
});
