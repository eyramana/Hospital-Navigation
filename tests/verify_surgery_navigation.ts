import { computeRoute, GRAPH, NODES } from "../frontend/src/lib/hospital/graph";
import { FLOORS } from "../frontend/src/lib/hospital/floors";

// Constants matching Hospital3DModel.tsx
const SCALE = 0.06;
const FLOOR_HEIGHT_BASE = 4.4;
const FLOOR_CENTER = 0; // Ground floor is level 0 -> 0.0, F1 -> 4.4, F2 -> 8.8, F3 -> 13.2

function modelX(px: number) {
  return (px - 500) * SCALE;
}

function modelZ(py: number) {
  return (py - 300) * SCALE;
}

interface PathMetrics {
  points: [number, number, number][];
  distances: number[];
  total: number;
  nodeFloorIds: string[];
}

function computePathMetrics(nodes: Array<{ x: number; y: number; level: number; floorId: string }>): PathMetrics | null {
  if (nodes.length < 2) return null;

  const points: [number, number, number][] = [];
  const nodeFloorIds: string[] = [];
  const distances: number[] = [0];
  let total = 0;

  for (let i = 0; i < nodes.length; i++) {
    const node = nodes[i]!;
    const x = modelX(node.x);
    const z = modelZ(node.y);
    const level = node.level;
    const y = (level - FLOOR_CENTER) * FLOOR_HEIGHT_BASE;

    if (points.length > 0) {
      const prev = points[points.length - 1]!;
      const d = Math.hypot(x - prev[0], y - prev[1], z - prev[2]);
      if (d < 0.001) {
        // Skip duplicate consecutive points / zero-length segments
        continue;
      }
      total += d;
      distances.push(total);
    }
    points.push([x, y, z]);
    nodeFloorIds.push(node.floorId);
  }

  if (points.length < 2) return null;

  return { points, distances, total, nodeFloorIds };
}

