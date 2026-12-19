(function (global) {
  "use strict";

  const PALETTES = {
    meadow_turquoise: {
      id: "meadow_turquoise",
      name: "春日青柠河谷",
      skyTop: "#FAF5E8",
      skyMid: "#E5F2EE",
      skyBot: "#C6E3E6",
      meadowHi: [0.62, 0.81, 0.43],
      meadowLo: [0.39, 0.63, 0.36],
      hillPeak: [0.85, 0.78, 0.62],
      bankSand: [0.93, 0.85, 0.71],
      riverBed: [0.14, 0.48, 0.56],
      cliffHex: 0xedd7b3,
      soilHex: 0xb96441,
      grassLipHex: 0x76b157,
      riverHex: 0x2698ab,
      riverDeepHex: 0x196e82,
      terracotta: 0xe26745,
      terracottaAlt: 0xf19c53,
      brass: 0xdfb15a,
      stucco: 0xfff6e5,
      wood: 0x996540,
      woodLight: 0xd6a874,
      trees: [0x4c916b, 0x71b366, 0x9ed068, 0xe8a848, 0xde6d50, 0x578991],
      rockBlue: 0x9db7c4,
      pebble: 0xe6dbc9,
      plum: 0x625a8c,
      roofBlue: 0x3f6e7c,
      snow: 0xf9fcff
    },
    terracotta_sea: {
      id: "terracotta_sea",
      name: "夏日暖陶碧海",
      skyTop: "#FDF4E6",
      skyMid: "#FAE2C8",
      skyBot: "#C2E3EA",
      meadowHi: [0.84, 0.77, 0.52],
      meadowLo: [0.56, 0.68, 0.42],
      hillPeak: [0.95, 0.88, 0.76],
      bankSand: [0.97, 0.90, 0.78],
      riverBed: [0.10, 0.49, 0.60],
      cliffHex: 0xf4e4c7,
      soilHex: 0xbd6543,
      grassLipHex: 0xaab460,
      riverHex: 0x2396ab,
      riverDeepHex: 0x166b7f,
      terracotta: 0xe2583a,
      terracottaAlt: 0xf2a549,
      brass: 0xe4ab4e,
      stucco: 0xfff8ed,
      wood: 0x8f5b3c,
      woodLight: 0xdca96e,
      trees: [0x44856c, 0x78aa65, 0xbbc464, 0xeba544, 0xe05d42, 0x4b7b85],
      rockBlue: 0xb7c6cd,
      pebble: 0xefe3d0,
      plum: 0x5c6d99,
      roofBlue: 0x2e7588,
      snow: 0xfcfdff
    },
    amber_ginkgo: {
      id: "amber_ginkgo",
      name: "秋日银杏鎏金",
      skyTop: "#FEF7E1",
      skyMid: "#FCE8C7",
      skyBot: "#EAD6B8",
      meadowHi: [0.83, 0.75, 0.37],
      meadowLo: [0.53, 0.61, 0.35],
      hillPeak: [0.88, 0.77, 0.58],
      bankSand: [0.94, 0.86, 0.71],
      riverBed: [0.22, 0.51, 0.54],
      cliffHex: 0xf0e0bf,
      soilHex: 0xa4563b,
      grassLipHex: 0xb8a84f,
      riverHex: 0x3e939a,
      riverDeepHex: 0x2c6b74,
      terracotta: 0xcc5138,
      terracottaAlt: 0xed9639,
      brass: 0xdca03c,
      stucco: 0xfcf5e6,
      wood: 0x825034,
      woodLight: 0xd09a63,
      trees: [0x587645, 0x8ca14e, 0xdca83d, 0xeb843c, 0xc74d3b, 0x627c7a],
      rockBlue: 0xaab4b8,
      pebble: 0xe8d9bf,
      plum: 0x775468,
      roofBlue: 0x456870,
      snow: 0xfdfaf3
    },
    pine_aurora: {
      id: "pine_aurora",
      name: "冬夜松林星火",
      skyTop: "#EDF3F7",
      skyMid: "#D4E3ED",
      skyBot: "#B4CEE0",
      meadowHi: [0.56, 0.73, 0.60],
      meadowLo: [0.33, 0.51, 0.42],
      hillPeak: [0.93, 0.96, 0.98],
      bankSand: [0.87, 0.90, 0.92],
      riverBed: [0.16, 0.42, 0.56],
      cliffHex: 0xdce5ec,
      soilHex: 0x7a5c4d,
      grassLipHex: 0x5c8b6d,
      riverHex: 0x367fa3,
      riverDeepHex: 0x245978,
      terracotta: 0xd25c48,
      terracottaAlt: 0xebb157,
      brass: 0xe8bc62,
      stucco: 0xf7f4ec,
      wood: 0x754e38,
      woodLight: 0xc29368,
      trees: [0x2f6452, 0x4e866f, 0x75a68c, 0xe2a856, 0xc95f4a, 0x4e7994],
      rockBlue: 0x99b3c4,
      pebble: 0xdde5ea,
      plum: 0x6a669a,
      roofBlue: 0x385e78,
      snow: 0xffffff
    }
  };

  function getPalette(id) {
    return PALETTES[id] || PALETTES.meadow_turquoise;
  }

  function clamp(v, lo, hi) {
    return v < lo ? lo : v > hi ? hi : v;
  }

  function smoothstep(e0, e1, x) {
    const t = clamp((x - e0) / (e1 - e0), 0, 1);
    return t * t * (3 - 2 * t);
  }

  function mix3(a, b, t) {
    return [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t];
  }

  function hashTextSeed(str = "") {
    let h = 2166136261 >>> 0;
    const s = String(str || "");
    for (let i = 0; i < s.length; i++) {
      h ^= s.charCodeAt(i);
      h = Math.imul(h, 16777619) >>> 0;
    }
    return h >>> 0;
  }

  function makeSkyTexture(THREE, skyTop, skyMid, skyBot) {
    const c = document.createElement("canvas");
    c.width = 16;
    c.height = 256;
    const ctx = c.getContext("2d");
    const g = ctx.createLinearGradient(0, 0, 0, 256);
    g.addColorStop(0, skyTop);
    g.addColorStop(0.55, skyMid);
    g.addColorStop(1, skyBot);
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, 16, 256);
    const tex = new THREE.CanvasTexture(c);
    if (THREE.SRGBColorSpace) tex.colorSpace = THREE.SRGBColorSpace;
    return tex;
  }

  function makeShadowFloorTexture(THREE) {
    const c = document.createElement("canvas");
    c.width = 256;
    c.height = 256;
    const ctx = c.getContext("2d");
    const g = ctx.createRadialGradient(128, 128, 16, 128, 128, 124);
    g.addColorStop(0, "rgba(46, 36, 26, 0.30)");
    g.addColorStop(0.65, "rgba(46, 36, 26, 0.14)");
    g.addColorStop(1, "rgba(46, 36, 26, 0.0)");
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, 256, 256);
    const tex = new THREE.CanvasTexture(c);
    if (THREE.SRGBColorSpace) tex.colorSpace = THREE.SRGBColorSpace;
    return tex;
  }

  /* ====================================================================== */
  /* PROCEDURAL CRAFT TEXTURES & DYNAMIC DAY/SUNSET/NIGHT + WEATHER SYSTEM  */
  /* ====================================================================== */
  const TEXTURE_CACHE = new Map();

  function cachedCanvasTex(THREE, key, w, h, drawFn, { repeat = [1, 1], srgb = true } = {}) {
    if (TEXTURE_CACHE.has(key)) return TEXTURE_CACHE.get(key);
    const c = document.createElement("canvas");
    c.width = w;
    c.height = h;
    drawFn(c.getContext("2d"), w, h);
    const tex = new THREE.CanvasTexture(c);
    if (THREE.RepeatWrapping) {
      tex.wrapS = THREE.RepeatWrapping;
      tex.wrapT = THREE.RepeatWrapping;
    }
    tex.repeat.set(repeat[0], repeat[1]);
    if (srgb && THREE.SRGBColorSpace) tex.colorSpace = THREE.SRGBColorSpace;
    TEXTURE_CACHE.set(key, tex);
    return tex;
  }

  function hexToRgbCss(hexNum, alpha = 1) {
    const n = Number(hexNum) || 0;
    const r = (n >> 16) & 255;
    const g = (n >> 8) & 255;
    const b = n & 255;
    return alpha < 1 ? `rgba(${r},${g},${b},${alpha})` : `rgb(${r},${g},${b})`;
  }

  function makeShingleRoofTexture(THREE, hexNum) {
    const key = `shingle:${hexNum}`;
    return cachedCanvasTex(THREE, key, 128, 128, (ctx, W, H) => {
      ctx.fillStyle = hexToRgbCss(hexNum);
      ctx.fillRect(0, 0, W, H);
      const rows = 8;
      const cols = 6;
      const rh = H / rows;
      const cw = W / cols;
      for (let r = 0; r < rows; r++) {
        const xOff = (r % 2) * (cw * 0.5);
        for (let col = -1; col <= cols; col++) {
          const x = col * cw + xOff;
          const y = r * rh;
          ctx.fillStyle = ((r + col) % 3 === 0) ? "rgba(255,255,255,0.12)" : ((r + col) % 2 === 0 ? "rgba(0,0,0,0.08)" : "rgba(255,255,255,0.04)");
          ctx.beginPath();
          ctx.roundRect(x + 1, y + 1, cw - 2, rh - 1.5, [2, 2, 7, 7]);
          ctx.fill();
          ctx.strokeStyle = "rgba(32,20,14,0.22)";
          ctx.lineWidth = 1.2;
          ctx.stroke();
        }
      }
    }, { repeat: [2, 2] });
  }

  function makeMasonryTexture(THREE, hexNum) {
    const key = `masonry:${hexNum}`;
    return cachedCanvasTex(THREE, key, 128, 128, (ctx, W, H) => {
      ctx.fillStyle = hexToRgbCss(hexNum);
      ctx.fillRect(0, 0, W, H);
      const rows = 6;
      const rh = H / rows;
      for (let r = 0; r < rows; r++) {
        const shift = (r % 2) * 16;
        for (let c = -1; c < 5; c++) {
          const bw = 32;
          const x = c * bw + shift;
          const y = r * rh;
          ctx.fillStyle = ((r * 3 + c) % 2 === 0) ? "rgba(255,252,244,0.14)" : "rgba(48,36,24,0.09)";
          ctx.fillRect(x + 1.5, y + 1.5, bw - 3, rh - 3);
          ctx.strokeStyle = "rgba(56,42,28,0.18)";
          ctx.lineWidth = 1.1;
          ctx.strokeRect(x + 1.5, y + 1.5, bw - 3, rh - 3);
        }
      }
    }, { repeat: [2, 1.5] });
  }

  function makePlankTexture(THREE, hexNum) {
    const key = `plank:${hexNum}`;
    return cachedCanvasTex(THREE, key, 128, 128, (ctx, W, H) => {
      ctx.fillStyle = hexToRgbCss(hexNum);
      ctx.fillRect(0, 0, W, H);
      for (let i = 0; i < 6; i++) {
        const y = (i / 6) * H;
        ctx.fillStyle = i % 2 === 0 ? "rgba(255,248,236,0.08)" : "rgba(42,24,10,0.10)";
        ctx.fillRect(0, y, W, H / 6);
        ctx.strokeStyle = "rgba(52,32,16,0.28)";
        ctx.lineWidth = 1.5;
        ctx.beginPath();
        ctx.moveTo(0, y);
        ctx.lineTo(W, y);
        ctx.stroke();
      }
    });
  }

  function makeAwningTexture(THREE, stripeHexA = 0xd9563b, stripeHexB = 0xfff6e6) {
    const key = `awning:${stripeHexA}:${stripeHexB}`;
    return cachedCanvasTex(THREE, key, 128, 64, (ctx, W, H) => {
      const stripes = 8;
      const sw = W / stripes;
      for (let i = 0; i < stripes; i++) {
        ctx.fillStyle = i % 2 === 0 ? hexToRgbCss(stripeHexA) : hexToRgbCss(stripeHexB);
        ctx.fillRect(i * sw, 0, sw + 0.5, H);
      }
      ctx.fillStyle = "rgba(0,0,0,0.09)";
      ctx.fillRect(0, H - 8, W, 8);
    });
  }

  function makeShojiGlowTexture(THREE) {
    return cachedCanvasTex(THREE, "shoji:glow", 128, 128, (ctx, W, H) => {
      const g = ctx.createRadialGradient(W * 0.5, H * 0.55, 8, W * 0.5, H * 0.5, W * 0.72);
      g.addColorStop(0, "#FFF3C4");
      g.addColorStop(0.65, "#FFD078");
      g.addColorStop(1, "#E5A048");
      ctx.fillStyle = g;
      ctx.fillRect(0, 0, W, H);
      ctx.strokeStyle = "#5B3B24";
      ctx.lineWidth = 7;
      ctx.strokeRect(3.5, 3.5, W - 7, H - 7);
      ctx.lineWidth = 4;
      for (const p of [0.33, 0.67]) {
        ctx.beginPath();
        ctx.moveTo(W * p, 0); ctx.lineTo(W * p, H);
        ctx.moveTo(0, H * p); ctx.lineTo(W, H * p);
        ctx.stroke();
      }
    });
  }

  function makeSnowSpriteTexture(THREE) {
    return cachedCanvasTex(THREE, "fx:snow-sprite", 64, 64, (ctx, W, H) => {
      const g = ctx.createRadialGradient(W / 2, H / 2, 2, W / 2, H / 2, W / 2 - 2);
      g.addColorStop(0, "rgba(255,255,255,0.98)");
      g.addColorStop(0.55, "rgba(240,248,255,0.75)");
      g.addColorStop(1, "rgba(240,248,255,0)");
      ctx.fillStyle = g;
      ctx.fillRect(0, 0, W, H);
    });
  }

  function computeEnvSkyStops(pal, timeOfDay, weather) {
    if (timeOfDay === "night") {
      if (weather === "snow") return ["#121D34", "#243554", "#3C506E"];
      if (weather === "rain") return ["#0B1424", "#18273D", "#2A3E58"];
      return ["#0C1326", "#182544", "#2A3F63"];
    }
    if (timeOfDay === "sunset") {
      if (weather === "rain") return ["#4D4B63", "#8E6E74", "#7C93A0"];
      if (weather === "snow") return ["#7C7D9C", "#D49B8E", "#E6D2C6"];
      return ["#4E4878", "#E37F5B", "#F9CD8B"];
    }
    if (weather === "rain") return ["#7B94A6", "#A9BDC8", "#96B3BD"];
    if (weather === "snow") return ["#DCE7EE", "#EBF2F6", "#F7FAFC"];
    return [pal.skyTop, pal.skyMid, pal.skyBot];
  }

  function createEnvironmentController(THREE, { scene, renderer, hemi, sun, rim, bounds = { x: 10.5, z: 7.2 }, splashCoords = [] } = {}) {
    const fxGroup = new THREE.Group();
    fxGroup.name = "EnvFX";
    scene.add(fxGroup);

    let currentPal = getPalette("meadow_turquoise");
    let currentTime = "day";
    let currentWeather = "clear";
    let glowMats = [];
    let snowCaps = [];
    let wetMats = [];
    let nightLights = [];
    let nightBeams = [];
    let rainProps = [];

    // Night starfield dome
    const starCount = 220;
    const starPos = new Float32Array(starCount * 3);
    for (let i = 0; i < starCount; i++) {
      const th = (i * 2.39996) % (Math.PI * 2);
      const r = 13 + (i % 7) * 2.2;
      starPos[i * 3] = Math.cos(th) * r;
      starPos[i * 3 + 1] = 6.2 + (i % 11) * 0.85;
      starPos[i * 3 + 2] = Math.sin(th) * (r * 0.78);
    }
    const starGeo = new THREE.BufferGeometry();
    starGeo.setAttribute("position", new THREE.BufferAttribute(starPos, 3));
    const starMat = new THREE.PointsMaterial({ color: 0xfff5d4, size: 0.19, transparent: true, opacity: 0.9, depthWrite: false });
    const stars = new THREE.Points(starGeo, starMat);
    stars.visible = false;
    fxGroup.add(stars);

    // Rain streaks (LineSegments) + animated water splash rings
    const rainCount = 240;
    const rainPos = new Float32Array(rainCount * 6);
    const rainVel = [];
    for (let i = 0; i < rainCount; i++) {
      const x = (((i * 73) % 210) / 210 - 0.5) * (bounds.x * 2);
      const y = ((i * 37) % 100) / 100 * 8.4 + 0.3;
      const z = (((i * 59) % 170) / 170 - 0.5) * (bounds.z * 2);
      rainVel.push({ x, y, z, spd: 9.5 + (i % 5) * 1.4 });
      rainPos[i * 6] = x; rainPos[i * 6 + 1] = y; rainPos[i * 6 + 2] = z;
      rainPos[i * 6 + 3] = x - 0.08; rainPos[i * 6 + 4] = y - 0.36; rainPos[i * 6 + 5] = z + 0.03;
    }
    const rainGeo = new THREE.BufferGeometry();
    rainGeo.setAttribute("position", new THREE.BufferAttribute(rainPos, 3));
    const rainMat = new THREE.LineBasicMaterial({ color: 0xd4eefc, transparent: true, opacity: 0.62 });
    const rainMesh = new THREE.LineSegments(rainGeo, rainMat);
    rainMesh.visible = false;
    fxGroup.add(rainMesh);

    const splashRings = [];
    const splashGeo = new THREE.RingGeometry(0.06, 0.1, 16);
    const splashSeeds = splashCoords.length ? splashCoords : [
      [-5.2, -0.02, -0.6], [-2.1, -0.02, 0.9], [0.4, -0.02, 0.1], [3.2, -0.02, -1.2],
      [5.5, -0.02, 0.5], [-4.1, -0.02, 1.3], [1.9, -0.02, 1.2], [-0.8, -0.02, -1.4]
    ];
    splashSeeds.forEach((pt, idx) => {
      const rm = new THREE.MeshBasicMaterial({ color: 0xe6f8ff, transparent: true, opacity: 0.55, side: THREE.DoubleSide, depthWrite: false });
      const m = new THREE.Mesh(splashGeo, rm);
      m.position.set(pt[0], pt[1], pt[2]);
      m.rotation.x = -Math.PI / 2;
      m.visible = false;
      fxGroup.add(m);
      splashRings.push({ mesh: m, mat: rm, offset: (idx * 0.17) % 1 });
    });

    // Snowflakes (soft circular Points)
    const snowCount = 260;
    const snowPos = new Float32Array(snowCount * 3);
    const snowSeeds = [];
    for (let i = 0; i < snowCount; i++) {
      const x = (((i * 89) % 210) / 210 - 0.5) * (bounds.x * 2);
      const y = ((i * 53) % 100) / 100 * 8.6 + 0.2;
      const z = (((i * 43) % 170) / 170 - 0.5) * (bounds.z * 2);
      snowSeeds.push({ baseX: x, y, baseZ: z, spd: 1.05 + (i % 5) * 0.24, phase: i * 0.61 });
      snowPos[i * 3] = x; snowPos[i * 3 + 1] = y; snowPos[i * 3 + 2] = z;
    }
    const snowGeo = new THREE.BufferGeometry();
    snowGeo.setAttribute("position", new THREE.BufferAttribute(snowPos, 3));
    const snowMat = new THREE.PointsMaterial({
      map: makeSnowSpriteTexture(THREE),
      size: 0.24,
      transparent: true,
      opacity: 0.92,
      depthWrite: false
    });
    const snowMesh = new THREE.Points(snowGeo, snowMat);
    snowMesh.visible = false;
    fxGroup.add(snowMesh);

    const fog = new THREE.FogExp2(0xefe6d6, 0.004);
    scene.fog = fog;

    function apply(timeOfDay = currentTime, weather = currentWeather, pal = currentPal) {
      currentTime = timeOfDay || "day";
      currentWeather = weather || "clear";
      currentPal = pal || currentPal;

      const [top, mid, bot] = computeEnvSkyStops(currentPal, currentTime, currentWeather);
      scene.background = cachedCanvasTex(
        THREE,
        `sky:${top}:${mid}:${bot}`,
        16,
        256,
        (ctx, W, H) => {
          const g = ctx.createLinearGradient(0, 0, 0, H);
          g.addColorStop(0, top);
          g.addColorStop(0.56, mid);
          g.addColorStop(1, bot);
          ctx.fillStyle = g;
          ctx.fillRect(0, 0, W, H);
        },
        { srgb: true }
      );

      let glowMult = 0.26;
      let pointMult = 0;
      let sunCol = 0xffe6bc;
      let sunInt = 2.12;
      let sunPos = [12, 16, 11];
      let hemiSky = 0xfff7e2;
      let hemiGround = 0x5ca496;
      let hemiInt = 1.08;
      let rimCol = 0xffa484;
      let rimInt = 0.45;
      let exp = 1.08;
      let fogCol = 0xeee5d5;
      let fogDens = 0.004;

      if (currentTime === "sunset") {
        sunCol = 0xff9256;
        sunInt = 1.88;
        sunPos = [-13, 6.4, 9.5];
        hemiSky = 0xffd2b8;
        hemiGround = 0x59456b;
        hemiInt = 0.86;
        rimCol = 0xe06d92;
        rimInt = 0.72;
        glowMult = 1.25;
        pointMult = 0.58;
        exp = 1.04;
        fogCol = 0xd99e8a;
        fogDens = 0.011;
      } else if (currentTime === "night") {
        sunCol = 0x8bb2ff;
        sunInt = 0.62;
        sunPos = [9, 14, -10];
        hemiSky = 0x2c3c68;
        hemiGround = 0x101826;
        hemiInt = 0.52;
        rimCol = 0x567ac8;
        rimInt = 0.46;
        glowMult = 2.25;
        pointMult = 1.2;
        exp = 1.15;
        fogCol = 0x142038;
        fogDens = 0.015;
      }

      if (currentWeather === "rain") {
        sunInt *= 0.66;
        hemiInt *= 0.88;
        fogCol = currentTime === "night" ? 0x182538 : 0x99aeb8;
        fogDens = currentTime === "night" ? 0.022 : 0.019;
      } else if (currentWeather === "snow") {
        sunInt *= 0.9;
        hemiInt *= 1.15;
        fogCol = currentTime === "night" ? 0x263552 : 0xe4eef4;
        fogDens = currentTime === "night" ? 0.018 : 0.014;
      }

      sun.color.setHex(sunCol);
      sun.intensity = sunInt;
      sun.position.set(sunPos[0], sunPos[1], sunPos[2]);
      hemi.color.setHex(hemiSky);
      hemi.groundColor.setHex(hemiGround);
      hemi.intensity = hemiInt;
      rim.color.setHex(rimCol);
      rim.intensity = rimInt;
      renderer.toneMappingExposure = exp;
      fog.color.setHex(fogCol);
      fog.density = fogDens;

      glowMats.forEach((gEntry) => {
        if (!gEntry?.mat) return;
        gEntry.mat.emissiveIntensity = gEntry.baseEmissive * glowMult;
      });
      nightLights.forEach((lEntry) => {
        if (!lEntry?.light) return;
        lEntry.light.intensity = lEntry.baseIntensity * pointMult;
      });
      nightBeams.forEach((bm) => {
        bm.visible = currentTime !== "day";
        if (bm.material) bm.material.opacity = currentTime === "night" ? 0.34 : 0.16;
      });
      snowCaps.forEach((sc) => { sc.visible = currentWeather === "snow"; });
      rainProps.forEach((rp) => { if (rp) rp.visible = currentWeather === "rain"; });
      wetMats.forEach((wEntry) => {
        if (!wEntry?.mat) return;
        wEntry.mat.roughness = currentWeather === "rain" ? Math.max(0.05, wEntry.baseRoughness * 0.38) : wEntry.baseRoughness;
      });

      stars.visible = currentTime === "night";
      starMat.opacity = currentWeather === "clear" ? 0.92 : 0.36;
      rainMesh.visible = currentWeather === "rain";
      splashRings.forEach((sr) => { sr.mesh.visible = currentWeather === "rain"; });
      snowMesh.visible = currentWeather === "snow";
    }

    function setWorldRefs(refs = {}) {
      glowMats = refs.glowMats || [];
      snowCaps = refs.snowCaps || [];
      wetMats = refs.wetMats || [];
      nightLights = refs.nightLights || [];
      nightBeams = refs.nightBeams || [];
      rainProps = refs.rainProps || [];
      apply(currentTime, currentWeather, currentPal);
    }

    let prevT = 0;
    function sync(t) {
      const dt = clamp(t - prevT, 0.005, 0.05);
      prevT = t;
      if (stars.visible) {
        stars.rotation.y = t * 0.012;
      }
      if (rainMesh.visible) {
        const arr = rainGeo.attributes.position.array;
        for (let i = 0; i < rainCount; i++) {
          const v = rainVel[i];
          v.y -= v.spd * dt;
          v.x -= 1.3 * dt;
          if (v.y < 0.05) {
            v.y = 8.4;
            v.x = (((i * 73) % 210) / 210 - 0.5) * (bounds.x * 2);
          }
          arr[i * 6] = v.x; arr[i * 6 + 1] = v.y; arr[i * 6 + 2] = v.z;
          arr[i * 6 + 3] = v.x - 0.08; arr[i * 6 + 4] = v.y - 0.36; arr[i * 6 + 5] = v.z + 0.03;
        }
        rainGeo.attributes.position.needsUpdate = true;
        splashRings.forEach((sr) => {
          const ph = (t * 1.45 + sr.offset) % 1;
          sr.mesh.scale.setScalar(0.6 + ph * 2.2);
          sr.mat.opacity = (1 - ph) * 0.52;
        });
      }
      if (snowMesh.visible) {
        const arr = snowGeo.attributes.position.array;
        for (let i = 0; i < snowCount; i++) {
          const fl = snowSeeds[i];
          fl.y -= fl.spd * dt;
          if (fl.y < -0.15) fl.y = 8.6;
          arr[i * 3] = fl.baseX + Math.sin(t * 1.15 + fl.phase) * 0.28;
          arr[i * 3 + 1] = fl.y;
          arr[i * 3 + 2] = fl.baseZ + Math.cos(t * 0.9 + fl.phase) * 0.22;
        }
        snowGeo.attributes.position.needsUpdate = true;
      }
    }

    function dispose() {
      starGeo.dispose(); starMat.dispose();
      rainGeo.dispose(); rainMat.dispose();
      snowGeo.dispose(); snowMat.dispose();
      splashGeo.dispose();
      splashRings.forEach((sr) => sr.mat.dispose());
    }

    return { apply, setWorldRefs, sync, dispose };
  }

  // Parametric winding river curve + superellipse squircle island geometry
  function createRiverEvaluator(shape = {}) {
    const phase = Number.isFinite(shape.phase) ? shape.phase : 0;
    const amp1 = Number.isFinite(shape.amp1) ? shape.amp1 : 1.72;
    const freq1 = Number.isFinite(shape.freq1) ? shape.freq1 : 0.42;
    const amp2 = Number.isFinite(shape.amp2) ? shape.amp2 : 0.34;
    const freq2 = Number.isFinite(shape.freq2) ? shape.freq2 : 0.22;
    const widthBase = Number.isFinite(shape.widthBase) ? shape.widthBase : 0.72;
    return {
      centerZ(x) {
        return clamp(Math.sin(x * freq1 + phase) * amp1 + Math.cos(x * freq2 - phase * 0.5) * amp2, -2.8, 2.8);
      },
      halfWidth(x) {
        return widthBase + Math.sin(x * 0.55 + phase) * 0.12;
      }
    };
  }

  function riverCenterZ(x) {
    return Math.sin(x * 0.44) * 1.85 + Math.cos(x * 0.22) * 0.35;
  }

  function riverHalfWidth(x) {
    return 0.72 + Math.sin(x * 0.55) * 0.12;
  }

  // Compute signed-like radial fraction of superellipse (x/RX)^4 + (z/RZ)^4
  const ISLAND_RX = 8.9;
  const ISLAND_RZ = 5.5;
  function superNorm(x, z) {
    return Math.pow(Math.abs(x) / ISLAND_RX, 4) + Math.pow(Math.abs(z) / ISLAND_RZ, 4);
  }
  function shorePointAlongDir(dx, dz) {
    const k = Math.pow(Math.pow(Math.abs(dx) / ISLAND_RX, 4) + Math.pow(Math.abs(dz) / ISLAND_RZ, 4) || 1e-6, -0.25);
    return [dx * k, dz * k];
  }
  function mapGridToSuperellipse(nx, nz) {
    // nx, nz in [-1, 1] square -> rounded superellipse mapping
    const u = nx * Math.sqrt(Math.max(0, 1 - 0.28 * nz * nz));
    const v = nz * Math.sqrt(Math.max(0, 1 - 0.28 * nx * nx));
    return [u * ISLAND_RX, v * ISLAND_RZ];
  }

  /* ====================================================================== */
  /* SHARED PREFABS & HERO-SCALE ARCHITECTURAL MICRO-DIORAMAS               */
  /* ====================================================================== */
  function createPrefabs(THREE, pal, style) {
    const isLowPoly = style === "lowpoly";
    const glowMats = [];
    const snowCaps = [];
    const wetMats = [];
    const nightBeams = [];
    const rainProps = [];

    function regRain(obj) {
      if (obj) rainProps.push(obj);
      return obj;
    }

    const shojiTex = makeShojiGlowTexture(THREE);
    const roofShingleCache = new Map();
    function getShingleTex(hex) {
      const k = Number(hex) || 0;
      if (!roofShingleCache.has(k)) roofShingleCache.set(k, makeShingleRoofTexture(THREE, k));
      return roofShingleCache.get(k);
    }

    function regGlow(material, baseEmissive = 0.85) {
      glowMats.push({ mat: material, baseEmissive });
      return material;
    }

    function regWet(material, baseRoughness) {
      wetMats.push({ mat: material, baseRoughness: baseRoughness ?? material.roughness ?? 0.6 });
      return material;
    }

    function mat(color, opts = {}) {
      const rough = opts.roughness ?? (isLowPoly ? 0.66 : 0.48);
      const m = new THREE.MeshStandardMaterial({
        color,
        map: opts.map || null,
        roughness: rough,
        metalness: opts.metalness ?? 0.05,
        flatShading: opts.flatShading ?? isLowPoly,
        emissive: opts.emissive ?? 0x000000,
        emissiveMap: opts.emissiveMap || null,
        emissiveIntensity: opts.emissiveIntensity ?? 0,
        transparent: Boolean(opts.transparent),
        opacity: opts.opacity ?? 1,
        side: opts.side ?? THREE.FrontSide
      });
      if (opts.glow || (opts.emissive && opts.emissiveIntensity > 0)) {
        regGlow(m, opts.emissiveIntensity || 0.85);
      }
      if (opts.wet) regWet(m, rough);
      return m;
    }

    function windowMat(intensity = 0.92) {
      return mat(0xfff1c6, {
        map: shojiTex,
        emissive: 0xffb347,
        emissiveMap: shojiTex,
        emissiveIntensity: intensity,
        roughness: 0.28,
        glow: true
      });
    }

    function glassMat(color, opacity = 0.72) {
      return new THREE.MeshStandardMaterial({
        color,
        roughness: 0.12,
        metalness: 0.18,
        flatShading: isLowPoly,
        transparent: true,
        opacity
      });
    }

    function seg(s, p) {
      return isLowPoly ? p : s;
    }

    function addM(parent, geom, material, pos = [0, 0, 0], rot = [0, 0, 0], scale = [1, 1, 1]) {
      if (geom && geom.isMaterial && material && material.isBufferGeometry) {
        const tmp = geom;
        geom = material;
        material = tmp;
      }
      const m = new THREE.Mesh(geom, material);
      m.position.set(pos[0], pos[1], pos[2]);
      m.rotation.set(rot[0], rot[1], rot[2]);
      if (typeof scale === "number") m.scale.setScalar(scale);
      else m.scale.set(scale[0], scale[1], scale[2]);
      m.castShadow = true;
      m.receiveShadow = true;
      parent.add(m);
      return m;
    }

    const snowBlanketMat = mat(pal.snow || 0xfafcff, { roughness: 0.82, flatShading: isLowPoly });
    function addSnow(parent, geom, pos = [0, 0, 0], rot = [0, 0, 0], scale = [1, 1, 1]) {
      const m = addM(parent, geom, snowBlanketMat, pos, rot, scale);
      m.visible = false;
      m.castShadow = false;
      snowCaps.push(m);
      return m;
    }

    const trunkTex = makePlankTexture(THREE, pal.wood);
    const trunkMat = mat(0xffffff, { map: trunkTex, roughness: 0.74, wet: true });
    const plankLightMat = mat(0xffffff, { map: makePlankTexture(THREE, pal.woodLight), roughness: 0.68, wet: true });
    const stoneWallMat = mat(0xffffff, { map: makeMasonryTexture(THREE, pal.cliffHex), roughness: 0.76, flatShading: isLowPoly, wet: true });
    const awningMatWarm = mat(0xffffff, { map: makeAwningTexture(THREE, pal.terracotta, 0xfff6e6), roughness: 0.7, side: THREE.DoubleSide });
    const awningMatTeal = mat(0xffffff, { map: makeAwningTexture(THREE, pal.roofBlue, 0xfff6e6), roughness: 0.7, side: THREE.DoubleSide });

    const trunkGeom = new THREE.CylinderGeometry(0.06, 0.09, 0.36, seg(8, 5));
    const foliageGeoms = {
      puff: new THREE.IcosahedronGeometry(0.28, isLowPoly ? 0 : 2),
      cone1: new THREE.ConeGeometry(0.32, 0.5, seg(12, 6)),
      cone2: new THREE.ConeGeometry(0.24, 0.42, seg(12, 6)),
      cypress: new THREE.ConeGeometry(0.18, 0.78, seg(10, 6)),
      rock: new THREE.DodecahedronGeometry(0.22, isLowPoly ? 0 : 1),
      pebble: new THREE.IcosahedronGeometry(0.11, isLowPoly ? 0 : 1)
    };
    const treeMats = pal.trees.map((hex) => mat(hex));

    function buildLushTree(kind = "puff", colorIdx = 0, scale = 1) {
      const g = new THREE.Group();
      const leafM = treeMats[colorIdx % treeMats.length];
      if (kind === "pine") {
        addM(g, trunkGeom, trunkMat, [0, 0.16, 0]);
        addM(g, foliageGeoms.cone1, leafM, [0, 0.44, 0]);
        addM(g, foliageGeoms.cone2, treeMats[(colorIdx + 1) % treeMats.length], [0, 0.68, 0]);
        addSnow(g, new THREE.ConeGeometry(0.22, 0.2, seg(12, 6)), [0, 0.81, 0]);
        addSnow(g, new THREE.ConeGeometry(0.29, 0.16, seg(12, 6)), [0, 0.56, 0]);
      } else if (kind === "cypress") {
        addM(g, trunkGeom, trunkMat, [0, 0.14, 0], [0, 0, 0], [0.8, 0.7, 0.8]);
        addM(g, foliageGeoms.cypress, leafM, [0, 0.56, 0]);
        addSnow(g, new THREE.ConeGeometry(0.13, 0.32, seg(10, 6)), [0, 0.8, 0]);
      } else {
        addM(g, trunkGeom, trunkMat, [0, 0.18, 0]);
        addM(g, foliageGeoms.puff, leafM, [0, 0.48, 0]);
        addM(g, foliageGeoms.puff, treeMats[(colorIdx + 2) % treeMats.length], [0.14, 0.39, 0.09], [0, 0, 0], 0.66);
        addM(g, foliageGeoms.puff, leafM, [-0.13, 0.42, -0.07], [0, 0, 0], 0.62);
        addSnow(g, new THREE.SphereGeometry(0.22, 9, 6, 0, Math.PI * 2, 0, Math.PI * 0.48), [0, 0.54, 0]);
      }
      g.scale.setScalar(scale);
      return g;
    }

    function buildCottage(scale = 1, roofHex = null, animators = null, opts = {}) {
      const g = new THREE.Group();
      const stories = opts.stories || 1;
      const roofCol = roofHex || pal.terracotta;
      const glow = windowMat(0.9);
      const stone = stoneWallMat;
      const timber = trunkMat;
      const roofMat = mat(0xffffff, { map: getShingleTex(roofCol), roughness: 0.62, flatShading: isLowPoly, wet: true });
      const bodyH = stories > 1 ? 0.76 : 0.52;
      const roofBaseY = 0.09 + bodyH;

      // Stone masonry foundation plinth + stepped porch
      addM(g, new THREE.BoxGeometry(0.86, 0.09, 0.74), stone, [0, 0.045, 0]);
      addM(g, new THREE.BoxGeometry(0.28, 0.05, 0.15), stone, [0, 0.025, 0.4]);

      // Main timber-framed stucco body + timber mid-belt
      addM(g, new THREE.BoxGeometry(0.76, bodyH, 0.64), mat(pal.stucco), [0, 0.09 + bodyH * 0.5, 0]);
      for (const cx of [-0.37, 0.37]) for (const cz of [-0.31, 0.31]) {
        addM(g, new THREE.BoxGeometry(0.055, bodyH + 0.02, 0.055), timber, [cx, 0.09 + bodyH * 0.5, cz]);
      }
      if (stories > 1) {
        addM(g, new THREE.BoxGeometry(0.8, 0.045, 0.68), plankLightMat, [0, 0.46, 0]);
        for (const wx of [-0.19, 0.19]) {
          addM(g, new THREE.BoxGeometry(0.15, 0.14, 0.05), glow, [wx, 0.64, 0.33]);
        }
      }

      // Pitched shingle roof + ridge beam + fitted snow blanket
      addM(g, new THREE.ConeGeometry(0.65, 0.42, 4), roofMat, [0, roofBaseY + 0.17, 0], [0, Math.PI / 4, 0], [1.1, 1, 0.98]);
      addM(g, new THREE.BoxGeometry(0.16, 0.045, 0.32), mat(pal.brass, { metalness: 0.35 }), [0, roofBaseY + 0.36, 0]);
      addSnow(g, new THREE.ConeGeometry(0.62, 0.36, 4), [0, roofBaseY + 0.22, 0], [0, Math.PI / 4, 0], [1.08, 0.92, 0.96]);

      // Striped awning over door or dormer shelf
      if (opts.awning) {
        const awn = opts.roofAwningMat || (roofCol === pal.roofBlue ? awningMatTeal : awningMatWarm);
        addM(g, new THREE.BoxGeometry(0.46, 0.032, 0.18), awn, [0, 0.44, 0.4], [0.28, 0, 0]);
        addSnow(g, new THREE.BoxGeometry(0.46, 0.024, 0.17), [0, 0.465, 0.4], [0.28, 0, 0]);
      } else {
        addM(g, new THREE.BoxGeometry(0.3, 0.035, 0.16), plankLightMat, [0, 0.44, 0.37], [0.22, 0, 0]);
      }

      // Brick chimney + animated drifting smoke puffs
      addM(g, new THREE.BoxGeometry(0.12, 0.32, 0.12), mat(pal.soilHex), [0.19, roofBaseY + 0.22, -0.14]);
      const puffMat = mat(pal.snow || 0xfffaf0, { roughness: 0.9, transparent: true, opacity: 0.82 });
      const smokeGrp = new THREE.Group();
      smokeGrp.position.set(0.19, roofBaseY + 0.4, -0.14);
      const puffs = [0, 1, 2].map((pi) => addM(smokeGrp, new THREE.IcosahedronGeometry(0.04 + pi * 0.012, 1), puffMat, [pi * 0.02, pi * 0.09, -pi * 0.015]));
      g.add(smokeGrp);
      if (Array.isArray(animators)) {
        animators.push((t) => {
          puffs.forEach((pf, pi) => {
            const ph = (t * 0.55 + pi * 0.33) % 1;
            pf.position.y = ph * 0.26;
            pf.position.x = Math.sin(t * 1.6 + pi) * 0.03;
            pf.scale.setScalar(0.7 + Math.sin(ph * Math.PI) * 0.55);
          });
        });
      }

      // Timber door + porch glowing lantern + flower window boxes
      addM(g, new THREE.BoxGeometry(0.17, 0.28, 0.05), timber, [0, 0.22, 0.33]);
      addM(g, new THREE.SphereGeometry(0.038, 7, 6), mat(0xffe196, { emissive: 0xffb347, emissiveIntensity: 0.92, roughness: 0.24, glow: true }), [0.14, 0.34, 0.39]);
      for (const wx of [-0.22, 0.22]) {
        addM(g, new THREE.BoxGeometry(0.15, 0.15, 0.05), glow, [wx, 0.34, 0.33]);
        addM(g, new THREE.BoxGeometry(0.17, 0.045, 0.07), timber, [wx, 0.24, 0.36]);
        addM(g, new THREE.SphereGeometry(0.03, 6, 5), mat(pal.terracottaAlt), [wx - 0.035, 0.28, 0.365]);
        addM(g, new THREE.SphereGeometry(0.028, 6, 5), mat(pal.trees?.[1] || 0x71b366), [wx + 0.03, 0.28, 0.365]);
      }
      addM(g, new THREE.BoxGeometry(0.05, 0.16, 0.05), mat(pal.riverHex), [-0.31, 0.34, 0.33]);
      addM(g, new THREE.BoxGeometry(0.05, 0.16, 0.05), mat(pal.riverHex), [0.31, 0.34, 0.33]);
      addM(g, new THREE.BoxGeometry(0.05, 0.15, 0.15), glow, [0.39, 0.34, 0]);
      g.scale.setScalar(scale);
      return g;
    }

    function buildOrientalPavilion(scale = 1) {
      const g = new THREE.Group();
      const shingleRoof = mat(0xffffff, { map: getShingleTex(pal.roofBlue), roughness: 0.56, flatShading: isLowPoly, wet: true });
      addM(g, new THREE.DodecahedronGeometry(0.64, 0), mat(pal.rockBlue, { flatShading: true }), [0, 0.28, 0], [0.1, 0.4, 0], [1.22, 0.66, 1.12]);
      addM(g, new THREE.CylinderGeometry(0.39, 0.43, 0.06, 8), stoneWallMat, [0, 0.48, -0.04]);
      for (let i = 0; i < 4; i++) {
        addM(g, new THREE.BoxGeometry(0.28, 0.08, 0.16), stoneWallMat, [0, 0.08 + i * 0.09, 0.62 - i * 0.14]);
      }
      const pillarM = mat(pal.terracotta);
      for (const px of [-0.18, 0.18]) for (const pz of [-0.22, 0.12]) {
        addM(g, new THREE.CylinderGeometry(0.028, 0.032, 0.36, 7), pillarM, [px, 0.67, pz]);
      }
      addM(g, new THREE.BoxGeometry(0.44, 0.035, 0.035), plankLightMat, [0, 0.56, 0.14]);
      addM(g, new THREE.BoxGeometry(0.36, 0.24, 0.3), windowMat(0.85), [0, 0.63, -0.05]);
      // Double-tier flying-eave roof (重檐) + brass spire finial + fitted snow eaves
      addM(g, new THREE.ConeGeometry(0.51, 0.22, 6), shingleRoof, [0, 0.91, -0.05], [0, Math.PI / 6, 0]);
      addSnow(g, new THREE.ConeGeometry(0.49, 0.16, 6), [0, 0.95, -0.05], [0, Math.PI / 6, 0]);
      addM(g, new THREE.ConeGeometry(0.35, 0.2, 6), shingleRoof, [0, 1.07, -0.05], [0, Math.PI / 6, 0]);
      addSnow(g, new THREE.ConeGeometry(0.33, 0.15, 6), [0, 1.11, -0.05], [0, Math.PI / 6, 0]);
      addM(g, new THREE.SphereGeometry(0.036, 8, 6), mat(pal.brass, { metalness: 0.45 }), [0, 1.19, -0.05]);
      addM(g, new THREE.CylinderGeometry(0.035, 0.035, 0.07, 6), mat(0xffe190, { emissive: 0xffa634, emissiveIntensity: 0.92, glow: true }), [0.22, 0.77, 0.15]);
      g.scale.setScalar(scale);
      return g;
    }

    function buildBridge(length = 1.95, width = 0.56) {
      const g = new THREE.Group();
      const count = 11;
      addM(g, new THREE.BoxGeometry(0.24, 0.22, width + 0.14), stoneWallMat, [-length * 0.48, 0.03, 0]);
      addM(g, new THREE.BoxGeometry(0.24, 0.22, width + 0.14), stoneWallMat, [length * 0.48, 0.03, 0]);
      for (let i = 0; i < count; i++) {
        const t = (i / (count - 1) - 0.5) * length;
        const arcY = Math.cos((t / (length * 0.5)) * (Math.PI / 2)) * 0.23;
        addM(g, new THREE.BoxGeometry(length / count - 0.022, 0.065, width), plankLightMat, [t, arcY + 0.065, 0]);
        if (i % 2 === 0) addSnow(g, new THREE.BoxGeometry(length / count - 0.03, 0.02, width * 0.85), [t, arcY + 0.105, 0]);
      }
      for (const side of [-width * 0.4, width * 0.4]) {
        for (let k = 0; k < 6; k++) {
          const t = ((k + 0.5) / 6 - 0.5) * (length * 0.88);
          const arcY = Math.cos((t / (length * 0.5)) * (Math.PI / 2)) * 0.2;
          addM(g, new THREE.BoxGeometry(length / 5.6, 0.045, 0.04), trunkMat, [t, arcY + 0.02, side]);
        }
      }
      const lanternGlowM = mat(0xffe188, { emissive: 0xffa838, emissiveIntensity: 0.96, roughness: 0.26, glow: true });
      const lanternCapM = mat(pal.brass, { metalness: 0.36 });
      for (const side of [-width * 0.46, width * 0.46]) {
        for (const postX of [-length * 0.44, -length * 0.16, length * 0.16, length * 0.44]) {
          const arcY = Math.cos((postX / (length * 0.5)) * (Math.PI / 2)) * 0.23;
          const isEnd = Math.abs(postX) > length * 0.3;
          addM(g, new THREE.BoxGeometry(isEnd ? 0.065 : 0.04, isEnd ? 0.34 : 0.22, isEnd ? 0.065 : 0.04), trunkMat, [postX, arcY + (isEnd ? 0.22 : 0.16), side]);
          if (isEnd) {
            addM(g, new THREE.BoxGeometry(0.088, 0.095, 0.088), lanternGlowM, [postX, arcY + 0.44, side]);
            addM(g, new THREE.ConeGeometry(0.082, 0.06, 4), lanternCapM, [postX, arcY + 0.51, side], [0, Math.PI / 4, 0]);
            addSnow(g, new THREE.ConeGeometry(0.08, 0.04, 4), [postX, arcY + 0.535, side], [0, Math.PI / 4, 0]);
          }
        }
        addM(g, new THREE.BoxGeometry(length * 0.92, 0.036, 0.04), trunkMat, [0, 0.33, side]);
      }
      return g;
    }

    function buildFlowerPatch(scale = 1, seed = 0) {
      const g = new THREE.Group();
      const padM = mat(pal.trees?.[1] || 0x71b366, { roughness: 0.78 });
      const cols = [pal.terracotta, pal.brass, pal.terracottaAlt, pal.stucco, 0xf2a7b8];
      addM(g, new THREE.CylinderGeometry(0.22, 0.24, 0.03, 9), padM, [0, 0.015, 0]);
      for (let i = 0; i < 5; i++) {
        const a = (i / 5) * Math.PI * 2 + seed * 0.7;
        const r = i === 0 ? 0 : 0.11;
        const fx = Math.cos(a) * r, fz = Math.sin(a) * r;
        addM(g, new THREE.SphereGeometry(0.045, 7, 6), mat(cols[(i + seed) % cols.length]), [fx, 0.055, fz]);
        addM(g, new THREE.SphereGeometry(0.02, 5, 5), mat(0xffe178), [fx, 0.088, fz]);
      }
      g.scale.setScalar(scale);
      return g;
    }

    function buildWaterwheel(scale = 1) {
      const g = new THREE.Group();
      addM(g, new THREE.BoxGeometry(0.32, 0.08, 0.24), stoneWallMat, [0, 0.04, 0]);
      addM(g, new THREE.CylinderGeometry(0.035, 0.045, 0.36, 6), trunkMat, [-0.1, 0.22, -0.09], [0, 0, -0.18]);
      addM(g, new THREE.CylinderGeometry(0.035, 0.045, 0.36, 6), trunkMat, [0.1, 0.22, -0.09], [0, 0, 0.18]);
      const wheel = new THREE.Group();
      wheel.position.set(0, 0.34, 0.06);
      addM(wheel, new THREE.TorusGeometry(0.24, 0.032, 7, 16), plankLightMat, [0, 0, 0]);
      for (let i = 0; i < 4; i++) {
        addM(wheel, new THREE.BoxGeometry(0.46, 0.03, 0.03), trunkMat, [0, 0, 0], [0, 0, (i * Math.PI) / 4]);
      }
      for (let p = 0; p < 8; p++) {
        const a = (p * Math.PI) / 4;
        addM(wheel, new THREE.BoxGeometry(0.075, 0.028, 0.11), plankLightMat, [Math.cos(a) * 0.25, Math.sin(a) * 0.25, 0], [0, 0, a]);
      }
      addM(wheel, new THREE.CylinderGeometry(0.04, 0.04, 0.14, 8), mat(pal.brass), [0, 0, -0.03], [Math.PI / 2, 0, 0]);
      g.add(wheel);
      g.userData.wheel = wheel;
      g.scale.setScalar(scale);
      return g;
    }

    function buildTinyCat(scale = 1, coatHex = null) {
      const g = new THREE.Group();
      const furM = mat(coatHex || pal.terracottaAlt, { roughness: 0.72 });
      const bellyM = mat(0xfff7ea, { roughness: 0.75 });
      addM(g, new THREE.SphereGeometry(0.055, 8, 6), furM, [0, 0.055, 0], [0, 0, 0], [1, 0.92, 1.32]);
      addM(g, new THREE.SphereGeometry(0.034, 7, 5), bellyM, [0, 0.052, 0.046]);
      addM(g, new THREE.SphereGeometry(0.044, 8, 7), furM, [0, 0.115, 0.052]);
      addM(g, new THREE.ConeGeometry(0.016, 0.034, 4), furM, [-0.025, 0.16, 0.056]);
      addM(g, new THREE.ConeGeometry(0.016, 0.034, 4), furM, [0.025, 0.16, 0.056]);
      const tail = new THREE.Group();
      tail.position.set(0, 0.06, -0.068);
      addM(tail, new THREE.CylinderGeometry(0.01, 0.012, 0.08, 6), furM, [0, 0.035, -0.015], [-0.45, 0, 0]);
      g.add(tail);
      g.userData.tail = tail;
      g.scale.setScalar(scale);
      return g;
    }

    function buildBicycle(scale = 1, frameHex = null) {
      const g = new THREE.Group();
      const rimM = mat(0x3a322c, { roughness: 0.7 });
      const frM = mat(frameHex || pal.terracotta, { metalness: 0.25, roughness: 0.5 });
      const brM = mat(pal.brass, { metalness: 0.45 });
      for (const wx of [-0.11, 0.11]) {
        addM(g, new THREE.TorusGeometry(0.072, 0.013, 6, 14), rimM, [wx, 0.078, 0]);
        addM(g, new THREE.CylinderGeometry(0.01, 0.01, 0.028, 6), brM, [wx, 0.078, 0], [Math.PI / 2, 0, 0]);
      }
      addM(g, new THREE.BoxGeometry(0.18, 0.018, 0.018), frM, [0, 0.115, 0]);
      addM(g, new THREE.CylinderGeometry(0.011, 0.011, 0.16, 6), frM, [0.085, 0.145, 0], [0, 0, 0.24]);
      addM(g, new THREE.CylinderGeometry(0.01, 0.01, 0.11, 6), brM, [0.065, 0.22, 0], [Math.PI / 2, 0, 0]);
      addM(g, new THREE.BoxGeometry(0.052, 0.042, 0.062), plankLightMat, [0.11, 0.19, 0]);
      addM(g, new THREE.BoxGeometry(0.05, 0.018, 0.038), trunkMat, [-0.04, 0.165, 0]);
      g.scale.setScalar(scale);
      return g;
    }

    function buildRiverBench(scale = 1) {
      const g = new THREE.Group();
      addM(g, new THREE.BoxGeometry(0.36, 0.026, 0.12), plankLightMat, [0, 0.08, 0]);
      addM(g, new THREE.BoxGeometry(0.36, 0.026, 0.022), plankLightMat, [0, 0.16, -0.05]);
      addM(g, new THREE.BoxGeometry(0.36, 0.022, 0.022), plankLightMat, [0, 0.12, -0.05]);
      for (const lx of [-0.14, 0.14]) {
        addM(g, new THREE.BoxGeometry(0.032, 0.08, 0.11), stoneWallMat, [lx, 0.04, 0]);
        addM(g, new THREE.BoxGeometry(0.026, 0.1, 0.026), trunkMat, [lx, 0.13, -0.05]);
      }
      g.scale.setScalar(scale);
      return g;
    }

    function buildCampTent(scale = 1, tentHex = null) {
      const g = new THREE.Group();
      const canvasM = mat(tentHex || pal.terracottaAlt, { roughness: 0.78, flatShading: true });
      addM(g, new THREE.CylinderGeometry(0.02, 0.34, 0.42, 4), canvasM, [0, 0.21, 0], [0, Math.PI / 4, 0], [1.15, 1, 1.35]);
      addM(g, new THREE.ConeGeometry(0.16, 0.28, 3), mat(0xffe190, { emissive: 0xffa638, emissiveIntensity: 0.85, glow: true }), [0, 0.14, 0.2], [0, 0, 0], [1, 1, 0.35]);
      addSnow(g, new THREE.CylinderGeometry(0.03, 0.33, 0.34, 4), [0, 0.25, 0], [0, Math.PI / 4, 0], [1.12, 0.88, 1.32]);
      g.scale.setScalar(scale);
      return g;
    }

    function buildGrandInterIslandBridge(length = 3.2, width = 0.66, archHeight = 0.42) {
      const g = new THREE.Group();
      const steps = Math.max(9, Math.round(length * 3.4));
      addM(g, new THREE.BoxGeometry(0.32, 0.34, width + 0.18), stoneWallMat, [-length * 0.48, 0.04, 0]);
      addM(g, new THREE.BoxGeometry(0.32, 0.34, width + 0.18), stoneWallMat, [length * 0.48, 0.04, 0]);
      const deckYAt = (xLocal) => Math.sin(((xLocal / length) + 0.5) * Math.PI) * archHeight + 0.16;
      for (let i = 0; i < steps; i++) {
        const u = (i + 0.5) / steps - 0.5;
        const x = u * length * 0.94;
        const y = deckYAt(x);
        const slope = Math.cos(((x / length) + 0.5) * Math.PI) * (archHeight * Math.PI / length);
        addM(g, new THREE.BoxGeometry((length * 0.94) / steps - 0.022, 0.065, width), plankLightMat, [x, y, 0], [0, 0, Math.atan(slope)]);
        if (i % 2 === 0) addSnow(g, new THREE.BoxGeometry((length * 0.94) / steps - 0.03, 0.02, width * 0.82), [x, y + 0.042, 0], [0, 0, Math.atan(slope)]);
      }
      const railPostXs = [-0.46, -0.24, 0, 0.24, 0.46].map((f) => f * length);
      const lanternGlowM = mat(0xffe188, { emissive: 0xffa838, emissiveIntensity: 0.96, roughness: 0.25, glow: true });
      const lanternCapM = mat(pal.brass, { metalness: 0.4 });
      for (const side of [-width * 0.44, width * 0.44]) {
        for (let pi = 0; pi < railPostXs.length; pi++) {
          const px = railPostXs[pi];
          const py = deckYAt(px);
          const hasLantern = pi === 0 || pi === 2 || pi === railPostXs.length - 1;
          addM(g, new THREE.BoxGeometry(hasLantern ? 0.072 : 0.048, hasLantern ? 0.38 : 0.24, hasLantern ? 0.072 : 0.048), trunkMat, [px, py + (hasLantern ? 0.19 : 0.12), side]);
          if (hasLantern) {
            addM(g, new THREE.BoxGeometry(0.095, 0.105, 0.095), lanternGlowM, [px, py + 0.42, side]);
            addM(g, new THREE.ConeGeometry(0.088, 0.065, 4), lanternCapM, [px, py + 0.495, side], [0, Math.PI / 4, 0]);
            addSnow(g, new THREE.ConeGeometry(0.082, 0.042, 4), [px, py + 0.525, side], [0, Math.PI / 4, 0]);
          }
          if (pi < railPostXs.length - 1) {
            const nx = railPostXs[pi + 1];
            const ny = deckYAt(nx);
            const segLen = Math.hypot(nx - px, ny - py);
            const ang = Math.atan2(ny - py, nx - px);
            addM(g, new THREE.BoxGeometry(segLen, 0.038, 0.04), mat(pal.terracotta), [(px + nx) * 0.5, (py + ny) * 0.5 + 0.22, side], [0, 0, ang]);
          }
        }
      }
      g.userData.deckYAt = deckYAt;
      g.userData.spanLen = length;
      return g;
    }

    function buildMiniPerson(opts = {}, animators = []) {
      const scale = opts.scale ?? 1.0;
      const g = new THREE.Group();
      const bodyPivot = new THREE.Group();
      g.add(bodyPivot);

      const coatHex = opts.coatHex || pal.terracotta;
      const pantsHex = opts.pantsHex || pal.roofBlue;
      const scarfHex = opts.scarfHex || pal.brass;
      const hatKind = opts.hatKind || "beret";
      const propKind = opts.propKind || "none";
      const pose = opts.pose || "walk";
      const phase = opts.phase ?? 0;

      const coatM = mat(coatHex, { roughness: 0.68 });
      const pantsM = mat(pantsHex, { roughness: 0.78 });
      const skinM = mat(0xf6d8bf, { roughness: 0.6 });
      const hairM = mat(0x2f2520, { roughness: 0.75 });
      const hatM = mat(opts.hatHex || pal.brass, { roughness: 0.66 });
      const bootM = mat(0x523726, { roughness: 0.8 });

      // Pivoted Left & Right Legs
      const hipL = new THREE.Group();
      const hipR = new THREE.Group();
      hipL.position.set(-0.025, 0.095, 0);
      hipR.position.set(0.025, 0.095, 0);
      [hipL, hipR].forEach((hip) => {
        addM(hip, new THREE.CylinderGeometry(0.017, 0.015, 0.088, 6), pantsM, [0, -0.044, 0]);
        addM(hip, new THREE.BoxGeometry(0.026, 0.02, 0.042), bootM, [0, -0.088, 0.009]);
      });
      bodyPivot.add(hipL, hipR);

      // Coat Torso + Skirt Hem + Scarf + Backpack
      addM(bodyPivot, new THREE.CylinderGeometry(0.046, 0.058, 0.118, 8), coatM, [0, 0.15, 0]);
      addM(bodyPivot, new THREE.TorusGeometry(0.038, 0.014, 6, 10), mat(scarfHex, { roughness: 0.7 }), [0, 0.212, 0], [Math.PI / 2, 0, 0]);
      if (opts.hasBackpack) {
        addM(bodyPivot, new THREE.BoxGeometry(0.062, 0.075, 0.042), trunkMat, [0, 0.155, -0.058]);
      }

      // Head + Tiny Eyes + Hat / Hair
      addM(bodyPivot, new THREE.SphereGeometry(0.046, 8, 7), skinM, [0, 0.256, 0]);
      addM(bodyPivot, new THREE.SphereGeometry(0.044, 8, 7, 0, Math.PI * 2, 0, Math.PI * 0.56), hairM, [0, 0.26, -0.008], [-0.24, 0, 0]);
      for (const ex of [-0.015, 0.015]) {
        addM(bodyPivot, new THREE.SphereGeometry(0.0055, 4, 4), hairM, [ex, 0.258, 0.041]);
      }
      if (hatKind === "sunhat") {
        addM(bodyPivot, new THREE.CylinderGeometry(0.078, 0.084, 0.012, 10), hatM, [0, 0.292, 0]);
        addM(bodyPivot, new THREE.CylinderGeometry(0.04, 0.046, 0.036, 10), hatM, [0, 0.308, 0]);
      } else if (hatKind === "beanie") {
        addM(bodyPivot, new THREE.SphereGeometry(0.047, 8, 6, 0, Math.PI * 2, 0, Math.PI * 0.52), coatM, [0, 0.272, 0]);
        addM(bodyPivot, new THREE.SphereGeometry(0.018, 6, 5), mat(pal.stucco), [0, 0.32, 0]);
      } else if (hatKind === "bun") {
        addM(bodyPivot, new THREE.SphereGeometry(0.022, 6, 5), hairM, [0, 0.306, -0.024]);
      } else if (hatKind === "cap") {
        addM(bodyPivot, new THREE.SphereGeometry(0.046, 8, 6, 0, Math.PI * 2, 0, Math.PI * 0.5), hatM, [0, 0.27, 0]);
        addM(bodyPivot, new THREE.CylinderGeometry(0.046, 0.048, 0.01, 8, 1, false, -0.7, 1.4), hatM, [0, 0.274, 0.02]);
      } else {
        addM(bodyPivot, new THREE.CylinderGeometry(0.056, 0.044, 0.024, 9), hatM, [0.008, 0.296, -0.004], [0, 0, -0.14]);
      }

      // Pivoted Arms + Held Props
      const shL = new THREE.Group();
      const shR = new THREE.Group();
      shL.position.set(-0.058, 0.195, 0);
      shR.position.set(0.058, 0.195, 0);
      [shL, shR].forEach((sh) => {
        addM(sh, new THREE.CylinderGeometry(0.015, 0.013, 0.075, 6), coatM, [0, -0.038, 0]);
        addM(sh, new THREE.SphereGeometry(0.013, 5, 5), skinM, [0, -0.078, 0]);
      });

      if (propKind === "lantern") {
        shR.rotation.x = -0.68;
        addM(shR, new THREE.CylinderGeometry(0.004, 0.004, 0.036, 4), mat(pal.brass), [0, -0.095, 0.02]);
        addM(shR, new THREE.CylinderGeometry(0.024, 0.028, 0.046, 6), mat(0xffe190, { emissive: 0xffa634, emissiveIntensity: 0.96, glow: true }), [0, -0.13, 0.02]);
      } else if (propKind === "flowers") {
        shR.rotation.x = -0.58;
        addM(shR, new THREE.ConeGeometry(0.026, 0.065, 6), mat(pal.stucco), [0, -0.08, 0.025], [-0.45, 0, 0]);
        [pal.terracotta, pal.brass, pal.terracottaAlt].forEach((fc, fi) => {
          addM(shR, new THREE.SphereGeometry(0.018, 6, 5), mat(fc), [(fi - 1) * 0.016, -0.052 + (fi % 2) * 0.01, 0.045]);
        });
      } else if (propKind === "camera") {
        shR.rotation.x = -0.82;
        addM(shR, new THREE.BoxGeometry(0.042, 0.03, 0.024), mat(0x3a322d), [-0.01, -0.075, 0.02]);
        addM(shR, new THREE.CylinderGeometry(0.011, 0.011, 0.018, 8), mat(pal.brass), [-0.01, -0.075, 0.036], [Math.PI / 2, 0, 0]);
      } else if (propKind === "mug") {
        shR.rotation.x = -0.78;
        addM(shR, new THREE.CylinderGeometry(0.016, 0.014, 0.034, 8), mat(pal.stucco), [0, -0.078, 0.018]);
      } else if (propKind === "book") {
        shR.rotation.x = -0.75;
        shL.rotation.x = -0.65;
        addM(shR, new THREE.BoxGeometry(0.048, 0.012, 0.064), mat(pal.terracottaAlt), [-0.025, -0.078, 0.022]);
      } else if (propKind === "fishing") {
        shR.rotation.x = -0.6;
        addM(shR, new THREE.CylinderGeometry(0.004, 0.006, 0.34, 5), trunkMat, [0, 0.02, 0.14], [0.78, 0, 0]);
      } else if (propKind === "basket") {
        shR.rotation.x = -0.35;
        addM(shR, new THREE.CylinderGeometry(0.026, 0.022, 0.04, 7), plankLightMat, [0, -0.105, 0.01]);
      }

      if (opts.withUmbrella) {
        const umb = new THREE.Group();
        umb.position.set(0.005, -0.068, 0.015);
        addM(umb, new THREE.CylinderGeometry(0.005, 0.005, 0.25, 5), trunkMat, [0, 0.125, 0]);
        addM(umb, new THREE.ConeGeometry(0.145, 0.078, 8), mat(coatHex === pal.terracotta ? pal.roofBlue : pal.terracotta, { roughness: 0.45, side: THREE.DoubleSide }), [0, 0.245, 0]);
        shL.rotation.x = -0.82;
        shL.add(umb);
        umb.visible = false;
        regRain(umb);
      }

      bodyPivot.add(shL, shR);

      if (pose === "sit") {
        hipL.rotation.x = -Math.PI / 2.25;
        hipR.rotation.x = -Math.PI / 2.25;
        bodyPivot.position.y = -0.055;
        if (Array.isArray(animators)) {
          animators.push((t) => {
            bodyPivot.rotation.x = Math.sin(t * 1.9 + phase) * 0.05;
            if (propKind === "mug" || propKind === "fishing") {
              shR.rotation.x = -0.76 + Math.sin(t * 2.4 + phase) * 0.12;
            }
          });
        }
      } else if (pose === "wave") {
        if (Array.isArray(animators)) {
          animators.push((t) => {
            shR.rotation.z = -2.45 + Math.sin(t * 5.2 + phase) * 0.34;
            shL.rotation.x = Math.sin(t * 2.2 + phase) * 0.14;
            bodyPivot.position.y = Math.abs(Math.sin(t * 3.1 + phase)) * 0.012;
          });
        }
      } else if (pose === "pet") {
        bodyPivot.rotation.x = 0.24;
        if (Array.isArray(animators)) {
          animators.push((t) => {
            shR.rotation.x = -0.68 + Math.sin(t * 4.2 + phase) * 0.22;
          });
        }
      } else if (Array.isArray(animators)) {
        const pathPts = Array.isArray(opts.pathPts) && opts.pathPts.length >= 2 ? opts.pathPts : null;
        const speed = opts.speed ?? 0.28;
        const cycleDur = opts.duration ?? (pathPts ? Math.max(8, pathPts.length * 4.2) : 6);
        let segLens = null;
        let totalLen = 1;
        if (pathPts) {
          segLens = [];
          totalLen = 0;
          for (let si = 0; si < pathPts.length - 1; si++) {
            const d = Math.hypot(
              pathPts[si + 1][0] - pathPts[si][0],
              pathPts[si + 1][1] - pathPts[si][1],
              pathPts[si + 1][2] - pathPts[si][2]
            ) || 0.01;
            segLens.push(d);
            totalLen += d;
          }
        }
        animators.push((t) => {
          const walkSwing = Math.sin(t * 6.4 + phase) * (pathPts ? 0.56 : 0.28);
          hipL.rotation.x = walkSwing;
          hipR.rotation.x = -walkSwing;
          if (!opts.withUmbrella) shL.rotation.x = -walkSwing * 0.72;
          if (propKind === "none") shR.rotation.x = walkSwing * 0.72;
          bodyPivot.position.y = Math.abs(Math.sin(t * 6.4 + phase)) * 0.016;
          if (pathPts && segLens) {
            // Smooth ping-pong walk along riverbank / bridge path
            const rawPhase = ((t * speed + phase * 1.3) / cycleDur) * 2;
            const ping = rawPhase % 2;
            const u = ping <= 1 ? ping : 2 - ping;
            const dir = ping <= 1 ? 1 : -1;
            let targetD = clamp(u * totalLen, 0, totalLen);
            let segIdx = 0;
            while (segIdx < segLens.length - 1 && targetD > segLens[segIdx]) {
              targetD -= segLens[segIdx];
              segIdx++;
            }
            const f = segLens[segIdx] > 0 ? clamp(targetD / segLens[segIdx], 0, 1) : 0;
            const p0 = pathPts[segIdx];
            const p1 = pathPts[Math.min(pathPts.length - 1, segIdx + 1)];
            g.position.set(
              p0[0] + (p1[0] - p0[0]) * f,
              p0[1] + (p1[1] - p0[1]) * f,
              p0[2] + (p1[2] - p0[2]) * f
            );
            const dx = (p1[0] - p0[0]) * dir;
            const dz = (p1[2] - p0[2]) * dir;
            if (Math.hypot(dx, dz) > 0.001) g.rotation.y = Math.atan2(dx, dz);
          }
        });
      }

      g.scale.setScalar(scale);
      return g;
    }

    function buildTinyTraveler(scale = 1, coatHex = null, animators = null, opts = {}) {
      return buildMiniPerson({ scale, coatHex, pose: opts.pose || "wave", propKind: opts.propKind || "lantern", hatKind: opts.hatKind || "sunhat", withUmbrella: opts.withUmbrella ?? true, hasBackpack: opts.hasBackpack ?? true, phase: opts.phase || 0 }, animators || []);
    }

    function buildPathLamp(scale = 1) {
      const g = new THREE.Group();
      const brassM = mat(pal.brass, { metalness: 0.42 });
      const bulbM = mat(0xffe69c, { emissive: 0xffb33d, emissiveIntensity: 0.95, glow: true });
      addM(g, new THREE.CylinderGeometry(0.045, 0.058, 0.04, 8), mat(pal.rockBlue), [0, 0.02, 0]);
      addM(g, new THREE.CylinderGeometry(0.016, 0.02, 0.28, 6), brassM, [0, 0.17, 0]);
      addM(g, new THREE.BoxGeometry(0.07, 0.02, 0.02), brassM, [0.03, 0.31, 0]);
      addM(g, new THREE.SphereGeometry(0.036, 8, 6), bulbM, [0.055, 0.28, 0]);
      g.scale.setScalar(scale);
      return g;
    }

    function buildStoneLantern(scale = 1) {
      const g = new THREE.Group();
      const stone = stoneWallMat;
      addM(g, new THREE.BoxGeometry(0.24, 0.06, 0.24), stone, [0, 0.03, 0]);
      addM(g, new THREE.CylinderGeometry(0.055, 0.075, 0.22, 6), stone, [0, 0.17, 0]);
      addM(g, new THREE.CylinderGeometry(0.095, 0.095, 0.11, 6), mat(0xffe194, { emissive: 0xffa634, emissiveIntensity: 0.9, glow: true }), [0, 0.33, 0]);
      addM(g, new THREE.ConeGeometry(0.18, 0.11, 6), mat(pal.rockBlue, { flatShading: true }), [0, 0.44, 0]);
      addSnow(g, new THREE.ConeGeometry(0.16, 0.08, 6), [0, 0.48, 0]);
      addM(g, new THREE.SphereGeometry(0.03, 8, 6), mat(pal.brass), [0, 0.51, 0]);
      g.scale.setScalar(scale);
      return g;
    }

    function buildWoodenPier(scale = 1) {
      const g = new THREE.Group();
      for (let i = 0; i < 6; i++) addM(g, new THREE.BoxGeometry(0.13, 0.04, 0.44), plankLightMat, [i * 0.15 - 0.12, 0.14, 0]);
      for (const px of [-0.08, 0.56]) {
        for (const pz of [-0.18, 0.18]) {
          addM(g, new THREE.CylinderGeometry(0.035, 0.035, 0.36, 6), trunkMat, [px, 0.04, pz]);
          addM(g, new THREE.CylinderGeometry(0.045, 0.045, 0.04, 8), mat(pal.brass), [px, 0.22, pz]);
        }
      }
      addSnow(g, new THREE.BoxGeometry(0.8, 0.02, 0.34), [0.24, 0.168, 0]);
      g.scale.setScalar(scale);
      return g;
    }

    function buildWindmill(scale = 1) {
      const g = new THREE.Group();
      addM(g, new THREE.CylinderGeometry(0.23, 0.34, 0.16, 8), stoneWallMat, [0, 0.08, 0]);
      addM(g, new THREE.CylinderGeometry(0.22, 0.3, 0.56, seg(12, 8)), mat(pal.stucco), [0, 0.42, 0]);
      const wmRoof = mat(0xffffff, { map: getShingleTex(pal.terracotta), roughness: 0.62, flatShading: isLowPoly, wet: true });
      addM(g, new THREE.ConeGeometry(0.28, 0.26, seg(12, 8)), wmRoof, [0, 0.82, 0]);
      addSnow(g, new THREE.ConeGeometry(0.26, 0.21, seg(12, 8)), [0, 0.86, 0]);
      addM(g, new THREE.BoxGeometry(0.14, 0.22, 0.04), trunkMat, [0, 0.15, 0.3]);
      addM(g, new THREE.BoxGeometry(0.12, 0.12, 0.04), windowMat(0.84), [0, 0.45, 0.25]);
      const rotor = new THREE.Group();
      rotor.position.set(0, 0.6, 0.27);
      addM(rotor, new THREE.CylinderGeometry(0.04, 0.04, 0.08, 8), mat(pal.brass), [0, 0, 0], [Math.PI / 2, 0, 0]);
      for (let i = 0; i < 4; i++) {
        const arm = new THREE.Group();
        arm.rotation.z = (i * Math.PI) / 2;
        addM(arm, new THREE.BoxGeometry(0.025, 0.42, 0.02), trunkMat, [0, 0.22, 0]);
        addM(arm, new THREE.BoxGeometry(0.11, 0.28, 0.014), mat(pal.bankSand ? 0xfff5e4 : pal.stucco), [0.055, 0.28, 0.012]);
        rotor.add(arm);
      }
      g.add(rotor);
      g.userData.blades = rotor;
      g.scale.setScalar(scale);
      return g;
    }

    function buildLighthouse(scale = 1, animators = null) {
      const g = new THREE.Group();
      addM(g, new THREE.CylinderGeometry(0.25, 0.34, 0.16, 8), stoneWallMat, [0, 0.08, 0]);
      addM(g, new THREE.CylinderGeometry(0.16, 0.22, 0.34, seg(12, 8)), mat(pal.stucco), [0, 0.32, 0]);
      addM(g, new THREE.CylinderGeometry(0.13, 0.16, 0.24, seg(12, 8)), mat(pal.terracotta), [0, 0.61, 0]);
      addM(g, new THREE.CylinderGeometry(0.11, 0.13, 0.18, seg(12, 8)), mat(pal.stucco), [0, 0.82, 0]);
      addM(g, new THREE.TorusGeometry(0.14, 0.014, 6, 16), mat(pal.brass), [0, 0.96, 0], [Math.PI / 2, 0, 0]);
      addM(g, new THREE.CylinderGeometry(0.145, 0.145, 0.04, 10), mat(pal.roofBlue), [0, 0.93, 0]);
      addM(g, new THREE.CylinderGeometry(0.095, 0.095, 0.14, 10), mat(0xffe796, { emissive: 0xffb338, emissiveIntensity: 0.98, glow: true }), [0, 1.02, 0]);
      addM(g, new THREE.ConeGeometry(0.15, 0.14, 10), mat(pal.terracotta), [0, 1.15, 0]);
      addSnow(g, new THREE.ConeGeometry(0.135, 0.1, 10), [0, 1.19, 0]);

      // Translucent night beam pivot (only visible at sunset & night)
      const beamPivot = new THREE.Group();
      beamPivot.position.set(0, 1.02, 0);
      const beamMat = new THREE.MeshBasicMaterial({ color: 0xffe484, transparent: true, opacity: 0.28, depthWrite: false, side: THREE.DoubleSide });
      const beamMesh = new THREE.Mesh(new THREE.ConeGeometry(0.45, 2.2, 16, 1, true), beamMat);
      beamMesh.rotation.z = -Math.PI / 2;
      beamMesh.position.x = 1.15;
      beamMesh.visible = false;
      beamPivot.add(beamMesh);
      g.add(beamPivot);
      nightBeams.push(beamMesh);
      if (Array.isArray(animators)) {
        animators.push((t) => { beamPivot.rotation.y = t * 0.62; });
      }
      g.scale.setScalar(scale);
      return g;
    }

    function buildTinySheep(scale = 1) {
      const g = new THREE.Group();
      const wool = mat(pal.snow || 0xfffaf0, { roughness: 0.88 });
      const dark = mat(0x4b4037);
      addM(g, new THREE.IcosahedronGeometry(0.095, 1), wool, [0, 0.09, 0], [0, 0, 0], [1.25, 0.92, 0.92]);
      addM(g, new THREE.IcosahedronGeometry(0.068, 1), wool, [-0.05, 0.11, 0.02]);
      addM(g, new THREE.SphereGeometry(0.048, 8, 6), dark, [0.11, 0.11, 0]);
      for (const lx of [-0.05, 0.05]) for (const lz of [-0.04, 0.04]) {
        addM(g, new THREE.CylinderGeometry(0.012, 0.012, 0.07, 5), dark, [lx, 0.035, lz]);
      }
      g.scale.setScalar(scale);
      return g;
    }

    function buildLotusCluster(scale = 1) {
      const g = new THREE.Group();
      const padMat = mat(pal.trees?.[1] || 0x5d9d62, { roughness: 0.72 });
      const flowerMat = mat(0xf6b3a6, { roughness: 0.55 });
      const coords = [[0, 0, 0.12], [-0.14, 0.08, 0.095], [0.12, -0.07, 0.085]];
      coords.forEach(([lx, lz, r], idx) => {
        addM(g, new THREE.CylinderGeometry(r, r * 0.92, 0.018, 10, 1, false, 0, Math.PI * 1.75), padMat, [lx, 0.009, lz], [0, idx * 1.9, 0]);
      });
      addM(g, new THREE.ConeGeometry(0.055, 0.08, 6), flowerMat, [0, 0.048, 0]);
      addM(g, new THREE.SphereGeometry(0.025, 6, 6), mat(0xffdf78, { emissive: 0xffb838, emissiveIntensity: 0.65, glow: true }), [0, 0.072, 0]);
      g.scale.setScalar(scale);
      return g;
    }

    function buildBoat(scale = 1, sailHex = null) {
      const g = new THREE.Group();
      const paperMat = mat(pal.stucco, { flatShading: true, roughness: 0.78 });
      const peakMat = mat(sailHex || pal.terracotta, { flatShading: true, roughness: 0.72 });
      addM(g, new THREE.CylinderGeometry(0.28, 0.14, 0.14, 4), paperMat, [0, 0.06, 0], [0, Math.PI / 4, 0], [1.72, 1, 0.72]);
      addM(g, new THREE.CylinderGeometry(0.22, 0.11, 0.04, 4), plankLightMat, [0, 0.11, 0], [0, Math.PI / 4, 0], [1.46, 1, 0.54]);
      addM(g, new THREE.ConeGeometry(0.17, 0.34, 4), paperMat, [0, 0.24, 0], [0, Math.PI / 4, 0], [1.08, 1, 0.56]);
      addM(g, new THREE.ConeGeometry(0.12, 0.22, 4), peakMat, [0.02, 0.28, 0], [0, Math.PI / 4, -0.06], [0.76, 1, 0.42]);
      addM(g, new THREE.SphereGeometry(0.032, 6, 5), mat(0xffdf88, { emissive: 0xffa838, emissiveIntensity: 0.9, glow: true }), [0.24, 0.15, 0]);
      g.scale.setScalar(scale);
      return g;
    }

    function buildOrigamiCrane(scale = 1, wingHex = null) {
      const g = new THREE.Group();
      const bodyMat = mat(wingHex || pal.stucco, { flatShading: true, roughness: 0.76 });
      const accentMat = mat(pal.terracotta, { flatShading: true, roughness: 0.72 });
      addM(g, new THREE.OctahedronGeometry(0.14, 0), bodyMat, [0, 0.02, 0], [0, 0, 0], [1.65, 0.74, 0.85]);
      addM(g, new THREE.ConeGeometry(0.05, 0.34, 4), bodyMat, [0.22, 0.14, 0], [0, 0, -0.58]);
      addM(g, new THREE.ConeGeometry(0.032, 0.14, 4), accentMat, [0.35, 0.24, 0], [0, 0, -1.92]);
      addM(g, new THREE.ConeGeometry(0.052, 0.34, 4), accentMat, [-0.22, 0.14, 0], [0, 0, 0.66]);
      const mkWing = (side) => {
        const pivot = new THREE.Group();
        pivot.position.set(0, 0.05, side * 0.05);
        addM(pivot, new THREE.ConeGeometry(0.18, 0.42, 3), bodyMat, [0, 0, side * 0.22], [side * (Math.PI / 2), 0, 0], [1.25, 1, 0.14]);
        addM(pivot, new THREE.ConeGeometry(0.11, 0.24, 3), accentMat, [-0.02, 0.01, side * 0.13], [side * (Math.PI / 2), 0, 0], [0.95, 1, 0.12]);
        g.add(pivot);
        return pivot;
      };
      g.userData.wings = [mkWing(1), mkWing(-1)];
      g.scale.setScalar(scale);
      return g;
    }

    function buildKite(scale = 1) {
      const g = new THREE.Group();
      addM(g, new THREE.ConeGeometry(0.32, 0.44, 4), mat(pal.terracotta), [0, 0.2, 0], [Math.PI / 2, Math.PI / 4, 0], [0.95, 0.14, 1.3]);
      addM(g, new THREE.CylinderGeometry(0.016, 0.016, 0.72, 6), plankLightMat, [0, 0.2, 0], [0, 0, Math.PI / 2]);
      addM(g, new THREE.CylinderGeometry(0.016, 0.016, 0.85, 6), plankLightMat, [0, 0.2, 0], [0.22, 0, 0]);
      for (let i = 0; i < 4; i++) {
        addM(g, new THREE.BoxGeometry(0.08, 0.04, 0.13), mat(i % 2 === 0 ? pal.brass : pal.riverHex), [Math.sin(i * 0.9) * 0.1, -0.22 - i * 0.16, -0.05 * i], [0.3, i * 0.4, 0.2]);
      }
      g.scale.setScalar(scale);
      return g;
    }

    return {
      mat, windowMat, glassMat, seg, addM, addSnow, regGlow, regWet, regRain,
      glowMats, snowCaps, wetMats, nightBeams, rainProps,
      trunkMat, stoneWallMat, plankLightMat, awningMatWarm, awningMatTeal,
      foliageGeoms,
      buildLushTree, buildCottage, buildOrientalPavilion, buildBridge, buildGrandInterIslandBridge,
      buildStoneLantern, buildWoodenPier, buildWindmill, buildLighthouse, buildTinySheep, buildTinyCat,
      buildBicycle, buildRiverBench, buildCampTent, buildMiniPerson,
      buildLotusCluster, buildBoat, buildOrigamiCrane, buildKite, buildFlowerPatch, buildWaterwheel, buildTinyTraveler, buildPathLamp
    };
  }

  /* Shared 19 Architectural & Natural Vignettes (blender-code-dioramas Craft Style) */
  function buildSignatureLandmark(THREE, P, pal, idx, animators = []) {
    const {
      mat, windowMat, glassMat, seg, addM, addSnow,
      trunkMat, stoneWallMat, plankLightMat, awningMatWarm, awningMatTeal,
      buildCottage, buildOrientalPavilion, buildLushTree, buildStoneLantern,
      buildWoodenPier, buildWindmill, buildLighthouse, buildKite, buildFlowerPatch,
      buildTinyCat, buildBicycle, buildRiverBench, buildCampTent
    } = P;
    const g = new THREE.Group();
    const s = seg(16, 6);
    const numIdx = Number(idx);
    const vIdx = numIdx === 18 ? 18 : ((numIdx % 18) + 18) % 18;

    if (vIdx === 0) {
      // 1月 新年茶屋与石灯红梅：Two-Story Tea House + Carved Stone Lantern + Red Postbox + Blossom
      const cot = buildCottage(0.72, pal.terracotta, animators, { stories: 2, awning: true });
      cot.position.set(-0.15, 0, -0.08);
      g.add(cot);
      const lan = buildStoneLantern(0.86);
      lan.position.set(0.37, 0, 0.26);
      g.add(lan);
      addM(g, new THREE.BoxGeometry(0.11, 0.18, 0.09), mat(pal.terracotta), [0.38, 0.16, -0.02]);
      addM(g, new THREE.CylinderGeometry(0.018, 0.018, 0.1, 6), mat(pal.brass), [0.38, 0.05, -0.02]);
      const plum = buildLushTree("puff", 4, 0.72);
      plum.position.set(0.32, 0, -0.26);
      g.add(plum);
    } else if (vIdx === 1) {
      // 2月 早春重檐水榭与芦苇栈桥
      const pav = buildOrientalPavilion(0.86);
      pav.position.set(-0.08, 0, -0.08);
      g.add(pav);
      const pier = buildWoodenPier(0.64);
      pier.position.set(0.3, 0, 0.28);
      pier.rotation.y = -0.35;
      g.add(pier);
      for (const [bx, bz, bh] of [[-0.44, 0.2, 0.48], [-0.36, 0.28, 0.58], [-0.48, 0.3, 0.42]]) {
        addM(g, new THREE.CylinderGeometry(0.022, 0.026, bh, 6), mat(pal.trees?.[0] || 0x4c916b), [bx, bh * 0.5, bz]);
      }
    } else if (vIdx === 2) {
      // 3月 风车磨坊与粮仓木栅
      const wm = buildWindmill(0.86);
      wm.position.set(-0.12, 0, -0.1);
      g.add(wm);
      const blades = wm.userData.blades;
      animators.push((t) => { if (blades) blades.rotation.z = t * 0.9; });
      addM(g, new THREE.BoxGeometry(0.46, 0.04, 0.04), plankLightMat, [0.28, 0.14, 0.3]);
      addM(g, new THREE.BoxGeometry(0.04, 0.16, 0.04), plankLightMat, [0.08, 0.08, 0.3]);
      addM(g, new THREE.BoxGeometry(0.04, 0.16, 0.04), plankLightMat, [0.46, 0.08, 0.3]);
      addM(g, new THREE.SphereGeometry(0.085, 8, 6), mat(pal.brass), [0.34, 0.075, -0.06], [0, 0, 0], [1.1, 1.25, 1]);
      addM(g, new THREE.SphereGeometry(0.07, 8, 6), stoneWallMat, [0.22, 0.06, 0.04], [0, 0, 0], [1, 1.2, 1]);
    } else if (vIdx === 3) {
      // 4月 透明玻璃花房与早市红白遮阳棚
      const c1 = buildCottage(0.68, pal.terracottaAlt, animators, { awning: true });
      c1.position.set(-0.22, 0, -0.14);
      g.add(c1);
      addM(g, new THREE.BoxGeometry(0.48, 0.06, 0.4), stoneWallMat, [0.24, 0.03, 0.16]);
      addM(g, new THREE.BoxGeometry(0.46, 0.26, 0.36), glassMat(pal.skyBot, 0.56), [0.24, 0.19, 0.16]);
      for (const sx of [0.02, 0.46]) for (const sz of [-0.01, 0.33]) {
        addM(g, new THREE.BoxGeometry(0.03, 0.28, 0.03), mat(pal.roofBlue), [sx, 0.19, sz]);
      }
      addM(g, new THREE.ConeGeometry(0.32, 0.18, 4), glassMat(pal.skyBot, 0.72), [0.24, 0.41, 0.16], [0, Math.PI / 4, 0]);
      addSnow(g, new THREE.ConeGeometry(0.3, 0.12, 4), [0.24, 0.44, 0.16], [0, Math.PI / 4, 0]);
      addM(g, new THREE.SphereGeometry(0.055, 7, 6), mat(pal.terracottaAlt), [0.18, 0.12, 0.16]);
      addM(g, new THREE.SphereGeometry(0.055, 7, 6), mat(pal.trees?.[2] || 0x82be63), [0.3, 0.14, 0.16]);
      addM(g, new THREE.SphereGeometry(0.036, 7, 6), mat(0xffe188, { emissive: 0xffaa38, emissiveIntensity: 0.9, glow: true }), [0.24, 0.28, 0.16]);
      for (const px of [-0.06, 0.1, 0.26]) {
        addM(g, new THREE.CylinderGeometry(0.04, 0.03, 0.06, 8), mat(pal.terracotta), [px, 0.03, 0.44]);
        addM(g, new THREE.SphereGeometry(0.045, 7, 6), mat(pal.trees?.[2] || 0x82be63), [px, 0.09, 0.44]);
      }
    } else if (vIdx === 4) {
      // 5月 测地线天空穹顶 × 黄铜齿轮钟表飞轮
      addM(g, new THREE.SphereGeometry(0.52, seg(20, 8), seg(12, 5), 0, Math.PI * 2, 0, Math.PI / 2), glassMat(pal.skyBot, 0.62), [-0.14, 0.05, -0.06]);
      addM(g, new THREE.TorusGeometry(0.52, 0.022, 6, 20), mat(pal.brass, { metalness: 0.45 }), [-0.14, 0.05, -0.06], [Math.PI / 2, 0, 0]);
      addM(g, new THREE.CylinderGeometry(0.55, 0.56, 0.08, s), stoneWallMat, [-0.14, 0.04, -0.06]);
      addM(g, new THREE.SphereGeometry(0.11, 10, 8), mat(0xffe190, { emissive: 0xffad3b, emissiveIntensity: 0.96, glow: true }), [-0.14, 0.2, -0.06]);
      const wheel = new THREE.Group();
      wheel.position.set(0.4, 0.44, 0.12);
      addM(wheel, new THREE.TorusGeometry(0.3, 0.068, seg(10, 5), seg(18, 8)), mat(pal.terracotta), [0, 0, 0]);
      addM(wheel, new THREE.TorusGeometry(0.22, 0.028, 6, 16), mat(pal.brass, { metalness: 0.45 }), [0, 0, 0]);
      for (let i = 0; i < 3; i++) addM(wheel, new THREE.BoxGeometry(0.54, 0.048, 0.048), mat(pal.brass), [0, 0, 0], [0, 0, (i * Math.PI) / 3]);
      g.add(wheel);
      animators.push((t) => { wheel.rotation.z = t * 0.78; });
    } else if (vIdx === 5) {
      // 6月 海岸灯塔（夜航光束）× 蓝色渔舍船坞
      const lh = buildLighthouse(0.84, animators);
      lh.position.set(-0.22, 0, -0.14);
      g.add(lh);
      const bh = buildCottage(0.56, pal.roofBlue, animators, { awning: true, roofAwningMat: awningMatTeal });
      bh.position.set(0.24, 0, 0.16);
      bh.rotation.y = -0.3;
      g.add(bh);
      addM(g, new THREE.CylinderGeometry(0.13, 0.07, 0.06, 4), plankLightMat, [0.3, 0.03, -0.28], [0, Math.PI / 4, 0], [1.4, 1, 0.7]);
    } else if (vIdx === 6) {
      // 7月 三拱砖石高架桥 × 双节蒸汽小火车 + 田园小屋
      const vil = buildCottage(0.76, pal.terracotta, animators);
      vil.position.set(-0.22, 0, -0.24);
      g.add(vil);
      addM(g, new THREE.BoxGeometry(1.18, 0.11, 0.28), stoneWallMat, [0.14, 0.39, 0.27]);
      addSnow(g, new THREE.BoxGeometry(1.18, 0.025, 0.26), [0.14, 0.455, 0.27]);
      for (const vx of [-0.34, 0.0, 0.34, 0.64]) addM(g, new THREE.BoxGeometry(0.12, 0.38, 0.24), stoneWallMat, [vx, 0.19, 0.27]);
      const loco = new THREE.Group();
      loco.position.set(0.14, 0.45, 0.27);
      addM(loco, new THREE.CylinderGeometry(0.082, 0.082, 0.34, 10), mat(pal.terracotta), [-0.14, 0.1, 0], [0, 0, Math.PI / 2]);
      addM(loco, new THREE.BoxGeometry(0.2, 0.22, 0.18), mat(pal.brass), [0.08, 0.12, 0]);
      addM(loco, new THREE.BoxGeometry(0.1, 0.09, 0.12), windowMat(0.85), [0.08, 0.16, 0]);
      addM(loco, new THREE.BoxGeometry(0.26, 0.16, 0.18), mat(pal.stucco), [0.34, 0.09, 0]);
      addM(loco, new THREE.SphereGeometry(0.045, 6, 6), mat(pal.snow || 0xffffff, { transparent: true, opacity: 0.78 }), [-0.24, 0.26, 0]);
      g.add(loco);
      animators.push((t) => { loco.position.x = 0.12 + Math.sin(t * 0.9) * 0.24; });
      g.add(buildLushTree("pine", 0, 0.56).translateX(-0.48).translateZ(0.22));
    } else if (vIdx === 7) {
      // 8月 翻开立体书 × 悬吊三棱镜工作台 (Signature Centerpiece)
      addM(g, new THREE.BoxGeometry(0.96, 0.06, 0.62), mat(pal.wood), [-0.04, 0.03, -0.02]);
      addM(g, new THREE.BoxGeometry(0.42, 0.05, 0.54), mat(pal.stucco), [-0.26, 0.075, -0.02], [0, 0, 0.08]);
      addM(g, new THREE.BoxGeometry(0.42, 0.05, 0.54), mat(pal.stucco), [0.18, 0.075, -0.02], [0, 0, -0.08]);
      // Miniature pop-up pines & origami ridge standing inside the open book
      const bookPineA = buildLushTree("pine", 0, 0.44);
      bookPineA.position.set(-0.24, 0.08, -0.06);
      g.add(bookPineA);
      addM(g, new THREE.ConeGeometry(0.16, 0.24, 4), mat(pal.roofBlue), [0.16, 0.2, 0.04], [0, Math.PI / 4, 0]);
      addSnow(g, new THREE.ConeGeometry(0.11, 0.12, 4), [0.16, 0.26, 0.04], [0, Math.PI / 4, 0]);
      // Overhead brass arch + refractive prisms + warm studio bulb
      const mob = new THREE.Group();
      mob.position.set(-0.04, 0.68, -0.02);
      addM(mob, new THREE.TorusGeometry(0.42, 0.024, 8, seg(22, 9), Math.PI), mat(pal.brass, { metalness: 0.48 }), [0, 0, 0]);
      const pCols = [0xff8a7a, 0xffd56b, 0x6dd6c2, 0x8cb8ff];
      for (let i = 0; i < 4; i++) addM(mob, new THREE.OctahedronGeometry(0.085, 0), glassMat(pCols[i], 0.9), [(i - 1.5) * 0.22, -0.14 - (i % 2) * 0.1, 0]);
      g.add(mob);
      animators.push((t) => { mob.rotation.y = Math.sin(t * 0.9) * 0.28; });
      addM(g, new THREE.SphereGeometry(0.075, 8, 6), mat(0xffe190, { emissive: 0xffaa38, emissiveIntensity: 0.92, glow: true }), [0.38, 0.24, 0.24]);
    } else if (vIdx === 8) {
      // 9月 银杏书咖与露台黄铜望远镜
      const cafe = buildCottage(0.68, pal.roofBlue, animators, { awning: true, roofAwningMat: awningMatTeal });
      cafe.position.set(-0.2, 0, -0.18);
      g.add(cafe);
      // Mini bookcase display rack outside shop
      addM(g, new THREE.BoxGeometry(0.24, 0.22, 0.07), plankLightMat, [0.22, 0.11, -0.18]);
      addM(g, new THREE.BoxGeometry(0.05, 0.12, 0.06), mat(pal.terracotta), [0.17, 0.14, -0.17]);
      addM(g, new THREE.BoxGeometry(0.05, 0.14, 0.06), mat(pal.brass), [0.24, 0.15, -0.17]);
      // Round outdoor cafe table & striped parasol + brass telescope
      addM(g, new THREE.CylinderGeometry(0.14, 0.14, 0.03, 10), mat(pal.stucco), [0.24, 0.12, 0.2]);
      addM(g, new THREE.CylinderGeometry(0.018, 0.018, 0.36, 6), mat(pal.brass), [0.24, 0.24, 0.2]);
      addM(g, new THREE.ConeGeometry(0.24, 0.09, 10), awningMatWarm, [0.24, 0.44, 0.2]);
      addSnow(g, new THREE.ConeGeometry(0.22, 0.06, 10), [0.24, 0.47, 0.2]);
      addM(g, new THREE.CylinderGeometry(0.035, 0.025, 0.28, 8), mat(pal.brass), [-0.26, 0.24, 0.34], [0.65, 0, -0.45]);
      g.add(buildLushTree("puff", 3, 0.56).translateX(0.4).translateZ(-0.28));
    } else if (vIdx === 9) {
      // 10月 双栋手工作坊与空中灯串连廊
      const w1 = buildCottage(0.6, pal.terracotta, animators);
      w1.position.set(-0.3, 0, -0.12);
      const w2 = buildCottage(0.6, pal.roofBlue, animators);
      w2.position.set(0.3, 0, 0.14);
      g.add(w1, w2);
      addM(g, new THREE.BoxGeometry(0.58, 0.075, 0.17), plankLightMat, [0, 0.38, 0.01], [0, -0.4, 0]);
      addM(g, new THREE.BoxGeometry(0.58, 0.09, 0.03), trunkMat, [-0.03, 0.45, -0.06], [0, -0.4, 0]);
      addSnow(g, new THREE.BoxGeometry(0.56, 0.025, 0.15), [0, 0.43, 0.01], [0, -0.4, 0]);
      const fl = buildFlowerPatch(0.52, 2);
      fl.position.set(-0.22, 0.01, 0.38);
      g.add(fl);
    } else if (vIdx === 10) {
      // 11月 街角夜读小馆（透亮橱窗 + 自动贩卖机）× 纸箱探头小橘猫
      const c = buildCottage(0.68, pal.roofBlue, animators, { awning: true, roofAwningMat: awningMatWarm });
      c.position.set(-0.2, 0, -0.18);
      g.add(c);
      // Warm luminous corner vending machine + glowing street lantern
      addM(g, new THREE.BoxGeometry(0.16, 0.28, 0.12), windowMat(0.95), [0.34, 0.14, -0.16]);
      addM(g, new THREE.BoxGeometry(0.17, 0.04, 0.13), mat(pal.terracotta), [0.34, 0.29, -0.16]);
      addM(g, new THREE.CylinderGeometry(0.12, 0.14, 0.24, 12), mat(0xffe190, { emissive: 0xffa634, emissiveIntensity: 0.92, glow: true }), [0.38, 0.14, 0.24]);
      addM(g, new THREE.ConeGeometry(0.18, 0.12, 12), mat(pal.roofBlue), [0.38, 0.3, 0.24]);
      addSnow(g, new THREE.ConeGeometry(0.16, 0.08, 12), [0.38, 0.33, 0.24]);
      // Open cardboard box + peeking ginger kitten with ears & tail
      addM(g, new THREE.BoxGeometry(0.24, 0.13, 0.2), mat(pal.woodLight), [-0.04, 0.065, 0.34]);
      const catMat = mat(pal.terracottaAlt);
      addM(g, new THREE.SphereGeometry(0.072, 8, 8), catMat, [-0.04, 0.15, 0.35], [0, 0, 0], [1.15, 0.92, 0.95]);
      addM(g, new THREE.ConeGeometry(0.024, 0.048, 4), catMat, [-0.08, 0.22, 0.37]);
      addM(g, new THREE.ConeGeometry(0.024, 0.048, 4), catMat, [0.0, 0.22, 0.37]);
    } else if (vIdx === 11) {
      // 12月 雪夜竹林汤泉池 × 暖篝火木凳
      // Faceted slate hot-spring pool rim + glowing turquoise bath water + rising steam puffs
      addM(g, new THREE.CylinderGeometry(0.42, 0.48, 0.12, 8), stoneWallMat, [0, 0.06, 0]);
      addSnow(g, new THREE.TorusGeometry(0.41, 0.055, 6, 10), [0, 0.13, 0], [Math.PI / 2, 0, 0]);
      addM(g, new THREE.CylinderGeometry(0.32, 0.32, 0.05, 8), mat(pal.riverHex, { roughness: 0.1, emissive: 0x329fa8, emissiveIntensity: 0.35, glow: true, wet: true }), [0, 0.1, 0]);
      const steamPuffs = [0, 1, 2].map((si) => {
        const sp = addM(g, new THREE.SphereGeometry(0.052, 7, 6), mat(pal.snow || 0xffffff, { transparent: true, opacity: 0.58 }), [Math.cos(si * 2) * 0.12, 0.22, Math.sin(si * 2) * 0.12]);
        animators.push((t) => {
          const ph = (t * 0.5 + si * 0.33) % 1;
          sp.position.y = 0.16 + ph * 0.36;
          sp.scale.setScalar(0.65 + Math.sin(ph * Math.PI) * 0.65);
        });
        return sp;
      });
      const fl = addM(g, new THREE.ConeGeometry(0.11, 0.24, 6), mat(0xff8a3e, { emissive: 0xff5a22, emissiveIntensity: 0.96, glow: true }), [0.38, 0.12, 0.34]);
      animators.push((t) => { fl.scale.y = 0.88 + Math.sin(t * 6.5) * 0.18; });
      const lan = buildStoneLantern(0.74);
      lan.position.set(-0.42, 0, 0.32);
      g.add(lan);
      g.add(buildLushTree("pine", 0, 0.66).translateX(-0.38).translateZ(-0.28));
      g.add(buildLushTree("pine", 1, 0.6).translateX(0.38).translateZ(-0.26));
    } else if (vIdx === 12) {
      // 来年序章：98° 复古行李箱微缩湾 × 旋转黄铜浑天仪 × 菱形风筝
      const leatherM = mat(pal.soilHex, { roughness: 0.64 });
      addM(g, new THREE.BoxGeometry(0.92, 0.1, 0.66), leatherM, [-0.04, 0.05, 0.02]);
      addM(g, new THREE.BoxGeometry(0.92, 0.38, 0.07), leatherM, [-0.04, 0.25, -0.3], [-0.14, 0, 0]);
      for (const sx of [-0.28, 0.2]) addM(g, new THREE.BoxGeometry(0.06, 0.1, 0.68), mat(pal.brass, { metalness: 0.42 }), [sx, 0.06, 0.02]);
      const orrery = new THREE.Group();
      orrery.position.set(-0.08, 0.38, 0.02);
      const bMat = mat(pal.brass, { metalness: 0.52 });
      const r1 = addM(orrery, new THREE.TorusGeometry(0.24, 0.018, 7, 18), bMat, [0, 0, 0]);
      const r2 = addM(orrery, new THREE.TorusGeometry(0.18, 0.016, 7, 18), bMat, [0, 0, 0], [Math.PI / 3, 0.4, 0]);
      addM(orrery, new THREE.SphereGeometry(0.075, 10, 8), mat(0xffe190, { emissive: 0xffaa38, emissiveIntensity: 0.92, glow: true }), [0, 0, 0]);
      g.add(orrery);
      animators.push((t) => { r1.rotation.y = t * 0.55; r2.rotation.x = t * 0.42; });
      addM(g, new THREE.BoxGeometry(0.13, 0.2, 0.11), mat(pal.terracotta), [0.34, 0.17, 0.22]);
      const k = buildKite(0.52);
      k.position.set(0.32, 0.72, 0.06);
      g.add(k);
      animators.push((t) => { k.position.y = 0.72 + Math.sin(t * 2.1) * 0.06; });
    } else if (vIdx === 13) {
      // 小橘猫雨棚小院：木棚檐 + 爬架 + 食盆 + 摇尾橘猫 + 自行车
      for (const px of [-0.36, 0.18]) for (const pz of [-0.26, 0.12]) {
        addM(g, new THREE.CylinderGeometry(0.025, 0.025, 0.42, 6), trunkMat, [px, 0.21, pz]);
      }
      addM(g, new THREE.BoxGeometry(0.68, 0.04, 0.48), awningMatWarm, [-0.09, 0.44, -0.07], [0.16, 0, 0]);
      addSnow(g, new THREE.BoxGeometry(0.66, 0.024, 0.44), [-0.09, 0.47, -0.07], [0.16, 0, 0]);
      addM(g, new THREE.BoxGeometry(0.22, 0.12, 0.18), plankLightMat, [-0.2, 0.06, -0.1]);
      addM(g, new THREE.CylinderGeometry(0.08, 0.08, 0.03, 8), mat(pal.brass), [0.06, 0.22, -0.1]);
      addM(g, new THREE.CylinderGeometry(0.025, 0.025, 0.22, 6), plankLightMat, [0.06, 0.11, -0.1]);
      const cat = buildTinyCat(1.22, pal.terracottaAlt);
      cat.position.set(-0.08, 0.01, 0.24);
      cat.rotation.y = 0.35;
      g.add(cat);
      if (Array.isArray(animators) && cat.userData.tail) {
        const tl = cat.userData.tail;
        animators.push((t) => { tl.rotation.z = Math.sin(t * 3.4) * 0.28; });
      }
      const bike = buildBicycle(0.95, pal.roofBlue);
      bike.position.set(0.32, 0.01, -0.06);
      bike.rotation.y = -0.5;
      g.add(bike);
    } else if (vIdx === 14) {
      // 阳台老友火锅露台：木凉棚灯串 + 滚烫红汤铜锅（飘热气）+ 4 张小圆凳
      addM(g, new THREE.BoxGeometry(0.84, 0.06, 0.68), plankLightMat, [0, 0.03, 0]);
      for (const px of [-0.36, 0.36]) for (const pz of [-0.28, 0.28]) {
        addM(g, new THREE.CylinderGeometry(0.026, 0.026, 0.56, 6), trunkMat, [px, 0.29, pz]);
      }
      addM(g, new THREE.BoxGeometry(0.82, 0.03, 0.64), trunkMat, [0, 0.57, 0]);
      addSnow(g, new THREE.BoxGeometry(0.8, 0.022, 0.62), [0, 0.595, 0]);
      for (let bi = -2; bi <= 2; bi++) {
        addM(g, new THREE.SphereGeometry(0.026, 6, 5), mat(0xffe188, { emissive: 0xffa838, emissiveIntensity: 0.94, glow: true }), [bi * 0.15, 0.54, 0.28]);
      }
      addM(g, new THREE.CylinderGeometry(0.24, 0.22, 0.03, 12), mat(pal.stucco), [0, 0.19, 0]);
      addM(g, new THREE.CylinderGeometry(0.04, 0.05, 0.14, 8), trunkMat, [0, 0.11, 0]);
      addM(g, new THREE.CylinderGeometry(0.11, 0.09, 0.07, 10), mat(pal.brass, { metalness: 0.45 }), [0, 0.24, 0]);
      addM(g, new THREE.CylinderGeometry(0.085, 0.085, 0.02, 10), mat(0xff6b38, { emissive: 0xff4518, emissiveIntensity: 0.85, glow: true }), [0, 0.275, 0]);
      for (let st = 0; st < 4; st++) {
        const sa = (st * Math.PI) / 2 + Math.PI / 4;
        addM(g, new THREE.CylinderGeometry(0.052, 0.048, 0.09, 8), mat(st % 2 === 0 ? pal.terracotta : pal.roofBlue), [Math.cos(sa) * 0.28, 0.08, Math.sin(sa) * 0.26]);
      }
      [0, 1].forEach((si) => {
        const sp = addM(g, new THREE.SphereGeometry(0.038, 6, 5), mat(pal.snow || 0xffffff, { transparent: true, opacity: 0.55 }), [si * 0.04 - 0.02, 0.34, 0]);
        animators.push((t) => {
          const ph = (t * 0.65 + si * 0.5) % 1;
          sp.position.y = 0.3 + ph * 0.22;
          sp.scale.setScalar(0.6 + Math.sin(ph * Math.PI) * 0.65);
        });
      });
    } else if (vIdx === 15) {
      // 巷口早市花车亭：木栏花摊 + 条纹遮阳棚 + 彩色鲜花推车
      const shop = buildCottage(0.56, pal.terracottaAlt, animators, { awning: true, roofAwningMat: awningMatWarm });
      shop.position.set(-0.22, 0, -0.18);
      g.add(shop);
      addM(g, new THREE.BoxGeometry(0.48, 0.06, 0.28), plankLightMat, [0.22, 0.14, 0.14]);
      for (const wx of [0.06, 0.38]) {
        addM(g, new THREE.CylinderGeometry(0.06, 0.06, 0.02, 10), mat(pal.wood), [wx, 0.07, 0.29], [Math.PI / 2, 0, 0]);
      }
      [pal.terracotta, pal.brass, pal.terracottaAlt, 0xf2a7b8].forEach((fc, fi) => {
        addM(g, new THREE.CylinderGeometry(0.045, 0.036, 0.06, 7), mat(pal.stucco), [0.08 + fi * 0.095, 0.19, 0.14]);
        addM(g, new THREE.SphereGeometry(0.052, 7, 6), mat(fc), [0.08 + fi * 0.095, 0.24, 0.14]);
      });
      const fl = buildFlowerPatch(0.68, 4);
      fl.position.set(-0.24, 0.01, 0.34);
      g.add(fl);
    } else if (vIdx === 16) {
      // 山野露营暖火营地：发光三角帐篷 + 石圈营火 + 木长椅 + 望远镜
      const tent = buildCampTent(0.95, pal.terracottaAlt);
      tent.position.set(-0.18, 0, -0.12);
      tent.rotation.y = 0.25;
      g.add(tent);
      for (let rs = 0; rs < 6; rs++) {
        const ra = (rs / 6) * Math.PI * 2;
        addM(g, new THREE.DodecahedronGeometry(0.042, 0), stoneWallMat, [0.26 + Math.cos(ra) * 0.11, 0.03, 0.18 + Math.sin(ra) * 0.11]);
      }
      const flame = addM(g, new THREE.ConeGeometry(0.08, 0.2, 6), mat(0xff8e3c, { emissive: 0xff5a22, emissiveIntensity: 0.96, glow: true }), [0.26, 0.11, 0.18]);
      animators.push((t) => { flame.scale.y = 0.85 + Math.sin(t * 6.8) * 0.2; });
      const bench = buildRiverBench(0.86);
      bench.position.set(0.24, 0.01, -0.18);
      bench.rotation.y = -0.35;
      g.add(bench);
      g.add(buildLushTree("pine", 0, 0.58).translateX(0.42).translateZ(-0.28));
    } else if (vIdx === 17) {
      // 麦香酸面包烤房：暖红砖窑烤炉 + 咖啡桌面包篮 + 双层檐廊
      const bak = buildCottage(0.66, pal.terracotta, animators, { awning: true, roofAwningMat: awningMatWarm });
      bak.position.set(-0.2, 0, -0.16);
      g.add(bak);
      addM(g, new THREE.CylinderGeometry(0.18, 0.2, 0.2, 8), stoneWallMat, [0.3, 0.1, -0.12]);
      addM(g, new THREE.SphereGeometry(0.17, 8, 6, 0, Math.PI * 2, 0, Math.PI * 0.55), mat(pal.soilHex), [0.3, 0.19, -0.12]);
      addM(g, new THREE.BoxGeometry(0.1, 0.08, 0.04), mat(0xff9942, { emissive: 0xff6220, emissiveIntensity: 0.95, glow: true }), [0.3, 0.18, 0.04]);
      addM(g, new THREE.CylinderGeometry(0.15, 0.15, 0.025, 10), mat(pal.stucco), [0.24, 0.13, 0.26]);
      addM(g, new THREE.CylinderGeometry(0.02, 0.02, 0.13, 6), trunkMat, [0.24, 0.065, 0.26]);
      addM(g, new THREE.SphereGeometry(0.055, 7, 6), mat(0xd88e42), [0.22, 0.16, 0.26], [0, 0, 0], [1.25, 0.72, 0.92]);
      addM(g, new THREE.CylinderGeometry(0.022, 0.02, 0.048, 8), mat(pal.roofBlue), [0.31, 0.165, 0.24]);
    } else {
      // vIdx === 18: 未启动状态·静谧石垒界碑与野花草坡（待筑景）
      addM(g, new THREE.DodecahedronGeometry(0.16, 0), stoneWallMat, [-0.08, 0.07, -0.05], [0, 0.4, 0], [1.2, 0.55, 1.0]);
      addM(g, new THREE.DodecahedronGeometry(0.11, 0), mat(pal.rockBlue, { flatShading: true }), [-0.07, 0.15, -0.04], [0.2, 0.9, 0], [1, 0.65, 0.9]);
      addM(g, new THREE.DodecahedronGeometry(0.065, 0), mat(pal.stucco, { flatShading: true }), [-0.07, 0.22, -0.04]);
      addM(g, new THREE.CylinderGeometry(0.018, 0.02, 0.28, 6), trunkMat, [0.22, 0.14, 0.08]);
      addM(g, new THREE.BoxGeometry(0.18, 0.07, 0.024), plankLightMat, [0.25, 0.24, 0.08], [0, -0.18, 0]);
      const fl = buildFlowerPatch(0.72, 1);
      fl.position.set(0.06, 0.01, 0.24);
      g.add(fl);
      addSnow(g, new THREE.SphereGeometry(0.14, 7, 5, 0, Math.PI * 2, 0, Math.PI * 0.4), [-0.07, 0.19, -0.04]);
    }
    return g;
  }

  /* ====================================================================== */
  /* CONTENT-TO-3D PERSONAL ISLAND COMPILER & SHARED ISLAND SCULPTOR       */
  /* ====================================================================== */
  function inferStationArchetypeAndActor(text = "", vessel = "", monthNum = 8, seed = 0) {
    const raw = `${text} ${vessel}`.trim();
    if (/猫|橘猫|宠物|狗/.test(raw)) {
      return { archetype: 13, actor: { pose: "pet", propKind: "none", hatKind: "bun" }, extra: "cat" };
    }
    if (/火锅|热饭|烤肉|吃|聚餐|晚饭|汤|夜宵|馄饨|做饭|灶台/.test(raw)) {
      return { archetype: 14, actor: { pose: "sit", propKind: "mug", hatKind: "beret" }, extra: "friends" };
    }
    if (/花|玫瑰|早市|新芽|植物|盆栽|公园|花园|开花/.test(raw)) {
      return { archetype: 15, actor: { pose: "wave", propKind: "flowers", hatKind: "sunhat" }, extra: "flowers" };
    }
    if (/露营|帐篷|篝火|野餐|山野|草地|徒步|夜空|星空/.test(raw)) {
      return { archetype: 16, actor: { pose: "sit", propKind: "mug", hatKind: "beanie" }, extra: "camp" };
    }
    if (/面包|烘焙|面团|烤箱|咖啡|吐司|甜品|早餐|豆浆/.test(raw)) {
      return { archetype: 17, actor: { pose: "wave", propKind: "basket", hatKind: "beret" }, extra: "bakery" };
    }
    if (/火车|高铁|慢车|站台|远行|机票|旅|机场|出差|自驾|车窗/.test(raw)) {
      return { archetype: 6, actor: { pose: "walk", propKind: "camera", hatKind: "cap", hasBackpack: true }, extra: "travel" };
    }
    if (/木工|方凳|手作|工坊|工具|改装|整理/.test(raw)) {
      return { archetype: 9, actor: { pose: "wave", propKind: "none", hatKind: "cap" }, extra: "craft" };
    }
    if (/代码|项目|上线|飞轮|系统|工作|复盘|工具|棱镜|表格/.test(raw)) {
      const a = (seed + monthNum) % 2 === 0 ? 4 : 7;
      return { archetype: a, actor: { pose: "walk", propKind: "book", hatKind: "beret" }, extra: "studio" };
    }
    if (/书|读|写生|画|展|电影|手账|日记|信/.test(raw)) {
      return { archetype: monthNum % 2 === 0 ? 8 : 10, actor: { pose: "walk", propKind: "book", hatKind: "beret" }, extra: "bench" };
    }
    if (/海|岛|船|泳|浪|湖|溪|河|潜水/.test(raw)) {
      return { archetype: 5, actor: { pose: "sit", propKind: "fishing", hatKind: "sunhat" }, extra: "water" };
    }
    if (/温泉|睡|熬夜|减法|停掉|放弃|休息|散步|晚风/.test(raw)) {
      return { archetype: 11, actor: { pose: "sit", propKind: "mug", hatKind: "beanie" }, extra: "rest" };
    }
    if (/骑车|跑步|单车|运动|羽球|网球|健身/.test(raw)) {
      return { archetype: 2, actor: { pose: "walk", propKind: "camera", hatKind: "cap" }, extra: "bike" };
    }
    if (monthNum === 13 || /打算|明年|习惯|开关|罗盘/.test(raw)) {
      return { archetype: 12, actor: { pose: "wave", propKind: "lantern", hatKind: "beanie" }, extra: "outlook" };
    }
    const basePool = [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 13, 14, 15, 16, 17];
    const picked = basePool[Math.abs(hashTextSeed(`${raw}:${monthNum}:${seed}`)) % basePool.length];
    return { archetype: picked, actor: { pose: "wave", propKind: monthNum % 2 === 0 ? "lantern" : "flowers", hatKind: "sunhat" }, extra: "none" };
  }

  function compilePersonalIslandSpec(reviewData = {}, fallbackIdx = 0) {
    const nickname = String(reviewData.nickname || "我").trim() || "我";
    const ownerId = String(reviewData.ownerId || reviewData.id || `member-${fallbackIdx}`);
    const talisman = String(reviewData.talisman || "").trim();
    const rawCards = Array.isArray(reviewData.cards) ? reviewData.cards : [];
    const rawClues = Array.isArray(reviewData.clues) ? reviewData.clues : [];
    const months = Array.isArray(reviewData.months) && reviewData.months.length >= 13
      ? reviewData.months
      : Array.from({ length: 13 }, (_, i) => ({ month: i + 1, energy: 7 }));

    const allItems = [];
    rawCards.forEach((c, ci) => {
      if (!c) return;
      const mo = clamp(Math.round(Number(c.month) || ((ci % 12) + 1)), 1, 13);
      allItems.push({
        month: mo,
        title: String(c.title || ""),
        text: String(c.quote || c.text || ""),
        vessel: String(c.vessel || "")
      });
    });
    rawClues.forEach((cl, ci) => {
      if (!cl) return;
      const txt = typeof cl === "string" ? cl : `${cl.title || ""} ${cl.text || ""}`;
      if (!txt.trim()) return;
      const mo = clamp(Math.round(Number(cl.month) || [3, 5, 7, 9, 11, 13][ci % 6]), 1, 13);
      allItems.push({ month: mo, title: String(cl.title || ""), text: txt, vessel: String(cl.vessel || "") });
    });

    const submittedCount = Number(reviewData.submittedCount || 0);
    const hasContent = allItems.length > 0;
    const isTrulyBlank = Boolean(reviewData.isBlank) && !hasContent && submittedCount <= 0;
    const sigSource = [
      ownerId,
      nickname,
      isTrulyBlank ? "BLANK" : "ACTIVE",
      talisman,
      String(submittedCount),
      ...allItems.map((x) => `${x.month}:${x.title.slice(0, 12)}:${x.text.slice(0, 24)}`)
    ].join("|");
    const seed = hashTextSeed(sigSource);

    // Distinct geography & river curve per user!
    const riverShape = isTrulyBlank
      ? { phase: 0.08, amp1: 1.56, freq1: 0.42, amp2: 0.3, freq2: 0.22, widthBase: 0.7 }
      : {
          phase: ((seed % 180) / 180 - 0.5) * 1.65,
          amp1: 1.24 + ((seed >>> 4) % 44) / 100,
          freq1: 0.37 + ((seed >>> 9) % 10) * 0.011,
          amp2: 0.24 + ((seed >>> 13) % 34) / 100,
          freq2: 0.2 + ((seed >>> 17) % 6) * 0.015,
          widthBase: 0.66 + ((seed >>> 20) % 14) / 100
        };
    const riverEval = createRiverEvaluator(riverShape);
    const hillProfile = {
      seedA: isTrulyBlank ? 0.5 : ((seed >>> 6) % 100) / 100,
      seedB: isTrulyBlank ? 0.4 : ((seed >>> 12) % 100) / 100,
      treeShift: isTrulyBlank ? 0 : (seed % 7)
    };

    const byMonth = Array.from({ length: 13 }, () => []);
    allItems.forEach((it) => {
      const idx = clamp((Number(it.month) || 8) - 1, 0, 12);
      byMonth[idx].push(it);
    });

    const usedArchetypes = new Set();
    const stations = [];
    const filledMonthCount = byMonth.filter((arr) => arr.length > 0).length;
    const blindSeatSeedMode = !hasContent && submittedCount > 0;
    const forceFull = Boolean(reviewData.forceFullIsland);

    for (let i = 0; i < 13; i++) {
      const u = i / 12;
      const x = -7.1 + u * 14.2;
      const rz = riverEval.centerZ(x);
      const side = i % 2 === 0 ? -1 : 1;
      const zShift = 1.84 + (((i * 7 + (seed % 5)) % 3) * 0.2);
      const z = clamp(rz + side * zShift, -4.15, 4.15);
      const bucket = byMonth[i];
      let archetype = 18;
      let populated = false;
      let actor = null;
      let extra = "none";

      if (isTrulyBlank) {
        // Blank review: only 3 gentle starter landmarks, rest are peaceful natural stone cairns
        if (i === 0) { archetype = 0; populated = true; actor = { pose: "wave", propKind: "lantern", hatKind: "beret" }; }
        else if (i === 6) { archetype = 1; populated = true; actor = { pose: "sit", propKind: "fishing", hatKind: "sunhat" }; }
        else if (i === 12) { archetype = 12; populated = true; actor = { pose: "wave", propKind: "camera", hatKind: "beanie" }; }
        else { archetype = 18; populated = false; }
      } else if (bucket.length > 0) {
        const joinedTxt = bucket.map((b) => `${b.title} ${b.text}`).join(" ");
        const firstVessel = bucket[0]?.vessel || "";
        const inf = inferStationArchetypeAndActor(joinedTxt, firstVessel, i + 1, seed + i * 17);
        archetype = inf.archetype;
        // Avoid accidental consecutive duplicates if multiple cards match same default
        if (usedArchetypes.has(archetype) && bucket.length === 1 && !/猫|火锅|面包|花|露营/.test(joinedTxt)) {
          archetype = (archetype + i + (seed % 5) + 1) % 18;
        }
        usedArchetypes.add(archetype);
        populated = true;
        actor = inf.actor;
        extra = bucket.length >= 2 && inf.extra === "none" ? (i % 2 === 0 ? "bike" : "bench") : inf.extra;
      } else if (forceFull || blindSeatSeedMode || filledMonthCount >= 5) {
        // Dense review or sealed blind member: fill remaining stations with personalized seeded variety
        const candidatePool = [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15, 16, 17];
        let pick = candidatePool[(seed + i * 5 + fallbackIdx * 3) % candidatePool.length];
        if (i === 12) pick = /画|花|春|芽/.test(talisman) ? 15 : /灯|火|夜|星/.test(talisman) ? 16 : 12;
        if (usedArchetypes.has(pick)) pick = candidatePool[(pick + i + 3) % candidatePool.length];
        usedArchetypes.add(pick);
        archetype = pick;
        populated = true;
        actor = {
          pose: i % 3 === 0 ? "sit" : "wave",
          propKind: ["lantern", "flowers", "book", "mug", "camera"][(seed + i) % 5],
          hatKind: ["beret", "sunhat", "beanie", "cap", "bun"][(seed + i) % 5]
        };
      } else {
        // Early progressive stage (1..4 clues entered): keep untouched months calm (cairns) so new clues visibly sprout buildings!
        if (i === 0) { archetype = 0; populated = true; }
        else if (i === 12 && (allItems.some((x) => x.month === 13) || talisman)) {
          archetype = 12; populated = true; actor = { pose: "wave", propKind: "lantern", hatKind: "beanie" };
        } else {
          archetype = 18; populated = false;
        }
      }

      stations.push({
        idx: i,
        x,
        z,
        energy: Number(months[i]?.energy || 7),
        archetype,
        populated,
        cardCount: bucket.length,
        actor,
        extra
      });
    }

    const customLandmarkCount = stations.filter((s) => s.populated && s.archetype !== 18).length;
    return {
      sig: sigSource,
      seed,
      ownerId,
      nickname,
      isTrulyBlank,
      hasContent,
      cardCount: rawCards.length,
      clueCount: rawClues.length,
      customLandmarkCount,
      riverShape,
      riverEval,
      hillProfile,
      stations
    };
  }

  function buildSculptedValleyIsland(THREE, P, pal, spec, opts = {}) {
    const detail = opts.detail || "hero";
    const isHero = detail === "hero";
    const coast = opts.coast;
    const plaza = coast && opts.buildSquare;
    const squareIndex = plaza ? 2 : 3;
    const animators = opts.animators || [];
    const pickTargets = opts.pickTargets || [];
    const nightLights = opts.nightLights || [];
    const nodeTagKey = opts.nodeTagKey || "monthIndex";
    const nodeTagFixed = opts.nodeTagValue;
    const isLowPoly = opts.style === "lowpoly";
    const {
      mat, addM, addSnow, regWet, foliageGeoms,
      buildLushTree, buildBridge, buildWoodenPier, buildTinySheep, buildTinyCat,
      buildBicycle, buildRiverBench, buildMiniPerson, buildLotusCluster, buildBoat,
      buildOrigamiCrane, buildKite, buildFlowerPatch, buildWaterwheel, buildPathLamp
    } = P;

    const grp = new THREE.Group();
    const { riverEval, hillProfile, stations, seed, isTrulyBlank } = spec;
    const riverCenterZFn = riverEval.centerZ;
    const riverHalfWFn = riverEval.halfWidth;

    const stationList = isHero
      ? stations
      : (() => {
          const cardIdxs = stations.filter((s) => s.cardCount > 0).map((s) => s.idx);
          const fillerIdxs = [0, 2, 4, 6, 8, 10, 12];
          const picked = [];
          for (const ci of cardIdxs) {
            if (!picked.includes(ci) && picked.length < 7) picked.push(ci);
          }
          for (const fi of fillerIdxs) {
            if (!picked.includes(fi) && picked.length < 7) picked.push(fi);
          }
          for (let i = 0; i < stations.length && picked.length < 7; i++) {
            if (!picked.includes(i)) picked.push(i);
          }
          picked.sort((a, b) => a - b);
          return picked.map((sIdx, k) => {
            const st = stations[sIdx] || stations[k % stations.length];
            const u = picked.length > 1 ? k / (picked.length - 1) : 0.5;
            const x = -6.35 + u * 12.7;
            const rz = riverCenterZFn(x);
            const side = k % 2 === 0 ? -1 : 1;
            const z = clamp(rz + side * (1.84 + (k % 2) * 0.28), -3.9, 3.9);
            return { ...st, idx: sIdx, x, z };
          });
        })();

    const riverPts = [];
    const rSamples = isHero ? 200 : 88;
    for (let i = 0; i <= rSamples; i++) {
      const x = -9.4 + (i / rSamples) * 18.8;
      riverPts.push([x, riverCenterZFn(x), riverHalfWFn(x)]);
    }
    function minRiverInfo(px, pz) {
      let bestD = 999, bestW = 0.72;
      const approxIdx = Math.round(((px + 9.4) / 18.8) * rSamples);
      const win = isHero ? 18 : 10;
      const lo = Math.max(0, approxIdx - win), hi = Math.min(rSamples, approxIdx + win);
      for (let i = lo; i <= hi; i++) {
        const dx = px - riverPts[i][0], dz = pz - riverPts[i][1];
        const d = Math.hypot(dx, dz);
        if (d < bestD) { bestD = d; bestW = riverPts[i][2]; }
      }
      return { dist: bestD, halfW: bestW };
    }

    function terrainHeightAt(px, pz) {
      const { dist, halfW } = minRiverInfo(px, pz);
      let h = 0.08;
      if (dist < halfW) {
        const u = dist / halfW;
        h = -0.46 * (1 - u * u);
      } else if (dist < halfW + 0.48) {
        const u = (dist - halfW) / 0.48;
        h = smoothstep(0, 1, u) * 0.14;
      } else {
        const sn = superNorm(px, pz);
        const rimHill = smoothstep(0.32, 0.92, sn) * 0.58;
        const n1 = Math.sin(px * (0.42 + hillProfile.seedA * 0.14) + hillProfile.seedA * 3.1) *
          Math.cos(pz * (0.56 + hillProfile.seedB * 0.16) - hillProfile.seedB * 2.2) * 0.22;
        const leftHigh = hillProfile.seedA > 0.5 ? -3.2 : -4.4;
        const rightHigh = hillProfile.seedB > 0.5 ? 3.8 : 4.6;
        const cornerPeak = (px < leftHigh && pz < -0.9 ? (0.48 + hillProfile.seedA * 0.22) * smoothstep(leftHigh, -7.8, px) : 0) +
          (px > rightHigh && pz < -1.2 ? (0.38 + hillProfile.seedB * 0.2) * smoothstep(rightHigh, 8.2, px) : 0);
        h = 0.14 + Math.max(0, rimHill + n1 + cornerPeak) * smoothstep(halfW + 0.35, halfW + 1.4, dist);
      }
      if (coast && dist > halfW) {
        const mountain = smoothstep(.4,4.6,-pz) * (1.15+.77*Math.cos(px*.8+seed%17));
        h += smoothstep(halfW,halfW+1.5,dist)*(mountain + .16*Math.cos(px*1.5+pz*.9));
      }
      for (const st of stationList) {
        const d = Math.hypot(px - st.x, pz - st.z);
        if (d < 1.15) {
          const padLevel = 0.14 + (st.energy - 5) * 0.032 + (st.populated ? 0.05 : 0)
            + (coast ? Math.max(.1,-st.z*.31) : 0);
          const blend = 1 - smoothstep(0.68, 1.15, d);
          h = h * (1 - blend) + padLevel * blend;
        }
      }
      return h;
    }

    function tagPick(mesh, stIdx) {
      if (!mesh) return;
      mesh.userData[nodeTagKey] = nodeTagFixed !== undefined ? nodeTagFixed : stIdx;
      pickTargets.push(mesh);
    }

    // Contact shadow floor under hero island
    if (isHero) {
      const floorGeo = new THREE.PlaneGeometry(24, 15.5);
      const floorMat = new THREE.MeshBasicMaterial({ map: makeShadowFloorTexture(THREE), transparent: true, depthWrite: false });
      const floorMesh = new THREE.Mesh(floorGeo, floorMat);
      floorMesh.rotation.x = -Math.PI / 2;
      floorMesh.position.y = -1.26;
      grp.add(floorMesh);

      for (const stIdx of [4, 10]) {
        const stPt = stationList[stIdx];
        if (stPt) {
          const pl = new THREE.PointLight(0xffb45c, 0, 9.5, 1.6);
          pl.position.set(stPt.x, 1.45, stPt.z);
          grp.add(pl);
          nightLights.push({ light: pl, baseIntensity: 1.55 });
        }
      }
    }

    // AO shadow attractors + lush trees avoiding river & stations
    const aoSpots = stationList.map((st) => ({ x: st.x, z: st.z, r: 0.95 }));
    const targetTreeCount = isHero ? 68 : coast ? 46 : 34;
    const maxTreeTries = isHero ? 190 : coast ? 337 : 120;
    const treeSpawns = [];
    for (let tIdx = 0; tIdx < maxTreeTries && treeSpawns.length < targetTreeCount; tIdx++) {
      const a1 = ((tIdx * 73 + 19 + (seed % 47)) % maxTreeTries) / maxTreeTries;
      const a2 = ((tIdx * 47 + 83 + (seed % 31)) % maxTreeTries) / maxTreeTries;
      const tx = -8.1 + a1 * 16.2;
      const tz = -4.8 + a2 * 9.6;
      if (superNorm(tx, tz) > (coast ? .78 * coast(tx, tz) ** 4 : .86)) continue;
      const { dist, halfW } = minRiverInfo(tx, tz);
      if (dist < halfW + 0.56) continue;
      if (stationList.some((s,index) => Math.hypot(tx - s.x, tz - s.z) < (plaza && index===squareIndex?2.1:1.15))) continue;
      if (treeSpawns.some((tr) => Math.hypot(tx - tr.x, tz - tr.z) < (isHero ? 0.64 : 0.78))) continue;
      const kind = (tIdx + hillProfile.treeShift) % 5 === 0 ? "pine" : (tIdx + hillProfile.treeShift) % 7 === 0 ? "cypress" : "puff";
      treeSpawns.push({ x: tx, z: tz, kind, colorIdx: tIdx + hillProfile.treeShift, scale: (isHero ? 0.72 : 0.78) + (tIdx % 4) * 0.13 });
      aoSpots.push({ x: tx, z: tz, r: 0.42 });
    }

    // Top superellipse continuous sculpted terrain mesh
    const NX = isHero ? 176 : 68;
    const NZ = isHero ? 110 : 42;
    const positions = [], colors = [], indices = [];
    for (let iz = 0; iz <= NZ; iz++) {
      const nz = (iz / NZ) * 2 - 1;
      for (let ix = 0; ix <= NX; ix++) {
        const nx = (ix / NX) * 2 - 1;
        let [px, pz] = mapGridToSuperellipse(nx, nz);
        if (coast) {
          const r = Math.max(Math.abs(nx),Math.abs(nz));
          const adjust = r ? r * coast(px,pz) / Math.pow(superNorm(px,pz),.25) : 1;
          px *= adjust; pz *= adjust;
        }
        let py = terrainHeightAt(px, pz);
        if (py > 0.36) {
          const stepped = Math.floor((py - 0.36) * 5.2) / 5.2 + 0.36;
          py = py * 0.72 + stepped * 0.28;
        }
        positions.push(px, py, pz);
        const { dist, halfW } = minRiverInfo(px, pz);
        let col;
        if (dist < halfW - 0.04) {
          col = mix3(pal.riverBed, pal.bankSand, smoothstep(halfW * 0.35, halfW - 0.04, dist));
        } else if (dist < halfW + 0.42) {
          col = mix3(pal.bankSand, pal.meadowHi, smoothstep(halfW - 0.04, halfW + 0.42, dist));
        } else {
          const hBlend = smoothstep(0.15, 0.92, py);
          col = mix3(pal.meadowHi, pal.meadowLo, hBlend * 0.8);
          if (py > 0.75) col = mix3(col, pal.hillPeak, smoothstep(0.75, 1.35, py));
        }
        let ao = 1.0;
        if (dist >= halfW - 0.05 && dist < halfW + 0.32) ao *= 0.88;
        for (const sp of aoSpots) {
          const d = Math.hypot(px - sp.x, pz - sp.z);
          if (d < sp.r) ao = Math.min(ao, 0.72 + 0.28 * (d / sp.r));
        }
        if (coast) ao *= .81+.065*Math.sin(px*2+pz)+.065*Math.sin(px*3-pz*5);
        colors.push(col[0] * ao, col[1] * ao, col[2] * ao);
      }
    }
    for (let iz = 0; iz < NZ; iz++) {
      for (let ix = 0; ix < NX; ix++) {
        const a = iz * (NX + 1) + ix, b = a + 1, c = a + (NX + 1), d = c + 1;
        indices.push(a, c, b, b, c, d);
      }
    }
    const terrGeo = new THREE.BufferGeometry();
    terrGeo.setAttribute("position", new THREE.Float32BufferAttribute(positions, 3));
    terrGeo.setAttribute("color", new THREE.Float32BufferAttribute(colors, 3));
    terrGeo.setIndex(indices);
    terrGeo.computeVertexNormals();
    const terrMesh = new THREE.Mesh(
      terrGeo,
      regWet(new THREE.MeshStandardMaterial({ vertexColors: true, roughness: isLowPoly ? 0.78 : 0.62, metalness: 0.02, flatShading: isLowPoly }))
    );
    if (coast) terrMesh.userData.lawn = true;
    terrMesh.receiveShadow = true;
    terrMesh.castShadow = true;
    if (!isHero && nodeTagFixed !== undefined) tagPick(terrMesh, 0);
    grp.add(terrMesh);

    // 3-Band Geological Cutaway Skirt
    const rimSteps = isHero ? 152 : 76;
    const skirtPts = [];
    for (let i = 0; i <= rimSteps; i++) {
      const t = (i / rimSteps) * Math.PI * 2;
      const cs = Math.cos(t), sn = Math.sin(t);
      const r = Math.pow(Math.pow(Math.abs(cs) / ISLAND_RX, 4) + Math.pow(Math.abs(sn) / ISLAND_RZ, 4), -0.25);
      const f = coast ? coast(cs, sn) : 1;
      const px = cs * r * f, pz = sn * r * f;
      skirtPts.push({ px, pz, topY: terrainHeightAt(px, pz) });
    }
    function buildSkirtBand(yTopFn, yBotFn, hex) {
      const pos = [], idx = [];
      for (let i = 0; i <= rimSteps; i++) {
        const { px, pz, topY } = skirtPts[i];
        pos.push(px, yTopFn(topY), pz);
        pos.push(px * 0.992, yBotFn(topY), pz * 0.992);
        if (i < rimSteps) {
          const b = i * 2;
          idx.push(b, b + 2, b + 1, b + 1, b + 2, b + 3);
        }
      }
      const g = new THREE.BufferGeometry();
      g.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3));
      g.setIndex(idx);
      g.computeVertexNormals();
      const m = new THREE.Mesh(g, new THREE.MeshStandardMaterial({ color: hex, roughness: 0.72, flatShading: isLowPoly }));
      m.castShadow = isHero;
      m.receiveShadow = true;
      if (!isHero && nodeTagFixed !== undefined) tagPick(m, 0);
      grp.add(m);
    }
    buildSkirtBand((y) => y + 0.01, (y) => Math.min(y - 0.12, -0.06), pal.grassLipHex);
    buildSkirtBand((y) => Math.min(y - 0.12, -0.06), () => -0.62, pal.cliffHex);
    buildSkirtBand(() => -0.62, () => -1.16, pal.soilHex);

    if (coast) {
      // Cluster stone shelves and tidal rocks at the foot of the same shoreline.
      const rock = new THREE.DodecahedronGeometry(1,0);
      const basalt = [0x577170,0x797c6e,pal.cliffHex,0xcbaf86].map(c=>mat(c,{flatShading:true}));
      for (let i=0;i<rimSteps;i++) {
        const {px,pz,topY:y} = skirtPts[i];
        if (y<.22 || i%7===4) continue;
        const phase = i*47 + seed%79, size = .35+.225*Math.sin(phase);
        const boulder = addM(grp,rock,basalt[(i*3+seed)%4],
          [px,-.33+y*.34,pz],[0,phase,.22*Math.sin(phase)],
          [size+.12,.41+y*.56,size+.12]);
        tagPick(boulder,0);
        if (i%3===0) addM(grp,rock,basalt[(i+2)%4],[1.095*px,-.39,pz*1.095],
          [.1,-phase,0],[size*.66,size*.57,size*.75]);
      }
    }

    // Continuous Turquoise River Ribbon + Shimmer
    const wPos = [], wIdx = [];
    for (let i = 0; i < riverPts.length; i++) {
      const [rx, rz, hw] = riverPts[i];
      const next = riverPts[Math.min(riverPts.length - 1, i + 1)];
      const prev = riverPts[Math.max(0, i - 1)];
      const tx = next[0] - prev[0], tz = next[1] - prev[1];
      const len = Math.hypot(tx, tz) || 1;
      const nx = -tz / len, nz = tx / len;
      for (const side of [1,-1]) {
        let x = rx + side*nx*(hw+.04), z = rz + side*nz*(hw+.04);
        let y = -.04;
        if (coast) {
          const mouth = Math.pow(superNorm(x,z), .25) / coast(x,z);
          if (mouth>.91) y -= .53*smoothstep(.91,1.03,mouth);
        }
        wPos.push(x,y,z);
      }
      if (i < riverPts.length - 1) {
        const b = i * 2;
        wIdx.push(b, b + 1, b + 2, b + 1, b + 3, b + 2);
      }
    }
    const waterGeo = new THREE.BufferGeometry();
    waterGeo.setAttribute("position", new THREE.Float32BufferAttribute(wPos, 3));
    waterGeo.setIndex(wIdx);
    waterGeo.computeVertexNormals();
    const waterMesh = new THREE.Mesh(
      waterGeo,
      regWet(new THREE.MeshStandardMaterial({ color: coast?0x21bad5:pal.riverHex,
        side: coast?THREE.DoubleSide:THREE.FrontSide, roughness: 0.12, metalness: 0.18, transparent: true, opacity: 0.9 }))
    );
    waterMesh.receiveShadow = true;
    grp.add(waterMesh);

    if (isHero) {
      const foamMat = mat(0xeefaf8, { roughness: 0.35, transparent: true, opacity: 0.72 });
      for (let f = 0; f < 32; f++) {
        const fx = -7.9 + (f / 31) * 15.8;
        const side = f % 2 === 0 ? 1 : -1;
        const fz = riverCenterZFn(fx) + side * (riverHalfWFn(fx) - 0.04);
        if (superNorm(fx, fz) > 0.9) continue;
        addM(grp, new THREE.BoxGeometry(0.32, 0.015, 0.055), foamMat, [fx, -0.025, fz], [0, -Math.atan2(riverCenterZFn(fx + 0.2) - riverCenterZFn(fx - 0.2), 0.4), 0]);
      }
    }
    const shimmerMat = mat(0xffffff, { emissive: 0xcff7f9, emissiveIntensity: 0.5, transparent: true, opacity: 0.55 });
    const shimCount = isHero ? 8 : 3;
    for (let rIdx = 0; rIdx < shimCount; rIdx++) {
      const rip = addM(grp, new THREE.BoxGeometry(0.28, 0.012, 0.045), shimmerMat, [0, -0.02, 0]);
      rip.castShadow = false;
      animators.push((t) => {
        const u = (t * 0.048 + rIdx / shimCount) % 1;
        const x = -7.6 + u * 15.2;
        rip.position.set(x, -0.022, riverCenterZFn(x) + Math.sin(rIdx * 1.9) * 0.18);
        rip.rotation.y = -Math.atan2(riverCenterZFn(x + 0.2) - riverCenterZFn(x - 0.2), 0.4);
      });
    }

    // Waterwheel(s) + Wildflowers
    const wheelSpots = isHero ? [[-2.1, -1], [2.4, 1]] : [[(seed % 2 === 0 ? -2.4 : 2.2), 1]];
    for (const [wx, wSide] of wheelSpots) {
      const ww = buildWaterwheel(isHero ? 0.95 : 1.05);
      const wz = riverCenterZFn(wx) + wSide * (riverHalfWFn(wx) + 0.14);
      ww.position.set(wx, 0.0, wz);
      ww.rotation.y = Math.atan2(riverCenterZFn(wx + 0.2) - riverCenterZFn(wx - 0.2), 0.4);
      grp.add(ww);
      const wObj = ww.userData.wheel;
      animators.push((t) => { if (wObj) wObj.rotation.z = -t * 1.45 * wSide; });
    }
    const flCount = isHero ? 18 : 6;
    for (let fp = 0; fp < flCount; fp++) {
      const fx = -7.6 + ((fp * 97 + 13 + (seed % 19)) % 152) / 10;
      const fz = -4.2 + ((fp * 53 + 29 + (seed % 13)) % 84) / 10;
      if (superNorm(fx, fz) > 0.85) continue;
      const { dist, halfW } = minRiverInfo(fx, fz);
      if (dist < halfW + 0.48 || stationList.some((s) => Math.hypot(fx - s.x, fz - s.z) < 1.08)) continue;
      const fy = terrainHeightAt(fx, fz);
      const patch = buildFlowerPatch((isHero ? 0.75 : 0.92) + (fp % 3) * 0.12, fp + seed);
      patch.position.set(fx, fy - 0.01, fz);
      grp.add(patch);
    }

    // Lush Trees & Pebbles
    for (const tr of treeSpawns) {
      const ty = terrainHeightAt(tr.x, tr.z);
      const treeObj = buildLushTree(tr.kind, tr.colorIdx, tr.scale);
      if (coast && tr.z<0) treeObj.scale.multiplyScalar(1.3);
      treeObj.position.set(tr.x, ty - 0.02, tr.z);
      grp.add(treeObj);
    }
    const pebCount = isHero ? 22 : 8;
    for (let i = 0; i < pebCount; i++) {
      const rx = -7.5 + ((i * 59 + 11) % 150) / 10;
      const side = i % 2 === 0 ? 1 : -1;
      const rz = riverCenterZFn(rx) + side * (riverHalfWFn(rx) + 0.22);
      if (superNorm(rx, rz) > 0.9) continue;
      const ry = terrainHeightAt(rx, rz);
      const isBig = i % 3 === 0;
      const rkM = addM(
        grp,
        isBig ? foliageGeoms.rock : foliageGeoms.pebble,
        mat(isBig ? pal.rockBlue : pal.pebble),
        [rx, ry + (isBig ? 0.08 : 0.03), rz],
        [0, i * 0.7, 0],
        isBig ? [1.25, 0.75, 1.05] : [1.1, 0.65, 1.0]
      );
      rkM.castShadow = isHero;
    }

    // Creek Bridges + Piers + Lotus + Reeds + Sheep + Boats
    const bridgeXs = isHero ? [-4.2, 0.1, 4.1] : [-3.1, 3.0];
    for (const bx of bridgeXs) {
      const bz = riverCenterZFn(bx);
      const dZ = riverCenterZFn(bx + 0.2) - riverCenterZFn(bx - 0.2);
      const slopeAng = Math.atan2(dZ, 0.4);
      const br = buildBridge(1.88, 0.54);
      br.position.set(bx, 0.06, bz);
      br.rotation.y = Math.PI / 2 - slopeAng;
      grp.add(br);
    }

    const pierList = isHero ? [[-5.6, 1], [2.6, -1]] : [[-0.4, 1]];
    pierList.forEach(([px, side]) => {
      const pier = buildWoodenPier(0.95);
      const pz = riverCenterZFn(px) + side * (riverHalfWFn(px) + 0.06);
      pier.position.set(px, 0.02, pz);
      pier.rotation.y = side > 0 ? Math.PI * 0.5 : -Math.PI * 0.5;
      grp.add(pier);
      // Fisherman villager sitting quietly on pier (even when blank!)
      if (!isTrulyBlank || side > 0) {
        const angler = buildMiniPerson({
          scale: isHero ? 1.1 : 1.35,
          coatHex: pal.roofBlue,
          hatKind: "sunhat",
          propKind: "fishing",
          pose: "sit",
          withUmbrella: true,
          phase: px + 1.4
        }, animators);
        angler.position.set(px - side * 0.08, 0.22, pz - side * 0.24);
        angler.rotation.y = side > 0 ? Math.PI : 0;
        grp.add(angler);
      }
    });

    const lotusCount = isHero ? 12 : 4;
    for (let i = 0; i < lotusCount; i++) {
      const lx = -7.1 + ((i * 107 + 19) % 142) / 10;
      const side = i % 2 === 0 ? 1 : -1;
      const lz = riverCenterZFn(lx) + side * (riverHalfWFn(lx) * 0.56);
      if (superNorm(lx, lz) > 0.88) continue;
      const lotus = buildLotusCluster(0.78 + (i % 3) * 0.16);
      lotus.position.set(lx, -0.025, lz);
      lotus.rotation.y = i * 1.1;
      grp.add(lotus);
    }

    if (isHero) {
      const reedM = mat(pal.trees?.[0] || 0x4c916b);
      for (let i = 0; i < 12; i++) {
        const rx = -7.3 + ((i * 89 + 23) % 146) / 10;
        const side = i % 2 === 0 ? -1 : 1;
        const rz = riverCenterZFn(rx) + side * (riverHalfWFn(rx) + 0.18);
        if (superNorm(rx, rz) > 0.88) continue;
        const ry = terrainHeightAt(rx, rz);
        const tuft = new THREE.Group();
        tuft.position.set(rx, ry, rz);
        for (let s = 0; s < 3; s++) addM(tuft, new THREE.ConeGeometry(0.022, 0.24 + s * 0.04, 5), reedM, [(s - 1) * 0.035, 0.11, (s % 2) * 0.02], [0.12 * (s - 1), 0, 0.18 * (s - 1)]);
        grp.add(tuft);
        animators.push((t) => { tuft.rotation.z = Math.sin(t * 2.2 + i) * 0.09; });
      }
      for (const [sx, sz] of [[-5.9, -2.9], [1.6, -3.5], [5.4, 2.7]]) {
        const sy = terrainHeightAt(sx, sz);
        const sh = buildTinySheep(0.92);
        sh.position.set(sx, sy, sz);
        sh.rotation.y = sx * 0.7;
        grp.add(sh);
      }
    }

    const boatCount = isHero ? 3 : 1;
    for (let i = 0; i < boatCount; i++) {
      const bt = buildBoat(isHero ? 0.76 : 0.88, i % 2 === 0 ? pal.terracotta : pal.terracottaAlt);
      grp.add(bt);
      animators.push((t) => {
        const u = (t * 0.032 + i * 0.33 + (seed % 7) * 0.11) % 1;
        const x = -7.6 + u * 15.2;
        const z = riverCenterZFn(x);
        const ang = Math.atan2(riverCenterZFn(x + 0.2) - riverCenterZFn(x - 0.2), 0.4);
        bt.position.set(x, -0.02 + Math.sin(t * 2.4 + i) * 0.02, z);
        bt.rotation.y = -ang;
      });
    }

    if (isHero) {
      const skyKite = buildKite(1.25);
      grp.add(skyKite);
      animators.push((t) => {
        skyKite.position.set(3.2 + Math.cos(t * 0.45) * 1.1, 3.6 + Math.sin(t * 1.1) * 0.24, -2.4 + Math.sin(t * 0.4) * 0.6);
        skyKite.rotation.y = Math.sin(t * 0.6) * 0.32;
      });
      for (let c = 0; c < 2; c++) {
        const crane = buildOrigamiCrane(c === 0 ? 1.1 : 0.88, pal.stucco);
        grp.add(crane);
        const [wL, wR] = crane.userData.wings || [];
        const phase = c * 2.4;
        const radX = c === 0 ? 4.2 : 3.4, radZ = c === 0 ? 2.1 : 1.7;
        animators.push((t) => {
          const a = t * 0.24 + phase;
          const x = (c === 0 ? -1.4 : 1.8) + Math.cos(a) * radX;
          const z = (c === 0 ? -0.8 : 0.7) + Math.sin(a) * radZ;
          crane.position.set(x, (c === 0 ? 2.9 : 2.45) + Math.sin(t * 1.4 + phase) * 0.22, z);
          crane.rotation.y = Math.atan2(-Math.cos(a) * radZ, -Math.sin(a) * radX);
          const flap = Math.sin(t * 3.8 + phase) * 0.34;
          if (wL) wL.rotation.x = flap;
          if (wR) wR.rotation.x = -flap;
        });
      }
    }

    // Winding Bank Pebble Promenade Paths
    const stoneMatA = mat(pal.stucco, { flatShading: true, roughness: 0.86 });
    const stoneMatB = mat(pal.pebble, { flatShading: true, roughness: 0.88 });
    for (let i = 0; i < stationList.length - 2; i++) {
      const a = stationList[i], b = stationList[i + 2];
      const steps = isHero ? 6 : 4;
      const side = i % 2 === 0 ? -1 : 1;
      for (let s = 1; s < steps; s++) {
        const u = s / steps;
        const arc = Math.sin(u * Math.PI) * 0.42 * side;
        const px = a.x + (b.x - a.x) * u;
        const pz = clamp(a.z + (b.z - a.z) * u + arc, -4.4, 4.4);
        const { dist, halfW } = minRiverInfo(px, pz);
        if (dist < halfW + 0.36 || superNorm(px, pz) > 0.9) continue;
        const py = terrainHeightAt(px, pz);
        const stMesh = addM(grp, foliageGeoms.pebble, (i + s) % 2 === 0 ? stoneMatA : stoneMatB, [px, py + 0.025, pz], [0, (s * 0.9 + i) * 0.6, 0], [1.15 - (s % 2) * 0.2, 0.46, 0.92]);
        stMesh.receiveShadow = true;
        stMesh.castShadow = false;
      }
    }

    // Station Plinths + Personalized Vignettes + Station Villagers
    const activeIdx = opts.activeIdx ?? -1;
    const islandNodes = [];
    const coatPalette = [pal.terracotta, pal.roofBlue, pal.terracottaAlt, pal.plum, pal.trees?.[0] || 0x4c916b, pal.brass];
    let villagerCount = pierList.length;

    stationList.forEach((st, stPosIdx) => {
      const i = st.idx;
      const baseY = terrainHeightAt(st.x, st.z);
      const eBoost = (st.energy - 5) * 0.035;
      const padH = st.populated ? Math.max(0.14, 0.2 + eBoost) : 0.08;

      const sGrp = new THREE.Group();
      sGrp.position.set(st.x, baseY - 0.02, st.z);
      grp.add(sGrp);

      const isSel = isHero && i === activeIdx;
      const center = !isHero && stPosIdx===squareIndex;
      const padScaleXZ = isHero ? 1.0 : center && plaza ? 1.47 : 1.16;
      const rimPad = addM(
        sGrp,
        st.populated
          ? new THREE.BoxGeometry(1.46 * padScaleXZ, 1, 1.46 * padScaleXZ)
          : new THREE.CylinderGeometry(0.46, 0.56, 1, 8),
        mat(isSel ? pal.terracotta : st.populated ? pal.cliffHex : pal.grassLipHex, { flatShading: true }),
        [0, padH * 0.5, 0],
        [0, 0, 0],
        [1, padH, 1]
      );
      tagPick(rimPad, i);

      const topDisk = addM(
        sGrp,
        st.populated
          ? new THREE.BoxGeometry(1.36 * padScaleXZ, 0.06, 1.36 * padScaleXZ)
          : new THREE.CylinderGeometry(0.42, 0.46, 0.04, 8),
        mat(isSel ? pal.brass : st.populated ? pal.stucco : pal.meadowHi, { flatShading: true }),
        [0, padH + 0.025, 0]
      );
      tagPick(topDisk, i);

      if (st.populated) {
        const tileMatLight = mat(pal.meadowHi, { flatShading: true, roughness: 0.78 });
        const tileMatWarm = mat(pal.bankSand, { flatShading: true, roughness: 0.82 });
        const tileGeo = new THREE.BoxGeometry(0.58 * padScaleXZ, 0.026, 0.58 * padScaleXZ);
        [[-0.33, -0.33], [0.33, -0.33], [-0.33, 0.33], [0.33, 0.33]].forEach(([tx, tz], ti) => {
          const tile = addM(topDisk, tileGeo, (ti + i) % 2 === 0 ? tileMatLight : tileMatWarm, [tx * padScaleXZ, 0.042, tz * padScaleXZ]);
          tagPick(tile, i);
        });
      }

      const selRing = isHero
        ? addM(
            sGrp,
            st.populated ? new THREE.RingGeometry(1.09, 1.22, 4) : new THREE.RingGeometry(0.54, 0.65, 16),
            mat(pal.terracotta, { emissive: pal.terracotta, emissiveIntensity: 0.55 }),
            [0, 0.045, 0],
            [-Math.PI / 2, 0, st.populated ? Math.PI / 4 : 0]
          )
        : null;
      if (selRing) selRing.visible = isSel;

      // Each seat keeps its own skyline as more stories are revealed.
      const mainSquare = center && opts.townIcon != null;
      const kind = opts.district?.[stPosIdx] ?? (mainSquare ? opts.townIcon : st.archetype);
      const lm = center && plaza ? opts.buildSquare() : buildSignatureLandmark(THREE, P, pal, kind, animators);
      if(coast) {
        // Foundations extend into the hillside even on sloping corner plots.
        const foundation = addM(sGrp,new THREE.BoxGeometry(1,1,1),P.stoneWallMat,[0,-.38,0]);
        const span = center ? 2.96 : 1.6;
        foundation.scale.set(span,1,span);
        tagPick(foundation,i);
      }
      lm.position.set(0, padH + 0.072, 0);
      if (mainSquare) {
        lm.scale.setScalar(coast ? 2.15 : 2.05);
        for (const pad of [rimPad, topDisk]) pad.scale.x = pad.scale.z = 1.55;
      } else if (!isHero) lm.scale.setScalar(coast ? 1.79 : 1.22);
      lm.traverse((ch) => { if (ch.isMesh) tagPick(ch, i); });
      sGrp.add(lm);

      if (st.populated) {
        if (isHero) {
          const rivetMat = mat(pal.brass, { metalness: 0.45 });
          for (const [rx, rz] of [[-0.64, -0.64], [0.64, -0.64], [-0.64, 0.64], [0.64, 0.64]]) {
            addM(sGrp, new THREE.CylinderGeometry(0.032, 0.032, 0.025, 6), rivetMat, [rx, padH + 0.068, rz]);
          }
        }
        const stLamp = buildPathLamp(isHero ? 0.86 : 1.02);
        stLamp.position.set(-0.56 * padScaleXZ, padH + 0.065, 0.52 * padScaleXZ);
        sGrp.add(stLamp);

        if (st.extra === "bike") {
          const b = buildBicycle(isHero ? 0.92 : 1.05, pal.terracotta);
          b.position.set(0.5 * padScaleXZ, padH + 0.068, -0.44 * padScaleXZ);
          b.rotation.y = 0.7;
          sGrp.add(b);
        } else if (st.extra === "bench") {
          const bn = buildRiverBench(isHero ? 0.75 : 0.85);
          bn.position.set(0.46 * padScaleXZ, padH + 0.068, -0.46 * padScaleXZ);
          bn.rotation.y = -0.6;
          sGrp.add(bn);
        } else if (st.extra === "cat" && st.archetype !== 13) {
          const kCat = buildTinyCat(isHero ? 1.0 : 1.15, pal.terracottaAlt);
          kCat.position.set(0.46 * padScaleXZ, padH + 0.068, -0.42 * padScaleXZ);
          sGrp.add(kCat);
        }

        // Story-matched station villager(s)
        if (st.actor) {
          const p1 = buildMiniPerson({
            scale: isHero ? 1.06 : 1.32,
            coatHex: coatPalette[(stPosIdx + seed) % coatPalette.length],
            pose: st.actor.pose,
            propKind: st.actor.propKind,
            hatKind: st.actor.hatKind,
            withUmbrella: true,
            phase: i * 1.3
          }, animators);
          if (st.archetype === 14) {
            p1.position.set(-0.34, padH + 0.068, 0.34);
            p1.rotation.y = 2.4;
            const p2 = buildMiniPerson({
              scale: isHero ? 1.04 : 1.28,
              coatHex: coatPalette[(stPosIdx + seed + 2) % coatPalette.length],
              pose: "sit",
              propKind: "mug",
              hatKind: "sunhat",
              withUmbrella: true,
              phase: i * 1.3 + 2.1
            }, animators);
            p2.position.set(0.34, padH + 0.068, -0.34);
            p2.rotation.y = -0.7;
            sGrp.add(p1, p2);
            villagerCount += 2;
          } else {
            p1.position.set(0.42 * padScaleXZ, padH + 0.068, 0.46 * padScaleXZ);
            p1.rotation.y = st.actor.pose === "pet" ? -2.2 : -0.5 + i * 0.35;
            sGrp.add(p1);
            villagerCount += 1;
          }
        }
      }

      islandNodes.push({
        idx: i,
        grp: sGrp,
        rimPad,
        topDisk,
        selRing,
        lm,
        baseY,
        currentH: padH,
        targetH: padH,
        pinLocalY: padH + 0.98,
        worldPos: new THREE.Vector3(st.x, baseY, st.z)
      });
    });

    // Animated Strolling Villagers Walking Along Riverbanks & Across Creek Bridges!
    const walkerDefs = isTrulyBlank
      ? [
          { pathType: "north", coatIdx: 0, hatKind: "sunhat", propKind: "lantern", hasBackpack: true, phase: 0.2 },
          { pathType: "south", coatIdx: 1, hatKind: "beret", propKind: "camera", hasBackpack: true, phase: 2.8 },
          { pathType: "bridge", bIdx: 1, coatIdx: 2, hatKind: "beanie", propKind: "flowers", hasBackpack: false, phase: 1.4 }
        ]
      : isHero
      ? [
          { pathType: "north", coatIdx: 0, hatKind: "beret", propKind: "flowers", hasBackpack: true, phase: 0.4 },
          { pathType: "north", coatIdx: 1, hatKind: "sunhat", propKind: "camera", hasBackpack: false, phase: 5.1 },
          { pathType: "south", coatIdx: 2, hatKind: "beanie", propKind: "lantern", hasBackpack: true, phase: 1.7 },
          { pathType: "south", coatIdx: 3, hatKind: "cap", propKind: "book", hasBackpack: false, phase: 6.4 },
          { pathType: "bridge", bIdx: 0, coatIdx: 4, hatKind: "bun", propKind: "basket", hasBackpack: false, phase: 0.9 },
          { pathType: "bridge", bIdx: 1, coatIdx: 5, hatKind: "beret", propKind: "lantern", hasBackpack: true, phase: 3.3 },
          { pathType: "bridge", bIdx: 2, coatIdx: 0, hatKind: "sunhat", propKind: "flowers", hasBackpack: false, phase: 2.1 }
        ]
      : [
          { pathType: "north", coatIdx: 0, hatKind: "beret", propKind: "lantern", hasBackpack: true, phase: 0.5 },
          { pathType: "north", coatIdx: 3, hatKind: "bun", propKind: "book", hasBackpack: false, phase: 4.8 },
          { pathType: "south", coatIdx: 1, hatKind: "sunhat", propKind: "flowers", hasBackpack: false, phase: 3.4 },
          { pathType: "south", coatIdx: 4, hatKind: "beanie", propKind: "mug", hasBackpack: true, phase: 7.2 },
          { pathType: "bridge", bIdx: 0, coatIdx: 2, hatKind: "cap", propKind: "camera", hasBackpack: true, phase: 1.8 }
        ];

    const buildBankPath = (side) => {
      const pts = [];
      for (let s = 0; s <= 12; s++) {
        const px = -5.8 + (s / 12) * 11.6;
        const pz = clamp(riverCenterZFn(px) + side * (riverHalfWFn(px) + 0.62), -4.1, 4.1);
        pts.push([px, terrainHeightAt(px, pz) + 0.01, pz]);
      }
      return pts;
    };
    const buildBridgeCrossPath = (bx) => {
      const bz = riverCenterZFn(bx);
      const dZ = riverCenterZFn(bx + 0.2) - riverCenterZFn(bx - 0.2);
      const ang = Math.atan2(dZ, 0.4);
      const nx = -Math.sin(ang), nz = Math.cos(ang);
      const pts = [];
      for (let s = 0; s <= 8; s++) {
        const u = s / 8 - 0.5;
        const dist = u * 2.3;
        const px = bx + nx * dist;
        const pz = bz + nz * dist;
        const arch = Math.abs(u) <= 0.42 ? Math.cos((u / 0.42) * (Math.PI / 2)) * 0.24 + 0.14 : Math.max(0.06, terrainHeightAt(px, pz));
        pts.push([px, arch, pz]);
      }
      return pts;
    };

    walkerDefs.forEach((wd, wi) => {
      let pathPts;
      if (wd.pathType === "bridge") {
        const bx = bridgeXs[wd.bIdx % bridgeXs.length] ?? 0;
        pathPts = buildBridgeCrossPath(bx);
      } else {
        pathPts = buildBankPath(wd.pathType === "north" ? -1 : 1);
      }
      const walker = buildMiniPerson({
        scale: isHero ? 1.08 : 1.36,
        coatHex: coatPalette[(wd.coatIdx + seed + wi) % coatPalette.length],
        hatKind: wd.hatKind,
        propKind: wd.propKind,
        hasBackpack: wd.hasBackpack,
        withUmbrella: true,
        pose: "walk",
        pathPts,
        speed: wd.pathType === "bridge" ? 0.34 : 0.44,
        duration: wd.pathType === "bridge" ? 7.5 : 18,
        phase: wd.phase + (seed % 5) * 0.6
      }, animators);
      grp.add(walker);
      villagerCount++;
    });

    // Snow drift pillows + floating fireflies on hero island
    if (isHero) {
      for (const [dx, dz, rx] of [[-5.6, -2.4, 0.95], [5.8, -2.2, 0.85], [-3.2, 3.1, 0.75], [4.1, 2.8, 0.8]]) {
        const dy = terrainHeightAt(dx, dz);
        addSnow(grp, new THREE.SphereGeometry(rx, 10, 6, 0, Math.PI * 2, 0, Math.PI * 0.35), [dx, dy - 0.08, dz], [0, 0, 0], [1.2, 0.28, 0.9]);
      }
      const moteMat = mat(0xfff1ae, { emissive: 0xffc852, emissiveIntensity: 0.9, transparent: true, opacity: 0.72, glow: true });
      const moteGeo = new THREE.SphereGeometry(0.035, 6, 5);
      for (let m = 0; m < 16; m++) {
        const bx = -6.8 + (m / 15) * 13.6;
        const bz = Math.sin(m * 1.4) * 3.1;
        const mote = addM(grp, moteGeo, moteMat, [bx, 1.5, bz]);
        mote.castShadow = false;
        animators.push((t) => {
          mote.position.y = 1.25 + ((m * 0.17) % 1.4) + Math.sin(t * 1.2 + m) * 0.25;
          mote.position.x = bx + Math.cos(t * 0.65 + m) * 0.35;
        });
      }
    }

    return {
      group: grp,
      islandNodes,
      villagerCount,
      customLandmarkCount: spec.customLandmarkCount
    };
  }

  /* ====================================================================== */
  /* MAIN ENGINE: SCULPTED TILT-SHIFT WINDING-RIVER PERSONAL ISLAND         */
  /* ====================================================================== */
  /* ====================================================================== */
  /* CONNECTED FULL-FIDELITY SQUAD ARCHIPELAGO (LINKED PERSONAL ISLANDS)    */
  /* ====================================================================== */
  function mountSquadArchipelago(
    canvas,
    {
      members = [],
      bridges = [],
      activeNodeKey = "hub",
      style = "cartoon",
      paletteId = "meadow_turquoise",
      timeOfDay = "day",
      weather = "clear",
      onSelectNode,
      onProjectPins,
      gathering = false
    } = {}
  ) {
    const THREE = global.THREE;
    if (!THREE || !canvas) return { dispose() {} };

    const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, powerPreference: "high-performance" });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, canvas.clientWidth < 660 ? 1.4 : 1.75));
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.autoUpdate = false;
    renderer.shadowMap.type = THREE.PCFShadowMap;
    if (THREE.SRGBColorSpace) renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.08;

    const scene = new THREE.Scene();
    // The shared table is an atlas. Preserve scale across the far and near shores.
    const camera = gathering ? new THREE.OrthographicCamera(-20, 20, 12, -12, .4, 180)
      : new THREE.PerspectiveCamera(31, 2, 0.5, 140);
    const homePitch = gathering ? .66 : .62;
    const homeYaw = gathering ? 0 : .44;
    let locked = false, inspecting = false, flightView;
    const reduced = gathering && window.matchMedia('(prefers-reduced-motion: reduce)');

    const hemi = new THREE.HemisphereLight(0xfff8ea, 0x7aa398, 1.06);
    scene.add(hemi);
    const sun = new THREE.DirectionalLight(0xfff1d6, 1.65);
    sun.position.set(16, 24, 15);
    sun.castShadow = true;
    const shadowSize = canvas.clientWidth < 660 ? 1024 : 2048;
    sun.shadow.mapSize.set(shadowSize, shadowSize);
    sun.shadow.camera.left = -24;
    sun.shadow.camera.right = 24;
    sun.shadow.camera.top = 24;
    sun.shadow.camera.bottom = -24;
    sun.shadow.bias = -0.0005;
    scene.add(sun);
    const rim = new THREE.DirectionalLight(0xffaa88, 0.45);
    rim.position.set(-14, 7, -12);
    scene.add(rim);

    let currentStyle = style;
    let currentPaletteId = paletteId;
    let currentTimeOfDay = timeOfDay || "day";
    let currentWeather = weather || "clear";
    let currentMembers = members.slice();
    let currentBridges = bridges.slice();
    let currentActiveKey = activeNodeKey;
    let currentSig = "";
    let worldGroup = null;
    const nodeEntries = new Map();
    const pickTargets = [];
    const animators = [];

    const envCtrl = createEnvironmentController(THREE, {
      scene,
      renderer,
      hemi,
      sun,
      rim,
      bounds: { x: 21, z: 18 },
      splashCoords: [
        [-6.4, -0.08, 3.5], [6.6, -0.08, -3.8], [4.2, -0.08, 6.1],
        [-4.8, -0.08, -5.9], [9.8, -0.08, 2.2], [-9.0, -0.08, -1.5]
      ]
    });

    let overviewDist = 30.5, extent = 12, framing = 0;
    let camYaw = homeYaw;
    let camPitch = homePitch;
    let camDist = 30.5;
    let desiredCamDist = 30.5;
    const lookTarget = new THREE.Vector3(0, 0.25, 0);
    const desiredLook = new THREE.Vector3(0, 0.25, 0);
    let dragging = false, dragDist = 0, lastX = 0, lastY = 0;
    const raycaster = new THREE.Raycaster();
    const pointer = new THREE.Vector2(-9, -9);

    function resize() {
      const r = canvas.getBoundingClientRect();
      renderer.setSize(Math.max(300, Math.round(r.width || 800)), Math.max(220, Math.round(r.height || 380)), false);
      camera.aspect = (r.width || 800) / Math.max(220, r.height || 380);
      if (gathering) {
        overviewDist = 50;
        if (!inspecting) desiredCamDist = camDist = overviewDist;
        return;
      }
      camera.updateProjectionMatrix();
      const previous = overviewDist;
      overviewDist = extent * Math.max(2.78, 4.15 / camera.aspect);
      if (currentActiveKey === "hub" && Math.abs(desiredCamDist - previous) < .1) {
        desiredCamDist = overviewDist;
        camDist = overviewDist;
      }
    }

    function membersSignature(mList, bList) {
      return [
        ...(mList || []).map((m) => `${m.id}:${m.nickname}:${m.talisman || ""}:${m.submittedCount || 0}:${(m.cards || []).map((c) => c.title).join(",")}`),
        ...(bList || []).map((b) => `${b.fromId}-${b.toId}`)
      ].join("|");
    }

    function worldShoreFromIsland(info, tx, tz) {
      const dx = tx - info.x, dz = tz - info.z;
      const cr = Math.cos(info.rotY), sr = Math.sin(info.rotY);
      const lx = (dx * cr - dz * sr) / info.scale;
      const lz = (dx * sr + dz * cr) / info.scale;
      const [slx, slz] = shorePointAlongDir(lx, lz);
      const f = info.coast ? info.coast(slx,slz) : 1;
      const sxLocal = slx * info.scale * f, szLocal = slz * info.scale * f;
      return [
        info.x + sxLocal * cr + szLocal * sr,
        info.z - sxLocal * sr + szLocal * cr
      ];
    }

    // Keep the original pivots for animation and picking. Render repeated craft
    // pieces in batches after Three has updated their world matrices.
    function batchCraft(P) {
      const groups = new Map();
      const weather = new Map();
      P.snowCaps.forEach(m => weather.set(m, "snow"));
      P.rainProps.forEach(p => p.traverse(m => weather.set(m, "rain")));
      const unitBox = new THREE.BoxGeometry();
      worldGroup.traverse(m => {
        if (!m.isMesh || !m.material.isMeshStandardMaterial || m.material.transparent ||
            m.material.vertexColors || !m.geometry.parameters || (!m.visible && !weather.has(m))) return;
        const g = m.geometry, a = m.material;
        const box = g.type === "BoxGeometry";
        const shape = box ? "box" : g.type + JSON.stringify(g.parameters);
        const key = [shape, weather.get(m), m.userData.climate, a.map?.id, a.emissiveMap?.id, a.side,
          a.emissive.getHex(), a.emissiveIntensity, a.flatShading, a.metalness,
          Math.round(a.roughness * 4), m.castShadow].join("|");
        if (!groups.has(key)) groups.set(key, []);
        groups.get(key).push(m);
      });
      const batches = [];
      for (const pieces of groups.values()) {
        if (pieces.length < 2) continue;
        const first = pieces[0], g = first.geometry;
        const box = g.type === "BoxGeometry";
        const paint = first.material.clone();
        paint.color.setHex(0xffffff);
        const batch = new THREE.InstancedMesh(box ? unitBox : g, paint, pieces.length);
        batch.castShadow = first.castShadow;
        batch.receiveShadow = true;
        batch.frustumCulled = false;
        batch.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
        const scales = box ? [] : null;
        pieces.forEach((piece, i) => {
          piece.layers.set(30);
          batch.setColorAt(i, piece.material.color);
          if (box) {
            const { width, height, depth } = piece.geometry.parameters;
            scales.push(new THREE.Vector3(width, height, depth));
          }
        });
        worldGroup.add(batch);
        batches.push({ pieces, batch, scales, condition: weather.get(first) });
      }
      if (gathering) seasonBatchPaint = () => {
        for(const {pieces,batch} of batches) {
          let changed=false;
          pieces.forEach((m,i)=>{
            if(m.userData.leaf==null)return;
            batch.setColorAt(i,m.material.color);
            changed=true;
          });
          if(changed)batch.instanceColor.needsUpdate=true;
        }
      };
      raycaster.layers.enable(30);
      const transform = new THREE.Matrix4();
      scene.onBeforeRender = () => {
        for (const { pieces, batch, scales, condition } of batches) {
          const zone = zones.get(pieces[0].userData.climate);
          batch.visible = zone && condition
            ? condition === "snow" ? zone.season===3 || zone.sky===1 : zone.sky===2
            : !condition || condition === currentWeather;
          if (!batch.visible) continue;
          batch.material.emissiveIntensity = pieces[0].material.emissiveIntensity;
          batch.material.roughness = pieces[0].material.roughness;
          for (let i = 0; i < pieces.length; i++) {
            const matrix = pieces[i].matrixWorld;
            batch.setMatrixAt(i, scales ? transform.copy(matrix).scale(scales[i]) : matrix);
          }
          batch.instanceMatrix.needsUpdate = true;
        }
      };
    }

    function disposeWorld() {
      if (!worldGroup) return;
      const resources = new Set();
      worldGroup.traverse(o => {
        if (o.isInstancedMesh) o.dispose();
        if (o.geometry) resources.add(o.geometry);
        if (o.material) resources.add(o.material);
        if (o.userData.ownedMap) resources.add(o.material.map);
      });
      resources.forEach(r => r.dispose());
      scene.remove(worldGroup);
      scene.onBeforeRender = () => {};
    }

    const duskSky = makeSkyTexture(THREE, "#9CB6CC", "#F5D6BA", "#CBBDBF");
    let lagoon, porchGlow, hour = 16.75, seasonBatchPaint;
    const zones = new Map();
    let illuminants;
    const foliage = [
      [0x337753,0x7aae58,0xf37e8b,0xffb3c7], [0x115a4e,0x247a60,0x7aba45,0xd1b333],
      [0x9c3522,0xbc5126,0xee8830,0xfdc247], [0x154246,0x356970,0x72a6a4,0xc2e1de]
    ];
    const baseSeasons = [0,1,3,2,3,0,2,1,2,0];
    function clockLight(next) {
      if (!gathering || !illuminants) return;
      hour = next;
      // Continuous sunlight, twilight and moonlight, including the water and lamps.
      const a=(hour-6)*Math.PI/12, height=Math.sin(a), east=Math.cos(a);
      const day=smoothstep(-.23,.23,height), high=smoothstep(.05,.69,height);
      const amber=(1-high)*day;
      const grad=(color,night,gold,noon)=>color.setHex(night)
        .lerp(new THREE.Color(gold),day).lerp(new THREE.Color(noon),high);
      hemi.intensity=.91+.59*day;
      grad(hemi.color,0x769cec,0xffece5,0xd4f5ff);
      grad(hemi.groundColor,0x414d6c,0x94736d,0x8dada3);
      sun.position.set(east*17, 10+Math.max(0,height)*16, 9);
      grad(sun.color,0x93c2ff,0xffaa5d,0xfff1cd);
      sun.intensity=1.01+1.66*day;
      grad(rim.color,0x7dadff,0xff9752,0xf2fafa);
      rim.intensity=.71+.92*amber;
      for(const {mat,baseEmissive} of illuminants.glowMats) {
        mat.emissiveIntensity=baseEmissive*(2.03-1.29*day-.36*high);
      }
      for(const obj of illuminants.nightBeams) {
        obj.visible = high < .88;
        obj.material.opacity = .35*(1-.68*day)*(1-high);
      }
      for(const obj of illuminants.nightLights)obj.light.intensity=obj.baseIntensity*(3.1-1.54*day);
      porchGlow.opacity = .96 - .32*day - .51*high;
      illuminants.lanterns.opacity=.72-.25*day-.38*high;
      illuminants.homes.opacity=.84-.22*day-.49*high;
      renderer.toneMappingExposure=1.14;
      const u=lagoon.uniforms;
      u.light.value=.61+.39*day;
      u.hour.value = hour;
      grad(u.deep.value,0x061b38,0x115168,0x076480);
      grad(u.shallows.value,0x154762,0x398c91,0x3ec0b9);
      renderer.shadowMap.needsUpdate=true;
    }
    function setClimate(index, season, sky) {
      const z=zones.get(index);
      if (!z || !foliage[season]) return;
      if (season===z.season && sky===z.sky) return;
      if (z.season!==season) {
        z.season=season;
        z.leaves.forEach(m=>m.material.color.setHex(foliage[season][m.userData.leaf]));
        const c = z.lawn.geometry.attributes.color;
        const paint = [[.91,1.18,.85],[.68,1.16,.87],[1.38,.87,.47],[.74,.86,1.18]][season];
        for (let i=0;i<c.array.length;i++) {
          const v=z.base[i]*paint[i%3];
          c.array[i]=season===3?(.37*v+[.38,.50,.55][i%3]):v;
        }
        c.needsUpdate=true;
        seasonBatchPaint?.();
      }
      z.sky=sky;
      z.snow.forEach(m=>m.visible=sky===1 || season===3);
      z.rain.forEach(m=>m.visible=sky===2);
      renderer.shadowMap.needsUpdate=true;
    }
    function lightScene() {
      envCtrl.apply(currentTimeOfDay, currentWeather, getPalette(currentPaletteId));
      const dusk = currentTimeOfDay === "sunset", night = currentTimeOfDay === "night";
      if (dusk && currentWeather !== "rain") scene.background = duskSky;
      hemi.color.setHex(night ? 0x9fbdeb : 0xe6f4ff);
      hemi.groundColor.setHex(night ? 0x6a658c : 0xb398a5);
      hemi.intensity = night ? 1.05 : 1.52;
      if (dusk) {
        sun.color.setHex(0xffcc93);
        sun.position.set(-13, 13, 7);
        sun.intensity = currentWeather === "rain" ? 1.55 : 2.42;
        rim.color.setHex(0xffb78b);
        rim.intensity = 1.16;
      }
      if (night) {
        sun.intensity = 1.22;
        rim.intensity = 0.85;
      }
      scene.fog.density *= gathering ? .16 : 0.48;
      porchGlow.opacity = night ? .94 : dusk ? .59 : .1;
      lagoon.uniforms.light.value = night ? 0.47 : dusk ? 0.94 : 1.12;
      renderer.shadowMap.needsUpdate = true;
    }

    // One water surface. Ripple normals catch the low sun and a broken
    // reflection from the hearth, with the tide fading into a pale paper rim.
    function lagoonMaterial(radius, pal) {
      return new THREE.ShaderMaterial({
        uniforms: {
          deep: { value: new THREE.Color(pal.riverDeepHex) },
          shallows: { value: new THREE.Color(0x81d7d7) },
          hour: { value: hour }, light: { value: 1 }, radius: { value: radius }, clock: { value: 0 }
        },
        vertexShader: `
          varying vec3 vWorld;
          void main(){
            vec4 p = modelMatrix * vec4(position, 1.);
            vWorld = p.xyz;
            gl_Position = projectionMatrix * viewMatrix * p;
          }`,
        fragmentShader: `
          varying vec3 vWorld;
          uniform vec3 deep, shallows;
          uniform float clock, radius, light, hour;
          void main(){
            vec2 p = vWorld.xz;
            float d = length(p), t = clock * 0.77;
            vec3 viewDir = normalize(cameraPosition - vWorld);
            float ripple = sin(p.y*15. + p.x*2. + 1.9*sin(p.x*3.3 + t) + t)
                         + sin(p.y*26. - p.x*3.2 - t*1.7) * 0.44
                         + sin(p.y*5. + p.x*2.6 + t*0.51) * 0.24;
            float depth = smoothstep(0.44, 1., d/radius);
            float sun = smoothstep(-0.35, 0.96, dot(p/radius,vec2(-0.62,-0.78)));
            vec3 c = mix(deep, shallows, 0.14+depth*0.52+0.026*ripple);
            c = mix(c,vec3(.67,.79,.88),0.44*pow(1.-max(viewDir.y,0.),2.));
            c += vec3(.19,.09,.035)*sun;
            c *= light;
            c += smoothstep(1.30,1.64,ripple) * (0.04+sun*0.30) * vec3(1.,.86,.63);
            float hot = exp(-abs(d-2.6)*1.48) * (0.68+0.32*max(0.,ripple));
            c += hot*vec3(.68,.24,.04);
            float lip = smoothstep(radius-.13,radius-.035,d);
            ${gathering ? `
            // Long lateral shafts, fine wavelets and broken sun or moon paths.
            float phase = (hour - 6.) * .2617994;
            float height = sin(phase);
            float golden = smoothstep(-.28,.1,height)*(1.-smoothstep(.03,.58,height));
            float moon = 1.-smoothstep(-.20,.18,height);
            float edge = smoothstep(.3, 1.31, length(p/vec2(21.,17.)));
            float shade = .4*sin(.73*p.x+.21*p.y+t*.28)+.3*sin(p.y*1.5+p.x*.52-t*.39);
            float lanes = exp(-abs(p.x-16.*cos(phase)-p.y*.25+shade*1.2)*.22);
            vec3 base = mix(deep,shallows,clamp(.24+.15*shade+.032*ripple+.2*depth,.0,.8));
            c = mix(base*light, vec3(.003,.036,.063)*light, edge*.88);
            c += vec3(.33,.072,.013)*exp(-abs(d-2.56)*.9)*(.93+.26*ripple);
            c += lanes*mix(vec3(.04,.15,.23),vec3(.47,.17,.05),golden)*(.31+.10*shade);
            float sparkle = smoothstep(1.27,1.6,ripple);
            c += sparkle*vec3(.047,.089,.093)*(.5+.5*shade);
            c += lanes*sparkle*mix(vec3(.41,.61,.84),vec3(1.,.67,.23),golden)*(.18+.8*(moon+golden));
            ` : "c = mix(c,shallows*light,lip*0.78);"}
            gl_FragColor = vec4(c, 1.);
            #include <colorspace_fragment>
          }`
      });
    }

    // Follow the same fourth-power outline as the sculpted valley terrain.
    function islandOutline(inner, outer, coast) {
      const geometry = new THREE.RingGeometry(inner, outer, 64);
      const p = geometry.attributes.position;
      for (let i = 0; i < p.count; i++) {
        const x = p.getX(i), y = p.getY(i);
        const factor = Math.hypot(x,y) / Math.pow(x*x*x*x + y*y*y*y, .25);
        const f = coast ? coast(x*ISLAND_RX,-y*ISLAND_RZ) : 1;
        p.setXY(i, x*factor*f, y*factor*f);
      }
      return geometry;
    }

    function rebuildArchipelago() {
      disposeWorld();
      nodeEntries.clear();
      pickTargets.length = 0;
      animators.length = 0;

      const safeMembers = currentMembers;
      currentSig = membersSignature(safeMembers, currentBridges);

      const pal = getPalette(currentPaletteId);
      const P = createPrefabs(THREE, pal, currentStyle);
      const { mat, addM, buildGrandInterIslandBridge, buildLotusCluster, buildBoat, buildOrigamiCrane, buildWoodenPier, buildMiniPerson } = P;
      const nightLights = [];
      worldGroup = new THREE.Group();
      scene.add(worldGroup);

      const count = safeMembers.length;
      const islandScale = gathering && count===2 ? .67 : count <= 3 ? 0.56 : count <= 5 ? 0.50 : count <= 7 ? 0.46 : 0.40;
      const effRx = ISLAND_RX * islandScale;
      const effRz = ISLAND_RZ * islandScale;
      const bridgeClearGap = count <= 4 ? 2.6 : 2.35;
      const minChord = 2 * effRx + bridgeClearGap;
      const ringR = count <= 2 ? 7.65 : Math.max(8.45, minChord / (2 * Math.sin(Math.PI / count)));
      extent = Math.hypot(ringR + effRz, effRx * .79);
      const seaRadius = extent + 1.68;
      resize();

      const shExt = Math.min(28, seaRadius + 2);
      sun.shadow.camera.left = -shExt;
      sun.shadow.camera.right = shExt;
      sun.shadow.camera.top = shExt;
      sun.shadow.camera.bottom = -shExt;
      sun.shadow.camera.updateProjectionMatrix();

      const hubLight = new THREE.PointLight(0xff923b, 6.8, 5.5, 1.55);
      hubLight.position.set(0, 1.6, 0);
      worldGroup.add(hubLight);
      nightLights.push({ light: hubLight, baseIntensity: 2.1 });

      // A deep bevel beneath the translucent-looking turquoise edge.
      lagoon = lagoonMaterial(seaRadius, pal);
      const water = addM(worldGroup, new THREE.CircleGeometry(gathering ? 150 : seaRadius, 96), lagoon, [0,-.2,0], [-Math.PI/2,0,0]);
      water.castShadow = false;
      if (!gathering) {
      addM(worldGroup, new THREE.CylinderGeometry(seaRadius,seaRadius,.42,96), mat(0x447889), [0,-.414,0]);
      addM(worldGroup, new THREE.CylinderGeometry(seaRadius+.06, seaRadius+.06,.08,96), mat(0xe5b771), [0,-.658,0]);
      addM(worldGroup, new THREE.CylinderGeometry(seaRadius+.08, seaRadius-.19,.35,96), mat(0x845244), [0,-.87,0]);
      const shFloor = addM(worldGroup, new THREE.PlaneGeometry(seaRadius * 2.25, seaRadius * 2.25), new THREE.MeshBasicMaterial({ map: makeShadowFloorTexture(THREE), transparent: true, depthWrite: false }), [0, -1.04, 0], [-Math.PI / 2, 0, 0]);
      shFloor.castShadow = false;
      shFloor.userData.ownedMap = true;
      }

      // Lacquered timber stage, brass-inlaid brazier and a ring of lit seats.
      const hubGrp = new THREE.Group();
      hubGrp.position.y = 0.04;
      worldGroup.add(hubGrp);
      const cedar = mat(0x814531), brass = mat(0xffc176, { metalness: 0.34 });
      const ivory = mat(0xffeebf, { emissive: 0xffac47, emissiveIntensity: 1.55 });
      const warmth = [];
      function drum(top, bottom, height, paint, y, sides = 24) {
        return addM(hubGrp, new THREE.CylinderGeometry(top, bottom, height, sides), paint, [0, y, 0]);
      }
      drum(2.49, 2.62, 0.37, mat(pal.cliffHex), -0.11);
      drum(2.54, 2.51, 0.14, cedar, 0.11);
      drum(2.55, 2.55, 0.038, brass, 0.19);
      drum(2.52, 2.52, 0.10, P.plankLightMat, 0.26);
      const hubRing = addM(hubGrp, new THREE.RingGeometry(2.63, 2.69, 72), ivory, [0, -0.115, 0], [-Math.PI / 2, 0, 0]);
      hubRing.castShadow = false;
      hubRing.visible = currentActiveKey === "hub";
      drum(1.78, 1.78, 0.024, mat(0xad4737), 0.32);
      drum(1.66, 1.66, 0.022, mat(0xedaa63), 0.34);
      drum(1.58, 1.58, 0.02, mat(0xb44533), 0.36);
      drum(0.83, 0.73, 0.18, cedar, 0.46);
      drum(0.86, 0.86, 0.065, brass, 0.58);
      drum(0.82, 0.82, 0.036, mat(0x68332d), 0.63);
      drum(0.59, 0.44, 0.18, mat(0x392733), 0.72);
      drum(0.58, 0.58, 0.044, ivory, 0.815);
      const coatList = [pal.terracotta, pal.roofBlue, pal.terracottaAlt, pal.plum, pal.trees[0], pal.brass];
      for (let c = 0; c < count; c++) {
        const a = (c + 0.18) * 2 * Math.PI / count, x = Math.cos(a), z = Math.sin(a);
        const guest = buildMiniPerson({
          scale: 1.94, coatHex: coatList[c % coatList.length], pose: "sit", propKind: "mug",
          hatKind: ["beret", "beanie", "bun", "cap"][c % 4], withUmbrella: true, phase: c * 1.1
        }, animators);
        guest.position.set(x * 1.26, 0.48, z * 1.26);
        guest.rotation.y = Math.atan2(-x, -z);
        hubGrp.add(guest);
        addM(hubGrp, new THREE.CylinderGeometry(.24, .22, .17, 8), cedar, [x * 1.26, .45, z * 1.26]);
        addM(hubGrp, new THREE.CylinderGeometry(.055, .04, .12, 8), mat(pal.stucco), [x * .72, .71, z * .72]);
      }
      for (let k = 0; k < 8; k++) {
        const a = (k + 0.35) * Math.PI / 4, x = Math.cos(a) * 2.14, z = Math.sin(a) * 2.14;
        addM(hubGrp, new THREE.CylinderGeometry(.04, .055, 1.0, 6), cedar, [x, .8, z]);
        addM(hubGrp, new THREE.SphereGeometry(.139, 8, 6), ivory, [x, 1.34, z], [0, 0, 0], [1, 1.25, 1]);
        addM(hubGrp, new THREE.CylinderGeometry(.1, .13, .05, 8), cedar, [x, 1.51, z]);
        warmth.push(x, 1.38, z);
        for (let i = 1; i <= 3; i++) {
          const u = i / 4, angle = a + u * Math.PI / 4;
          addM(hubGrp, new THREE.SphereGeometry(.046, 6, 4), ivory,
            [2.08 * Math.cos(angle), 1.34 - Math.sin(u * Math.PI) * .24, 2.08 * Math.sin(angle)]);
        }
      }
      hubGrp.children.filter(m => m.isMesh && m.geometry.type === "CylinderGeometry").forEach(m => {
        m.userData.nodeKey = "hub"; pickTargets.push(m);
      });
      nodeEntries.set("hub", { key: "hub", kind: "hub", worldPos: new THREE.Vector3(0, 0.3, 0), pinLocalY: gathering ? .05 : 2.6, ring: hubRing });
      const flames = [];
      for (let i = 0; i < 8; i++) {
        const a = i * 2.4, r = i ? .31 : 0;
        const f = addM(hubGrp, new THREE.ConeGeometry(i ? .19 : .33, 1, 5),
          new THREE.MeshBasicMaterial({ color: i ? (i % 2 ? 0xff9a25 : 0xffce48) : 0xfff7bf, toneMapped: false }),
          [Math.cos(a)*r, 1.16, Math.sin(a)*r]);
        f.castShadow = false;
        flames.push(f);
      }
      const haloTex = cachedCanvasTex(THREE, "hearth-halo", 64, 64, ctx => {
        const g = ctx.createRadialGradient(32,32,0,32,32,32);
        g.addColorStop(0, "rgba(255,241,177,.95)");
        g.addColorStop(.26, "rgba(255,164,42,.45)");
        g.addColorStop(1, "rgba(255,104,8,0)");
        ctx.fillStyle = g; ctx.fillRect(0,0,64,64);
      });
      const fireHalo = new THREE.Sprite(new THREE.SpriteMaterial({
        map: haloTex, blending: THREE.AdditiveBlending, transparent: true, depthWrite: false, toneMapped: false
      }));
      fireHalo.position.y = 1.31;
      hubGrp.add(fireHalo);
      const emberGeo = new THREE.BufferGeometry();
      const embers = new THREE.BufferAttribute(new Float32Array(21*3), 3);
      emberGeo.setAttribute("position", embers);
      const sparks = new THREE.Points(emberGeo, new THREE.PointsMaterial({
        color: 0xffdd77, size: .085, map: makeSnowSpriteTexture(THREE), transparent: true, depthWrite: false, toneMapped: false
      }));
      sparks.frustumCulled = false;
      hubGrp.add(sparks);
      animators.push(t => {
        lagoon.uniforms.clock.value = t;
        const pulse = 1 + Math.sin(t * 4.4) * .08 + Math.sin(t * 9.3) * .07;
        hubLight.intensity = 6.8 * pulse;
        fireHalo.scale.setScalar(3.65 * pulse);
        flames.forEach((f, i) => {
          f.scale.y = (i ? .54 : .99) * pulse + .12 * Math.sin(6*t + 2*i);
          f.position.y = .81 + .46 * f.scale.y;
          f.rotation.z = Math.sin(3.4*t + i) * .24;
        });
        for (let i = 0; i < embers.count; i++) {
          const u = (t * (.41 + (i%5)*.05) + i*.618) % 1;
          const r = .12 + u * .47, a = 2.4*i+u*2;
          embers.setXYZ(i, r*Math.cos(a) + u*u*.28, 1.1+u*1.4, r*Math.sin(a));
        }
        embers.needsUpdate = true;
      });

      // Two curved stringers carry the planks. Midspan piers and paired
      // paper lamps make the longer crossings readable at overview scale.
      function lanternBridge(length, width, rise) {
        const br = buildGrandInterIslandBridge(length, width, rise);
        const deck = br.userData.deckYAt;
        const n = Math.max(7, Math.ceil(length * 1.45));
        for (const side of [-1, 1]) {
          const z = side * width * .39;
          for (let j = 0; j < n; j++) {
            const x = length * (j / n - .5), nx = x + length/n;
            const y = deck(x), ny = deck(nx);
            addM(br, new THREE.BoxGeometry(Math.hypot(nx-x,ny-y)+.018,.115,.084), cedar,
              [(x+nx)*.5, (y+ny)*.5-.087, z], [0,0,Math.atan2(ny-y,nx-x)]);
          }
          for (const x of [-.46*length, 0, .46*length]) {
            const y = deck(x);
            addM(br, new THREE.SphereGeometry(.091, 7, 5), ivory, [x, y+.42, z*1.13], [0,0,0], [1,1.24,1]);
            if (x && length > 4) {
              const px = x*.55, height = deck(px)+.16;
              addM(br, new THREE.CylinderGeometry(.058,.075,height,7), cedar, [px,height*.5-.24,z]);
            }
          }
        }
        return br;
      }

      porchGlow = new THREE.SpriteMaterial({
        map: haloTex, blending: THREE.AdditiveBlending, transparent: true, depthWrite: false, toneMapped: false
      });
      const memberPosMap = new Map();
      safeMembers.forEach((mem, idx) => {
        const start = count === 2 ? (gathering ? Math.PI+.42 : -.44)
          : -Math.PI/2 + (gathering && count%2===0 ? Math.PI/count : 0);
        const ang = start + (idx / count) * Math.PI * 2;
        // Two open lanes on either side of the fire for the arriving cards.
        const mx = Math.cos(ang) * (gathering ? (count===2?13.6:15.45) : ringR);
        const mz = Math.sin(ang) * (gathering ? 11.45 : ringR);
        const rotY = gathering ? [-.06, -.34, .14, .22, -.18, -.12, .32, -.23, .12, .28][idx] : -ang + Math.PI * 0.5;
        const coast = gathering && ((x,z) => {
          const a = Math.atan2(z/ISLAND_RZ,x/ISLAND_RX);
          return 1 - .047 * (1-Math.cos(4*a)) + .055*Math.sin(3*a+idx*3.2)
            + .044*Math.cos(7*a+idx*4.4) + .025*Math.sin(11*a+idx*1.37);
        });
        memberPosMap.set(mem.id, { x: mx, z: mz, rotY, scale: islandScale, mem, ang, coast });

        const spec = compilePersonalIslandSpec({
          ownerId: mem.id,
          nickname: mem.nickname,
          talisman: mem.talisman || "",
          cards: Array.isArray(mem.cards) ? mem.cards : [],
          submittedCount: Number(mem.submittedCount ?? mem.cards?.length ?? 1),
          forceFullIsland: true,
          isBlank: false
        }, idx + 1);

        const accents = [0xbe4a37, 0x417a81, 0xdf8829, 0x805982, 0x428068, 0xcf6376, 0x53709e, 0xbc6e33, 0x398d91, 0x8c494f];
        const accent = accents[idx % accents.length];
        const islandPal = { ...pal, terracotta: accent };
        if (gathering) {
          islandPal.meadowHi = [[.37,.64,.27],[.55,.74,.26],[.67,.67,.28],[.27,.62,.39],[.34,.55,.45],[.71,.53,.21],[.34,.68,.39],[.32,.69,.52],[.71,.58,.25],[.45,.68,.32]][idx];
          islandPal.meadowLo = islandPal.meadowHi.map(c=>c*.52);
          islandPal.cliffHex = [0xd29f72,0xdcb185,0xc28160,0xbc9575,0xaaa7a5,0xd09762,0xb39b80,0xb59568,0xd2916b,0xaea582][idx];
          islandPal.grassLipHex = [0x549260,0x85ad43,0xbaa44a,0x608860,0x448978,0xcb8931,0x6ba079,0x388a80,0xd8a342,0x85ac57][idx];
        }
        const memberParts = { ...P, buildLushTree(kind, color, size) {
          const tree = P.buildLushTree(color % 3 === 0 ? "pine" : kind, color, size * (gathering ? 1.53 : 1.1));
          if (gathering) {
            const garden = [[0x175d51,0x509865,0x8eb344,0xea7e3b],[0x358d5e,0x8bbf52,0xf28d86,0xf4bbbc],
              [0x52784d,0xe19028,0xf8bc36,0x9f512c],[0x104f47,0x39857b,0x7b9f44,0xdd5546],
              [0x19625e,0x1e656c,0x4d9180,0x6ca2aa],[0x873922,0xb43f2d,0xe27038,0xf5b136],
              [0x176260,0x489365,0x8fa657,0xe6bb67],[0x205e53,0x398879,0x99bd66,0xd7bd76],
              [0x5a6532,0x95a148,0xcf572e,0xf3ae33],[0x347764,0x82ae58,0xe47991,0xf4c1a2]][idx];
            const leaf = (color*7+Math.floor(color/7))%4;
            tree.children[1].material = mat(garden[leaf]);
            tree.children[1].userData.leaf = leaf;
            if(tree.children[2]?.visible)tree.children[2].userData.leaf = leaf;
            if(tree.children[2]?.visible)tree.children[2].material=tree.children[1].material;
          } else if (color % 3 === 1) tree.children[1].material = mat(accent);
          return tree;
        }};
        const capStart=P.snowCaps.length, rainStart=P.rainProps.length;
        const built = buildSculptedValleyIsland(THREE, memberParts, islandPal, spec, {
          detail: "archipelago_member",
          coast, buildSquare: gathering?.square ? ()=>gathering.square(THREE,memberParts,mem.home,animators,()=>hour) : null,
          district: gathering ? [
            [6,15,7,8,1,10,9], [6,15,5,1,11,14,8], [6,13,8,11,1,10,9],
            [2,15,14,8,1,14,0], [6,3,4,12,1,8,7], [6,15,3,0,1,14,9], [6,11,2,7,1,8,9],
            [6,15,5,11,1,8,0], [2,3,14,8,1,15,9], [6,3,4,7,1,10,8]
          ][mem.home] : null,
          townIcon: [5, 2, 1, 4, 0, 7, 3, 12, 17, 10][idx % 10],
          style: currentStyle,
          animators,
          pickTargets,
          nightLights,
          nodeTagKey: "nodeKey",
          nodeTagValue: mem.id
        });
        const mGrp = built.group;
        if (gathering) {
          const zone = {leaves:[], snow:P.snowCaps.slice(capStart),rain:P.rainProps.slice(rainStart)};
          mGrp.traverse(m=>{
            if(m.userData.lawn) { zone.lawn=m; zone.base=m.geometry.attributes.color.array.slice(); }
            if(m.userData.leaf!=null) zone.leaves.push(m);
          });
          for(const node of [...zone.snow,...zone.rain]) node.traverse(m=>m.userData.climate=idx);
          zones.set(idx,zone);
        }
        for(const [i, node] of built.islandNodes.entries()){
          if (i % 2 === 0) continue;
          const post = P.buildStoneLantern(1.8);
          post.position.set(i===3 ? -1.15 : -.76, node.currentH+.04, i===3 ? 1.1 : .65);
          node.grp.add(post);
          const light = new THREE.Sprite(porchGlow);
          light.position.set(0,.33,.04);
          light.scale.setScalar(1.15);
          post.add(light);
        }

        mGrp.position.set(mx, 0.04, mz);
        mGrp.rotation.y = rotY;
        mGrp.scale.setScalar(islandScale);
        worldGroup.add(mGrp);

        // Smooth shoreline reef halo & oval selection aura (aligned with island rotation!)
        const haloGrp = new THREE.Group();
        haloGrp.position.set(mx, -0.15, mz);
        haloGrp.rotation.y = rotY;
        worldGroup.add(haloGrp);
        const reef = addM(haloGrp, islandOutline(effRx * .99, effRx * (gathering ? 1.15 : 1.076), coast), mat(0x88e5e2, { transparent: true, opacity: 0.24 }), [0, -0.02, 0], [-Math.PI / 2, 0, 0], [1, effRz / effRx, 1]);
        reef.castShadow = false;
        const selRing = addM(haloGrp, islandOutline(effRx * (gathering ? 1.1 : 1.039), effRx * (gathering ? 1.14 : 1.068), coast), ivory, [0, 0.02, 0], [-Math.PI / 2, 0, 0], [1, effRz / effRx, 1]);
        selRing.visible = currentActiveKey === mem.id;
        selRing.castShadow = false;

        nodeEntries.set(mem.id, {
          key: mem.id,
          kind: "member",
          worldPos: new THREE.Vector3(mx, 0.35, mz),
          pinLocalY: gathering ? 0 : 2.08,
          stops: gathering ? built.islandNodes.map(n=>n.lm) : null,
          ring: selRing
        });

        // Radial Pier & Bridge/Causeway Connecting Central Hub <-> This Member Island
        const [shoreX, shoreZ] = worldShoreFromIsland({ x: mx, z: mz, rotY, scale: islandScale, coast }, 0, 0);
        const uHubLen = Math.hypot(shoreX, shoreZ) || 1;
        const ux = shoreX / uHubLen, uz = shoreZ / uHubLen;
        const hubEdgeX = ux * 2.48, hubEdgeZ = uz * 2.48;
        const shoreEdgeX = shoreX - ux * 0.16, shoreEdgeZ = shoreZ - uz * 0.16;
        const spanHub = Math.hypot(shoreEdgeX - hubEdgeX, shoreEdgeZ - hubEdgeZ);
        const hubAng = Math.atan2(shoreEdgeZ - hubEdgeZ, shoreEdgeX - hubEdgeX);

        const pierA = buildWoodenPier(0.75);
        pierA.position.set(hubEdgeX, -0.05, hubEdgeZ);
        pierA.rotation.y = -hubAng;
        worldGroup.add(pierA);
        const pierB = buildWoodenPier(0.75);
        pierB.position.set(shoreEdgeX, -0.05, shoreEdgeZ);
        pierB.rotation.y = -hubAng + Math.PI;
        worldGroup.add(pierB);

        if (spanHub < 5.6) {
          const radBr = lanternBridge(spanHub + 0.25, 0.56, 0.36);
          radBr.position.set((hubEdgeX + shoreEdgeX) * 0.5, -0.06, (hubEdgeZ + shoreEdgeZ) * 0.5);
          radBr.rotation.y = -hubAng;
          radBr.traverse((ch) => { if (ch.isMesh) { ch.userData.nodeKey = mem.id; pickTargets.push(ch); } });
          worldGroup.add(radBr);

          const hubWalker = buildMiniPerson({
            scale: 0.72,
            coatHex: coatList[(idx + 2) % coatList.length],
            hatKind: ["cap", "beret", "sunhat"][idx % 3],
            propKind: "lantern",
            withUmbrella: true,
            pose: "walk",
            pathPts: [
              [-spanHub * 0.42, radBr.userData.deckYAt(-spanHub * 0.42), 0],
              [0, radBr.userData.deckYAt(0), 0],
              [spanHub * 0.42, radBr.userData.deckYAt(spanHub * 0.42), 0]
            ],
            speed: 0.28,
            duration: 9,
            phase: idx * 1.2
          }, animators);
          radBr.add(hubWalker);
        } else {
          // Longer crossings are split by a stone landing.
          const midHubX = (hubEdgeX + shoreEdgeX) * 0.5, midHubZ = (hubEdgeZ + shoreEdgeZ) * 0.5;
          addM(worldGroup, new THREE.CylinderGeometry(0.55, 0.62, 0.14, 8), mat(pal.cliffHex, { flatShading: true }), [midHubX, -0.1, midHubZ]);
          addM(worldGroup, new THREE.CylinderGeometry(0.58, 0.55, 0.06, 8), mat(pal.stucco, { flatShading: true }), [midHubX, 0.0, midHubZ]);
          for (const side of [-1, 1]) {
            const step = addM(worldGroup, new THREE.CylinderGeometry(.29,.35,.22,6), mat(pal.pebble),
              [midHubX - uz*.61*side, -.09, midHubZ + ux*.61*side]);
            step.userData.nodeKey = mem.id;
            pickTargets.push(step);
          }
          const partLen = spanHub * 0.46;
          const rb1 = lanternBridge(partLen, 0.54, 0.28);
          rb1.position.set((hubEdgeX + midHubX) * 0.5, -0.06, (hubEdgeZ + midHubZ) * 0.5);
          rb1.rotation.y = -hubAng;
          const rb2 = lanternBridge(partLen, 0.54, 0.28);
          rb2.position.set((midHubX + shoreEdgeX) * 0.5, -0.06, (midHubZ + shoreEdgeZ) * 0.5);
          rb2.rotation.y = -hubAng;
          [rb1, rb2].forEach((rb) => {
            rb.traverse((ch) => { if (ch.isMesh) { ch.userData.nodeKey = mem.id; pickTargets.push(ch); } });
            worldGroup.add(rb);
          });
          const midHost = buildMiniPerson({
            scale: 0.74,
            coatHex: coatList[idx % coatList.length],
            pose: "wave",
            propKind: "lantern",
            hatKind: "beret",
            withUmbrella: true,
            phase: idx * 0.9
          }, animators);
          midHost.position.set(midHubX, 0.04, midHubZ);
          midHost.rotation.y = -hubAng + Math.PI * 0.5;
          worldGroup.add(midHost);
        }
      });

      // Neighbor bridges keep their own destination IDs.
      const brPairs = currentBridges.length
        ? currentBridges
        : gathering && count===2 ? [] : safeMembers.map((m, i) => ({
            id: `bridge-${i}`,
            fromId: m.id,
            toId: safeMembers[(i + 1) % count].id
          }));

      brPairs.slice(0, Math.max(count, 10)).forEach((brDef, bIdx) => {
        const A = memberPosMap.get(brDef.fromId);
        const B = memberPosMap.get(brDef.toId);
        if (!A || !B || A === B) return;

        let [ax, az] = worldShoreFromIsland(A, B.x, B.z);
        let [bx, bz] = worldShoreFromIsland(B, A.x, A.z);
        if (count === 2) {
          const side = bIdx % 2 ? -1 : 1;
          const offset = effRx * .76 * side;
          const reach = effRz * Math.pow(1 - Math.pow(.76, 4), .25);
          const edge = m => [m.x * (1 - reach/ringR) + Math.sin(.44)*offset,
                             m.z * (1 - reach/ringR) + Math.cos(.44)*offset];
          [ax, az] = edge(A);
          [bx, bz] = edge(B);
        }
        const chord = Math.hypot(bx - ax, bz - az);
        const ang = Math.atan2(bz - az, bx - ax);
        const ux = (bx - ax) / (chord || 1), uz = (bz - az) / (chord || 1);
        const midX = (ax + bx) * 0.5, midZ = (az + bz) * 0.5;
        const brLen = Math.max(2.0, chord + 0.34);

        const dockA = buildWoodenPier(0.72);
        dockA.position.set(ax - ux * 0.1, -0.04, az - uz * 0.1);
        dockA.rotation.y = -ang;
        worldGroup.add(dockA);

        const dockB = buildWoodenPier(0.72);
        dockB.position.set(bx + ux * 0.1, -0.04, bz + uz * 0.1);
        dockB.rotation.y = -ang + Math.PI;
        worldGroup.add(dockB);

        const br = lanternBridge(brLen, 0.66, clamp(brLen * 0.13, 0.34, 0.68));
        br.position.set(midX, -0.04, midZ);
        br.rotation.y = -ang;
        br.traverse((ch) => { if (ch.isMesh) { ch.userData.nodeKey = brDef.id; pickTargets.push(ch); } });
        worldGroup.add(br);

        // Two cheerful friends walking across the grand bridge connecting their islands!
        const dY = br.userData.deckYAt;
        for (let wi = 0; wi < 2; wi++) {
          const walker = buildMiniPerson({
            scale: 0.72,
            coatHex: coatList[(bIdx + wi * 3) % coatList.length],
            hatKind: wi === 0 ? "sunhat" : "beret",
            propKind: wi === 0 ? "flowers" : "lantern",
            hasBackpack: wi === 1,
            withUmbrella: true,
            pose: "walk",
            pathPts: [
              [-brLen * 0.42, dY(-brLen * 0.42), wi === 0 ? -0.11 : 0.11],
              [0, dY(0), wi === 0 ? -0.11 : 0.11],
              [brLen * 0.42, dY(brLen * 0.42), wi === 0 ? -0.11 : 0.11]
            ],
            speed: 0.3 + wi * 0.08,
            duration: 9.5,
            phase: bIdx * 1.4 + wi * 4.5
          }, animators);
          br.add(walker);
        }

        const brRing = addM(worldGroup, new THREE.TorusGeometry(0.55, 0.055, 6, 18), mat(pal.brass, { emissive: pal.brass, emissiveIntensity: 0.7 }), [midX, 0.56, midZ], [Math.PI / 2, 0, 0]);
        brRing.visible = currentActiveKey === brDef.id;
        brRing.castShadow = false;
        nodeEntries.set(brDef.id, { key: brDef.id, kind: "bridge", worldPos: new THREE.Vector3(midX, 0.46, midZ), pinLocalY: 0.92, ring: brRing });

        const lt = buildLotusCluster(0.92);
        lt.position.set(midX + Math.sin(bIdx + 1) * 0.85, -0.19, midZ - Math.cos(bIdx + 1) * 0.85);
        worldGroup.add(lt);
      });

      // 4. Origami Boats & Overhead Flapping Cranes in the Lagoon
      for (let b = 0; b < 4; b++) {
        const bt = buildBoat(0.84, b % 2 === 0 ? pal.terracotta : pal.terracottaAlt);
        worldGroup.add(bt);
        animators.push((t) => {
          const u = t * 0.22 + (b * Math.PI * 2) / 4;
          const rOrb = Math.max(4.4, (ringR - effRz) * 0.56 + (b % 2) * 1.15);
          const x = Math.cos(u) * rOrb, z = Math.sin(u) * rOrb;
          bt.position.set(x, -0.18 + Math.sin(t * 2.2 + b) * 0.015, z);
          bt.rotation.y = Math.atan2(Math.sin(u) * rOrb, -Math.cos(u) * rOrb);
        });
      }
      for (let c = 0; c < 3; c++) {
        const cr = buildOrigamiCrane(c === 0 ? 1.15 : 0.92, pal.stucco);
        worldGroup.add(cr);
        const [wL, wR] = cr.userData.wings || [];
        const phase = c * 2.1;
        const craneR = ringR * (0.55 + c * 0.16);
        animators.push((t) => {
          const a = t * 0.22 + phase;
          const x = Math.cos(a) * craneR, z = Math.sin(a) * craneR;
          cr.position.set(x, 3.25 + Math.sin(t * 1.4 + phase) * 0.25, z);
          cr.rotation.y = Math.atan2(-Math.cos(a) * craneR, -Math.sin(a) * craneR);
          const flap = Math.sin(t * 3.8 + phase) * 0.34;
          if (wL) wL.rotation.x = flap;
          if (wR) wR.rotation.x = -flap;
        });
      }
      const archMoteMat = mat(0xffeeb0, { emissive: 0xffc656, emissiveIntensity: 0.88, transparent: true, opacity: 0.72, glow: true });
      const archMoteGeo = new THREE.SphereGeometry(0.045, 6, 5);
      for (let m = 0; m < 18; m++) {
        const mote = addM(worldGroup, archMoteGeo, archMoteMat, [0, 1.4, 0]);
        mote.castShadow = false;
        animators.push((t) => {
          const a = t * 0.18 + m * 0.38;
          const rad = 4.2 + (m % 4) * (ringR * 0.24);
          mote.position.set(Math.cos(a) * rad, 1.15 + (m % 3) * 0.4 + Math.sin(t * 1.4 + m) * 0.2, Math.sin(a) * rad);
        });
      }

      // One soft light atlas for the lanterns on every span.
      worldGroup.updateMatrixWorld(true);
      const lamp = new THREE.Vector3();
      worldGroup.traverse(m => {
        if (m.material === ivory && m.parent !== hubGrp) {
          lamp.setFromMatrixPosition(m.matrixWorld);
          warmth.push(lamp.x,lamp.y,lamp.z);
        }
      });
      const glows = new THREE.BufferGeometry();
      glows.setAttribute("position",new THREE.Float32BufferAttribute(warmth,3));
      const lanterns = new THREE.PointsMaterial({
        size: 1.95, map: haloTex, blending: THREE.AdditiveBlending, transparent: true,
        depthWrite: false, toneMapped: false, opacity: .81
      });
      worldGroup.add(new THREE.Points(glows,lanterns));
      let homes;
      if (gathering) {
        const pts=[];
        for (const entry of nodeEntries.values()) {
          if(!entry.stops)continue;
          entry.stops.forEach((stop,i)=>{
            const v = stop.getWorldPosition(new THREE.Vector3());
            const height=[1.8,2.17,1.1,1.07,1.4,.82,1,1.17,.98,1.85][Number(entry.key.slice(1))] || 1;
            pts.push(v.x,v.y+(i===2?height:.34),v.z+.41);
          });
        }
        const halos=new THREE.BufferGeometry();
        halos.setAttribute('position',new THREE.Float32BufferAttribute(pts,3));
        homes=lanterns.clone();
        const lamps=new THREE.Points(halos,homes);
        worldGroup.add(lamps);
        animators.push(()=>{
          const px=(canvas.clientHeight||740)*camera.zoom/(2*camera.top);
          homes.size=px*1.15;
          lanterns.size=px*.84;
          sparks.material.size=px*.098;
        });
      }
      batchCraft(P);
      illuminants={...P,nightLights,lanterns,homes};
      envCtrl.setWorldRefs({
        glowMats: P.glowMats,
        snowCaps: P.snowCaps,
        wetMats: P.wetMats,
        nightBeams: P.nightBeams,
        rainProps: P.rainProps,
        nightLights
      });
      lightScene();
      if (gathering) {
        clockLight(hour);
        currentMembers.forEach((m,i)=>setClimate(i,m.season??baseSeasons[i],m.sky??0));
      }
    }

    function focusNode(key, instant = false) {
      currentActiveKey = key;
      if (gathering) {
        nodeEntries.forEach(n => { if(n.ring) n.ring.visible = n.key === key; });
        return;
      }
      const entry = nodeEntries.get(key) || nodeEntries.get("hub");
      if (entry) {
        if (entry.kind === "member") {
          desiredLook.set(entry.worldPos.x, 0.35, entry.worldPos.z);
          desiredCamDist = Math.max(14.4, 18.8 / camera.aspect);
        } else if (entry.kind === "bridge") {
          desiredLook.set(entry.worldPos.x, 0.3, entry.worldPos.z);
          desiredCamDist = 17.8;
        } else {
          desiredLook.set(0, 0.25, 0);
          desiredCamDist = overviewDist;
        }
        if (instant) {
          lookTarget.copy(desiredLook);
          camDist = desiredCamDist;
          framing = entry.kind === "hub" ? .74 * extent * extent / overviewDist : 0;
        }
      }
      nodeEntries.forEach((n) => { if (n.ring) n.ring.visible = n.key === key; });
    }

    function setMembersData(nextMembers = [], nextBridges = []) {
      const nextSig = membersSignature(nextMembers, nextBridges);
      if (nextSig !== currentSig) {
        currentMembers = nextMembers.slice();
        currentBridges = nextBridges.slice();
        rebuildArchipelago();
        focusNode(currentActiveKey, false);
      }
    }

    rebuildArchipelago();
    focusNode(currentActiveKey, true);
    resize();

    const ro = typeof ResizeObserver !== "undefined" ? new ResizeObserver(resize) : null;
    ro?.observe(canvas);
    let isVisible = true;
    const io = typeof IntersectionObserver !== "undefined" ? new IntersectionObserver((ents) => { isVisible = ents.some((x) => x.isIntersecting); }) : null;
    io?.observe(canvas);

    function setPointer(e) {
      const r = canvas.getBoundingClientRect();
      pointer.x = ((e.clientX - r.left) / r.width) * 2 - 1;
      pointer.y = -((e.clientY - r.top) / r.height) * 2 + 1;
    }
    const inputs = new AbortController();
    const signal = inputs.signal;
    canvas.addEventListener("pointercancel", () => { dragging = false; }, { signal });
    canvas.addEventListener("pointerdown", (e) => { dragging = true; dragDist = 0; lastX = e.clientX; lastY = e.clientY; canvas.setPointerCapture?.(e.pointerId); }, { signal });
    canvas.addEventListener("pointermove", (e) => {
      setPointer(e);
      if (locked && dragging) { dragDist=Math.hypot(e.clientX-lastX,e.clientY-lastY); return; }
      if (dragging) {
        const dx = e.clientX - lastX, dy = e.clientY - lastY;
        dragDist += Math.hypot(dx, dy);
        camYaw -= dx * 0.008;
        camPitch = clamp(camPitch + dy * 0.006, 0.28, 1.12);
        lastX = e.clientX; lastY = e.clientY;
      } else {
        raycaster.setFromCamera(pointer, camera);
        const hits = raycaster.intersectObjects(pickTargets, false);
        canvas.style.cursor = hits[0]?.object?.userData?.nodeKey ? "pointer" : "grab";
      }
    }, { signal });
    canvas.addEventListener("pointerup", (e) => {
      const wasClick = dragging && dragDist < 6;
      dragging = false;
      if (wasClick) {
        setPointer(e);
        raycaster.setFromCamera(pointer, camera);
        const hits = raycaster.intersectObjects(pickTargets, false);
        const key = hits[0]?.object?.userData?.nodeKey;
        if (key) {
          if (!gathering) focusNode(key);
          onSelectNode?.(key);
        }
      }
    }, { signal });
    canvas.addEventListener("wheel", (e) => {
      if (locked || (!e.ctrlKey && Math.abs(e.deltaY) < 4)) return;
      if (gathering) inspecting = true;
      desiredCamDist = clamp(desiredCamDist + e.deltaY * 0.015, 8.5, Math.max(44, overviewDist * 1.24));
    }, { passive: true, signal });

    function moveView(x,y,z,distance){
      const changed=desiredCamDist!==distance||desiredLook.x!==x||desiredLook.y!==y||desiredLook.z!==z;
      if (gathering && (changed || !flightView && (camDist!==distance||!lookTarget.equals(desiredLook)))) {
        flightView={start:performance.now(),distance:camDist,look:lookTarget.clone()};
      }
      desiredLook.set(x,y,z);desiredCamDist=distance;
    }

    const projVec = new THREE.Vector3();
    let raf = 0, alive = true;
    const t0 = performance.now();
    function frame(now) {
      if (!alive) return;
      if (isVisible) {
        const t = (now - t0) * 0.001;
        envCtrl.sync(t);
        for (const fn of animators) fn(t);
        if (gathering && flightView) {
          // Stop at a precise time. The islands must stop drifting under the
          // pointer even on a slow computer, including immediate follow-ups.
          const f=flightView;
          const progress=reduced.matches?1:clamp((now-f.start)/460,0,1);
          if(progress===1) {
            camDist=desiredCamDist;lookTarget.copy(desiredLook);flightView=null;
          }else{
            const q=progress*progress*(3-2*progress);
            camDist=1/((1-q)/f.distance+q/desiredCamDist);
            lookTarget.lerpVectors(f.look,desiredLook,q*camDist/desiredCamDist);
          }
        } else {
          lookTarget.lerp(desiredLook, 0.09);
          camDist += (desiredCamDist - camDist) * 0.09;
        }
        camera.position.set(
          lookTarget.x + Math.sin(camYaw) * Math.cos(camPitch) * camDist,
          lookTarget.y + Math.sin(camPitch) * camDist,
          lookTarget.z + Math.cos(camYaw) * Math.cos(camPitch) * camDist
        );
        const offset = !gathering && currentActiveKey === "hub" ? .74 * extent * extent / overviewDist * Math.min(1, camDist / overviewDist) : 0;
        framing += (offset - framing) * .1;
        const dx = Math.sin(camYaw)*framing, dz = Math.cos(camYaw)*framing;
        camera.position.x += dx; camera.position.z += dz;
        camera.lookAt(lookTarget.x + dx, lookTarget.y, lookTarget.z + dz);
        if (gathering) {
          const a = camera.aspect, angle = Math.abs(Math.sin(camYaw));
          const half = Math.max((20.65 - 2.4*angle) / a, (14.25 + 4*angle)*Math.sin(camPitch) + 1.85);
          camera.top = half; camera.bottom = -half;
          camera.left = -half*a; camera.right = half*a;
          camera.zoom = overviewDist / camDist;
          camera.updateProjectionMatrix();
        }
        renderer.render(scene, camera);

        if (onProjectPins) {
          const pins = [];
          nodeEntries.forEach((n) => {
            projVec.set(n.worldPos.x, n.worldPos.y + n.pinLocalY, n.worldPos.z).project(camera);
            if (projVec.z < 1) {
              pins.push({
                key: n.key,
                kind: n.kind,
                active: n.key === currentActiveKey,
                ...(gathering && n.stops ? {stops:n.stops.map((stop,j) => {
                  const v = stop.getWorldPosition(new THREE.Vector3());
                  v.y += j===2?1.38:.84;
                  if(j===2)v.x+=.94;
                  v.z+=.28;
                  v.project(camera);
                  return [(v.x*.5+.5)*100,(-v.y*.5+.5)*100];
                })} : {}),
                xPct: (projVec.x * 0.5 + 0.5) * 100,
                yPct: (-projVec.y * 0.5 + 0.5) * 100
              });
            }
          });
          onProjectPins(pins);
        }
      }
      raf = requestAnimationFrame(frame);
    }
    raf = requestAnimationFrame(frame);

    return {
      focusNode,
      setMembersData,
      setStyle(nextStyle) { if (nextStyle !== currentStyle) { currentStyle = nextStyle; rebuildArchipelago(); focusNode(currentActiveKey, true); } },
      setPalette(nextPalId) { if (nextPalId !== currentPaletteId) { currentPaletteId = nextPalId; rebuildArchipelago(); focusNode(currentActiveKey, true); } },
      setTimeOfDay(nextTime) { if (nextTime && nextTime !== currentTimeOfDay) { currentTimeOfDay = nextTime; lightScene(); } },
      setWeather(nextWeather) { if (nextWeather && nextWeather !== currentWeather) { currentWeather = nextWeather; lightScene(); } },
      zoomBy(d) { desiredCamDist = clamp(desiredCamDist + d * 1.4, 8.5, Math.max(44, overviewDist * 1.24)); },
      setHour: clockLight,
      setClimate,
      showKeepsakes(seats, inspect, select, hoverNumber) {
        if(!gathering?.keepsake)return;
        for(const [key,n] of nodeEntries) {
          if(n.kind!=='member')continue;
          const i=Number(key.slice(1)),seat=seats[i];
          const selected=seat.marks.find(card=>card.number===hoverNumber)||seat.mark;
          // Only the most recent piece at a site is on top. The shore line
          // retains every revealed card, including two at the same address.
          const display=new Map(seat.marks.map(card=>[card.at,card]));
          if(selected)display.set(selected.at,selected);
          n.pieces ||= new Map();
          for (const {at,kind,number} of display.values()){
            if(n.pieces.has(number))continue;
            const model=gathering.keepsake(THREE,kind);
            n.stops[at].getWorldPosition(model.position);
            model.position.y+=at===2?1.38:.84;
            if(at===2)model.position.x+=.94;
            model.position.z+=.28;
            worldGroup.add(model);n.pieces.set(number,model);
            const base=model.position.y;
            animators.push(t=>{
              if(!model.visible)return;
              model.position.y=base+Math.sin(t*1.75+i)*.042+(model.userData.lift||0);
              model.rotation.y=.24*Math.sin(t*.92+at);
              model.rotation.x=-.39;
            });
          }
          n.pieces.forEach((piece,number)=>{
            const active=number===selected?.number;
            piece.visible=active||[...display.values()].some(card=>card.number===number);
            const close=inspect===i;
            piece.userData.lift=active&&close?.26:0;
            piece.scale.setScalar(active?(close?1.54:select===i?1.04:.83):close?.81:.47);
          });
        }
      },
      lock(value) { locked = !!value; dragging = false; },
      inspect(key) {
        const n = nodeEntries.get(key);
        if (!gathering || !n) return;
        inspecting = true;
        moveView(n.worldPos.x,n.worldPos.y-.55,n.worldPos.z,19);
        camYaw = homeYaw; camPitch = homePitch;
      },
      resetView() { inspecting = false; currentActiveKey = "hub"; camYaw = homeYaw; camPitch = homePitch; moveView(0,.25,0,overviewDist); nodeEntries.forEach((n) => { if (n.ring) n.ring.visible = n.key === "hub"; }); },
      dispose() { alive = false; inputs.abort(); cancelAnimationFrame(raf); ro?.disconnect(); io?.disconnect(); disposeWorld(); duskSky.dispose(); sun.shadow.dispose(); envCtrl.dispose(); renderer.dispose(); }
    };
  }

  global.Diorama3DEngine = { mountSquadArchipelago };
})(window);
