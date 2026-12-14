import { Euler, Quaternion, Vector3 } from 'three';

// Illustrative hand landmarks in the first-person camera view. No video input.
const paths = [
  [
    [69, 119],
    [46, 97],
    [31, 83],
    [21, 72],
    [11, 68],
  ],
  [
    [69, 119],
    [51, 62],
    [46, 43],
    [42, 29],
    [40, 18],
  ],
  [
    [69, 119],
    [69, 57],
    [68, 35],
    [68, 20],
    [68, 9],
  ],
  [
    [69, 119],
    [85, 60],
    [89, 39],
    [93, 26],
    [95, 17],
  ],
  [
    [69, 119],
    [100, 67],
    [108, 53],
    [114, 42],
    [118, 34],
  ],
];
const grasp = [
  [
    [69, 119],
    [47, 96],
    [41, 76],
    [48, 64],
    [60, 56],
  ],
  [
    [69, 119],
    [51, 64],
    [44, 45],
    [53, 42],
    [60, 54],
  ],
  [
    [69, 119],
    [69, 59],
    [70, 41],
    [60, 43],
    [63, 55],
  ],
  [
    [69, 119],
    [85, 62],
    [88, 50],
    [80, 46],
    [78, 59],
  ],
  [
    [69, 119],
    [100, 71],
    [107, 60],
    [101, 56],
    [95, 67],
  ],
];
function handDiagram(group) {
  const svg = (name, props) => {
    const el = document.createElementNS('http://www.w3.org/2000/svg', name);
    for (const [key, value] of Object.entries(props)) el.setAttribute(key, value);
    group.appendChild(el);
    return el;
  };
  const lines = [...paths, []].map(() =>
    svg('polyline', {
      fill: 'none',
      stroke: '#81dfff',
      'stroke-width': 2.2,
      'stroke-linejoin': 'round',
    }),
  );
  const markers = paths.map((path) =>
    path.map((_, j) => svg('circle', { r: j === 4 ? 3.8 : 2.6, fill: j === 4 ? '#f3faff' : '#8bbfff' })),
  );
  return (closing, turning) => {
    const palm = [];
    paths.forEach((path, i) => {
      const points = path.map(([x, y], j) => {
        const [u, v] = grasp[i][j];
        const X = x + (u - x) * closing,
          Y = y + (v - y) * closing;
        markers[i][j].setAttribute('cx', X);
        markers[i][j].setAttribute('cy', Y);
        return X + ',' + Y;
      });
      palm.push(points[1]);
      lines[i].setAttribute('points', points.join(' '));
    });
    lines[paths.length].setAttribute('points', palm.join(' '));
    group.setAttribute('transform', 'rotate(' + -32 * turning + ' 72 66)');
  };
}

// The wrist and hand diagram share a time base. Tracking and robot learning are
// proposed capabilities of the glasses, not processes running in this demo.
export function gripperRig(open, shut, group) {
  const diagram = group && handDiagram(group);
  const hand = open.map(({ position, scale, q }) => ({
    position: position.clone(),
    scale: scale.clone(),
    q: q.clone(),
  }));
  const basis = new Euler(0.24, -0.29, -0.045, 'ZXY');
  const pivot = new Vector3(-1.97, 1.06, 0).applyEuler(basis);
  const axis = new Vector3(0, 0, 1).applyEuler(basis);
  const rotation = new Quaternion();
  let closing = 0,
    turning = 0,
    previous = '';
  return function pose(state, dt = 0) {
    const ease = dt ? 1 - Math.exp(-dt * 9) : 1;
    closing += ((state === 'pinch' ? 1 : 0) - closing) * ease;
    turning += ((state === 'open' ? 0 : 1) - turning) * ease;
    const key = closing.toFixed(3) + ',' + turning.toFixed(3);
    if (key === previous) return hand;
    previous = key;
    diagram?.(closing, turning);
    rotation.setFromAxisAngle(axis, turning * 0.66);
    hand.forEach((part, i) => {
      if (open[i].jointName !== 'wrist') return;
      part.position
        .lerpVectors(open[i].position, shut[i].position, closing)
        .sub(pivot)
        .applyQuaternion(rotation)
        .add(pivot);
      part.scale.lerpVectors(open[i].scale, shut[i].scale, closing);
      part.q.slerpQuaternions(open[i].q, shut[i].q, closing).premultiply(rotation);
    });
    return hand;
  };
}
