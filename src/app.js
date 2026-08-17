import { MockHospitalRepository, MockMapRepository, MockDoctorRepository, MockRoomRepository, MockRouteClosureRepository } from './data/mock/mockRepositories.js';
import { NavigationService } from './services/navigationService.js';
import { DirectoryService } from './services/directoryService.js';
import { MaintenanceService } from './services/maintenanceService.js';
import { GeminiIntentParser } from './ai/intentParser.js';
import { QRCodeResolver } from './qr/qrCodeResolver.js';
import { RBACEvaluator } from './auth/rbac.js';

class HospinavApp {
  constructor() {
    this.hospitalRepo = new MockHospitalRepository();
    this.mapRepo = new MockMapRepository();
    this.doctorRepo = new MockDoctorRepository();
    this.roomRepo = new MockRoomRepository();
    this.closureRepo = new MockRouteClosureRepository();

    this.navService = new NavigationService(this.mapRepo, this.closureRepo);
    this.directoryService = new DirectoryService(this.doctorRepo, this.roomRepo, this.hospitalRepo);
    this.maintenanceService = new MaintenanceService(this.closureRepo);
    this.aiParser = new GeminiIntentParser();
    this.qrResolver = new QRCodeResolver(this.mapRepo);

    this.currentFloor = 'G';
    this.startNodeId = 'G-main-entrance-gate';
    this.targetNodeId = '1-opd-201-dr-rajesh';
    this.wheelchairRequired = false;
    this.avoidStairs = false;
    this.currentRole = 'Patient';

    this.activeRoute = null;
    this.nodes = {};
    this.rooms = [];
    this.doctors = [];
  }

  async init() {
    this.nodes = await this.mapRepo.getNodes();
    this.rooms = await this.roomRepo.getAll();
    this.doctors = await this.doctorRepo.getAll();

    this.renderHeader();
    this.renderSidebar();
    this.renderMap();
    this.renderAIDrawer();

    this.bindEvents();
    await this.calculateAndRenderRoute();
  }

  renderHeader() {
    const header = document.getElementById('app-header');
    if (!header) return;

    header.innerHTML = `
      <div class="brand-logo">
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
          <path d="M12 2L2 7l10 5 10-5-10-5zM2 17l10 5 10-5M2 12l10 5 10-5"/>
        </svg>
        Hospinav <span style="font-size:12px; opacity:0.7; font-weight:500;">Indoor Navigation</span>
      </div>
      <div class="header-controls">
        <span class="role-badge" id="role-indicator">Role: ${this.currentRole}</span>
        <select id="role-selector" class="form-select" style="width: auto; padding: 4px 8px; font-size: 12px;">
          <option value="Patient">Patient</option>
          <option value="Visitor">Visitor</option>
          <option value="Doctor">Doctor</option>
          <option value="Nurse">Nurse</option>
          <option value="Administrator">Administrator</option>
        </select>
        <button class="btn-action btn-primary" id="btn-qr-scan">
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M3 7V5a2 2 0 012-2h2M17 3h2a2 2 0 012 2v2M21 17v2a2 2 0 01-2 2h-2M7 21H5a2 2 0 01-2-2v-2"/></svg>
          QR Position
        </button>
        <button class="btn-action btn-emergency" id="btn-emergency-route">
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="10"/><path d="M12 8v4M12 16h.01"/></svg>
          Emergency Ward
        </button>
      </div>
    `;
  }

