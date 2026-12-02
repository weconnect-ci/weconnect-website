/**
 * Mobile money methods offered by Jèko (ARCHITECTURE §9): brand names and colours, fixed like the
 * « WE.CONNECT » wordmark (no brand logo embedded, initials on the brand colour, text AA).
 * `ussd`: the payer confirms on the phone (MTN, Moov); the others go through Jèko's page.
 */
export const PAYMENT_METHODS = [
  { value: "wave", name: "Wave", mark: "W", ussd: false },
  { value: "orange", name: "Orange Money", mark: "OM", ussd: false },
  { value: "mtn", name: "MTN MoMo", mark: "MTN", ussd: true },
  { value: "moov", name: "Moov Money", mark: "M", ussd: true },
  { value: "djamo", name: "Djamo", mark: "D", ussd: false },
] as const;

export type PaymentMethod = (typeof PAYMENT_METHODS)[number]["value"];

export const isPaymentMethod = (value: unknown): value is PaymentMethod =>
  PAYMENT_METHODS.some((m) => m.value === value);

export const paymentMethod = (value: PaymentMethod) => PAYMENT_METHODS.find((m) => m.value === value)!;

/** Our payment references: « WCP- » and 10 characters (ARCHITECTURE §9). */
export const isPaymentReference = (value: unknown): value is string =>
  typeof value === "string" && /^WCP-[A-Z0-9]{6,16}$/.test(value);
