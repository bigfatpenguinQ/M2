import * as THREE from "three";
import { OrbitControls } from "three/addons/controls/OrbitControls.js";
import { GLTFLoader } from "three/addons/loaders/GLTFLoader.js";
import * as SkeletonUtils from "three/addons/utils/SkeletonUtils.js";

const gltfCache = new Map();
const texCache = new Map();
const loader = new GLTFLoader();
const texLoader = new THREE.TextureLoader();

async function loadGltfCached(url) {
  if (!gltfCache.has(url)) {
    gltfCache.set(url, loader.loadAsync(url).catch((err) => {
      gltfCache.delete(url);
      throw err;
    }));
  }
  return gltfCache.get(url);
}

async function loadTexCached(url) {
  if (!texCache.has(url)) {
    texCache.set(url, new Promise((resolve, reject) => {
      texLoader.load(
        url,
        (tex) => {
          tex.flipY = false;
          tex.colorSpace = THREE.SRGBColorSpace;
          resolve(tex);
        },
        undefined,
        (err) => { texCache.delete(url); reject(err); }
      );
    }));
  }
  return texCache.get(url);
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
      if (m.map) {
        m.map.colorSpace = THREE.SRGBColorSpace;
        if (!m.userData._origMap) m.userData._origMap = m.map;
      }
      if (m.roughness !== undefined) m.roughness = Math.max(m.roughness, 0.78);
      if (m.metalness !== undefined) m.metalness = Math.min(m.metalness, 0.2);
      if (m.specularIntensity !== undefined) m.specularIntensity = Math.min(m.specularIntensity, 0.16);
      if (m.specularColor && m.specularColor.isColor) m.specularColor.setRGB(0.45, 0.45, 0.48);
      if (m.emissiveIntensity !== undefined) m.emissiveIntensity = Math.min(m.emissiveIntensity, 0.5);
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

/**
 * True Source 2 Skeleton Merge:
 * 1. Re-parents unmatched cosmetic child bones (e.g. dangling chains, capes, flails,
 *    umbrella spines attached under weapon_rt_1 or spine3) directly onto the matching
 *    hero skeleton bone so they follow the hero's live animated hand/body instead of
 *    floating at (0,0,0) between the hero's feet!
 * 2. Rebinds every SkinnedMesh to the merged bone array while preserving exact boneInverses.
 * Returns array of { bone, heroParent } so unequipping cleanly detaches helper bones.
 */
function rebindCosmeticToHero(cosScene, heroBoneMap) {
  const attachedHelpers = [];
  const toReparent = [];

  cosScene.traverse((obj) => {
    if (!obj.isBone) return;
    if (heroBoneMap.has(obj.name)) return;
    // If this unmatched bone's parent IS a matched hero bone, graft the whole subtree onto the hero bone!
    if (obj.parent && obj.parent.isBone && heroBoneMap.has(obj.parent.name)) {
      toReparent.push({ bone: obj, heroParent: heroBoneMap.get(obj.parent.name) });
    }
  });

  for (const { bone, heroParent } of toReparent) {
    // Keep exact local transform relative to parent bone!
    heroParent.add(bone);
    attachedHelpers.push({ bone, heroParent });
  }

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
      const newSkel = new THREE.Skeleton(newBones, obj.skeleton.boneInverses.slice());
      obj.bind(newSkel, obj.bindMatrix);
    }
  });

  return attachedHelpers;
}

async function applySkinTexture(root, texUrl, targetMat = "") {
  let tex = null;
  if (texUrl) {
    try { tex = await loadTexCached(texUrl); } catch { tex = null; }
  }
  let hasNamedMatch = false;
  if (targetMat) {
    root.traverse((obj) => {
      if (!obj.isMesh) return;
      const mats = Array.isArray(obj.material) ? obj.material : [obj.material];
      for (const m of mats) {
        if (m && m.name && m.name.toLowerCase() === targetMat.toLowerCase()) hasNamedMatch = true;
      }
    });
  }
  root.traverse((obj) => {
    if (!obj.isMesh) return;
    const mats = Array.isArray(obj.material) ? obj.material : [obj.material];
    for (const m of mats) {
      if (!m || !m.userData._origMap) continue;
      if (hasNamedMatch && (!m.name || m.name.toLowerCase() !== targetMat.toLowerCase())) continue;
      m.map = tex || m.userData._origMap;
      m.needsUpdate = true;
    }
  });
}

