import {
  Accessibility,
  ArrowUpRight,
  CornerDownLeft,
  CornerDownRight,
  ArrowUpDown,
  Flag,
  Footprints,
  GitCompare,
  Loader2,
  MapPin,
  Pause,
  Play,
  Ruler,
  Search,
  Timer,
  Volume2,
  VolumeX,
  X,
  Mic,
  RotateCcw,
  Globe,
  Settings,
  QrCode,
  LocateFixed,
  Check,
} from "lucide-react";
import { useEffect, useMemo, useRef, useState } from "react";
import { QrScannerModal } from "@/components/hospinav/QrScannerModal";
import { NODES } from "@/lib/hospital/graph";
import { floorLabel, searchHospital } from "@/lib/hospital/data";
import { useHospinav } from "@/lib/hospital/store";
import type { AppLanguage, RoutePreference, RouteStep } from "@/lib/hospital/types";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { Checkbox } from "@/components/ui/checkbox";
import { Label } from "@/components/ui/label";
import { cn } from "@/lib/utils";
import { formatStepSpeech, getTranslation } from "@/lib/hospital/i18n";

function StepIconComponent({ icon }: { icon: RouteStep["icon"] }) {
  switch (icon) {
    case "left":
    case "left-dest":
      return <CornerDownLeft className="size-4" />;
    case "right":
    case "right-dest":
      return <CornerDownRight className="size-4" />;
    case "stairs":
      return <ArrowUpDown className="size-4 text-amber-600" />;
    case "lift":
      return <ArrowUpDown className="size-4 text-blue-600" />;
    case "flag":
      return <Flag className="size-4 text-emerald-600" />;
    case "start":
      return <MapPin className="size-4 text-blue-600" />;
    case "straight":
    default:
      return <Footprints className="size-4 text-slate-600" />;
  }
}

