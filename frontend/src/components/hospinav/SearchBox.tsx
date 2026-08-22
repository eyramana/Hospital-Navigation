import { useMemo, useState } from "react";
import { Search, MapPin, History, Sparkles, Clock, Stethoscope, Building2, DoorOpen } from "lucide-react";
import { SEARCH_INDEX, searchHospital, floorLabel } from "@/lib/hospital/data";
import type { SearchItem } from "@/lib/hospital/data";
import { computeRoute } from "@/lib/hospital/graph";
import { useHospinav } from "@/lib/hospital/store";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";

export function SearchBox({
  onSelect,
  placeholder = "Search by Department, Doctor, Room, Facility, Equipment…",
  autoFocus,
  className,
}: {
  onSelect: (item: SearchItem) => void;
  placeholder?: string;
  autoFocus?: boolean;
  className?: string;
}) {
  const { currentNodeId, preference, blockedSet, recentSearches, addRecentSearch } = useHospinav();
  const [q, setQ] = useState("");
  const [open, setOpen] = useState(false);
  const [activeCategory, setActiveCategory] = useState<string>("All");

  const results = useMemo(() => {
    let list = q.trim() ? searchHospital(q, 16) : SEARCH_INDEX.slice(0, 10);
    if (activeCategory !== "All") {
      list = list.filter((item) => item.kind.toLowerCase() === activeCategory.toLowerCase());
    }
    return list;
  }, [q, activeCategory]);

  const handleSelect = (item: SearchItem) => {
    addRecentSearch(item.name);
    onSelect(item);
    setQ("");
    setOpen(false);
  };

  return (
    <div className={cn("relative", className)}>
      <Search className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-slate-400" />
      <Input
        value={q}
        autoFocus={autoFocus}
        onChange={(e) => setQ(e.target.value)}
        onFocus={() => setOpen(true)}
        onBlur={() => setTimeout(() => setOpen(false), 200)}
        placeholder={placeholder}
        className="h-11 rounded-xl border-slate-200 bg-white pl-9 text-slate-800 shadow-sm transition-all focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
      />

      {open && (
        <div className="absolute z-30 mt-2 max-h-96 w-full overflow-hidden rounded-2xl border border-slate-200 bg-white p-2 shadow-xl backdrop-blur">
          {/* Category Filter Chips */}
          <div className="flex gap-1 overflow-x-auto border-b pb-2 mb-1 px-1">
            {["All", "Department", "Doctor", "Room", "Facility"].map((cat) => (
              <button
                key={cat}
                type="button"
                onMouseDown={(e) => e.preventDefault()}
                onClick={() => setActiveCategory(cat)}
                className={cn(
                  "rounded-lg px-2.5 py-1 text-[11px] font-medium transition-colors",
                  activeCategory === cat
                    ? "bg-blue-600 text-white"
                    : "bg-slate-100 text-slate-600 hover:bg-slate-200"
                )}
              >
                {cat}
              </button>
            ))}
          </div>

          {/* Recent Searches */}
          {!q.trim() && recentSearches.length > 0 && (
            <div className="border-b pb-2 mb-2 px-2">
              <div className="flex items-center gap-1 text-[10px] font-semibold text-slate-400 uppercase tracking-wider mb-1.5">
                <History className="size-3" /> Recently Searched
              </div>
              <div className="flex flex-wrap gap-1.5">
                {recentSearches.map((rec) => (
                  <button
                    key={rec}
                    type="button"
                    onMouseDown={(e) => e.preventDefault()}
                    onClick={() => {
                      setQ(rec);
                    }}
                    className="rounded-md border border-slate-200 bg-slate-50 px-2 py-0.5 text-xs text-slate-700 hover:bg-slate-100"
                  >
                    {rec}
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* Search Result Items */}
          <div className="max-h-64 overflow-auto space-y-0.5">
            {results.length === 0 ? (
              <p className="p-3 text-center text-xs text-slate-500">No matching hospital destinations found.</p>
            ) : (
              results.map((item) => {
                // Calculate distance from current node
                const route = computeRoute(currentNodeId, item.nodeId, { preference, blocked: blockedSet });
                return (
                  <button
                    key={item.id}
                    type="button"
                    onMouseDown={(e) => e.preventDefault()}
                    onClick={() => handleSelect(item)}
                    className="flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-left transition-colors hover:bg-slate-100"
                  >
                    <span className="grid size-8 shrink-0 place-items-center rounded-lg bg-blue-50 text-blue-600">
                      {item.kind === "Doctor" ? (
                        <Stethoscope className="size-4" />
                      ) : item.kind === "Room" ? (
                        <DoorOpen className="size-4" />
                      ) : (
                        <Building2 className="size-4" />
                      )}
                    </span>
                    <span className="min-w-0 flex-1">
                      <span className="block truncate text-sm font-semibold text-slate-800">{item.name}</span>
                      <span className="block truncate text-xs text-slate-500">
                        {item.subtitle} · {floorLabel(item.floorId)} · Block {item.block}
                      </span>
                    </span>
                    <div className="flex flex-col items-end gap-1 shrink-0">
                      <Badge variant="secondary" className="text-[10px] bg-slate-100 font-medium">
                        {item.kind}
                      </Badge>
                      {route && (
                        <span className="text-[10px] text-blue-600 font-semibold flex items-center gap-0.5">
                          <Clock className="size-2.5" /> {route.distance}m · {route.minutes}m
                        </span>
                      )}
                    </div>
                  </button>
                );
              })
            )}
          </div>
        </div>
      )}
    </div>
  );
}

