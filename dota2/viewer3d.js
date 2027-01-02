import * as THREE from "three";
import { OrbitControls } from "three/addons/controls/OrbitControls.js";
import { GLTFLoader } from "three/addons/loaders/GLTFLoader.js";
import * as SkeletonUtils from "three/addons/utils/SkeletonUtils.js";

const gltfCache = new Map();
const loader = new GLTFLoader();

async function loadGltfCached(url) {
  if (!gltfCache.has(url)) {
    gltfCache.set(url, loader.loadAsync(url).catch((err) => {
      gltfCache.delete(url);
      throw err;
    }));
  }
  return gltfCache.get(url);
}

function fixMaterials(root) {
  root.traverse((obj) => {
    if (!obj.isMesh) return;
    obj.castShadow = true;
    obj.receiveShadow = true;
    obj.frustumCulled = false;
    const mats = Array.isArray(obj.material) ? obj.material : [obj.material];
    for (const m of mats) {
      if (!m) continue;
      m.side = THREE.DoubleSide;
      if (m.map) m.map.colorSpace = THREE.SRGBColorSpace;
      // Source 2 hero.vfx _orm_ / specmask textures pack low roughness & high specular into channels
      // that blow out into bright white/pink glare under standard glTF PBR. Normalize cleanly:
      if (m.roughness !== undefined) m.roughness = Math.max(m.roughness, 0.78);
      if (m.metalness !== undefined) m.metalness = Math.min(m.metalness, 0.2);
      if (m.specularIntensity !== undefined) m.specularIntensity = Math.min(m.specularIntensity, 0.16);
      if (m.specularColor && m.specularColor.isColor) m.specularColor.setRGB(0.45, 0.45, 0.48);
      if (m.emissiveIntensity !== undefined) m.emissiveIntensity = Math.min(m.emissiveIntensity, 0.5);
      // Avoid blown-out mirror spots from Source 2 detailmask packed as roughnessMap/metalnessMap
      if (m.roughnessMap && m.metalnessMap && m.roughnessMap === m.metalnessMap) {
        m.metalness = 0.15;
        m.roughness = 0.85;
      }
      m.needsUpdate = true;
    }
  });
}

function collectBoneMap(root) {
  const map = new Map();
  root.traverse((obj) => {
    if (obj.isBone && obj.name && !map.has(obj.name)) {
      map.set(obj.name, obj);
    }
  });
  return map;
}

function rebindCosmeticToHero(cosScene, heroBoneMap) {
  let matchedTotal = 0;
  cosScene.traverse((obj) => {
    if (!obj.isSkinnedMesh || !obj.skeleton) return;
    const origBones = obj.skeleton.bones;
    const newBones = [];
    let matched = 0;
    for (let i = 0; i < origBones.length; i++) {
      const b = origBones[i];
      const hb = heroBoneMap.get(b.name);
      if (hb) {
        newBones.push(hb);
        matched++;
      } else {
        newBones.push(b);
      }
    }
    if (matched > 0) {
      matchedTotal += matched;
      const newSkel = new THREE.Skeleton(newBones, obj.skeleton.boneInverses.slice());
      obj.bind(newSkel, obj.bindMatrix);
    }
  });
  return matchedTotal;
}

