import { GRAPH, NODES, computeRoute } from "../frontend/src/lib/hospital/graph";
import { getFloorColliders, modelX, modelZ } from "../frontend/src/lib/hospital/collision";

function segmentIntersectsBox(
  p1: { x: number; z: number },
  p2: { x: number; z: number },
  box: { minX: number; maxX: number; minZ: number; maxZ: number }
): boolean {
  let tmin = 0;
  let tmax = 1;
  const dx = p2.x - p1.x;
  const dz = p2.z - p1.z;

  if (Math.abs(dx) < 1e-8) {
    if (p1.x < box.minX || p1.x > box.maxX) return false;
  } else {
    const t1 = (box.minX - p1.x) / dx;
    const t2 = (box.maxX - p1.x) / dx;
    tmin = Math.max(tmin, Math.min(t1, t2));
    tmax = Math.min(tmax, Math.max(t1, t2));
    if (tmin > tmax) return false;
  }

  if (Math.abs(dz) < 1e-8) {
    if (p1.z < box.minZ || p1.z > box.maxZ) return false;
  } else {
    const t1 = (box.minZ - p1.z) / dz;
    const t2 = (box.maxZ - p1.z) / dz;
    tmin = Math.max(tmin, Math.min(t1, t2));
    tmax = Math.min(tmax, Math.max(t1, t2));
    if (tmin > tmax) return false;
  }

  return true;
}

const badEdges = new Map<string, { srcName: string; dstName: string; boxLabel: string }>();
for (const edge of GRAPH.edges) {
  if (edge.type === "vertical") continue;
  const src = NODES.get(edge.source);
  const dst = NODES.get(edge.destination);
  if (!src || !dst || src.floorId !== dst.floorId) continue;

  const p1 = { x: modelX(src.x), z: modelZ(src.y) };
  const p2 = { x: modelX(dst.x), z: modelZ(dst.y) };

  const colliders = getFloorColliders(src.floorId).filter(
    (c) => c.type === "wall" || c.type === "exterior"
  );
  for (const box of colliders) {
    if (segmentIntersectsBox(p1, p2, box)) {
      badEdges.set(edge.id, {
        srcName: src.name,
        dstName: dst.name,
        boxLabel: box.label || box.id,
      });
    }
  }
}

console.log(`Unique wall-clipping edges: ${badEdges.size}`);
for (const [id, info] of badEdges.entries()) {
  console.log(`${id}: ${info.srcName} -> ${info.dstName} crosses [${info.boxLabel}]`);
}
