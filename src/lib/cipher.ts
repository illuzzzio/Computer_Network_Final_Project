// A simple Caesar cipher for demonstration purposes.
const ALPHABET = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789+/=';

function shiftChar(char: string, key: number, alphabet: string): string {
  // Only shift characters that are in the provided alphabet
  if (alphabet.includes(char)) {
    const currentIndex = alphabet.indexOf(char);
    
    // Handle wrap-around for both positive and negative keys
    const newIndex = (currentIndex + key) % alphabet.length;
    const finalIndex = newIndex < 0 ? newIndex + alphabet.length : newIndex;
    
    return alphabet[finalIndex];
  }
  
  // Return non-alphanumeric characters as-is
  return char;
}

// "Encrypts" a data URL by applying a Caesar cipher to its Base64 part.
export function encrypt(dataUrl: string, key: number): string {
  if (typeof dataUrl !== 'string' || !dataUrl.includes(',')) return dataUrl;

  const parts = dataUrl.split(',');
  const prefix = parts[0] + ',';
  const base64Content = parts[1];
  
  const encryptedBase64 = base64Content.split('').map(char => shiftChar(char, key, ALPHABET)).join('');
  
  return prefix + encryptedBase64;
}

// "Decrypts" a data URL by reversing the Caesar cipher on its Base64 part.
export function decrypt(encryptedDataUrl: string, key: number): string {
    if (typeof encryptedDataUrl !== 'string' || !encryptedDataUrl.includes(',')) return encryptedDataUrl;
    
    const parts = encryptedDataUrl.split(',');
    const prefix = parts[0] + ',';
    const encryptedBase64 = parts[1];

    const decryptedBase64 = encryptedBase64.split('').map(char => shiftChar(char, -key, ALPHABET)).join('');

    return prefix + decryptedBase64;
}
