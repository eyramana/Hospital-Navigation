import { useState } from "react";
import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { QrCode, Camera, Sparkles, MapPin, Layers, Building } from "lucide-react";
import { AppShell, PageHeader } from "@/components/hospinav/AppShell";
import { QrScannerModal } from "@/components/hospinav/QrScannerModal";
import { getAllCheckpoints, createCheckpointQRPayload, type HospitalCheckpoint } from "@/lib/hospital/qrRegistry";
import { useHospinav } from "@/lib/hospital/store";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";

export const Route = createFileRoute("/scan")({
  head: () => ({
    meta: [
<<<<<<< HEAD:src/routes/scan.tsx
<<<<<<< HEAD:src/routes/scan.tsx
      { title: "Scan QR Point — Set Your Location | Hospinav" },
=======
      { title: "Real-Time QR Indoor Positioning | HavNav" },
>>>>>>> c05e034 (Add new project files):frontend/src/routes/scan.tsx
=======
      { title: "Scan QR Point — Set Your Location | HavNav" },
>>>>>>> origin/main:frontend/src/routes/scan.tsx
      {
        name: "description",
        content:
          "Scan a hospital QR checkpoint with your camera to instantly set your indoor position and navigate.",
      },
      { property: "og:title", content: "Scan QR Point | HavNav" },
      {
        property: "og:description",
        content: "Set your indoor position from any hospital QR checkpoint.",
      },
    ],
  }),
  component: ScanPage,
});

