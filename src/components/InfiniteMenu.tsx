// Adapted from React Bits Infinite Menu (TS-CSS), https://reactbits.dev/components/infinite-menu
import { useEffect, useRef } from 'react';

export interface InfiniteMenuItem {
  image: string;
  title?: string;
  description?: string;
  link?: string;
}

export interface InfiniteMenuProps {
  items?: InfiniteMenuItem[];
  count?: number;
  tileSize?: number;
  roundness?: number;
  zoom?: number;
  pullBack?: number;
  stretch?: number;
  inertia?: number;
  autoplay?: number;
  frozen?: boolean;
  grayscale?: boolean;
  dim?: number;
  intro?: boolean;
  onUnavailable: () => void;
  onActiveChange?: (item: InfiniteMenuItem, index: number) => void;
  onItemClick?: (item: InfiniteMenuItem, index: number, bounds:()=>DOMRect) => void;
}

type Engine = { loadItems: (list: InfiniteMenuItem[]) => void; wake: () => void };
const LIGHT_LIMIT = 18;

const VERTEX = `#version 300 es
in vec2 aCorner;
in vec4 aTile;
in vec2 aSize;
uniform vec4 uOrientation;
uniform mat4 uProjection;
uniform float uCamera;
uniform float uRadius;
uniform float uTileRadius;
uniform vec4 uSpin;
uniform float uStretch;
uniform float uFloat;
out vec2 vUv;
out float vFront;
flat out float vItem;

vec3 rotate(vec4 q, vec3 v) {
  vec3 t = 2.0 * cross(q.xyz, v);
  return v + q.w * t + cross(q.xyz, t);
}

void main() {
  vec3 center = normalize(rotate(uOrientation, aTile.xyz));
  vec3 reference = abs(center.y) > 0.999 ? vec3(0.0, 0.0, 1.0) : vec3(0.0, 1.0, 0.0);
  vec3 tangent = normalize(cross(reference, center));
  vec3 bitangent = cross(center, tangent);
  float front = max(center.z, 0.0);
  vec2 corner = aCorner * aSize;
  vec3 offset = (tangent * corner.x + bitangent * corner.y) * uTileRadius * mix(0.5, 1.0, front);
  vec3 motion = cross(uSpin.xyz, center);
  float sweep = length(motion);
  if (sweep > 0.0001) {
    vec3 direction = motion / sweep;
    float amount = min(0.9, uSpin.w * uStretch * 0.12) * sweep;
    offset += direction * dot(offset, direction) * amount;
  }
  // Flatten the selected print so its projected aspect matches the original.
  float focus = smoothstep(0.964, 1.0, front);
  vec3 curved = normalize(center * uRadius + offset) * uRadius;
  vec3 world = mix(curved, center * uRadius + offset * 1.32, focus);
  gl_Position = uProjection * vec4(world.xy, world.z - uCamera, 1.0);
  gl_Position.y += focus * uFloat * gl_Position.w;
  // Keep overlapping tiles on distinct depth planes during the orbit.
  gl_Position.z = -center.z * 0.9 * gl_Position.w;
  vUv = aCorner;
  vFront = center.z;
  vItem = aTile.w;
}`;

const FRAGMENT = `#version 300 es
precision highp float;
uniform sampler2D uAtlas;
uniform float uCells;
uniform float uInset;
uniform float uRoundness;
uniform float uGrayscale;
uniform float uDim;
uniform float uReveal;
uniform vec3 uPlaceholder;
uniform vec3 uTone;
in vec2 vUv;
in float vFront;
flat in float vItem;
out vec4 outColor;

void main() {
  float corner = clamp(uRoundness, 0.0, 1.0);
  vec2 q = abs(vUv) - (1.0 - corner);
  float d = length(max(q, 0.0)) + min(max(q.x, q.y), 0.0) - corner;
  float aa = max(fwidth(d), 0.0001);
  float mask = 1.0 - smoothstep(-aa, aa, d);
  float alpha = mask * smoothstep(0.02, 0.4, vFront) * uReveal;
  if (alpha < 0.002) discard;
  vec2 cell = vec2(mod(vItem, uCells), floor(vItem / uCells));
  vec2 local = vec2(vUv.x, -vUv.y) * 0.5 + 0.5;
  vec4 sampled = texture(uAtlas, (cell + uInset + local * (1.0 - 2.0 * uInset)) / uCells);
  vec3 color = mix(uPlaceholder, sampled.rgb, sampled.a);
  float focus = smoothstep(0.93, 0.997, vFront);
  float gray = dot(color, vec3(0.2126, 0.7152, 0.0722));
  color = mix(color, vec3(gray), uGrayscale * (1.0 - focus));
  color = mix(color, uTone, uDim * (1.0 - focus));
  outColor = vec4(color * alpha, alpha);
}`;

