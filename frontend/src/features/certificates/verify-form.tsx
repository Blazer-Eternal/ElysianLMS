"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";

/** Small form that routes a typed code to /verify/{code}. */
export function VerifyForm() {
  const router = useRouter();
  const [code, setCode] = useState("");

  const submit = (event: React.FormEvent) => {
    event.preventDefault();
    const trimmed = code.trim().toUpperCase();
    if (trimmed) router.push(`/verify/${encodeURIComponent(trimmed)}`);
  };

  return (
    <form onSubmit={submit} className="flex flex-col gap-3 sm:flex-row">
      <label htmlFor="certificate-code" className="sr-only">
        Certificate code
      </label>
      <input
        id="certificate-code"
        value={code}
        onChange={(event) => setCode(event.target.value)}
        placeholder="ELY-XXXX-XXXX-XXXX"
        autoComplete="off"
        spellCheck={false}
        className="h-11 flex-1 rounded-full border border-line bg-surface px-5 font-mono text-[13px] tracking-[0.06em] text-ink placeholder:text-ink-faint focus:border-pine focus:outline-none focus:ring-2 focus:ring-pine/25"
      />
      <Button type="submit" variant="primary" size="md" iconStart="search" disabled={!code.trim()}>
        Verify
      </Button>
    </form>
  );
}
