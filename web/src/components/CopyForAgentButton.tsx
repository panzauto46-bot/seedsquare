import { useEffect, useRef, useState } from "react";
import { Check, ChevronDown, Code2, ExternalLink, FolderPlus, Terminal } from "lucide-react";
import { buildAgentPrompt, type AgentPromptMode } from "../domain/agentPrompts";
import type { RoundSnapshot } from "../domain/presets";

interface CopyForAgentButtonProps {
  round: RoundSnapshot;
  compact?: boolean;
  align?: "left" | "right";
  direction?: "up" | "down";
}

async function copyText(text: string): Promise<void> {
  if (typeof navigator !== "undefined" && navigator.clipboard?.writeText) {
    try {
      await navigator.clipboard.writeText(text);
      return;
    } catch {
      // Fallback below for restricted clipboard contexts
    }
  }
  const el = document.createElement("textarea");
  el.value = text;
  el.setAttribute("readonly", "");
  el.style.position = "fixed";
  el.style.left = "-9999px";
  document.body.appendChild(el);
  el.select();
  document.execCommand("copy");
  document.body.removeChild(el);
}

export function CopyForAgentButton({
  round,
  compact = false,
  align = "left",
  direction = "down",
}: CopyForAgentButtonProps) {
  const [open, setOpen] = useState(false);
  const [copiedMode, setCopiedMode] = useState<AgentPromptMode | null>(null);
  const rootRef = useRef<HTMLDivElement>(null);
  const timerRef = useRef<number | null>(null);

  useEffect(() => {
    if (!open) {
      return;
    }
    const handlePointerDown = (e: PointerEvent) => {
      if (rootRef.current && !rootRef.current.contains(e.target as Node)) {
        setOpen(false);
      }
    };
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setOpen(false);
      }
    };
    window.addEventListener("pointerdown", handlePointerDown);
    window.addEventListener("keydown", handleKeyDown);
    return () => {
      window.removeEventListener("pointerdown", handlePointerDown);
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [open]);

  useEffect(() => {
    return () => {
      if (timerRef.current !== null) {
        window.clearTimeout(timerRef.current);
      }
    };
  }, []);

  const handleCopy = async (mode: AgentPromptMode) => {
    const prompt = buildAgentPrompt(mode, round);
    await copyText(prompt);
    setCopiedMode(mode);
    setOpen(false);
    if (timerRef.current !== null) {
      window.clearTimeout(timerRef.current);
    }
    timerRef.current = window.setTimeout(() => setCopiedMode(null), 1800);
  };

  const isCopied = copiedMode !== null;
  const heightCls = compact ? "min-h-[30px]" : "min-h-[42px]";
  const posCls = [
    direction === "up" ? "bottom-full mb-2" : "top-full mt-2",
    align === "right" ? "right-0" : "left-0",
    direction === "up" && align === "right" ? "origin-bottom-right" : "",
    direction === "up" && align === "left" ? "origin-bottom-left" : "",
    direction === "down" && align === "right" ? "origin-top-right" : "",
    direction === "down" && align === "left" ? "origin-top-left" : "",
  ]
    .filter(Boolean)
    .join(" ");

  return (
    <div ref={rootRef} className="relative inline-flex shrink-0">
      <div
        className={`inline-flex items-stretch overflow-hidden rounded-full border transition-colors duration-150 ${
          isCopied
            ? "border-[#09090B] bg-[#09090B] text-white"
            : "border-[#D4D4D8] bg-[#FFFFFF] text-[#09090B]"
        }`}
      >
        <button
          type="button"
          onClick={() => void handleCopy("round")}
          className={`inline-flex items-center gap-1.5 whitespace-nowrap px-3.5 font-semibold transition-[transform,background-color] duration-150 active:scale-[0.97] ${heightCls} ${
            compact ? "text-xs" : "text-xs sm:text-[13px]"
          } ${isCopied ? "hover:bg-[#27272A]" : "hover:bg-[#F4F4F5]"}`}
        >
          {isCopied ? (
            <Check className="h-3.5 w-3.5 shrink-0" strokeWidth={2.25} />
          ) : (
            <Terminal className="h-3.5 w-3.5 shrink-0" strokeWidth={1.9} />
          )}
          <span>{isCopied ? "Copied for agent" : "Copy for your agent"}</span>
        </button>

        <button
          type="button"
          aria-label="More agent actions"
          aria-haspopup="menu"
          aria-expanded={open}
          onClick={() => setOpen((v) => !v)}
          className={`inline-flex items-center justify-center border-l px-2.5 transition-[transform,background-color] duration-150 active:scale-[0.95] ${heightCls} ${
            isCopied
              ? "border-[#27272A] hover:bg-[#27272A]"
              : "border-[#E4E4E7] hover:bg-[#F4F4F5]"
          }`}
        >
          <ChevronDown
            className={`h-3.5 w-3.5 transition-transform duration-150 ${open ? "rotate-180" : ""}`}
          />
        </button>
      </div>

      {open && (
        <div
          role="menu"
          className={`agent-popover absolute z-30 w-64 rounded-2xl border border-[#E4E4E7] bg-[#FFFFFF] p-1.5 shadow-[0_12px_32px_rgba(9,9,11,0.12)] ${posCls}`}
        >
          <button
            type="button"
            role="menuitem"
            onClick={() => void handleCopy("round")}
            className="agent-menu-item flex w-full items-center gap-2.5 rounded-xl px-3 py-2 text-left text-xs font-medium text-[#27272A] transition-colors duration-150"
          >
            <Terminal className="h-3.5 w-3.5 shrink-0 text-[#09090B]" />
            <span>Inspect &amp; support Round #{round.id}</span>
          </button>

          <button
            type="button"
            role="menuitem"
            onClick={() => void handleCopy("submit")}
            className="agent-menu-item flex w-full items-center gap-2.5 rounded-xl px-3 py-2 text-left text-xs font-medium text-[#27272A] transition-colors duration-150"
          >
            <FolderPlus className="h-3.5 w-3.5 shrink-0 text-[#09090B]" />
            <span>Register a project via agent</span>
          </button>

          <button
            type="button"
            role="menuitem"
            onClick={() => void handleCopy("sdk")}
            className="agent-menu-item flex w-full items-center gap-2.5 rounded-xl px-3 py-2 text-left text-xs font-medium text-[#27272A] transition-colors duration-150"
          >
            <Code2 className="h-3.5 w-3.5 shrink-0 text-[#09090B]" />
            <span>Import qfmath &amp; svgchart in Gno</span>
          </button>

          <div className="my-1 border-t border-[#F4F4F5]" />

          <a
            role="menuitem"
            href="./llms.txt"
            target="_blank"
            rel="noreferrer"
            onClick={() => setOpen(false)}
            className="agent-menu-item flex w-full items-center justify-between rounded-xl px-3 py-2 text-xs font-semibold text-[#09090B] transition-colors duration-150"
          >
            <span>Open /llms.txt spec</span>
            <ExternalLink className="h-3 w-3 shrink-0 text-[#71717A]" />
          </a>
        </div>
      )}
    </div>
  );
}
