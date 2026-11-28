// Slice 1 of the 3D round: a three.js renderer that reads the live DINNER BELL world and paints it
// from primitives. All game rules stay in the 2D systems; this file owns no state and changes none.
// The 2D canvas remains the default. Add ?render3d to the URL to see this renderer.
window.DN = window.DN || {};

(function (DN) {
  'use strict';

  const C = DN.CONFIG;
  const P = DN.PALETTE;

  // Lane 0 is the ground in 2D (the lowest foot line), lane 2 the fence rail. In 3D the lanes sit
  // side by side and climb slightly, so the same left-to-right reading survives the conversion.
  const LANE_X = [-2.6, 0, 2.6];
  const LANE_RISE = [0, 0.42, 0.84];
  // The 2D scroll is in pixels: 1 metre is PX_PER_M pixels, and one 3D unit is about 80 px.
  const PX_TO_Z = 1 / (C.PX_PER_M * 4.2);
  const BIRD_SCREEN_X = 320;

  function laneX(index) {
    const i = Math.max(0, Math.min(LANE_X.length - 1, index | 0));
    return LANE_X[i];
  }

  function laneRise(index) {
    const i = Math.max(0, Math.min(LANE_RISE.length - 1, index | 0));
    return LANE_RISE[i];
  }

  // Screen x grows to the right; in this camera the right is far away. The farmer, behind the bird,
  // gets a positive z and is therefore between the camera and the turkey.
  function screenXToZ(x) {
    return (BIRD_SCREEN_X - x) * PX_TO_Z;
  }

  function makeMaterial(color, extra) {
    const options = Object.assign({ color: color, roughness: 0.85, metalness: 0.02 }, extra || {});
    return new THREE.MeshStandardMaterial(options);
  }

  function mesh(geometry, material, x, y, z) {
    const m = new THREE.Mesh(geometry, material);
    m.position.set(x, y, z);
    m.castShadow = true;
    m.receiveShadow = false;
    return m;
  }

  function makeTurkey() {
    const group = new THREE.Group();
    const bodyMat = makeMaterial('#c46a32', { roughness: 0.7 });
    const bellyMat = makeMaterial('#8a3f24');
    const featherMat = makeMaterial(P.burntOrange, { roughness: 0.6 });
    const darkMat = makeMaterial('#4a1c24');
    const creamMat = makeMaterial(P.cream);
    const beakMat = makeMaterial('#f2b43c', { roughness: 0.45, emissive: 0x5a3200, emissiveIntensity: 0.25 });

    // A round, oversized body is the silhouette a judge recognises first at thumbnail size.
    // Scale 1.25 keeps it unmistakably a sphere even when a stove sits behind it.
    const body = mesh(new THREE.SphereGeometry(0.86, 20, 14), bodyMat, 0, 0.9, 0.08);
    body.scale.set(1.25, 1.05, 1.2);
    group.add(body);

    const belly = mesh(new THREE.SphereGeometry(0.56, 16, 12), bellyMat, 0, 0.68, -0.46);
    belly.scale.set(1, 0.9, 0.55);
    group.add(belly);

    const neck = mesh(new THREE.CylinderGeometry(0.24, 0.3, 0.82, 12), bodyMat, 0, 1.56, -0.5);
    neck.rotation.x = -0.28;
    group.add(neck);

    // An oversized head on a distinct neck, with a forward-pointing cone and red wattles, is what
    // makes the silhouette read as "turkey" rather than "orange ball" in a small screenshot.
    const head = mesh(new THREE.SphereGeometry(0.46, 16, 12), makeMaterial('#d47a3a',
      { roughness: 0.65 }), 0, 1.98, -0.76);
    head.userData.part = 'head';
    group.add(head);

    const beak = mesh(new THREE.ConeGeometry(0.23, 0.68, 8), beakMat, 0, 1.9, -1.3);
    beak.rotation.x = -Math.PI / 2;
    beak.userData.part = 'beak';
    group.add(beak);

    for (const side of [-1, 1]) {
      const eye = mesh(new THREE.SphereGeometry(0.095, 8, 6), darkMat, side * 0.27, 2.08, -1.02);
      group.add(eye);
      const pupil = mesh(new THREE.SphereGeometry(0.045, 8, 6), creamMat,
        side * 0.29, 2.09, -1.09);
      group.add(pupil);
      const cheek = mesh(new THREE.SphereGeometry(0.19, 10, 8), creamMat, side * 0.38, 1.88, -0.7);
      group.add(cheek);
      const wattle = mesh(new THREE.SphereGeometry(0.15, 8, 6), makeMaterial(P.danger),
        side * 0.12, 1.7, -1.18);
      group.add(wattle);
    }

    const snood = mesh(new THREE.CylinderGeometry(0.07, 0.1, 0.42, 8), makeMaterial(P.danger),
      0, 2.12, -1.22);
    snood.rotation.x = 0.5;
    group.add(snood);

    // Seven flat fan feathers, alternating burnt orange and maroon, held above the rump. They read as
    // a fan from behind instead of the "crown of spikes" the first slice showed.
    const tail = new THREE.Group();
    tail.position.set(0, 1.02, 0.62);
    for (let i = 0; i < 7; i += 1) {
      const a = (i - 3) * 0.26;
      const fan = mesh(new THREE.ConeGeometry(0.24, 1.45, 6), i % 2 ? featherMat : darkMat,
        Math.sin(a) * 0.78, 0.42 + Math.cos(a) * 0.3, 0.22);
      fan.rotation.x = Math.PI / 2.4;
      fan.rotation.z = -a * 0.5;
      tail.add(fan);
    }
    group.add(tail);

    const wings = [];
    for (const side of [-1, 1]) {
      const wing = mesh(new THREE.SphereGeometry(0.42, 10, 8), featherMat, side * 0.68, 0.86, 0.04);
      wing.scale.set(0.4, 0.85, 1.3);
      group.add(wing);
      wings.push(wing);
    }

    const legs = [];
    for (const side of [-1, 1]) {
      const leg = mesh(new THREE.CylinderGeometry(0.075, 0.075, 0.56, 6), beakMat, side * 0.3, 0.27, 0);
      group.add(leg);
      legs.push(leg);
      const foot = mesh(new THREE.BoxGeometry(0.24, 0.08, 0.32), beakMat, side * 0.3, 0.04, -0.1);
      group.add(foot);
    }

    return { group: group, tail: tail, wings: wings, legs: legs, head: head };
  }

  function makeFarmer() {
    const group = new THREE.Group();
    // A red check shirt against the green/gold field is the read at a glance. The checks are boxes
    // laid on the shirt front, not a texture, so nothing loads from outside game/.
    const shirt = makeMaterial('#c44432', { roughness: 0.8 });
    const shirtDark = makeMaterial('#8e2a26');
    const check = makeMaterial('#f0c98a');
    const skin = makeMaterial('#e0b184');
    const straw = makeMaterial('#f2c65a', { emissive: 0x4a3200, emissiveIntensity: 0.2 });
    const denim = makeMaterial('#33455e');
    const boot = makeMaterial(P.woodDark);
    const clock = makeMaterial('#f6d873', { emissive: 0x8a5a04, emissiveIntensity: 0.6, metalness: 0.4 });

    const body = mesh(new THREE.CylinderGeometry(0.46, 0.6, 1.45, 10), shirt, 0, 0.92, 0);
    group.add(body);
    for (let row = 0; row < 3; row += 1) {
      for (let col = -1; col <= 1; col += 1) {
        const patch = mesh(new THREE.BoxGeometry(0.2, 0.2, 0.03), row === col + 1 ? check : shirtDark,
          col * 0.26, 0.62 + row * 0.3, -0.48);
        group.add(patch);
      }
    }

    const head = mesh(new THREE.SphereGeometry(0.33, 14, 10), skin, 0, 1.86, -0.04);
    group.add(head);

    const brim = mesh(new THREE.CylinderGeometry(0.72, 0.72, 0.07, 16), straw, 0, 2.06, -0.04);
    group.add(brim);
    const crown = mesh(new THREE.ConeGeometry(0.42, 0.56, 12), straw, 0, 2.34, -0.04);
    group.add(crown);
    const band = mesh(new THREE.TorusGeometry(0.42, 0.05, 6, 16), shirtDark, 0, 2.12, -0.04);
    band.rotation.x = Math.PI / 2;
    group.add(band);

    // A bright rim on the silhouette reads at thumbnail size; POLISH.md measured this as the fix for
    // a farmer who is otherwise hidden behind the turkey's tail from the chase camera.
    const rim = mesh(new THREE.TorusGeometry(0.72, 0.04, 6, 20), makeMaterial(P.cream,
      { emissive: 0x7a6038, emissiveIntensity: 0.7 }), 0, 1.2, 0.46);
    group.add(rim);

    const arms = [];
    for (const side of [-1, 1]) {
      const arm = mesh(new THREE.CylinderGeometry(0.13, 0.13, 0.95, 6), shirt, side * 0.66, 1.12, -0.1);
      arm.rotation.z = side * 0.4;
      group.add(arm);
      arms.push(arm);
      group.add(mesh(new THREE.CylinderGeometry(0.14, 0.14, 0.62, 6), denim, side * 0.26, 0.3, 0));
      group.add(mesh(new THREE.BoxGeometry(0.28, 0.12, 0.4), boot, side * 0.26, 0.06, -0.1));
    }

    const bell = mesh(new THREE.SphereGeometry(0.2, 10, 8), clock, 0.82, 0.98, -0.36);
    group.add(bell);

    return { group: group, arms: arms, bell: bell };
  }

  function makeKnife() {
    const group = new THREE.Group();
    // A broad, bright blade facing the camera: a thin grey sliver was invisible at screenshot size.
    // A dark backing plate gives the silver an edge against the amber sky and tan lanes.
    const blade = makeMaterial('#ffffff', { metalness: 0.75, roughness: 0.14,
      emissive: 0x9fb6cc, emissiveIntensity: 0.9 });
    const handle = makeMaterial('#3a1f14', { roughness: 0.9 });
    group.add(mesh(new THREE.BoxGeometry(0.72, 2.3, 0.08), makeMaterial('#231820'), 0, 0.55, -0.08));
    group.add(mesh(new THREE.BoxGeometry(0.52, 2.1, 0.09), blade, 0, 0.55, 0));
    group.add(mesh(new THREE.ConeGeometry(0.34, 0.7, 8), blade, 0, -0.8, 0));
    group.add(mesh(new THREE.BoxGeometry(0.36, 0.85, 0.26), handle, 0, 2.0, 0));
    group.add(mesh(new THREE.BoxGeometry(0.62, 0.13, 0.3), makeMaterial(P.mustard,
      { metalness: 0.6, roughness: 0.3 }), 0, 1.56, 0));
    group.scale.setScalar(1.6);
    return group;
  }

  function makeOven() {
    const group = new THREE.Group();
    const shell = makeMaterial('#b0542e');
    const iron = makeMaterial('#34201c');
    // The camera sits at positive z, so the glowing mouth must face +z. In Slice 1b it faced -z,
    // which is why the oven read as a plain brown box hiding the turkey.
    const heat = makeMaterial('#ffb347', { emissive: 0xff5a0a, emissiveIntensity: 2.0, roughness: 0.4 });
    group.add(mesh(new THREE.BoxGeometry(1.75, 1.6, 1.35), shell, 0, 0.8, 0));
    const mouth = mesh(new THREE.PlaneGeometry(1.3, 1.05), heat, 0, 0.8, 0.7);
    group.add(mouth);
    const door = mesh(new THREE.BoxGeometry(1.4, 1.15, 0.1), iron, 0, 0.8, 0.78);
    group.add(door);
    group.add(mesh(new THREE.CylinderGeometry(0.07, 0.07, 1.2, 6), makeMaterial(P.steel), 0.66, 0.8, 0.85));
    const fire = new THREE.PointLight();
    fire.color.setHex(0xff7a22);
    fire.intensity = 2.2;
    fire.distance = 8;
    fire.position.set(0, 1.0, 1.5);
    group.add(fire);
    return { group: group, door: door, mouth: mouth, fire: fire };
  }

  function makeLasso() {
    // An open loop with a trailing rope reads as a throw; the old torus around the farmer read as a
    // halo. The rope is a thin tube angled back toward the thrower.
    const group = new THREE.Group();
    const rope = makeMaterial('#e8c069', { emissive: 0x4a3000, emissiveIntensity: 0.35 });
    // The loop stands nearly upright toward the camera, so it reads as an open ring in flight.
    const loop = mesh(new THREE.TorusGeometry(1.15, 0.1, 8, 24), rope, 0, 0, 0);
    loop.rotation.x = 0.35;
    loop.rotation.z = 0.3;
    group.add(loop);
    const tail = mesh(new THREE.CylinderGeometry(0.06, 0.06, 1.8, 6), rope, 0.95, -0.5, 0.6);
    tail.rotation.z = -0.6;
    tail.rotation.x = 0.5;
    group.add(tail);
    return group;
  }

  function makeCorn(gold) {
    const group = new THREE.Group();
    const kernel = makeMaterial(gold ? '#ffe98a' : '#f7c837',
      { emissive: gold ? 0x9a6800 : 0x5a3800, emissiveIntensity: gold ? 0.9 : 0.55, roughness: 0.5 });
    const leaf = makeMaterial('#5f8a3a');
    // An upright ear with visible rows of kernels reads as corn at a glance; the husk leaves are
    // larger and greener than the old thin cones, which were the size of debris.
    const cob = mesh(new THREE.CylinderGeometry(0.3, 0.22, 1.25, 12), kernel, 0, 0.62, 0);
    cob.rotation.z = 0.12;
    cob.userData.part = 'corn-cob';
    group.add(cob);
    for (let row = 0; row < 6; row += 1) {
      const ridge = mesh(new THREE.CylinderGeometry(0.045, 0.045, 1.18, 5),
        makeMaterial(gold ? '#fff3b0' : '#ffdc65', { emissive: 0x503000, emissiveIntensity: 0.3 }),
        Math.sin(row * 1.05) * 0.28, 0.62, Math.cos(row * 1.05) * 0.28);
      ridge.rotation.z = 0.12;
      group.add(ridge);
    }
    for (const side of [-1, 1]) {
      const husk = mesh(new THREE.ConeGeometry(0.27, 1.15, 6), leaf, side * 0.34, 0.36, 0);
      husk.rotation.z = side * 0.62;
      group.add(husk);
    }
    group.add(mesh(new THREE.ConeGeometry(0.16, 0.5, 6), leaf, 0, 1.34, 0));
    // The ears sit far down the lane, where perspective shrinks them. Slightly oversize keeps the
    // pickup readable at screenshot size without hiding the bird (they are in different lanes).
    group.scale.setScalar(gold ? 1.55 : 1.3);
    return group;
  }

  function makeBarn() {
    const group = new THREE.Group();
    const wall = makeMaterial('#a85438', { roughness: 0.9 });
    const roof = makeMaterial('#7e2f30', { roughness: 0.85 });
    const trim = makeMaterial('#f0ddb4');
    const door = makeMaterial('#4a2820');
    group.add(mesh(new THREE.BoxGeometry(9, 5.4, 6), wall, 0, 2.7, 0));
    const top = mesh(new THREE.ConeGeometry(7.2, 3.2, 4), roof, 0, 6.8, 0);
    top.rotation.y = Math.PI / 4;
    group.add(top);
    group.add(mesh(new THREE.BoxGeometry(2.4, 3.6, 0.12), trim, 0, 1.8, -3.05));
    group.add(mesh(new THREE.BoxGeometry(1.9, 3.0, 0.14), door, 0, 1.5, -3.12));
    for (const side of [-1, 1]) {
      group.add(mesh(new THREE.BoxGeometry(1.5, 1.4, 0.12), trim, side * 3.1, 3.9, -3.05));
      group.add(mesh(new THREE.BoxGeometry(0.14, 1.4, 0.14), door, side * 3.1, 3.9, -3.14));
      group.add(mesh(new THREE.BoxGeometry(1.5, 0.14, 0.14), door, side * 3.1, 3.9, -3.14));
    }
    return group;
  }

  function makeKitchen() {
    const group = new THREE.Group();
    const wall = makeMaterial('#8c5a3d', { roughness: 0.95 });
    const tile = makeMaterial('#b9a98a', { roughness: 0.9 });
    const counter = makeMaterial('#5a3b28');
    const pot = makeMaterial('#4a4e52', { metalness: 0.5, roughness: 0.4 });
    group.add(mesh(new THREE.BoxGeometry(36, 13, 0.5), wall, 0, 6.5, -34));
    for (let row = 0; row < 4; row += 1) {
      for (let col = -7; col <= 7; col += 1) {
        group.add(mesh(new THREE.BoxGeometry(1.8, 1.8, 0.06), tile, col * 2.2, 3.0 + row * 2.1, -33.7));
      }
    }
    for (const side of [-1, 1]) {
      group.add(mesh(new THREE.BoxGeometry(6, 1.1, 2.2), counter, side * 9, 0.9, -22));
      group.add(mesh(new THREE.CylinderGeometry(0.8, 0.9, 0.9, 12), pot, side * 9, 1.9, -22));
      group.add(mesh(new THREE.CylinderGeometry(0.95, 0.95, 0.08, 12), makeMaterial(P.steel),
        side * 9, 2.4, -22));
    }
    group.visible = false;
    return group;
  }

  function makeFencePost(z) {
    const group = new THREE.Group();
    // A rail between the posts makes this read as a fence instead of scattered dark sticks.
    const wood = makeMaterial('#8a5c36');
    for (const x of [-11, 11]) {
      group.add(mesh(new THREE.BoxGeometry(0.34, 2.2, 0.34), wood, x, 1.1, z));
      group.add(mesh(new THREE.ConeGeometry(0.26, 0.42, 6), wood, x, 2.42, z));
    }
    group.add(mesh(new THREE.BoxGeometry(21.7, 0.22, 0.18), wood, 0, 1.55, z));
    group.add(mesh(new THREE.BoxGeometry(21.7, 0.22, 0.18), wood, 0, 0.85, z));
    return group;
  }

  function createRender3D(world) {
    const Three = window.THREE;
    if (!Three) throw new Error('three.js is missing from game/vendor/three.min.js');

    const host = document.getElementById('stage');
    const renderer = new Three.WebGLRenderer({ antialias: false, powerPreference: 'high-performance' });
    renderer.setPixelRatio(1);
    renderer.setSize(1280, 720);
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = Three.PCFShadowMap;
    renderer.domElement.id = 'game3d';
    renderer.domElement.style.cssText = 'display:block;width:min(100vw,calc(100vh * 16 / 9));height:min(100vh,calc(100vw * 9 / 16));touch-action:none;';
    host.appendChild(renderer.domElement);

    const scene = new Three.Scene();
    // A harvest evening: warm amber sky, light haze. The old dusk purple made every brown subject
    // sink into the background; this palette keeps the autumn look while lifting subject contrast.
    const SKY = 0xb4673f;
    scene.background = new Three.Color(SKY);
    scene.fog = new Three.Fog(SKY, 26, 72);

    const camera = new Three.PerspectiveCamera(52, 1280 / 720, 0.1, 160);

    scene.add(new Three.HemisphereLight(0xffe0b0, 0x6a4a2a, 2.1));
    const sun = new Three.DirectionalLight(0xffd29a, 2.8);
    sun.position.set(8, 14, 10);
    sun.castShadow = true;
    sun.shadow.mapSize.set(512, 512);
    sun.shadow.camera.left = -20;
    sun.shadow.camera.right = 20;
    sun.shadow.camera.top = 20;
    sun.shadow.camera.bottom = -20;
    scene.add(sun);
    const fill = new Three.DirectionalLight(0xffb877, 0.7);
    fill.position.set(-9, 6, -8);
    scene.add(fill);

    const ground = mesh(new Three.PlaneGeometry(80, 90), makeMaterial('#7d8f4c', { roughness: 1 }),
      0, -0.02, -16);
    ground.rotation.x = -Math.PI / 2;
    ground.castShadow = false;
    ground.receiveShadow = true;
    scene.add(ground);

    const laneMats = [makeMaterial('#a58a4c'), makeMaterial('#b29457'), makeMaterial('#c2a064')];
    for (let lane = 0; lane < C.LANE_COUNT; lane += 1) {
      const strip = mesh(new Three.PlaneGeometry(2.25, 80), laneMats[lane], LANE_X[lane], LANE_RISE[lane] + 0.015, -24);
      strip.rotation.x = -Math.PI / 2;
      strip.castShadow = false;
      strip.receiveShadow = true;
      scene.add(strip);
      if (lane > 0) {
        scene.add(mesh(new Three.BoxGeometry(0.09, 0.22, 80), makeMaterial(P.woodDark),
          LANE_X[lane] - 1.24, LANE_RISE[lane] + 0.11, -24));
      }
    }

    // A low hill behind the play field fills the upper frame with scenery rather than bare sky.
    // It is a flattened sphere, so no texture or model file is involved.
    const hill = mesh(new THREE.SphereGeometry(34, 20, 12), makeMaterial('#8a6b3a', { roughness: 1 }),
      0, -22, -54);
    hill.scale.set(1.7, 0.7, 1);
    hill.castShadow = false;
    hill.receiveShadow = false;
    scene.add(hill);

    const barn = makeBarn();
    barn.position.set(-10.5, 0, -30);
    scene.add(barn);
    const fences = [];
    for (let i = 0; i < 5; i += 1) {
      fences.push(makeFencePost(-8 - i * 8));
      scene.add(fences[i]);
    }
    const kitchen = makeKitchen();
    scene.add(kitchen);

    // Zone weights come from the game's own terrain.js; the renderer only reads them.
    const SKY_FARM = new Three.Color(0xb4673f);
    const SKY_KITCHEN = new Three.Color(0x6a4638);
    const tmpColor = new Three.Color();
    // Inspection hook for the screenshot harness: the zone switch must be measurable, not just felt.
    const zoneState = { weights: null, sky: null, kitchenVisible: false, barnVisible: false,
      fencesVisible: false };

    function syncZone() {
      const w = DN.zoneWeights ? DN.zoneWeights(world.distanceM) : { farm: 1, barn: 0, kitchen: 0 };
      const inside = w.kitchen;
      tmpColor.copy(SKY_FARM).lerp(SKY_KITCHEN, inside);
      scene.background.copy(tmpColor);
      scene.fog.color.copy(tmpColor);
      scene.fog.near = 26 - inside * 8;
      scene.fog.far = 72 - inside * 18;
      ground.material.color.setRGB(0.49 - inside * 0.2, 0.56 - inside * 0.22, 0.3 - inside * 0.16);
      kitchen.visible = inside > 0.05;
      barn.visible = w.farm + w.barn > 0.05;
      for (let i = 0; i < fences.length; i += 1) fences[i].visible = w.kitchen < 0.5;
      hill.visible = w.kitchen < 0.75;
      zoneState.weights = w;
      zoneState.sky = tmpColor.getHexString();
      zoneState.kitchenVisible = kitchen.visible;
      zoneState.barnVisible = barn.visible;
      zoneState.fencesVisible = fences.length > 0 && fences[0].visible;
    }

    const turkey = makeTurkey();
    scene.add(turkey.group);
    const farmer = makeFarmer();
    scene.add(farmer.group);

    const hazardPool = [];
    const hazardVisuals = { knife: makeKnife, oven: makeOven, lasso: makeLasso };
    const cornPool = [];

    function ensureHazard(index, kind) {
      while (hazardPool.length <= index) {
        const visual = { kind: null, obj: null };
        hazardPool.push(visual);
      }
      const slot = hazardPool[index];
      if (slot.kind !== kind) {
        if (slot.obj) scene.remove(slot.obj.group || slot.obj);
        slot.obj = hazardVisuals[kind]();
        slot.kind = kind;
        scene.add(slot.obj.group || slot.obj);
      }
      return slot.obj;
    }

    function syncHazards() {
      const items = world.hazards.items;
      for (let i = 0; i < hazardPool.length; i += 1) {
        const slot = hazardPool[i];
        const obj = slot.obj;
        if (obj) (obj.group || obj).visible = false;
      }
      for (let i = 0; i < items.length; i += 1) {
        const item = items[i];
        const obj = ensureHazard(i, item.kind);
        const root = obj.group || obj;
        root.visible = true;
        const lift = item.kind === 'lasso' ? 1.1 : item.kind === 'knife' ? 1.55 : 0;
        // The staged oven and the nearer knife sit on top of the bird. Push both *ahead* (negative
        // z) so the turkey stays whole and the incoming threats read clearly down the lanes.
        // Display offset only: the 2D hitbox is untouched.
        const ahead = item.kind === 'oven' ? 2.4 : item.kind === 'knife' ? 3.0 : 0;
        const displayZ = screenXToZ(item.x) - ahead;
        root.position.set(laneX(item.lane), laneRise(item.lane) + lift, displayZ);
        if (item.kind === 'knife') {
          // Keep the flat blade facing the camera and tilt it like a thrown knife, so the long
          // silhouette and the brass crossguard are both readable in a still frame.
          root.rotation.z = item.spin * 0.25 + 0.35;
          root.rotation.x = 0;
        } else if (item.kind === 'oven') {
          obj.door.position.z = 0.78 + item.open * 0.55;
          obj.mouth.material.emissiveIntensity = 0.8 + item.open * 1.6;
          obj.fire.intensity = 0.7 + item.open * 2.2;
        } else {
          // A thrown loop travels flat and spins along its flight, with a short rope tail behind.
          root.rotation.z = item.t * 1.2;
          root.rotation.y = 0.1 + Math.sin(item.t * 4) * 0.1;
          root.scale.setScalar(1.1 + Math.sin(item.t * 6) * 0.12);
        }
      }
    }

    function syncCorn() {
      const items = world.corn.items || [];
      for (let i = 0; i < items.length; i += 1) {
        const item = items[i];
        if (!cornPool[i] || cornPool[i].gold !== !!item.gold) {
          if (cornPool[i]) scene.remove(cornPool[i].group);
          cornPool[i] = { group: makeCorn(!!item.gold), gold: !!item.gold };
          scene.add(cornPool[i].group);
        }
        const cob = cornPool[i].group;
        cob.visible = !item.taken && !item.dead;
        // Push the cobs ahead of the bird so they are readable instead of hidden by its body;
        // the pickup itself still happens at the original 2D position.
        cob.position.set(laneX(item.lane), laneRise(item.lane) + 0.1, screenXToZ(item.x) - 2.2);
        cob.rotation.y = Math.sin(item.bob || 0) * 0.35 + i;
      }
      for (let i = items.length; i < cornPool.length; i += 1) {
        if (cornPool[i]) cornPool[i].group.visible = false;
      }
    }

    function syncActors() {
      const bird = world.turkey;
      const g = turkey.group;
      const bounce = bird.runPhase * 2;
      g.position.set(laneX(bird.lane),
        laneRise(bird.lane) + bird.hopLift * PX_TO_Z * 0.55 + Math.abs(Math.sin(bounce)) * 0.06,
        screenXToZ(bird.x));
      g.rotation.z = bird.laneT < 1 ? (bird.lane - bird.laneFrom) * 0.16 * (1 - bird.laneT) : 0;
      g.rotation.y = bird.gobbling ? Math.sin(bird.runPhase * 3) * 0.08 : 0;
      turkey.tail.rotation.y = Math.sin(bird.runPhase * 1.7) * 0.12;
      for (let i = 0; i < turkey.wings.length; i += 1) {
        turkey.wings[i].rotation.z = Math.sin(bounce + i * Math.PI) * 0.25;
      }

      const man = world.farmer;
      const f = farmer.group;
      // The chase is 40 px behind in game units, which from a rear camera stacks the farmer exactly
      // on the turkey. Offset him toward the near lane and down the screen so both silhouettes read;
      // the 2D position is never changed, only this camera-specific display offset.
      const chase = Math.max(0, Math.min(1, (bird.x - man.x) / C.FARMER_START_GAP_PX));
      f.position.set(laneX(Math.round(man.laneF)) - 1.5 - chase * 0.5,
        laneRise(man.laneF), screenXToZ(man.x) + 1.6);
      f.rotation.z = Math.sin(man.t * 7) * 0.05;
      farmer.bell.position.x = 0.72 + Math.sin(man.bellSwing) * 0.22;
      farmer.bell.position.y = 0.86 - Math.cos(man.bellSwing) * 0.18;
      f.visible = world.screen !== DN.SCREEN.TITLE;
    }

    function moveCamera() {
      const bird = world.turkey;
      const x = laneX(bird.lane);
      // Higher and further back than Slice 1: bird, chasing farmer, all three lanes and the props
      // ahead fit in one glance. The slight lateral offset keeps the farmer clear of the tail fan.
      camera.position.set(x * 0.3 + 5.2, 2.9, screenXToZ(bird.x) + 8.4);
      camera.lookAt(x * 0.45, 1.45, screenXToZ(bird.x) - 5.6);
    }

    function draw() {
      syncZone();
      syncActors();
      syncHazards();
      syncCorn();
      moveCamera();
      renderer.render(scene, camera);
    }

    draw();
    return { draw: draw, renderer: renderer, scene: scene, camera: camera, zone: zoneState };
  }

  DN.createRender3D = createRender3D;

  // The 2D entry stays default: only ?render3d swaps the visible canvas. The original boot still
  // advances and paints the 2D world underneath, so gameplay and staged shots remain byte-identical.
  // loop.js calls its own local boot on DOMContentLoaded rather than DN.boot, so this listener is
  // registered after it and runs once the world already exists.
  function boot3d() {
    const params = new URLSearchParams(window.location.search);
    if (params.get('render3d') !== '1' || !window.__world) return;
    const view = createRender3D(window.__world);
    window.__render3D = view;

    const canvas2d = document.getElementById('game');
    if (canvas2d) canvas2d.style.display = 'none';

    // Reuse the game's own HUD painter on a transparent canvas stacked over the WebGL view. No new
    // HUD rules or strings: hud.draw() reads the same world the 2D path reads.
    const hudCanvas = document.createElement('canvas');
    hudCanvas.id = 'hud3d';
    hudCanvas.width = C.FIELD.width;
    hudCanvas.height = C.FIELD.height;
    hudCanvas.style.cssText = 'position:absolute;top:50%;left:50%;transform:translate(-50%,-50%);'
      + 'width:min(100vw,calc(100vh * 16 / 9));height:min(100vh,calc(100vw * 9 / 16));'
      + 'pointer-events:none;';
    document.getElementById('stage').appendChild(hudCanvas);
    const hudCtx = hudCanvas.getContext('2d', { alpha: true });
    const world = window.__world;

    function tick() {
      view.draw();
      hudCtx.clearRect(0, 0, hudCanvas.width, hudCanvas.height);
      if (world.screen === DN.SCREEN.TITLE) {
        world.scenes.drawTitle(hudCtx, world);
      } else {
        world.hud.draw(hudCtx, world);
        if (world.screen === DN.SCREEN.CAUGHT) world.scenes.drawCaught(hudCtx, world);
        if (world.screen === DN.SCREEN.ESCAPED) world.scenes.drawEscaped(hudCtx, world);
      }
      window.requestAnimationFrame(tick);
    }
    window.requestAnimationFrame(tick);
    // Staged screenshots need one frame immediately: shots.stage() ran inside the original boot.
    tick();
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', boot3d);
  } else {
    boot3d();
  }
})(window.DN);
