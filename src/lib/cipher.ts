// A simple Caesar cipher for demonstration purposes.
const ALPHABET = 'abcdefghijklmnopqrstuvwxyz';

function shiftChar(char: string, key: number): string {
  const lowerChar = char.toLowerCase();
  
  // Only shift alphabetic characters
  if (ALPHABET.includes(lowerChar)) {
    const isUpperCase = char === char.toUpperCase();
    const currentIndex = ALPHABET.indexOf(lowerChar);
    
    // Handle wrap-around for both positive and negative keys
    const newIndex = (currentIndex + key) % ALPHABET.length;
    const finalIndex = newIndex < 0 ? newIndex + ALPHABET.length : newIndex;
    
    const shiftedChar = ALPHABET[finalIndex];
    
    return isUpperCase ? shiftedChar.toUpperCase() : shiftedChar;
  }
  
  // Return non-alphabetic characters as-is
  return char;
}

export function encrypt(text: string, key: number): string {
  if (typeof text !== 'string') return '';
  return text.split('').map(char => shiftChar(char, key)).join('');
}

export function decrypt(text: string, key: number): string {
    if (typeof text !== 'string') return '';
  return text.split('').map(char => shiftChar(char, -key)).join('');
}
