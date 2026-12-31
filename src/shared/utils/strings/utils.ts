/**
 * Uppercases the first character without changing the rest of the string.
 *
 * @returns An empty string for `null`, `undefined`, or empty input.
 */
export function capitalizeFirstLetter(input: string|undefined|null): string {
  if (!input || input === undefined || input === null) {
    return '';
  } else {
    return input.charAt(0).toUpperCase() + input.slice(1);
  }
}
  
/**
 * Uppercases the first character of each space-separated word and removes
 * trailing spaces. Other characters, including the remaining letter case, are
 * unchanged.
 *
 * @returns An empty string for `null`, `undefined`, or empty input.
 */
export function capitalizeFirstLetterOfEachWord(input: string|undefined|null): string {
  if(!input || input === undefined || input === null) {
    return '';
  } else {
    const arrWords:string[] = input.split(' ');
    let sentence:string = '';

    arrWords.forEach((word:string) => {
      sentence = sentence + word.charAt(0).toUpperCase() + word.slice(1) + ' ';
    });

    sentence = sentence.trimEnd()
    
    return sentence;
  }
}

/**
 * Formats an amount with US-style grouping and two decimal places.
 *
 * Negative amounts have a leading minus sign before the currency symbol.
 *
 * @param currencySymbol - Symbol to prefix to the amount; defaults to `$`.
 * @returns The formatted amount, or the symbol followed by `0.00` for `NaN`.
 */
export function formatNumberAsAccountingCurrency(amount: number, currencySymbol: string = '$'): string {
  if (Number.isNaN(amount)) {
    return `${currencySymbol}0.00`;
  }

  const absoluteValue = Math.abs(amount);
  const formattedNumber = absoluteValue.toLocaleString('en-US', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  });

  return amount < 0
    ? `-${currencySymbol}${formattedNumber}`
    : `${currencySymbol}${formattedNumber}`;
}

/**
 * Formats a ten-digit cellphone number into the requested hyphenated groups.
 *
 * @param cellphone - Number containing exactly ten digits, without separators.
 * @param format - Either `3-3-4` or `2-4-4`.
 * @throws If the cellphone number does not contain exactly ten digits.
 */
export function getCellphoneFormat(cellphone: string, format: "3-3-4"|"2-4-4"): string {
  if (!/^\d{10}$/.test(cellphone)) {
    throw new Error("Cellphone number must contain exactly 10 digits");
  }

  const firstGroupLength = format === "3-3-4" ? 3 : 2;
  return `${cellphone.slice(0, firstGroupLength)}-${cellphone.slice(firstGroupLength, 6)}-${cellphone.slice(6)}`;
}
