import { Accessibility, Navigation, Star, Users, Clock } from "lucide-react";
import { floorById } from "@/lib/hospital/floors";
import { DEPARTMENTS, DOCTORS, floorLabel } from "@/lib/hospital/data";
import { useHospinav } from "@/lib/hospital/store";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Sheet, SheetContent, SheetHeader, SheetTitle } from "@/components/ui/sheet";
import { cn } from "@/lib/utils";

export function SpaceDetails() {
  const { selectedSpaceId, selectSpace, activeFloorId, startNavigation, favorites, toggleFavorite } = useHospinav();
  const floor = floorById(activeFloorId);
  const space = floor.spaces.find((s) => s.id === selectedSpaceId);
  const dept = DEPARTMENTS.find((d) => d.spaceId === space?.id && d.floorId === activeFloorId);
  const doctors = dept ? DOCTORS.filter((d) => d.departmentId === dept.id) : [];

  const isFavorite = space ? favorites.includes(space.id) : false;

  return (
    <Sheet open={!!space} onOpenChange={(o) => !o && selectSpace(null)}>
      <SheetContent side="bottom" className="max-h-[85vh] overflow-auto rounded-t-2xl sm:max-w-lg">
        {space && (
          <>
            <SheetHeader className="flex flex-row items-center justify-between border-b pb-3 pr-8">
              <SheetTitle className="text-xl font-bold text-slate-800">{space.name}</SheetTitle>
              <Button
                size="icon"
                variant="ghost"
                onClick={() => toggleFavorite(space.id)}
                title={isFavorite ? "Remove favorite" : "Save as favorite"}
                className={isFavorite ? "text-amber-500 hover:text-amber-600" : "text-slate-400"}
              >
                <Star className={cn("size-5", isFavorite && "fill-amber-400")} />
              </Button>
            </SheetHeader>
            <div className="space-y-4 px-1 pt-4 pb-6">
              <div className="flex flex-wrap gap-2">
                <Badge variant="secondary">{floorLabel(activeFloorId)}</Badge>
                <Badge variant="secondary">Block {space.block}</Badge>
                {space.accessible && (
                  <Badge className="gap-1 bg-emerald-600 text-white">
                    <Accessibility className="size-3" /> Step-free Accessible
                  </Badge>
                )}
                {dept && (
                  <Badge variant="outline" className="gap-1 border-blue-200 text-blue-700 bg-blue-50">
                    <Users className="size-3" /> Queue: {dept.queue} waiting
                  </Badge>
                )}
              </div>

              <p className="text-sm text-slate-600 leading-relaxed">
                {dept?.description ?? space.description ?? "Hospital facility and care zone."}
              </p>

              {dept && (
                <div className="grid grid-cols-3 gap-2 text-center">
                  <div className="rounded-xl border border-slate-200 bg-slate-50 p-2.5">
                    <p className="text-[11px] font-medium text-slate-500">Rooms</p>
                    <p className="text-sm font-bold text-slate-800">{dept.roomRange}</p>
                  </div>
                  <div className="rounded-xl border border-slate-200 bg-slate-50 p-2.5">
                    <p className="text-[11px] font-medium text-slate-500">Available Doctors</p>
                    <p className="text-sm font-bold text-slate-800">{dept.availableDoctors} / {dept.doctorCount}</p>
                  </div>
                  <div className="rounded-xl border border-slate-200 bg-slate-50 p-2.5">
                    <p className="text-[11px] font-medium text-slate-500">Wait Time</p>
                    <p className="text-sm font-bold text-slate-800">~{dept.queue * 4} min</p>
                  </div>
                </div>
              )}

              {doctors.length > 0 && (
                <div className="space-y-2">
                  <p className="text-xs font-bold uppercase tracking-wider text-slate-400">Department Specialists</p>
                  {doctors.map((d) => (
                    <div key={d.id} className="flex items-center justify-between rounded-xl border border-slate-200 bg-white p-3 shadow-xs">
                      <div>
                        <p className="text-sm font-semibold text-slate-800">{d.name}</p>
                        <p className="text-xs text-slate-500">
                          {d.specialization} · Room {d.room}
                        </p>
                      </div>
                      <Badge variant={d.available ? "default" : "secondary"} className={d.available ? "bg-emerald-600" : ""}>
                        {d.available ? "Available Now" : d.nextSlot}
                      </Badge>
                    </div>
                  ))}
                </div>
              )}

              {space.rooms && space.rooms.length > 0 && (
                <div className="space-y-1.5">
                  <p className="text-xs font-bold uppercase tracking-wider text-slate-400">Rooms & Units</p>
                  <div className="flex flex-wrap gap-1.5">
                    {space.rooms.map((r) => (
                      <button
                        key={r.no}
                        type="button"
                        onClick={() => {
                          startNavigation(`r-${activeFloorId}-${space.id}-${r.no}`);
                          selectSpace(null);
                        }}
                        className="rounded-lg border border-slate-200 bg-slate-50 px-2.5 py-1 text-xs font-medium text-slate-700 hover:bg-blue-50 hover:border-blue-300 transition-colors"
                      >
                        Room {r.no}
                      </button>
                    ))}
                  </div>
                </div>
              )}

              <Button
                className="w-full gap-2 bg-blue-600 hover:bg-blue-700 h-11 text-sm font-semibold shadow-md"
                onClick={() => {
                  startNavigation(`n-${activeFloorId}-${space.id}`);
                  selectSpace(null);
                }}
              >
                <Navigation className="size-4" /> Start Turn-by-Turn Navigation Here
              </Button>
            </div>
          </>
        )}
      </SheetContent>
    </Sheet>
  );
}