  renderSidebar() {
    const sidebar = document.getElementById('sidebar-panel');
    if (!sidebar) return;

    const nodeOptions = Object.values(this.nodes)
      .map(n => `<option value="${n.id}" ${n.id === this.startNodeId ? 'selected' : ''}>${n.name}</option>`)
      .join('');

    const targetOptions = Object.values(this.nodes)
      .map(n => `<option value="${n.id}" ${n.id === this.targetNodeId ? 'selected' : ''}>${n.name}</option>`)
      .join('');

    sidebar.innerHTML = `
      <div class="nav-tabs">
        <button class="nav-tab-btn active" data-tab="nav-tab">Navigation</button>
        <button class="nav-tab-btn" data-tab="directory-tab">Doctors</button>
        <button class="nav-tab-btn" data-tab="admin-tab">Maintenance</button>
      </div>

      <!-- Navigation Tab Content -->
      <div id="nav-tab" class="tab-pane active">
        <div class="form-group" style="margin-bottom:14px;">
          <label class="form-label">Current Location (Start)</label>
          <select id="start-node-select" class="form-select">${nodeOptions}</select>
        </div>

        <div class="form-group" style="margin-bottom:14px;">
          <label class="form-label">Destination</label>
          <select id="target-node-select" class="form-select">${targetOptions}</select>
        </div>

        <div class="toggle-group" style="margin-bottom:12px;">
          <span class="toggle-label">♿ Wheelchair Accessible Route</span>
          <label class="switch">
            <input type="checkbox" id="wheelchair-toggle" ${this.wheelchairRequired ? 'checked' : ''}>
            <span class="slider"></span>
          </label>
        </div>

        <div class="toggle-group" style="margin-bottom:16px;">
          <span class="toggle-label">🚫 Avoid Stairs</span>
          <label class="switch">
            <input type="checkbox" id="avoid-stairs-toggle" ${this.avoidStairs ? 'checked' : ''}>
            <span class="slider"></span>
          </label>
        </div>

        <button class="btn-action btn-primary" id="btn-calc-route" style="width:100%; justify-content:center; padding:12px; margin-bottom:16px;">
          Calculate Navigation Route
        </button>

        <div id="route-result-container"></div>
      </div>

      <!-- Directory Tab Content -->
      <div id="directory-tab" class="tab-pane" style="display:none;">
        <div class="form-group" style="margin-bottom:14px;">
          <label class="form-label">Search Doctor or Specialty</label>
          <input type="text" id="directory-search-input" class="form-input" placeholder="e.g. Dr. Rajesh, Cardiology...">
        </div>
        <div id="directory-list-container" style="display:flex; flex-direction:column; gap:10px;"></div>
      </div>

      <!-- Admin Maintenance Tab Content -->
      <div id="admin-tab" class="tab-pane" style="display:none;">
        <div class="form-group" style="margin-bottom:14px;">
          <label class="form-label">Corridor Block & Maintenance Control</label>
          <p style="font-size:12px; color:var(--text-muted); margin-bottom:10px;">
            Administrators & Nurses can toggle blocked hallways to simulate dynamic edge recalculations.
          </p>
          <button class="btn-action btn-emergency" id="btn-block-main-corridor" style="width:100%; justify-content:center;">
            Simulate Corridor Block (Floor 1)
          </button>
        </div>
        <div id="closures-list-container"></div>
      </div>
    `;

    this.renderDirectoryList(this.doctors);
  }

  renderDirectoryList(doctorsList) {
    const container = document.getElementById('directory-list-container');
    if (!container) return;

    container.innerHTML = doctorsList.map(doc => {
      const room = this.rooms.find(r => r.id === doc.roomId);
      return `
        <div style="background:var(--bg-surface); padding:12px; border-radius:var(--radius-md); border:1px solid var(--border-subtle); display:flex; justify-content:space-between; align-items:center;">
          <div>
            <div style="font-weight:700; font-size:14px; color:#FFF;">${doc.name}</div>
            <div style="font-size:12px; color:var(--brand-primary); font-family:var(--font-mono);">${doc.specialty}</div>
            <div style="font-size:11px; color:var(--text-muted);">${room ? room.name : ''}</div>
          </div>
          <button class="btn-action btn-primary navigate-doc-btn" data-node="${room ? room.nodeRefId : ''}" style="padding:6px 12px; font-size:11px;">
            Navigate
          </button>
        </div>
      `;
    }).join('');

    container.querySelectorAll('.navigate-doc-btn').forEach(btn => {
      btn.addEventListener('click', (e) => {
        const targetNode = e.currentTarget.getAttribute('data-node');
        if (targetNode) {
          this.targetNodeId = targetNode;
          const select = document.getElementById('target-node-select');
          if (select) select.value = targetNode;
          this.calculateAndRenderRoute();
        }
      });
    });
  }

