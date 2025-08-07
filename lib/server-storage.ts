import { cookies } from 'next/headers';
import { AWSCredentials } from './aws';

const COOKIE_NAME = 's3-credentials';
const ENCRYPTION_KEY = 's3-preview-secret';

function simpleEncrypt(text: string, key: string): string {
  let result = '';
  for (let i = 0; i < text.length; i++) {
    result += String.fromCharCode(
      text.charCodeAt(i) ^ key.charCodeAt(i % key.length)
    );
  }
  return btoa(result);
}

function simpleDecrypt(encryptedText: string, key: string): string {
  try {
    const decoded = atob(encryptedText);
    let result = '';
    for (let i = 0; i < decoded.length; i++) {
      result += String.fromCharCode(
        decoded.charCodeAt(i) ^ key.charCodeAt(i % key.length)
      );
    }
    return result;
  } catch {
    return '';
  }
}

export async function getServerCredentials(): Promise<AWSCredentials | null> {
  const cookieStore = await cookies();
  const encrypted = cookieStore.get(COOKIE_NAME)?.value;
  
  if (!encrypted) return null;
  
  try {
    const decrypted = simpleDecrypt(encrypted, ENCRYPTION_KEY);
    return JSON.parse(decrypted) as AWSCredentials;
  } catch {
    return null;
  }
}

export async function setServerCredentials(credentials: AWSCredentials): Promise<void> {
  const encrypted = simpleEncrypt(JSON.stringify(credentials), ENCRYPTION_KEY);
  const cookieStore = await cookies();
  
  cookieStore.set(COOKIE_NAME, encrypted, {
    httpOnly: true,
    secure: process.env.NODE_ENV === 'production',
    sameSite: 'strict',
    maxAge: 30 * 24 * 60 * 60, // 30 days
  });
}