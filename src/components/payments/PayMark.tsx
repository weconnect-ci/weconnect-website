import Image from "next/image";

type Props = { method: string; mark: string; logo?: string | null };

/**
 * Logo of a mobile money method in the payment method picker (registration, dues, « Réessayer »).
 * Decorative: the method name is written next to it, so the image has an empty alt. Without a
 * logo (unknown code), the initials on the brand colour stay as the fallback.
 */
export function PayMark({ method, mark, logo }: Props) {
  if (logo) {
    return <Image src={logo} alt="" width={36} height={36} className={`pay-mark is-logo is-${method}`} />;
  }
  return (
    <span className={`pay-mark is-${method}`} aria-hidden="true">
      {mark}
    </span>
  );
}
