// Parse a field value without turning a mistyped sign, fraction or letter into money.
export function parseRubles(raw: string, maxDigits = 9): number | null {
 const trimmed = raw.replace(/^[ \u00a0\u202f]+|[ \u00a0\u202f]+$/g, '')
 if (!trimmed) return 0
 if (!/^[0-9]+(?:[ \u00a0\u202f]+[0-9]+)*$/.test(trimmed)) return null
 const digits = trimmed.replace(/[ \u00a0\u202f]/g, '')
 return digits.length <= maxDigits ? Number(digits) : null
}

export const amountError = (maxDigits = 9) =>
 'Введите целое число рублей без знака, не более ' + maxDigits + ' цифр.'
