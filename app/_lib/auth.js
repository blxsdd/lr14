import "server-only";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { randomBytes, scryptSync, timingSafeEqual, createHash } from "node:crypto";
import { readDb } from "./data-service";
export const cookieName="wild_oasis_session";
export const tokenHash=t=>createHash("sha256").update(t).digest("hex");
export function passwordHash(password){const salt=randomBytes(16).toString("hex");return `${salt}:${scryptSync(password,salt,64).toString("hex")}`;}
export function verifyPassword(password,stored){const [salt,hash]=stored.split(":");return timingSafeEqual(Buffer.from(hash,"hex"),scryptSync(password,salt,64));}
export async function getGuest(){const token=(await cookies()).get(cookieName)?.value;if(!token)return null;const db=await readDb();const session=db.sessions.find(s=>s.hash===tokenHash(token)&&s.expires>Date.now());if(!session)return null;const guest=db.guests.find(g=>g.id===session.guestId);if(!guest)return null;const {passwordHash:unused,...safe}=guest;return safe;}
export async function requireGuest(next="/account"){const guest=await getGuest();if(!guest)redirect(`/login?next=${encodeURIComponent(next)}`);return guest;}