  renderMap() {
    const workspace = document.getElementById('map-workspace');
    if (!workspace) return;

    workspace.innerHTML = `
      <div class="map-toolbar">
        <div class="floor-selector">
          <button class="floor-btn ${this.currentFloor === 'G' ? 'active' : ''}" data-floor="G">Ground Floor</button>
          <button class="floor-btn ${this.currentFloor === '1' ? 'active' : ''}" data-floor="1">Floor 1</button>
          <button class="floor-btn ${this.currentFloor === '2' ? 'active' : ''}" data-floor="2">Floor 2</button>
        </div>
        <div style="font-family:var(--font-mono); font-size:12px; color:var(--text-secondary);">
          Viewing: <span style="color:#FFF; font-weight:700;">${this.currentFloor === 'G' ? 'Ground Floor' : 'Floor ' + this.currentFloor}</span>
        </div>
      </div>
      <div class="map-canvas-container" id="map-canvas">
        ${this.generateSVGMap(this.currentFloor)}
      </div>
    `;

    workspace.querySelectorAll('.floor-btn').forEach(btn => {
      btn.addEventListener('click', (e) => {
        this.currentFloor = e.currentTarget.getAttribute('data-floor');
        this.renderMap();
      });
    });
  }

  generateSVGMap(floor) {
    const floorNodes = Object.values(this.nodes).filter(n => n.floor === floor);
    
    // Scale X (-50 to 50) and Z (-15 to 15) to SVG viewBox 0..900 x 0..500
    const scaleX = (x) => (x + 50) * 8.5 + 20;
    const scaleY = (z) => (z + 15) * 14 + 40;

    let pathD = '';
    if (this.activeRoute && this.activeRoute.found) {
      const floorPath = this.activeRoute.path.filter(n => n.floor === floor);
      if (floorPath.length > 1) {
        pathD = 'M ' + floorPath.map(n => `${scaleX(n.x)} ${scaleY(n.z)}`).join(' L ');
      }
    }

    const nodeSVG = floorNodes.map(n => {
      const cx = scaleX(n.x);
      const cy = scaleY(n.z);
      const isStart = n.id === this.startNodeId;
      const isTarget = n.id === this.targetNodeId;
      let color = '#38BDF8';
      let radius = 6;

      if (n.type === 'lift') color = '#F59E0B';
      if (n.type === 'stairs') color = '#D97706';
      if (n.type === 'entrance') color = '#10B981';
      if (n.type === 'exit') color = '#F43F5E';
      if (isStart) { color = '#10B981'; radius = 10; }
      if (isTarget) { color = '#F43F5E'; radius = 10; }

      return `
        <g class="map-node-group" data-id="${n.id}">
          <circle cx="${cx}" cy="${cy}" r="${radius}" fill="${color}" stroke="#FFF" stroke-width="2" />
          ${n.type !== 'corridor' ? `<text x="${cx}" y="${cy - 12}" fill="#F8FAFC" font-size="10" font-weight="600" text-anchor="middle" font-family="var(--font-body)">${n.name.split('(')[0]}</text>` : ''}
        </g>
      `;
    }).join('');

    return `
      <svg class="hospital-map-svg" viewBox="0 0 900 500">
        <!-- Floor Plan Outline -->
        <rect x="30" y="20" width="840" height="460" rx="20" fill="#1E293B" stroke="rgba(255,255,255,0.1)" stroke-width="2" />
        <!-- Main Central Corridor -->
        <line x1="60" y1="250" x2="840" y2="250" stroke="rgba(56, 189, 248, 0.2)" stroke-width="24" stroke-linecap="round" />
        
        <!-- Active Route Polyline -->
        ${pathD ? `<path d="${pathD}" fill="none" stroke="#F43F5E" stroke-width="6" stroke-linecap="round" stroke-linejoin="round" stroke-dasharray="10, 6" />` : ''}

        <!-- Nodes & Labels -->
        ${nodeSVG}
      </svg>
    `;
  }

