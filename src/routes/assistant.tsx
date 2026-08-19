import { useState } from "react";
import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { Send, Sparkles } from "lucide-react";
import { AppShell, PageHeader } from "@/components/hospinav/AppShell";
import { DEPARTMENTS, floorLabel, searchHospital } from "@/lib/hospital/data";
import { useHospinav } from "@/lib/hospital/store";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

export const Route = createFileRoute("/assistant")({
  head: () => ({
    meta: [
      { title: "Ask Hospinav — Guided Indoor Assistant | Hospinav" },
      {
        name: "description",
        content:
          "Ask in plain language where to go — Hospinav understands symptoms, services and facilities and routes you to the right department.",
      },
      { property: "og:title", content: "Ask Hospinav | Hospinav" },
      {
        property: "og:description",
        content: "Plain-language indoor guidance to the right department or facility.",
      },
    ],
  }),
  component: AssistantPage,
});

const SYMPTOMS: { keys: string[]; deptId: string }[] = [
  { keys: ["chest", "heart", "palpitation", "bp", "cardiac"], deptId: "cardiology" },
  { keys: ["head", "migraine", "seizure", "nerve", "stroke"], deptId: "neurology" },
  { keys: ["bone", "fracture", "knee", "back pain", "joint"], deptId: "orthopedics" },
  { keys: ["fever", "cold", "cough", "infection", "general"], deptId: "general-medicine" },
  { keys: ["skin", "rash", "acne", "hair"], deptId: "dermatology" },
  { keys: ["child", "baby", "kid", "vaccine"], deptId: "pediatrics" },
  { keys: ["pregnan", "maternity", "gyn"], deptId: "obgyn" },
  { keys: ["accident", "emergency", "bleeding", "urgent"], deptId: "emergency" },
];

interface Msg {
  role: "user" | "bot";
  text: string;
  nodeId?: string;
}

const QUICK = ["I have chest pain", "Where is the pharmacy?", "Nearest restroom", "Blood test"];

function answer(q: string): Msg {
  const lower = q.toLowerCase();
  const match = SYMPTOMS.find((s) => s.keys.some((k) => lower.includes(k)));
  if (match) {
    const dept = DEPARTMENTS.find((d) => d.id === match.deptId)!;
    return {
      role: "bot",
      text: `Based on what you described, head to ${dept.name} — ${floorLabel(dept.floorId)}, Block ${dept.block}, rooms ${dept.roomRange}. Currently ${dept.availableDoctors} doctors in and ${dept.queue} people waiting.`,
      nodeId: `n-${dept.floorId}-${dept.spaceId}`,
    };
  }
  const hit = searchHospital(q, 1)[0];
  if (hit) {
    return {
      role: "bot",
      text: `${hit.name} is on ${floorLabel(hit.floorId)}, Block ${hit.block}${hit.subtitle ? ` (${hit.subtitle})` : ""}. I can guide you there step by step.`,
      nodeId: hit.nodeId,
    };
  }
  return {
    role: "bot",
    text: "I couldn't match that yet. Try a department, doctor name, room number, symptom or facility like 'pharmacy', 'MRI' or 'blood test'.",
  };
}

function AssistantPage() {
  const { startNavigation } = useHospinav();
  const navigate = useNavigate();
  const [input, setInput] = useState("");
  const [messages, setMessages] = useState<Msg[]>([
    {
      role: "bot",
      text: "Hi! Tell me your symptom, a doctor, a room number or a facility and I'll guide you there inside the hospital.",
    },
  ]);

  const send = (text: string) => {
    if (!text.trim()) return;
    setMessages((m) => [...m, { role: "user", text }, answer(text)]);
    setInput("");
  };

  return (
    <AppShell>
      <div className="mx-auto flex w-full max-w-3xl flex-col px-3 py-5 sm:px-5">
        <PageHeader title="Ask Hospinav" subtitle="Plain-language guidance to the right place." />

        <div className="space-y-3 rounded-2xl border bg-card p-4">
          {messages.map((m, i) => (
            <div
              key={i}
              className={m.role === "user" ? "flex justify-end" : "flex items-start gap-2"}
            >
              {m.role === "bot" && <Sparkles className="mt-2 size-4 shrink-0 text-primary" />}
              <div
                className={
                  m.role === "user"
                    ? "max-w-[80%] rounded-2xl bg-primary px-3 py-2 text-sm text-primary-foreground"
                    : "max-w-[85%] rounded-2xl bg-muted px-3 py-2 text-sm"
                }
              >
                <p>{m.text}</p>
                {m.nodeId && (
                  <Button
                    size="sm"
                    className="mt-2"
                    onClick={() => {
                      startNavigation(m.nodeId!);
                      navigate({ to: "/" });
                    }}
                  >
                    Take me there
                  </Button>
                )}
              </div>
            </div>
          ))}
        </div>

        <div className="mt-3 flex flex-wrap gap-2">
          {QUICK.map((q) => (
            <Button key={q} size="sm" variant="secondary" onClick={() => send(q)}>
              {q}
            </Button>
          ))}
        </div>

        <form
          className="mt-3 flex gap-2"
          onSubmit={(e) => {
            e.preventDefault();
            send(input);
          }}
        >
          <Input
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder="e.g. I have a fever and need a blood test"
          />
          <Button type="submit" size="icon" aria-label="Send">
            <Send className="size-4" />
          </Button>
        </form>
      </div>
    </AppShell>
  );
}