export class DotaWardrobe3D {
  constructor(container, opts = {}) {
    this.container = container;
    this.onAnimsReady = opts.onAnimsReady || null;
    this.onStatus = opts.onStatus || null;
    this.disposed = false;
    this.loadSeq = 0;
    this.autoRotate = true;

    const w = Math.max(280, container.clientWidth || 360);
    const h = Math.max(240, container.clientHeight || 320);

    this.scene = new THREE.Scene();
    this.camera = new THREE.PerspectiveCamera(34, w / h, 0.05, 200);
    this.camera.position.set(0.6, 1.45, 3.8);

    this.renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true, powerPreference: "high-performance" });
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    this.renderer.setSize(w, h);
    this.renderer.outputColorSpace = THREE.SRGBColorSpace;
    this.renderer.toneMapping = THREE.ACESFilmicToneMapping;
    this.renderer.toneMappingExposure = 1.18;
    container.innerHTML = "";
    container.appendChild(this.renderer.domElement);

    // Balanced Dota 2 Armory 3-Point Studio Lighting (bright & crisp, no glare!)
    const hemi = new THREE.HemisphereLight(0xe0e7ff, 0x2f1d4a, 1.55);
    this.scene.add(hemi);

    const keyLight = new THREE.DirectionalLight(0xfff6ea, 1.95);
    keyLight.position.set(3.2, 5.2, 4.8);
    this.scene.add(keyLight);

    const rimLight = new THREE.DirectionalLight(0x7dd3fc, 1.15);
    rimLight.position.set(-4.0, 3.5, -3.5);
    this.scene.add(rimLight);

    const fillLight = new THREE.DirectionalLight(0xf3d48c, 0.85);
    fillLight.position.set(-3.0, 1.8, 3.8);
    this.scene.add(fillLight);

    // Subtle Dota 2 Loadout Podium Disc (meter scale: radius 1.35)
    const pedGeo = new THREE.CylinderGeometry(1.3, 1.46, 0.14, 48);
    const pedMat = new THREE.MeshStandardMaterial({
      color: 0x1b132e,
      roughness: 0.58,
      metalness: 0.4,
      transparent: true,
      opacity: 0.92,
    });
    this.pedestal = new THREE.Mesh(pedGeo, pedMat);
    this.pedestal.position.y = -0.07;
    this.scene.add(this.pedestal);

    const ringGeo = new THREE.RingGeometry(1.24, 1.31, 64);
    const ringMat = new THREE.MeshBasicMaterial({ color: 0xe4b863, side: THREE.DoubleSide, transparent: true, opacity: 0.65 });
    this.ring = new THREE.Mesh(ringGeo, ringMat);
    this.ring.rotation.x = -Math.PI / 2;
    this.ring.position.y = 0.008;
    this.scene.add(this.ring);

    this.heroGroup = new THREE.Group();
    this.scene.add(this.heroGroup);

    this.controls = new OrbitControls(this.camera, this.renderer.domElement);
    this.controls.enableDamping = true;
    this.controls.dampingFactor = 0.07;
    this.controls.enablePan = false;
    this.controls.minDistance = 1.6;
    this.controls.maxDistance = 9.0;
    this.controls.target.set(0, 1.05, 0);
    this.controls.autoRotate = this.autoRotate;
    this.controls.autoRotateSpeed = 1.6;
    this.controls.addEventListener("start", () => {
      if (this.autoRotate) {
        this.autoRotate = false;
        this.controls.autoRotate = false;
      }
    });

    this.mixer = null;
    this.actions = new Map();
    this.activeAction = null;
    this.clock = new THREE.Clock();

    this._onResize = () => {
      if (this.disposed) return;
      const cw = Math.max(260, this.container.clientWidth || 360);
      const ch = Math.max(240, this.container.clientHeight || 320);
      this.camera.aspect = cw / ch;
      this.camera.updateProjectionMatrix();
      this.renderer.setSize(cw, ch);
    };
    this._ro = typeof ResizeObserver !== "undefined" ? new ResizeObserver(this._onResize) : null;
    if (this._ro) this._ro.observe(this.container);

    this._animate = () => {
      if (this.disposed) return;
      this._raf = requestAnimationFrame(this._animate);
      const dt = Math.min(0.05, this.clock.getDelta());
      if (this.mixer) this.mixer.update(dt);
      this.controls.update();
      this.renderer.render(this.scene, this.camera);
    };
    this._animate();
  }

  setAutoRotate(on) {
    this.autoRotate = !!on;
    this.controls.autoRotate = this.autoRotate;
  }

  playAnimation(name) {
    const act = this.actions.get(name);
    if (!act || act === this.activeAction) return;
    if (this.activeAction) this.activeAction.fadeOut(0.22);
    act.reset().fadeIn(0.22).play();
    this.activeAction = act;
  }

  resetCamera(box) {
    const size = new THREE.Vector3();
    const center = new THREE.Vector3();
    box.getSize(size);
    box.getCenter(center);
    const maxDim = Math.max(size.x, size.y, size.z, 1.5);
    const dist = maxDim * 2.15;
    this.controls.target.set(center.x, center.y + 0.08, center.z);
    this.camera.position.set(center.x + dist * 0.2, center.y + maxDim * 0.16, center.z + dist);
    this.controls.minDistance = maxDim * 0.8;
    this.controls.maxDistance = maxDim * 4.5;
    this.controls.update();
  }

  async loadOutfit(hero3d, equippedList, ver = "499", preserveCamera = false) {
    const seq = ++this.loadSeq;
    if (this.onStatus && !preserveCamera) this.onStatus("loading");

    // 1. Decide base hero model (default base OR Arcana/Persona replacement base!)
    let baseUrl = hero3d.base;
    const eqParts = [];
    const replacedSlots = new Set();

    for (const itemId of equippedList) {
      const it3d = hero3d.items && hero3d.items[itemId];
      if (!it3d) continue;
      if (it3d.base) {
        baseUrl = it3d.base;
      }
      if (it3d.parts) {
        for (const p of it3d.parts) {
          eqParts.push(p);
          if (p.slot) replacedSlots.add(p.slot);
        }
      }
    }

    // 2. Collect default slot models strictly NOT covered by equipped cosmetics (never strip head/mask!)
    const defParts = [];
    if (hero3d.defaults) {
      for (const [slot, url] of Object.entries(hero3d.defaults)) {
        if (slot.includes("persona")) continue;
        if (replacedSlots.has(slot)) continue;
        defParts.push({ slot, glb: url });
      }
    }

    try {
      const baseGltf = await loadGltfCached(`${baseUrl}?v=${ver}`);
      if (this.disposed || seq !== this.loadSeq) return;

      // Clear previous hero meshes
      while (this.heroGroup.children.length) {
        this.heroGroup.remove(this.heroGroup.children[0]);
      }
      if (this.mixer) {
        this.mixer.stopAllAction();
        this.mixer = null;
      }
      this.actions.clear();
      this.activeAction = null;

      const baseRoot = SkeletonUtils.clone(baseGltf.scene);
      // Dota 2 Source 2 models are Z-up or Y-up; Source2Viewer glTF export is Y-up facing +Z/+X
      fixMaterials(baseRoot);
      this.heroGroup.add(baseRoot);
      baseRoot.updateMatrixWorld(true);

      const heroBoneMap = collectBoneMap(baseRoot);

      // Load all default + equipped cosmetic parts in parallel and bind to live hero skeleton!
      const allParts = [...defParts, ...eqParts];
      const loadedParts = await Promise.all(
        allParts.map((p) => loadGltfCached(`${p.glb}?v=${ver}`).then((g) => ({ p, g })).catch(() => null))
      );
      if (this.disposed || seq !== this.loadSeq) return;

      for (const entry of loadedParts) {
        if (!entry) continue;
        const partRoot = SkeletonUtils.clone(entry.g.scene);
        fixMaterials(partRoot);
        rebindCosmeticToHero(partRoot, heroBoneMap);
        this.heroGroup.add(partRoot);
      }

      // Setup real hero animations
      const clips = baseGltf.animations || [];
      if (clips.length) {
        this.mixer = new THREE.AnimationMixer(baseRoot);
        for (const clip of clips) {
          this.actions.set(clip.name, this.mixer.clipAction(clip));
        }
        const preferred =
          clips.find((c) => /loadout.*idle/i.test(c.name)) ||
          clips.find((c) => /loadout/i.test(c.name)) ||
          clips.find((c) => /^idle$/i.test(c.name)) ||
          clips.find((c) => /idle/i.test(c.name)) ||
          clips[0];
        if (preferred) this.playAnimation(preferred.name);
        if (this.onAnimsReady) this.onAnimsReady(clips.map((c) => c.name), preferred ? preferred.name : "");
      } else if (this.onAnimsReady) {
        this.onAnimsReady([], "");
      }

      // Normalize hero height to 2.2m, center X/Z on podium, ground feet onto Y=0, and frame camera!
      this.heroGroup.position.set(0, 0, 0);
      this.heroGroup.scale.set(1, 1, 1);
      this.heroGroup.updateMatrixWorld(true);
      const rawBox = new THREE.Box3().setFromObject(this.heroGroup);
      if (!rawBox.isEmpty()) {
        const rawSize = new THREE.Vector3();
        rawBox.getSize(rawSize);
        const hRef = Math.max(rawSize.y, rawSize.x * 0.65, rawSize.z * 0.65, 0.1);
        const s = 2.15 / hRef;
        this.heroGroup.scale.setScalar(s);
        this.heroGroup.updateMatrixWorld(true);
        const scaledBox = new THREE.Box3().setFromObject(this.heroGroup);
        const scCenter = new THREE.Vector3();
        scaledBox.getCenter(scCenter);
        this.heroGroup.position.set(-scCenter.x, -scaledBox.min.y, -scCenter.z);
        this.heroGroup.updateMatrixWorld(true);
        if (!preserveCamera) {
          const finalBox = new THREE.Box3().setFromObject(this.heroGroup);
          this.resetCamera(finalBox);
        }
      }

      if (this.onStatus) this.onStatus("ready");
    } catch (err) {
      if (this.onStatus) this.onStatus("error", err?.message || String(err));
    }
  }

  dispose() {
    this.disposed = true;
    if (this._raf) cancelAnimationFrame(this._raf);
    if (this._ro) this._ro.disconnect();
    if (this.controls) this.controls.dispose();
    if (this.renderer) {
      this.renderer.dispose();
      this.renderer.domElement?.remove();
    }
  }
}