  async calculateAndRenderRoute() {
    this.activeRoute = await this.navService.calculateRoute(
      this.startNodeId,
      this.targetNodeId,
      { wheelchairRequired: this.wheelchairRequired, avoidStairs: this.avoidStairs }
    );

    const resultContainer = document.getElementById('route-result-container');
    if (!resultContainer) return;

    if (!this.activeRoute.found) {
      resultContainer.innerHTML = `
        <div style="background:rgba(244,63,94,0.15); border:1px solid rgba(244,63,94,0.4); padding:14px; border-radius:var(--radius-md); color:#FDA4AF; font-size:13px;">
          ❌ ${this.activeRoute.error || 'No route found between selected nodes.'}
        </div>
      `;
      this.renderMap();
      return;
    }

    const stepsHTML = this.activeRoute.steps.map(s => `
      <div class="step-item ${s.isFloorTransition ? 'transition' : ''}">
        <span class="step-num">#${s.stepIndex}</span>
        <div>
          <div style="font-weight:600; color:#FFF;">${s.instruction}</div>
          <div style="font-size:11px; color:var(--text-muted); font-family:var(--font-mono);">
            Floor ${s.floor} ${s.distanceToNext > 0 ? '• ' + s.distanceToNext + 'm' : ''}
          </div>
        </div>
      </div>
    `).join('');

    resultContainer.innerHTML = `
      <div class="route-summary-card">
        <div class="route-stat-grid">
          <div class="stat-box">
            <div class="stat-val">${this.activeRoute.totalDistance}m</div>
            <div class="stat-lbl">Distance</div>
          </div>
          <div class="stat-box">
            <div class="stat-val">${this.activeRoute.estimatedTimeMinutes} min</div>
            <div class="stat-lbl">Est. Time</div>
          </div>
          <div class="stat-box">
            <div class="stat-val" style="font-size:14px;">${this.activeRoute.accessible ? '♿ Accessible' : '🚶 Standard'}</div>
            <div class="stat-lbl">Access</div>
          </div>
        </div>
        <div class="form-label">Step-by-Step Directions</div>
        <div class="step-list">${stepsHTML}</div>
      </div>
    `;

    // Auto switch floor view if target is on another floor
    const targetNode = this.nodes[this.targetNodeId];
    if (targetNode && targetNode.floor !== this.currentFloor) {
      this.currentFloor = targetNode.floor;
    }

    this.renderMap();
  }

  renderAIDrawer() {
    let drawer = document.getElementById('ai-drawer');
    if (!drawer) {
      drawer = document.createElement('div');
      drawer.id = 'ai-drawer';
      drawer.className = 'ai-drawer';
      document.body.appendChild(drawer);
    }

    drawer.innerHTML = `
      <div class="ai-drawer-header">
        <span style="display:flex; align-items:center; gap:8px;">
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M12 2a10 10 0 1 0 10 10A10 10 0 0 0 12 2zm0 18a8 8 0 1 1 8-8 8 8 0 0 1-8 8z"/><path d="M12 6v6l4 2"/></svg>
          Gemini AI Assistant
        </span>
      </div>
      <div class="ai-drawer-body">
        <p style="font-size:12px; color:var(--text-secondary);">
          Ask anything in natural language (e.g. <em>"Take me to Dr. Rajesh using a wheelchair"</em>).
        </p>
        <div style="display:flex; gap:8px;">
          <input type="text" id="ai-prompt-input" class="form-input" placeholder="Type request..." style="font-size:13px;">
          <button class="btn-action btn-primary" id="btn-ai-send" style="padding:8px 14px;">Ask</button>
        </div>
        <div id="ai-output" style="font-family:var(--font-mono); font-size:11px; background:var(--bg-surface); padding:10px; border-radius:var(--radius-sm); border:1px solid var(--border-subtle); display:none;"></div>
      </div>
    `;
  }

