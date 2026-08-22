import { Link, useRouterState } from "@tanstack/react-router";
import {
  Building2,
  CalendarDays,
  LayoutDashboard,
  Map as MapIcon,
  MessageSquareText,
  QrCode,
  Siren,
  Stethoscope,
  UserRound,
  ShieldCheck,
} from "lucide-react";
import type { ReactNode } from "react";
import { HOSPITAL } from "@/lib/hospital/data";
import { useHospinav } from "@/lib/hospital/store";
import { hasPermission, type Permission } from "@/lib/hospital/permissions";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";

const NAV_ITEMS: { to: string; label: string; icon: any; permission: Permission }[] = [
  { to: "/", label: "Map", icon: MapIcon, permission: "view_map" },
  { to: "/directory", label: "Directory", icon: Building2, permission: "view_directory" },
  { to: "/doctors", label: "Doctors", icon: Stethoscope, permission: "view_doctors" },
  { to: "/appointments", label: "Visits", icon: CalendarDays, permission: "view_my_visits" },
  { to: "/scan", label: "Scan", icon: QrCode, permission: "access_scan" },
  { to: "/assistant", label: "Assistant", icon: MessageSquareText, permission: "access_assistant" },
  { to: "/admin", label: "Admin", icon: LayoutDashboard, permission: "access_admin" },
];

export function AppShell({ children }: { children: ReactNode }) {
  const { user } = useHospinav();
  const pathname = useRouterState({ select: (s) => s.location.pathname });

  const visibleNav = NAV_ITEMS.filter((item) => hasPermission(user?.role, item.permission));
  const mobileNav = visibleNav.filter((n) =>
    ["/", "/directory", "/doctors", "/scan", "/assistant"].includes(n.to),
  );

  return (
    <div className="flex min-h-screen flex-col bg-background">
      <header className="sticky top-0 z-40 border-b bg-card/90 backdrop-blur">
        <div className="mx-auto flex h-14 w-full max-w-7xl items-center gap-3 px-3 sm:px-5">
          <Link to="/" className="flex items-center gap-2">
            <span
              className="grid size-8 place-items-center rounded-lg text-primary-foreground"
              style={{ backgroundImage: "var(--gradient-primary)" }}
            >
              <MapIcon className="size-4" />
            </span>
            <span className="leading-tight">
              <span className="block text-sm font-semibold tracking-tight">Hospinav</span>
              <span className="hidden text-[10px] text-muted-foreground sm:block">
                {HOSPITAL.name}
              </span>
            </span>
          </Link>

          <nav className="ml-4 hidden items-center gap-1 lg:flex">
            {visibleNav.map((n) => (
              <Link
                key={n.to}
                to={n.to}
                className={cn(
                  "rounded-md px-3 py-1.5 text-sm text-muted-foreground transition-colors hover:bg-accent hover:text-accent-foreground flex items-center gap-1.5",
                  pathname === n.to && "bg-accent font-medium text-accent-foreground",
                )}
              >
                {n.label}
              </Link>
            ))}
          </nav>

          <div className="ml-auto flex items-center gap-2">
            <Button asChild size="sm" variant="destructive">
              <Link to="/emergency">
                <Siren className="size-4" />
                <span className="hidden sm:inline">Emergency</span>
              </Link>
            </Button>
            <Button asChild size="sm" variant="ghost">
              <Link to="/login">
                <UserRound className="size-4" />
                <span className="hidden max-w-24 truncate sm:inline">
                  {user ? user.name : "Sign in"}
                </span>
              </Link>
            </Button>
          </div>
        </div>
      </header>

      <main className="flex-1 pb-20 lg:pb-0">{children}</main>

      <nav className="fixed inset-x-0 bottom-0 z-40 border-t bg-card/95 backdrop-blur lg:hidden">
        <div className="mx-auto flex max-w-md items-stretch justify-between px-2 py-1.5">
          {mobileNav.map((n) => {
            const active = pathname === n.to;
            return (
              <Link
                key={n.to}
                to={n.to}
                className={cn(
                  "flex flex-1 flex-col items-center gap-0.5 rounded-lg py-1.5 text-[10px]",
                  active ? "text-primary" : "text-muted-foreground",
                )}
              >
                <n.icon className="size-5" />
                {n.label}
              </Link>
            );
          })}
        </div>
      </nav>
    </div>
  );
}

export function PageHeader({
  title,
  subtitle,
  action,
}: {
  title: string;
  subtitle?: string;
  action?: ReactNode;
}) {
  return (
    <div className="flex flex-wrap items-end justify-between gap-3 pb-4">
      <div>
        <h1 className="text-2xl font-semibold tracking-tight">{title}</h1>
        {subtitle && <p className="text-sm text-muted-foreground">{subtitle}</p>}
      </div>
      {action}
    </div>
  );
}
