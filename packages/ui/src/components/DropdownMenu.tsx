import {
  useEffect,
  useId,
  useRef,
  useState,
  type KeyboardEvent,
  type ReactNode,
} from "react";
import { cn } from "../lib/cn";

export interface DropdownMenuItem {
  readonly id: string;
  readonly label: string;
  readonly icon?: ReactNode;
  readonly shortcut?: string;
  readonly disabled?: boolean;
  readonly danger?: boolean;
  readonly onSelect: () => void;
}

export interface DropdownMenuProps {
  trigger: ReactNode;
  triggerLabel: string;
  items: readonly DropdownMenuItem[];
  align?: "left" | "right";
  className?: string;
}

export function DropdownMenu({
  trigger,
  triggerLabel,
  items,
  align = "right",
  className,
}: DropdownMenuProps) {
  const [open, setOpen] = useState(false);
  const [activeIndex, setActiveIndex] = useState<number>(-1);
  const containerRef = useRef<HTMLDivElement>(null);
  const triggerRef = useRef<HTMLButtonElement>(null);
  const itemRefs = useRef<Array<HTMLButtonElement | null>>([]);
  const menuId = useId();

  const enabledIndices = items
    .map((item, idx) => (item.disabled ? -1 : idx))
    .filter((idx) => idx >= 0);

  useEffect(() => {
    if (!open) {
      return;
    }

    const handlePointerDown = (event: MouseEvent) => {
      if (
        containerRef.current &&
        event.target instanceof Node &&
        !containerRef.current.contains(event.target)
      ) {
        setOpen(false);
      }
    };

    const handleKeyDown = (event: globalThis.KeyboardEvent) => {
      if (event.key === "Escape") {
        setOpen(false);
        triggerRef.current?.focus();
      }
    };

    document.addEventListener("mousedown", handlePointerDown);
    document.addEventListener("keydown", handleKeyDown);
    return () => {
      document.removeEventListener("mousedown", handlePointerDown);
      document.removeEventListener("keydown", handleKeyDown);
    };
  }, [open]);

  useEffect(() => {
    if (open && activeIndex >= 0) {
      itemRefs.current[activeIndex]?.focus();
    }
  }, [open, activeIndex]);

  const openAndFocus = (index: number | undefined) => {
    setOpen(true);
    setActiveIndex(index ?? -1);
  };

  const handleTriggerKeyDown = (event: KeyboardEvent<HTMLButtonElement>) => {
    if (event.key === "ArrowDown" || event.key === "Enter" || event.key === " ") {
      event.preventDefault();
      openAndFocus(enabledIndices[0]);
    } else if (event.key === "ArrowUp") {
      event.preventDefault();
      openAndFocus(enabledIndices[enabledIndices.length - 1]);
    }
  };

  const handleMenuKeyDown = (event: KeyboardEvent<HTMLDivElement>) => {
    if (enabledIndices.length === 0) {
      return;
    }
    const currentPos = enabledIndices.indexOf(activeIndex);

    if (event.key === "ArrowDown") {
      event.preventDefault();
      const next = enabledIndices[(currentPos + 1) % enabledIndices.length];
      if (next !== undefined) setActiveIndex(next);
    } else if (event.key === "ArrowUp") {
      event.preventDefault();
      const prev =
        enabledIndices[
          (currentPos - 1 + enabledIndices.length) % enabledIndices.length
        ];
      if (prev !== undefined) setActiveIndex(prev);
    } else if (event.key === "Home") {
      event.preventDefault();
      const first = enabledIndices[0];
      if (first !== undefined) setActiveIndex(first);
    } else if (event.key === "End") {
      event.preventDefault();
      const last = enabledIndices[enabledIndices.length - 1];
      if (last !== undefined) setActiveIndex(last);
    }
  };

  return (
    <div ref={containerRef} className={cn("relative inline-flex", className)}>
      <button
        ref={triggerRef}
        type="button"
        aria-haspopup="menu"
        aria-expanded={open}
        aria-controls={open ? menuId : undefined}
        aria-label={triggerLabel}
        onClick={() => {
          setOpen((prev) => {
            const next = !prev;
            if (next) {
              setActiveIndex(enabledIndices[0] ?? -1);
            }
            return next;
          });
        }}
        onKeyDown={handleTriggerKeyDown}
        className="inline-flex items-center justify-center rounded-md focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-rv-ring"
      >
        {trigger}
      </button>

      {open && (
        <div
          id={menuId}
          role="menu"
          aria-label={triggerLabel}
          onKeyDown={handleMenuKeyDown}
          className={cn(
            "absolute top-full z-40 mt-1.5 min-w-44 rounded-md border border-rv-border bg-rv-surface p-1 shadow-[var(--rv-shadow-md)]",
            align === "right" ? "right-0" : "left-0"
          )}
        >
          {items.map((item, idx) => (
            <button
              key={item.id}
              ref={(el) => {
                itemRefs.current[idx] = el;
              }}
              type="button"
              role="menuitem"
              disabled={item.disabled}
              tabIndex={activeIndex === idx ? 0 : -1}
              onClick={() => {
                if (item.disabled) return;
                setOpen(false);
                item.onSelect();
              }}
              className={cn(
                "flex w-full items-center justify-between gap-2 rounded px-2.5 py-1.5 text-left text-xs font-medium transition-colors",
                "focus-visible:outline-none focus-visible:bg-rv-surface-subtle",
                "hover:bg-rv-surface-subtle",
                "disabled:pointer-events-none disabled:opacity-45",
                item.danger ? "text-rv-danger" : "text-rv-fg"
              )}
            >
              <span className="flex items-center gap-2 truncate">
                {item.icon && (
                  <span className="inline-flex shrink-0 text-rv-fg-muted" aria-hidden="true">
                    {item.icon}
                  </span>
                )}
                <span className="truncate">{item.label}</span>
              </span>
              {item.shortcut && (
                <span className="font-mono text-[10px] text-rv-fg-muted">
                  {item.shortcut}
                </span>
              )}
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