const GRID = 12;
const RADIUS = 2;
const FOV = (30 * Math.PI) / 180;
const FRONT = [0, 0, 1];

const clamp = (value: number, min: number, max: number) => Math.min(max, Math.max(min, value));
const dot = (a: number[], b: number[]) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
const cross = (a: number[], b: number[]) => [
  a[1] * b[2] - a[2] * b[1],
  a[2] * b[0] - a[0] * b[2],
  a[0] * b[1] - a[1] * b[0]
];
const normalize = (v: number[]) => {
  const length = Math.hypot(v[0], v[1], v[2]) || 1;
  return [v[0] / length, v[1] / length, v[2] / length];
};
const quatMultiply = (a: number[], b: number[]) => [
  a[3] * b[0] + a[0] * b[3] + a[1] * b[2] - a[2] * b[1],
  a[3] * b[1] - a[0] * b[2] + a[1] * b[3] + a[2] * b[0],
  a[3] * b[2] + a[0] * b[1] - a[1] * b[0] + a[2] * b[3],
  a[3] * b[3] - a[0] * b[0] - a[1] * b[1] - a[2] * b[2]
];
const quatAxisAngle = (axis: number[], angle: number) => {
  const s = Math.sin(angle / 2);
  return [axis[0] * s, axis[1] * s, axis[2] * s, Math.cos(angle / 2)];
};
const quatNormalize = (q: number[]) => {
  const length = Math.hypot(q[0], q[1], q[2], q[3]) || 1;
  return [q[0] / length, q[1] / length, q[2] / length, q[3] / length];
};
const rotate = (q: number[], v: number[]) => {
  const t = cross(q, v).map(value => value * 2);
  const u = cross(q, t);
  return [v[0] + q[3] * t[0] + u[0], v[1] + q[3] * t[1] + u[1], v[2] + q[3] * t[2] + u[2]];
};

const sphere = (count: number) => {
  const golden = Math.PI * (3 - Math.sqrt(5));
  return Array.from({ length: count }, (_, i) => {
    const y = 1 - (2 * (i + 0.5)) / count;
    const ring = Math.sqrt(1 - y * y);
    return [Math.cos(golden * i) * ring, y, Math.sin(golden * i) * ring];
  });
};

const compile = (gl: WebGL2RenderingContext, type: number, source: string) => {
  const shader = gl.createShader(type);
  if (!shader) return null;
  gl.shaderSource(shader, source);
  gl.compileShader(shader);
  if (gl.getShaderParameter(shader, gl.COMPILE_STATUS)) return shader;
  gl.deleteShader(shader);
  return null;
};

