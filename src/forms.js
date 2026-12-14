import { Vector3 as V, Quaternion, Euler, CatmullRomCurve3 } from 'three';

// Each silhouette has the same number of individually articulated aluminium fins.
// Distribute them by distance, so tight curves don't bunch up at the bends.
export const count = 158;
const { sin, cos, PI } = Math,
  tau = 2 * PI;
const up = new V(0, 1, 0);
const point = (a) => new V(...a);

export function form(name) {
  const parts = [];
  let jointName;
  let orientation = [0, 0, 0];
  function curve(weight, path, radius, round = true, cap = false) {
    parts.push({ weight, path, radius, round, cap, jointName });
  }
  function rod(weight, a, b, r, rEnd = r) {
    const v = point(a),
      w = point(b);
    curve(
      weight,
      (t) => v.clone().lerp(w, t),
      (t) => r + (rEnd - r) * t,
      false,
      true,
    );
  }
  function bent(weight, coords, r, loop = false) {
    const path = new CatmullRomCurve3(coords.map(point), loop);
    curve(weight, (t) => path.getPoint(t), r, loop);
  }
  function frame(weight, x, y, z, w, h, r, thick) {
    const corners = [];
    for (const [a, b, s] of [
      [1, 1, 0],
      [-1, 1, 1],
      [-1, -1, 2],
      [1, -1, 3],
    ]) {
      for (let k = 0; k <= 6; k++) {
        const ang = ((s + k / 6) * PI) / 2;
        corners.push([x + a * (w - r) + r * cos(ang), y + b * (h - r) + r * sin(ang), z]);
      }
    }
    bent(weight, corners, thick, true);
  }
  function ball(n, x, y, z, r) {
    curve(
      n,
      (t) => new V(x, y + (2 * t - 1) * r, z),
      (t) => r * Math.sqrt(Math.max(0, 1 - (2 * t - 1) ** 2)),
      false,
    );
  }
  function joint(x, y, z, r) {
    rod(7, [x, y, z - r * 0.83], [x, y, z + r * 0.83], r);
    rod(3, [x, y, z + r * 0.8], [x, y, z + r * 0.94], r * 0.58);
  }
  switch (name) {
    case 'knot':
      orientation = [0.23, -0.27, 0.31];
      curve(
        1,
        (t) => {
          const a = t * tau,
            r = 1.82 + 0.84 * cos(3 * a);
          return new V(r * cos(2 * a), r * sin(2 * a), 1.02 * sin(3 * a));
        },
        0.727,
      );
      break;
    case 'link':
      orientation = [-0.12, -0.28, -0.05];
      for (const s of [-1, 1])
        curve(
          1,
          (t) =>
            new V(1.54 * cos(t * tau) + s * 0.9, 1.4 * sin(t * tau), 0).applyEuler(
              new Euler(s * 0.78, 0, 0.73, 'ZXY'),
            ),
          0.6,
        );
      break;
    case 'orbit':
      orientation = [0.23, 0.16, 0.68];
      curve(1, (t) => new V(2.48 * cos(t * tau), 1.35 * sin(2 * t * tau), 1.24 * sin(t * tau)), 0.68);
      break;
    case 'breeze':
    case 'callme': {
      const sign = name === 'breeze' ? 1 : -1;
      orientation = [0, 0, sign * 0.12];
      frame(100, 0, 0, 0, 1.33, 2.65, 0.53, 0.21);
      curve(
        58,
        (t) =>
          new V(
            2.89 * cos(t * tau),
            0.95 * sin(t * tau) + sign * 1.14 * cos(t * tau),
            1.62 * sin(t * tau) - 1.9,
          ),
        0.12,
      );
      break;
    }
    case 'gripper':
    case 'pinch':
    case 'robot':
      orientation = [0.24, -0.29, -0.045];
      rod(8, [0.96, -2.35, 0], [0.96, -1.93, 0], 1.29, 1.24);
      rod(7, [0.96, -1.93, 0], [0.96, -1.29, 0], 1.16, 0.61);
      rod(24, [0.96, -1.26, 0], [2, 1.21, 0], 0.54, 0.4);
      joint(0.96, -1.27, 0, 0.69);
      joint(2, 1.21, 0, 0.55);
      rod(24, [2, 1.21, 0], [-0.66, 2.14, 0], 0.42, 0.33);
      joint(-0.66, 2.14, 0, 0.45);
      rod(15, [-0.66, 2.14, 0], [-1.97, 1.06, 0], 0.23, 0.29);
      joint(-1.97, 1.06, 0, 0.32);
      if (name !== 'robot') jointName = 'wrist';
      rod(5, [-1.97, 1.06, 0], [-1.97, 0.51, 0], 0.22, 0.34);
      rod(11, [-2.5, 0.51, 0], [-1.44, 0.51, 0], 0.12);
      if (name !== 'robot') {
        // Both illustrated grips have identical fin counts and wrist positions.
        const closed = name === 'pinch';
        for (const side of [-1, 1]) {
          bent(
            17,
            [
              [-1.97 + 0.51 * side, 0.51, 0],
              [-1.97 + (closed ? 0.46 : 0.87) * side, -0.11, 0],
              [-1.97 + (closed ? 0.13 : 0.83) * side, -0.77, 0],
            ],
            0.122,
          );
        }
        break;
      }
      for (const s of [-1, 1])
        bent(
          11,
          [
            [-1.97 + 0.51 * s, 0.51, 0],
            [-1.97 + 0.76 * s, 0.08, 0],
            [-1.97 + 0.54 * s, -0.53, 0],
          ],
          0.105,
        );
      ball(12, -1.97, -0.47, 0, 0.45);
      break;
    case 'glasses':
      orientation = [0.36, -0.39, -0.11];
      for (const s of [-1, 1]) {
        frame(53, s * 1.57, -0.2, 1.58, 1.24, 0.94, 0.64, 0.17);
        bent(
          24,
          [
            [s * 2.7, 0.29, 1.56],
            [s * 2.97, 0.31, 1.38],
            [s * 2.87, 0.31, -0.4],
            [s * 2.78, 0.25, -1.95],
            [s * 2.62, -0.38, -2.73],
          ],
          (t) => 0.11 + 0.085 * Math.max(0, 1 - t * 2),
        );
      }
      bent(
        7,
        [
          [-0.39, -0.02, 1.58],
          [0, 0.17, 1.61],
          [0.39, -0.02, 1.58],
        ],
        0.125,
      );
      break;
    case 'sensing':
    case 'depth':
      // Same wraparound frame viewed from the opposite side for the mobility study.
      orientation = name === 'sensing' ? [0.31, 0.4, 0.11] : [0.19, -0.48, -0.14];
      bent(
        84,
        [
          [-2.86, 0.56, 0.52],
          [-2.44, 0.93, 1.02],
          [0, 1.05, 1.59],
          [2.44, 0.93, 1.02],
          [2.86, 0.56, 0.52],
          [2.58, -0.91, 0.82],
          [1.32, -1.07, 1.37],
          [0.65, -0.85, 1.52],
          [0, -0.14, 1.57],
          [-0.65, -0.85, 1.52],
          [-1.32, -1.07, 1.37],
          [-2.58, -0.91, 0.82],
        ],
        0.172,
        true,
      );
      for (const s of [-1, 1]) {
        bent(
          21,
          [
            [s * 2.82, 0.53, 0.58],
            [s * 2.82, 0.54, -0.5],
            [s * 2.62, 0.51, -1.87],
            [s * 2.47, -0.11, -2.56],
          ],
          (t) => 0.23 - 0.125 * t,
        );
        joint(s * 2.36, 0.85, 1.2, 0.29);
      }
      rod(12, [-0.58, 1.04, 1.66], [0.58, 1.04, 1.66], 0.245);
      break;
    case 'watch':
      orientation = [0.32, -0.62, -0.25];
      for (const s of [-1, 1]) {
        const pts = [
          [0, s * 1.16, 1.64],
          [0, s * 2.23, 1.32],
          [0, s * 2.67, 0],
          [0, s * 2.1, -1.22],
          [0, 0, -1.8],
        ];
        for (const x of [-0.52, -0.26, 0, 0.26, 0.52])
          bent(
            15,
            pts.map(([, y, z]) => [x, y, z]),
            0.157,
          );
      }
      frame(66, 0, 0, 1.64, 1.24, 1.4, 0.63, 0.24);
      rod(6, [1.35, 0.42, 1.69], [1.64, 0.42, 1.69], 0.22);
      for (const x of [-0.8, -0.4, 0, 0.4, 0.8]) rod(8, [x, -1.05, 1.51], [x, 1.05, 1.51], 0.235);
      rod(10, [0, 0, 1.98], [-0.58, 0.41, 1.98], 0.09);
      rod(10, [0, 0, 1.98], [0.73, 0.65, 1.98], 0.087);
      ball(6, 0, 0, 2, 0.14);
      break;
    case 'puppet':
      // A desk robot. The neck stays attached while the face turns around it.
      jointName = 'head';
      frame(66, 0, 0.96, 0, 1.73, 1.12, 0.76, 0.247);
      for (const sign of [-1, 1]) {
        rod(5, [sign * 1.84, 0.94, -0.045], [sign * 2.18, 0.94, -0.045], 0.44, 0.33);
      }
      rod(6, [0, 2.15, 0], [0, 2.66, 0], 0.073);
      ball(5, 0, 2.78, 0, 0.195);
      for (const sign of [-1, 1]) {
        jointName = 'eye';
        rod(10, [0.74 * sign, 0.83, 0.1], [0.74 * sign, 1.52, 0.1], 0.152);
      }
      jointName = 'mouth';
      rod(10, [-0.34, 0.52, 0.09], [0.34, 0.52, 0.09], 0.072);
      jointName = 'base';
      rod(5, [0, -0.76, 0], [0, -0.17, 0], 0.38);
      rod(18, [0, -2.37, 0], [0, -0.68, 0], 0.81, 1.04);
      for (const sign of [-1, 1]) {
        rod(7, [1.24 * sign, -1.98, 0], [1.21 * sign, -0.87, 0], 0.22, 0.34);
      }
      rod(4, [0, -2.65, 0], [0, -2.39, 0], 0.78, 0.81);
      break;
    case 'people':
      orientation = [0.11, -0.31, 0];
      for (const s of [-1, 1, 0]) {
        const x = s * 1.92,
          z = s === 0 ? 0.95 : -0.91,
          y = s === 0 ? 0.23 : -0.18,
          r = s === 0 ? 0.78 : 0.6;
        ball(16, x, 0.99 + y, z, r);
        bent(
          34,
          [
            [x - r * 1.58, -1.74 + y, z],
            [x - r * 1.36, -0.88 + y, z],
            [x, -0.31 + y, z],
            [x + r * 1.36, -0.88 + y, z],
            [x + r * 1.58, -1.74 + y, z],
          ],
          r * 0.48,
        );
      }
      break;
    default:
      throw new Error('Unknown sculpture ' + name);
  }
  const ribs = [],
    rotation = new Quaternion().setFromEuler(new Euler(...orientation, 'ZXY'));
  const total = parts.reduce((sum, p) => sum + p.weight, 0);
  let offset = 0;
  for (const { weight, path, radius, round, cap, jointName } of parts) {
    offset += weight;
    const n = Math.round((count * offset) / total) - ribs.length;
    const length = [0],
      N = round ? 960 : 120;
    for (let j = 1; j <= N; j++) length.push(length[j - 1] + path(j / N).distanceTo(path((j - 1) / N)));
    let k = 1;
    for (let j = 0; j < n; j++) {
      const d = (length[N] * (j + 0.5)) / n;
      while (length[k] < d) k++;
      const t = (k - 1 + (d - length[k - 1]) / (length[k] - length[k - 1])) / N;
      const position = path(t).applyQuaternion(rotation);
      const axis = path(Math.min(1, t + 0.00015))
        .sub(path(Math.max(0, t - 0.00015)))
        .normalize()
        .applyQuaternion(rotation);
      const q = new Quaternion().setFromUnitVectors(up, axis);
      const r =
        (typeof radius === 'function' ? radius(t) : radius) *
        (cap && (j === 0 || j === n - 1) ? 0.92 : 1);
      ribs.push({ position, q, scale: new V(r, length[N] / n, r), jointName });
    }
  }
  return ribs;
}
