"use client";

import { useEffect, useId, useState } from "react";
import { PHONE_DISPLAY, PHONE_TEL } from "@/lib/constants";

type CopyPhoneButtonProps = {
  buttonClassName?: string;
  statusClassName?: string;
};

export function CopyPhoneButton({
  buttonClassName,
  statusClassName,
}: CopyPhoneButtonProps) {
  const [supported, setSupported] = useState(false);
  const [status, setStatus] = useState("");
  const statusId = useId();

  useEffect(() => {
    // Detected after mount only: `navigator` isn't available during server rendering,
    // so checking before mount would cause a hydration mismatch.
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setSupported(Boolean(navigator.clipboard?.writeText));
  }, []);

  if (!supported) return null;

  async function handleCopy() {
    try {
      await navigator.clipboard.writeText(PHONE_TEL);
      setStatus("Number copied. Paste it into Phone or Messages.");
    } catch {
      setStatus(`Couldn’t copy. Enter ${PHONE_DISPLAY} manually.`);
    }
  }

  return (
    <>
      <button
        type="button"
        onClick={handleCopy}
        aria-describedby={statusId}
        className={buttonClassName}
      >
        Copy number
      </button>
      {status && (
        <p id={statusId} role="status" className={statusClassName}>
          {status}
        </p>
      )}
    </>
  );
}
