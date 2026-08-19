import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { HeartPulse, PhoneCall, Siren, Ambulance, DoorOpen, Cross } from "lucide-react";
import { AppShell, PageHeader } from "@/components/hospinav/AppShell";
import { floorLabel } from "@/lib/hospital/data";
import { FLOORS } from "@/lib/hospital/floors";
import { useHospinav } from "@/lib/hospital/store";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";

export const Route = createFileRoute("/emergency")({
  head: () => ({
    meta: [
      { title: "Emergency Mode — Nearest Exit, AED & Casualty | Hospinav" },
      {
        name: "description",
        content:
          "One-tap emergency routing to the nearest exit, AED point, first aid station, casualty department and ambulance bay.",
      },
      { property: "og:title", content: "Emergency Mode | Hospinav" },
      {
        property: "og:description",
        content: "Fastest indoor route to exits, AED points and casualty during an emergency.",
      },
    ],
  }),
  component: EmergencyPage,
});

const KINDS = [
  { type: "exit", label: "Nearest emergency exit", icon: DoorOpen },
  { type: "aed", label: "AED / defibrillator", icon: HeartPulse },
  { type: "firstaid", label: "First aid point", icon: Cross },
  { type: "emergency", label: "Casualty / Emergency dept", icon: Siren },
  { type: "entrance", label: "Ambulance entrance", icon: Ambulance },
] as const;

function EmergencyPage() {
  const { startNavigation, currentNodeId } = useHospinav();
  const navigate = useNavigate();
  const currentFloor = currentNodeId.split("-")[1] ?? "G";

  const pointsFor = (type: string) =>
    FLOORS.flatMap((f) =>
      f.spaces
        .filter((s) => s.type === type && (type !== "entrance" || s.id === "ambulance-entrance"))
        .map((s) => ({ floorId: f.id, space: s })),
    );

  return (
    <AppShell>
      <div className="mx-auto w-full max-w-4xl px-3 py-5 sm:px-5">
        <div className="mb-4 rounded-2xl border border-destructive/40 bg-destructive/10 p-4">
          <p className="flex items-center gap-2 font-semibold text-destructive">
            <Siren className="size-5" /> Emergency mode
          </p>
          <p className="mt-1 text-sm text-muted-foreground">
            Routes below always use the fastest safe path and ignore lift-only preferences.
            You are currently on {floorLabel(currentFloor)}.
          </p>
          <div className="mt-3 flex flex-wrap gap-2">
            <Button variant="destructive" size="sm" asChild>
              <a href="tel:108">
                <PhoneCall className="size-4" /> Call 108 ambulance
              </a>
            </Button>
            <Button
              size="sm"
              variant="secondary"
              onClick={() => {
                startNavigation("n-G-emergency-dept", "fastest");
                navigate({ to: "/" });
              }}
            >
              <Siren className="size-4" /> Route to casualty
            </Button>
          </div>
        </div>

        <PageHeader title="Safety points" subtitle="Tap any point for immediate turn-by-turn routing." />

        <div className="space-y-5">
          {KINDS.map((k) => {
            const points = pointsFor(k.type);
            if (!points.length) return null;
            return (
              <div key={k.type}>
                <h2 className="mb-2 flex items-center gap-2 text-sm font-semibold">
                  <k.icon className="size-4 text-destructive" /> {k.label}
                </h2>
                <div className="grid gap-2 sm:grid-cols-2">
                  {points.map(({ floorId, space }) => (
                    <button
                      key={`${floorId}-${space.id}`}
                      type="button"
                      onClick={() => {
                        startNavigation(`n-${floorId}-${space.id}`, "fastest");
                        navigate({ to: "/" });
                      }}
                      className="flex items-center justify-between rounded-xl border bg-card p-3 text-left hover:bg-accent"
                    >
                      <span>
                        <span className="block text-sm font-medium">{space.name}</span>
                        <span className="text-xs text-muted-foreground">
                          {floorLabel(floorId)} · Block {space.block}
                        </span>
                      </span>
                      <Badge variant="outline">Route</Badge>
                    </button>
                  ))}
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </AppShell>
  );
}
