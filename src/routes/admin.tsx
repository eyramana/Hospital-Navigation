import { createFileRoute } from "@tanstack/react-router";
import { Activity, Ban, TriangleAlert } from "lucide-react";
import { toast } from "sonner";
import { AppShell, PageHeader } from "@/components/hospinav/AppShell";
import { floorLabel } from "@/lib/hospital/data";
import { FLOORS } from "@/lib/hospital/floors";
import { statusLabel } from "@/lib/hospital/graph";
import { useHospinav } from "@/lib/hospital/store";
import type { Status } from "@/lib/hospital/types";
import { Badge } from "@/components/ui/badge";
import { Slider } from "@/components/ui/slider";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";

export const Route = createFileRoute("/admin")({
  head: () => ({
    meta: [
      { title: "Admin Console — Closures & Live Resources | Hospinav" },
      {
        name: "description",
        content:
          "Hospital operations console: close corridors, lifts and rooms, update live bed and queue capacity, and trigger live re-routing.",
      },
      { property: "og:title", content: "Admin Console | Hospinav" },
      {
        property: "og:description",
        content: "Manage closures and live hospital resources with instant route recalculation.",
      },
    ],
  }),
  component: AdminPage,
});

const STATUSES: Status[] = ["open", "closed", "maintenance", "restricted"];

function AdminPage() {
  const { closures, setClosure, resources, updateResource } = useHospinav();

  const controllable = FLOORS.flatMap((f) =>
    f.spaces
      .filter((s) => ["lift", "stairs", "ramp", "department", "lab", "radiology", "ot", "icu"].includes(s.type))
      .map((s) => ({ floorId: f.id, space: s })),
  );

  return (
    <AppShell>
      <div className="mx-auto w-full max-w-6xl px-3 py-5 sm:px-5">
        <PageHeader
          title="Admin console"
          subtitle="Closures instantly recalculate every active route across the hospital."
        />

        <section className="mb-6">
          <h2 className="mb-2 flex items-center gap-2 text-sm font-semibold">
            <Activity className="size-4 text-primary" /> Live resources
          </h2>
          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {resources.map((r) => (
              <div key={r.id} className="rounded-2xl border bg-card p-4">
                <div className="flex items-center justify-between">
                  <p className="font-medium">{r.name}</p>
                  <Badge
                    className={
                      r.level === "HIGH"
                        ? "bg-destructive text-destructive-foreground"
                        : r.level === "MEDIUM"
                          ? "bg-warning text-warning-foreground"
                          : "bg-success text-success-foreground"
                    }
                  >
                    {r.level} load
                  </Badge>
                </div>
                <p className="mt-1 text-xs text-muted-foreground">
                  {r.metric}: {r.value}
                  {r.capacity ? ` / ${r.capacity}` : ""}
                </p>
                <Slider
                  className="mt-3"
                  value={[r.value]}
                  max={r.capacity ?? 30}
                  step={1}
                  onValueChange={([v]) => updateResource(r.id, v ?? 0)}
                />
              </div>
            ))}
          </div>
        </section>

        <section>
          <h2 className="mb-2 flex items-center gap-2 text-sm font-semibold">
            <Ban className="size-4 text-destructive" /> Access control & closures
          </h2>
          <div className="grid gap-2 lg:grid-cols-2">
            {controllable.map(({ floorId, space }) => {
              const id = `n-${floorId}-${space.id}`;
              const status = closures[id] ?? "open";
              return (
                <div key={id} className="flex items-center gap-3 rounded-xl border bg-card p-3">
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-sm font-medium">{space.name}</p>
                    <p className="text-xs text-muted-foreground">
                      {floorLabel(floorId)} · Block {space.block}
                    </p>
                  </div>
                  {status !== "open" && <TriangleAlert className="size-4 text-destructive" />}
                  <Select
                    value={status}
                    onValueChange={(v) => {
                      setClosure(id, v as Status);
                      toast.info(`${space.name}: ${statusLabel[v as Status]}`);
                    }}
                  >
                    <SelectTrigger className="w-40">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      {STATUSES.map((s) => (
                        <SelectItem key={s} value={s}>
                          {statusLabel[s]}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
              );
            })}
          </div>
        </section>
      </div>
    </AppShell>
  );
}
