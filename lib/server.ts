import { createClient } from "@supabase/supabase-js";
import { cookies } from "next/headers";
import { createHash, createHmac, randomBytes, timingSafeEqual } from "crypto";

export const db = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL!,
  process.env.SUPABASE_SERVICE_ROLE_KEY!,
  { auth: { persistSession: false, autoRefreshToken: false } }
);

const secret = () => {
  const s = process.env.SESSION_SECRET;
  if (!s || s.length < 32) throw new Error("SESSION_SECRET musi mieć co najmniej 32 znaki.");
  return s;
};
export const hash = (s: string) => createHash("sha256").update(s).digest("hex");
export const newCode = () => randomBytes(5).toString("hex").toUpperCase();
export const sign = (payload: string) => {
  const body = Buffer.from(payload).toString("base64url");
  return body + "." + createHmac("sha256", secret()).update(body).digest("base64url");
};
export const verify = (token: string) => {
  const [body, sig] = token.split(".");
  if (!body || !sig) return null;
  const expected = createHmac("sha256", secret()).update(body).digest();
  let actual: Buffer;
  try { actual = Buffer.from(sig, "base64url"); } catch { return null; }
  if (actual.length !== expected.length || !timingSafeEqual(actual, expected)) return null;
  try { return Buffer.from(body, "base64url").toString(); } catch { return null; }
};
export async function setCookie(name: string, value: string) {
  const jar = await cookies();
  jar.set(name, value, { httpOnly: true, secure: process.env.NODE_ENV === "production", sameSite: "lax", path: "/", maxAge: 60 * 60 * 24 * 14 });
}
export async function adminOk() {
  const jar = await cookies();
  const raw = jar.get("mk_admin")?.value;
  return raw ? verify(raw) === "admin" : false;
}
export async function participantId() {
  const jar = await cookies();
  const raw = jar.get("mk_user")?.value;
  const id = raw ? verify(raw) : null;
  return id || null;
}
export function jsonError(message: string, status = 400) {
  return Response.json({ error: message }, { status });
}