  bindEvents() {
    document.addEventListener('click', async (e) => {
      // Tab switching
      if (e.target.classList.contains('nav-tab-btn')) {
        const targetTab = e.target.getAttribute('data-tab');
        document.querySelectorAll('.nav-tab-btn').forEach(b => b.classList.remove('active'));
        document.querySelectorAll('.tab-pane').forEach(p => p.style.display = 'none');
        e.target.classList.add('active');
        const pane = document.getElementById(targetTab);
        if (pane) pane.style.display = 'block';
      }

      // Role Selector
      if (e.target.id === 'role-selector') {
        this.currentRole = e.target.value;
        const badge = document.getElementById('role-indicator');
        if (badge) badge.innerText = `Role: ${this.currentRole}`;
      }

      // Calculate Route button
      if (e.target.id === 'btn-calc-route') {
        this.startNodeId = document.getElementById('start-node-select').value;
        this.targetNodeId = document.getElementById('target-node-select').value;
        this.wheelchairRequired = document.getElementById('wheelchair-toggle').checked;
        this.avoidStairs = document.getElementById('avoid-stairs-toggle').checked;
        await this.calculateAndRenderRoute();
      }

      // Emergency route button
      if (e.target.closest('#btn-emergency-route')) {
        this.targetNodeId = 'G-emergency-ward-1';
        const select = document.getElementById('target-node-select');
        if (select) select.value = 'G-emergency-ward-1';
        await this.calculateAndRenderRoute();
      }

      // QR Scan button
      if (e.target.closest('#btn-qr-scan')) {
        const qrResult = await this.qrResolver.resolveQRCode('HOSPINAV:LOC:G-main-entrance-gate:G');
        if (qrResult.success && qrResult.node) {
          this.startNodeId = qrResult.node.id;
          const select = document.getElementById('start-node-select');
          if (select) select.value = qrResult.node.id;
          alert(`QR Code Scanned! Current position updated to: ${qrResult.node.name}`);
          await this.calculateAndRenderRoute();
        }
      }

      // Corridor block simulation
      if (e.target.id === 'btn-block-main-corridor') {
        if (!RBACEvaluator.canManageClosures(this.currentRole)) {
          alert(`Access Denied! Role "${this.currentRole}" does not have permission to block corridors.`);
          return;
        }
        await this.closureRepo.addClosure({
          edgeId: 'E-G-01',
          sourceNodeId: 'G-main-entrance-gate',
          targetNodeId: 'G-main-reception',
          reason: 'Water maintenance',
          closedBy: `${this.currentRole} Admin`
        });
        alert('Corridor closure registered! Recalculating navigation routes...');
        await this.calculateAndRenderRoute();
      }

      // AI Send
      if (e.target.id === 'btn-ai-send') {
        const input = document.getElementById('ai-prompt-input');
        const output = document.getElementById('ai-output');
        if (!input || !input.value.trim()) return;

        const promptText = input.value;
        const parsed = await this.aiParser.parseUserPrompt(promptText);

        output.style.display = 'block';
        output.innerHTML = `<strong>Parsed Intent (Zod Validated):</strong><br>${JSON.stringify(parsed, null, 2)}`;

        if (parsed.targetDoctor) {
          const res = await this.directoryService.findDoctorRoomNode(parsed.targetDoctor);
          if (res) {
            this.targetNodeId = res.room.nodeRefId;
            const select = document.getElementById('target-node-select');
            if (select) select.value = res.room.nodeRefId;
          }
        }
        if (parsed.accessibility.wheelchairRequired) {
          this.wheelchairRequired = true;
          const toggle = document.getElementById('wheelchair-toggle');
          if (toggle) toggle.checked = true;
        }

        await this.calculateAndRenderRoute();
      }
    });

    // Directory Search Input
    document.addEventListener('input', async (e) => {
      if (e.target.id === 'directory-search-input') {
        const q = e.target.value;
        const searchRes = await this.directoryService.searchAll(q);
        this.renderDirectoryList(searchRes.doctors);
      }
    });
  }
}

window.addEventListener('DOMContentLoaded', () => {
  const app = new HospinavApp();
  app.init();
});
