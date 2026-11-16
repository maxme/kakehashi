import { createAuthClient } from "better-auth/react";
import { BASE_PATH } from "./base-path";

/** Sign-in, sign-up, sign-out and the current session, for client components. */
export const authClient = createAuthClient({ basePath: `${BASE_PATH}/api/auth` });
