import { AWSCredentials } from './aws';

const STORAGE_KEY = 's3-credentials';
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

export function saveCredentials(credentials: AWSCredentials): void {
  if (typeof window === 'undefined') return;
  
  const encrypted = simpleEncrypt(JSON.stringify(credentials), ENCRYPTION_KEY);
  localStorage.setItem(STORAGE_KEY, encrypted);
}

export function loadCredentials(): AWSCredentials | null {
  if (typeof window === 'undefined') return null;
  
  const encrypted = localStorage.getItem(STORAGE_KEY);
  if (!encrypted) return null;
  
  try {
    const decrypted = simpleDecrypt(encrypted, ENCRYPTION_KEY);
    return JSON.parse(decrypted) as AWSCredentials;
  } catch {
    return null;
  }
}

export function clearCredentials(): void {
  if (typeof window === 'undefined') return;
  
  localStorage.removeItem(STORAGE_KEY);
}