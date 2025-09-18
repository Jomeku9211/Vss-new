// Generate unique 4-digit alphanumeric batch numbers
// Format: 4 characters using 0-9 and A-Z (excluding confusing characters like 0, O, I, 1)

const CHARS = '23456789ABCDEFGHJKLMNPQRSTUVWXYZ'; // 30 characters, excluding 0, O, I, 1
const LENGTH = 4;

export function generateBatchNumber(): string {
  let result = '';
  for (let i = 0; i < LENGTH; i++) {
    result += CHARS.charAt(Math.floor(Math.random() * CHARS.length));
  }
  return result;
}

// Validate batch number format
export function isValidBatchNumber(batchNo: string): boolean {
  if (typeof batchNo !== 'string' || batchNo.length !== LENGTH) {
    return false;
  }
  return batchNo.split('').every(char => CHARS.includes(char));
}