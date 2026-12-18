import { randomBytes, scrypt, timingSafeEqual } from 'node:crypto';
import { promisify } from 'node:util';

const scryptAsync = promisify(scrypt);

// Passwords are never saved. We save a hash, which cannot be turned back into the
// password. The random salt gives two equal passwords different hashes.
export async function hashPassword(password) {
  const salt = randomBytes(16).toString('hex');
  const hash = await scryptAsync(password, salt, 64);
  return `${salt}:${hash.toString('hex')}`;
}

export async function isPasswordCorrect(password, saved) {
  const [salt, hash] = saved.split(':');
  const given = await scryptAsync(password, salt, 64);
  return timingSafeEqual(given, Buffer.from(hash, 'hex'));
}
