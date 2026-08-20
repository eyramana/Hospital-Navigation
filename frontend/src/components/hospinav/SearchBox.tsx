import { useMemo, useState } from "react";
import { Search, MapPin } from "lucide-react";
import { SEARCH_INDEX, searchHospital, floorLabel } from "@/lib/hospital/data";
import type { SearchItem } from "@/lib/hospital/data";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";

export function SearchBox({
  onSelect,
  placeholder = "Search departments, doctors, rooms, facilities…",
  autoFocus,
  className,
}: {
  onSelect: (item: SearchItem) => void;
  placeholder?: string;
  autoFocus?: boolean;
  className?: string;
}) {
  const [q, setQ] = useState("");
  const [open, setOpen] = useState(false);
  const results = useMemo(
    () => (q.trim() ? searchHospital(q, 14) : SEARCH_INDEX.filter((i) => i.kind === "Department").slice(0, 8)),
    [q],
  );

  return (
    <div className={cn("relative", className)}>
      <Search className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
      <Input
        value={q}
        autoFocus={autoFocus}
        onChange={(e) => setQ(e.target.value)}
        onFocus={() => setOpen(true)}
        onBlur={() => setTimeout(() => setOpen(false), 150)}
        placeholder={placeholder}
        className="h-11 rounded-xl pl-9"
      />
      {open && results.length > 0 && (
        <div className="absolute z-30 mt-2 max-h-80 w-full overflow-auto rounded-xl border bg-popover p-1 shadow-[var(--shadow-panel)]">
          {results.map((item) => (
            <button
              key={item.id}
              type="button"
              onMouseDown={(e) => e.preventDefault()}
              onClick={() => {
                onSelect(item);
                setQ("");
                setOpen(false);
              }}
              className="flex w-full items-center gap-3 rounded-lg px-3 py-2 text-left hover:bg-accent"
            >
              <MapPin className="size-4 shrink-0 text-primary" />
              <span className="min-w-0 flex-1">
                <span className="block truncate text-sm font-medium">{item.name}</span>
                <span className="block truncate text-xs text-muted-foreground">
                  {item.subtitle} · {floorLabel(item.floorId)} · Block {item.block}
                </span>
              </span>
              <Badge variant="secondary" className="shrink-0 text-[10px]">
                {item.kind}
              </Badge>
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