export class DotaWardrobe3D {
  constructor(container, opts = {}) {
    this.container = container;
    this.onAnimsReady = opts.onAnimsReady || null;
    this.onStatus = opts.onStatus || null;
    this.disposed = false;
    this.loadSeq = 0;
    this.autoRotate = true;

    this.currentBaseUrl = null;
    this.baseRoot = null;
    this.heroBoneMap = new Map();
    this.slotRecords = new Map(); // slotKey -> { url, root, attachedHelpers }

    const w = Math.max(300, container.clientWidth || 520);
    const h = Math.max(320, container.clientHeight || 420);

    this.scene = new THREE.Scene();
    this.camera = new THREE.PerspectiveCamera(34, w / h, 0.05, 200);
    this.camera.position.set(0.6, 1.45, 4.1);

    this.renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true, powerPreference: "high-performance" });
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    this.renderer.setSize(w, h);
    this.renderer.outputColorSpace = THREE.SRGBColorSpace;
    this.renderer.toneMapping = THREE.ACESFilmicToneMapping;
    this.renderer.toneMappingExposure = 1.26;
    container.innerHTML = "";
    container.appendChild(this.renderer.domElement);

    const hemi = new THREE.HemisphereLight(0xe0e7ff, 0x2f1d4a, 1.65);
    this.scene.add(hemi);

    const keyLight = new THREE.DirectionalLight(0xfff6ea, 1.95);
    keyLight.position.set(3.2, 5.2, 4.8);
    this.scene.add(keyLight);

    const frontFill = new THREE.DirectionalLight(0xffffff, 0.58);
    frontFill.position.set(0.2, 1.6, 5.2);
    this.scene.add(frontFill);

    const rimLight = new THREE.DirectionalLight(0x7dd3fc, 1.2);
    rimLight.position.set(-4.0, 3.5, -3.5);
    this.scene.add(rimLight);

    const fillLight = new THREE.DirectionalLight(0xf3d48c, 0.85);
    fillLight.position.set(-3.0, 1.8, 3.8);
    this.scene.add(fillLight);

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
    this.controls.dampingFactor = 0.08;
    this.controls.enablePan = false;
    this.controls.minDistance = 1.6;
    this.controls.maxDistance = 9.0;
    this.controls.target.set(0, 1.08, 0);
    this.controls.autoRotate = this.autoRotate;
    this.controls.autoRotateSpeed = 1.4;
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
      const cw = Math.max(260, this.container.clientWidth || 520);
      const ch = Math.max(260, this.container.clientHeight || 420);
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

  _clearSlot(slotKey) {
    const rec = this.slotRecords.get(slotKey);
    if (!rec) return;
    if (rec.root && rec.root.parent) rec.root.parent.remove(rec.root);
    for (const { bone, heroParent } of rec.attachedHelpers || []) {
      if (bone.parent === heroParent) heroParent.remove(bone);
    }
    this.slotRecords.delete(slotKey);
  }

  _clearAllSlots() {
    for (const k of Array.from(this.slotRecords.keys())) this._clearSlot(k);
  }

  /**
   * equippedEntries: array of { id, style }
   * modePack: hero3d (base) OR hero3d.persona (persona)
   */
  async loadOutfit(modePack, equippedEntries, ver = "500", preserveCamera = false) {
    if (!modePack || !modePack.base) return;
    const seq = ++this.loadSeq;

    let baseUrl = modePack.base;
    let baseSkinUrl = null;
    let baseSkinMat = "";
    const desiredSlots = new Map(); // slotKey -> { url, skinUrl, skinMat }

    // 1. Resolve equipped items (bundles first, then single slots override)
    for (const { id, style } of equippedEntries) {
      const it3d = modePack.items && modePack.items[id];
      if (!it3d) continue;
      const sk = String(style || "0");
      let skinUrl = null;
      if (it3d.skins) {
        skinUrl = it3d.skins[sk] || Object.values(it3d.skins)[Number(sk)] || null;
      }
      const skinMat = it3d.skin_mat || "";
      if (it3d.base) {
        baseUrl = it3d.base;
        if (skinUrl) {
          baseSkinUrl = skinUrl;
          baseSkinMat = skinMat;
        }
      }
      if (it3d.parts) {
        for (const p of it3d.parts) {
          const slotKey = p.slot || `part_${id}`;
          desiredSlots.set(slotKey, { url: p.glb, skinUrl: !it3d.base ? skinUrl : null, skinMat: !it3d.base ? skinMat : "" });
        }
      }
    }

    // 2. Fill remaining slots with hero defaults
    if (modePack.defaults) {
      for (const [slot, url] of Object.entries(modePack.defaults)) {
        if (!desiredSlots.has(slot)) {
          desiredSlots.set(slot, { url, skinUrl: null, skinMat: "" });
        }
      }
    }

    const baseChanged = baseUrl !== this.currentBaseUrl || !this.baseRoot;
    if (this.onStatus && baseChanged && !preserveCamera) this.onStatus("loading");

    try {
      // 3. Only reload hero base skeleton & animations when base model ACTUALLY changed!
      //    When swapping a weapon/helmet/cape on the SAME hero, animation keeps playing continuously at 60fps!
      if (baseChanged) {
        const baseGltf = await loadGltfCached(`${baseUrl}?v=${ver}`);
        if (this.disposed || seq !== this.loadSeq) return;

        this._clearAllSlots();
        while (this.heroGroup.children.length) {
          this.heroGroup.remove(this.heroGroup.children[0]);
        }
        if (this.mixer) {
          this.mixer.stopAllAction();
          this.mixer = null;
        }
        this.actions.clear();
        this.activeAction = null;

        this.baseRoot = SkeletonUtils.clone(baseGltf.scene);
        fixMaterials(this.baseRoot);
        this.heroGroup.add(this.baseRoot);
        this.baseRoot.updateMatrixWorld(true);
        this.heroBoneMap = collectBoneMap(this.baseRoot);
        this.currentBaseUrl = baseUrl;

        const clips = baseGltf.animations || [];
        if (clips.length) {
          this.mixer = new THREE.AnimationMixer(this.baseRoot);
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
      }

      // Apply base style skin (e.g. Juggernaut Style 1 Teal -> Style 2 Orange, Pudge Red -> Green!)
      if (this.baseRoot) {
        await applySkinTexture(this.baseRoot, baseSkinUrl ? `${baseSkinUrl}?v=${ver}` : null, baseSkinMat);
      }

      // 4. Diff slot meshes cleanly — ONLY load/swap changed slots!
      for (const existingKey of Array.from(this.slotRecords.keys())) {
        const want = desiredSlots.get(existingKey);
        const cur = this.slotRecords.get(existingKey);
        if (!want || want.url !== cur.url) {
          this._clearSlot(existingKey);
        }
      }

      const toLoad = [];
      for (const [slotKey, want] of desiredSlots.entries()) {
        if (!this.slotRecords.has(slotKey)) {
          toLoad.push({ slotKey, want });
        } else {
          // Same mesh, just update style skin texture if changed!
          const cur = this.slotRecords.get(slotKey);
          if (cur.skinUrl !== want.skinUrl) {
            cur.skinUrl = want.skinUrl;
            await applySkinTexture(cur.root, want.skinUrl ? `${want.skinUrl}?v=${ver}` : null, want.skinMat);
          }
        }
      }

      const loaded = await Promise.all(
        toLoad.map(({ slotKey, want }) =>
          loadGltfCached(`${want.url}?v=${ver}`).then((g) => ({ slotKey, want, g })).catch(() => null)
        )
      );
      if (this.disposed || seq !== this.loadSeq) return;

      for (const item of loaded) {
        if (!item) continue;
        const { slotKey, want, g } = item;
        const partRoot = SkeletonUtils.clone(g.scene);
        fixMaterials(partRoot);
        if (want.skinUrl) {
          await applySkinTexture(partRoot, `${want.skinUrl}?v=${ver}`, want.skinMat);
        }
        const attachedHelpers = rebindCosmeticToHero(partRoot, this.heroBoneMap);
        this.heroGroup.add(partRoot);
        this.slotRecords.set(slotKey, { url: want.url, skinUrl: want.skinUrl, root: partRoot, attachedHelpers });
      }

      // 5. Normalize & frame hero cleanly on base change
      if (baseChanged) {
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
      }

      if (this.onStatus) this.onStatus("ready");
    } catch (err) {
      if (this.onStatus) this.onStatus("error", err?.message || String(err));
    }
  }

  dispose() {
    this.disposed = true;
    this._clearAllSlots();
    if (this._raf) cancelAnimationFrame(this._raf);
    if (this._ro) this._ro.disconnect();
    if (this.controls) this.controls.dispose();
    if (this.renderer) {
      this.renderer.dispose();
      this.renderer.domElement?.remove();
    }
  }
}