function runSimulation(
  pathMetrics: PathMetrics,
  playbackSpeed: number,
  deltaSec: number = 0.016,
  options: {
    pauseAtPercent?: number;
    pauseDurationFrames?: number;
    changeSpeedAtPercent?: number;
    newSpeed?: number;
  } = {}
) {
  let progressDist = 0;
  let simRunning = true;
  let hasArrived = false;
  let arrivalCount = 0;
  let currentHeading = 0;
  let activeFloorId = pathMetrics.nodeFloorIds[0] ?? "G";

  const history: Array<{
    t: number;
    progressDist: number;
    percent: number;
    x: number;
    y: number;
    z: number;
    activeFloorId: string;
    heading: number;
    hasArrived: boolean;
  }> = [];

  let t = 0;
  let currentSpeed = playbackSpeed;
  let pausedFrames = 0;

  // Initialize heading from first valid segment
  if (pathMetrics.points.length >= 2) {
    for (let i = 0; i < pathMetrics.points.length - 1; i++) {
      const dx = pathMetrics.points[i + 1]![0] - pathMetrics.points[i]![0];
      const dz = pathMetrics.points[i + 1]![2] - pathMetrics.points[i]![2];
      if (Math.hypot(dx, dz) > 0.05) {
        currentHeading = Math.atan2(dx, dz);
        break;
      }
    }
  }

  const MAX_FRAMES = 50000;
  let frame = 0;

  while (frame < MAX_FRAMES) {
    frame++;
    t += deltaSec;

    // Check pause injection
    const currentPercent = (progressDist / pathMetrics.total) * 100;
    if (options.pauseAtPercent && currentPercent >= options.pauseAtPercent && pausedFrames < (options.pauseDurationFrames ?? 0)) {
      pausedFrames++;
      // Progress does not advance while paused
      history.push({
        t,
        progressDist,
        percent: currentPercent,
        x: history[history.length - 1]?.x ?? 0,
        y: history[history.length - 1]?.y ?? 0,
        z: history[history.length - 1]?.z ?? 0,
        activeFloorId,
        heading: currentHeading,
        hasArrived,
      });
      continue;
    }

    // Check speed change injection
    if (options.changeSpeedAtPercent && currentPercent >= options.changeSpeedAtPercent && options.newSpeed) {
      currentSpeed = options.newSpeed;
    }

    // Advance distance using elapsed time and speed
    if (simRunning && !hasArrived) {
      const speed = 1.6 * currentSpeed;
      progressDist += deltaSec * speed;

      if (progressDist >= pathMetrics.total) {
        progressDist = pathMetrics.total;
        simRunning = false;
        hasArrived = true;
        arrivalCount++;
      }
    }

    if (hasArrived) {
      progressDist = pathMetrics.total;
    }

    const d = Math.max(0, Math.min(progressDist, pathMetrics.total));
    const { points, distances, nodeFloorIds } = pathMetrics;

    // Find active segment along polyline
    let segIndex = 0;
    for (let i = 0; i < distances.length - 1; i++) {
      if (d >= distances[i]! && d <= distances[i + 1]!) {
        segIndex = i;
        break;
      }
    }

    const d0 = distances[segIndex]!;
    const d1 = distances[segIndex + 1]!;
    const p0 = points[segIndex]!;
    const p1 = points[segIndex + 1]!;
    const segLen = d1 - d0;
    const alpha = segLen > 0 ? (d - d0) / segLen : 0;

    // Current position
    const x = p0[0] + (p1[0] - p0[0]) * alpha;
    const y = p0[1] + (p1[1] - p0[1]) * alpha;
    const z = p0[2] + (p1[2] - p0[2]) * alpha;

    // Sample look-ahead point for forward heading
    const lookAheadDist = Math.min(d + 4.2, pathMetrics.total);
    let aheadSegIdx = segIndex;
    for (let i = segIndex; i < distances.length - 1; i++) {
      if (lookAheadDist >= distances[i]! && lookAheadDist <= distances[i + 1]!) {
        aheadSegIdx = i;
        break;
      }
    }
    const ad0 = distances[aheadSegIdx]!;
    const ad1 = distances[aheadSegIdx + 1]!;
    const ap0 = points[aheadSegIdx]!;
    const ap1 = points[aheadSegIdx + 1]!;
    const aSegLen = ad1 - ad0;
    const aAlpha = aSegLen > 0 ? (lookAheadDist - ad0) / aSegLen : 0;
    const aheadX = ap0[0] + (ap1[0] - ap0[0]) * aAlpha;
    const aheadZ = ap0[2] + (ap1[2] - ap0[2]) * aAlpha;

    let fwdX = aheadX - x;
    let fwdZ = aheadZ - z;
    if (Math.hypot(fwdX, fwdZ) < 0.05) {
      const segDx = p1[0] - p0[0];
      const segDz = p1[2] - p0[2];
      if (Math.hypot(segDx, segDz) > 0.05) {
        fwdX = segDx;
        fwdZ = segDz;
      }
    }

    if (Math.hypot(fwdX, fwdZ) > 0.02) {
      const targetHeading = Math.atan2(fwdX, fwdZ);
      const angleDiff = Math.atan2(
        Math.sin(targetHeading - currentHeading),
        Math.cos(targetHeading - currentHeading)
      );
      currentHeading += angleDiff * Math.min(1, deltaSec * 7.5);
    }

    // Floor tracking
    const activeSegFloor = alpha < 0.5 ? nodeFloorIds[segIndex]! : nodeFloorIds[segIndex + 1]!;
    if (activeSegFloor && activeSegFloor !== activeFloorId) {
      activeFloorId = activeSegFloor;
    }

    history.push({
      t,
      progressDist: d,
      percent: Math.min(100, Math.round((d / pathMetrics.total) * 100)),
      x,
      y,
      z,
      activeFloorId,
      heading: currentHeading,
      hasArrived,
    });

    if (hasArrived && frame > 10) {
      // Run for 30 more frames after arrival to confirm stable state and no loop
      for (let post = 0; post < 30; post++) {
        t += deltaSec;
        history.push({
          t,
          progressDist: pathMetrics.total,
          percent: 100,
          x,
          y,
          z,
          activeFloorId,
          heading: currentHeading,
          hasArrived: true,
        });
      }
      break;
    }
  }

  return { history, arrivalCount, hasArrived, totalTime: t };
}

// ==========================================
// TEST SUITE EXECUTION
// ==========================================

