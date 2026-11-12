import { createAuth } from "@kakehashi/auth";
import "server-only";
import { db } from "./db";

export const auth = createAuth(db);
