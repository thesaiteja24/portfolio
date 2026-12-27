import { scrypt, timingSafeEqual } from "node:crypto";

export function verifyPassword(password: string, stored: string): Promise<boolean> {
  const [scheme, salt, hash] = stored.split(":");
  if (scheme !== "scrypt" || !salt || !hash) return Promise.resolve(false);
  const expected = Buffer.from(hash, "base64url");
  return new Promise((resolve, reject) => {
    scrypt(password, Buffer.from(salt, "base64url"), expected.length || 64, (error, key) => {
      if (error) reject(error);
      else resolve(expected.length === key.length && timingSafeEqual(expected, key));
    });
  });
}
