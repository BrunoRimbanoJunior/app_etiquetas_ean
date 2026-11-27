import { useEffect, useRef, useState } from "react";

type ToolsMenuProps = {
  isUpdating: boolean;
  onRefresh: () => void;
};

export function ToolsMenu({ isUpdating, onRefresh }: ToolsMenuProps) {
  const [isOpen, setIsOpen] = useState(false);
  const container = useRef<HTMLDivElement>(null);
  const trigger = useRef<HTMLButtonElement>(null);
  const action = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (!isOpen) return;
    action.current?.focus();
    function closeOnOutsideClick(event: PointerEvent) {
      if (!container.current?.contains(event.target as Node)) setIsOpen(false);
    }
    document.addEventListener("pointerdown", closeOnOutsideClick);
    return () => document.removeEventListener("pointerdown", closeOnOutsideClick);
  }, [isOpen]);

  return (
    <div
      className="tools-menu"
      ref={container}
      onKeyDown={(event) => {
        if (event.key === "Escape") {
          setIsOpen(false);
          trigger.current?.focus();
        }
      }}
      onBlur={(event) => {
        if (!event.currentTarget.contains(event.relatedTarget as Node | null)) setIsOpen(false);
      }}
    >
      <button
        type="button"
        className="secondary-button tools-trigger"
        title="Ferramentas"
        aria-label="Ferramentas"
        aria-expanded={isOpen}
        aria-controls="tools-options"
        ref={trigger}
        onClick={() => setIsOpen((open) => !open)}
      >
        <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
          <path d="M14.7 6.3a5 5 0 0 0-6.4 6.4L3 18a2.1 2.1 0 0 0 3 3l5.3-5.3a5 5 0 0 0 6.4-6.4l-3.2 3.2-3-3 3.2-3.2Z" />
        </svg>
        Ferramentas
      </button>
      {isOpen && (
        <div className="tools-options" id="tools-options">
          <button type="button" ref={action} disabled={isUpdating} onClick={() => {
            setIsOpen(false);
            trigger.current?.focus();
            onRefresh();
          }}>
            {isUpdating ? "Atualizando dados…" : "Atualizar Dados"}
          </button>
        </div>
      )}
    </div>
  );
}
