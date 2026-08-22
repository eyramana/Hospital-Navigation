# HavNav Hospital Blueprint

## Status

This is the navigation and visualization blueprint for the frontend hospital model. It is a schematic digital layout, not a construction drawing or a verified life-safety plan.

## Building model

- Hospital: LifeCare Multispeciality Hospital
- Blocks: A, B, and Emergency Block E
- Levels: Ground, Floor 1, Floor 2, and Floor 3
- Drawing canvas: 1000 x 600 logical units
- Scale used by navigation estimates: 1 logical unit = 0.12 m
- Primary circulation: one east-west main corridor on every level
- Secondary circulation: an outer rectangular bypass ring
- Typical vertical circulation: two stairs, two lifts, and a ramp where configured

## Plan convention

Each level uses the same schematic arrangement:

```text
                    NORTH / TOP SIDE
  +------------------------------------------------------------------+
  | spaces and departments                                          |
  |                                                                  |
  |  Stairs 1   Lift A   Ramp/AED   Lift B   Stairs 2   First Aid    |
  +========================= MAIN CORRIDOR =========================+
  | spaces, wards, diagnostics, exits, and emergency services        |
  |                                                                  |
  +------------------------------------------------------------------+
                    SOUTH / BOTTOM SIDE
```

The outer ring connects the west and east ends of the main corridor and provides an alternate route when a corridor segment is closed.

## Floor schedule

### Ground Floor

North side: Main Entrance, Reception, Pharmacy, Billing and Insurance, Cafeteria, and Help Desk.

South side: Emergency Department, Ambulance Entrance, Laboratory, Radiology, Waiting Area, Restrooms, and Emergency Exit.

Vertical and response facilities: Stairs 1, Lift A, Accessible Ramp, AED Point, Lift B, Stairs 2, and First Aid Point.

### Floor 1

North side: Orthopedics with rooms 101-106, Physiotherapy with rooms 107-108, Waiting Area, General Medicine with rooms 121-126, and Dermatology with rooms 131-134.

South side: Day Care Ward with rooms 111-112, Pharmacy Counter, Restrooms, Visitor Lounge, Sample Collection Lab, Ward B1 with rooms 141-144, and Emergency Exit.

### Floor 2

North side: Cardiology with rooms 201-206, Neurology with rooms 207-212, Waiting Area, Intensive Care Unit, and Diagnostic Imaging.

South side: Cardiac Cath Lab, Echo and ECG, Restrooms, Nurse Station 2, Neuro Lab, Ward A2 with rooms 221-224, and Emergency Exit.

### Floor 3

North side: Operation Theatre with OT-1 through OT-4, Pre-Op and Recovery, Sterilization Unit, Pediatrics with rooms 301-306, and Obstetrics and Gynaecology with rooms 311-314.

South side: Surgery Department with rooms 321-324, Restrooms, Waiting Area, Neonatal ICU, Blood Bank, Ward A3 with rooms 331-334, and Emergency Exit.

## Navigation architecture

```mermaid
flowchart LR
  S[Start location] --> D[Space or room node]
  D --> C[Nearest main corridor node]
  C --> R[Main corridor or bypass ring]
  R --> V{Floor change?}
  V -->|No| T[Destination corridor node]
  V -->|Yes| L[Lift or ramp]
  V -->|Accessible route unavailable| X[Stairs, preference permitting]
  L --> T
  X --> T
  T --> E[Destination space or room]
```

The graph contains:

- Space nodes for departments, facilities, entrances, exits, rooms, and circulation points.
- Corridor edges for the main spine and outer bypass ring.
- Door edges between spaces and their nearest corridor node.
- Vertical edges between matching lifts, stairs, and ramps on adjacent floors.
- Closure-aware routing by corridor segment, connector, or space.
- Accessibility preferences that can exclude stairs and inaccessible edges.

## Source of truth

The frontend blueprint is defined in `frontend/src/lib/hospital/floors.ts` and its navigation graph is derived in `frontend/src/lib/hospital/graph.ts`. The 2D renderer is `frontend/src/components/hospinav/FloorMap.tsx`; the 3D renderer is `frontend/src/components/hospinav/Hospital3DModel.tsx`.

## Known model split

The repository also contains a separate database mock model for Saveetha Multi-Specialty Hospital with one main block and three levels. It does not match this four-level LifeCare model. Until a real source plan is supplied, backend mock data and frontend visualization should be treated as separate fixtures rather than one physical hospital.

## What is needed for a real architectural plan

To convert this schematic into a measured blueprint, add verified floor dimensions, wall and door geometry, stair and lift dimensions, room measurements, entrance orientation, fire exits, accessibility clearances, and a common identifier shared by frontend and backend fixtures. A CAD, BIM, GIS, or surveyed floor-plan source would be required for construction-grade accuracy.