function ScanPage() {
  const { processScannedQR, currentCheckpoint } = useHospinav();
  const navigate = useNavigate();
  const [modalOpen, setModalOpen] = useState(false);
  const [activeFloorFilter, setActiveFloorFilter] = useState<string>("ALL");

  const checkpoints = getAllCheckpoints();

  const handleSimulatedScan = (cp: HospitalCheckpoint) => {
    const payload = createCheckpointQRPayload(cp);
    const result = processScannedQR(payload, "position");
    if (result.valid) {
      navigate({ to: "/" });
    }
  };

  const filteredCheckpoints = checkpoints.filter((cp) => {
    if (activeFloorFilter === "ALL") return true;
    return cp.floor === activeFloorFilter;
  });

  return (
    <AppShell>
      <div className="mx-auto w-full max-w-4xl px-3 py-5 sm:px-5">
        <PageHeader
<<<<<<< HEAD:src/routes/scan.tsx
          title="Scan a QR checkpoint"
<<<<<<< HEAD:src/routes/scan.tsx
          subtitle="Hospinav uses QR checkpoints instead of GPS — indoor positioning that actually works."
=======
          title="Real-Time QR Indoor Positioning"
          subtitle="Scan any official hospital QR checkpoint to pinpoint your exact indoor floor and position instantly."
>>>>>>> c05e034 (Add new project files):frontend/src/routes/scan.tsx
=======
          subtitle="HavNav uses QR checkpoints instead of GPS — indoor positioning that actually works."
>>>>>>> origin/main:frontend/src/routes/scan.tsx
        />

        {/* Current Active Location Display */}
        {currentCheckpoint && (
          <div className="mb-6 rounded-2xl border-2 border-blue-500 bg-gradient-to-r from-blue-600 to-blue-700 p-5 text-white shadow-md">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div>
                <span className="text-[11px] font-extrabold uppercase text-blue-200 tracking-wider flex items-center gap-1.5 mb-1">
                  📍 Current Known Position
                </span>
                <h3 className="text-xl font-extrabold leading-tight">{currentCheckpoint.name}</h3>
                <p className="text-xs text-blue-100 font-medium mt-1">
                  {currentCheckpoint.department} · Floor {currentCheckpoint.floor} (Block {currentCheckpoint.block})
                </p>
              </div>
              <div className="flex items-center gap-2">
                <Badge className="bg-white/20 text-white hover:bg-white/30 border-none font-mono text-xs py-1 px-3">
                  ID: {currentCheckpoint.checkpointId}
                </Badge>
                <Button
                  size="sm"
                  variant="secondary"
                  className="bg-white text-blue-800 hover:bg-blue-50 font-bold text-xs"
                  onClick={() => navigate({ to: "/" })}
                >
                  View on 3D Map
                </Button>
              </div>
            </div>
          </div>
        )}

        {/* Primary Camera Scanner Launcher */}
        <div className="mb-8 rounded-2xl border border-blue-100 bg-gradient-to-b from-blue-50/80 to-white p-8 text-center shadow-xs">
          <div className="mx-auto grid size-20 place-items-center rounded-2xl bg-blue-600 text-white shadow-lg shadow-blue-500/25 mb-4">
            <Camera className="size-10" />
          </div>

          <h3 className="text-lg font-bold text-slate-900 mb-1">Open Camera Scanner</h3>
          <p className="text-xs text-slate-600 max-w-md mx-auto mb-5">
            Use your device camera to continuously scan any physical hospital QR checkpoint.
          </p>

          <Button
            size="lg"
            className="rounded-xl bg-blue-600 hover:bg-blue-700 font-bold text-sm shadow-md gap-2 px-8"
            onClick={() => setModalOpen(true)}
          >
            <Camera className="size-4" /> Open Camera Scanner
          </Button>
        </div>

        {/* 30 Hospital Checkpoint Cards Section */}
        <div className="mb-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <h4 className="text-sm font-extrabold text-slate-900 flex items-center gap-2 uppercase tracking-wider">
              <Sparkles className="size-4 text-blue-600" /> Hospital Checkpoints
            </h4>
            <p className="text-xs text-slate-500">
              Tap to test position without camera
            </p>
          </div>

          {/* Floor filter chips */}
          <div className="flex items-center gap-1 bg-slate-100 p-1 rounded-xl">
            {[
              { id: "ALL", label: "All (30)" },
              { id: "G", label: "Ground (11)" },
              { id: "F1", label: "Floor 1 (5)" },
              { id: "F2", label: "Floor 2 (9)" },
              { id: "F3", label: "Floor 3 (5)" },
            ].map((f) => (
              <button
                key={f.id}
                type="button"
                className={`px-2.5 py-1 text-xs font-semibold rounded-lg transition-all ${
                  activeFloorFilter === f.id
                    ? "bg-white text-blue-700 shadow-2xs"
                    : "text-slate-600 hover:text-slate-900"
                }`}
                onClick={() => setActiveFloorFilter(f.id)}
              >
                {f.label}
              </button>
            ))}
          </div>
        </div>

        {/* Checkpoint Cards Grid */}
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {filteredCheckpoints.map((cp) => (
            <Button
              key={cp.checkpointId}
              variant="outline"
              className="h-auto justify-start p-4 text-left border-slate-200 hover:border-blue-400 hover:bg-blue-50/50 rounded-2xl group transition-all"
              onClick={() => handleSimulatedScan(cp)}
            >
              <div className="size-10 rounded-xl bg-blue-100/70 text-blue-700 grid place-items-center shrink-0 group-hover:bg-blue-600 group-hover:text-white transition-colors">
                <QrCode className="size-5" />
              </div>
              <div className="min-w-0 flex-1 ml-3">
                <div className="flex items-center justify-between gap-1">
                  <span className="block text-xs font-bold text-slate-900 truncate group-hover:text-blue-900">
                    {cp.name}
                  </span>
                  <Badge variant="secondary" className="text-[10px] bg-slate-100 text-slate-700 font-bold shrink-0">
                    Floor {cp.floor}
                  </Badge>
                </div>
                <span className="block text-[11px] text-slate-500 font-medium truncate mt-0.5">
                  {cp.department}
                </span>
                <span className="inline-block mt-1 font-mono text-[10px] bg-slate-100 text-slate-600 px-1.5 py-0.2 rounded font-semibold">
                  {cp.checkpointId}
                </span>
              </div>
            </Button>
          ))}
        </div>
      </div>

      {/* Real-Time Camera Scanner Modal */}
      <QrScannerModal open={modalOpen} onOpenChange={setModalOpen} defaultMode="position" />
    </AppShell>
  );
}
