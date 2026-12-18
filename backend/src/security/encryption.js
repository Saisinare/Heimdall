import { createCipheriv, createDecipheriv, createHash, randomBytes } from 'node:crypto';

// Jira tokens are encrypted, not hashed, because we need the real token to call Jira.
// Without ENCRYPTION_KEY from .env, the saved text is useless.
const ALGORITHM = 'aes-256-gcm';
const key = () => createHash('sha256').update(process.env.ENCRYPTION_KEY).digest();

export function encrypt(text) {
  const iv = randomBytes(12); // random, so the same token never looks the same twice
  const cipher = createCipheriv(ALGORITHM, key(), iv);
  const encrypted = Buffer.concat([cipher.update(text, 'utf8'), cipher.final()]);

  // The tag lets us notice if the saved text was changed.
  return [iv, cipher.getAuthTag(), encrypted].map((part) => part.toString('base64')).join(':');
}

export function decrypt(saved) {
  const [iv, tag, encrypted] = saved.split(':').map((part) => Buffer.from(part, 'base64'));
  const decipher = createDecipheriv(ALGORITHM, key(), iv, { authTagLength: 16 });
  decipher.setAuthTag(tag);
  return Buffer.concat([decipher.update(encrypted), decipher.final()]).toString('utf8');
}
