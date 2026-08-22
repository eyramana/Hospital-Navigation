import { useState, useEffect } from "react";
import QRCode from "qrcode";
import { Download, Printer, QrCode, ShieldCheck, Layers, FileDown } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import {
  getAllCheckpoints,
  createCheckpointQRPayload,
  type HospitalCheckpoint,
} from "@/lib/hospital/qrRegistry";

interface GeneratedQRItem {
  checkpoint: HospitalCheckpoint;
  dataUrl: string;
  payloadString: string;
}

export function QrGeneratorAdmin() {
  const checkpoints = getAllCheckpoints();
  const [floorFilter, setFloorFilter] = useState<string>("ALL");
  const [qrItems, setQrItems] = useState<GeneratedQRItem[]>([]);
  const [isGeneratingAll, setIsGeneratingAll] = useState<boolean>(true);

  // Pre-generate data URLs for all 30 QR codes
  useEffect(() => {
    let isMounted = true;
    const generateAll = async () => {
      setIsGeneratingAll(true);
      const list: GeneratedQRItem[] = [];
      for (const cp of checkpoints) {
        const payloadString = createCheckpointQRPayload(cp);
        try {
          const dataUrl = await QRCode.toDataURL(payloadString, {
            width: 280,
            margin: 2,
            color: { dark: "#0f172a", light: "#ffffff" },
            errorCorrectionLevel: "H",
          });
          list.push({ checkpoint: cp, dataUrl, payloadString });
        } catch (err) {
          console.error("Failed to generate QR for", cp.checkpointId, err);
        }
      }
      if (isMounted) {
        setQrItems(list);
        setIsGeneratingAll(false);
      }
    };
    generateAll();
    return () => {
      isMounted = false;
    };
  }, []);

  const filteredItems = qrItems.filter((item) => {
    if (floorFilter === "ALL") return true;
    return item.checkpoint.floor === floorFilter;
  });

  const handleDownloadSingle = (item: GeneratedQRItem) => {
    const a = document.createElement("a");
    a.href = item.dataUrl;
    a.download = `Hospital_QR_${item.checkpoint.checkpointId}.png`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    toast.success(`Downloaded ${item.checkpoint.checkpointId}.png`);
  };

  const handleDownloadAll = async () => {
    toast.info("Downloading all 30 QR code PNG files...");
    for (let i = 0; i < qrItems.length; i++) {
      const item = qrItems[i]!;
      const a = document.createElement("a");
      a.href = item.dataUrl;
      a.download = `Hospital_QR_${item.checkpoint.checkpointId}.png`;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      // Small pause between downloads to prevent browser pop-up blocking
      await new Promise((r) => setTimeout(r, 120));
    }
    toast.success("All 30 QR codes downloaded successfully!");
  };

  const handlePrintSheet = () => {
    const win = window.open("", "_blank");
    if (!win) {
      toast.error("Please allow popups to open the print sheet.");
      return;
    }

    const cardsHtml = qrItems
      .map(
        (item) => `
      <div class="card">
        <div class="header">✦ LifeCare Hospital Checkpoint</div>
        <div class="qr-box">
          <img src="${item.dataUrl}" alt="${item.checkpoint.name}" />
        </div>
        <div class="title">${item.checkpoint.name}</div>
        <div class="dept">${item.checkpoint.department}</div>
        <div class="floor-badge">Floor ${item.checkpoint.floor} · Block ${item.checkpoint.block}</div>
        <div class="id-tag">ID: ${item.checkpoint.checkpointId}</div>
      </div>
    `,
      )
      .join("");

    win.document.write(`
      <!DOCTYPE html>
      <html>
        <head>
          <title>LifeCare Hospital — Official 30 Checkpoint QR Sheet</title>
          <style>
            @page { size: A4 portrait; margin: 12mm; }
            body { font-family: system-ui, -apple-system, sans-serif; background: #fff; margin: 0; padding: 0; color: #0f172a; }
            .sheet-title { text-align: center; margin-bottom: 16px; border-bottom: 2px solid #0284c7; padding-bottom: 10px; }
            .sheet-title h1 { margin: 0; font-size: 22px; color: #0284c7; font-weight: 800; }
            .sheet-title p { margin: 4px 0 0; font-size: 12px; color: #64748b; }
            .grid { display: grid; grid-template-columns: repeat(3, 1fr); gap: 12px; page-break-inside: auto; }
            .card { border: 2px solid #0284c7; border-radius: 12px; padding: 12px; text-align: center; background: #fff; page-break-inside: avoid; display: flex; flex-direction: column; align-items: center; justify-content: space-between; }
            .header { font-size: 9px; font-weight: 800; color: #0284c7; text-transform: uppercase; letter-spacing: 0.5px; margin-bottom: 6px; }
            .qr-box img { width: 140px; height: 140px; display: block; margin: 0 auto; }
            .title { font-size: 13px; font-weight: 700; color: #0f172a; margin-top: 6px; line-height: 1.2; }
            .dept { font-size: 11px; color: #475569; margin-top: 2px; }
            .floor-badge { font-size: 10px; font-weight: 600; background: #e0f2fe; color: #0369a1; padding: 2px 8px; border-radius: 99px; margin-top: 6px; display: inline-block; }
            .id-tag { font-family: monospace; font-size: 10px; font-weight: 700; background: #f1f5f9; color: #334155; padding: 2px 6px; border-radius: 4px; margin-top: 4px; }
          </style>
        </head>
        <body>
          <div class="sheet-title">
            <h1>LifeCare Multispeciality Hospital — Indoor QR Checkpoints</h1>
            <p>Official deployment sheet with 30 physical location QR codes (HavNav Real-Time Positioning)</p>
          </div>
          <div class="grid">
            ${cardsHtml}
          </div>
          <script>
            window.onload = function() { window.print(); };
          </script>
        </body>
      </html>
    `);
    win.document.close();
  };

  return (
    <div className="rounded-2xl border border-slate-200 bg-card p-5 shadow-xs">
      {/* Header Bar */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b">
        <div>
          <h3 className="text-lg font-extrabold text-slate-900 flex items-center gap-2">
            <QrCode className="size-5 text-blue-600" /> Hospital QR Code Checkpoint Directory (30 Checkpoints)
          </h3>
          <p className="text-xs text-slate-500 mt-0.5">
            Single source of truth for all 30 indoor positioning QR checkpoints. Preview, batch download, or print physical deployment sheets.
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2 shrink-0">
          <Badge variant="outline" className="bg-blue-50 text-blue-700 border-blue-200 gap-1 text-xs py-1">
            <ShieldCheck className="size-3.5 text-blue-600" /> Admin Restricted
          </Badge>
          <Button
            size="sm"
            variant="default"
            onClick={handleDownloadAll}
            disabled={isGeneratingAll}
            className="text-xs font-bold gap-1.5 shadow-xs bg-blue-600 hover:bg-blue-700"
          >
            <FileDown className="size-4" /> Download All QR Codes
          </Button>
          <Button
            size="sm"
            variant="outline"
            onClick={handlePrintSheet}
            disabled={isGeneratingAll}
            className="text-xs font-bold gap-1.5 border-slate-300"
          >
            <Printer className="size-4" /> Print QR Sheet
          </Button>
        </div>
      </div>

      {/* Floor Filter Bar */}
      <div className="mt-4 flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-1 bg-slate-100 p-1 rounded-xl">
          {[
            { id: "ALL", label: "All (30)" },
            { id: "G", label: "Ground Floor (11)" },
            { id: "F1", label: "Floor 1 (5)" },
            { id: "F2", label: "Floor 2 (9)" },
            { id: "F3", label: "Floor 3 (5)" },
          ].map((f) => (
            <button
              key={f.id}
              type="button"
              className={`px-3 py-1.5 text-xs font-semibold rounded-lg transition-all ${
                floorFilter === f.id
                  ? "bg-white text-blue-700 shadow-xs"
                  : "text-slate-600 hover:text-slate-900"
              }`}
              onClick={() => setFloorFilter(f.id)}
            >
              {f.label}
            </button>
          ))}
        </div>

        <span className="text-xs text-slate-500 font-medium">
          Showing <strong className="text-slate-800">{filteredItems.length}</strong> of 30 checkpoints
        </span>
      </div>

      {/* 30 QR Codes Clean Grid */}
      {isGeneratingAll ? (
        <div className="py-16 text-center text-slate-400 text-sm flex flex-col items-center justify-center gap-2">
          <div className="size-8 rounded-full border-2 border-blue-600 border-t-transparent animate-spin" />
          Generating high-resolution QR codes for 30 checkpoints...
        </div>
      ) : (
        <div className="mt-5 grid gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
          {filteredItems.map((item) => (
            <div
              key={item.checkpoint.checkpointId}
              className="group flex flex-col items-center justify-between rounded-2xl border border-slate-200 bg-white p-4 text-center shadow-2xs hover:border-blue-300 hover:shadow-sm transition-all"
            >
              <div className="w-full">
                {/* Floor Badge & ID Header */}
                <div className="flex items-center justify-between gap-1 w-full mb-3">
                  <Badge variant="secondary" className="text-[10px] bg-blue-50 text-blue-700 font-bold border border-blue-100">
                    Floor {item.checkpoint.floor}
                  </Badge>
                  <code className="text-[10px] font-mono font-bold bg-slate-100 text-slate-700 px-1.5 py-0.5 rounded">
                    {item.checkpoint.checkpointId}
                  </code>
                </div>

                {/* Rendered QR Code */}
                <div className="p-3 bg-white border border-slate-200 rounded-xl inline-block shadow-2xs group-hover:border-blue-400 transition-colors">
                  <img
                    src={item.dataUrl}
                    alt={item.checkpoint.name}
                    className="size-36 object-contain mx-auto"
                  />
                </div>

                {/* Checkpoint Details */}
                <h4 className="mt-3 text-sm font-bold text-slate-900 line-clamp-1 leading-snug">
                  {item.checkpoint.name}
                </h4>
                <p className="text-xs text-slate-500 font-medium line-clamp-1 mt-0.5">
                  {item.checkpoint.department}
                </p>
              </div>

              {/* Individual Download Button */}
              <Button
                size="sm"
                variant="outline"
                onClick={() => handleDownloadSingle(item)}
                className="mt-4 w-full text-xs font-semibold gap-1.5 border-slate-200 hover:bg-blue-50 hover:text-blue-700 hover:border-blue-200"
              >
                <Download className="size-3.5" /> Download QR
              </Button>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
