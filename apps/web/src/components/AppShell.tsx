import {
  Badge,
  Button,
  Tooltip,
  UI_PACKAGE_VERSION,
  cn,
} from "@runvault/ui";
import {
  Activity,
  Database,
  FlaskConical,
  LayoutDashboard,
  Menu,
  Moon,
  PanelLeftClose,
  PanelLeftOpen,
  Settings,
  Sun,
  X,
} from "lucide-react";
import { useEffect, useState, type ReactNode } from "react";
import { NavLink, Outlet, useLocation } from "react-router-dom";
import { useTheme } from "../hooks/useTheme";

interface NavDestination {
  readonly to: string;
  readonly label: string;
  readonly icon: ReactNode;
  readonly end?: boolean;
}

const NAV_ITEMS: readonly NavDestination[] = [
  {
    to: "/",
    label: "Overview",
    icon: <LayoutDashboard className="h-4 w-4" />,
    end: true,
  },
  {
    to: "/experiments",
    label: "Experiments",
    icon: <FlaskConical className="h-4 w-4" />,
  },
  {
    to: "/runs",
    label: "Runs",
    icon: <Activity className="h-4 w-4" />,
  },
  {
    to: "/checkpoints",
    label: "Checkpoints",
    icon: <Database className="h-4 w-4" />,
  },
  {
    to: "/settings",
    label: "Settings",
    icon: <Settings className="h-4 w-4" />,
  },
];

type SidebarDesktopState = "expanded" | "collapsed";
type MobileDrawerState = "closed" | "open";

