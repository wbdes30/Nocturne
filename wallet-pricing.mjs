export const MIN_CUSTOM_COINS = 1;
export const MAX_CUSTOM_COINS = 1_000;
export const CUSTOM_PRICE_PER_COIN = 1000;

export function isValidCoinAmount(coins) {
  return Number.isInteger(coins) && coins >= MIN_CUSTOM_COINS && coins <= MAX_CUSTOM_COINS;
}

export function formatCustomPrice(coins) {
  if (!isValidCoinAmount(coins)) {
    throw new RangeError("Số xu phải là số nguyên từ 1 đến 10.000.");
  }

  return `${new Intl.NumberFormat("vi-VN").format(coins * CUSTOM_PRICE_PER_COIN)}đ`;
}
