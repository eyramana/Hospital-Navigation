# 🏥 HAV NAV — Indoor Hospital Navigation System

**HAV NAV** ("Google Maps for inside the hospital") is an advanced, multi-floor indoor wayfinding, positioning, and hospital operations platform. It features real-time 3D/2D multi-floor maps, camera-based QR code indoor positioning, live GPS integration, multi-language audio guidance, accessibility routing, doctor/department directories, and an administrative QR checkpoint management dashboard.

---

## 🌟 Key Features

### 📍 1. Real-Time QR Code Indoor Positioning & Scanning
* **Camera Scanner Modal**: Scan any physical hospital QR checkpoint via live device camera (with auto-switch between rear/environment and front/webcam cameras).
* **QR Image Upload**: Upload or drag-and-drop saved QR code images/photos directly to scan without an active camera.
* **Dual Scanning Modes**:
  * 📍 **Set Current Location**: Scans a checkpoint to pinpoint your exact floor, block, and indoor node.
  * 🎯 **Scan Destination**: Scans a QR checkpoint to instantly plot a route to that room or department.
* **Instant Checkpoint Simulator**: Access all 30 pre-configured hospital checkpoints (Ground, Floor 1, Floor 2, Floor 3) for test navigation without physical hardware.
* **QR Generator Admin**: Generate, download, and print official `HAWNAV_QR_v1` JSON-encoded QR checkpoint signs for hospital deployment.

### 🧭 2. Multi-Floor 3D & 2D Indoor Navigation
* **3D Interactive Model**: Full 3D hospital building model powered by Three.js and `@react-three/fiber` featuring exploded views, solo floor views, ceiling/roof toggles, and animated route lines.
* **2D Floor Map**: Lightweight 2D architectural layout map for fast navigation rendering.
* **Floor Switcher**: Instant switching across Ground (G), Floor 1 (L1), Floor 2 (L2), and Floor 3 (L3).
* **Smart Route Engine**: Turn-by-turn routing with A*/Dijkstra algorithms considering elevators, staircases, and accessibility constraints.

### 🔊 3. Multi-Lingual Audio & Voice Navigation (Accessibility)
* **Voice Guidance**: Turn-by-turn speech instructions tailored for visually impaired users.
* **Supported Languages**: English (`EN`), Hindi (`HI`), Tamil (`TA`), Telugu (`TE`).
* **Voice Input (STT)**: Hands-free voice destination search powered by Web Speech API.

### 📡 4. GPS Outdoor-to-Indoor Transition
* **Live Device GPS**: Seamlessly detects outdoor campus arrival and anchors location to hospital main entrance when indoors.

### 🚨 5. Emergency Bay & Quick Actions
* **Emergency Routing**: One-tap panic route generation for Emergency Bay, Trauma Care, ICU, and Cardiac Care.
* **Facility Shortcuts**: One-tap guidance for Washrooms, Pharmacies, Car Parking, and Accessible Entrances.

### 👨‍⚕️ 6. Directory, Visits & Admin Management
* **Doctors & Departments**: Complete searchable list of medical staff, rooms, and consultation schedules.
* **Admin Dashboard**: Manage node closures, track hospital resource levels, and export QR code signage.

---

## 🏗️ Project Architecture

```
Hav Nav/
├── frontend/                # Main React + TanStack Start application
│   ├── src/
│   │   ├── components/      # UI & Hospinav components
│   │   │   ├── hospinav/    # Hospital 3D/2D views, NavigationPanel, QrScannerModal, QrGeneratorAdmin
│   │   │   └── ui/          # Radix UI primitives & Tailwind components
│   │   ├── lib/
│   │   │   └── hospital/    # Graph router, qrRegistry, store, locationService, i18n data
│   │   └── routes/          # TanStack file-based routes (/, /scan, /admin, /directory, /doctors, /emergency)
├── backend/                 # SSR wrappers, middleware, and API handlers
├── database/                # Repository contracts & mock data adapters
├── shared/                  # Domain types, graph data & shared utilities
├── Hospital_QR_Codes/       # Generated QR codes and print artifacts
├── legacy/                  # Prototype HTML explorer reference (`hospital_3d_explorer.html`)
└── requirements/            # System specs and architectural documentation
```

---

## 🛠️ Technology Stack

* **Frontend Framework**: [React 19](https://react.dev/), [TypeScript](https://www.typescriptlang.org/)
* **Routing & SSR**: [TanStack Start](https://tanstack.com/router), [TanStack Router](https://tanstack.com/router)
* **3D Graphics**: [Three.js](https://threejs.org/), [@react-three/fiber](https://r3f.docs.pmnd.rs/), [@react-three/drei](https://drei.pmnd.rs/)
* **Styling**: [Tailwind CSS v4](https://tailwindcss.com/), [Lucide Icons](https://lucide.dev/), Radix UI Primitives
* **QR Processing**: `html5-qrcode` (Scanner), `qrcode` (Generator)
* **Build Tooling**: [Vite](https://vitejs.dev/), Nitro Engine

---

## 🚀 Getting Started

### Prerequisites
* **Node.js** (v18+ recommended)
* **npm** or **bun**

### Installation

1. Clone the repository and install dependencies:
```bash
npm install
```

2. Run the local development server:
```bash
npm run dev
```
Open your browser at `http://localhost:3000` (or specified Vite port).

### Building for Production

To create an optimized production build:
```bash
npm run build
```

To preview the built application:
```bash
npm run preview
```

---

## 📱 QR Code Specification (`HAWNAV_QR_v1`)

Hospital QR codes are encoded using the following structured JSON schema:

```json
{
  "protocol": "HAWNAV_QR_v1",
  "checkpointId": "CP-G-ENTRANCE",
  "name": "Main Entrance",
  "floor": "G",
  "block": "A",
  "department": "Reception & Info",
  "nodeId": "n-G-main-entrance",
  "coordinates": { "x": 0, "y": 0, "z": 0 }
}
```

Administrators can generate new QR codes via the **Admin Dashboard** (`/admin`) or test them live using the **Scan Page** (`/scan`).

---

## 📄 License

This project is proprietary software designed for healthcare indoor positioning and navigation. All rights reserved.
