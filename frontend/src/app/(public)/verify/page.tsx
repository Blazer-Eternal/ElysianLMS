import type { Metadata } from "next";
import { VerifyForm } from "@/features/certificates/verify-form";

export const metadata: Metadata = {
  title: "Verify a certificate",
  description:
    "Confirm an Elysian certificate of completion by its code (format ELY-XXXX-XXXX-XXXX).",
};

/** Landing point for "verify another code" and shared verification links. */
export default function VerifyIndexPage() {
  return (
    <div className="mx-auto w-full max-w-3xl px-4 py-16 sm:px-6 lg:py-24">
      <p className="label">Verification</p>
      <h1 className="mt-2 font-display text-3xl font-semibold text-ink sm:text-4xl">
        Verify a certificate
      </h1>
      <p className="mt-3 max-w-xl text-[15px] text-ink-muted">
        Paste the code from a certificate of completion. Codes look like
        ELY-XXXX-XXXX-XXXX.
      </p>

      <div className="mt-8">
        <VerifyForm />
      </div>
    </div>
  );
}
