/* ==========================================================================
   DATA CENTER MASTER — REAL-TIME THREE.JS 3D RACK STAGE
   Single WebGLRenderer lifecycle (stacks/threejs.csv Critical Rule):
   - Showcase auto-orbit in ATTRACT screen
   - Interactive 22U 3D Raycast Drop Preview + Tap-to-Unmount in PLAYING screen
   - Animated Z-rail slide-in/slide-out & smooth Y-slot auto-shift transitions
   ========================================================================== */
window.DCM = window.DCM || {};

(function () {
  const TOTAL_U = 22;
  const DIMS = {
    U_H: 0.19,
    RACK_INNER_H: 22 * 0.19, // 4.18
    RACK_INNER_W: 2.06,
    RACK_DEPTH: 2.56
  };

  let canvas, container, renderer, scene, camera;
  let rackRoot, slotColliderMesh, previewGroup, previewBoxMesh, previewWireMesh;
  let gapIndicatorsGroup, airflowPoints, floorGrid, holoPedestalGroup;
  let ledStripMat, alarmLightRed;

  // Map<uid, { uid, dev, startU, mesh, targetY, targetZ, removing }>
  const visualMap = new Map();
  let showcaseMeshes = [];

  const CAM_PRESETS = {
    iso:   { pos: new THREE.Vector3(2.85, 0.12, 8.45), rotY: -0.26 },
    front: { pos: new THREE.Vector3(0.0,  0.08, 8.65), rotY: 0.0 },
    side:  { pos: new THREE.Vector3(4.85, 0.30, 7.15), rotY: -0.52 }
  };

  const targetCamPos = CAM_PRESETS.iso.pos.clone();
  let targetRotY = CAM_PRESETS.iso.rotY;
  let autoSpinUser = false;
  let isOverloaded = false;

  const raycaster = new THREE.Raycaster();
  const ndc = new THREE.Vector2(-99, -99);

  function uToLocalY(startU, sizeU) {
    return -DIMS.RACK_INNER_H / 2 + (startU - 1 + sizeU / 2) * DIMS.U_H;
  }

  function localYToU(localY) {
    const normalized = (localY + DIMS.RACK_INNER_H / 2) / DIMS.U_H; // 0..22
    return Math.max(1, Math.min(TOTAL_U, Math.floor(normalized) + 1));
  }

  // Paint U01..U22 numbered rail texture so U slots are legible in 3D
  function createNumberedRailTexture() {
    const c = document.createElement('canvas');
    c.width = 64;
    c.height = 1024;
    const ctx = c.getContext('2d');
    ctx.fillStyle = '#1E293B';
    ctx.fillRect(0, 0, 64, 1024);

    const slotPx = 1024 / TOTAL_U;
    ctx.font = 'bold 21px monospace';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';

    for (let i = 0; i < TOTAL_U; i++) {
      const uNum = TOTAL_U - i; // Top is U22, Bottom is U01
      const yCenter = (i + 0.5) * slotPx;
      ctx.strokeStyle = 'rgba(148, 163, 184, 0.35)';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(0, i * slotPx);
      ctx.lineTo(64, i * slotPx);
      ctx.stroke();

      ctx.fillStyle = uNum % 2 === 0 ? '#CBD5E1' : '#94A3B8';
      ctx.fillText(String(uNum).padStart(2, '0'), 32, yCenter);
    }

    const tex = new THREE.CanvasTexture(c);
    tex.colorSpace = THREE.SRGBColorSpace;
    return tex;
  }

  // Paint 64x64 Glossy Blue Water Bubble Sprite Texture ("bóng nước lên màu blue")
  function createBlueBubbleTexture() {
    const c = document.createElement('canvas');
    c.width = 64;
    c.height = 64;
    const ctx = c.getContext('2d');

    const grad = ctx.createRadialGradient(32, 32, 4, 32, 32, 29);
    grad.addColorStop(0.0, 'rgba(224, 242, 254, 0.18)');
    grad.addColorStop(0.55, 'rgba(56, 189, 248, 0.42)');
    grad.addColorStop(0.85, 'rgba(2, 132, 199, 0.88)');
    grad.addColorStop(1.0, 'rgba(2, 132, 199, 0.0)');

    ctx.fillStyle = grad;
    ctx.beginPath();
    ctx.arc(32, 32, 29, 0, Math.PI * 2);
    ctx.fill();

    // Crisp outer blue bubble rim
    ctx.strokeStyle = 'rgba(125, 211, 252, 0.92)';
    ctx.lineWidth = 2.2;
    ctx.beginPath();
    ctx.arc(32, 32, 25, 0, Math.PI * 2);
    ctx.stroke();

    // Glossy white water-bubble specular reflection
    ctx.fillStyle = 'rgba(255, 255, 255, 0.92)';
    ctx.beginPath();
    ctx.ellipse(23, 21, 6.5, 4.2, -Math.PI / 4, 0, Math.PI * 2);
    ctx.fill();

    const tex = new THREE.CanvasTexture(c);
    tex.colorSpace = THREE.SRGBColorSpace;
    return tex;
  }

  function buildCabinetStructure() {
    // Dark Slate Grey ("Ghi tối") + Electric Tech Blue ("Blue") Cabinet Materials
    const steelMat = new THREE.MeshStandardMaterial({ color: 0x3A475C, metalness: 0.56, roughness: 0.32 });
    const blueTrimMat = new THREE.MeshStandardMaterial({
      color: 0x0284c7,
      emissive: 0x0369a1,
      emissiveIntensity: 0.35,
      metalness: 0.55,
      roughness: 0.26
    });
    const railTex = createNumberedRailTexture();
    const railMat = new THREE.MeshStandardMaterial({ map: railTex, metalness: 0.60, roughness: 0.35 });
    ledStripMat = new THREE.MeshBasicMaterial({ color: 0x38bdf8 });

    const W = DIMS.RACK_INNER_W;
    const H = DIMS.RACK_INNER_H;
    const D = DIMS.RACK_DEPTH;

    // Top & Bottom Heavy Plinths (Dark Grey + Blue Bevel Accent)
    const capGeo = new THREE.BoxGeometry(W + 0.38, 0.18, D + 0.22);
    const topCap = new THREE.Mesh(capGeo, steelMat);
    topCap.position.set(0, H / 2 + 0.09, 0);
    topCap.castShadow = true;

    const botCap = new THREE.Mesh(capGeo, steelMat);
    botCap.position.set(0, -H / 2 - 0.09, 0);
    botCap.receiveShadow = true;
    rackRoot.add(topCap, botCap);

    // Blue Accent Trim Strips on Top & Bottom Bezel
    const blueRimGeo = new THREE.BoxGeometry(W + 0.40, 0.032, D + 0.24);
    const topBlueRim = new THREE.Mesh(blueRimGeo, blueTrimMat);
    topBlueRim.position.set(0, H / 2 + 0.175, 0);
    const botBlueRim = new THREE.Mesh(blueRimGeo, blueTrimMat);
    botBlueRim.position.set(0, -H / 2 - 0.01, 0);
    rackRoot.add(topBlueRim, botBlueRim);

    // Top Header Plate on 3D Cabinet (Dark Grey + Electric Blue + Sarabun)
    const headerC = document.createElement('canvas');
    headerC.width = 512; headerC.height = 64;
    const hctx = headerC.getContext('2d');
    hctx.fillStyle = '#1E293B';
    hctx.fillRect(0, 0, 512, 64);
    hctx.fillStyle = '#0284C7';
    hctx.fillRect(14, 12, 134, 40);
    hctx.fillStyle = '#FFFFFF';
    hctx.font = '800 22px Sarabun, sans-serif';
    hctx.textAlign = 'center';
    hctx.fillText('RACK 22U', 81, 40);
    hctx.fillStyle = '#7DD3FC';
    hctx.font = '800 21px Sarabun, sans-serif';
    hctx.fillText('DATA CENTER MASTER', 332, 40);
    const headerTex = new THREE.CanvasTexture(headerC);
    headerTex.colorSpace = THREE.SRGBColorSpace;
    const headerPlate = new THREE.Mesh(
      new THREE.PlaneGeometry(W + 0.2, 0.14),
      new THREE.MeshBasicMaterial({ map: headerTex })
    );
    headerPlate.position.set(0, H / 2 + 0.09, D / 2 + 0.112);
    rackRoot.add(headerPlate);

    // 4 Corner Structural Posts (Dark Grey with Blue Outer Corner Accent)
    const postGeo = new THREE.BoxGeometry(0.14, H, 0.14);
    const blueEdgeGeo = new THREE.BoxGeometry(0.035, H, 0.035);
    const px = W / 2 + 0.10;
    const pz = D / 2;
    [[-px, pz], [px, pz], [-px, -pz], [px, -pz]].forEach(([x, z]) => {
      const post = new THREE.Mesh(postGeo, steelMat);
      post.position.set(x, 0, z);
      rackRoot.add(post);

      const blueEdge = new THREE.Mesh(blueEdgeGeo, blueTrimMat);
      blueEdge.position.set(x + (x < 0 ? -0.058 : 0.058), 0, z + (z > 0 ? 0.058 : -0.058));
      rackRoot.add(blueEdge);
    });

    // Left & Right Numbered EIA-310 Front Rails + Vertical LED Bars
    const railGeo = new THREE.BoxGeometry(0.10, H, 0.06);
    [-W / 2 + 0.02, W / 2 - 0.02].forEach((rx, idx) => {
      const rail = new THREE.Mesh(railGeo, railMat);
      rail.position.set(rx, 0, pz - 0.02);
      rackRoot.add(rail);

      const led = new THREE.Mesh(new THREE.BoxGeometry(0.024, H - 0.06, 0.024), ledStripMat);
      led.position.set(rx + (idx === 0 ? -0.085 : 0.085), 0, pz + 0.065);
      rackRoot.add(led);
    });

    // Perforated Semi-Transparent Side Mesh Panels
    const mc = document.createElement('canvas');
    mc.width = 128; mc.height = 128;
    const mctx = mc.getContext('2d');
    mctx.fillStyle = 'rgba(15, 23, 42, 0.78)';
    mctx.fillRect(0, 0, 128, 128);
    for (let y = 4; y < 128; y += 12) {
      for (let x = 4; x < 128; x += 12) {
        mctx.clearRect(x, y, 6, 6);
      }
    }
    const sideTex = new THREE.CanvasTexture(mc);
    sideTex.wrapS = sideTex.wrapT = THREE.RepeatWrapping;
    sideTex.repeat.set(7, 14);
    const sideMat = new THREE.MeshStandardMaterial({
      map: sideTex,
      color: 0x334155,
      metalness: 0.65,
      roughness: 0.38,
      transparent: true,
      opacity: 0.62,
      side: THREE.DoubleSide
    });
    const sideGeo = new THREE.PlaneGeometry(D - 0.08, H);
    [-px - 0.01, px + 0.01].forEach(sx => {
      const sp = new THREE.Mesh(sideGeo, sideMat);
      sp.rotation.y = Math.PI / 2;
      sp.position.set(sx, 0, 0);
      rackRoot.add(sp);
    });

    // Rear Vertical Dual PDU Strips
    const pduMat = new THREE.MeshStandardMaterial({ color: 0x0284c7, metalness: 0.5, roughness: 0.4 });
    const pduA = new THREE.Mesh(new THREE.BoxGeometry(0.08, H - 0.2, 0.08), pduMat);
    pduA.position.set(-W / 2 + 0.12, 0, -D / 2 + 0.12);
    const pduB = new THREE.Mesh(new THREE.BoxGeometry(0.08, H - 0.2, 0.08), new THREE.MeshStandardMaterial({ color: 0xdc2626, metalness: 0.5, roughness: 0.4 }));
    pduB.position.set(W / 2 - 0.12, 0, -D / 2 + 0.12);
    rackRoot.add(pduA, pduB);

    // Horizontal U-Divider Guide Wires on Front Plane
    const wireMat = new THREE.LineBasicMaterial({ color: 0x334155, transparent: true, opacity: 0.35 });
    for (let i = 1; i < TOTAL_U; i++) {
      const y = -H / 2 + i * DIMS.U_H;
      const g = new THREE.BufferGeometry().setFromPoints([
        new THREE.Vector3(-W / 2 + 0.07, y, pz - 0.01),
        new THREE.Vector3(W / 2 - 0.07, y, pz - 0.01)
      ]);
      rackRoot.add(new THREE.Line(g, wireMat));
    }

    // Raised Data Center Floor Grid (Blue & Ice-Blue Showroom Grid)
    floorGrid = new THREE.GridHelper(9, 18, 0x0284c7, 0x93c5fd);
    floorGrid.position.y = -H / 2 - 0.22;
    rackRoot.add(floorGrid);

    // Holographic Cyan Pedestal Rings (Matches the Robot platform on Sign-In Screen!)
    holoPedestalGroup = new THREE.Group();
    holoPedestalGroup.position.y = -H / 2 - 0.20;
    const outerRing = new THREE.Mesh(
      new THREE.RingGeometry(1.55, 1.72, 48),
      new THREE.MeshBasicMaterial({ color: 0x38bdf8, side: THREE.DoubleSide, transparent: true, opacity: 0.85 })
    );
    outerRing.rotation.x = -Math.PI / 2;
    const innerRing = new THREE.Mesh(
      new THREE.RingGeometry(1.15, 1.42, 48),
      new THREE.MeshBasicMaterial({ color: 0x0ea5e9, side: THREE.DoubleSide, transparent: true, opacity: 0.35 })
    );
    innerRing.rotation.x = -Math.PI / 2;
    const baseGlow = new THREE.Mesh(
      new THREE.CircleGeometry(1.52, 48),
      new THREE.MeshBasicMaterial({ color: 0x0284c7, side: THREE.DoubleSide, transparent: true, opacity: 0.22 })
    );
    baseGlow.rotation.x = -Math.PI / 2;
    baseGlow.position.y = -0.01;
    holoPedestalGroup.add(outerRing, innerRing, baseGlow);
    scene.add(holoPedestalGroup);

    // Invisible Front Collider Plane for Precise Drag & Drop 3D Slot Raycasting
    slotColliderMesh = new THREE.Mesh(
      new THREE.PlaneGeometry(W + 0.3, H),
      new THREE.MeshBasicMaterial({ visible: false, side: THREE.DoubleSide })
    );
    slotColliderMesh.position.set(0, 0, pz + 0.02);
    rackRoot.add(slotColliderMesh);

    // 3D Hologram Drop Preview Group (Blue when valid, Red when blocked)
    previewGroup = new THREE.Group();
    previewGroup.visible = false;
    const pBoxGeo = new THREE.BoxGeometry(1, 1, 1);
    previewBoxMesh = new THREE.Mesh(
      pBoxGeo,
      new THREE.MeshBasicMaterial({ color: 0x0ea5e9, transparent: true, opacity: 0.32, depthWrite: false })
    );
    previewWireMesh = new THREE.LineSegments(
      new THREE.EdgesGeometry(pBoxGeo),
      new THREE.LineBasicMaterial({ color: 0x38bdf8 })
    );
    previewGroup.add(previewBoxMesh, previewWireMesh);
    rackRoot.add(previewGroup);

    // Empty U-Slot Hot-Air Leak Highlights Group
    gapIndicatorsGroup = new THREE.Group();
    rackRoot.add(gapIndicatorsGroup);

    // Rising Glossy Blue Water Bubbles ("bóng nước lên màu blue")
    const pCount = 95;
    const pGeo = new THREE.BufferGeometry();
    const pos = new Float32Array(pCount * 3);
    for (let i = 0; i < pCount; i++) {
      pos[i * 3] = (Math.random() - 0.5) * 2.35;
      pos[i * 3 + 1] = (Math.random() - 0.5) * H;
      pos[i * 3 + 2] = (Math.random() - 0.25) * D * 0.75;
    }
    pGeo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
    airflowPoints = new THREE.Points(
      pGeo,
      new THREE.PointsMaterial({
        map: createBlueBubbleTexture(),
        color: 0xffffff,
        size: 0.17,
        transparent: true,
        opacity: 0.92,
        depthWrite: false
      })
    );
    rackRoot.add(airflowPoints);
  }

  function rebuildEmptyGapIndicators(emptyRanges, showGaps) {
    while (gapIndicatorsGroup.children.length > 0) {
      const ch = gapIndicatorsGroup.children[0];
      gapIndicatorsGroup.remove(ch);
      if (ch.geometry) ch.geometry.dispose();
    }
    if (!showGaps || !emptyRanges || emptyRanges.length === 0) return;
    // Only highlight gaps when at least 1 device is mounted so empty initial rack stays clean
    if (visualMap.size === 0) return;

    const gapMat = new THREE.MeshBasicMaterial({
      color: 0xf59e0b,
      transparent: true,
      opacity: 0.13,
      side: THREE.DoubleSide,
      depthWrite: false
    });

    emptyRanges.forEach(r => {
      const h = r.sizeU * DIMS.U_H - 0.02;
      const plane = new THREE.Mesh(new THREE.PlaneGeometry(DIMS.RACK_INNER_W - 0.16, h), gapMat);
      plane.position.set(0, uToLocalY(r.startU, r.sizeU), DIMS.RACK_DEPTH / 2 - 0.01);
      gapIndicatorsGroup.add(plane);
    });
  }

  // Mount Demo Showcase Hardware during ATTRACT Screen
  function loadAttractShowcase() {
    clearAllVisualDevices();
    const cat = window.DCM.CATALOG_50;
    const demoLayout = [
      { stt: 1,  startU: 1  }, // DGX B200 8U
      { stt: 3,  startU: 9  }, // HGX H200 6U
      { stt: 24, startU: 15 }, // Viettel Server 2U
      { stt: 30, startU: 17 }, // Pure Storage 3U
      { stt: 50, startU: 20 }, // Blanking 2U
      { stt: 35, startU: 22 }  // Cisco Nexus 1U
    ];
    demoLayout.forEach(entry => {
      const dev = cat.find(d => d.stt === entry.stt);
      if (!dev) return;
      const mesh = window.DCM.Device3DFactory.buildDevice3D(dev, DIMS);
      mesh.position.y = uToLocalY(entry.startU, dev.u);
      mesh.position.z = 0;
      rackRoot.add(mesh);
      showcaseMeshes.push(mesh);
    });
  }

  function clearShowcase() {
    showcaseMeshes.forEach(m => rackRoot.remove(m));
    showcaseMeshes = [];
  }

  function clearAllVisualDevices() {
    clearShowcase();
    visualMap.forEach(v => rackRoot.remove(v.mesh));
    visualMap.clear();
    rebuildEmptyGapIndicators([], false);
  }

  // Sync 3D Scene with RackEngine events
  function handleRackChange(evt) {
    clearShowcase();
    if (evt.type === 'clear') {
      clearAllVisualDevices();
      setOverloadVisual(false);
      return;
    }

    if (evt.type === 'mount' && evt.item) {
      const it = evt.item;
      const mesh = window.DCM.Device3DFactory.buildDevice3D(it.dev, DIMS);
      const targetY = uToLocalY(it.startU, it.dev.u);
      mesh.position.set(0, targetY, 1.35); // Slide in along rails!
      mesh.userData.uid = it.uid;
      mesh.userData.dev = it.dev;
      rackRoot.add(mesh);
      visualMap.set(it.uid, {
        uid: it.uid,
        dev: it.dev,
        startU: it.startU,
        mesh,
        targetY,
        targetZ: 0,
        removing: false
      });
    }

    if (evt.shiftedItems && evt.shiftedItems.length > 0) {
      evt.shiftedItems.forEach(sh => {
        const v = visualMap.get(sh.uid);
        if (v) {
          v.startU = sh.newStartU;
          v.targetY = uToLocalY(sh.newStartU, v.dev.u);
        }
      });
    }

    if (evt.type === 'unmount' && evt.item) {
      const v = visualMap.get(evt.item.uid);
      if (v) {
        v.removing = true;
        v.targetZ = 1.65; // Slide forward out of rails!
      }
    }

    if (evt.metrics) {
      setOverloadVisual(evt.metrics.isOverloaded);
      const isPlaying = window.DCM.State.state.screen === 'PLAYING';
      rebuildEmptyGapIndicators(evt.metrics.emptyRanges, isPlaying);
    }
  }

  function setOverloadVisual(overloaded) {
    isOverloaded = overloaded;
    container?.classList.toggle('is-overloaded', overloaded);
    if (ledStripMat) {
      ledStripMat.color.setHex(overloaded ? 0xef4444 : 0x38bdf8);
    }
    if (alarmLightRed) {
      alarmLightRed.intensity = overloaded ? 3.5 : 0.0;
    }
  }

  // Convert Screen ClientX/ClientY -> 3D Rack Slot U (1..22), or null if outside rack
  function raycastSlotU(clientX, clientY) {
    if (!canvas) return null;
    const rect = canvas.getBoundingClientRect();
    if (clientX < rect.left || clientX > rect.right || clientY < rect.top || clientY > rect.bottom) {
      return null;
    }
    ndc.x = ((clientX - rect.left) / rect.width) * 2 - 1;
    ndc.y = -((clientY - rect.top) / rect.height) * 2 + 1;
    raycaster.setFromCamera(ndc, camera);
    const hits = raycaster.intersectObject(slotColliderMesh, false);
    if (hits.length > 0) {
      const localPt = rackRoot.worldToLocal(hits[0].point.clone());
      return localYToU(localPt.y);
    }
    // Fallback vertical projection inside canvas bounds
    const normY = 1 - (clientY - rect.top) / rect.height;
    return Math.max(1, Math.min(TOTAL_U, Math.round(normY * TOTAL_U)));
  }

  function showDropPreview(dev, startU, isValid) {
    if (!previewGroup || !dev) return;
    const h = Math.min(dev.u, TOTAL_U) * DIMS.U_H - 0.015;
    const w = DIMS.RACK_INNER_W - 0.12;
    const d = dev.depth === 'deep' ? 2.30 : (dev.depth === 'mid' ? 1.44 : 0.12);
    previewGroup.visible = true;
    previewBoxMesh.scale.set(w, h, d);
    previewWireMesh.scale.set(w, h, d);
    previewGroup.position.set(0, uToLocalY(startU, Math.min(dev.u, TOTAL_U)), DIMS.RACK_DEPTH / 2 - d / 2);

    previewBoxMesh.material.color.setHex(isValid ? 0x0ea5e9 : 0xef4444);
    previewWireMesh.material.color.setHex(isValid ? 0x38bdf8 : 0xf87171);
    container?.classList.add('drop-hover');
  }

  function hideDropPreview() {
    if (previewGroup) previewGroup.visible = false;
    container?.classList.remove('drop-hover');
  }

  // Setup Orbit Drag & Tap-to-Unmount inside 3D Canvas
  function setupCanvasPointerInteractions() {
    let dragging = false;
    let startX = 0;
    let moved = 0;
    const hintEl = document.getElementById('stage-3d-hint-text');

    function updateHoverNDC(clientX, clientY) {
      const rect = canvas.getBoundingClientRect();
      ndc.x = ((clientX - rect.left) / rect.width) * 2 - 1;
      ndc.y = -((clientY - rect.top) / rect.height) * 2 + 1;
    }

    canvas.addEventListener('pointerdown', e => {
      if (window.DCM.State.state.screen === 'ATTRACT') {
        window.DCM.UI?.openRulesFromAttract();
        return;
      }
      dragging = true;
      startX = e.clientX;
      moved = 0;
      updateHoverNDC(e.clientX, e.clientY);
    });

    window.addEventListener('pointermove', e => {
      if (e.target === canvas) updateHoverNDC(e.clientX, e.clientY);
      if (!dragging) return;
      const dx = e.clientX - startX;
      startX = e.clientX;
      moved += Math.abs(dx);
      targetRotY = Math.max(-0.95, Math.min(0.95, targetRotY + dx * 0.007));
    });

    window.addEventListener('pointerup', e => {
      if (!dragging) return;
      dragging = false;
      if (moved < 8 && e.target === canvas && window.DCM.State.state.screen === 'PLAYING') {
        updateHoverNDC(e.clientX, e.clientY);
        raycaster.setFromCamera(ndc, camera);
        const activeMeshes = [];
        visualMap.forEach(v => { if (!v.removing) activeMeshes.push(v.mesh); });
        const hits = raycaster.intersectObjects(activeMeshes, true);
        if (hits.length > 0) {
          let node = hits[0].object;
          while (node && !node.userData.uid) node = node.parent;
          if (node && node.userData.uid) {
            const removed = window.DCM.RackEngine.unmountByUid(node.userData.uid);
            if (removed) {
              window.DCM.Sound?.playUnmount();
              window.DCM.UI?.showToast(`Đã rút [${removed.dev.name}] khỏi tủ 3D`);
            }
          }
        }
      }
    });

    // Hover feedback loop helper
    canvas._checkHover = function () {
      if (window.DCM.State.state.screen !== 'PLAYING') {
        canvas.style.cursor = 'pointer';
        return;
      }
      raycaster.setFromCamera(ndc, camera);
      const activeMeshes = [];
      visualMap.forEach(v => { if (!v.removing) activeMeshes.push(v.mesh); });
      const hits = raycaster.intersectObjects(activeMeshes, true);
      if (hits.length > 0) {
        canvas.style.cursor = 'pointer';
        let node = hits[0].object;
        while (node && !node.userData.uid) node = node.parent;
        if (node && node.userData.dev && hintEl) {
          const d = node.userData.dev;
          const kw = window.DCM.getEffectiveKw(d, window.DCM.State.state.targetKw, window.DCM.State.state.config.powerMode);
          hintEl.textContent = `${d.name} (${d.u}U · ${kw} kW) — Chạm để gỡ khỏi rail`;
        }
      } else {
        canvas.style.cursor = dragging ? 'grabbing' : 'grab';
      }
    };
  }

  function setCameraPreset(presetName) {
    const p = CAM_PRESETS[presetName] || CAM_PRESETS.iso;
    targetCamPos.copy(p.pos);
    targetRotY = p.rotY;
    autoSpinUser = false;
  }

  function toggleAutoSpin() {
    autoSpinUser = !autoSpinUser;
    return autoSpinUser;
  }

  function init() {
    canvas = document.getElementById('rack3d-canvas');
    container = document.getElementById('stage-3d-box');
    if (!canvas || !container) return;

    renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.15;
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFShadowMap;

    scene = new THREE.Scene();
    camera = new THREE.PerspectiveCamera(36, 1, 0.1, 100);
    camera.position.copy(targetCamPos);

    scene.add(new THREE.HemisphereLight(0xffffff, 0xcbd5e1, 1.35));
    const keyLight = new THREE.DirectionalLight(0xffffff, 1.95);
    keyLight.position.set(4.5, 6.5, 6.5);
    keyLight.castShadow = true;
    keyLight.shadow.mapSize.set(1024, 1024);
    scene.add(keyLight);

    const blueRim = new THREE.PointLight(0x0ea5e9, 2.2, 14);
    blueRim.position.set(-3.2, 1.4, 3.0);
    scene.add(blueRim);

    alarmLightRed = new THREE.PointLight(0xef4444, 0.0, 11);
    alarmLightRed.position.set(0, 0.5, 3.0);
    scene.add(alarmLightRed);

    rackRoot = new THREE.Group();
    scene.add(rackRoot);

    buildCabinetStructure();
    setupCanvasPointerInteractions();
    loadAttractShowcase();

    // Container ResizeObserver (stacks/threejs.csv Rule #4)
    const ro = new ResizeObserver(entries => {
      for (const entry of entries) {
        const { width, height } = entry.contentRect;
        if (width > 0 && height > 0) {
          renderer.setSize(width, height, false);
          camera.aspect = width / height;
          camera.updateProjectionMatrix();
        }
      }
    });
    ro.observe(container);

    window.DCM.State.on('rackChanged', handleRackChange);
    window.DCM.State.on('screenChange', scr => {
      const onSplash = (scr === 'ATTRACT' || scr === 'RULES');
      if (floorGrid) floorGrid.visible = !onSplash;
      if (holoPedestalGroup) holoPedestalGroup.visible = onSplash;

      if (scr === 'ATTRACT') {
        setOverloadVisual(false);
        loadAttractShowcase();
        targetCamPos.set(2.45, 0.30, 10.45);
      } else if (scr === 'PLAYING') {
        clearShowcase();
        rackRoot.position.y = 0;
        setCameraPreset('iso');
      }
    });

    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
    let t = 0;

    function animate() {
      requestAnimationFrame(animate);
      t += 0.016;
      const scr = window.DCM.State.state.screen;
      const skipMotion = reducedMotion.matches;

      camera.position.lerp(targetCamPos, skipMotion ? 1.0 : 0.09);
      camera.lookAt(0, 0, 0);

      if ((scr === 'ATTRACT' || scr === 'RULES' || autoSpinUser) && !skipMotion) {
        if (scr === 'ATTRACT' || scr === 'RULES') {
          // Smooth animated 3D Rack showcase on right side of Sign-In screen
          targetRotY = -0.35 + Math.sin(t * 0.85) * 0.48;
          rackRoot.position.y = Math.sin(t * 1.6) * 0.07;
          if (holoPedestalGroup) {
            holoPedestalGroup.rotation.y = t * 0.6;
          }
        } else {
          targetRotY = Math.sin(t * 0.55) * 0.45;
          rackRoot.position.y = 0;
        }
      } else {
        rackRoot.position.y = 0;
      }

      const shakeX = (isOverloaded && !skipMotion) ? Math.sin(t * 44) * 0.026 : 0;
      rackRoot.position.x = shakeX;
      rackRoot.rotation.y += (targetRotY - rackRoot.rotation.y) * (skipMotion ? 1.0 : 0.12);

      // Smooth Z-rail slide and Y-slot auto-shift animation
      visualMap.forEach((v, uid) => {
        v.mesh.position.y += (v.targetY - v.mesh.position.y) * (skipMotion ? 1.0 : 0.22);
        v.mesh.position.z += (v.targetZ - v.mesh.position.z) * (skipMotion ? 1.0 : 0.20);
        if (v.removing && Math.abs(v.mesh.position.z - v.targetZ) < 0.06) {
          rackRoot.remove(v.mesh);
          visualMap.delete(uid);
        }
      });

      // Rising Glossy Blue Water Bubbles with Gentle Buoyant Sway
      if (!skipMotion && airflowPoints) {
        const pa = airflowPoints.geometry.attributes.position;
        for (let i = 0; i < pa.count; i++) {
          let y = pa.getY(i) + 0.018 + (i % 4) * 0.004;
          let x = pa.getX(i) + Math.sin(t * 2.2 + i * 0.65) * 0.004;
          if (y > DIMS.RACK_INNER_H / 2 + 0.1) {
            y = -DIMS.RACK_INNER_H / 2 - 0.1;
            x = (Math.random() - 0.5) * 2.35;
          }
          pa.setY(i, y);
          pa.setX(i, x);
        }
        pa.needsUpdate = true;
      }

      if (canvas._checkHover) canvas._checkHover();
      renderer.render(scene, camera);
    }

    animate();
  }

  window.DCM.Rack3DScene = {
    init,
    raycastSlotU,
    showDropPreview,
    hideDropPreview,
    setCameraPreset,
    toggleAutoSpin
  };
})();