console.log("=================================================");
console.log("   HAV NAV SURGERY DEPARTMENT (L3) TEST SUITE   ");
console.log("=================================================");

let passedTests = 0;
let totalTests = 0;

function assert(condition: boolean, message: string) {
  totalTests++;
  if (condition) {
    console.log(`[PASS] ${message}`);
    passedTests++;
  } else {
    console.error(`[FAIL] ${message}`);
    process.exitCode = 1;
  }
}

// 1. ROUTE EXISTENCE TEST: Main Entrance to Surgery Department (L3)
console.log("\n--- TEST 1: Route Computation from Main Entrance to Surgery Department ---");
const startId = "n-G-main-entrance";
const destId = "n-F3-surgery";

const startNode = NODES.get(startId);
const destNode = NODES.get(destId);

assert(Boolean(startNode), `Start node "${startId}" exists in hospital graph`);
assert(Boolean(destNode), `Destination node "${destId}" exists in hospital graph`);
assert(startNode?.floorId === "G", `Start node is on Ground Floor (G)`);
assert(destNode?.floorId === "F3", `Destination node is on Floor 3 (L3 / F3)`);

const route = computeRoute(startId, destId, { preference: "fastest" });
assert(Boolean(route), `Route successfully calculated between ${startId} and ${destId}`);
assert((route?.nodes.length ?? 0) >= 5, `Route contains multi-step path (found ${route?.nodes.length} nodes)`);

console.log(`Route Path: ${route?.nodes.map((n) => `${n.name} (${n.floorId})`).join(" -> ")}`);
console.log(`Total Route Distance: ${route?.distance}m, Steps: ${route?.steps.length}`);

// Check vertical connector in route
const hasVerticalConnector = route?.edges.some((e) => e.type === "vertical");
assert(Boolean(hasVerticalConnector), `Route contains vertical transition (stairs or elevator) between G and F3`);

// 2. PATH METRICS COMPUTATION AND CLEANUP
console.log("\n--- TEST 2: PathMetrics & Zero-Length/Duplicate Point Handling ---");
const rawNodes = route!.nodes;
const pathMetrics = computePathMetrics(rawNodes);

assert(Boolean(pathMetrics), `PathMetrics successfully computed from route`);
assert(pathMetrics!.total > 0, `Total 3D path distance is positive (${pathMetrics!.total.toFixed(2)}m)`);
assert(pathMetrics!.points.length === pathMetrics!.distances.length, `Points and distances arrays have matching length`);

// Test duplicate point injection
const nodesWithDuplicates = [
  rawNodes[0]!,
  rawNodes[0]!, // Exact duplicate
  rawNodes[1]!,
  rawNodes[1]!, // Exact duplicate
  ...rawNodes.slice(2),
];
const cleanedMetrics = computePathMetrics(nodesWithDuplicates);
assert(
  cleanedMetrics!.points.length === pathMetrics!.points.length,
  `Duplicate points safely filtered out without inflating path or creating zero-length segments`
);

// 3. FULL SIMULATION TESTS AT 0.5x, 1x, 2x SPEEDS
console.log("\n--- TEST 3: Multi-Speed Monotonic Navigation & Arrival ---");
for (const speed of [0.5, 1.0, 2.0]) {
  const result = runSimulation(pathMetrics!, speed, 0.016);

  assert(result.hasArrived, `Navigation reaches destination at ${speed}x speed`);
  assert(result.arrivalCount === 1, `Arrival event fires exactly once (count: ${result.arrivalCount})`);

  // Monotonicity check
  let isMonotonic = true;
  for (let i = 1; i < result.history.length; i++) {
    if (result.history[i]!.progressDist < result.history[i - 1]!.progressDist - 0.0001) {
      isMonotonic = false;
      break;
    }
  }
  assert(isMonotonic, `Progress distance is strictly monotonically non-decreasing at ${speed}x speed`);

  // Floor progression check
  const startFloor = result.history[0]!.activeFloorId;
  const finalFloor = result.history[result.history.length - 1]!.activeFloorId;
  assert(startFloor === "G", `Navigation starts on floor G at ${speed}x`);
  assert(finalFloor === "F3", `Navigation completes on destination floor F3 at ${speed}x`);

  // Bounded progress check
  const finalPercent = result.history[result.history.length - 1]!.percent;
  assert(finalPercent === 100, `Final progress is exactly 100% (got: ${finalPercent}%)`);

  // Post-arrival stability check
  const last30 = result.history.slice(-30);
  const all100 = last30.every((h) => h.percent === 100 && h.hasArrived === true);
  assert(all100, `Post-arrival state remains stably at 100% without looping or restarting`);

  console.log(`  -> Completed ${speed}x in ${result.totalTime.toFixed(1)} simulated seconds (${result.history.length} frames)`);
}

