/* ==========================================================================
   Open Recruitment BEM Universitas Pradita 2026/2027 — Kabinet Kausa Cipta
   Three.js WebGL 3D Landscape + Hubtown-Inspired HUD & Interactive Logic
   ========================================================================== */

(() => {
  "use strict";

  /* ------------------------------------------------------------------------
     1. Stage Tips & Guidelines Data
     ------------------------------------------------------------------------ */
  const STAGE_TIPS = {
    1: {
      badge: "TIPS TAHAP 01 // PENDAFTARAN ONLINE",
      text: "Siapkan tautan folder Google Drive berisi CV kreatif & scan KTM/KRS aktif dengan hak akses publik (Anyone with the link can view) sebelum mengirimkan formulir.",
    },
    2: {
      badge: "INFO TAHAP 02 // SELEKSI ADMINISTRASI",
      text: "Tim PSDM BEM 2026 akan memverifikasi kesesuaian berkas, keaslian data, dan esai motivasi. Hasil verifikasi diumumkan pada 15–17 Desember 2026.",
    },
    3: {
      badge: "PERSIAPAN TAHAP 03 // WAWANCARA & FGD",
      text: "Pelajari visi misi BEM Kabinet Kausa Cipta serta fokus divisi pilihanmu. Siapkan gagasan solutif dan tunjukkan komitmen kolaborasi saat sesi FGD.",
    },
    4: {
      badge: "INFO TAHAP 04 // PENGUMUMAN RESMI",
      text: "Kandidat terpilih akan dihubungi melalui WhatsApp resmi panitia dan diumumkan di portal ini serta Instagram @bem.pradita sebelum agenda Welcoming & Upgrading.",
    },
  };

  const SELECTION_STAGES = [
    {
      stage: 1,
      end: new Date("2026-12-05T23:59:59+07:00").getTime(),
      countdownTag: "GELOMBANG I",
      countdownLabel: "BATAS AKHIR PENDAFTARAN",
      liveStatus: "SEDANG DIBUKA",
      doneStatus: "DITUTUP",
      upcomingStatus: "PENDAFTARAN",
      hudStatus: "OPREC BEM 2026 // TERBUKA",
    },
    {
      stage: 2,
      end: new Date("2026-12-17T23:59:59+07:00").getTime(),
      countdownTag: "TAHAP 02",
      countdownLabel: "BATAS SELEKSI ADMINISTRASI",
      liveStatus: "SEDANG BERLANGSUNG",
      doneStatus: "SELESAI",
      upcomingStatus: "VERIFIKASI",
      hudStatus: "OPREC BEM 2026 // SELEKSI ADMINISTRASI",
    },
    {
      stage: 3,
      end: new Date("2026-12-22T23:59:59+07:00").getTime(),
      countdownTag: "TAHAP 03",
      countdownLabel: "BATAS WAWANCARA & FGD",
      liveStatus: "SEDANG BERLANGSUNG",
      doneStatus: "SELESAI",
      upcomingStatus: "WAWANCARA",
      hudStatus: "OPREC BEM 2026 // WAWANCARA & FGD",
    },
    {
      stage: 4,
      end: new Date("2026-12-26T23:59:59+07:00").getTime(),
      countdownTag: "TAHAP 04",
      countdownLabel: "BATAS PENGUMUMAN RESMI",
      liveStatus: "SEDANG BERLANGSUNG",
      doneStatus: "SELESAI",
      upcomingStatus: "FINALISASI",
      hudStatus: "OPREC BEM 2026 // PENGUMUMAN RESMI",
    },
  ];

  /* ------------------------------------------------------------------------
     2. DOM Element References
     ------------------------------------------------------------------------ */
  const navToggle = document.getElementById("navToggle");
  const mobileDrawer = document.getElementById("mobileDrawer");
  const navLinks = document.querySelectorAll(".nav-link");
  const railItems = document.querySelectorAll(".hud-rail__item");
  const hudProgressFill = document.getElementById("hudProgressFill");
  const hudScrollHint = document.getElementById("hudScrollHint");
  const hudBottomStatus = document.getElementById("hudBottomStatus");
  const hudBottomDot = document.getElementById("hudBottomDot");
  const countdownTagEl = document.getElementById("countdownTag");
  const countdownLabelEl = document.getElementById("countdownLabel");
  const backToTopBtn = document.getElementById("backToTopBtn");
  const toastEl = document.getElementById("toast");

  const stageCards = document.querySelectorAll(".stage-card");
  const stageDetailBadge = document.getElementById("stageDetailBadge");
  const stageDetailText = document.getElementById("stageDetailText");

  let toastTimeout = null;

  /* ------------------------------------------------------------------------
     2B. Hubtown-Inspired Preloader Controller
     ------------------------------------------------------------------------ */
  function initPreloader() {
    const preloader = document.getElementById("preloader");
    const progressEl = document.getElementById("preloaderProgress");
    if (!preloader || !progressEl) return;

    document.body.classList.add("is-loading");

    let pageLoaded = document.readyState === "complete";
    window.addEventListener(
      "load",
      () => {
        pageLoaded = true;
      },
      { once: true }
    );

    const minDuration = 1250;
    const maxWaitDuration = 2800;
    const startTime = performance.now();
    let progress = 0;
    let finished = false;

    function completePreloader() {
      if (finished) return;
      finished = true;
      progressEl.textContent = "100%";
      preloader.classList.add("is-ready");

      setTimeout(() => {
        preloader.classList.add("is-leaving");
        document.body.classList.remove("is-loading");
        setTimeout(() => {
          preloader.remove();
        }, 700);
      }, 520);
    }

    function step(now) {
      const elapsed = now - startTime;
      const canFinish =
        (pageLoaded && elapsed >= minDuration) || elapsed >= maxWaitDuration;

      const target = canFinish
        ? 100
        : Math.min(92, (elapsed / minDuration) * 92);

      progress += (target - progress) * 0.16;
      if (canFinish && progress > 99.2) {
        progress = 100;
      }

      progressEl.textContent = `${Math.round(progress)}%`;

      if (progress >= 100 && canFinish) {
        completePreloader();
        return;
      }

      requestAnimationFrame(step);
    }

    requestAnimationFrame(step);
  }

  /* ------------------------------------------------------------------------
     3. Helper Utilities
     ------------------------------------------------------------------------ */
  function showToast(message) {
    if (!toastEl) return;
    toastEl.textContent = message;
    toastEl.hidden = false;
    clearTimeout(toastTimeout);
    toastTimeout = setTimeout(() => {
      toastEl.hidden = true;
    }, 3400);
  }

  function lerp(start, end, amt) {
    return start + (end - start) * amt;
  }

  /* ------------------------------------------------------------------------
     4. Three.js WebGL 3D Scene (Hubtown-Inspired Cube + Canyon + Grid)
     ------------------------------------------------------------------------ */
  function initWebGLScene() {
    const canvas = document.getElementById("webglCanvas");
    if (!canvas) return;

    // Fallback to Canvas 2D if Three.js didn't load or WebGL unavailable
    if (typeof window.THREE === "undefined") {
      initCanvas2DFallback(canvas);
      return;
    }

    const THREE = window.THREE;
    let renderer;
    try {
      renderer = new THREE.WebGLRenderer({
        canvas,
        antialias: true,
        alpha: false,
        powerPreference: "high-performance",
      });
    } catch {
      initCanvas2DFallback(canvas);
      return;
    }

    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.setSize(window.innerWidth, window.innerHeight);
    renderer.setClearColor(0x020a18, 1);

    const scene = new THREE.Scene();
    scene.fog = new THREE.FogExp2(0x020a18, 0.032);

    const camera = new THREE.PerspectiveCamera(
      52,
      window.innerWidth / window.innerHeight,
      0.1,
      160
    );
    camera.position.set(0, 2.2, 11.5);

    // Lighting
    const ambientLight = new THREE.AmbientLight(0x162b5c, 1.4);
    scene.add(ambientLight);

    const cyanPointLight = new THREE.PointLight(0x00d4ff, 3.2, 35);
    cyanPointLight.position.set(0, 3.5, 4);
    scene.add(cyanPointLight);

    const rimLightLeft = new THREE.DirectionalLight(0x0077ff, 1.6);
    rimLightLeft.position.set(-12, 8, -10);
    scene.add(rimLightLeft);

    const rimLightRight = new THREE.DirectionalLight(0x38e8ff, 1.2);
    rimLightRight.position.set(12, 6, -12);
    scene.add(rimLightRight);

    // 1) Hero Centerpiece: Floating Glowing Monolith Cube
    const monolithGroup = new THREE.Group();
    monolithGroup.position.set(2.4, 2.3, 0.5);
    scene.add(monolithGroup);

    const coreGeo = new THREE.BoxGeometry(2.15, 2.15, 2.15);
    const coreMat = new THREE.MeshPhysicalMaterial({
      color: 0x05285e,
      emissive: 0x0077ff,
      emissiveIntensity: 0.55,
      roughness: 0.18,
      metalness: 0.35,
      transparent: true,
      opacity: 0.72,
    });
    const coreCube = new THREE.Mesh(coreGeo, coreMat);
    monolithGroup.add(coreCube);

    // Inner bright cyan wireframe edges
    const innerEdges = new THREE.EdgesGeometry(coreGeo);
    const innerLineMat = new THREE.LineBasicMaterial({
      color: 0x00e5ff,
      transparent: true,
      opacity: 0.95,
    });
    const innerWire = new THREE.LineSegments(innerEdges, innerLineMat);
    monolithGroup.add(innerWire);

    // Outer rotating architectural frame cube
    const outerGeo = new THREE.BoxGeometry(2.95, 2.95, 2.95);
    const outerEdges = new THREE.EdgesGeometry(outerGeo);
    const outerLineMat = new THREE.LineBasicMaterial({
      color: 0x5ce8ff,
      transparent: true,
      opacity: 0.28,
    });
    const outerWire = new THREE.LineSegments(outerEdges, outerLineMat);
    monolithGroup.add(outerWire);

    // Orbiting mini architectural cubes (representing 4 divisions)
    const miniCubes = [];
    const miniGeo = new THREE.BoxGeometry(0.24, 0.24, 0.24);
    const miniColors = [0x38bdf8, 0x34d399, 0x00d4ff, 0xa78bfa];
    miniColors.forEach((hex, idx) => {
      const mMat = new THREE.MeshBasicMaterial({
        color: hex,
        wireframe: idx % 2 === 1,
      });
      const mesh = new THREE.Mesh(miniGeo, mMat);
      mesh.userData = {
        angle: (idx * Math.PI) / 2,
        radius: 2.6 + (idx % 2) * 0.45,
        speed: 0.38 + idx * 0.06,
        yOffset: (idx - 1.5) * 0.55,
      };
      monolithGroup.add(mesh);
      miniCubes.push(mesh);
    });

    // 2) Sculpted Procedural Canyon Terrain (Flanking Ridges + Valley)
    const terrainGeo = new THREE.PlaneGeometry(80, 110, 72, 84);
    terrainGeo.rotateX(-Math.PI / 2);

    const posAttr = terrainGeo.attributes.position;
    for (let i = 0; i < posAttr.count; i++) {
      const x = posAttr.getX(i);
      const z = posAttr.getZ(i);

      // Canyon profile: flat reflective valley in center, mountains rising on sides
      const distFromValley = Math.max(0, Math.abs(x - Math.sin(z * 0.08) * 2.5) - 3.2);
      const ridgeHeight =
        Math.pow(distFromValley * 0.28, 1.45) *
        (0.8 + 0.35 * Math.sin(x * 0.25 + z * 0.14) + 0.22 * Math.cos(x * 0.48 - z * 0.28));

      posAttr.setY(i, Math.min(ridgeHeight, 14) - 2.2);
    }
    terrainGeo.computeVertexNormals();

    const terrainMat = new THREE.MeshStandardMaterial({
      color: 0x04122b,
      roughness: 0.72,
      metalness: 0.35,
      flatShading: true,
    });
    const terrainMesh = new THREE.Mesh(terrainGeo, terrainMat);
    terrainMesh.position.set(0, 0, -28);
    scene.add(terrainMesh);

    // Subtle cyan wireframe contour overlay over terrain
    const terrainWireMat = new THREE.MeshBasicMaterial({
      color: 0x0099ff,
      wireframe: true,
      transparent: true,
      opacity: 0.11,
    });
    const terrainWire = new THREE.Mesh(terrainGeo, terrainWireMat);
    terrainWire.position.copy(terrainMesh.position);
    terrainWire.position.y += 0.03;
    scene.add(terrainWire);

    // 3) Glowing Electric-Blue Energy Streams Winding Through Canyon
    const streamCurves = [
      new THREE.CatmullRomCurve3([
        new THREE.Vector3(-1.2, -1.9, 10),
        new THREE.Vector3(1.1, -1.85, -4),
        new THREE.Vector3(-1.8, -1.8, -18),
        new THREE.Vector3(1.5, -1.75, -34),
        new THREE.Vector3(-0.6, -1.7, -55),
      ]),
      new THREE.CatmullRomCurve3([
        new THREE.Vector3(1.4, -1.9, 10),
        new THREE.Vector3(-0.8, -1.85, -6),
        new THREE.Vector3(2.1, -1.8, -20),
        new THREE.Vector3(-1.2, -1.75, -36),
        new THREE.Vector3(0.8, -1.7, -55),
      ]),
    ];

    streamCurves.forEach((curve, idx) => {
      const pts = curve.getPoints(140);
      const lineGeo = new THREE.BufferGeometry().setFromPoints(pts);
      const lineMat = new THREE.LineBasicMaterial({
        color: idx === 0 ? 0x00d4ff : 0x388bff,
        transparent: true,
        opacity: idx === 0 ? 0.85 : 0.55,
      });
      scene.add(new THREE.Line(lineGeo, lineMat));
    });

    // 4) Holographic City / Legacy Grid + Glowing Cube Markers (End Chapter Vista)
    const legacyGroup = new THREE.Group();
    legacyGroup.position.set(0, -1.95, -42);
    scene.add(legacyGroup);

    const holoGrid = new THREE.GridHelper(48, 36, 0x00d4ff, 0x06326e);
    holoGrid.material.transparent = true;
    holoGrid.material.opacity = 0.28;
    legacyGroup.add(holoGrid);

    const markerGeo = new THREE.BoxGeometry(0.32, 0.32, 0.32);
    const markerMat = new THREE.MeshBasicMaterial({
      color: 0x00e5ff,
      transparent: true,
      opacity: 0.85,
    });
    const cityMarkers = [];
    for (let i = 0; i < 42; i++) {
      const marker = new THREE.Mesh(markerGeo, markerMat);
      marker.position.set(
        (Math.sin(i * 17.3) * 0.5) * 34,
        0.2 + (i % 4) * 0.22,
        (Math.cos(i * 11.7) * 0.5) * 34
      );
      marker.userData.phase = i * 0.6;
      legacyGroup.add(marker);
      cityMarkers.push(marker);
    }

    // 5) Atmospheric Starfield & Drifting Cyan Dust
    const particleCount = 650;
    const pGeo = new THREE.BufferGeometry();
    const pPositions = new Float32Array(particleCount * 3);
    const pColors = new Float32Array(particleCount * 3);

    const cPrimary = new THREE.Color(0xd5e0ff);
    const cCyan = new THREE.Color(0x00d4ff);

    for (let i = 0; i < particleCount; i++) {
      pPositions[i * 3] = (Math.random() - 0.5) * 60;
      pPositions[i * 3 + 1] = Math.random() * 24 - 2;
      pPositions[i * 3 + 2] = (Math.random() - 0.5) * 85 - 20;

      const col = i % 3 === 0 ? cCyan : cPrimary;
      pColors[i * 3] = col.r;
      pColors[i * 3 + 1] = col.g;
      pColors[i * 3 + 2] = col.b;
    }

    pGeo.setAttribute("position", new THREE.BufferAttribute(pPositions, 3));
    pGeo.setAttribute("color", new THREE.BufferAttribute(pColors, 3));

    const pMat = new THREE.PointsMaterial({
      size: 0.11,
      vertexColors: true,
      transparent: true,
      opacity: 0.78,
    });
    const starPoints = new THREE.Points(pGeo, pMat);
    scene.add(starPoints);

    // Mouse & Scroll State
    let targetMouseX = 0;
    let targetMouseY = 0;
    let mouseX = 0;
    let mouseY = 0;
    let smoothScroll = 0;

    window.addEventListener(
      "mousemove",
      (e) => {
        targetMouseX = (e.clientX / window.innerWidth - 0.5) * 2;
        targetMouseY = (e.clientY / window.innerHeight - 0.5) * 2;
      },
      { passive: true }
    );

    // Resize Handler
    window.addEventListener("resize", () => {
      camera.aspect = window.innerWidth / window.innerHeight;
      camera.updateProjectionMatrix();
      renderer.setSize(window.innerWidth, window.innerHeight);
      renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    });

    // Animation Loop
    const clock = new THREE.Clock();

    function animate() {
      requestAnimationFrame(animate);
      const elapsed = clock.getElapsedTime();

      // Smooth mouse & scroll interpolation
      mouseX = lerp(mouseX, targetMouseX, 0.05);
      mouseY = lerp(mouseY, targetMouseY, 0.05);

      const maxScroll = Math.max(
        1,
        document.documentElement.scrollHeight - window.innerHeight
      );
      const rawScroll = Math.min(1, Math.max(0, window.scrollY / maxScroll));
      smoothScroll = lerp(smoothScroll, rawScroll, 0.06);

      // Animate Hero Monolith Cube
      coreCube.rotation.x = elapsed * 0.22 + mouseY * 0.25;
      coreCube.rotation.y = elapsed * 0.34 + mouseX * 0.35;
      innerWire.rotation.copy(coreCube.rotation);

      outerWire.rotation.x = -elapsed * 0.14 + mouseY * 0.15;
      outerWire.rotation.y = -elapsed * 0.21 + mouseX * 0.2;
      monolithGroup.position.y = 2.3 + Math.sin(elapsed * 1.1) * 0.22;

      // Keep monolith shifting gracefully out of center as user scrolls
      monolithGroup.position.x = lerp(
        window.innerWidth < 1024 ? 0 : 2.4,
        -3.5,
        Math.min(1, smoothScroll * 2.5)
      );
      monolithGroup.position.z = lerp(0.5, -14, Math.min(1, smoothScroll * 2));

      // Orbit mini cubes
      miniCubes.forEach((mc) => {
        const a = mc.userData.angle + elapsed * mc.userData.speed;
        mc.position.set(
          Math.cos(a) * mc.userData.radius,
          mc.userData.yOffset + Math.sin(elapsed * 1.4 + a) * 0.18,
          Math.sin(a) * mc.userData.radius
        );
        mc.rotation.x = elapsed * 0.8;
        mc.rotation.y = elapsed * 0.6;
      });

      // Animate city grid markers
      cityMarkers.forEach((marker) => {
        marker.position.y =
          0.3 + Math.sin(elapsed * 1.8 + marker.userData.phase) * 0.18;
      });

      // Drift starfield gently
      starPoints.rotation.y = elapsed * 0.015;

      // Scroll-Driven Camera Journey (5 Chapters -> Canyon -> Holographic Grid)
      const camZ = lerp(11.5, -24.5, smoothScroll);
      const camY =
        lerp(2.2, 6.4, smoothScroll) +
        Math.sin(smoothScroll * Math.PI) * 1.2 -
        mouseY * 0.45;
      const camX = mouseX * 0.85 + Math.sin(smoothScroll * Math.PI * 1.5) * 1.8;

      camera.position.set(camX, camY, camZ);
      camera.lookAt(
        mouseX * 0.4,
        lerp(1.4, -1.2, smoothScroll),
        camZ - 14
      );

      // Update Cyan Point Light along path
      cyanPointLight.position.set(camX * 0.5, camY + 1.5, camZ - 6);

      renderer.render(scene, camera);
    }

    animate();
  }

  /* Graceful 3D-Projected Canvas 2D Fallback when Three.js CDN/WebGL unavailable */
  function initCanvas2DFallback(canvas) {
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    function resize() {
      canvas.width = window.innerWidth;
      canvas.height = window.innerHeight;
    }
    resize();
    window.addEventListener("resize", resize);

    const dots = Array.from({ length: 140 }, () => ({
      x: Math.random(),
      y: Math.random(),
      r: Math.random() * 1.6 + 0.5,
      s: Math.random() * 0.0003 + 0.0001,
      cyan: Math.random() > 0.6,
    }));

    const cubeVerts = [
      [-1, -1, -1], [1, -1, -1], [1, 1, -1], [-1, 1, -1],
      [-1, -1, 1],  [1, -1, 1],  [1, 1, 1],  [-1, 1, 1],
    ];
    const cubeEdges = [
      [0, 1], [1, 2], [2, 3], [3, 0],
      [4, 5], [5, 6], [6, 7], [7, 4],
      [0, 4], [1, 5], [2, 6], [3, 7],
    ];

    let angle = 0.4;
    let mx = 0;
    let my = 0;
    window.addEventListener("mousemove", (e) => {
      mx = (e.clientX / window.innerWidth - 0.5) * 0.6;
      my = (e.clientY / window.innerHeight - 0.5) * 0.4;
    }, { passive: true });

    function project(v, cx, cy, scale, ax, ay) {
      const cosY = Math.cos(ay), sinY = Math.sin(ay);
      const cosX = Math.cos(ax), sinX = Math.sin(ax);
      let x = v[0] * cosY - v[2] * sinY;
      let z = v[0] * sinY + v[2] * cosY;
      let y = v[1] * cosX - z * sinX;
      z = v[1] * sinX + z * cosX;
      const f = 3.8 / (4.8 + z);
      return [cx + x * scale * f, cy + y * scale * f];
    }

    function draw() {
      angle += 0.006;
      const w = canvas.width;
      const h = canvas.height;
      const scrollPct = Math.min(1, window.scrollY / Math.max(1, document.documentElement.scrollHeight - h));

      ctx.fillStyle = "#020a18";
      ctx.fillRect(0, 0, w, h);

      // Atmospheric cyan horizon glow
      const horizonY = h * (0.64 - scrollPct * 0.12);
      const grad = ctx.createRadialGradient(w * 0.52, horizonY, 20, w * 0.52, horizonY, w * 0.55);
      grad.addColorStop(0, "rgba(0, 150, 255, 0.2)");
      grad.addColorStop(1, "rgba(2, 10, 24, 0)");
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, w, h);

      // Perspective cyber grid floor
      ctx.strokeStyle = "rgba(0, 212, 255, 0.14)";
      ctx.lineWidth = 1;
      ctx.beginPath();
      const vpX = w * 0.5 + mx * 40;
      for (let i = -10; i <= 10; i++) {
        ctx.moveTo(vpX + i * 24, horizonY);
        ctx.lineTo(vpX + i * 165, h);
      }
      for (let j = 1; j <= 8; j++) {
        const y = horizonY + Math.pow(j / 8, 1.8) * (h - horizonY);
        ctx.moveTo(0, y);
        ctx.lineTo(w, y);
      }
      ctx.stroke();

      // Silhouette mountain ridges
      ctx.fillStyle = "rgba(3, 14, 34, 0.88)";
      ctx.beginPath();
      ctx.moveTo(0, horizonY);
      ctx.lineTo(w * 0.18, horizonY - 58);
      ctx.lineTo(w * 0.36, horizonY - 12);
      ctx.lineTo(w * 0.52, horizonY + 8);
      ctx.lineTo(w * 0.72, horizonY - 22);
      ctx.lineTo(w * 0.88, horizonY - 68);
      ctx.lineTo(w, horizonY - 25);
      ctx.lineTo(w, h);
      ctx.lineTo(0, h);
      ctx.closePath();
      ctx.fill();

      // Glowing 3D wireframe monolith cube
      const cubeX = w > 1024 ? w * 0.52 : w * 0.5;
      const cubeY = h * 0.42 - scrollPct * 90;
      const cubeScale = Math.min(w, h) * 0.14;
      const pts = cubeVerts.map((v) => project(v, cubeX, cubeY, cubeScale, 0.38 + my, angle + mx));
      ctx.strokeStyle = "rgba(0, 229, 255, 0.55)";
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      cubeEdges.forEach(([a, b]) => {
        ctx.moveTo(pts[a][0], pts[a][1]);
        ctx.lineTo(pts[b][0], pts[b][1]);
      });
      ctx.stroke();

      // Starfield dust
      dots.forEach((d) => {
        d.y -= d.s;
        if (d.y < 0) d.y = 1;
        ctx.beginPath();
        ctx.arc(d.x * w, d.y * h, d.r, 0, Math.PI * 2);
        ctx.fillStyle = d.cyan ? "rgba(0, 212, 255, 0.65)" : "rgba(213, 224, 255, 0.45)";
        ctx.fill();
      });

      requestAnimationFrame(draw);
    }
    draw();
  }

  /* ------------------------------------------------------------------------
     5. Hubtown-Style Cipher Scramble Text Animation on CTAs
     ------------------------------------------------------------------------ */
  function initScrambleButtons() {
    const chars = "ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789/↗";
    document.querySelectorAll(".scramble-btn").forEach((btn) => {
      const label = btn.querySelector(".btn-hud__label");
      const originalText = btn.dataset.text || (label ? label.textContent : "");
      if (!label || !originalText) return;

      let interval = null;

      btn.addEventListener("mouseenter", () => {
        let iteration = 0;
        clearInterval(interval);

        interval = setInterval(() => {
          label.textContent = originalText
            .split("")
            .map((char, index) => {
              if (char === " ") return " ";
              if (index < iteration) return originalText[index];
              return chars[Math.floor(Math.random() * chars.length)];
            })
            .join("");

          if (iteration >= originalText.length) {
            clearInterval(interval);
            label.textContent = originalText;
          }
          iteration += 1.2;
        }, 24);
      });

      btn.addEventListener("mouseleave", () => {
        clearInterval(interval);
        label.textContent = originalText;
      });
    });
  }

  /* ------------------------------------------------------------------------
     6. Automatic Stage Schedule & Countdown Timer
     ------------------------------------------------------------------------ */
  function activateStageCard(stageNum) {
    stageCards.forEach((c) => {
      const isTarget = Number(c.dataset.stage) === stageNum;
      c.classList.toggle("stage-card--active", isTarget);
      c.setAttribute("aria-pressed", String(isTarget));
    });

    const info = STAGE_TIPS[stageNum];
    if (info && stageDetailBadge && stageDetailText) {
      stageDetailBadge.textContent = info.badge;
      stageDetailText.innerHTML = info.text;
    }
  }

  function getActiveStageIndex(now) {
    return SELECTION_STAGES.findIndex((item) => now <= item.end);
  }

  function renderStageSchedule(activeIdx) {
    const isFinished = activeIdx === -1;
    const currentStage = isFinished ? null : SELECTION_STAGES[activeIdx];

    if (countdownTagEl) {
      countdownTagEl.textContent = isFinished
        ? "OPREC 2026"
        : currentStage.countdownTag;
    }
    if (countdownLabelEl) {
      countdownLabelEl.textContent = isFinished
        ? "SELURUH TAHAPAN SELESAI"
        : currentStage.countdownLabel;
    }
    if (hudBottomStatus) {
      hudBottomStatus.textContent = isFinished
        ? "OPREC BEM 2026 // SELESAI"
        : currentStage.hudStatus;
    }
    if (hudBottomDot) {
      hudBottomDot.hidden = isFinished;
    }

    stageCards.forEach((card) => {
      const stageNum = Number(card.dataset.stage);
      const stageIdx = stageNum - 1;
      const cfg = SELECTION_STAGES[stageIdx];
      if (!cfg) return;

      const tagEl = card.querySelector(".stage-tag");
      const statusEl = card.querySelector(".stage-status");
      const isLive = !isFinished && stageIdx === activeIdx;
      const isDone = isFinished || stageIdx < activeIdx;

      if (tagEl) {
        tagEl.classList.toggle("stage-tag--active", isLive);
      }

      if (statusEl) {
        statusEl.classList.remove("stage-status--live", "stage-status--done");
        if (isLive) {
          statusEl.classList.add("stage-status--live");
          statusEl.innerHTML = `<span class="hud-live-dot" aria-hidden="true"></span>${cfg.liveStatus}`;
        } else if (isDone) {
          statusEl.classList.add("stage-status--done");
          statusEl.textContent = cfg.doneStatus;
        } else {
          statusEl.textContent = cfg.upcomingStatus;
        }
      }
    });

    const stageToSelect = isFinished
      ? SELECTION_STAGES[SELECTION_STAGES.length - 1].stage
      : currentStage.stage;
    activateStageCard(stageToSelect);
  }

  function initCountdown() {
    const daysEl = document.getElementById("cdDays");
    const hoursEl = document.getElementById("cdHours");
    const minutesEl = document.getElementById("cdMinutes");
    const secondsEl = document.getElementById("cdSeconds");
    if (!daysEl || !hoursEl || !minutesEl || !secondsEl) return;

    let lastStageIdx = null;

    function tick() {
      const now = Date.now();
      const activeIdx = getActiveStageIndex(now);
      if (activeIdx !== lastStageIdx) {
        lastStageIdx = activeIdx;
        renderStageSchedule(activeIdx);
      }

      const targetDate =
        activeIdx === -1
          ? SELECTION_STAGES[SELECTION_STAGES.length - 1].end
          : SELECTION_STAGES[activeIdx].end;

      const diff = Math.max(0, targetDate - now);
      const days = Math.floor(diff / (1000 * 60 * 60 * 24));
      const hours = Math.floor((diff / (1000 * 60 * 60)) % 24);
      const minutes = Math.floor((diff / (1000 * 60)) % 60);
      const seconds = Math.floor((diff / 1000) % 60);

      daysEl.textContent = String(days).padStart(2, "0");
      hoursEl.textContent = String(hours).padStart(2, "0");
      minutesEl.textContent = String(minutes).padStart(2, "0");
      secondsEl.textContent = String(seconds).padStart(2, "0");
    }

    tick();
    setInterval(tick, 1000);
  }

  /* ------------------------------------------------------------------------
     7. Navigation, Mobile Drawer, Scrollspy, HUD Rail & Progress Bar
     ------------------------------------------------------------------------ */
  function initNavigation() {
    if (navToggle && mobileDrawer) {
      navToggle.addEventListener("click", () => {
        const isOpen = !mobileDrawer.hidden;
        mobileDrawer.hidden = isOpen;
        navToggle.setAttribute("aria-expanded", String(!isOpen));
        navToggle.classList.toggle("is-active", !isOpen);
      });

      mobileDrawer.querySelectorAll("a").forEach((el) => {
        el.addEventListener("click", () => {
          mobileDrawer.hidden = true;
          navToggle.setAttribute("aria-expanded", "false");
          navToggle.classList.remove("is-active");
        });
      });

      window.addEventListener("resize", () => {
        if (window.innerWidth > 860 && !mobileDrawer.hidden) {
          mobileDrawer.hidden = true;
          navToggle.setAttribute("aria-expanded", "false");
          navToggle.classList.remove("is-active");
        }
      });
    }

    // Division Quick Jump Pills -> Smooth scroll to respective card
    document.querySelectorAll(".simfoni-pill").forEach((pill) => {
      pill.addEventListener("click", () => {
        const divisi = pill.dataset.divisi;
        const targetCard = document.getElementById(`card-${divisi}`);
        if (targetCard) {
          targetCard.scrollIntoView({ behavior: "smooth", block: "center" });
          targetCard.classList.add("is-highlighted");
          setTimeout(() => targetCard.classList.remove("is-highlighted"), 1600);
        }
        showToast(`MENINJAU DIVISI ${pill.textContent.trim()}`);
      });
    });

    // Scrollspy, HUD Progress Bar & Left Chapter Rail
    const sectionIds = ["beranda", "alur-seleksi", "departemen", "faq", "formulir"];
    const sections = sectionIds
      .map((id) => document.getElementById(id))
      .filter(Boolean);

    function onScroll() {
      const scrollY = window.scrollY;
      const maxScroll = Math.max(
        1,
        document.documentElement.scrollHeight - window.innerHeight
      );
      const pct = Math.min(100, Math.max(0, (scrollY / maxScroll) * 100));

      if (hudProgressFill) {
        hudProgressFill.style.width = `${pct.toFixed(1)}%`;
      }

      if (hudScrollHint) {
        hudScrollHint.textContent =
          pct > 92 ? "END OF BRIEFING // DAFTAR SEKARANG" : `PROGRESS ${Math.round(pct)}%`;
      }

      if (backToTopBtn) {
        backToTopBtn.hidden = scrollY < 450;
      }

      let currentId = "beranda";
      for (const sec of sections) {
        if (scrollY >= sec.offsetTop - 180) {
          currentId = sec.id;
        }
      }

      navLinks.forEach((link) => {
        link.classList.toggle("active", link.getAttribute("href") === `#${currentId}`);
      });

      railItems.forEach((item) => {
        item.classList.toggle("active", item.dataset.chapter === currentId);
      });
    }

    window.addEventListener("scroll", onScroll, { passive: true });
    onScroll();

    if (backToTopBtn) {
      backToTopBtn.addEventListener("click", () => {
        window.scrollTo({ top: 0, behavior: "smooth" });
      });
    }
  }

  /* ------------------------------------------------------------------------
     8. Timeline Interactive Stages
     ------------------------------------------------------------------------ */
  function initTimeline() {
    stageCards.forEach((card) => {
      const activate = () => activateStageCard(Number(card.dataset.stage));

      card.addEventListener("click", activate);
      card.addEventListener("keydown", (e) => {
        if (e.key === "Enter" || e.key === " ") {
          e.preventDefault();
          activate();
        }
      });
    });
  }

  /* ------------------------------------------------------------------------
     9. Department Cards Action
     ------------------------------------------------------------------------ */
  function initDepartmentActions() {
    document.querySelectorAll(".btn-pick-divisi").forEach((btn) => {
      btn.addEventListener("click", () => {
        const dept = btn.dataset.deptName || "Divisi";
        showToast(`MEMBUKA GOOGLE FORM (${dept.toUpperCase()})...`);
      });
    });
  }

  /* ------------------------------------------------------------------------
     10. FAQ Accordion
     ------------------------------------------------------------------------ */
  function initAccordion() {
    const items = document.querySelectorAll(".accordion-item");
    items.forEach((item) => {
      const trigger = item.querySelector(".accordion-trigger");
      if (!trigger) return;

      trigger.addEventListener("click", () => {
        const isOpen = item.classList.contains("is-open");
        items.forEach((other) => {
          if (other !== item) {
            other.classList.remove("is-open");
            const otherBtn = other.querySelector(".accordion-trigger");
            if (otherBtn) otherBtn.setAttribute("aria-expanded", "false");
          }
        });

        item.classList.toggle("is-open", !isOpen);
        trigger.setAttribute("aria-expanded", String(!isOpen));
      });
    });
  }

  /* ------------------------------------------------------------------------
     11. Google Form Iframe Loader
     ------------------------------------------------------------------------ */
  function initGoogleFormIframe() {
    const iframe = document.getElementById("gformIframe");
    const skeleton = document.getElementById("gformSkeleton");
    if (!iframe || !skeleton) return;

    const hideSkeleton = () => {
      skeleton.classList.add("is-loaded");
      setTimeout(() => {
        skeleton.style.display = "none";
      }, 350);
    };

    iframe.addEventListener("load", hideSkeleton);
    // Safety fallback if load fires silently or takes long
    setTimeout(hideSkeleton, 4500);
  }

  /* ------------------------------------------------------------------------
     Initialization
     ------------------------------------------------------------------------ */
  document.addEventListener("DOMContentLoaded", () => {
    initPreloader();
    initWebGLScene();
    initScrambleButtons();
    initCountdown();
    initNavigation();
    initTimeline();
    initDepartmentActions();
    initAccordion();
    initGoogleFormIframe();
  });
})();
