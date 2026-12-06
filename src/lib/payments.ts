/**
 * Mobile money methods offered by Jèko (ARCHITECTURE §9): brand names, logos and initials.
 * `logo`: square PNG (192 px) in public/images/paiement, named after the Jèko code, taken from
 * Jèko's site (Djamo: its app icon); `mark`: initials on the brand colour, the fallback for a
 * code without a logo.
 * `ussd`: the payer confirms on the phone (MTN, Moov); the others go through Jèko's page.
 */
export const PAYMENT_METHODS = [
  { value: "wave", name: "Wave", mark: "W", logo: "/images/paiement/wave.png", ussd: false },
  { value: "orange", name: "Orange Money", mark: "OM", logo: "/images/paiement/orange.png", ussd: false },
  { value: "mtn", name: "MTN MoMo", mark: "MTN", logo: "/images/paiement/mtn.png", ussd: true },
  { value: "moov", name: "Moov Money", mark: "M", logo: "/images/paiement/moov.png", ussd: true },
  { value: "djamo", name: "Djamo", mark: "D", logo: "/images/paiement/djamo.png", ussd: false },
] as const;

export type PaymentMethod = (typeof PAYMENT_METHODS)[number]["value"];

export const isPaymentMethod = (value: unknown): value is PaymentMethod =>
  PAYMENT_METHODS.some((m) => m.value === value);

export const paymentMethod = (value: PaymentMethod) => PAYMENT_METHODS.find((m) => m.value === value)!;

/** Our payment references: « WCP- » and 10 characters (ARCHITECTURE §9). */
export const isPaymentReference = (value: unknown): value is string =>
  typeof value === "string" && /^WCP-[A-Z0-9]{6,16}$/.test(value);

/**
 * « + frais de transaction » after a price (C97): only when `payer_fees.enabled` of `GET /site` is
 * on and the API charges a fee on that paid price (`transaction_fee` of the tariff, never computed
 * here). A free tariff, or a rate of 0, shows the price alone.
 */
export const showsFeeHint = (payerFees: { enabled: boolean }, tariff: { price: number; transaction_fee: number }) =>
  payerFees.enabled && tariff.price > 0 && tariff.transaction_fee > 0;

/** Amounts of an online payment (C97): the price of what is paid, the transaction fee, the total. */
export type PaymentAmounts = { base: number; fee: number; total: number };

/**
 * The amounts the API gives for a payment (`transaction_fee` and `total` of a tariff, a due, a
 * payment): shown as they are, never computed. An API from before C97 sends neither: no fee, the
 * price is the total.
 */
export const paymentAmounts = (base: number, fee: number | null | undefined, total: number | null | undefined): PaymentAmounts => ({
  base,
  fee: fee ?? 0,
  total: total ?? base,
});
