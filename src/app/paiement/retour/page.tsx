import type { Metadata } from "next";
import { PaymentReturn } from "@/components/payments/PaymentReturn";
import { getPage, getSite } from "@/lib/api/queries";
import { pageMetadata } from "@/lib/metadata";
import { isPaymentMethod, isPaymentReference } from "@/lib/payments";
import { sectionContent } from "@/lib/sections";

type Props = { searchParams: Promise<{ ref?: string | string[]; moyen?: string | string[] }> };

/** Never indexed (§13 step 10): a payment page only makes sense for its payer. */
export async function generateMetadata(): Promise<Metadata> {
  const page = await getPage("payment_return");
  return { ...pageMetadata(page.seo, "/paiement/retour"), robots: { index: false, follow: false } };
}

/**
 * `/paiement/retour?ref=WCP-…&issue=success|error` : Jèko sends the payer back here. `issue` proves
 * nothing and is not read; the client component asks the API (`/payments/{ref}/status`).
 */
export default async function PaymentReturnPage({ searchParams }: Props) {
  const [site, page, params] = await Promise.all([getSite(), getPage("payment_return"), searchParams]);
  const reference = typeof params.ref === "string" ? params.ref.trim().toUpperCase() : null;
  const method = typeof params.moyen === "string" && isPaymentMethod(params.moyen) ? params.moyen : null;
  const valid = isPaymentReference(reference) ? reference : null;

  return (
    <section className="section section-fog pay-return-section">
      <div className="container">
        <PaymentReturn
          key={valid ?? "none"}
          apiUrl={process.env.WC_PUBLIC_API_URL ?? ""}
          reference={valid}
          method={method}
          content={sectionContent(page, "states")}
          errors={site.layout.errors}
        />
      </div>
    </section>
  );
}
