type Tokens = { accessToken: string; refreshToken: string };
type CookieStore = { set: (name: string, value: string, options: object) => unknown };

const secure = process.env.NODE_ENV === "production";

export function storeTokens(store: CookieStore, tokens: Tokens) {
  const options = { httpOnly: true, secure, sameSite: "lax", path: "/" };
  store.set("access", tokens.accessToken, { ...options, maxAge: 14 * 60 });
  store.set("refresh", tokens.refreshToken, { ...options, maxAge: 7 * 24 * 60 * 60 });
}
