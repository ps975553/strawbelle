export const FREE_SHIPPING_THRESHOLD_USD = 100;
export const FREE_DELIVERY_MESSAGE = `Free delivery on eligible orders above ${FREE_SHIPPING_THRESHOLD_USD} USD. Confirm delivery availability before ordering.`;
export const SHIPPING_CHARGE_UNDER_THRESHOLD_USD = 15;

export const calculateShippingCharge = (subtotal: number): number => {
  const amount = Math.round((Number(subtotal) || 0) * 100) / 100;
  return amount > 0 && amount <= FREE_SHIPPING_THRESHOLD_USD
    ? SHIPPING_CHARGE_UNDER_THRESHOLD_USD
    : 0;
};
