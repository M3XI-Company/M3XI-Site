import { Euler, Quaternion, Vector3 } from 'three';

// A neck joint and two animated eye curves give the same face different expressions.
// The immutable source pose is also used when assembling the sculpture on scroll.
export function characterRig(source) {
  const result = source.map(({ position, q, scale }) => ({
    position: position.clone(),
    q: q.clone(),
    scale: scale.clone(),
  }));
  const pivot = new Vector3(0, -0.21, 0);
  const up = new Vector3(0, 1, 0);
  const tangent = new Vector3();
  const turn = new Quaternion();
  const angles = new Euler(0, 0, 0, 'ZXY');
  let happy = 0,
    shy = 0;

  return function pose(expression, seconds = 0, dt = 0) {
    // A zero interval requests a still pose, including reduced motion and printed previews.
    const easing = dt ? 1 - Math.exp(-dt * 7) : 1;
    happy += (Number(expression === 'happy') - happy) * easing;
    shy += (Number(expression === 'shy') - shy) * easing;
    const curious = 1 - happy - shy;
    const time = dt ? seconds : 0;
    const bounce = Math.sin(4.6 * time);
    const look = Math.sin(1.87 * time);
    const blink = dt ? Math.pow(Math.max(0, Math.cos(1.53 * time - 2.65)), 190) : 0;
    const pitch = -0.04 + 0.43 * shy - 0.11 * happy * bounce;
    const yaw = curious * (0.14 + 0.12 * look) - shy * (0.64 + 0.07 * look);
    const tilt = curious * (-0.226 + 0.063 * look) + happy * 0.09 * bounce + shy * 0.14;
    turn.setFromEuler(angles.set(pitch, yaw, tilt));

    for (let i = 0; i < source.length; i++) {
      const rest = source[i];
      if (rest.jointName === 'base') continue;
      const { position, q, scale } = result[i];
      position.copy(rest.position);
      q.copy(rest.q);
      scale.copy(rest.scale);
      if (rest.jointName === 'eye') {
        const sign = Math.sign(position.x);
        const u = (position.y - 1.175) / 0.345;
        const width = 0.31 * happy + 0.13 * shy;
        const height = 0.345 * curious + 0.18 * shy;
        const arch = 0.31 * happy;
        const open = 1 - 0.92 * blink;
        position.x += width * u - 0.13 * shy + blink * 0.14 * u;
        position.y =
          1.175 + (height * u + arch * (0.45 - u * u)) * open - shy * 0.19 + sign * 0.08 * curious;
        tangent.set(width + blink * 0.14, (height - 2 * arch * u) * open, 0);
        scale.y = Math.max(0.028, tangent.length() / 5);
        scale.x = scale.z = rest.scale.x * (1 - 0.34 * happy - 0.33 * shy - 0.55 * blink);
        q.setFromUnitVectors(up, tangent.normalize());
      }
      if (rest.jointName === 'mouth') {
        const u = position.x / 0.34;
        const smile = 0.08 + 0.18 * happy;
        const width = 0.32 + 0.18 * happy - 0.14 * shy;
        position.x = u * width - 0.1 * shy;
        position.y += smile * (u * u - 0.42) - 0.05 * shy;
        tangent.set(width, 2 * smile * u, 0);
        scale.y = tangent.length() / 5;
        q.setFromUnitVectors(up, tangent.normalize());
      }
      position.sub(pivot).applyQuaternion(turn).add(pivot);
      q.premultiply(turn);
    }
    return result;
  };
}