const InfiniteMenu = ({
  items = [],
  count = 160,
  tileSize = 0.63,
  roundness = 0.2,
  zoom = 1.65,
  pullBack = 1,
  stretch = 0.6,
  inertia = 0.6,
  autoplay = 3,
  frozen = false,
  grayscale = true,
  dim = 0.5,
  intro = true,
  onUnavailable,
  onActiveChange,
  onItemClick,
}: InfiniteMenuProps) => {
  const rootRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const engineRef = useRef<Engine | null>(null);
  const settings = {
    count: clamp(Math.round(count), 6, 400),
    tileSize: clamp(tileSize, 0.2, 1.2),
    roundness: clamp(roundness, 0, 1),
    zoom: clamp(zoom, 0.2, 4),
    pullBack: clamp(pullBack, 0, 3),
    stretch: clamp(stretch, 0, 3),
    inertia: clamp(inertia, 0, 1),
    autoplay: Math.max(0, autoplay),
    frozen,
    grayscale,
    dim: clamp(dim, 0, 1),
    intro,
  };
  const settingsRef = useRef(settings);
  settingsRef.current = settings;
  const itemsRef = useRef(items);
  itemsRef.current = items;
  const callbacksRef = useRef({ onActiveChange, onItemClick });
  callbacksRef.current = { onActiveChange, onItemClick };

  useEffect(() => {
    const root = rootRef.current;
    const canvas = canvasRef.current;
    const gl = canvas?.getContext('webgl2', { alpha: true, premultipliedAlpha: true, antialias: true });
    if (!root || !canvas || !gl) return onUnavailable();

    const vertex = compile(gl, gl.VERTEX_SHADER, VERTEX);
    const fragment = compile(gl, gl.FRAGMENT_SHADER, FRAGMENT);
    const program = gl.createProgram();
    if (!vertex || !fragment || !program) return onUnavailable();
    gl.attachShader(program, vertex);
    gl.attachShader(program, fragment);
    gl.linkProgram(program);
    if (!gl.getProgramParameter(program, gl.LINK_STATUS)) return onUnavailable();
    gl.useProgram(program);

    const uniforms: Record<string, WebGLUniformLocation | null> = {};
    for (const name of [
      'uOrientation',
      'uProjection',
      'uCamera',
      'uRadius',
      'uTileRadius',
      'uSpin',
      'uStretch',
      'uFloat',
      'uAtlas',
      'uCells',
      'uInset',
      'uRoundness',
      'uGrayscale',
      'uDim',
      'uReveal',
      'uPlaceholder',
      'uTone'
    ]) {
      uniforms[name] = gl.getUniformLocation(program, name);
    }

    const corners: number[] = [];
    const indices: number[] = [];
    for (let y = 0; y <= GRID; y++) {
      for (let x = 0; x <= GRID; x++) corners.push((x / GRID) * 2 - 1, (y / GRID) * 2 - 1);
    }
    for (let y = 0; y < GRID; y++) {
      for (let x = 0; x < GRID; x++) {
        const i = y * (GRID + 1) + x;
        indices.push(i, i + 1, i + GRID + 1, i + 1, i + GRID + 2, i + GRID + 1);
      }
    }

    const vao = gl.createVertexArray();
    gl.bindVertexArray(vao);
    const cornerBuffer = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, cornerBuffer);
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(corners), gl.STATIC_DRAW);
    const cornerLocation = gl.getAttribLocation(program, 'aCorner');
    gl.enableVertexAttribArray(cornerLocation);
    gl.vertexAttribPointer(cornerLocation, 2, gl.FLOAT, false, 0, 0);
    const indexBuffer = gl.createBuffer();
    gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, indexBuffer);
    gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, new Uint16Array(indices), gl.STATIC_DRAW);
    const tileBuffer = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, tileBuffer);
    const tileLocation = gl.getAttribLocation(program, 'aTile');
    gl.enableVertexAttribArray(tileLocation);
    gl.vertexAttribPointer(tileLocation, 4, gl.FLOAT, false, 24, 0);
    gl.vertexAttribDivisor(tileLocation, 1);
    const sizeLocation = gl.getAttribLocation(program, 'aSize');
    gl.enableVertexAttribArray(sizeLocation);
    gl.vertexAttribPointer(sizeLocation, 2, gl.FLOAT, false, 24, 16);
    gl.vertexAttribDivisor(sizeLocation, 1);
    gl.bindVertexArray(null);

    const atlasTexture = gl.createTexture();
    gl.activeTexture(gl.TEXTURE0);
    gl.bindTexture(gl.TEXTURE_2D, atlasTexture);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, 1, 1, 0, gl.RGBA, gl.UNSIGNED_BYTE, new Uint8Array([0, 0, 0, 0]));
    gl.uniform1i(uniforms.uAtlas, 0);

    const reduce = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches ?? false;
    const atlas = { canvas: document.createElement('canvas'), cells: 1, cell: 512, request: 0, dirty: false };
    const drag = { active: false, id: -1, x: 0, y: 0, dx: 0, dy: 0, moved: 0, start: 0 };
    const state = {
      width: 1,
      height: 1,
      tiles: [] as number[][],
      assign: [] as number[],
      count: 0,
      orientation: quatNormalize([0.08, -0.3, 0, 1]),
      axis: [0, 1, 0],
      speed: settingsRef.current.intro && !reduce ? 3.2 : 0,
      camera: 0,
      target: -1,
      front: 0,
      shown: -1,
      moving: true,
      reveal: 0,
      hovered: false,
      focused: false,
      idle: 0,
      settle: 0,

      started: false
    };
    let raf = 0;
    let timer = 0;
    let last = 0;
    let visible = true;
    let alive = true;

    const sizes: number[][] = [];
    const updateTiles = () => {
      const data = new Float32Array(state.count * 6);
      state.tiles.forEach((tile, i) => {
        const index = state.assign[i];
        data.set([...tile, index, ...(sizes[index] ?? [1, 1])], i * 6);
      });
      gl.bindBuffer(gl.ARRAY_BUFFER, tileBuffer);
      gl.bufferData(gl.ARRAY_BUFFER, data, gl.STATIC_DRAW);
    };

    const layout = () => {
      const s = settingsRef.current;
      if (s.count === state.count) return;
      state.count = s.count;
      state.tiles = sphere(s.count);
      const items = Math.max(1, itemsRef.current.length);
      const usage = new Array(items).fill(0);
      state.assign = state.tiles.map(() => -1);
      state.tiles.forEach((tile, i) => {
        const near = state.tiles
          .map((other, j) => [j === i ? -2 : dot(tile, other), j])
          .sort((a, b) => b[0] - a[0])
          .slice(0, 6)
          .map(([, j]) => state.assign[j]);
        let pick = -1;
        for (let k = 0; k < items; k++) {
          const candidate = (i + k) % items;
          if (near.includes(candidate)) continue;
          if (pick < 0 || usage[candidate] < usage[pick]) pick = candidate;
        }
        if (pick < 0) pick = i % items;
        state.assign[i] = pick;
        usage[pick] += 1;
      });
      updateTiles();
      let first = -1;
      let firstZ = -2;
      state.tiles.forEach((tile, i) => {
        const z = rotate(state.orientation, tile)[2];
        if (state.assign[i] === 0 && z > firstZ) {
          firstZ = z;
          first = i;
        }
      });
      state.target = first;
    };

    const uploadAtlas = () => {
      atlas.dirty = false;
      gl.activeTexture(gl.TEXTURE0);
      gl.bindTexture(gl.TEXTURE_2D, atlasTexture);
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, atlas.canvas);
      gl.generateMipmap(gl.TEXTURE_2D);
    };

    const loadItems = (list: InfiniteMenuItem[]) => {
      const request = ++atlas.request;
      sizes.length = 0;
      const total = Math.max(1, list.length);
      atlas.cells = Math.ceil(Math.sqrt(total));
      atlas.cell = clamp(Math.floor(Math.min(gl.getParameter(gl.MAX_TEXTURE_SIZE), root.clientWidth < 700 ? 1536 : 2560) / atlas.cells), 64, 512);
      atlas.canvas.width = atlas.cells * atlas.cell;
      atlas.canvas.height = atlas.cells * atlas.cell;
      const ctx = atlas.canvas.getContext('2d');
      ctx?.clearRect(0, 0, atlas.canvas.width, atlas.canvas.height);
      uploadAtlas();
      state.count = 0;
      layout();
      let pending = list.length;
      if (!pending) state.started = true;
      list.forEach((item, index) => {
        const image = new Image();
        image.crossOrigin = 'anonymous';
        image.decoding = 'async';
        const done = () => {
          pending -= 1;
          if (pending <= 0) state.started = true;
          wake();
        };
        image.onload = () => {
          if (!alive || request !== atlas.request || !ctx) return;
          const size = atlas.cell;
          const longest = Math.max(image.naturalWidth, image.naturalHeight);
          sizes[index] = [image.naturalWidth / longest, image.naturalHeight / longest];
          const x = (index % atlas.cells) * size;
          const y = Math.floor(index / atlas.cells) * size;
          // Store the full frame. The vertex shader restores its proportions.
          ctx.drawImage(image, x, y, size, size);
          atlas.dirty = true;
          done();
        };
        image.onerror = () => {
          if (!alive || request !== atlas.request) return;
          done();
        };
        image.src = item?.image ?? '';
      });
    };

    const tileRadius = () =>
      0.43 * RADIUS * Math.sqrt((4 * Math.PI) / Math.max(1, state.count)) * settingsRef.current.tileSize;

    const restDistance = () => {
      const s = settingsRef.current;
      const aspect = state.width / state.height;
      const span = Math.tan(FOV / 2) * Math.min(1, aspect);
      return RADIUS + tileRadius() / (0.46 * s.zoom * span);
    };

    const nearest = () => {
      let best = 0;
      let bestZ = -2;
      for (let i = 0; i < state.tiles.length; i++) {
        const z = rotate(state.orientation, state.tiles[i])[2];
        if (z > bestZ) {
          bestZ = z;
          best = i;
        }
      }
      return best;
    };

    const neighbor = (from: number, direction: number[]) => {
      const origin = rotate(state.orientation, state.tiles[from]);
      let best = -1;
      let bestScore = Infinity;
      for (let i = 0; i < state.tiles.length; i++) {
        if (i === from) continue;
        const c = rotate(state.orientation, state.tiles[i]);
        if (c[2] < 0) continue;
        const dx = c[0] - origin[0];
        const dy = c[1] - origin[1];
        const length = Math.hypot(dx, dy);
        if (length < 0.0001) continue;
        const align = (dx * direction[0] + dy * direction[1]) / length;
        if (align < 0.55) continue;
        const score = length * (2.2 - align);
        if (score < bestScore) {
          bestScore = score;
          best = i;
        }
      }
      return best;
    };

    let travel = 0;
    const goTo = (index: number) => {
      if (index < 0) return;
      travel = 0;
      state.target = index;
      state.speed = 0;
      state.idle = 0;
      wake();
    };

    const pick = (clientX: number, clientY: number) => {
      const rect = canvas.getBoundingClientRect();
      const aspect = rect.width / rect.height;
      const span = Math.tan(FOV / 2);
      const x = (((clientX - rect.left) / rect.width) * 2 - 1) * aspect;
      const y = 1 - ((clientY - rect.top) / rect.height) * 2;
      const radius = tileRadius();
      let best = -1;
      let bestDistance = Infinity;
      for (let i = 0; i < state.tiles.length; i++) {
        const c = rotate(state.orientation, state.tiles[i]);
        if (c[2] < 0.2) continue;
        const depth = state.camera - c[2] * RADIUS;
        const sx = (c[0] * RADIUS) / (depth * span);
        const sy = (c[1] * RADIUS) / (depth * span);
        const reach = (radius * (0.5 + 0.5 * c[2])) / (depth * span);
        const [w,h] = sizes[state.assign[i]] ?? [1,1];
        const distance = Math.max(Math.abs(sx-x)/w, Math.abs(sy-y)/h);
        if (distance < reach * (i === state.front ? 1.32 : 1) && distance < bestDistance) {
          bestDistance = distance;
          best = i;
        }
      }
      return best;
    };

    let floatY=0;
    // Match the vertex shader's projection, including the front tile's lift.
    const projectedBounds = (index:number) => {
      const rect=canvas.getBoundingClientRect();
      const [x,y,z]=rotate(state.orientation,state.tiles[index]);
      const scale=rect.height/(2*Math.tan(FOV/2)*(state.camera-z*RADIUS));
      const focus=clamp((z-.964)/.036,0,1);
      const lift=focus*focus*(3-2*focus);
      const radius=tileRadius()*scale*(.5+.5*z)*(1+.32*lift);
      const [w,h]=sizes[state.assign[index]] ?? [1,1];
      const cx=rect.left+rect.width/2+x*RADIUS*scale;
      const cy=rect.top+rect.height*(1-floatY*lift)/2-y*RADIUS*scale;
      return new DOMRect(cx-radius*w,cy-radius*h,2*radius*w,2*radius*h);
    };
    const activate = (index: number) => {
      const list = itemsRef.current;
      if (!list.length) return;
      const itemIndex = (state.assign[index] ?? 0) % list.length;
      const item = list[itemIndex];
      const handler = callbacksRef.current.onItemClick;
      if (handler) handler(item, itemIndex,()=>projectedBounds(index));
      else if (item?.link) window.open(item.link, item.link.startsWith('http') ? '_blank' : '_self', 'noopener');
    };

    const report = () => {
      const list = itemsRef.current;
      const index = list.length ? (state.assign[state.front] ?? 0) % list.length : 0;
      if (!state.moving && index !== state.shown) {
        state.shown = index;

        callbacksRef.current.onActiveChange?.(list[index], index);
      }
    };

    const frame = (now: number) => {
      raf = 0;
      if (!alive || !visible) return;
      const s = settingsRef.current;
      if(s.frozen){last=0;return}
      const dt = last ? Math.min(0.05, (now - last) / 1000) : 1 / 60;
      last = now;
      layout();
      if (atlas.dirty) {
        updateTiles();
        uploadAtlas();
      }
      if (state.started) state.reveal = Math.min(1, state.reveal + dt / (reduce ? 0.01 : 0.7));
      const minSide = Math.min(state.width, state.height);

      if (drag.active) {
        if (drag.dx || drag.dy) {
          const length = Math.hypot(drag.dx, drag.dy);
          const angle = (length / minSide) * 2.6;
          const axis = normalize([drag.dy, drag.dx, 0]);
          state.orientation = quatNormalize(quatMultiply(quatAxisAngle(axis, angle), state.orientation));
          const blend = 1 - Math.exp(-dt * 30);
          state.axis = normalize(state.axis.map((value, i) => value + (axis[i] - value) * blend));
          state.speed += (angle / dt - state.speed) * blend;
          drag.dx = 0;
          drag.dy = 0;
        } else {
          state.speed *= Math.exp(-dt * 14);
        }
      } else {
        if (state.speed > 0.0005) {
          state.orientation = quatNormalize(
            quatMultiply(quatAxisAngle(state.axis, state.speed * dt), state.orientation)
          );
          state.speed *= Math.exp(-dt * (6 - 5 * s.inertia));
        } else {
          state.speed = 0;
        }
        const goal = state.target >= 0 ? state.target : nearest();
        const current = rotate(state.orientation, state.tiles[goal]);
        const angle = Math.acos(clamp(dot(current, FRONT), -1, 1));
        const pull = clamp(1 - state.speed / 1.4, 0, 1);
        if (angle > 0.0002 && pull > 0) {
          const axis = cross(current, FRONT);
          let fraction = 1 - Math.exp(-dt * 8);
          if (state.target >= 0) {
            // Advance along the remaining arc with zero velocity at both ends.
            const ease = (t:number) => t*t*t*(10+t*(6*t-15));
            const previous = ease(travel);
            travel = Math.min(1,travel + dt / .92);
            fraction = travel === 1 ? 1 : (ease(travel)-previous)/(1-previous);
          }
          const step = reduce ? angle : angle * fraction * pull;
          if (Math.hypot(axis[0], axis[1], axis[2]) > 1e-6) {
            state.orientation = quatNormalize(quatMultiply(quatAxisAngle(normalize(axis), step), state.orientation));
          }
        } else if (state.target >= 0 && state.speed === 0) {
          state.target = -1;
        }
        state.front = goal;
      }

      const settledAngle = Math.acos(clamp(rotate(state.orientation, state.tiles[state.front])[2], -1, 1));
      const moving = drag.active || state.speed > 0.08 || settledAngle > 0.01;
      state.moving = moving;
      state.settle += ((moving ? 0 : 1) - state.settle) * (1 - Math.exp(-dt * (moving ? 10 : 3)));
      if (!moving) report();

      const rest = restDistance();
      const pullAmount = clamp(drag.active && drag.moved >= 6 ? 1 : state.speed / 2.2, 0, 1);
      const target = rest + s.pullBack * pullAmount * RADIUS * 1.25 + (1 - state.reveal) * RADIUS * 1.5;
      if (!state.camera) state.camera = target + RADIUS;
      state.camera = reduce ? rest : state.camera + (target - state.camera) * (1 - Math.exp(-dt * 4.5));

      // Include time asleep between animation frames in the autoplay interval.
      if (s.autoplay > 0 && state.started && !moving && !state.hovered && !state.focused && !reduce) {
        if (!state.idle) state.idle = now;
        if (now - state.idle >= s.autoplay * 1000) {
          state.idle = 0;
          goTo(neighbor(state.front, [1, 0]));
        }
      } else {
        state.idle = 0;
      }

      const floating = !reduce && s.autoplay > 0 && state.started;
      render(floating ? .009 * Math.sin(now * .00073) : 0);

      const busy =
        moving ||
        (!reduce && Math.abs(target - state.camera) > 0.001) ||
        Math.abs((moving ? 0 : 1) - state.settle) > 0.002 ||
        (state.started && state.reveal < 1) ||
        atlas.dirty;
      if (busy) raf = requestAnimationFrame(frame);
      else {
        last = 0;
        if (floating) timer = window.setTimeout(wake, 36);
        else if (state.idle) {
          clearTimeout(timer);
          timer = window.setTimeout(wake, Math.max(16, s.autoplay * 1000 - (now - state.idle)));
        }
      }
    };

    // Project the anchors only when the gallery draws. CSS handles the drift
    // between frames so idle particles never wake the WebGL renderer.
    const lights = Array.from(root.querySelectorAll<HTMLElement>('.orbit-light'));
    const anchors = new Map<number,HTMLElement>();
    const free = lights.slice();
    const placeLights = (f: number) => {
      if (reduce || !state.started) return;
      const limit = state.width < 700 ? 10 : LIGHT_LIMIT;
      const radius = tileRadius();
      const visibleAnchors = new Set<number>();
      for (let i=0; i<state.tiles.length; i++) {
        const [x,y,z] = rotate(state.orientation,state.tiles[i]);
        if (z < .68) continue;
        const scale = state.height * f / (2 * (state.camera - z * RADIUS));
        const [w,h] = sizes[state.assign[i]] ?? [1,1];
        const focus = clamp((z-.964)/.036,0,1);
        const size = radius * scale * (.5+.5*z) * (1+.32*focus*focus*(3-2*focus));
        for (let j=0; j<2; j++) {
          const angle = i*2.4 + j*2.8;
          const dx = Math.cos(angle), dy = Math.sin(angle);
          const edge = size / Math.max(Math.abs(dx)/w,Math.abs(dy)/h);
          const gap = 16 + (i*13+j*23)%32;
          const left = state.width/2 + x*RADIUS*scale + dx*(edge+gap);
          const top = state.height/2 - y*RADIUS*scale + dy*(edge+gap);
          if (left < -30 || left > state.width+30 || top < -30 || top > state.height+30) continue;
          const key = i*2+j;
          let light = anchors.get(key);
          if (!light) {
            if (anchors.size >= limit) continue;
            light = free.pop()!;
            anchors.set(key, light);
          }
          visibleAnchors.add(key);
          light.style.transform = `translate3d(${left}px,${top}px,0) scale(${.55 + (z - .68) * 2.5})`;
          light.style.opacity = String(state.reveal * clamp((z-.68)*3,0,.9));
        }
      }
      for (const [key, light] of anchors) {
        if (visibleAnchors.has(key) && anchors.size <= limit) continue;
        light.style.opacity='0';
        free.push(light);
        anchors.delete(key);
      }
    };

    const render = (floatOffset=0) => {
      floatY=floatOffset;
      const s = settingsRef.current;
      const aspect = state.width / state.height;
      const f = 1 / Math.tan(FOV / 2);
      placeLights(f);
      const near = 0.05;
      const far = 50;
      const projection = new Float32Array([
        f / aspect,
        0,
        0,
        0,
        0,
        f,
        0,
        0,
        0,
        0,
        (far + near) / (near - far),
        -1,
        0,
        0,
        (2 * far * near) / (near - far),
        0
      ]);
      gl.viewport(0, 0, canvas.width, canvas.height);
      gl.clearColor(0, 0, 0, 0);
      gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
      gl.enable(gl.DEPTH_TEST);
      gl.enable(gl.BLEND);
      gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
      gl.useProgram(program);
      const [qx, qy, qz, qw] = state.orientation;
      gl.uniform4f(uniforms.uOrientation, qx, qy, qz, qw);
      gl.uniformMatrix4fv(uniforms.uProjection, false, projection);
      gl.uniform1f(uniforms.uCamera, state.camera);
      gl.uniform1f(uniforms.uRadius, RADIUS);
      gl.uniform1f(uniforms.uTileRadius, tileRadius());
      gl.uniform4f(uniforms.uSpin, state.axis[0], state.axis[1], state.axis[2], reduce ? 0 : state.speed);
      gl.uniform1f(uniforms.uStretch, s.stretch);
      gl.uniform1f(uniforms.uFloat, floatOffset);
      gl.uniform1f(uniforms.uCells, atlas.cells);
      gl.uniform1f(uniforms.uInset, 0.5 / atlas.cell);
      gl.uniform1f(uniforms.uRoundness, s.roundness);
      gl.uniform1f(uniforms.uGrayscale, s.grayscale ? 1 : 0);
      gl.uniform1f(uniforms.uDim, s.dim * (0.45 + 0.55 * state.settle));
      gl.uniform1f(uniforms.uReveal, state.reveal);
      gl.uniform3f(uniforms.uPlaceholder, 0.13, 0.12, 0.15);
      gl.uniform3f(uniforms.uTone, 0.055, 0.03, 0.065);
      gl.activeTexture(gl.TEXTURE0);
      gl.bindTexture(gl.TEXTURE_2D, atlasTexture);
      gl.bindVertexArray(vao);
      gl.drawElementsInstanced(gl.TRIANGLES, indices.length, gl.UNSIGNED_SHORT, 0, state.tiles.length);
      gl.bindVertexArray(null);
    };

    const wake = () => {
      clearTimeout(timer);
      if (raf || !alive || !visible) return;
      raf = requestAnimationFrame(frame);
    };

    let pressedTile = -1;
    let tapped = false;
    const onPointerDown = (event: PointerEvent) => {
      tapped = false;
      if (!event.isPrimary || event.button !== 0) return;
      pressedTile = pick(event.clientX,event.clientY);
      state.idle = 0;
      canvas.setPointerCapture?.(event.pointerId);
      drag.active = false;
      drag.id = event.pointerId;
      drag.x = event.clientX;
      drag.y = event.clientY;
      drag.dx = 0;
      drag.dy = 0;
      drag.moved = 0;
      drag.start = performance.now();
    };

    const onPointerMove = (event: PointerEvent) => {
      if (!canvas.hasPointerCapture(event.pointerId) || event.pointerId !== drag.id) {
        if (event.pointerType === 'mouse') {
          state.hovered = pick(event.clientX,event.clientY) === state.front;
          if (state.hovered) state.idle = 0;
        }
        return;
      }
      const dx = event.clientX - drag.x;
      const dy = event.clientY - drag.y;
      if (!drag.active && Math.hypot(dx,dy)<6) return;
      drag.active = true;
      state.target = -1;
      drag.x = event.clientX;
      drag.y = event.clientY;
      drag.dx += dx;
      drag.dy += dy;
      drag.moved += Math.hypot(dx, dy);
      wake();
    };

    const onPointerUp = (event: PointerEvent) => {
      if (event.pointerId !== drag.id) return;
      drag.active = false;
      canvas.releasePointerCapture?.(event.pointerId);
      tapped = event.type === 'pointerup' && drag.moved < 6 && performance.now() - drag.start < 450;
      wake();
    };

    // Opening on pointerup lets a phone deliver the same tap's click to the
    // newly mounted backdrop. Complete the gesture on the canvas instead.
    const onClick = (event: MouseEvent) => {
      if (!tapped) return;
      tapped = false;
      const index = pressedTile >= 0 ? pressedTile : pick(event.clientX, event.clientY);
      const rect = canvas.getBoundingClientRect();
      const central = Math.hypot(event.clientX-rect.left-rect.width/2,event.clientY-rect.top-rect.height/2)
        < Math.min(rect.width,rect.height)*.12;
      if (central && state.moving && index < 0) activate(nearest());
      else if (index >= 0 && (central || index === state.front || index === nearest())) activate(index);
      else if (index >= 0) goTo(index);
      wake();
    };

    const onKeyDown = (event: KeyboardEvent) => {
      const directions: Record<string, number[]> = {
        ArrowRight: [1, 0],
        ArrowLeft: [-1, 0],
        ArrowUp: [0, 1],
        ArrowDown: [0, -1]
      };
      if (directions[event.key]) {
        event.preventDefault();
        goTo(neighbor(state.target >= 0 ? state.target : state.front, directions[event.key]));
      } else if (event.key === 'Enter' && event.target === root) {
        event.preventDefault();
        activate(state.front);
      }
    };

    const onLeave = () => {
      state.hovered = false;
      wake();
    };
    const onFocusIn = () => {
      state.focused = root.matches(':focus-visible');
      state.idle = 0;
      wake();
    };
    const onFocusOut = (event: FocusEvent) => {
      if (root.contains(event.relatedTarget as Node | null)) return;
      state.focused = false;
      wake();
    };

    const resize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 1.5);
      state.width = Math.max(1, root.clientWidth);
      state.height = Math.max(1, root.clientHeight);
      canvas.width = Math.round(state.width * dpr);
      canvas.height = Math.round(state.height * dpr);
      render();
      wake();
    };

    engineRef.current = { loadItems, wake };

    canvas.addEventListener('webglcontextlost', onUnavailable);
    canvas.addEventListener('pointerdown', onPointerDown);
    canvas.addEventListener('pointermove', onPointerMove);
    canvas.addEventListener('pointerup', onPointerUp);
    canvas.addEventListener('click', onClick);
    canvas.addEventListener('pointercancel', onPointerUp);
    root.addEventListener('keydown', onKeyDown);
    root.addEventListener('pointerleave', onLeave);
    root.addEventListener('focusin', onFocusIn);
    root.addEventListener('focusout', onFocusOut);
    const resizeObserver = new ResizeObserver(resize);
    resizeObserver.observe(root);
    const visibility = new IntersectionObserver(entries => {
      visible = entries.some(entry => entry.isIntersecting);
      state.idle = 0;
      if (visible) {
        last = 0;
        wake();
      }
    });
    visibility.observe(root);
    layout();
    resize();

    return () => {
      alive = false;
      cancelAnimationFrame(raf);
      clearTimeout(timer);
      engineRef.current = null;
      canvas.removeEventListener('webglcontextlost', onUnavailable);
      canvas.removeEventListener('pointerdown', onPointerDown);
      canvas.removeEventListener('pointermove', onPointerMove);
      canvas.removeEventListener('pointerup', onPointerUp);
      canvas.removeEventListener('click', onClick);
      canvas.removeEventListener('pointercancel', onPointerUp);
      root.removeEventListener('keydown', onKeyDown);
      root.removeEventListener('pointerleave', onLeave);
      root.removeEventListener('focusin', onFocusIn);
      root.removeEventListener('focusout', onFocusOut);
      resizeObserver.disconnect();
      visibility.disconnect();
      gl.deleteTexture(atlasTexture);
      gl.deleteBuffer(cornerBuffer);
      gl.deleteBuffer(indexBuffer);
      gl.deleteBuffer(tileBuffer);
      gl.deleteVertexArray(vao);
      gl.deleteProgram(program);
      gl.deleteShader(vertex);
      gl.deleteShader(fragment);
    };
  }, []);

  useEffect(() => {
    engineRef.current?.loadItems(items);
  }, [items]);

  useEffect(() => {
    engineRef.current?.wake();
  });

  return (
    <div ref={rootRef} className="infinite-menu" tabIndex={0} role="group"
      aria-label="معرض الصور المداري، استخدم الأسهم للتنقل ومفتاح الإدخال لتكبير الصورة">
      <div className="orbit-lights" aria-hidden="true" data-paused={!autoplay}>
        {Array.from({length:LIGHT_LIMIT},(_,i)=>
          <i className="orbit-light" key={i} style={{animationDelay:`-${i*1.73}s`}}/>
        )}
      </div>
      <canvas ref={canvasRef} />
    </div>
  );
};

export default InfiniteMenu;
