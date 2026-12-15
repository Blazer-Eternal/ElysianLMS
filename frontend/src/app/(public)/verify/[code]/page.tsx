import type { Metadata } from "next";
import { VerifyPanel } from "@/features/certificates/verify-panel";

type Props = { params: Promise<{ code: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { code } = await params;
  return {
    title: "Verify certificate",
    description: `Verify Elysian certificate ${code}.`,
  };
}

/**
 * Public certificate verification page. The lookup itself is anonymous —
 * anyone holding a code can confirm it without an account.
 */
export default async function VerifyPage({ params }: Props) {
  const { code } = await params;
  const decoded = decodeURIComponent(code).trim().toUpperCase();

  return (
    <div className="mx-auto w-full max-w-3xl px-4 py-16 sm:px-6 lg:py-24">
      <p className="label">Verification</p>
      <h1 className="mt-2 font-display text-3xl font-semibold text-ink sm:text-4xl">
        Certificate check
      </h1>
      <p className="mt-3 max-w-xl text-[15px] text-ink-muted">
        Enter a certificate code to confirm it was issued on Elysian. Results
        show the holder&apos;s name, course and issue date — never an email
        address.
      </p>

      <div className="mt-8">
        <VerifyPanel code={decoded} />
      </div>
    </div>
  );
}
