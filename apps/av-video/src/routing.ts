// Orthogonal visibility routing shared by the interactive canvas and SVG handoff.
export type Point = { x: number; y: number };
export type Obstacle = Point & { width: number; height: number };
export function crosses(a: Point, b: Point, r: Obstacle): boolean {
  return a.y === b.y
    ? a.y > r.y && a.y < r.y + r.height && Math.max(a.x, b.x) > r.x && Math.min(a.x, b.x) < r.x + r.width
    : a.x > r.x && a.x < r.x + r.width && Math.max(a.y, b.y) > r.y && Math.min(a.y, b.y) < r.y + r.height;
}
export type RoutedPath = { path: string; points: Point[]; label: (Point & { width: number }) | undefined; blocked: boolean };
type Segment = [Point, Point];
type Cable = { id: string; target: string; start: Point; end: Point };

const LEAD = 22;
const LANE = 12;
// The canvas recomputes on pointer moves. Keep the extra visibility searches
// and their cable-derived coordinates bounded even for dense patches.
const MAX_DETOURS = 8;
const MAX_RESERVED_SEGMENTS = 8;
const between = (v: number, a: number, b: number) => v >= Math.min(a, b) && v <= Math.max(a, b);

function conflicts([a, b]: Segment, [c, d]: Segment): boolean {
  const horizontal = a.y === b.y, otherHorizontal = c.y === d.y;
  if (horizontal !== otherHorizontal) {
    return horizontal
      ? between(c.x, a.x, b.x) && between(a.y, c.y, d.y)
      : between(a.x, c.x, d.x) && between(c.y, a.y, b.y);
  }
  const axis = horizontal ? "x" : "y", offset = horizontal ? "y" : "x";
  return a[offset] === c[offset] && Math.max(Math.min(a[axis], b[axis]), Math.min(c[axis], d[axis]))
    < Math.min(Math.max(a[axis], b[axis]), Math.max(c[axis], d[axis]));
}

const segments = (points: Point[]): Segment[] => points.slice(1)
  .map((p, i): Segment => [points[i], p])
  .filter(([a, b]) => a.x !== b.x || a.y !== b.y);

export function routeCables(cables: Cable[], boxes: Obstacle[]): Map<string, RoutedPath> {
  const targets = new Map<string, Cable[]>();
  for (const cable of cables) {
    const group = targets.get(cable.target) || [];
    group.push(cable);
    targets.set(cable.target, group);
  }
  const leads = new Map(cables.map(cable => [cable.id, segments([
    cable.start, { ...cable.start, x: cable.start.x + LEAD },
  ]).concat(segments([{ ...cable.end, x: cable.end.x - LEAD }, cable.end]))]));
  const occupied: Segment[] = [];
  const routed = new Map<string, RoutedPath>();
  let detours = MAX_DETOURS;
  for (const group of targets.values()) {
    const ordered = [...group].sort((a, b) => a.end.y - b.end.y);
    const left = Math.max(...group.map(c => c.start.x)) + LEAD;
    const right = ordered[0].end.x - LEAD;
    // An outside jog for the first downward feed, and the reverse for upward
    // feeds, keeps the approach in port order without changing the patch.
    for (const [index, cable] of ordered.entries()) {
      const { id, start, end } = cable;
      const reserved = occupied.concat(cables.filter(other => other.id !== id).flatMap(other => leads.get(other.id)!));
      const spacing = Math.min(LANE * 2, (right - left) / Math.max(group.length, 1));
      const lane = start.y < end.y ? right - spacing * index : left + spacing * index;
      const points = [start, { x: lane, y: start.y }, { x: lane, y: end.y }, end];
      const direct = spacing >= LANE && segments(points).every(segment =>
        !boxes.some(box => crosses(...segment, box)) && !reserved.some(other => conflicts(segment, other)));
      let result = direct ? describePath(points, boxes, false) : orthogonalPath(start, end, boxes);
      if (!direct && !result.blocked && detours > 0) {
        const path = segments(result.points);
        const hits = reserved.filter(other => path.some(segment => conflicts(segment, other)));
        if (hits.length) {
          detours--;
          const alternate = orthogonalPath(start, end, boxes, 20, hits.slice(0, MAX_RESERVED_SEGMENTS));
          if (!alternate.blocked) {
            const candidate = segments(alternate.points);
            const remaining = reserved.filter(other => candidate.some(segment => conflicts(segment, other)));
            if (remaining.length < hits.length) result = alternate;
          }
        }
      }
      routed.set(id, result);
      if (!result.blocked) occupied.push(...segments(result.points));
    }
  }
  return routed;
}

