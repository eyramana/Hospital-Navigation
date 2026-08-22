import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { CalendarDays, Navigation } from "lucide-react";
import { AppShell, PageHeader } from "@/components/hospinav/AppShell";
import { AccessDeniedPage } from "@/components/hospinav/AccessDeniedPage";
import { DEPARTMENTS, DOCTORS, floorLabel } from "@/lib/hospital/data";
import { NODES } from "@/lib/hospital/graph";
import { useHospinav } from "@/lib/hospital/store";
import { hasPermission } from "@/lib/hospital/permissions";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";

export const Route = createFileRoute("/appointments")({
  head: () => ({
    meta: [
      { title: "My Visits — Appointments & Check-in | Hospinav" },
      {
        name: "description",
        content:
          "See today's hospital appointments with doctor, room and time, then navigate indoors to the consultation room.",
      },
      { property: "og:title", content: "My Visits | Hospinav" },
      {
        property: "og:description",
        content: "Appointments with room-level indoor directions inside the hospital.",
      },
    ],
  }),
  component: AppointmentsPage,
});

function AppointmentsPage() {
  const { user, appointments, startNavigation } = useHospinav();
  const navigate = useNavigate();

  if (user && !hasPermission(user.role, "view_my_visits")) {
    return (
      <AccessDeniedPage
        title="Visits Access Restricted"
        message="My Visits is for patient appointment history only. Doctor schedules can be viewed under the Doctors Directory."
      />
    );
  }

  const mine = user ? appointments.filter((a) => a.patientEmail === user.email) : [];


  return (
    <AppShell>
      <div className="mx-auto w-full max-w-4xl px-3 py-5 sm:px-5">
        <PageHeader title="My visits" subtitle="Appointments linked to your Hospinav profile." />

        {!user && (
          <div className="rounded-2xl border bg-card p-6 text-center">
            <p className="text-sm text-muted-foreground">Sign in to see your appointments.</p>
            <Button asChild className="mt-3">
              <Link to="/login">Sign in</Link>
            </Button>
          </div>
        )}

        {user && mine.length === 0 && (
          <div className="rounded-2xl border bg-card p-6 text-center text-sm text-muted-foreground">
            No appointments for this profile. Try the patient demo account.
          </div>
        )}

        <div className="space-y-3">
          {mine.map((a) => {
            const doc = DOCTORS.find((d) => d.id === a.doctorId)!;
            const dept = DEPARTMENTS.find((d) => d.id === doc.departmentId)!;
            const roomNode = `r-${doc.floorId}-${dept.spaceId}-${doc.room}`;
            const target = NODES.has(roomNode) ? roomNode : `n-${dept.floorId}-${dept.spaceId}`;
            return (
              <div key={a.id} className="rounded-2xl border bg-card p-4">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <p className="font-semibold">{doc.name}</p>
                    <p className="text-xs text-muted-foreground">
                      {dept.name} · Room {a.room} · {floorLabel(doc.floorId)}
                    </p>
                  </div>
                  <Badge variant="secondary" className="gap-1">
                    <CalendarDays className="size-3" /> {a.date}, {a.time}
                  </Badge>
                </div>
                <Button
                  size="sm"
                  className="mt-3"
                  onClick={() => {
                    startNavigation(target);
                    navigate({ to: "/" });
                  }}
                >
                  <Navigation className="size-4" /> Navigate to appointment
                </Button>
              </div>
            );
          })}
        </div>
      </div>
    </AppShell>
  );
}
