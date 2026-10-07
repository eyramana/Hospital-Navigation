import { FLOORS } from "@/lib/hospital/floors";
import { useHospinav } from "@/lib/hospital/store";
import { cn } from "@/lib/utils";

export function FloorSwitcher({ className }: { className?: string }) {
  const { activeFloorId, setActiveFloorId, route } = useHospinav();
  const onRoute = new Set(route?.floors ?? []);

  return (
    <div className={cn("flex flex-col gap-1 rounded-xl border bg-card/95 p-1 shadow-md backdrop-blur z-30", className)}>
      {[...FLOORS].reverse().map((f) => (
        <button
          key={f.id}
          type="button"
          onClick={() => setActiveFloorId(f.id)}
          className={cn(
            "relative rounded-lg px-3 py-2 text-xs font-medium transition-colors",
            activeFloorId === f.id
              ? "bg-primary text-primary-foreground"
              : "text-muted-foreground hover:bg-accent",
          )}
          title={f.name}
        >
          {f.level === 0 ? "G" : `L${f.level}`}
          {onRoute.has(f.id) && activeFloorId !== f.id && (
            <span className="absolute right-1 top-1 size-1.5 rounded-full bg-blue-500 animate-pulse" />
          )}
        </button>
      ))}
    </div>
  );
}

export function MapLegend({ className }: { className?: string }) {
  const items = [
    { c: "var(--map-dept)", l: "Department" },
    { c: "var(--map-facility)", l: "Facility" },
    { c: "var(--map-vertical)", l: "Lift / Stairs" },
    { c: "var(--map-emergency)", l: "Emergency" },
    { c: "var(--route)", l: "Route" },
  ];
  return (
    <div className={cn("flex flex-wrap items-center gap-3 rounded-xl border bg-card px-3 py-2", className)}>
      {items.map((i) => (
        <span key={i.l} className="flex items-center gap-1.5 text-[11px] text-muted-foreground">
          <span
            className="size-3 rounded-sm border"
            style={{ backgroundColor: i.c }}
          />
          {i.l}
        </span>
      ))}
    </div>
  );
}
