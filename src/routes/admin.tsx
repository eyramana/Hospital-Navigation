import { createFileRoute } from "@tanstack/react-router";
import { Activity, Ban, TriangleAlert, ArrowUpDown, Users, RefreshCw } from "lucide-react";
import { toast } from "sonner";
import { AppShell, PageHeader } from "@/components/hospinav/AppShell";
import { AccessDeniedPage } from "@/components/hospinav/AccessDeniedPage";
import { floorLabel } from "@/lib/hospital/data";
import { FLOORS } from "@/lib/hospital/floors";
import { CORRIDOR_SEGMENTS, statusLabel } from "@/lib/hospital/graph";
import { useHospinav } from "@/lib/hospital/store";
import { hasPermission } from "@/lib/hospital/permissions";
import type { Status } from "@/lib/hospital/types";
import { Badge } from "@/components/ui/badge";
import { Slider } from "@/components/ui/slider";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { QrGeneratorAdmin } from "@/components/hospinav/QrGeneratorAdmin";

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
  const { user, closures, setClosure, resources, updateResource, navigating } = useHospinav();

  if (!hasPermission(user?.role, "access_admin")) {
    return (
      <AccessDeniedPage
        title="Admin Access Restricted"
        message="Only Hospital Administrators have permission to access the Operations Console."
      />
    );
  }


  const controllable = FLOORS.flatMap((f) =>
    f.spaces
      .filter((s) => ["lift", "stairs", "ramp", "department", "lab", "radiology", "ot", "icu"].includes(s.type))
      .map((s) => ({ floorId: f.id, space: s })),
  );

  const handleStatusChange = (id: string, name: string, v: Status) => {
    setClosure(id, v);
    toast.info(`${name}: ${statusLabel[v]}`, {
      description: navigating ? "Active navigation route recalculating..." : "Live route map updated.",
    });
  };

  return (
    <AppShell>
      <div className="mx-auto w-full max-w-6xl px-3 py-5 sm:px-5">
        <PageHeader
          title="Admin Operations Console"
          subtitle="Real-time access control, corridor blockages, live resource levels, and instant route recalculation."
        />

        {/* QR Code Checkpoint Generator & Management */}
        <section className="mb-8">
          <QrGeneratorAdmin />
        </section>

        {/* Live Resource & Crowd Control */}
        <section className="mb-8">
          <h2 className="mb-3 flex items-center gap-2 text-base font-bold text-slate-800">
            <Activity className="size-4 text-blue-600" /> Live Resource & Crowd Congestion Control
          </h2>
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {resources.map((r) => (
              <div key={r.id} className="rounded-2xl border border-slate-200 bg-card p-4 shadow-sm">
                <div className="flex items-center justify-between">
                  <p className="font-semibold text-slate-800 text-sm">{r.name}</p>
                  <Badge
                    className={
                      r.level === "HIGH"
                        ? "bg-rose-600 text-white"
                        : r.level === "MEDIUM"
                          ? "bg-amber-500 text-white"
                          : "bg-emerald-600 text-white"
                    }
                  >
                    {r.level} Load
                  </Badge>
                </div>
                <p className="mt-1 text-xs text-slate-500">
                  {r.metric}: <span className="font-semibold text-slate-800">{r.value}</span>
                  {r.capacity ? ` / ${r.capacity}` : ""}
                </p>
                <Slider
                  className="mt-4"
                  value={[r.value]}
                  max={r.capacity ?? 30}
                  step={1}
                  onValueChange={([v]) => updateResource(r.id, v ?? 0)}
                />
              </div>
            ))}
          </div>
        </section>

        {/* Corridor Blockages */}
        <section className="mb-8">
          <h2 className="mb-3 flex items-center gap-2 text-base font-bold text-slate-800">
            <Ban className="size-4 text-rose-600" /> Corridor & Passageway Blockages
          </h2>
          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {CORRIDOR_SEGMENTS.map((seg) => {
              const status = closures[seg.id] ?? "open";
              return (
                <div key={seg.id} className="flex items-center justify-between rounded-xl border border-slate-200 bg-card p-3 shadow-xs">
                  <div className="min-w-0 flex-1 pr-2">
                    <p className="truncate text-xs font-semibold text-slate-800">{seg.name}</p>
                    <p className="text-[11px] text-slate-500">{floorLabel(seg.floorId)}</p>
                  </div>
                  <Select
                    value={status}
                    onValueChange={(v) => handleStatusChange(seg.id, seg.name, v as Status)}
                  >
                    <SelectTrigger className="w-32 h-8 text-xs">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      {STATUSES.map((s) => (
                        <SelectItem key={s} value={s} className="text-xs">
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

        {/* Lifts, Stairs & Department Access Controls */}
        <section>
          <h2 className="mb-3 flex items-center gap-2 text-base font-bold text-slate-800">
            <ArrowUpDown className="size-4 text-blue-600" /> Lift, Stair & Department Access Control
          </h2>
          <div className="grid gap-3 lg:grid-cols-2">
            {controllable.map(({ floorId, space }) => {
              const id = `n-${floorId}-${space.id}`;
              const status = closures[id] ?? "open";
              const isVertical = space.type === "lift" || space.type === "stairs";
              return (
                <div key={id} className="flex items-center gap-3 rounded-xl border border-slate-200 bg-card p-3 shadow-xs">
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center gap-1.5">
                      {isVertical ? (
                        <ArrowUpDown className="size-4 text-blue-600" />
                      ) : null}
                      <p className="truncate text-sm font-semibold text-slate-800">{space.name}</p>
                    </div>
                    <p className="text-xs text-slate-500">
                      {floorLabel(floorId)} · Block {space.block}
                    </p>
                  </div>
                  {status !== "open" && <TriangleAlert className="size-4 text-rose-500 shrink-0" />}
                  <Select
                    value={status}
                    onValueChange={(v) => handleStatusChange(id, space.name, v as Status)}
                  >
                    <SelectTrigger className="w-40 h-9 text-xs">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      {STATUSES.map((s) => (
                        <SelectItem key={s} value={s} className="text-xs">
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

