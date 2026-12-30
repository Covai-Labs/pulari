import { useEffect, useRef, useState } from "react";
import { Check, Copy } from "lucide-react";

export function CopyButton({
  text,
  label,
  ta,
}: {
  text: string;
  label: string;
  ta: boolean;
}) {
  const [status, setStatus] = useState<"done" | "manual" | null>(null);
  const timerRef = useRef<number | null>(null);
  useEffect(() => {
    return () => {
      if (timerRef.current !== null) clearTimeout(timerRef.current);
    };
  }, []);
  async function copy() {
    if (timerRef.current !== null) clearTimeout(timerRef.current);
    try {
      await navigator.clipboard.writeText(text);
      setStatus("done");
      timerRef.current = window.setTimeout(() => setStatus(null), 2000);
    } catch {
      setStatus("manual");
    }
  }
  return (
    <div className="copy">
      <button onClick={copy}>
        {status === "done" ? <Check /> : <Copy />}
        {label}
      </button>
      <span role="status">
        {status === "done" && (ta ? "நகலெடுக்கப்பட்டது" : "Copied")}
      </span>
      {status === "manual" && (
        <textarea
          aria-label={ta ? "தேர்ந்தெடுத்து நகலெடுக்கவும்" : "Select and copy"}
          readOnly
          autoFocus
          onFocus={(e) => e.currentTarget.select()}
          value={text}
        />
      )}
    </div>
  );
}
