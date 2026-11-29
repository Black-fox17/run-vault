import {
  createContext,
  useContext,
  useId,
  useRef,
  useState,
  type KeyboardEvent,
  type ReactNode,
} from "react";
import { cn } from "../lib/cn";

interface TabsContextValue {
  activeValue: string;
  setActiveValue: (value: string) => void;
  baseId: string;
  registerTrigger: (value: string, el: HTMLButtonElement | null) => void;
  getTriggerOrder: () => readonly string[];
  focusTrigger: (value: string) => void;
}

const TabsContext = createContext<TabsContextValue | null>(null);

function useTabsContext(): TabsContextValue {
  const ctx = useContext(TabsContext);
  if (!ctx) {
    throw new Error("Tabs compound components must be used within <Tabs>");
  }
  return ctx;
}

export interface TabsProps {
  value?: string;
  defaultValue?: string;
  onValueChange?: (value: string) => void;
  children: ReactNode;
  className?: string;
}

export function Tabs({
  value,
  defaultValue = "",
  onValueChange,
  children,
  className,
}: TabsProps) {
  const [internalValue, setInternalValue] = useState(defaultValue);
  const activeValue = value ?? internalValue;
  const baseId = useId();
  const triggersRef = useRef<Map<string, HTMLButtonElement>>(new Map());

  const setActiveValue = (next: string) => {
    if (value === undefined) {
      setInternalValue(next);
    }
    onValueChange?.(next);
  };

  const registerTrigger = (tabValue: string, el: HTMLButtonElement | null) => {
    if (el) {
      triggersRef.current.set(tabValue, el);
    } else {
      triggersRef.current.delete(tabValue);
    }
  };

  const getTriggerOrder = (): readonly string[] =>
    Array.from(triggersRef.current.keys());

  const focusTrigger = (tabValue: string) => {
    triggersRef.current.get(tabValue)?.focus();
  };

  return (
    <TabsContext.Provider
      value={{
        activeValue,
        setActiveValue,
        baseId,
        registerTrigger,
        getTriggerOrder,
        focusTrigger,
      }}
    >
      <div className={cn("w-full", className)}>{children}</div>
    </TabsContext.Provider>
  );
}

export interface TabsListProps {
  label?: string;
  children: ReactNode;
  className?: string;
}

export function TabsList({ label, children, className }: TabsListProps) {
  return (
    <div
      role="tablist"
      aria-label={label}
      className={cn(
        "inline-flex items-center gap-1 rounded-md border border-rv-border bg-rv-surface-subtle p-0.5",
        className
      )}
    >
      {children}
    </div>
  );
}

export interface TabsTriggerProps {
  value: string;
  disabled?: boolean;
  children: ReactNode;
  className?: string;
}

export function TabsTrigger({
  value,
  disabled = false,
  children,
  className,
}: TabsTriggerProps) {
  const {
    activeValue,
    setActiveValue,
    baseId,
    registerTrigger,
    getTriggerOrder,
    focusTrigger,
  } = useTabsContext();
  const isActive = activeValue === value;

  const handleKeyDown = (event: KeyboardEvent<HTMLButtonElement>) => {
    const order = getTriggerOrder();
    const idx = order.indexOf(value);
    if (idx < 0 || order.length === 0) return;

    let nextValue: string | undefined;
    if (event.key === "ArrowRight") {
      nextValue = order[(idx + 1) % order.length];
    } else if (event.key === "ArrowLeft") {
      nextValue = order[(idx - 1 + order.length) % order.length];
    } else if (event.key === "Home") {
      nextValue = order[0];
    } else if (event.key === "End") {
      nextValue = order[order.length - 1];
    }

    if (nextValue !== undefined) {
      event.preventDefault();
      setActiveValue(nextValue);
      focusTrigger(nextValue);
    }
  };

  return (
    <button
      ref={(el) => registerTrigger(value, el)}
      type="button"
      role="tab"
      id={`${baseId}-tab-${value}`}
      aria-selected={isActive}
      aria-controls={`${baseId}-panel-${value}`}
      tabIndex={isActive ? 0 : -1}
      disabled={disabled}
      onClick={() => setActiveValue(value)}
      onKeyDown={handleKeyDown}
      className={cn(
        "inline-flex items-center justify-center rounded px-2.5 py-1 text-xs font-medium transition-colors",
        "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-rv-ring",
        "disabled:pointer-events-none disabled:opacity-45",
        isActive
          ? "bg-rv-surface text-rv-fg shadow-[var(--rv-shadow-sm)]"
          : "text-rv-fg-muted hover:text-rv-fg",
        className
      )}
    >
      {children}
    </button>
  );
}

export interface TabsContentProps {
  value: string;
  children: ReactNode;
  className?: string;
}

export function TabsContent({ value, children, className }: TabsContentProps) {
  const { activeValue, baseId } = useTabsContext();
  if (activeValue !== value) {
    return null;
  }

  return (
    <div
      role="tabpanel"
      id={`${baseId}-panel-${value}`}
      aria-labelledby={`${baseId}-tab-${value}`}
      tabIndex={0}
      className={cn(
        "mt-3 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-rv-ring rounded-md",
        className
      )}
    >
      {children}
    </div>
  );
}
