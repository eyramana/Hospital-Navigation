import re
import json
import math
import heapq
import sys

if hasattr(sys.stdout, 'reconfigure'):
    sys.stdout.reconfigure(encoding='utf-8')

# Read graph.ts
with open('frontend/src/lib/hospital/graph.ts', 'r', encoding='utf-8') as f:
    graph_content = f.read()

with open('frontend/src/lib/hospital/floors.ts', 'r', encoding='utf-8') as f:
    floors_content = f.read()

# Verify 4-floor limit
floor_matches = re.findall(r'id:\s*"(G|F1|F2|F3|L1|L2|L3)",\s*level:\s*(\d+),\s*name:\s*"([^"]+)",\s*shortName:\s*"([^"]+)"', floors_content)
occupied_floors = [(m[0], m[2], m[3]) for m in floor_matches]

print("Occupied floors detected in floors.ts:")
for f_id, name, short in occupied_floors:
    print(f"  - {f_id}: {name} ({short})")

assert len(occupied_floors) == 4, f"Expected exactly 4 occupied floors, found {len(occupied_floors)}"

# Read hospital_3d_explorer.html for graph topology
with open('hospital_3d_explorer.html', 'r', encoding='utf-8') as f:
    html_content = f.read()

# Parse WAYPOINTS from html
# Pattern: '...': { id: '...', floor: '...', x: ..., y: ..., z: ..., name: '...' }
wp_pattern = re.compile(r"['\"]([^'\"]+)['\"]\s*:\s*\{\s*id:\s*['\"]([^'\"]+)['\"],\s*floor:\s*['\"]([^'\"]+)['\"],\s*x:\s*([-\d.]+),\s*y:\s*([-\d.]+),\s*z:\s*([-\d.]+),\s*name:\s*['\"]([^'\"]+)['\"]")
nodes = {}
for match in wp_pattern.finditer(html_content):
    _, nid, floor, x, y, z, name = match.groups()
    nodes[nid] = {
        'id': nid,
        'name': name,
        'floor': floor,
        'x': float(x),
        'y': float(y),
        'z': float(z)
    }

# Parse EDGES from html
# Pattern: { from: '...', to: '...', type: '...', acc: (true|false) }
edge_pattern = re.compile(r"\{\s*from:\s*['\"]([^'\"]+)['\"],\s*to:\s*['\"]([^'\"]+)['\"],\s*type:\s*['\"]([^'\"]+)['\"],\s*acc:\s*(true|false)\s*\}")
edges = []
adj = {nid: [] for nid in nodes}

for match in edge_pattern.finditer(html_content):
    u, v, etype, acc = match.groups()
    accessible = (acc == 'true')
    if u in nodes and v in nodes:
        nu, nv = nodes[u], nodes[v]
        dist = math.hypot(nu['x'] - nv['x'], nu['z'] - nv['z']) + abs(nu['y'] - nv['y'])
        if etype == 'lift':
            dist = 14.0
        edges.append({'from': u, 'to': v, 'distance': dist, 'type': etype, 'accessible': accessible})
        adj[u].append((v, dist, etype, accessible))
        adj[v].append((u, dist, etype, accessible))

print(f"\nParsed {len(nodes)} nodes and {len(edges)} edge definitions ({len(edges)*2} bidirectional connections).")

# Dijkstra implementation
def dijkstra(start_id, end_id, wheelchair=False, avoid_stairs=False):
    if start_id not in nodes or end_id not in nodes:
        return None
    
    pq = [(0.0, start_id, [start_id], [])]
    visited = {}
    
    while pq:
        cost, current, path, path_edges = heapq.heappop(pq)
        
        if current == end_id:
            return {
                'cost': cost,
                'path': path,
                'edges': path_edges
            }
            
        if current in visited and visited[current] <= cost:
            continue
        visited[current] = cost
        
        for neighbor, dist, etype, accessible in adj.get(current, []):
            if wheelchair and not accessible:
                continue
            if avoid_stairs and etype == 'stairs':
                continue
            new_cost = cost + dist
            if neighbor not in visited or visited[neighbor] > new_cost:
                heapq.heappush(pq, (new_cost, neighbor, path + [neighbor], path_edges + [(current, neighbor, etype, accessible)]))
                
    return None

