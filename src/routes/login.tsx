import { useState } from "react";
import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { LogOut, UserRound } from "lucide-react";
import { toast } from "sonner";
import { AppShell, PageHeader } from "@/components/hospinav/AppShell";
import { DEMO_USERS } from "@/lib/hospital/data";
import { useHospinav } from "@/lib/hospital/store";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";

export const Route = createFileRoute("/login")({
  head: () => ({
    meta: [
      { title: "Sign in — Patient, Staff & Admin Access | Hospinav" },
      {
        name: "description",
        content:
          "Role-based Hospinav sign-in for patients, visitors, doctors, nurses and hospital administrators.",
      },
      { property: "og:title", content: "Sign in | Hospinav" },
      {
        property: "og:description",
        content: "Role-based access for patients, staff and hospital administrators.",
      },
    ],
  }),
  component: LoginPage,
});

function LoginPage() {
  const { user, login, logout } = useHospinav();
  const [email, setEmail] = useState("patient@demo.com");
  const navigate = useNavigate();

  return (
    <AppShell>
      <div className="mx-auto w-full max-w-lg px-3 py-8 sm:px-5">
        <PageHeader title="Sign in" subtitle="Role-based access for patients, staff and admins." />

        {user ? (
          <div className="rounded-2xl border bg-card p-5 text-center">
            <UserRound className="mx-auto size-8 text-primary" />
            <p className="mt-2 font-semibold">{user.name}</p>
            <Badge variant="secondary" className="mt-1 capitalize">
              {user.role}
            </Badge>
            <Button variant="outline" className="mt-4 w-full" onClick={logout}>
              <LogOut className="size-4" /> Sign out
            </Button>
          </div>
        ) : (
          <form
            className="space-y-4 rounded-2xl border bg-card p-5"
            onSubmit={(e) => {
              e.preventDefault();
              if (login(email)) {
                toast.success("Signed in");
                navigate({ to: "/" });
              } else {
                toast.error("Unknown demo account", { description: "Pick one of the demo roles below." });
              }
            }}
          >
            <div className="space-y-2">
              <Label htmlFor="email">Email</Label>
              <Input
                id="email"
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="you@demo.com"
              />
            </div>
            <Button type="submit" className="w-full">
              Continue
            </Button>
            <div className="space-y-1.5 pt-2">
              <p className="text-xs font-medium uppercase text-muted-foreground">Demo accounts</p>
              {DEMO_USERS.map((u) => (
                <button
                  key={u.email}
                  type="button"
                  onClick={() => setEmail(u.email)}
                  className="flex w-full items-center justify-between rounded-lg border px-3 py-2 text-left text-xs hover:bg-accent"
                >
                  <span>{u.name}</span>
                  <span className="text-muted-foreground">{u.email}</span>
                </button>
              ))}
            </div>
          </form>
        )}
      </div>
    </AppShell>
  );
}
