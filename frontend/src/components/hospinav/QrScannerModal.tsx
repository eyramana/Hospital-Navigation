import { useState, useEffect, useRef } from "react";
import { Html5Qrcode, Html5QrcodeSupportedFormats } from "html5-qrcode";
import {
  QrCode,
  Camera,
  AlertTriangle,
  CheckCircle2,
  RefreshCw,
  Navigation,
  MapPin,
  Sparkles,
} from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from "@/components/ui/dialog";
import { Badge } from "@/components/ui/badge";
import { useHospinav } from "@/lib/hospital/store";
import {
  getAllCheckpoints,
  validateHospitalQR,
  createCheckpointQRPayload,
  type QRValidationResult,
  type HospitalCheckpoint,
} from "@/lib/hospital/qrRegistry";

interface QrScannerModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  defaultMode?: "position" | "destination";
}

export function QrScannerModal({
  open,
  onOpenChange,
  defaultMode = "position",
}: QrScannerModalProps) {
  const { processScannedQR } = useHospinav();
  const [mode, setMode] = useState<"position" | "destination">(defaultMode);
  const [isScanning, setIsScanning] = useState(false);
  const [permissionError, setPermissionError] = useState<string | null>(null);
  const [lastScannedText, setLastScannedText] = useState<string | null>(null);
  const [scanResult, setScanResult] = useState<QRValidationResult | null>(null);
  const [activeFloorTab, setActiveFloorTab] = useState<string>("G");

  const html5QrcodeRef = useRef<Html5Qrcode | null>(null);
  const readerId = "html5-qr-modal-reader";
  const checkpoints = getAllCheckpoints();

  const fileInputRef = useRef<HTMLInputElement | null>(null);

  // Stop camera stream safely
  const stopScanner = async () => {
    if (html5QrcodeRef.current) {
      try {
        if (html5QrcodeRef.current.isScanning) {
          await html5QrcodeRef.current.stop();
        }
      } catch (err) {
        // Safe cleanup
      }
    }
  };

  // Start camera stream
  const startScanner = async () => {
    setPermissionError(null);
    setScanResult(null);
    setLastScannedText(null);

    await new Promise((r) => setTimeout(r, 150));

    const element = document.getElementById(readerId);
    if (!element) return;

    try {
      await stopScanner();

      const scanner = new Html5Qrcode(readerId, {
        formatsToSupport: [Html5QrcodeSupportedFormats.QR_CODE],
        verbose: false,
      });
      html5QrcodeRef.current = scanner;

      setIsScanning(true);

      const qrConfig = { fps: 10, qrbox: { width: 220, height: 220 } };
      const onScan = async (decodedText: string) => {
        if (decodedText === lastScannedText) return;
        setLastScannedText(decodedText);
        await stopScanner();
        setIsScanning(false);
        const result = validateHospitalQR(decodedText);
        setScanResult(result);
        if (!result.valid) {
          toast.error(result.errorMessage);
        } else {
          processScannedQR(decodedText, mode);
        }
      };

      try {
        await scanner.start({ facingMode: "environment" }, qrConfig, onScan, () => {});
      } catch (firstErr) {
        // Fallback to user-facing / default camera (e.g. laptop webcams)
        await scanner.start({ facingMode: "user" }, qrConfig, onScan, () => {});
      }
    } catch (err: any) {
      setIsScanning(false);
      const msg = String(err?.message || err);
      if (msg.includes("NotAllowedError") || msg.includes("Permission denied")) {
        setPermissionError("Camera permission denied. Please allow camera access in browser settings.");
      } else if (msg.includes("NotFoundError") || msg.includes("Requested device not found")) {
        setPermissionError("No camera hardware detected. Upload a QR image or select a checkpoint below.");
      } else {
        setPermissionError("Camera stream unavailable. Upload a QR image or select a checkpoint below.");
      }
    }
  };

  const handleFileUpload = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;

    try {
      await stopScanner();
      let scanner = html5QrcodeRef.current;
      if (!scanner) {
        scanner = new Html5Qrcode(readerId, {
          formatsToSupport: [Html5QrcodeSupportedFormats.QR_CODE],
          verbose: false,
        });
        html5QrcodeRef.current = scanner;
      }
      const decodedText = await scanner.scanFile(file, true);
      const result = validateHospitalQR(decodedText);
      setScanResult(result);
      if (!result.valid) {
        toast.error(result.errorMessage);
      } else {
        processScannedQR(decodedText, mode);
      }
    } catch (err) {
      toast.error("Could not read a valid hospital QR code from this image.");
    }
  };

  useEffect(() => {
    if (open) {
      startScanner();
    } else {
      stopScanner();
      setScanResult(null);
      setLastScannedText(null);
      setPermissionError(null);
    }
    return () => {
      stopScanner();
    };
  }, [open]);

  const handleSimulatedScan = (cp: HospitalCheckpoint) => {
    const payload = createCheckpointQRPayload(cp);
    setLastScannedText(payload);
    const result = validateHospitalQR(payload);
    setScanResult(result);
    if (result.valid) {
      processScannedQR(payload, mode);
      onOpenChange(false);
    }
  };

  const filteredCheckpoints = checkpoints.filter((cp) => cp.floor === activeFloorTab);

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-md rounded-2xl p-5 border border-slate-200 bg-white">
        <DialogHeader className="pb-3 border-b">
          <div className="flex items-center justify-between">
            <DialogTitle className="text-lg font-bold text-slate-900 flex items-center gap-2">
              <QrCode className="size-5 text-blue-600" /> Real-Time Hospital QR Scanner
            </DialogTitle>
          </div>
          <DialogDescription className="text-xs text-slate-500">
            Scan any official hospital checkpoint QR to set your current location or navigation destination.
          </DialogDescription>
        </DialogHeader>

        {/* Mode Switcher */}
        <div className="flex bg-slate-100 p-1 rounded-xl gap-1">
          <button
            type="button"
            className={`flex-1 py-1.5 text-xs font-semibold rounded-lg transition-all ${
              mode === "position"
                ? "bg-white text-blue-700 shadow-xs"
                : "text-slate-600 hover:text-slate-900"
            }`}
            onClick={() => setMode("position")}
          >
            📍 Set Current Location
          </button>
          <button
            type="button"
            className={`flex-1 py-1.5 text-xs font-semibold rounded-lg transition-all ${
              mode === "destination"
                ? "bg-white text-blue-700 shadow-xs"
                : "text-slate-600 hover:text-slate-900"
            }`}
            onClick={() => setMode("destination")}
          >
            🎯 Scan Destination
          </button>
        </div>

        {/* Live Camera Scanner Container */}
        <div className="relative overflow-hidden rounded-2xl border-2 border-slate-800 bg-slate-950 p-2 min-h-[250px] grid place-items-center">
          <div id={readerId} className="w-full h-full rounded-xl overflow-hidden" />

          {/* Continuous Scanning Target Frame */}
          {isScanning && (
            <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center">
              <div className="size-48 rounded-2xl border-2 border-blue-500/80 shadow-[0_0_25px_rgba(59,130,246,0.5)] relative">
                <div className="absolute top-0 left-0 size-4 border-t-4 border-l-4 border-blue-500 rounded-tl-lg" />
                <div className="absolute top-0 right-0 size-4 border-t-4 border-r-4 border-blue-500 rounded-tr-lg" />
                <div className="absolute bottom-0 left-0 size-4 border-b-4 border-l-4 border-blue-500 rounded-bl-lg" />
                <div className="absolute bottom-0 right-0 size-4 border-b-4 border-r-4 border-blue-500 rounded-br-lg" />
                <div className="absolute inset-x-2 top-1/2 h-0.5 bg-gradient-to-r from-transparent via-blue-400 to-transparent animate-pulse" />
              </div>
              <p className="mt-3 text-[11px] font-medium text-blue-300 bg-slate-900/80 px-3 py-1 rounded-full border border-blue-500/30">
                Point camera at hospital checkpoint QR...
              </p>
            </div>
          )}

          {/* Camera Permission / Unavailable Error Overlay */}
          {permissionError && (
            <div className="absolute inset-0 bg-slate-900/95 p-4 flex flex-col items-center justify-center text-center">
              <AlertTriangle className="size-10 text-amber-400 mb-2" />
              <h4 className="text-sm font-bold text-white mb-1">Camera Notice</h4>
              <p className="text-xs text-slate-300 mb-4 max-w-xs">{permissionError}</p>
              <div className="flex items-center gap-2">
                <Button size="sm" variant="secondary" onClick={startScanner} className="text-xs gap-1.5">
                  <RefreshCw className="size-3.5" /> Retry Camera
                </Button>
                <Button size="sm" variant="outline" onClick={() => fileInputRef.current?.click()} className="text-xs gap-1.5 bg-white text-slate-800 hover:bg-slate-100">
                  <QrCode className="size-3.5" /> Upload QR Image
                </Button>
              </div>
            </div>
          )}

          <input
            type="file"
            ref={fileInputRef}
            onChange={handleFileUpload}
            accept="image/*"
            className="hidden"
          />

          {/* Scanned Checkpoint Result Display */}
          {scanResult && (
            <div className="absolute inset-0 bg-slate-900/95 p-4 flex flex-col items-center justify-center text-center">
              {scanResult.valid ? (
                <div className="w-full max-w-xs bg-white rounded-2xl p-4 shadow-xl text-left border border-blue-100">
                  <div className="flex items-center justify-between border-b pb-2 mb-2">
                    <span className="text-[11px] font-extrabold uppercase text-blue-600 tracking-wider flex items-center gap-1">
                      <CheckCircle2 className="size-3.5 text-emerald-600" /> Current Location Updated
                    </span>
                    <Badge variant="outline" className="text-[10px] bg-blue-50 text-blue-700 font-bold">
                      Floor {scanResult.checkpoint.floor}
                    </Badge>
                  </div>

                  <h4 className="text-base font-extrabold text-slate-900 flex items-center gap-1.5">
                    📍 {scanResult.checkpoint.name}
                  </h4>
                  <p className="text-xs text-slate-600 font-medium mt-1">
                    {scanResult.checkpoint.department}
                  </p>

                  <div className="mt-3 bg-slate-50 p-2.5 rounded-xl border border-slate-200 text-[11px] flex justify-between items-center">
                    <span className="text-slate-500 font-medium">Checkpoint ID:</span>
                    <code className="font-mono font-bold text-slate-800 bg-slate-200/70 px-1.5 py-0.5 rounded">
                      {scanResult.checkpoint.checkpointId}
                    </code>
                  </div>

                  <div className="mt-4 flex gap-2">
                    <Button
                      size="sm"
                      className="flex-1 text-xs font-bold bg-blue-600 hover:bg-blue-700"
                      onClick={() => onOpenChange(false)}
                    >
                      Confirm Location
                    </Button>
                    <Button
                      size="sm"
                      variant="outline"
                      className="text-xs"
                      onClick={startScanner}
                    >
                      <RefreshCw className="size-3.5" /> Rescan
                    </Button>
                  </div>
                </div>
              ) : (
                <div className="w-full max-w-xs bg-white rounded-2xl p-4 shadow-xl text-center border border-rose-200">
                  <AlertTriangle className="size-8 text-rose-500 mx-auto mb-2" />
                  <h4 className="text-sm font-extrabold text-slate-900 mb-1">{scanResult.errorMessage}</h4>
                  <p className="text-xs text-slate-500 mb-4">
                    Scanned code is not a valid LifeCare Hospital checkpoint.
                  </p>
                  <Button size="sm" variant="default" onClick={startScanner} className="w-full text-xs gap-1.5">
                    <RefreshCw className="size-3.5" /> Try Scanning Again
                  </Button>
                </div>
              )}
            </div>
          )}
        </div>

        {/* Tap to test position without camera (All 30 Checkpoints) */}
        <div>
          <div className="flex items-center justify-between mb-2">
            <span className="text-xs font-bold text-slate-700 flex items-center gap-1.5">
              <Sparkles className="size-3.5 text-blue-600" /> Tap to test position without camera
            </span>
            <span className="text-[10px] text-slate-400">All 30 Checkpoints</span>
          </div>

          {/* Floor selector tabs for testing grid */}
          <div className="flex gap-1 mb-2 bg-slate-100 p-0.5 rounded-lg text-[11px]">
            {[
              { id: "G", label: "Ground (11)" },
              { id: "F1", label: "Floor 1 (5)" },
              { id: "F2", label: "Floor 2 (9)" },
              { id: "F3", label: "Floor 3 (5)" },
            ].map((tab) => (
              <button
                key={tab.id}
                type="button"
                className={`flex-1 py-1 rounded-md font-semibold transition-all ${
                  activeFloorTab === tab.id
                    ? "bg-white text-blue-700 shadow-2xs"
                    : "text-slate-500 hover:text-slate-800"
                }`}
                onClick={() => setActiveFloorTab(tab.id)}
              >
                {tab.label}
              </button>
            ))}
          </div>

          {/* Floor checkpoints list */}
          <div className="grid grid-cols-2 gap-1.5 max-h-36 overflow-y-auto pr-1">
            {filteredCheckpoints.map((cp) => (
              <button
                key={cp.checkpointId}
                type="button"
                className="text-left bg-slate-50 hover:bg-blue-50 border border-slate-200 hover:border-blue-300 p-2 rounded-xl transition-all group"
                onClick={() => handleSimulatedScan(cp)}
              >
                <div className="text-xs font-semibold text-slate-800 truncate group-hover:text-blue-900">
                  {cp.name}
                </div>
                <div className="text-[10px] text-slate-400 truncate">
                  {cp.department} · {cp.checkpointId}
                </div>
              </button>
            ))}
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}
