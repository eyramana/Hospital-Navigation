import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { QrCode, ScanLine } from "lucide-react";
import { toast } from "sonner";
import { AppShell, PageHeader } from "@/components/hospinav/AppShell";
import { QR_POINTS } from "@/lib/hospital/data";
import { NODES } from "@/lib/hospital/graph";
import { useHospinav } from "@/lib/hospital/store";
import { Button } from "@/components/ui/button";

export const Route = createFileRoute("/scan")({
  head: () => ({
    meta: [
      { title: "Scan QR Point — Set Your Location | Hospinav" },
      {
        name: "description",
        content:
          "Scan a hospital QR checkpoint to instantly set your indoor position and re-route from where you are standing.",
      },
      { property: "og:title", content: "Scan QR Point | Hospinav" },
      {
        property: "og:description",
        content: "Set your indoor position from any hospital QR checkpoint.",
      },
    ],
  }),
  component: ScanPage,
});

function ScanPage() {
  const { setCurrentNode, setActiveFloorId } = useHospinav();
  const navigate = useNavigate();

  return (
    <AppShell>
      <div className="mx-auto w-full max-w-3xl px-3 py-5 sm:px-5">
        <PageHeader
          title="Scan a QR checkpoint"
          subtitle="Hospinav uses QR checkpoints instead of GPS — indoor positioning that actually works."
        />

        <div className="mb-5 grid place-items-center rounded-2xl border bg-card p-10">
          <div className="relative grid size-40 place-items-center rounded-2xl border-2 border-dashed">
            <QrCode className="size-16 text-muted-foreground" />
            <ScanLine className="absolute inset-x-4 top-1/2 h-1 w-32 text-primary" />
          </div>
          <p className="mt-4 text-center text-xs text-muted-foreground">
            Camera scanning is simulated in this prototype. Pick a checkpoint below.
          </p>
        </div>

        <div className="grid gap-2 sm:grid-cols-2">
          {QR_POINTS.map((p) => (
            <Button
              key={p.code}
              variant="secondary"
              className="h-auto justify-start py-3 text-left"
              onClick={() => {
                setCurrentNode(p.nodeId);
                const n = NODES.get(p.nodeId);
                if (n) setActiveFloorId(n.floorId);
                toast.success("Location updated", { description: p.label });
                navigate({ to: "/" });
              }}
            >
              <QrCode className="size-4" />
              <span>
                <span className="block text-sm font-medium">{p.label}</span>
                <span className="block text-[11px] text-muted-foreground">{p.code}</span>
              </span>
            </Button>
          ))}
        </div>
      </div>
    </AppShell>
  );
}
