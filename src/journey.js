import {
  WebGLRenderer,
  Scene,
  InstancedMesh,
  OrthographicCamera,
  Matrix4,
  Vector3,
  Quaternion,
} from 'three';
import { count, form } from './forms';
import { gripperRig } from './hand';
import { characterRig } from './character';
import { fin, metal } from './metal';

const cache = new Map();
const slots = [...document.querySelectorAll('[data-sculpt]')];
const canvas = document.getElementById('mx-traveller');
const motion = document.querySelector('#motion');
const choices = [...document.querySelectorAll('[data-form]')];
const character = document.querySelector('[data-sculpt="puppet"]');
const moods = document.querySelector('.mx-moods');
const reduce = matchMedia('(prefers-reduced-motion: reduce)');
const media = matchMedia('(max-width:760px)');
const gripper = document.querySelector('[data-sculpt="gripper"]');
const gestures = document.querySelector('.gx-grip');
const status = document.querySelector('.gx-status');
function setupControl(slot, group, change) {
  if (!slot || !group) return;
  group.hidden = false;
  const options = [...group.querySelectorAll('button')];
  options.forEach((option) =>
    option.addEventListener('click', () => {
      change(option);
      // A button near a section boundary may still be visible after the next
      // sculpture has started to appear. Bring its own subject back into view.
      const panel = document.getElementById(slot.dataset.focus).getBoundingClientRect();
      const delta = panel.top + panel.height / 2 - innerHeight * (media.matches ? 0.754 : 0.53);
      if (Math.abs(delta) > panel.height * 0.17) {
        const instant = reduce.matches || document.body.classList.contains('mx-still');
        window.scrollBy({ top: delta, behavior: instant ? 'instant' : 'smooth' });
      }
      options.forEach((item) => item.setAttribute('aria-pressed', String(item === option)));
    }),
  );
}
setupControl(character, moods, (option) => {
  character.dataset.mood = option.dataset.expression;
});
setupControl(gripper, gestures, (option) => {
  gripper.dataset.grip = option.dataset.hand;
  status.textContent = {
    open: 'The gripper reaches forward.',
    turn: 'The gripper turns with the wrist.',
    pinch: 'The gripper closes with your hand.',
  }[gripper.dataset.grip];
  if (canvas.hidden) handPose(gripper.dataset.grip);
});
let handPose;
if (gripper) {
  document.querySelector('.gx-demo').hidden = false;
  handPose = gripperRig(shape('gripper'), shape('pinch'), document.querySelector('.gx-joints'));
  handPose('open');
  choices.forEach((button) =>
    button.addEventListener('click', () => {
      const frame = button.dataset.form === 'glasses' ? 'robot control' : 'sensing';
      slots[0].setAttribute(
        'aria-label',
        '3D model of the ' +
          frame +
          ' glasses. Drag or use the arrow keys to rotate. Press Home to reset.',
      );
    }),
  );
}
function shape(name) {
  if (!cache.has(name)) cache.set(name, form(name));
  return cache.get(name);
}
const looks = {
  callme: [1, 0.25, 0.45],
  watch: [0.61, 0.37, 1],
  puppet: [1, 0.53, 0.19],
  breeze: [0.1, 0.78, 1],
  glasses: [0.08, 0.86, 1],
  gripper: [0.08, 0.72, 1],
  sensing: [1, 0.36, 0.115],
  depth: [0.13, 0.94, 0.67],
};
const clamp = (t) => Math.min(1, Math.max(0, t));
const smooth = (t) => clamp(t) ** 2 * (3 - 2 * clamp(t));
const mix = (a, b, t) => (1 - t) * a + t * b;
const company = !!document.querySelector('.mx-company');
const product = document.querySelector('.bs-feature .mx-device');
function init() {
  const renderer = new WebGLRenderer({
    canvas,
    alpha: true,
    antialias: true,
    powerPreference: 'low-power',
  });
  const scene = new Scene(),
    camera = new OrthographicCamera(-3.68, 3.68, 3.68, -3.68, 0.1, 100);
  camera.position.z = 12;
  const material = metal();
  const mesh = new InstancedMesh(fin(), material, count);
  mesh.frustumCulled = false;
  scene.add(mesh);
  const matrix = new Matrix4(),
    p = new Vector3(),
    s = new Vector3(),
    q = new Quaternion();
  let playing = !reduce.matches,
    tx = 0,
    ty = 0,
    x = 0,
    y = 0,
    drag = null,
    last = 0,
    t = 0,
    frame = 0,
    pixels = 0;
  let poses = [],
    lastPair = '',
    selection = null,
    elapsed = 0,
    ready = false;
  function request() {
    if (!frame && !document.hidden) frame = requestAnimationFrame(draw);
  }
  function resize() {
    const max = media.matches ? 480 : 780;
    const res = Math.ceil(
      Math.min(max, innerWidth * (media.matches ? 1 : 0.49)) * Math.min(2, devicePixelRatio * 1.22),
    );
    if (res !== pixels) {
      renderer.setSize(res, res, false);
      pixels = res;
    }
    request();
  }
  function measure() {
    const notes = document.querySelector('.mx-notes');
    const pinned = document.querySelector('.mx-lab-sticky');
    if (notes) {
      const mask = media.matches
        ? Math.max(0, pinned.getBoundingClientRect().bottom - notes.getBoundingClientRect().top)
        : 0;
      notes.style.setProperty('--mask', mask + 'px');
    }
    const pivot = innerHeight * 0.53;
    poses = slots.map((slot, i) => {
      const r = slot.getBoundingClientRect();
      const focus = slot.dataset.focus
        ? document.getElementById(slot.dataset.focus).getBoundingClientRect()
        : r;
      const anchor =
        focus.top + focus.height / 2 - (slot.dataset.focus && media.matches ? innerHeight * 0.224 : 0);
      const size = slot.classList.contains('mx-original')
        ? Math.min(r.width, r.height) * 1.1
        : Math.min(r.width, r.height);
      return {
        x: r.left + r.width / 2,
        y: r.top + r.height / 2,
        size,
        anchor,
        name: slot.dataset.sculpt,
      };
    });
    let i = 0;
    while (i < poses.length - 1 && poses[i + 1].anchor < pivot) i++;
    const a = poses[i],
      b = poses[i + 1] || a;
    let f = clamp((pivot - a.anchor) / Math.max(1, b.anchor - a.anchor));
    if (!i && b !== a) {
      // Let the first scene settle before the first scroll, even on tall screens.
      const start = Math.max(0, a.anchor + scrollY - pivot);
      f = clamp((scrollY - start) / Math.max(1, b.anchor + scrollY - pivot - start));
    }
    if (a === b) f = 0;
    const lab = slots[i].hasAttribute('data-focus') && slots[i + 1]?.hasAttribute('data-focus');
    // Let a product settle before the visitor starts using the screen controls.
    const dwell = product ? 0.28 : lab ? 0.2 : 0.14;
    const blend = playing ? smooth((f - dwell) / (1 - 2 * dwell)) : Number(f > 0.5);
    const current = blend < 0.5 ? i : Math.min(i + 1, poses.length - 1);
    const selected = slots[current].dataset.focus;
    document.querySelectorAll('.mx-study').forEach((section) => {
      section.classList.toggle('is-current', selected === section.id);
    });
    document.querySelectorAll('.mx-tabs a').forEach((link) => {
      if (link.hash === '#' + selected) link.setAttribute('aria-current', 'true');
      else link.removeAttribute('aria-current');
    });
    const bridge = Math.sin(Math.PI * blend);
    const scale = mix(a.size, b.size, blend) * (1 - bridge * (lab ? 0.18 : 0.35));
    const cx = mix(a.x, b.x, blend),
      cy = mix(a.y, b.y, blend);
    canvas.style.transform =
      'translate3d(' + (cx - scale / 2) + 'px,' + (cy - scale / 2) + 'px,0) scale(' + scale / 600 + ')';
    // On long directories, retire the figure while the reader browses the list.
    const visible =
      company && a !== b
        ? Math.max(clamp((a.y - 70) / (a.size * 0.62)), clamp((innerHeight - b.y) / (b.size * 0.5)))
        : 1;
    canvas.style.opacity = String(visible * (1 - bridge * (lab ? 0.12 : media.matches ? 0.9 : 0.55)));
    const first = i === 0;
    return {
      a: a.name,
      b: b.name,
      blend,
      bridge,
      first,
      off: visible <= 0.001 || cy + scale * 0.55 < 0 || cy - scale * 0.55 > innerHeight,
    };
  }
  function transform(from, to, f) {
    const pose = [];
    for (let j = 0; j < count; j++) {
      const a = from[j],
        b = to[j];
      const phase = smooth(f + 0.1 * Math.sin(f * Math.PI) * Math.sin(j * 0.095));
      p.copy(a.position).lerp(b.position, phase);
      p.z += 0.78 * Math.sin(phase * Math.PI) * Math.cos(j * 0.15);
      q.copy(a.q).slerp(b.q, phase);
      s.copy(a.scale).lerp(b.scale, phase);
      mesh.setMatrixAt(j, matrix.compose(p, q, s));
      if (selection) pose.push({ position: p.clone(), scale: s.clone(), q: q.clone() });
    }
    mesh.instanceMatrix.needsUpdate = true;
    return pose;
  }
  let dirty = true,
    stage,
    rendered = null;
  function update() {
    dirty = true;
    request();
  }
  const rig = character && characterRig(shape('puppet'));
  moods?.addEventListener('click', update);
  gestures?.addEventListener('click', update);
  product?.addEventListener('productchange', update);
  function draw(now) {
    frame = 0;
    if (document.hidden || canvas.hidden) return;
    if (dirty) {
      stage = measure();
      dirty = false;
    }
    if (stage.off) return;
    const dt = Math.min(0.045, (now - last) / 1000);
    last = now;
    if (playing && !drag) t += dt;
    const { a, b, blend, bridge, first } = stage;
    if (selection && first && blend === 0) {
      elapsed += dt;
      const f = playing ? clamp(elapsed / 0.87) : 1;
      rendered = transform(selection, shape(a), f);
      if (f === 1) {
        selection = null;
        rendered = null;
      }
      lastPair = '';
    } else {
      selection = null;
      const key = a + ':' + b + ':' + blend;
      const acting = (a === 'puppet' && blend < 1) || (b === 'puppet' && blend > 0);
      const moving = (a === 'gripper' && blend < 1) || (b === 'gripper' && blend > 0);
      if (moving || acting || key !== lastPair) {
        const pose = acting && rig(character.dataset.mood, t, playing ? dt : 0);
        const arm = moving && handPose(gripper.dataset.grip, playing ? dt : 0);
        const currentShape = (name) =>
          (name === 'puppet' && pose) || (name === 'gripper' && arm) || shape(name);
        const base = currentShape(a);
        transform(base, blend === 0 ? base : currentShape(b), blend);
        lastPair = key;
      }
    }
    const tint = material.uniforms.tint.value;
    const ca = looks[a] || [0, 0, 0],
      cb = looks[b] || [0, 0, 0];
    tint.set(mix(ca[0], cb[0], blend), mix(ca[1], cb[1], blend), mix(ca[2], cb[2], blend));
    x += (tx - x) * 0.19;
    y += (ty - y) * 0.19;
    const amp = (name) =>
      ({ breeze: 0.08, callme: 0.08, knot: 1, orbit: 1, link: 1, people: 0.43, puppet: 0.12 })[name] ??
      0.46;
    const k = mix(amp(a), amp(b), blend);
    const grip = first ? 1 - blend : 0;
    mesh.rotation.set(
      x * grip + k * 0.24 * Math.sin(0.63 * t),
      y * grip + k * 0.45 * Math.sin(0.48 * t) + bridge * 1.45,
      k * 0.12 * Math.sin(0.58 * t) + bridge * 0.46,
      'YXZ',
    );
    mesh.position.y = 0.062 * k * Math.sin(0.94 * t);
    renderer.render(scene, camera);
    if (!ready) {
      document.body.classList.add('mx-running');
      ready = true;
    }
    if ((playing && !drag) || selection || Math.abs(x - tx) + Math.abs(y - ty) > 0.001) request();
  }
  function play(on) {
    playing = on;
    document.body.classList.toggle('mx-still', !on);
    motion.title = (on ? 'Pause' : 'Play') + ' animation';
    motion.setAttribute('aria-label', motion.title);
    motion.querySelector('use').setAttribute('href', on ? '#pause' : '#play');
    update();
  }
  function reset() {
    tx = ty = 0;
    request();
  }
  motion.onclick = () => play(!playing);
  choices.forEach(
    (button) =>
      (button.onclick = () => {
        choices.forEach((el) => el.setAttribute('aria-pressed', String(el === button)));
        selection = selection && rendered ? rendered : shape(slots[0].dataset.sculpt);
        slots[0].dataset.sculpt = button.dataset.form;
        elapsed = 0;
        t = 0;
        reset();
        update();
      }),
  );
  const handle = slots[0];
  handle.onpointerdown = (e) => {
    if (!e.isPrimary) return;
    handle.setPointerCapture(e.pointerId);
    drag = { x: e.clientX, y: e.clientY, tx, ty };
  };
  handle.onpointermove = (e) => {
    if (!drag || !e.isPrimary) return;
    tx = drag.tx + (e.clientY - drag.y) * 0.009;
    ty = drag.ty + (e.clientX - drag.x) * 0.009;
    request();
  };
  handle.onlostpointercapture = () => {
    drag = null;
    request();
  };
  handle.ondblclick = reset;
  handle.onkeydown = (e) => {
    if (e.key === 'Home') reset();
    else if (e.key === 'ArrowDown') tx += 0.25;
    else if (e.key === 'ArrowUp') tx -= 0.25;
    else if (e.key === 'ArrowLeft') ty -= 0.25;
    else if (e.key === 'ArrowRight') ty += 0.25;
    else return;
    e.preventDefault();
    request();
  };
  reduce.addEventListener('change', () => play(!reduce.matches));
  new ResizeObserver(() => {
    resize();
    update();
  }).observe(document.body);
  window.addEventListener('scroll', update, { passive: true });
  window.addEventListener('resize', () => {
    resize();
    update();
  });
  document.addEventListener('visibilitychange', update);
  canvas.addEventListener('webglcontextlost', fallback, { once: true });
  play(playing);
  resize();
}
function fallback() {
  document.body.classList.remove('mx-running');
  canvas.hidden = true;
  if (gripper) {
    motion.hidden = true;
    motion.previousElementSibling.hidden = true;
    choices.forEach(
      (button) =>
        (button.onclick = () => {
          slots[0].dataset.sculpt = button.dataset.form;
          choices.forEach((item) => item.setAttribute('aria-pressed', String(item === button)));
          slots[0].setAttribute('aria-label', button.textContent + ' glasses concept');
        }),
    );
  } else motion.parentElement.hidden = true;
  slots[0].removeAttribute('tabindex');
  slots[0].setAttribute(
    'aria-label',
    gripper ? 'Smart glasses concept' : 'Sculpture of linked metal fins',
  );
  const studies = slots.filter((slot) => slot.dataset.focus);
  if (!studies.length) return;
  const notes = document.querySelector('.mx-notes');
  const pinned = document.querySelector('.mx-lab-sticky');
  function follow() {
    const bounds = notes.getBoundingClientRect();
    const mask = media.matches ? Math.max(0, pinned.getBoundingClientRect().bottom - bounds.top) : 0;
    notes.style.setProperty('--mask', mask + 'px');
    const pivot = innerHeight * (media.matches ? 0.754 : 0.53);
    const distances = studies.map((slot) => {
      const r = document.getElementById(slot.dataset.focus).getBoundingClientRect();
      return Math.abs(r.top + r.height / 2 - pivot);
    });
    const selected = studies[distances.indexOf(Math.min(...distances))];
    studies.forEach((slot) => (slot.style.opacity = slot === selected ? '1' : '0'));
    document.querySelectorAll('.mx-tabs a').forEach((link) => {
      if (link.hash === '#' + selected.dataset.focus) link.setAttribute('aria-current', 'true');
      else link.removeAttribute('aria-current');
    });
  }
  window.addEventListener('scroll', follow, { passive: true });
  window.addEventListener('resize', follow);
  follow();
}
if (canvas && slots.length) {
  try {
    init();
  } catch (error) {
    console.warn('Using static sculpture artwork', error);
    fallback();
  }
}
