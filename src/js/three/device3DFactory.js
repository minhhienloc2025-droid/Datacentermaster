/* ==========================================================================
   DATA CENTER MASTER — 3D HARDWARE MESH & HIGH-DPI BEZEL FACTORY (Three.js)
   Generates distinct 3D chassis models & 2D isometric thumbnails for all 50 SKUs.
   Follows ui-ux-pro-max stacks/threejs.csv: shared materials + cached textures.
   ========================================================================== */
window.DCM = window.DCM || {};

(function () {
  const frontTexCache = new Map();
  const thumbUrlCache = new Map();
  const chassisMatCache = new Map();

  let sharedRearTex = null;
  let sharedTopTex = null;
  let sharedEarMat = null;
  let sharedDarkTrimMat = null;

  function ensureSharedResources() {
    if (sharedEarMat) return;
    sharedEarMat = new THREE.MeshStandardMaterial({ color: 0x94a3b8, metalness: 0.86, roughness: 0.24 });
    sharedDarkTrimMat = new THREE.MeshStandardMaterial({ color: 0x0f172a, metalness: 0.55, roughness: 0.45 });

    // Top/Side Brushed Steel Texture with Ventilation Louvers
    const tc = document.createElement('canvas');
    tc.width = 256; tc.height = 256;
    const tctx = tc.getContext('2d');
    tctx.fillStyle = '#283447';
    tctx.fillRect(0, 0, 256, 256);
    tctx.strokeStyle = 'rgba(255,255,255,0.05)';
    for (let i = 0; i < 256; i += 4) {
      tctx.beginPath(); tctx.moveTo(0, i); tctx.lineTo(256, i); tctx.stroke();
    }
    tctx.fillStyle = '#0B1120';
    for (let y = 40; y < 120; y += 14) {
      for (let x = 32; x < 224; x += 28) {
        tctx.fillRect(x, y, 20, 6);
      }
    }
    sharedTopTex = new THREE.CanvasTexture(tc);
    sharedTopTex.colorSpace = THREE.SRGBColorSpace;

    // Rear Exhaust Fan Grille + Dual Redundant PSU Texture
    const rc = document.createElement('canvas');
    rc.width = 512; rc.height = 128;
    const rctx = rc.getContext('2d');
    rctx.fillStyle = '#141B29';
    rctx.fillRect(0, 0, 512, 128);
    // 4 Rear Hot-Swap Fans
    for (let i = 0; i < 4; i++) {
      const cx = 65 + i * 82, cy = 64;
      rctx.fillStyle = '#060911';
      rctx.beginPath(); rctx.arc(cx, cy, 32, 0, Math.PI * 2); rctx.fill();
      rctx.strokeStyle = '#475569'; rctx.lineWidth = 3; rctx.stroke();
      rctx.beginPath(); rctx.arc(cx, cy, 12, 0, Math.PI * 2); rctx.stroke();
    }
    // Dual PSU Modules right side with green LED
    rctx.fillStyle = '#1E293B';
    rctx.fillRect(390, 18, 104, 40);
    rctx.fillRect(390, 68, 104, 40);
    rctx.fillStyle = '#22C55E';
    rctx.fillRect(478, 26, 8, 8);
    rctx.fillRect(478, 76, 8, 8);
    sharedRearTex = new THREE.CanvasTexture(rc);
    sharedRearTex.colorSpace = THREE.SRGBColorSpace;
  }

  function getChassisMaterials(hexColor) {
    ensureSharedResources();
    if (chassisMatCache.has(hexColor)) return chassisMatCache.get(hexColor);
    const col = new THREE.Color(hexColor);
    const sideMat = new THREE.MeshStandardMaterial({
      color: col,
      map: sharedTopTex,
      metalness: 0.72,
      roughness: 0.34
    });
    const rearMat = new THREE.MeshStandardMaterial({
      map: sharedRearTex,
      metalness: 0.65,
      roughness: 0.4
    });
    const bundle = { sideMat, rearMat };
    chassisMatCache.set(hexColor, bundle);
    return bundle;
  }

  // Paint distinct front-panel bezel onto 2D Canvas for both 3D Texture & 2D Thumbnail
  function paintFrontBezelCanvas(dev) {
    const c = document.createElement('canvas');
    c.width = 768;
    c.height = Math.max(88, Math.min(640, dev.u * 68));
    const ctx = c.getContext('2d');
    const W = c.width, H = c.height;

    // 1. Base Bezel Fill
    ctx.fillStyle = dev.bezel;
    ctx.fillRect(0, 0, W, H);

    // Subtle metallic horizontal sheen
    const grad = ctx.createLinearGradient(0, 0, 0, H);
    grad.addColorStop(0, 'rgba(255,255,255,0.09)');
    grad.addColorStop(0.5, 'rgba(255,255,255,0.0)');
    grad.addColorStop(1, 'rgba(0,0,0,0.32)');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, W, H);

    // Helper: Draw Drive Bays Grid
    function drawDriveBays(x0, y0, w, h, cols, rows, latchColor) {
      const cw = w / cols, ch = h / rows;
      for (let r = 0; r < rows; r++) {
        for (let col = 0; col < cols; col++) {
          const bx = x0 + col * cw + 2;
          const by = y0 + r * ch + 2;
          const bw = cw - 4, bh = ch - 4;
          ctx.fillStyle = '#070A12';
          ctx.fillRect(bx, by, bw, bh);
          ctx.strokeStyle = '#334155';
          ctx.lineWidth = 1.5;
          ctx.strokeRect(bx, by, bw, bh);
          ctx.fillStyle = latchColor;
          ctx.fillRect(bx + 3, by + 3, Math.max(4, bw * 0.14), bh - 6);
        }
      }
    }

    // Helper: Draw Dense Switch Ports
    function drawSwitchPorts(x0, w, cols, rows, portStroke) {
      const pw = w / cols;
      const bandH = Math.min(H - 22, 58);
      const yStart = (H - bandH) / 2;
      const ph = bandH / rows;
      for (let r = 0; r < rows; r++) {
        for (let col = 0; col < cols; col++) {
          const px = x0 + col * pw + 2;
          const py = yStart + r * ph + 2;
          ctx.fillStyle = '#04070D';
          ctx.fillRect(px, py, pw - 4, ph - 4);
          ctx.strokeStyle = portStroke;
          ctx.lineWidth = 1.2;
          ctx.strokeRect(px, py, pw - 4, ph - 4);
        }
      }
    }

    const p = dev.pattern;

    // 2. Hardware-Specific Front-Panel Architecture
    if (p === 'dgx_gold' || p === 'dgx_bars' || p === 'honeycomb_qsfp') {
      // Honeycomb gold/dark grille
      ctx.strokeStyle = dev.accent;
      ctx.lineWidth = 5;
      ctx.strokeRect(8, 8, W - 16, H - 16);
      ctx.fillStyle = 'rgba(234, 179, 8, 0.14)';
      for (let y = 24; y < H - 72; y += 22) {
        for (let x = 24; x < W - 28; x += 28) {
          ctx.fillRect(x + ((y / 22) % 2) * 10, y, 18, 12);
        }
      }
      if (p === 'dgx_bars') {
        ctx.fillStyle = '#CA8A04';
        for (let y = 40; y < H - 80; y += 44) ctx.fillRect(16, y, W - 32, 8);
      }
      if (p === 'dgx_gold') {
        drawDriveBays(26, H - 64, W - 180, 48, 8, 1, '#EAB308');
      }
      if (p === 'honeycomb_qsfp') {
        drawSwitchPorts(W - 190, 150, 4, 1, '#38BDF8');
      }
    } else if (p === 'vert_bays_fans') {
      drawDriveBays(160, 18, 220, H - 36, 8, 1, dev.accent);
      for (let i = 0; i < 3; i++) {
        const cx = 445 + i * 95, cy = H / 2;
        ctx.fillStyle = '#090D16';
        ctx.beginPath(); ctx.arc(cx, cy, Math.min(40, H * 0.28), 0, Math.PI * 2); ctx.fill();
        ctx.strokeStyle = dev.accent; ctx.lineWidth = 3; ctx.stroke();
      }
    } else if (p === 'dell_hex_lcd') {
      ctx.fillStyle = 'rgba(56, 189, 248, 0.09)';
      for (let y = 18; y < H - 18; y += 20) {
        for (let x = 160; x < W - 30; x += 26) ctx.fillRect(x, y, 16, 12);
      }
      ctx.strokeStyle = '#38BDF8'; ctx.lineWidth = 3;
      ctx.beginPath(); ctx.arc(W / 2 + 40, H / 2, 34, 0, Math.PI * 2); ctx.stroke();
      ctx.fillStyle = '#0284C7'; ctx.fillRect(24, H / 2 - 18, 96, 36);
    } else if (p === 'hpe_cray') {
      ctx.strokeStyle = '#10B981'; ctx.lineWidth = 6;
      ctx.strokeRect(10, 10, W - 20, H - 20);
      drawDriveBays(170, 24, W - 210, H - 48, 8, 2, '#10B981');
    } else if (p === 'mesh_bottom_nvme') {
      ctx.strokeStyle = '#EF4444'; ctx.lineWidth = 5;
      ctx.strokeRect(8, 8, W - 16, H - 16);
      drawDriveBays(170, H - 56, W - 200, 42, 6, 1, '#EF4444');
    } else if (p === 'two_tier_bays') {
      ctx.fillStyle = '#070B14';
      ctx.fillRect(160, 14, W - 190, H * 0.42);
      drawDriveBays(160, H * 0.52, W - 190, H * 0.4, 8, 1, '#3B82F6');
    } else if (p === 'perf_12bays') {
      drawDriveBays(160, 14, W - 195, H - 28, 4, 3, dev.accent);
    } else if (p === 'led_bar_redlogo' || p === 'led_bar_minimal') {
      ctx.fillStyle = dev.accent;
      ctx.fillRect(24, H / 2 - 5, W - 48, 10);
      if (p === 'led_bar_redlogo') {
        ctx.fillStyle = '#EF4444';
        ctx.fillRect(24, 18, 42, 18);
      }
    } else if (p === 'chevron_vent') {
      ctx.strokeStyle = dev.accent; ctx.lineWidth = 4;
      for (let x = 180; x < W - 60; x += 44) {
        ctx.beginPath();
        ctx.moveTo(x, 18); ctx.lineTo(x + 24, H / 2); ctx.lineTo(x, H - 18);
        ctx.stroke();
      }
    } else if (p === 'bays_24') {
      drawDriveBays(155, 12, W - 190, H - 24, 12, 2, dev.accent);
    } else if (p === 'bays_16_lcd') {
      ctx.fillStyle = '#0284C7';
      ctx.fillRect(150, H / 2 - 14, 52, 28);
      drawDriveBays(212, 12, W - 248, H - 24, 8, 2, dev.accent);
    } else if (p === 'bays_10_1u') {
      drawDriveBays(155, 14, W - 210, H - 28, 10, 1, dev.accent);
    } else if (p === 'bays_8_mesh') {
      drawDriveBays(155, 14, 310, H - 28, 8, 1, dev.accent);
      ctx.fillStyle = '#060911';
      ctx.fillRect(480, 16, W - 515, H - 32);
    } else if (p === 'viettel_2u') {
      ctx.strokeStyle = '#E30613'; ctx.lineWidth = 4;
      ctx.strokeRect(6, 6, W - 12, H - 12);
      drawDriveBays(175, 14, W - 215, H - 28, 6, 2, '#E30613');
    } else if (p === 'netapp_wave') {
      ctx.strokeStyle = 'rgba(147, 197, 253, 0.45)'; ctx.lineWidth = 4;
      for (let y = 20; y < H - 12; y += 22) {
        ctx.beginPath();
        ctx.moveTo(155, y);
        ctx.bezierCurveTo(320, y - 14, 480, y + 14, W - 24, y);
        ctx.stroke();
      }
    } else if (p === 'powerstore_led') {
      ctx.fillStyle = '#38BDF8';
      ctx.fillRect(W / 2 - 8, 10, 16, H - 20);
    } else if (p === 'pure_orange') {
      ctx.strokeStyle = 'rgba(255,255,255,0.32)'; ctx.lineWidth = 3;
      ctx.beginPath();
      for (let x = 160; x < W - 30; x += 42) {
        ctx.moveTo(x, 12); ctx.lineTo(x + 21, H - 12); ctx.lineTo(x + 42, 12);
      }
      ctx.stroke();
      ctx.fillStyle = '#FFFFFF';
      ctx.fillRect(W / 2 - 28, H / 2 - 8, 56, 16);
    } else if (p === 'dorado_slash') {
      ctx.strokeStyle = '#EF4444'; ctx.lineWidth = 6;
      ctx.beginPath(); ctx.moveTo(220, H - 8); ctx.lineTo(310, 8); ctx.stroke();
    } else if (p === 'jbod_heavy') {
      ctx.fillStyle = '#334155';
      for (let y = 22; y < H - 20; y += 24) ctx.fillRect(170, y, W - 210, 10);
    } else if (p === 'arista_switch') {
      // Signature Arista Silver-Slate Bezel + Royal Blue Top/Side Trim + Multi-Row Optical Ports
      ctx.fillStyle = '#2563EB';
      ctx.fillRect(0, 0, W, 8);
      ctx.fillRect(0, H - 8, W, 8);
      const portRows = dev.u >= 2 ? 4 : 2;
      drawSwitchPorts(162, W - 205, 20, portRows, '#60A5FA');
    } else if (p === 'arista_chassis') {
      // Signature Arista 3U/4U Modular Spine Chassis with Blue Handles & Horizontal Linecards
      ctx.strokeStyle = '#2563EB';
      ctx.lineWidth = 6;
      ctx.strokeRect(6, 6, W - 12, H - 12);
      const slots = dev.u;
      const sh = (H - 28) / slots;
      for (let s = 0; s < slots; s++) {
        const sy = 14 + s * sh;
        ctx.fillStyle = '#090F1C';
        ctx.fillRect(162, sy + 3, W - 196, sh - 6);
        ctx.strokeStyle = '#3B82F6';
        ctx.lineWidth = 1.6;
        ctx.strokeRect(162, sy + 3, W - 196, sh - 6);
        for (let px = 176; px < W - 54; px += 20) {
          ctx.fillStyle = '#1E293B';
          ctx.fillRect(px, sy + 7, 13, Math.max(8, sh - 14));
        }
      }
    } else if (p === 'ports_36_qsfp') {
      drawSwitchPorts(160, W - 200, 18, 2, dev.accent);
    } else if (p === 'ports_48_rj45') {
      drawSwitchPorts(160, W - 280, 24, 2, '#94A3B8');
      drawSwitchPorts(W - 110, 76, 2, 2, dev.accent);
    } else if (p === 'ports_64_osfp') {
      drawSwitchPorts(160, W - 195, 32, 2, '#84CC16');
    } else if (p === 'router_mx204') {
      drawSwitchPorts(170, 220, 6, 2, '#22C55E');
      ctx.fillStyle = '#060911';
      ctx.fillRect(410, 18, W - 445, H - 36);
    } else if (p === 'fortigate') {
      ctx.fillStyle = '#DC2626';
      ctx.fillRect(150, 18, 18, H - 36);
      drawSwitchPorts(185, W - 225, 12, 2, '#475569');
    } else if (p === 'paloalto') {
      ctx.fillStyle = '#F97316';
      ctx.fillRect(0, 0, W, 12);
      drawSwitchPorts(165, W - 205, 10, 2, '#F97316');
    } else if (p === 'checkpoint') {
      ctx.fillStyle = '#EC4899';
      ctx.fillRect(160, H / 2 - 16, 84, 32);
      drawSwitchPorts(260, W - 300, 10, 1, '#EC4899');
    } else if (p === 'core_chassis_4' || p === 'core_chassis_8') {
      const slots = p === 'core_chassis_8' ? 8 : 4;
      const sh = (H - 36) / slots;
      for (let s = 0; s < slots; s++) {
        const sy = 18 + s * sh;
        ctx.fillStyle = '#090E1A';
        ctx.fillRect(160, sy + 3, W - 192, sh - 6);
        ctx.strokeStyle = dev.accent; ctx.lineWidth = 2;
        ctx.strokeRect(160, sy + 3, W - 192, sh - 6);
        for (let px = 176; px < W - 52; px += 22) {
          ctx.fillStyle = '#1E293B';
          ctx.fillRect(px, sy + 8, 14, sh - 16);
        }
      }
    } else if (p === 'apc_ups') {
      ctx.fillStyle = '#0284C7';
      ctx.fillRect(W / 2 - 85, H / 2 - 28, 170, 56);
      ctx.fillStyle = '#E0F2FE';
      ctx.font = 'bold 26px monospace';
      ctx.textAlign = 'center';
      ctx.fillText('100% 5kVA', W / 2, H / 2 + 9);
    } else if (p === 'fiber_patch_24') {
      drawSwitchPorts(160, W - 195, 24, 1, '#06B6D4');
    } else if (p === 'blanking') {
      ctx.strokeStyle = '#334155'; ctx.lineWidth = 3;
      ctx.strokeRect(14, 10, W - 28, H - 20);
      ctx.fillStyle = '#0B1120';
      ctx.fillRect(46, H / 2 - 10, 48, 20);
      ctx.fillRect(W - 94, H / 2 - 10, 48, 20);
      ctx.fillStyle = '#94A3B8';
      ctx.font = 'bold 20px monospace';
      ctx.textAlign = 'center';
      ctx.fillText(`${dev.badge} — TẤM CHẮN LUỒNG GIÓ (0.0 kW)`, W / 2, H / 2 + 7);
    }

    // 3. Brand Plate on Left (for non-blanking devices)
    if (p !== 'blanking') {
      const plateH = Math.min(46, H - 22);
      const plateY = (H - plateH) / 2;
      ctx.fillStyle = dev.accent;
      ctx.fillRect(18, plateY, 122, plateH);
      ctx.fillStyle = (dev.accent === '#FFFFFF' || dev.accent === '#EAB308' || dev.accent === '#84CC16' || dev.accent === '#38BDF8' || dev.accent === '#22D3EE') ? '#050810' : '#FFFFFF';
      ctx.font = 'bold 17px sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText(dev.badge, 79, plateY + plateH / 2 + 6);
    }

    return c;
  }

  function getFrontTexture(dev) {
    if (frontTexCache.has(dev.id)) return frontTexCache.get(dev.id);
    const canvas = paintFrontBezelCanvas(dev);
    const tex = new THREE.CanvasTexture(canvas);
    tex.colorSpace = THREE.SRGBColorSpace;
    tex.anisotropy = 4;
    frontTexCache.set(dev.id, tex);
    return tex;
  }

  function getThumbnailDataUrl(dev) {
    if (thumbUrlCache.has(dev.id)) return thumbUrlCache.get(dev.id);
    const canvas = paintFrontBezelCanvas(dev);
    const url = canvas.toDataURL('image/png');
    thumbUrlCache.set(dev.id, url);
    return url;
  }

  // Build Complete 3D Hardware Mesh Group for Rack Mounting
  function buildDevice3D(dev, dims) {
    ensureSharedResources();
    const U_H = dims.U_H;
    const RACK_W = dims.RACK_INNER_W;
    const RACK_D = dims.RACK_DEPTH;

    const group = new THREE.Group();
    const h = dev.u * U_H - 0.012;
    const w = RACK_W - 0.14;
    const depth = dev.depth === 'deep' ? 2.34 : (dev.depth === 'mid' ? 1.46 : 0.075);
    const zCenter = RACK_D / 2 - depth / 2 - 0.02;

    const { sideMat, rearMat } = getChassisMaterials(dev.chassis);
    const frontMat = new THREE.MeshStandardMaterial({
      map: getFrontTexture(dev),
      metalness: 0.36,
      roughness: 0.42
    });

    // 1. Main 3D Steel Chassis (+X, -X, +Y, -Y, +Z front, -Z rear)
    const bodyGeo = new THREE.BoxGeometry(w, h, depth);
    const bodyMats = [
      sideMat, sideMat, sideMat, sideMat,
      frontMat,
      dev.depth === 'panel' ? sharedDarkTrimMat : rearMat
    ];
    const bodyMesh = new THREE.Mesh(bodyGeo, bodyMats);
    bodyMesh.position.z = zCenter;
    bodyMesh.castShadow = true;
    bodyMesh.receiveShadow = true;
    group.add(bodyMesh);

    // 2. 3D Extruded Rack Mounting Ears & Pull Handles on Front Rails
    const earGeo = new THREE.BoxGeometry(0.068, h, 0.028);
    const handleH = Math.min(h * 0.66, 0.30);
    const handleGeo = new THREE.BoxGeometry(0.024, handleH, 0.075);

    [-w / 2 - 0.026, w / 2 + 0.026].forEach(ex => {
      const ear = new THREE.Mesh(earGeo, sharedEarMat);
      ear.position.set(ex, 0, RACK_D / 2 - 0.01);
      group.add(ear);

      const handle = new THREE.Mesh(handleGeo, dev.depth === 'panel' ? sharedDarkTrimMat : sharedEarMat);
      handle.position.set(ex, 0, RACK_D / 2 + 0.036);
      group.add(handle);
    });

    // 3. 3D Sculpted Front Bezel Relief Lip for Servers/Storage
    if (dev.depth !== 'panel') {
      const lipGeo = new THREE.BoxGeometry(w - 0.04, 0.016, 0.03);
      const topLip = new THREE.Mesh(lipGeo, sharedDarkTrimMat);
      topLip.position.set(0, h / 2 - 0.008, RACK_D / 2 + 0.002);
      const botLip = new THREE.Mesh(lipGeo, sharedDarkTrimMat);
      botLip.position.set(0, -h / 2 + 0.008, RACK_D / 2 + 0.002);
      group.add(topLip, botLip);
    }

    // 4. 3D Emissive Status LED Sphere
    if (dev.led) {
      const ledGeo = new THREE.SphereGeometry(0.021, 10, 10);
      const ledMat = new THREE.MeshBasicMaterial({ color: new THREE.Color(dev.led) });
      const ledMesh = new THREE.Mesh(ledGeo, ledMat);
      ledMesh.position.set(w / 2 - 0.09, h / 2 - 0.045, RACK_D / 2 + 0.008);
      group.add(ledMesh);
      group.userData.ledMat = ledMat;
    }

    return group;
  }

  window.DCM.Device3DFactory = {
    buildDevice3D,
    getThumbnailDataUrl
  };
})();
