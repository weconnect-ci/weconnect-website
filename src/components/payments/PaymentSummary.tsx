import type { ReactNode } from "react";
import { Editable } from "@/components/edit/Editable";
import { formatFcfa } from "@/lib/format";
import type { PaymentAmounts } from "@/lib/payments";
import type { LayoutPayments } from "@/lib/types";

/**
 * Recap of the payment step (C97, spec « frais de transaction », Site 2), above the pay button of
 * the registration and of the dues: the price of what is paid (`item`: the tariff, the campaign),
 * « Frais de transaction » (`layout.payments.fee_label`), then « Total »
 * (`layout.payments.total_label`), with the amounts of the API. Without a fee (payer fees off,
 * rate 0), the amount alone under its caption, as before C97.
 */
export function PaymentSummary({
  caption,
  item,
  amounts,
  payments,
  note,
}: {
  /** « À payer », « Montant à régler »: an `Editable` of the form. */
  caption: ReactNode;
  /** What the price pays for: the tariff name, the campaign title (data, not a text zone). */
  item: string;
  amounts: PaymentAmounts;
  payments: Pick<LayoutPayments, "fee_label" | "total_label">;
  /** A note under the amounts (the dues `amount_note`). */
  note?: ReactNode;
}) {
  if (amounts.fee <= 0) {
    return (
      <div className="pay-summary">
        <p className="pay-summary-caption">{caption}</p>
        <p className="pay-summary-amount">{formatFcfa(amounts.total)}</p>
        {note}
      </div>
    );
  }

  return (
    <div className="pay-summary has-fee">
      <p className="pay-summary-caption">{caption}</p>
      <dl className="pay-summary-lines">
        <div className="pay-summary-line">
          <dt>{item}</dt>
          <dd>{formatFcfa(amounts.base)}</dd>
        </div>
        <div className="pay-summary-line">
          <Editable as="dt" k="layout.payments.fee_label" value={payments.fee_label} />
          <dd>{formatFcfa(amounts.fee)}</dd>
        </div>
        <div className="pay-summary-line is-total">
          <Editable as="dt" k="layout.payments.total_label" value={payments.total_label} />
          <dd>{formatFcfa(amounts.total)}</dd>
        </div>
      </dl>
      {note}
    </div>
  );
}

/**
 * The total in the pay button (« Réserver et payer · 3 046 F CFA »), the separator kept from
 * speech. On a phone the amount takes its own line, under the label.
 */
export function ButtonAmount({ total }: { total: number }) {
  return (
    <>
      <span className="btn-sep" aria-hidden="true">{"\u00a0·"}</span> <span className="btn-amount">{formatFcfa(total)}</span>
    </>
  );
}