export function orthogonalPath(start: Point, end: Point, boxes: Obstacle[], padding = 20, reserved: Segment[] = []): RoutedPath {
  const obstacles = boxes.map(r => ({ x: r.x - padding, y: r.y - padding, width: r.width + padding * 2, height: r.height + padding * 2 }));
  const from = { x: start.x + padding + 2, y: start.y }, to = { x: end.x - padding - 2, y: end.y };
  const clearance = (v: number) => [v - LANE, v, v + LANE];
  const xs = [...new Set([from.x, to.x, ...obstacles.flatMap(r => [r.x, r.x + r.width]),
    ...reserved.filter(([a, b]) => a.x === b.x).flatMap(([a]) => clearance(a.x))])].sort((a, b) => a - b);
  const ys = [...new Set([from.y, to.y, ...obstacles.flatMap(r => [r.y, r.y + r.height]),
    ...reserved.filter(([a, b]) => a.y === b.y).flatMap(([a]) => clearance(a.y))])].sort((a, b) => a - b);
  const points = ys.flatMap(y => xs.map(x => ({ x, y })));
  const width = xs.length;
  const index = (p: Point) => ys.indexOf(p.y) * width + xs.indexOf(p.x);
  const source = index(from), target = index(to);
  const distance = new Float64Array(points.length).fill(Infinity), previous = new Int32Array(points.length).fill(-1);
  const visited = new Uint8Array(points.length);
  // A* frontier avoids a quadratic scan of the visibility grid on every drag.
  const queue: { at: number; score: number }[] = [];
  const estimate = (at: number) => Math.abs(points[at].x - to.x) + Math.abs(points[at].y - to.y);
  function push(at: number) {
    const entry = { at, score: distance[at] + estimate(at) };
    queue.push(entry);
    let i = queue.length - 1;
    while (i > 0) { const parent = (i - 1) >> 1; if (queue[parent].score <= entry.score) break; queue[i] = queue[parent]; i = parent; }
    queue[i] = entry;
  }
  function pop() {
    const first = queue[0], last = queue.pop()!;
    if (queue.length) {
      let i = 0;
      while (i * 2 + 1 < queue.length) {
        let child = i * 2 + 1;
        if (child + 1 < queue.length && queue[child + 1].score < queue[child].score) child++;
        if (queue[child].score >= last.score) break;
        queue[i] = queue[child]; i = child;
      }
      queue[i] = last;
    }
    return first.at;
  }
  distance[source] = 0; push(source);
  while (queue.length) {
    const current = pop();
    if (visited[current]) continue;
    if (current === target) break;
    visited[current] = 1;
    const candidates = [current - width, current + width];
    if (current % width) candidates.push(current - 1);
    if (current % width < width - 1) candidates.push(current + 1);
    for (const next of candidates) {
      if (next < 0 || next >= points.length || visited[next]) continue;
      const a = points[current], b = points[next];
      if (obstacles.some(r => crosses(a, b, r))) continue;
      const length = Math.abs(a.x - b.x) + Math.abs(a.y - b.y);
      const intersections = reserved.filter(other => conflicts([a, b], other)).length;
      const cost = distance[current] + length + intersections * (1_000 + length * 10);
      if (cost < distance[next]) { distance[next] = cost; previous[next] = current; push(next); }
    }
  }
  const route: Point[] = [];
  if (Number.isFinite(distance[target])) {
    for (let at = target; at !== -1; at = previous[at]) route.unshift(points[at]);
  }
  // Overlapping devices can enclose a port. Do not invent a connected path through them.
  if (!route.length && padding > 2) return orthogonalPath(start, end, boxes, 2, reserved);
  const blocked = !route.length;
  return describePath(blocked ? [start, from] : [start, ...route, end], boxes, blocked);
}

function describePath(points: Point[], boxes: Obstacle[], blocked: boolean): RoutedPath {
  const full = points.filter((p, i) => !i || p.x !== points[i - 1].x || p.y !== points[i - 1].y);
  const compact = full.filter((p, i) => !i || i === full.length - 1 || !((full[i - 1].x === p.x && p.x === full[i + 1].x) || (full[i - 1].y === p.y && p.y === full[i + 1].y)));
  let label: (Point & { width: number }) | undefined;
  for (let i = 1; i < compact.length; i++) {
    const a = compact[i - 1], b = compact[i], length = Math.abs(a.x - b.x);
    if (a.y === b.y && length > (label?.width || 0) && !boxes.some(r => Math.min(a.x, b.x) < r.x + r.width && Math.max(a.x, b.x) > r.x && a.y - 20 < r.y + r.height && a.y > r.y)) label = { x: (a.x + b.x) / 2, y: a.y, width: length };
  }
  return { path: compact.map((p, i) => `${i ? "L" : "M"}${p.x} ${p.y}`).join(" "), points: compact, label, blocked };
}