export function AppShell() {
  const [desktopSidebar, setDesktopSidebar] =
    useState<SidebarDesktopState>("expanded");
  const [mobileDrawer, setMobileDrawer] = useState<MobileDrawerState>("closed");
  const { resolvedTheme, toggleTheme } = useTheme();
  const location = useLocation();

  // Automatically close mobile drawer on route navigation
  useEffect(() => {
    setMobileDrawer("closed");
  }, [location.pathname]);

  // Allow Escape key to close mobile drawer
  useEffect(() => {
    if (mobileDrawer !== "open") return;
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setMobileDrawer("closed");
      }
    };
    document.addEventListener("keydown", handleKeyDown);
    return () => document.removeEventListener("keydown", handleKeyDown);
  }, [mobileDrawer]);

  const isCollapsed = desktopSidebar === "collapsed";

  const renderNavLinks = (collapsed: boolean) => (
    <nav aria-label="Primary navigation" className="flex flex-col gap-0.5 px-2">
      {NAV_ITEMS.map((item) => (
        <NavLink
          key={item.to}
          to={item.to}
          end={item.end ?? false}
          title={collapsed ? item.label : undefined}
          className={({ isActive }) =>
            cn(
              "group flex items-center gap-2.5 rounded-md px-2.5 py-2 text-sm font-medium transition-colors",
              "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-rv-ring",
              isActive
                ? "bg-rv-surface-subtle text-rv-fg"
                : "text-rv-fg-muted hover:bg-rv-surface-subtle/70 hover:text-rv-fg",
              collapsed && "justify-center px-2"
            )
          }
        >
          <span className="inline-flex shrink-0" aria-hidden="true">
            {item.icon}
          </span>
          {!collapsed && <span className="truncate">{item.label}</span>}
        </NavLink>
      ))}
    </nav>
  );

  return (
    <div className="flex min-h-screen w-full overflow-x-clip bg-rv-bg text-rv-fg">
      {/* Desktop Sidebar */}
      <aside
        aria-label="Sidebar"
        className={cn(
          "hidden lg:sticky lg:top-0 lg:flex lg:h-screen lg:flex-col lg:shrink-0 border-r border-rv-border bg-rv-surface transition-[width] duration-150",
          isCollapsed ? "lg:w-14" : "lg:w-56"
        )}
      >
        <div className="flex h-13 items-center justify-between border-b border-rv-border px-3">
          {!isCollapsed && (
            <div className="flex items-center gap-2 overflow-hidden">
              <div className="flex h-6 w-6 shrink-0 items-center justify-center rounded bg-rv-accent text-xs font-bold text-rv-accent-fg font-mono">
                RV
              </div>
              <span className="truncate text-sm font-semibold tracking-tight">
                RunVault
              </span>
            </div>
          )}
          <Tooltip
            content={isCollapsed ? "Expand sidebar" : "Collapse sidebar"}
            side="bottom"
            align="left"
          >
            <Button
              variant="ghost"
              size="icon"
              aria-label={isCollapsed ? "Expand sidebar" : "Collapse sidebar"}
              onClick={() =>
                setDesktopSidebar((s) =>
                  s === "expanded" ? "collapsed" : "expanded"
                )
              }
            >
              {isCollapsed ? (
                <PanelLeftOpen className="h-4 w-4" />
              ) : (
                <PanelLeftClose className="h-4 w-4" />
              )}
            </Button>
          </Tooltip>
        </div>

        <div className="flex-1 py-3">{renderNavLinks(isCollapsed)}</div>

        {!isCollapsed && (
          <div className="border-t border-rv-border px-3.5 py-2.5 text-[11px] text-rv-fg-muted">
            <div className="flex items-center justify-between">
              <span>@runvault/ui</span>
              <span className="font-mono">v{UI_PACKAGE_VERSION}</span>
            </div>
            <div className="mt-0.5 text-[10px] text-rv-fg-muted">
              Phase 5.1 · Local Demo Mode
            </div>
          </div>
        )}
      </aside>

      {/* Mobile Navigation Drawer */}
      {mobileDrawer === "open" && (
        <div
          className="fixed inset-0 z-50 flex lg:hidden"
          role="dialog"
          aria-modal="true"
          aria-label="Mobile navigation"
        >
          <div
            className="fixed inset-0 bg-black/50"
            onClick={() => setMobileDrawer("closed")}
            aria-hidden="true"
          />
          <div className="relative z-10 flex w-64 max-w-[80vw] flex-col border-r border-rv-border bg-rv-surface shadow-[var(--rv-shadow-md)]">
            <div className="flex h-13 items-center justify-between border-b border-rv-border px-3.5">
              <div className="flex items-center gap-2">
                <div className="flex h-6 w-6 items-center justify-center rounded bg-rv-accent text-xs font-bold text-rv-accent-fg font-mono">
                  RV
                </div>
                <span className="text-sm font-semibold tracking-tight">
                  RunVault
                </span>
              </div>
              <Button
                variant="ghost"
                size="icon"
                aria-label="Close navigation menu"
                onClick={() => setMobileDrawer("closed")}
              >
                <X className="h-4 w-4" />
              </Button>
            </div>
            <div className="flex-1 py-3">{renderNavLinks(false)}</div>
          </div>
        </div>
      )}

      {/* Main Column */}
      <div className="flex min-w-0 flex-1 flex-col">
        <header className="sticky top-0 z-30 flex h-13 items-center justify-between gap-2 border-b border-rv-border bg-rv-surface/95 px-3 sm:px-4 backdrop-blur-xs">
          <div className="flex min-w-0 items-center gap-2">
            <Button
              variant="ghost"
              size="icon"
              className="lg:hidden shrink-0"
              aria-label="Open navigation menu"
              aria-expanded={mobileDrawer === "open"}
              onClick={() => setMobileDrawer("open")}
            >
              <Menu className="h-4 w-4" />
            </Button>
            <span className="hidden sm:inline text-xs font-medium text-rv-fg-muted">
              Workspace
            </span>
            <span className="hidden sm:inline text-rv-border-strong" aria-hidden="true">
              /
            </span>
            <span className="truncate font-mono text-xs font-medium text-rv-fg">
              local-ml-sandbox
            </span>
            <Badge variant="warning" mono>
              DEMO
            </Badge>
          </div>

          <div className="flex items-center gap-2">
            <Badge variant="outline" mono className="hidden sm:inline-flex">
              SDK v0.1 · Offline-First
            </Badge>
            <Tooltip
              content={
                resolvedTheme === "dark"
                  ? "Switch to light theme"
                  : "Switch to dark theme"
              }
              side="bottom"
              align="right"
            >
              <Button
                variant="outline"
                size="icon"
                aria-label={
                  resolvedTheme === "dark"
                    ? "Switch to light theme"
                    : "Switch to dark theme"
                }
                onClick={toggleTheme}
              >
                {resolvedTheme === "dark" ? (
                  <Sun className="h-4 w-4" />
                ) : (
                  <Moon className="h-4 w-4" />
                )}
              </Button>
            </Tooltip>
          </div>
        </header>

        <main className="min-w-0 flex-1">
          <Outlet />
        </main>
      </div>
    </div>
  );
}
