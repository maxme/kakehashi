/** Lowercase, without accents: the form glosses and queries are compared in. */
export const fold = (s: string) => s.toLowerCase().normalize("NFD").replace(/\p{M}/gu, "").trim();