# Test Suite
passed = 0
failed = 0

def test(cond, desc):
    global passed, failed
    if cond:
        passed += 1
        print(f"[PASS] {desc}")
    else:
        failed += 1
        print(f"[FAIL] {desc}")

print("\n================ HAV NAV ROUTING & CAMPUS VERIFICATION ================")

# Test 1: Exactly 4 occupied floors
floor_shorts = [f[2] for f in occupied_floors]
test(floor_shorts == ['G', 'L1', 'L2', 'L3'], f"Strict 4 occupied levels: {floor_shorts}")

# Test 2: Vertical shaft alignment
g_lift = nodes.get('n-G-lift-main')
l1_lift = nodes.get('n-F1-lift-main')
l2_lift = nodes.get('n-F2-lift-main')
l3_lift = nodes.get('n-F3-lift-main')
lift_aligned = (g_lift and l1_lift and l2_lift and l3_lift and
                g_lift['x'] == l1_lift['x'] == l2_lift['x'] == l3_lift['x'] and
                g_lift['z'] == l1_lift['z'] == l2_lift['z'] == l3_lift['z'])
test(lift_aligned, f"Main elevator shaft vertically aligned across all 4 floors at ({g_lift['x']}, {g_lift['z']})")

# Test 3: Same-floor route (Main Entrance to Pharmacy)
res1 = dijkstra('n-G-main-entrance', 'n-G-pharmacy')
test(res1 is not None and len(res1['path']) > 1, f"Same-floor route (Entrance -> Pharmacy) found (dist: {res1['cost']:.1f}m, nodes: {len(res1['path'])})")

# Test 4: Outdoor parking to indoor room (Accessible Parking -> L2 Cardiology)
res2 = dijkstra('n-G-accessible-parking', 'n-F2-cardiology', wheelchair=True)
test(res2 is not None, f"Parking to indoor destination route found (dist: {res2['cost']:.1f}m)")
if res2:
    used_types = {e[2] for e in res2['edges']}
    test('stairs' not in used_types and 'lift' in used_types, f"Wheelchair route uses elevator and zero stairs (edge types used: {used_types})")
    # Verify path starts with sidewalk and enters via main entrance
    has_walkway = any('walkway' in n for n in res2['path'])
    has_entrance = 'n-G-main-entrance' in res2['path']
    test(has_walkway and has_entrance, "Route traverses exterior pedestrian sidewalk into main entrance")

# Test 5: Standard route can use stairs, but accessible route uses lift
res_standard = dijkstra('n-G-main-entrance', 'n-F1-consultation', avoid_stairs=False)
res_accessible = dijkstra('n-G-main-entrance', 'n-F1-consultation', avoid_stairs=True)
test(res_standard is not None and res_accessible is not None, "Both standard and accessible routes compute successfully to L1")
if res_accessible:
    test(all(e[2] != 'stairs' for e in res_accessible['edges']), "Accessible route completely avoids stairs")

# Test 6: Cross-floor navigation reaches top floor (L3 Patient Rooms / Recovery)
res_l3 = dijkstra('n-G-main-entrance', 'n-F3-pediatrics', avoid_stairs=True)
test(res_l3 is not None and nodes[res_l3['path'][-1]]['floor'] in ['L3', 'F3'], "Cross-floor path reaches L3 Patient Rooms & Recovery via elevator")

# Test 7: Unreachable destination returns None cleanly
res_invalid = dijkstra('n-G-main-entrance', 'n-nonexistent-node')
test(res_invalid is None, "Nonexistent / unreachable node returns None cleanly without throwing")

print(f"\nTOTAL VERIFICATIONS: {passed} PASSED | {failed} FAILED")
sys.exit(0 if failed == 0 else 1)