export function NavigationPanel({ className }: { className?: string }) {
  const {
    route,
    synchronizedRoute,
    distanceRemaining,
    distanceTravelled,
    activeStepIndex,
    activeStep,
    routeError,
    recalculating,
    preference,
    setPreference,
    destinationId,
    startNavigation,
    stopNavigation,
    simIndex,
    simRunning,
    toggleSimulation,
    navProgressDistance,
    hasArrived,
    restartRoute,
    currentNodeId,
    setCurrentNode,
    activeFloorId,
    setActiveFloorId,
    playbackSpeed,
    setPlaybackSpeed,
    voiceEnabled,
    setVoiceEnabled,
    setCompareOpen,
    speakText,
    accessibility,
    updateAccessibility,
    isListening,
    startVoiceInput,
    stopVoiceInput,
    deviceLocation,
    locationStatus,
    locationError,
    isLocationStale,
    requestDeviceLocation,
    isLiveMode,
    setIsLiveMode,
  } = useHospinav();

  const t = getTranslation(accessibility.language);
  const from = NODES.get(currentNodeId);
  const to = destinationId ? NODES.get(destinationId) : null;

  const [currentLocationQuery, setCurrentLocationQuery] = useState("");
  const [currentLocationOpen, setCurrentLocationOpen] = useState(false);
  const [scannerOpen, setScannerOpen] = useState(false);
  const activeStepRef = useRef<HTMLButtonElement | null>(null);

  const currentLocationResults = useMemo(
    () => (currentLocationQuery.trim() ? searchHospital(currentLocationQuery, 6) : []),
    [currentLocationQuery],
  );

  const selectCurrentLocation = (nodeId: string, floorId: string) => {
    setCurrentNode(nodeId);
    setActiveFloorId(floorId);
    setCurrentLocationQuery("");
    setCurrentLocationOpen(false);
  };

  const progressPercent = useMemo(() => {
    if (!route || route.distance <= 0) return 0;
    if (hasArrived) return 100;
    return Math.min(100, Math.round((distanceTravelled / route.distance) * 100));
  }, [route, distanceTravelled, hasArrived]);

  // Auto-scroll active step into view on activeStepIndex change
  useEffect(() => {
    if (activeStepRef.current) {
      activeStepRef.current.scrollIntoView({ behavior: "smooth", block: "nearest" });
    }
  }, [activeStepIndex]);


  const currentLocationField = (
    <div className="space-y-2">
      <div className="flex items-center justify-between">
        <label htmlFor="current-location" className="flex items-center gap-2 text-xs font-semibold text-foreground">
          <Search className="size-3.5 text-primary" /> {t.currentLocation}?
        </label>
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => {
              setIsLiveMode(true);
              requestDeviceLocation();
            }}
            className={cn(
              "inline-flex items-center gap-1 text-xs font-bold transition-colors",
              isLiveMode && locationStatus === "granted"
                ? "text-emerald-600 hover:text-emerald-700"
                : "text-blue-600 hover:text-blue-800"
            )}
            title="Use Device GPS Location"
          >
            <LocateFixed className="size-3.5" /> GPS
          </button>
          <button
            type="button"
            onClick={() => setScannerOpen(true)}
            className="inline-flex items-center gap-1 text-xs font-bold text-blue-600 hover:text-blue-800 transition-colors"
          >
            <QrCode className="size-3.5" /> Scan QR
          </button>
        </div>
      </div>

      {/* Geolocation feedback indicator */}
      {isLiveMode && locationStatus === "requesting" && (
        <div className="flex items-center gap-1.5 text-[11px] text-blue-600 bg-blue-50/80 px-2.5 py-1 rounded-md">
          <Loader2 className="size-3 animate-spin text-blue-600" /> Acquiring live GPS signal…
        </div>
      )}
      {isLiveMode && locationStatus === "granted" && deviceLocation && (
        <div className="flex items-center justify-between text-[11px] bg-emerald-50 text-emerald-800 border border-emerald-200/80 px-2.5 py-1 rounded-md">
          <span className="flex items-center gap-1 font-medium">
            <LocateFixed className="size-3 text-emerald-600" />
            Live GPS Active (±{deviceLocation.accuracy}m)
          </span>
          {isLocationStale && (
            <span className="text-[10px] text-amber-700 font-semibold bg-amber-100 px-1.5 py-0.5 rounded">
              Stale (&gt;15s)
            </span>
          )}
        </div>
      )}
      {isLiveMode && (locationStatus === "denied" || locationStatus === "unavailable" || locationStatus === "timeout") && (
        <div className="flex items-center justify-between text-[11px] bg-red-50 text-red-700 border border-red-200 px-2.5 py-1.5 rounded-md">
          <span className="truncate pr-2">{locationError || "Location unavailable"}</span>
          <button
            type="button"
            onClick={requestDeviceLocation}
            className="shrink-0 font-bold underline hover:text-red-900"
          >
            Retry
          </button>
        </div>
      )}

      <div className="flex gap-2">
        <input
          id="current-location"
          value={currentLocationQuery}
          placeholder={isLiveMode && deviceLocation?.isInsideCampus ? "Current live GPS position (Campus)" : from?.name ?? "Enter your current location"}
          onChange={(event) => {
            setCurrentLocationQuery(event.target.value);
            setCurrentLocationOpen(true);
          }}
          onFocus={() => setCurrentLocationOpen(true)}
          onBlur={() => setTimeout(() => setCurrentLocationOpen(false), 150)}
          className="h-10 flex-1 rounded-lg border bg-background px-3 text-sm outline-none transition-colors placeholder:text-muted-foreground focus:border-primary"
        />
        <Button
          type="button"
          variant="outline"
          size="icon"
          className="h-10 w-10 shrink-0 border-blue-200 bg-blue-50 text-blue-700 hover:bg-blue-100"
          title="Scan Hospital Location QR"
          onClick={() => setScannerOpen(true)}
        >
          <QrCode className="size-4" />
        </Button>
      </div>
      {currentLocationOpen && currentLocationResults.length > 0 && (
        <div className="relative z-20 mt-1 max-h-48 overflow-auto rounded-lg border bg-popover p-1 shadow-lg">
          {currentLocationResults.map((item) => (
            <button
              key={`${item.id}-${item.nodeId}`}
              type="button"
              onMouseDown={(event) => event.preventDefault()}
              onClick={() => selectCurrentLocation(item.nodeId, item.floorId)}
              className="block w-full rounded-md px-3 py-2 text-left hover:bg-accent"
            >
              <span className="block truncate text-sm font-medium">{item.name}</span>
              <span className="block truncate text-[11px] text-muted-foreground">
                {item.subtitle} · {floorLabel(item.floorId)}
              </span>
            </button>
          ))}
        </div>
      )}
    </div>
  );

  if (!destinationId) {
    return (
      <div className={cn("rounded-2xl border bg-card p-4 shadow-sm space-y-4", className)}>
        {/* Language & Accessibility Bar */}
        <div className="flex items-center justify-between border-b pb-3">
          <div className="flex items-center gap-1.5 text-xs font-semibold text-slate-800">
            <Globe className="size-4 text-blue-600" /> Language:
          </div>
          <div className="flex gap-1">
            {(["en", "hi", "ta", "te"] as AppLanguage[]).map((lang) => (
              <Button
                key={lang}
                size="sm"
                variant={accessibility.language === lang ? "default" : "outline"}
                className="h-7 px-2 text-xs uppercase"
                onClick={() => updateAccessibility({ language: lang })}
              >
                {lang}
              </Button>
            ))}
          </div>
        </div>

        <div className="flex items-center justify-between">
          <p className="text-sm font-medium">Where do you want to go?</p>
          {/* Microphone button for STT */}
          <Button
            size="sm"
            variant={isListening ? "destructive" : "outline"}
            className="gap-1.5 text-xs"
            onClick={isListening ? stopVoiceInput : startVoiceInput}
          >
            <Mic className={cn("size-3.5", isListening && "animate-pulse")} />
            {isListening ? t.listening : "Voice Input"}
          </Button>
        </div>

        {currentLocationField}

        <div className="rounded-xl border border-blue-100 bg-blue-50/50 p-3 space-y-2">
          <div className="flex items-center justify-between">
            <span className="flex items-center gap-1.5 text-xs font-bold text-blue-900">
              <Accessibility className="size-4 text-blue-600" /> {t.voiceNavTitle}
            </span>
            <Checkbox
              id="voice-nav-check"
              checked={accessibility.voiceNavigation}
              onCheckedChange={(c) => updateAccessibility({ voiceNavigation: !!c })}
            />
          </div>
          <p className="text-[11px] text-blue-700">{t.voiceNavDesc}</p>
        </div>

        {/* Real-time QR Scanner Modal */}
        <QrScannerModal open={scannerOpen} onOpenChange={setScannerOpen} />
      </div>
    );
  }

  return (
    <div className={cn("flex flex-col overflow-hidden rounded-2xl border bg-card shadow-sm", className)}>
      {/* Route Header */}
      <div className="flex items-start gap-2 border-b p-4">
        <div className="min-w-0 flex-1">
          <p className="text-xs text-muted-foreground">
            {t.currentLocation}: {isLiveMode && deviceLocation?.isInsideCampus ? "Live GPS (Campus)" : from?.name}
          </p>
          <p className="truncate text-base font-semibold text-slate-900">{to?.name}</p>
          <p className="text-xs text-muted-foreground">
            {to ? `${floorLabel(to.floorId)}${to.block ? ` · Block ${to.block}` : ""}` : ""}
          </p>
        </div>
        <div className="flex items-center gap-1">
          <Button
            size="icon"
            variant="ghost"
            title={voiceEnabled ? "Mute Voice Guidance" : "Enable Voice Guidance"}
            onClick={() => setVoiceEnabled(!voiceEnabled)}
            className={voiceEnabled ? "text-blue-600 bg-blue-50" : "text-slate-500"}
          >
            {voiceEnabled ? <Volume2 className="size-4" /> : <VolumeX className="size-4" />}
          </Button>
          <Button size="icon" variant="ghost" onClick={stopNavigation} aria-label="End navigation">
            <X className="size-4" />
          </Button>
        </div>
      </div>

      {/* Blind User Voice Navigation Audio Card */}
      {accessibility.voiceNavigation && activeStep && (
        <div className="border-b bg-gradient-to-r from-blue-600 to-indigo-600 p-4 text-white space-y-3">
          <div className="flex items-center justify-between text-xs font-bold text-blue-100">
            <span className="flex items-center gap-1.5"><Volume2 className="size-4" /> {t.voiceNavTitle}</span>
            <Badge className="bg-white/20 text-white border-0 text-[10px]">{accessibility.language.toUpperCase()}</Badge>
          </div>
          <div>
            <p className="text-[11px] text-blue-200 uppercase tracking-wider">{t.nextStep}</p>
            <p className="text-base font-bold leading-snug mt-1">
              {formatStepSpeech(activeStep.text, accessibility.language)}
            </p>
          </div>
          <div className="flex items-center gap-2 pt-1">
            <Button
              size="sm"
              variant="secondary"
              className="flex-1 gap-1.5 text-xs bg-white text-blue-900 hover:bg-blue-50"
              onClick={() => speakText(formatStepSpeech(activeStep.text, accessibility.language))}
            >
              <Volume2 className="size-3.5 text-blue-600" /> {t.repeatInstruction}
            </Button>
            <Button
              size="sm"
              variant="secondary"
              className="gap-1.5 text-xs bg-white/20 text-white hover:bg-white/30 border-0"
              onClick={toggleSimulation}
            >
              {simRunning ? <Pause className="size-3.5" /> : <Play className="size-3.5" />}
              {simRunning ? t.pauseNav : t.resumeNav}
            </Button>
          </div>
        </div>
      )}

      {/* Controls & Metrics */}
      <div className="space-y-3 border-b p-4">
        <div className="flex gap-2">
          <Select value={preference} onValueChange={(v) => setPreference(v as RoutePreference)}>
            <SelectTrigger className="flex-1">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="fastest">{t.fastestRoute}</SelectItem>
              <SelectItem value="shortest">{t.shortestRoute}</SelectItem>
              <SelectItem value="wheelchair">{t.wheelchairRoute}</SelectItem>
              <SelectItem value="avoid-stairs">{t.avoidStairs}</SelectItem>
              <SelectItem value="prefer-lifts">{t.preferLifts}</SelectItem>
              <SelectItem value="elder">{t.elderlyFriendly}</SelectItem>
            </SelectContent>
          </Select>

          <Button
            variant="outline"
            size="sm"
            className="gap-1 text-xs"
            onClick={() => setCompareOpen(true)}
            title="Compare 2 routes side-by-side"
          >
            <GitCompare className="size-3.5 text-blue-600" /> {t.compareRoutes}
          </Button>
        </div>

        {recalculating && (
          <div className="flex items-center gap-2 rounded-lg bg-amber-500/15 px-3 py-2 text-xs text-amber-800">
            <Loader2 className="size-3.5 animate-spin text-amber-600" /> Path blocked — recalculating route…
          </div>
        )}

        {routeError && (
          <div className="rounded-lg bg-destructive/10 px-3 py-2 text-xs text-destructive">
            {routeError}
          </div>
        )}

        {route && (
          <>
            <div className="flex items-center justify-between">
              <Badge className="bg-blue-600 text-white font-mono text-[10px] tracking-wider uppercase">
                Demo navigation
              </Badge>
              <span className="text-[11px] font-medium text-slate-500">
                Floor {floorLabel(route.floors[0] ?? activeFloorId)}
              </span>
            </div>

            {/* Metric Chips (labeled honestly as estimates) */}
            <div className="flex flex-wrap gap-2">
              <Badge variant="secondary" className="gap-1 bg-blue-50 text-blue-900 border border-blue-100">
                <Timer className="size-3 text-blue-600" /> est. {route.minutes} min
              </Badge>
              <Badge variant="secondary" className="gap-1 bg-blue-50 text-blue-900 border border-blue-100 font-semibold">
                <Ruler className="size-3 text-blue-600" /> {hasArrived ? "0 m" : `${distanceRemaining} m remaining`}
              </Badge>
              <Badge variant="secondary" className="gap-1 bg-slate-100 text-slate-700">
                <Footprints className="size-3 text-blue-600" /> ~{route.stepCount} steps
              </Badge>
              <Badge variant="secondary" className="gap-1 bg-slate-100 text-slate-700">
                <ArrowUpRight className="size-3 text-blue-600" /> {route.floors.length} levels
              </Badge>
              {route.accessible && (
                <Badge className="gap-1 bg-emerald-600 text-white">
                  <Accessibility className="size-3" /> Step-free
                </Badge>
              )}
            </div>

            {/* Walking Progress Bar */}
            <div className="space-y-1">
              <div className="flex justify-between text-[11px] text-slate-500 font-medium">
                <span>Progress</span>
                <span>{progressPercent}%</span>
              </div>
              <Progress value={progressPercent} className="h-1.5" />
            </div>

            {/* Speed Selector */}
            <div className="flex items-center justify-between pt-1">
              <span className="text-[11px] font-medium text-slate-500">Walk Speed</span>
              <div className="flex items-center gap-1 rounded-lg border border-slate-200 p-0.5 bg-slate-50">
                {[0.5, 1.0, 2.0].map((s) => (
                  <button
                    key={s}
                    type="button"
                    onClick={() => setPlaybackSpeed(s)}
                    className={cn(
                      "px-2 py-0.5 text-[10px] font-bold rounded-md transition-colors",
                      playbackSpeed === s
                        ? "bg-white text-blue-600 shadow-xs border border-slate-200"
                        : "text-slate-500 hover:text-slate-800",
                    )}
                  >
                    {s}x
                  </button>
                ))}
              </div>
            </div>

            {/* Arrival Banner */}
            {hasArrived && (
              <div className="flex items-center gap-2.5 rounded-xl bg-emerald-50 border border-emerald-200 p-3 text-emerald-900">
                <Flag className="size-5 text-emerald-600 shrink-0" />
                <div className="min-w-0 flex-1">
                  <p className="text-xs font-bold">You have arrived!</p>
                  <p className="text-[11px] text-emerald-700 truncate">{to?.name} · Floor {floorLabel(to?.floorId ?? activeFloorId)}</p>
                </div>
              </div>
            )}

            {/* Playback Controls (Start, Pause/Resume, Restart, Reset) */}
            <div className="flex items-center gap-2 pt-0.5">
              <Button
                className="flex-1 gap-2 bg-blue-600 hover:bg-blue-700 text-white font-semibold"
                onClick={hasArrived ? restartRoute : toggleSimulation}
              >
                {hasArrived ? (
                  <>
                    <RotateCcw className="size-4" /> Start Over
                  </>
                ) : simRunning ? (
                  <>
                    <Pause className="size-4" /> Pause
                  </>
                ) : (
                  <>
                    <Play className="size-4 fill-current" /> {progressPercent > 0 ? "Resume" : "Start"}
                  </>
                )}
              </Button>
              <Button
                variant="outline"
                size="icon"
                onClick={restartRoute}
                title="Restart Route"
              >
                <RotateCcw className="size-4 text-slate-700" />
              </Button>
              <Button
                variant="outline"
                className="text-xs text-red-600 hover:bg-red-50 hover:border-red-200"
                onClick={stopNavigation}
                title="Reset Navigation"
              >
                Reset
              </Button>
            </div>
          </>
        )}
      </div>

      {/* Step Instructions */}
      {route && (
        <ol className="max-h-[38vh] overflow-auto p-2 space-y-1">
          {route.steps.map((s, idx) => {
            const isCompleted = hasArrived || idx < activeStepIndex;
            const isActive = !hasArrived && idx === activeStepIndex;
            return (
              <li key={s.index ?? idx}>
                <button
                  type="button"
                  ref={isActive ? activeStepRef : null}
                  onClick={() => setActiveFloorId(s.floorId)}
                  className={cn(
                    "flex w-full items-start gap-3 rounded-xl p-2.5 text-left transition-all",
                    isActive && "bg-blue-50/90 ring-2 ring-blue-500 shadow-xs",
                    isCompleted && "bg-slate-50/70 opacity-80 hover:opacity-100",
                    !isActive && !isCompleted && "hover:bg-slate-100",
                  )}
                >
                  <span
                    className={cn(
                      "mt-0.5 grid size-7 shrink-0 place-items-center rounded-full text-xs font-bold transition-all",
                      isActive && "bg-blue-600 text-white shadow-xs scale-105",
                      isCompleted && "bg-emerald-100 text-emerald-700",
                      !isActive && !isCompleted && "bg-slate-100 text-slate-500",
                    )}
                  >
                    {isCompleted ? <Check className="size-3.5 stroke-[2.5]" /> : <StepIconComponent icon={s.icon} />}
                  </span>
                  <span className="min-w-0 flex-1">
                    <span
                      className={cn(
                        "block text-xs font-semibold leading-tight",
                        isActive && "text-blue-900 font-bold",
                        isCompleted && "text-slate-600 line-through decoration-slate-300",
                        !isActive && !isCompleted && "text-slate-700",
                      )}
                    >
                      {formatStepSpeech(s.text, accessibility.language)}
                    </span>
                    <span className="block text-[11px] text-slate-500 mt-0.5">
                      {floorLabel(s.floorId)}
                    </span>
                  </span>
                  {isActive && (
                    <span className="shrink-0 text-[10px] font-bold text-blue-600 uppercase tracking-wider bg-blue-100 px-1.5 py-0.5 rounded">
                      Now
                    </span>
                  )}
                </button>
              </li>
            );
          })}
        </ol>
      )}

      {/* Real-time QR Scanner Modal */}
      <QrScannerModal open={scannerOpen} onOpenChange={setScannerOpen} />
    </div>
  );
}


