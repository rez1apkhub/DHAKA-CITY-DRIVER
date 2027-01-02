import * as THREE from 'three';

// Lightweight procedural PBR detail maps. Data maps are generated once and shared
// across meshes to keep mobile memory and draw-call costs predictable.
const cache = new Map();
const seeded = (seed) => () => { seed = (seed * 1664525 + 1013904223) >>> 0; return seed / 4294967296; };

function makeMaps(kind = 'concrete', size = 256) {
  if (cache.has(kind)) return cache.get(kind);
  const rand = seeded(({ asphalt: 91, concrete: 143, fabric: 211, paint: 317, rubber: 419, bark: 523 }[kind] || 701));
  const height = new Uint8Array(size * size);
  const rough = new Uint8Array(size * size);
  const base = ({ asphalt: 112, concrete: 138, fabric: 126, paint: 105, rubber: 92, bark: 120 }[kind] || 120);
  for (let y = 0; y < size; y++) for (let x = 0; x < size; x++) {
    const i = y * size + x;
    let v = (rand() - 0.5) * ({ asphalt: 62, concrete: 34, fabric: 20, paint: 9, rubber: 15, bark: 52 }[kind] || 24);
    if (kind === 'fabric') v += Math.sin(x * 0.78) * 7 + Math.sin(y * 0.78) * 7;
    if (kind === 'bark') v += Math.sin(x * 0.11 + Math.sin(y * 0.07) * 2) * 17;
    if (kind === 'asphalt' && rand() > 0.992) v -= 28;
    height[i] = Math.max(0, Math.min(255, base + v));
    rough[i] = Math.max(0, Math.min(255, ({ asphalt: 238, concrete: 226, fabric: 244, paint: 104, rubber: 250, bark: 248 }[kind] || 220) + (rand() - 0.5) * 36));
  }
  const canvasFrom = (pixels, channels = 1) => {
    const c = document.createElement('canvas'); c.width = c.height = size;
    const ctx = c.getContext('2d',{willReadFrequently:true}); const im = ctx.createImageData(size, size);
    for (let i = 0; i < size * size; i++) {
      const v = pixels[i], o = i * 4;
      im.data[o] = channels === 3 ? pixels[o] : v;
      im.data[o + 1] = channels === 3 ? pixels[o + 1] : v;
      im.data[o + 2] = channels === 3 ? pixels[o + 2] : v;
      im.data[o + 3] = 255;
    }
    ctx.putImageData(im, 0, 0); const t = new THREE.CanvasTexture(c);
    t.wrapS = t.wrapT = THREE.RepeatWrapping; t.generateMipmaps = true;
    t.minFilter = THREE.LinearMipmapLinearFilter; t.magFilter = THREE.LinearFilter; t.anisotropy = 4;
    return t;
  };
  const roughnessMap = canvasFrom(rough);
  const bumpMap = canvasFrom(height);
  const normal = new Uint8Array(size * size * 4);
  for (let y = 0; y < size; y++) for (let x = 0; x < size; x++) {
    const i = y * size + x, l = height[y * size + (x + size - 1) % size], r = height[y * size + (x + 1) % size];
    const u = height[((y + size - 1) % size) * size + x], d = height[((y + 1) % size) * size + x];
    let nx = (l - r) / 255 * 2.2, ny = (u - d) / 255 * 2.2, nz = 1;
    const len = Math.hypot(nx, ny, nz); nx /= len; ny /= len; nz /= len;
    normal[i * 4] = (nx * 0.5 + 0.5) * 255; normal[i * 4 + 1] = (ny * 0.5 + 0.5) * 255;
    normal[i * 4 + 2] = (nz * 0.5 + 0.5) * 255; normal[i * 4 + 3] = 255;
  }
  const normalMap = canvasFrom(normal, 3);
  const maps = { roughnessMap, bumpMap, normalMap };
  cache.set(kind, maps); return maps;
}

export function applyPBR(material, kind, strength = 0.035) {
  const maps = makeMaps(kind);
  material.roughnessMap = maps.roughnessMap;
  material.normalMap = maps.normalMap;
  material.bumpMap = maps.bumpMap;
  material.bumpScale = strength;
  material.normalScale = new THREE.Vector2(kind === 'asphalt' ? 0.48 : 0.28, kind === 'asphalt' ? 0.48 : 0.28);
  material.needsUpdate = true;
  return material;
}

export function pbrMaterial(color, kind, options = {}) {
  const material = new THREE.MeshStandardMaterial({ color, roughness: 0.82, metalness: 0.02, ...options });
  return applyPBR(material, kind, options.bumpScale ?? 0.035);
}
