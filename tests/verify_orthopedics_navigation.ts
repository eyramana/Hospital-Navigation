import { computeRoute, NODES, GRAPH } from "../frontend/src/lib/hospital/graph";

function assert(condition: boolean, message: string) {
  if (!condition) {
    console.error(`[FAIL] ${message}`);
    process.exit(1);
  }
  console.log(`[PASS] ${message}`);
}

console.log("=================================================");
console.log("   HAV NAV ORTHOPEDICS NAVIGATION TEST SUITE     ");
console.log("=================================================");

const destId = "n-F1-orthopedics";
const destNode = NODES.get(destId);
assert(Boolean(destNode), `Destination node "${destId}" exists in hospital graph`);

// Test 1: Navigation from Main Entrance across all preferences
const mainEntranceId = "n-G-main-entrance";
const mainEntranceNode = NODES.get(mainEntranceId);
assert(Boolean(mainEntranceNode), `Main Entrance node exists`);

for (const pref of ["fastest", "wheelchair", "prefer-lifts", "avoid-stairs", "elder"] as const) {
  console.log(`\n--- Testing preference: ${pref} ---`);
  const route = computeRoute(mainEntranceId, destId, { preference: pref });
  assert(Boolean(route), `Route successfully calculated for preference: ${pref}`);
  assert(route!.nodes[0]!.id === mainEntranceId, `Starts at Main Entrance`);
  assert(route!.nodes[route!.nodes.length - 1]!.id === destId, `Ends at Orthopedics`);

  // Verify that it uses the lift and does NOT use stairs
  const usesLift = route!.edges.some((e) => e.type === "vertical" && !e.stairs);
  const usesStairs = route!.edges.some((e) => e.stairs);

  assert(usesLift, `Route uses elevator (Lift) to travel to Level 1`);
  assert(!usesStairs, `Route does NOT use stairs`);

  // Verify the route initially heads EAST towards the lift, NOT WEST (opposite)
  // Main Entrance is at x=130. Next node in corridor must be cn-G-1 (x=190) or towards the lift, NOT cn-G-0 (x=90)
  const secondNode = route!.nodes[1]!;
  assert(secondNode.x > mainEntranceNode!.x, `Initial trajectory heads EAST towards elevator at (${secondNode.x}, ${secondNode.y}), NOT opposite (West)`);

  // Verify turn-by-turn steps mention Lift A
  const liftStep = route!.steps.find((s) => s.text.includes("Take Lift"));
  assert(Boolean(liftStep), `Step instructions explicitly guide the user to take the lift: "${liftStep?.text}"`);
}

// Test 2: Multi-origin Ground Floor navigation to Orthopedics
console.log("\n--- Testing All Ground Floor Origins to Orthopedics ---");
const groundOrigins = [
  { id: "n-G-drop-off-zone", name: "Drop-Off Zone" },
  { id: "n-G-accessible-parking", name: "Accessible Parking" },
  { id: "n-G-car-parking-a", name: "Visitor Parking A" },
  { id: "n-G-reception", name: "Central Reception" },
  { id: "n-G-pharmacy", name: "Pharmacy" },
  { id: "n-G-emergency-dept", name: "Emergency Department" },
  { id: "n-G-radiology", name: "Radiology" },
  { id: "n-G-laboratory", name: "Laboratory" }
];

for (const origin of groundOrigins) {
  const route = computeRoute(origin.id, destId, { preference: "fastest" });
  assert(Boolean(route), `Route from ${origin.name} (${origin.id}) computed`);
  const usesLift = route!.edges.some((e) => e.type === "vertical" && !e.stairs);
  const usesStairs = route!.edges.some((e) => e.stairs);
  assert(usesLift, `${origin.name} routes through elevator to Level 1`);
  assert(!usesStairs, `${origin.name} routes without stairs`);
  console.log(`  -> ${origin.name} -> Orthopedics: ${route!.distance}m via ${route!.liftCount} elevator(s)`);
}

console.log("\n=================================================");
console.log("ALL ORTHOPEDICS NAVIGATION TESTS PASSED PERFECTLY!");
console.log("=================================================");
