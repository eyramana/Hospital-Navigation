import { useMemo } from "react";
import { Accessibility, ArrowUpRight, Check, Footprints, Ruler, Timer, Zap } from "lucide-react";
import { computeRoute, NODES } from "@/lib/hospital/graph";
import { floorLabel } from "@/lib/hospital/data";
import { useHospinav } from "@/lib/hospital/store";
import type { RoutePreference } from "@/lib/hospital/types";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";

export function RouteCompareModal() {
  const {
    currentNodeId,
    destinationId,
    blockedSet,
    preference,
    setPreference,
    compareOpen,
    setCompareOpen,
  } = useHospinav();

  const from = NODES.get(currentNodeId);
  const to = destinationId ? NODES.get(destinationId) : null;

  const routeFastest = useMemo(() => {
    if (!destinationId) return null;
    return computeRoute(currentNodeId, destinationId, { preference: "fastest", blocked: blockedSet });
  }, [currentNodeId, destinationId, blockedSet]);

  const routeAccessible = useMemo(() => {
    if (!destinationId) return null;
    return computeRoute(currentNodeId, destinationId, { preference: "wheelchair", blocked: blockedSet });
  }, [currentNodeId, destinationId, blockedSet]);

  if (!destinationId || !to) return null;

  return (
    <Dialog open={compareOpen} onOpenChange={setCompareOpen}>
      <DialogContent className="max-w-2xl rounded-2xl p-6">
        <DialogHeader>
          <DialogTitle className="text-xl font-bold text-slate-800">
            Compare Route Options
          </DialogTitle>
          <p className="text-xs text-slate-500">
            From <span className="font-semibold">{from?.name}</span> to{" "}
            <span className="font-semibold">{to.name}</span>
          </p>
        </DialogHeader>

        <div className="mt-4 grid gap-4 sm:grid-cols-2">
          {/* Fastest Route Option */}
          {routeFastest && (
            <div
              className={`relative flex flex-col justify-between rounded-xl border p-4 transition-all ${
                preference === "fastest"
                  ? "border-blue-500 bg-blue-50/40 ring-2 ring-blue-200"
                  : "border-slate-200 bg-card hover:border-slate-300"
              }`}
            >
              <div>
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-1.5 font-bold text-blue-700 text-sm">
                    <Zap className="size-4 text-amber-500" /> Fastest Route
                  </div>
                  {preference === "fastest" && (
                    <Badge className="bg-blue-600 gap-1 text-[10px]">
                      <Check className="size-3" /> Active
                    </Badge>
                  )}
                </div>

                <div className="mt-4 space-y-2">
                  <div className="flex items-center justify-between text-xs border-b pb-2">
                    <span className="flex items-center gap-1.5 text-slate-600">
                      <Timer className="size-3.5 text-slate-400" /> Total Time
                    </span>
                    <span className="font-semibold text-slate-900">{routeFastest.minutes} mins</span>
                  </div>

                  <div className="flex items-center justify-between text-xs border-b pb-2">
                    <span className="flex items-center gap-1.5 text-slate-600">
                      <Ruler className="size-3.5 text-slate-400" /> Distance
                    </span>
                    <span className="font-semibold text-slate-900">{routeFastest.distance} meters</span>
                  </div>

                  <div className="flex items-center justify-between text-xs border-b pb-2">
                    <span className="flex items-center gap-1.5 text-slate-600">
                      <Footprints className="size-3.5 text-slate-400" /> Step Count
                    </span>
                    <span className="font-semibold text-slate-900">~{routeFastest.stepCount} steps</span>
                  </div>

                  <div className="flex items-center justify-between text-xs pb-1">
                    <span className="flex items-center gap-1.5 text-slate-600">
                      <ArrowUpRight className="size-3.5 text-slate-400" /> Floor Changes
                    </span>
                    <span className="font-semibold text-slate-900">
                      {routeFastest.floorsToChange} ({routeFastest.liftCount} lifts, {routeFastest.stairsCount} stairs)
                    </span>
                  </div>
                </div>
              </div>

              <Button
                variant={preference === "fastest" ? "default" : "outline"}
                className="mt-6 w-full"
                onClick={() => {
                  setPreference("fastest");
                  setCompareOpen(false);
                }}
              >
                Use Fastest Route
              </Button>
            </div>
          )}

          {/* Wheelchair Accessible Route Option */}
          {routeAccessible && (
            <div
              className={`relative flex flex-col justify-between rounded-xl border p-4 transition-all ${
                preference === "wheelchair"
                  ? "border-emerald-500 bg-emerald-50/40 ring-2 ring-emerald-200"
                  : "border-slate-200 bg-card hover:border-slate-300"
              }`}
            >
              <div>
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-1.5 font-bold text-emerald-700 text-sm">
                    <Accessibility className="size-4 text-emerald-600" /> Wheelchair / Step-Free
                  </div>
                  {preference === "wheelchair" && (
                    <Badge className="bg-emerald-600 gap-1 text-[10px]">
                      <Check className="size-3" /> Active
                    </Badge>
                  )}
                </div>

                <div className="mt-4 space-y-2">
                  <div className="flex items-center justify-between text-xs border-b pb-2">
                    <span className="flex items-center gap-1.5 text-slate-600">
                      <Timer className="size-3.5 text-slate-400" /> Total Time
                    </span>
                    <span className="font-semibold text-slate-900">{routeAccessible.minutes} mins</span>
                  </div>

                  <div className="flex items-center justify-between text-xs border-b pb-2">
                    <span className="flex items-center gap-1.5 text-slate-600">
                      <Ruler className="size-3.5 text-slate-400" /> Distance
                    </span>
                    <span className="font-semibold text-slate-900">{routeAccessible.distance} meters</span>
                  </div>

                  <div className="flex items-center justify-between text-xs border-b pb-2">
                    <span className="flex items-center gap-1.5 text-slate-600">
                      <Footprints className="size-3.5 text-slate-400" /> Step Count
                    </span>
                    <span className="font-semibold text-slate-900">~{routeAccessible.stepCount} steps</span>
                  </div>

                  <div className="flex items-center justify-between text-xs pb-1">
                    <span className="flex items-center gap-1.5 text-slate-600">
                      <Accessibility className="size-3.5 text-emerald-600" /> Accessibility
                    </span>
                    <span className="font-semibold text-emerald-700">100% Ramp & Lift</span>
                  </div>
                </div>
              </div>

              <Button
                variant={preference === "wheelchair" ? "default" : "outline"}
                className="mt-6 w-full"
                onClick={() => {
                  setPreference("wheelchair");
                  setCompareOpen(false);
                }}
              >
                Use Accessible Route
              </Button>
            </div>
          )}
        </div>
      </DialogContent>
    </Dialog>
  );
}
