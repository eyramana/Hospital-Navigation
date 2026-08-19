import { useState } from "react";
import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { Clock, Navigation, Search } from "lucide-react";
import { AppShell, PageHeader } from "@/components/hospinav/AppShell";
import { DEPARTMENTS, DOCTORS, floorLabel } from "@/lib/hospital/data";
import { NODES } from "@/lib/hospital/graph";
import { useHospinav } from "@/lib/hospital/store";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";

export const Route = createFileRoute("/doctors")({
  head: () => ({
    meta: [
      { title: "Find a Doctor — Availability & Room | Hospinav" },
      {
        name: "description",
        content:
          "Search hospital doctors by name or specialty, see live availability, consulting hours and navigate straight to their room.",
      },
      { property: "og:title", content: "Find a Doctor | Hospinav" },
      {
        property: "og:description",
        content: "Doctor availability, consulting hours and indoor directions to their room.",
      },
    ],
  }),
  component: DoctorsPage,
});

function DoctorsPage() {
  const [q, setQ] = useState("");
  const { startNavigation } = useHospinav();
  const navigate = useNavigate();

  const list = DOCTORS.filter((d) => {
    const dept = DEPARTMENTS.find((x) => x.id === d.departmentId);
    const hay = `${d.name} ${d.specialization} ${dept?.name ?? ""} ${d.room}`.toLowerCase();
    return hay.includes(q.trim().toLowerCase());
  });

  return (
    <AppShell>
      <div className="mx-auto w-full max-w-7xl px-3 py-5 sm:px-5">
        <PageHeader title="Doctors" subtitle="Availability, consulting hours and room-level directions." />
        <div className="relative mb-5 max-w-xl">
          <Search className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
          <Input
            value={q}
            onChange={(e) => setQ(e.target.value)}
            placeholder="Search by doctor, specialty or department"
            className="h-11 rounded-xl pl-9"
          />
        </div>

        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {list.map((d) => {
            const dept = DEPARTMENTS.find((x) => x.id === d.departmentId)!;
            const roomNode = `r-${d.floorId}-${dept.spaceId}-${d.room}`;
            const target = NODES.has(roomNode) ? roomNode : `n-${dept.floorId}-${dept.spaceId}`;
            return (
              <div key={d.id} className="rounded-2xl border bg-card p-4">
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <p className="font-semibold">{d.name}</p>
                    <p className="text-xs text-muted-foreground">{d.specialization}</p>
                  </div>
                  <Badge
                    className={d.available ? "bg-success text-success-foreground" : ""}
                    variant={d.available ? "default" : "secondary"}
                  >
                    {d.available ? "Available" : "Busy"}
                  </Badge>
                </div>
                <p className="mt-2 text-xs text-muted-foreground">
                  {dept.name} · Room {d.room} · {floorLabel(d.floorId)}
                </p>
                <p className="mt-1 flex items-center gap-1 text-xs text-muted-foreground">
                  <Clock className="size-3" /> {d.hours} · next slot {d.nextSlot} · {d.experience}
                </p>
                <Button
                  size="sm"
                  className="mt-3 w-full"
                  onClick={() => {
                    startNavigation(target);
                    navigate({ to: "/" });
                  }}
                >
                  <Navigation className="size-4" /> Navigate to room {d.room}
                </Button>
              </div>
            );
          })}
        </div>
      </div>
    </AppShell>
  );
}
