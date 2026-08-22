import { Link } from "@tanstack/react-router";
import { ShieldAlert, ArrowLeft } from "lucide-react";
import { AppShell } from "./AppShell";
import { Button } from "@/components/ui/button";

export function AccessDeniedPage({
  title = "Access Restricted",
  message = "You do not have permission to access this page.",
}: {
  title?: string;
  message?: string;
}) {
  return (
    <AppShell>
      <div className="mx-auto flex min-h-[60vh] w-full max-w-md flex-col items-center justify-center px-4 py-12 text-center">
        <div className="mb-4 grid size-16 place-items-center rounded-2xl bg-rose-100 text-rose-600 shadow-sm">
          <ShieldAlert className="size-8" />
        </div>
        <h1 className="text-2xl font-bold tracking-tight text-slate-900">{title}</h1>
        <p className="mt-2 text-sm text-slate-600 leading-relaxed">{message}</p>

        <div className="mt-6 flex flex-wrap justify-center gap-3">
          <Button asChild variant="default" className="gap-2">
            <Link to="/">
              <ArrowLeft className="size-4" /> Return to Hospital Map
            </Link>
          </Button>
        </div>
      </div>
    </AppShell>
  );
}
