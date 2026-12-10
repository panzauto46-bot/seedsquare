import { useEffect, type ReactNode } from "react";
import { X } from "lucide-react";

interface ModalShellProps {
  open: boolean;
  title: string;
  subtitle?: string;
  maxWidthClass?: string;
  onClose: () => void;
  children: ReactNode;
}

export function ModalShell({
  open,
  title,
  subtitle,
  maxWidthClass = "max-w-4xl",
  onClose,
  children,
}: ModalShellProps) {
  useEffect(() => {
    if (!open) {
      return;
    }
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        onClose();
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open, onClose]);

  if (!open) {
    return null;
  }

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={title}
      onClick={(e) => {
        if (e.target === e.currentTarget) {
          onClose();
        }
      }}
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#09090B]/45 p-4 backdrop-blur-[2px]"
    >
      <div className={`flex max-h-[88vh] w-full ${maxWidthClass} flex-col overflow-hidden rounded-3xl border border-[#E4E4E7] bg-[#FFFFFF] shadow-xl`}>
        <div className="flex items-start justify-between gap-4 border-b border-[#E4E4E7] px-6 py-4">
          <div>
            <h2 className="text-lg font-bold text-[#09090B] sm:text-xl">{title}</h2>
            {subtitle && <p className="mt-0.5 text-xs text-[#71717A]">{subtitle}</p>}
          </div>
          <button
            type="button"
            aria-label="Close modal"
            onClick={onClose}
            className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-[#E4E4E7] text-[#52525B] transition-colors duration-150 hover:bg-[#F4F4F5] hover:text-[#09090B]"
          >
            <X className="h-4 w-4" />
          </button>
        </div>
        <div className="overflow-y-auto p-6">{children}</div>
      </div>
    </div>
  );
}