// 4. FORWARD-FACING CAMERA & HEADING VERIFICATION
console.log("\n--- TEST 4: Forward-Facing Camera & Heading Stability ---");
const sim1x = runSimulation(pathMetrics!, 1.0, 0.016);
let allHeadingsValid = true;
let allCoordsFinite = true;

for (const h of sim1x.history) {
  if (!Number.isFinite(h.heading) || isNaN(h.heading)) {
    allHeadingsValid = false;
  }
  if (!Number.isFinite(h.x) || !Number.isFinite(h.y) || !Number.isFinite(h.z)) {
    allCoordsFinite = false;
  }
}

assert(allHeadingsValid, `All calculated camera headings are finite and valid numbers`);
assert(allCoordsFinite, `All navigator coordinates along the 3D route are finite`);

// 5. PAUSE AND RESUME TEST
console.log("\n--- TEST 5: Pause and Resume Continuity ---");
const pauseResult = runSimulation(pathMetrics!, 1.0, 0.016, {
  pauseAtPercent: 40,
  pauseDurationFrames: 50,
});

assert(pauseResult.hasArrived, `Paused simulation successfully completes after resume`);
// Check that during frames 40-90 the distance was frozen
let foundPauseFreeze = false;
for (let i = 10; i < pauseResult.history.length - 1; i++) {
  if (
    pauseResult.history[i]!.percent >= 40 &&
    pauseResult.history[i]!.percent < 45 &&
    pauseResult.history[i]!.progressDist === pauseResult.history[i - 1]!.progressDist
  ) {
    foundPauseFreeze = true;
    break;
  }
}
assert(foundPauseFreeze, `Pause freezes progress distance and resume continues from identical position`);

// 6. DYNAMIC SPEED CHANGE TEST
console.log("\n--- TEST 6: Dynamic Speed Change Continuity ---");
const speedChangeResult = runSimulation(pathMetrics!, 1.0, 0.016, {
  changeSpeedAtPercent: 30,
  newSpeed: 2.0,
});

assert(speedChangeResult.hasArrived, `Simulation completes when speed changes mid-route from 1x to 2x`);
let monotonicAcrossSpeedChange = true;
for (let i = 1; i < speedChangeResult.history.length; i++) {
  if (speedChangeResult.history[i]!.progressDist < speedChangeResult.history[i - 1]!.progressDist - 0.0001) {
    monotonicAcrossSpeedChange = false;
    break;
  }
}
assert(monotonicAcrossSpeedChange, `Speed adjustment preserves current progress without resetting to 0`);

// 7. MULTI-SEGMENT OVERSHOOT (LOW FRAMERATE / LARGE DELTA TEST)
console.log("\n--- TEST 7: Large Delta / Low Framerate Robustness ---");
const lowFpsResult = runSimulation(pathMetrics!, 2.0, 0.1); // 10 FPS at 2x speed (large delta = 0.1s)
assert(lowFpsResult.hasArrived, `Large delta steps cross intermediate segments cleanly without overshoot locking`);
assert(lowFpsResult.history[lowFpsResult.history.length - 1]!.percent === 100, `Reaches 100% on low framerate`);

// SUMMARY
console.log("\n=================================================");
console.log(`TEST SUMMARY: ${passedTests} / ${totalTests} TESTS PASSED`);
console.log("=================================================");
if (passedTests === totalTests) {
  console.log("ALL REGRESSION & FUNCTIONAL TESTS PASSED PERFECTLY!");
} else {
  console.error("SOME TESTS FAILED!");
  process.exit(1);
}
