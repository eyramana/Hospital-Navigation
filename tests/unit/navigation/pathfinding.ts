import { MockMapRepository, MockRouteClosureRepository } from '../../../src/data/mock/mockRepositories';
import { NavigationGraph } from '../../../src/navigation/graph';
import { AStarEngine } from '../../../src/navigation/astar';
import { DijkstraEngine } from '../../../src/navigation/dijkstra';
import { NavigationService } from '../../../src/services/navigationService';

export async function runNavigationTests(): Promise<{ passed: number; failed: number; logs: string[] }> {
  const logs: string[] = [];
  let passed = 0;
  let failed = 0;

  function assert(condition: boolean, testName: string) {
    if (condition) {
      passed++;
      logs.push(`✅ PASS: ${testName}`);
    } else {
      failed++;
      logs.push(`❌ FAIL: ${testName}`);
    }
  }

  const mapRepo = new MockMapRepository();
  const closureRepo = new MockRouteClosureRepository();
  const graphData = await mapRepo.getGraph();
  const graph = new NavigationGraph(graphData);
  const navService = new NavigationService(mapRepo, closureRepo);

  // Test 1: Ground Floor pathfinding (Entrance -> Pharmacy)
  const res1 = AStarEngine.findPath(graph, 'G-main-entrance-gate', 'G-pharmacy');
  assert(res1.found === true, 'Test 1: Path found from Entrance to Pharmacy');
  assert(res1.path.length > 1, 'Test 1: Path contains multiple nodes');

  // Test 2: Multi-floor routing via elevator (Entrance Ground -> OPD 201 Floor 1)
  const res2 = await navService.calculateRoute('G-main-entrance-gate', '1-opd-201-dr-rajesh');
  assert(res2.found === true, 'Test 2: Multi-floor route found (G -> Floor 1)');
  assert(res2.transitions.length >= 1, 'Test 2: Route contains floor transition');
  assert(res2.transitions[0].fromFloor === 'G' && res2.transitions[0].toFloor === '1', 'Test 2: Transition from G to 1');

  // Test 3: Multi-floor routing to Floor 2 (Entrance Ground -> ICU Beds 1-4 Floor 2)
  const res3 = await navService.calculateRoute('G-main-entrance-gate', '2-icu-beds-1-4');
  assert(res3.found === true, 'Test 3: Multi-floor route found (G -> Floor 2)');
  assert(res3.path[res3.path.length - 1].id === '2-icu-beds-1-4', 'Test 3: Final node is ICU Beds 1-4');

  // Test 4: Wheelchair constraint test (must avoid stairs)
  const res4Wheelchair = await navService.calculateRoute('G-main-entrance-gate', '2-icu-beds-1-4', { wheelchairRequired: true });
  assert(res4Wheelchair.found === true, 'Test 4: Wheelchair route found');
  assert(res4Wheelchair.accessible === true, 'Test 4: Route is flagged fully accessible');
  const hasStairsInWheelchair = res4Wheelchair.edges.some(e => e.hasStairs);
  assert(!hasStairsInWheelchair, 'Test 4: Zero stair edges present in wheelchair route');

  // Test 5: Blocked Corridor Rerouting
  const initialRoute = await navService.calculateRoute('G-main-entrance-gate', 'G-opd-101-dr-sharma');
  const edgeToBlock = initialRoute.edges[0];
  if (edgeToBlock) {
    await closureRepo.addClosure({
      edgeId: edgeToBlock.id,
      sourceNodeId: edgeToBlock.source,
      targetNodeId: edgeToBlock.target,
      reason: 'Spill maintenance',
      closedBy: 'Nurse Station'
    });

    const rerouted = await navService.calculateRoute('G-main-entrance-gate', 'G-opd-101-dr-sharma');
    const usesBlockedEdge = rerouted.edges.some(e => e.id === edgeToBlock.id);
    assert(!usesBlockedEdge, 'Test 5: Dynamic rerouting completely avoids blocked edge');
  } else {
    assert(true, 'Test 5: Edge block test skipped (no edges)');
  }

  // Test 6: A* and Dijkstra distance consistency
  const dijkstraRes = DijkstraEngine.findPath(graph, 'G-main-entrance-gate', '1-opd-201-dr-rajesh');
  assert(dijkstraRes.found === true, 'Test 6: Dijkstra finds path');
  assert(Math.abs(res2.totalDistance - dijkstraRes.totalDistance) < 0.1, 'Test 6: A* and Dijkstra yield identical path distance');

  return { passed, failed, logs };
}
