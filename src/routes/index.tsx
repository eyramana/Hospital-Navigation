import { createFileRoute } from "@tanstack/react-router";
import { Building2, Navigation, Users } from "lucide-react";
import { AppShell } from "@/components/hospinav/AppShell";
import { FloorMap } from "@/components/hospinav/FloorMap";
import { FloorSwitcher, MapLegend } from "@/components/hospinav/FloorSwitcher";
import { NavigationPanel } from "@/components/hospinav/NavigationPanel";
import { SearchBox } from "@/components/hospinav/SearchBox";
import { SpaceDetails } from "@/components/hospinav/SpaceDetails";
import { DEPARTMENTS, HOSPITAL, floorLabel } from "@/lib/hospital/data";
import { useHospinav } from "@/lib/hospital/store";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "Hospinav — Indoor Hospital Navigation Map" },
      {
        name: "description",
        content:
          "Google Maps for inside the hospital: live indoor routing to departments, doctors, rooms and emergency points across every floor.",
      },
      { property: "og:title", content: "Hospinav — Indoor Hospital Navigation" },
      {
        property: "og:description",
        content: "Turn-by-turn indoor wayfinding across hospital floors, blocks and departments.",
      },
    ],
  }),
  component: MapPage,
});

function MapPage() {
  const { startNavigation, activeFloorId, navigating, route } = useHospinav();

  return (
    <AppShell>
      <div className="mx-auto w-full max-w-7xl px-3 py-4 sm:px-5">
        <h1 className="sr-only">Hospinav indoor hospital navigation map</h1>
        <div className="mb-3 flex flex-wrap items-center gap-2">

          <Badge variant="secondary" className="gap-1">
            <Building2 className="size-3" /> {HOSPITAL.name}
          </Badge>
          <Badge variant="outline">{floorLabel(activeFloorId)}</Badge>
          {navigating && route && (
            <Badge className="gap-1">
              <Navigation className="size-3" /> Navigating · {route.minutes} min
            </Badge>
          )}
        </div>

        <div className="grid gap-4 lg:grid-cols-[1fr_360px]">
          <div className="space-y-3">
            <SearchBox onSelect={(item) => startNavigation(item.nodeId)} />
            <div className="relative">
              <FloorMap className="h-[52vh] w-full lg:h-[68vh]" />
              <FloorSwitcher className="absolute left-3 top-3" />
            </div>
            <MapLegend />
          </div>

          <div className="space-y-3">
            <NavigationPanel />
            <div className="rounded-2xl border bg-card p-4">
              <p className="flex items-center gap-2 text-sm font-medium">
                <Users className="size-4 text-primary" /> Popular destinations
              </p>
              <div className="mt-3 flex flex-wrap gap-2">
                {DEPARTMENTS.slice(0, 8).map((d) => (
                  <Button
                    key={d.id}
                    size="sm"
                    variant="secondary"
                    onClick={() => startNavigation(`n-${d.floorId}-${d.spaceId}`)}
                  >
                    {d.name}
                  </Button>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>
      <SpaceDetails />
    </AppShell>
  );
}
