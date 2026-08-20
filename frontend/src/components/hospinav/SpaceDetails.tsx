import { Accessibility, Navigation } from "lucide-react";
import { floorById } from "@/lib/hospital/floors";
import { DEPARTMENTS, DOCTORS, floorLabel } from "@/lib/hospital/data";
import { useHospinav } from "@/lib/hospital/store";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Sheet, SheetContent, SheetHeader, SheetTitle } from "@/components/ui/sheet";

export function SpaceDetails() {
  const { selectedSpaceId, selectSpace, activeFloorId, startNavigation } = useHospinav();
  const floor = floorById(activeFloorId);
  const space = floor.spaces.find((s) => s.id === selectedSpaceId);
  const dept = DEPARTMENTS.find((d) => d.spaceId === space?.id && d.floorId === activeFloorId);
  const doctors = dept ? DOCTORS.filter((d) => d.departmentId === dept.id) : [];

  return (
    <Sheet open={!!space} onOpenChange={(o) => !o && selectSpace(null)}>
      <SheetContent side="bottom" className="max-h-[80vh] overflow-auto rounded-t-2xl sm:max-w-lg">
        {space && (
          <>
            <SheetHeader>
              <SheetTitle>{space.name}</SheetTitle>
            </SheetHeader>
            <div className="space-y-4 px-4 pb-6">
              <div className="flex flex-wrap gap-2">
                <Badge variant="secondary">{floorLabel(activeFloorId)}</Badge>
                <Badge variant="secondary">Block {space.block}</Badge>
                {space.accessible && (
                  <Badge className="gap-1 bg-success text-success-foreground">
                    <Accessibility className="size-3" /> Accessible
                  </Badge>
                )}
                {dept && <Badge variant="outline">Queue: {dept.queue} waiting</Badge>}
              </div>

              <p className="text-sm text-muted-foreground">
                {dept?.description ?? space.description ?? "Hospital facility."}
              </p>

              {dept && (
                <div className="grid grid-cols-3 gap-2 text-center">
                  {[
                    ["Rooms", dept.roomRange],
                    ["Doctors", `${dept.availableDoctors}/${dept.doctorCount}`],
                    ["Queue", `${dept.queue}`],
                  ].map(([k, v]) => (
                    <div key={k} className="rounded-xl border bg-muted/40 p-2">
                      <p className="text-xs text-muted-foreground">{k}</p>
                      <p className="text-sm font-semibold">{v}</p>
                    </div>
                  ))}
                </div>
              )}

              {doctors.length > 0 && (
                <div className="space-y-2">
                  <p className="text-xs font-medium uppercase text-muted-foreground">Doctors</p>
                  {doctors.map((d) => (
                    <div key={d.id} className="flex items-center justify-between rounded-lg border p-2">
                      <div>
                        <p className="text-sm font-medium">{d.name}</p>
                        <p className="text-xs text-muted-foreground">
                          {d.specialization} · Room {d.room}
                        </p>
                      </div>
                      <Badge variant={d.available ? "default" : "secondary"}>
                        {d.available ? "Available" : d.nextSlot}
                      </Badge>
                    </div>
                  ))}
                </div>
              )}

              {space.rooms && space.rooms.length > 0 && (
                <div className="flex flex-wrap gap-1.5">
                  {space.rooms.map((r) => (
                    <button
                      key={r.no}
                      type="button"
                      onClick={() => {
                        startNavigation(`r-${activeFloorId}-${space.id}-${r.no}`);
                        selectSpace(null);
                      }}
                      className="rounded-md border px-2 py-1 text-xs hover:bg-accent"
                    >
                      Room {r.no}
                    </button>
                  ))}
                </div>
              )}

              <Button
                className="w-full"
                onClick={() => {
                  startNavigation(`n-${activeFloorId}-${space.id}`);
                  selectSpace(null);
                }}
              >
                <Navigation className="size-4" /> Navigate here
              </Button>
            </div>
          </>
        )}
      </SheetContent>
    </Sheet>
  );
}
