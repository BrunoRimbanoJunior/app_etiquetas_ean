function digitsOnly(value: string) {
  return value.replace(/\D/g, "");
}

function calculateEan13CheckDigit(firstTwelveDigits: string) {
  const sum = firstTwelveDigits
    .split("")
    .reduce((total, digit, index) => total + Number(digit) * (index % 2 === 0 ? 1 : 3), 0);

  return String((10 - (sum % 10)) % 10);
}

export function normalizeEan13(value: string) {
  const digits = digitsOnly(value);

  if (digits.length === 12) {
    return `${digits}${calculateEan13CheckDigit(digits)}`;
  }

  return digits;
}

export function isValidEan13(value: string) {
  const ean = normalizeEan13(value);

  if (!/^\d{13}$/.test(ean)) {
    return false;
  }

  return calculateEan13CheckDigit(ean.slice(0, 12)) === ean[12];
}
