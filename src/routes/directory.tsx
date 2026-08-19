import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { Accessibility, Navigation } from "lucide-react";
import { AppShell, PageHeader } from "@/components/hospinav/AppShell";
import { SearchBox } from "@/components/hospinav/SearchBox";
import { DEPARTMENTS, floorLabel } from "@/lib/hospital/data";
import { FLOORS } from "@/lib/hospital/floors";
import { useHospinav } from "@/lib/hospital/store";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsList, TabsTrigger, TabsContent } from "@/components/ui/tabs";

export const Route = createFileRoute("/directory")({
  head: () => ({
    meta: [
      { title: "Hospital Directory — Departments & Facilities | Hospinav" },
      {
        name: "description",
        content:
          "Browse every department, ward and facility by floor and block, with live queue counts and one-tap indoor directions.",
      },
      { property: "og:title", content: "Hospital Directory | Hospinav" },
      {
        property: "og:description",
        content: "Departments, wards and facilities by floor with one-tap indoor directions.",
      },
    ],
  }),
  component: DirectoryPage,
});

function DirectoryPage() {
  const { startNavigation } = useHospinav();
  const navigate = useNavigate();

  const go = (nodeId: string) => {
    startNavigation(nodeId);
    navigate({ to: "/" });
  };

  return (
    <AppShell>
      <div className="mx-auto w-full max-w-7xl px-3 py-5 sm:px-5">
        <PageHeader
          title="Hospital directory"
          subtitle="Every department, ward and facility across 4 floors and 3 blocks."
        />
        <SearchBox className="mb-5 max-w-xl" onSelect={(i) => go(i.nodeId)} />

        <Tabs defaultValue="departments">
          <TabsList>
            <TabsTrigger value="departments">Departments</TabsTrigger>
            <TabsTrigger value="floors">By floor</TabsTrigger>
          </TabsList>

          <TabsContent value="departments" className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {DEPARTMENTS.map((d) => (
              <div key={d.id} className="rounded-2xl border bg-card p-4">
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <p className="font-semibold">{d.name}</p>
                    <p className="text-xs text-muted-foreground">
                      {floorLabel(d.floorId)} · Block {d.block} · Rooms {d.roomRange}
                    </p>
                  </div>
                  {d.accessible && <Accessibility className="size-4 text-success" />}
                </div>
                <p className="mt-2 line-clamp-2 text-sm text-muted-foreground">{d.description}</p>
                <div className="mt-3 flex flex-wrap items-center gap-2">
                  <Badge variant="secondary">
                    {d.availableDoctors}/{d.doctorCount} doctors in
                  </Badge>
                  <Badge variant="outline">{d.queue} waiting</Badge>
                </div>
                <Button
                  className="mt-3 w-full"
                  size="sm"
                  onClick={() => go(`n-${d.floorId}-${d.spaceId}`)}
                >
                  <Navigation className="size-4" /> Directions
                </Button>
              </div>
            ))}
          </TabsContent>

          <TabsContent value="floors" className="mt-4 space-y-5">
            {[...FLOORS].reverse().map((f) => (
              <div key={f.id}>
                <h2 className="mb-2 text-sm font-semibold uppercase tracking-wide text-muted-foreground">
                  {f.name}
                </h2>
                <div className="flex flex-wrap gap-2">
                  {f.spaces.map((s) => (
                    <button
                      key={s.id}
                      type="button"
                      onClick={() => go(`n-${f.id}-${s.id}`)}
                      className="rounded-lg border bg-card px-3 py-2 text-left text-xs hover:bg-accent"
                    >
                      <span className="block font-medium">{s.name}</span>
                      <span className="text-muted-foreground">Block {s.block}</span>
                    </button>
                  ))}
                </div>
              </div>
            ))}
          </TabsContent>
        </Tabs>
      </div>
    </AppShell>
  );
}
