import { createFileRoute } from "@tanstack/react-router";
import { Building2, Cuboid, Map, Navigation, Users, Pill, Bath, DoorOpen, HelpCircle } from "lucide-react";
import { useState } from "react";
import { AppShell } from "@/components/hospinav/AppShell";
import { FloorMap } from "@/components/hospinav/FloorMap";
import { FloorSwitcher, MapLegend } from "@/components/hospinav/FloorSwitcher";
import { Hospital3DModel } from "@/components/hospinav/Hospital3DModel";
import { NavigationPanel } from "@/components/hospinav/NavigationPanel";
import { SearchBox } from "@/components/hospinav/SearchBox";
import { SpaceDetails } from "@/components/hospinav/SpaceDetails";
import { RouteCompareModal } from "@/components/hospinav/RouteCompareModal";
import { LocationReferencePanel } from "@/components/hospinav/LocationReferencePanel";
import { DEPARTMENTS, HOSPITAL, floorLabel } from "@/lib/hospital/data";
import { useHospinav } from "@/lib/hospital/store";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "HAV NAV — Indoor Hospital Navigation Map" },
      {
        name: "description",
        content:
          "Google Maps for inside the hospital: live indoor routing to departments, doctors, rooms and emergency points across every floor.",
      },
      { property: "og:title", content: "HAV NAV — Indoor Hospital Navigation" },
      {
        property: "og:description",
        content: "Turn-by-turn indoor wayfinding across hospital floors, blocks and departments.",
      },
    ],
  }),
  component: MapPage,
});

function MapPage() {
  const { startNavigation, activeFloorId, navigating, route, triggerQuickAction } = useHospinav();
  const [viewMode, setViewMode] = useState<"3d" | "2d">("3d");

  return (
    <AppShell>
      <div className="mx-auto w-full max-w-7xl px-3 py-4 sm:px-5">
        <h1 className="sr-only">HavNav indoor hospital navigation map</h1>
        <div className="mb-3 flex flex-wrap items-center gap-2">

          <Badge variant="secondary" className="gap-1">
            <Building2 className="size-3" /> {HOSPITAL.name}
          </Badge>
          <Badge variant="outline">{floorLabel(activeFloorId)}</Badge>
          {navigating && route && (
            <Badge className="gap-1 bg-blue-600 text-white">
              <Navigation className="size-3" /> Navigating · {route.minutes} min ({route.distance}m)
            </Badge>
          )}
          <div className="ml-auto flex items-center rounded-lg border bg-card p-1">
            <Button
              size="sm"
              variant={viewMode === "3d" ? "default" : "ghost"}
              className="gap-1.5"
              onClick={() => setViewMode("3d")}
            >
              <Cuboid className="size-3.5" /> 3D model
            </Button>
            <Button
              size="sm"
              variant={viewMode === "2d" ? "default" : "ghost"}
              className="gap-1.5"
              onClick={() => setViewMode("2d")}
            >
              <Map className="size-3.5" /> 2D map
            </Button>
          </div>
        </div>

        <div className="grid gap-4 lg:grid-cols-[1fr_370px] lg:items-start">
          <div className="space-y-3 min-w-0">
            <SearchBox onSelect={(item) => startNavigation(item.nodeId)} />
            
            {/* Quick Actions Bar with Campus Outdoor Destinations */}
            <div className="flex items-center gap-2 overflow-x-auto whitespace-nowrap pb-1">
              <Button
                size="sm"
                variant="outline"
                className="gap-1.5 text-xs bg-white hover:bg-blue-50 hover:border-blue-300 hover:text-blue-700"
                onClick={() => triggerQuickAction("entrance")}
              >
                <DoorOpen className="size-3.5 text-blue-600" /> Main Entrance
              </Button>
              <Button
                size="sm"
                variant="outline"
                className="gap-1.5 text-xs bg-white hover:bg-slate-50 hover:border-slate-300 hover:text-slate-700"
                onClick={() => triggerQuickAction("parking")}
              >
                <Building2 className="size-3.5 text-slate-600" /> Car Parking
              </Button>
              <Button
                size="sm"
                variant="outline"
                className="gap-1.5 text-xs bg-white hover:bg-indigo-50 hover:border-indigo-300 hover:text-indigo-700"
                onClick={() => triggerQuickAction("accessibleParking")}
              >
                <Building2 className="size-3.5 text-indigo-600" /> Accessible Parking
              </Button>
              <Button
                size="sm"
                variant="outline"
                className="gap-1.5 text-xs bg-white hover:bg-rose-50 hover:border-rose-300 hover:text-rose-700"
                onClick={() => triggerQuickAction("emergency")}
              >
                <Pill className="size-3.5 text-rose-600" /> Emergency Bay
              </Button>
              <Button
                size="sm"
                variant="outline"
                className="gap-1.5 text-xs bg-white hover:bg-emerald-50 hover:border-emerald-300 hover:text-emerald-700"
                onClick={() => triggerQuickAction("pharmacy")}
              >
                <Pill className="size-3.5 text-emerald-600" /> Nearest Pharmacy
              </Button>
              <Button
                size="sm"
                variant="outline"
                className="gap-1.5 text-xs bg-white hover:bg-blue-50 hover:border-blue-300 hover:text-blue-700"
                onClick={() => triggerQuickAction("washroom")}
              >
                <Bath className="size-3.5 text-blue-600" /> Nearest Washroom
              </Button>
            </div>

            <div className="relative">
              {viewMode === "3d" ? (
                <Hospital3DModel className="h-[52vh] w-full lg:h-[calc(100vh-15.5rem)] min-h-[480px]" />
              ) : (
                <FloorMap className="h-[52vh] w-full lg:h-[calc(100vh-15.5rem)] min-h-[480px]" />
              )}
              <FloorSwitcher className="absolute left-3 top-28 sm:top-32 z-20" />
            </div>
            {viewMode === "2d" && <MapLegend />}
          </div>

          {/* Right Sidebar: Independent Smooth Vertical Scrolling with Bounded Height */}
          <aside className="space-y-3 lg:max-h-[calc(100vh-6.5rem)] lg:overflow-y-auto lg:sticky lg:top-18 overscroll-contain pr-1.5">
            <NavigationPanel />
            <LocationReferencePanel />
            <div className="rounded-2xl border bg-card p-4 shadow-sm">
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
          </aside>
        </div>
      </div>
      <SpaceDetails />
      <RouteCompareModal />
    </AppShell>
  );
}

