import { useState } from "react";
import { Copy } from "lucide-react";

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
  async function copy() {
    try {
      await navigator.clipboard.writeText(text);
      setStatus("done");
    } catch {
      setStatus("manual");
    }
  }
  return (
    <div className="copy">
      <button onClick={copy}>
        <Copy />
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
