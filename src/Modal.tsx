import { useEffect, useRef, type ReactNode } from "react";
import { X } from "lucide-react";
let lastOpener: HTMLElement | null = null;
export function Modal({
  title,
  close,
  closeLabel = "Close",
  children,
}: {
  title: string;
  close: () => void;
  closeLabel?: string;
  children: ReactNode;
}) {
  const ref = useRef<HTMLDialogElement>(null);
  useEffect(() => {
    const active = document.activeElement as HTMLElement | null;
    if (active && active !== document.body) lastOpener = active;
    const opener = lastOpener;
    ref.current?.showModal();
    return () => {
      if (opener?.isConnected) {
        requestAnimationFrame(() => {
          if (
            document.activeElement === document.body ||
            document.activeElement === null
          ) {
            opener.focus();
          }
        });
      }
    };
  }, []);
  return (
    <dialog
      ref={ref}
      aria-label={title}
      onCancel={close}
      onClick={(e) => {
        if (e.target === ref.current) close();
      }}
    >
      <section>
        <div className="row">
          <h2>{title}</h2>
          <button aria-label={closeLabel} onClick={close}>
            <X />
          </button>
        </div>
        {children}
      </section>
    </dialog>
  );
}
