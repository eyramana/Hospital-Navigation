import { NavNode, NavEdge, GraphData } from '../../../shared/types/navigation';

function slugify(text: string): string {
  return text.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '');
}

export const MOCK_GRAPH: GraphData = (function () {
  const nodes: Record<string, NavNode> = {};
  const edges: NavEdge[] = [];
  let edgeIdCounter = 1;

  const FLOORS = ['G', '1', '2'];
  const CORE_X = 40;
  const ENTRANCE_X = -42;
  const EXIT_X = 46;
  const GAP = 1.4;
  const DEPTH = 9.2;
  const CORRIDOR_HALF = 2.6;

  const RAW_LAYOUT: Record<string, { north: Array<{ name: string; type: NavNode['type']; w: number; d?: number }>; south: Array<{ name: string; type: NavNode['type']; w: number; d?: number }> }> = {
    G: {
      north: [
        { name: 'Main Reception', type: 'room', w: 7.5 },
        { name: 'Pharmacy', type: 'facility', w: 6.5 },
        { name: 'Radiology & X-Ray', type: 'room', w: 8 },
        { name: 'Pathology Lab', type: 'room', w: 7 },
        { name: 'OPD 101 — Dr. Sharma', type: 'room', w: 5.5 },
        { name: 'OPD 102 — Dr. Mehta', type: 'room', w: 5.5 },
        { name: 'OPD Booking Desk', type: 'facility', w: 5 }
      ],
      south: [
        { name: 'Emergency Ward 1', type: 'room', w: 10, d: 11 },
        { name: 'Emergency Ward 2', type: 'room', w: 9, d: 11 },
        { name: 'Cafeteria & Lounge', type: 'facility', w: 8.5 },
        { name: 'Patient Room 101', type: 'room', w: 4.8, d: 6 },
        { name: 'Patient Room 102', type: 'room', w: 4.8, d: 6 },
        { name: 'Patient Room 103', type: 'room', w: 4.8, d: 6 },
        { name: 'Patient Room 104', type: 'room', w: 4.8, d: 6 }
      ]
    },
    '1': {
      north: [
        { name: 'OPD 201 — Dr. Rajesh', type: 'room', w: 6 },
        { name: 'OPD 202 — Dr. Priya', type: 'room', w: 6 },
        { name: 'OPD 203 — Dr. Kapoor', type: 'room', w: 6 },
        { name: 'OPD 204 — Dr. Sneha', type: 'room', w: 6 },
        { name: 'Nurses Station 1', type: 'facility', w: 6 },
        { name: 'Dialysis Unit', type: 'room', w: 8 }
      ],
      south: [
        { name: 'General Patient Ward A', type: 'room', w: 9.5, d: 11 },
        { name: 'General Patient Ward B', type: 'room', w: 9.5, d: 11 },
        { name: 'Deluxe Suite 201', type: 'room', w: 5.5, d: 6.5 },
        { name: 'Deluxe Suite 202', type: 'room', w: 5.5, d: 6.5 },
        { name: 'Minor OT & Procedures', type: 'room', w: 8.5, d: 11 }
      ]
    },
    '2': {
      north: [
        { name: 'OPD 301 — Dr. Ananya', type: 'room', w: 6 },
        { name: 'OPD 302 — Dr. Vikram', type: 'room', w: 6 },
        { name: 'OPD 303 — Dr. Kavita', type: 'room', w: 6 },
        { name: 'OPD 304 — Dr. Suresh', type: 'room', w: 6 },
        { name: 'Post-Op Recovery Ward', type: 'room', w: 9 }
      ],
      south: [
        { name: 'ICU Beds 1-4', type: 'room', w: 10, d: 11 },
        { name: 'NICU Care Unit', type: 'room', w: 8, d: 11 },
        { name: 'VIP Suite 301', type: 'room', w: 6, d: 6.5 },
        { name: 'VIP Suite 302', type: 'room', w: 6, d: 6.5 },
        { name: 'Operation Theatre 1 (OT 1)', type: 'room', w: 10, d: 11 },
        { name: 'Operation Theatre 2 (OT 2)', type: 'room', w: 9.5, d: 11 }
      ]
    }
  };

  function layoutRow(rooms: Array<{ name: string; type: NavNode['type']; w: number; d?: number }>, side: 'N' | 'S') {
    const totalW = rooms.reduce((acc, r) => acc + r.w, 0) + (rooms.length - 1) * GAP;
    let cursor = -totalW / 2;
    return rooms.map(r => {
      const d = r.d || DEPTH;
      const z = side === 'N' ? (CORRIDOR_HALF + d / 2) : -(CORRIDOR_HALF + d / 2);
      const x = cursor + r.w / 2;
      cursor += r.w + GAP;
      return { ...r, x: Number(x.toFixed(1)), z: Number(z.toFixed(1)), d };
    });
  }

  FLOORS.forEach(floor => {
    const layout = RAW_LAYOUT[floor];
    if (!layout) return;
    const northRooms = layoutRow(layout.north, 'N');
    const southRooms = layoutRow(layout.south, 'S');

    const coreNodes = [
      { name: 'Main Elevator Lift', type: 'lift' as const, x: CORE_X, z: 3.5 },
      { name: 'Main Stairwell', type: 'stairs' as const, x: CORE_X, z: -3.5 }
    ];

    const extraNodes: Array<{ name: string; type: NavNode['type']; x: number; z: number }> = [];
    if (floor === 'G') {
      extraNodes.push({ name: 'Main Entrance Gate', type: 'entrance', x: ENTRANCE_X, z: 0 });
      extraNodes.push({ name: 'Emergency Exit', type: 'exit', x: EXIT_X, z: -3.5 });
    }

    const allFloorPlaces = [...northRooms, ...southRooms, ...coreNodes, ...extraNodes];
    const corridorMap = new Map<number, string>();

    allFloorPlaces.forEach(place => {
      const nodeId = `${floor}-${slugify(place.name)}`;
      const isAccessible = place.type !== 'stairs';
      nodes[nodeId] = {
        id: nodeId,
        floor,
        name: `${place.name} (${floor === 'G' ? 'Ground' : 'Floor ' + floor})`,
        type: place.type,
        x: place.x,
        z: place.z,
        metadata: {
          accessible: isAccessible,
          ...(place.type === 'lift' ? { liftGroupId: 'LIFT-MAIN' } : {}),
          ...(place.type === 'stairs' ? { stairGroupId: 'STAIR-MAIN' } : {})
        }
      };

      if (place.z === 0) {
        corridorMap.set(place.x, nodeId);
      } else {
        const corrId = `${floor}-corr-${place.x}`;
        if (!nodes[corrId]) {
          nodes[corrId] = {
            id: corrId,
            floor,
            name: `Corridor Node (${floor}) @ X:${place.x}`,
            type: 'corridor',
            x: place.x,
            z: 0,
            metadata: { accessible: true }
          };
        }
        corridorMap.set(place.x, corrId);

        // Add edge between place node and corridor node
        const dist = Math.abs(place.z);
        edges.push({
          id: `E-${edgeIdCounter++}`,
          source: nodeId,
          target: corrId,
          distance: Number(dist.toFixed(1)),
          accessible: isAccessible,
          hasStairs: place.type === 'stairs',
          hasLift: place.type === 'lift',
          hasRamp: place.type === 'ramp',
          status: 'open',
          costMultiplier: 1.0
        });
      }
    });

    // Connect adjacent corridor points along X axis on the floor
    const sortedX = Array.from(corridorMap.keys()).sort((a, b) => a - b);
    for (let i = 1; i < sortedX.length; i++) {
      const x1 = sortedX[i - 1];
      const x2 = sortedX[i];
      if (x1 === undefined || x2 === undefined) continue;
      const n1 = corridorMap.get(x1);
      const n2 = corridorMap.get(x2);
      if (!n1 || !n2) continue;
      const dist = Math.abs(x2 - x1);

      edges.push({
        id: `E-${edgeIdCounter++}`,
        source: n1,
        target: n2,
        distance: Number(dist.toFixed(1)),
        accessible: true,
        hasStairs: false,
        hasLift: false,
        hasRamp: false,
        status: 'open',
        costMultiplier: 1.0
      });
    }
  });

  // Vertical Floor Transitions: Connect Elevators and Stairs across floors
  const verticalLinks = [
    { from: 'G-main-elevator-lift', to: '1-main-elevator-lift', isLift: true, isStairs: false },
    { from: '1-main-elevator-lift', to: '2-main-elevator-lift', isLift: true, isStairs: false },
    { from: 'G-main-stairwell', to: '1-main-stairwell', isLift: false, isStairs: true },
    { from: '1-main-stairwell', to: '2-main-stairwell', isLift: false, isStairs: true }
  ];

  verticalLinks.forEach(link => {
    edges.push({
      id: `E-${edgeIdCounter++}`,
      source: link.from,
      target: link.to,
      distance: 8.0, // Vertical transition metric
      accessible: link.isLift, // Lifts are accessible; stairs are not
      hasStairs: link.isStairs,
      hasLift: link.isLift,
      hasRamp: false,
      status: 'open',
      costMultiplier: link.isStairs ? 1.5 : 1.0
    });
  });

  return { nodes, edges };
})();
