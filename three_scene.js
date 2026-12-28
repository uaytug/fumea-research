/* Fumea-Omni-MoE Precision Brutalist 3D Architectural CAD Topology Engine
 * Dark-obsidian precision CAD blueprint sculpture visualizing Prelude (2L) ->
 * Looped Sparse MoE Core (4L/12E in v0.1, 8L/16E in v0.2 G_stack) with crisp
 * matte slate slabs, EdgesGeometry wireframes, Top-2 #E8FF47 routed expert cubes,
 * brushed brass #C9A227 Always-On Shared Expert pillars, hairline LineLoop MoLo
 * recurrence trajectory rails (r=1..6) with geometric octahedron/cube packet
 * ticks, MoLA (j<t) cross-loop KV rail, Show-o white dashed diffusion frame,
 * Dense Coda (2L), and Dual Output Head monolith.
 *
 * Public API:
 *   window.FumeaThreeScene.mount(containerEl, opts)
 *   window.FumeaThreeVisualizer (backward-compatible class wrapper)
 */
(function () {
  'use strict';

  const MODALITY_META = {
    special: {
      key: 'special',
      loops: 1,
      label: 'Special Control Registry (r=1)',
    },
    nl_text: {
      key: 'nl_text',
      loops: 3,
      label: 'Turkish / Natural Language (r=3)',
    },
    speech_mimi: {
      key: 'speech_mimi',
      loops: 3,
      label: 'Mimi 24kHz Speech (r=3, Q0=2.0x)',
    },
    code: {
      key: 'code',
      loops: 4,
      label: 'Dedicated Code + FIM (r=4)',
    },
    music_wavtok: {
      key: 'music_wavtok',
      loops: 4,
      label: 'WavTokenizer 40Hz Music (r=4)',
    },
    vision_cosmos: {
      key: 'vision_cosmos',
      loops: 6,
      label: 'Cosmos Vision/Video + Show-o Diffusion (r=6)',
    },
  };

  // Strict Precision Brutalist CAD themes — zero fog haze, zero neon, zero glow orbs
  const SCENE_THEMES = {
    dark: {
      bgHex: 0x0A0A0B,
      bgCss: '#0A0A0B',
      gridCenter: 0x2A2A30,
      gridLines: 0x1C1C20,
      datumFrame: 0x2A2A30,
      ambientColor: 0xFFFFFF,
      ambientIntensity: 0.72,
      keyColor: 0xFFFFFF,
      keyIntensity: 0.95,
      fillColor: 0xD4D4D8,
      fillIntensity: 0.35,
      slabFill: 0x141417,
      slabEdge: 0x6E6E77,
      slabEdgeStrong: 0xFFFFFF,
      codaEdge: 0xFFFFFF,
      sharedFill: 0x18181B,
      sharedCoreBrass: 0xC9A227,
      sharedEdge: 0xFFFFFF,
      expertIdleFill: 0x141417,
      expertIdleEdge: 0x52525B,
      expertNewEdge: 0xD4D4D8,
      expertActiveFill: 0xE8FF47,
      expertActiveEdge: 0xFFFFFF,
      spokeColor: 0xE8FF47,
      ringBus: 0x2A2A30,
      spineRail: 0x3F3F46,
      spineTick: 0xFFFFFF,
      loopIdleRail: 0x52525B,
      loopActiveRail: 0xE8FF47,
      loopPacketFill: 0xE8FF47,
      loopPacketEdge: 0x0A0A0B,
      molaRail: 0xC9A227,
      diffFrame: 0xFFFFFF,
      diffAccent: 0xE8FF47,
      highlightColor: 0xE8FF47,
      embIdleFill: 0x141417,
      embIdleEdge: 0x52525B,
      embActiveFill: 0xE8FF47,
      embActiveEdge: 0xFFFFFF,
      headFill: 0x141417,
      headEdge: 0xFFFFFF,
      fallbackText: '#FFFFFF',
      fallbackSub: '#8A8A93',
      fallbackBorder: '#2A2A30',
      fallbackBg: '#0E0E10',
    },
    light: {
      bgHex: 0xFAFAFA,
      bgCss: '#FAFAFA',
      gridCenter: 0xD4D4D8,
      gridLines: 0xEBEBED,
      datumFrame: 0xD4D4D8,
      ambientColor: 0xFFFFFF,
      ambientIntensity: 0.95,
      keyColor: 0xFFFFFF,
      keyIntensity: 0.85,
      fillColor: 0xE4E4E7,
      fillIntensity: 0.35,
      slabFill: 0xFFFFFF,
      slabEdge: 0x71717A,
      slabEdgeStrong: 0x0A0A0B,
      codaEdge: 0x0A0A0B,
      sharedFill: 0xF4F4F5,
      sharedCoreBrass: 0x8A6D0B,
      sharedEdge: 0x0A0A0B,
      expertIdleFill: 0xFFFFFF,
      expertIdleEdge: 0xA1A1AA,
      expertNewEdge: 0x18181B,
      expertActiveFill: 0x0A0A0B,
      expertActiveEdge: 0x8A6D0B,
      spokeColor: 0x0A0A0B,
      ringBus: 0xD4D4D8,
      spineRail: 0xA1A1AA,
      spineTick: 0x0A0A0B,
      loopIdleRail: 0xD4D4D8,
      loopActiveRail: 0x0A0A0B,
      loopPacketFill: 0x0A0A0B,
      loopPacketEdge: 0xE8FF47,
      molaRail: 0x8A6D0B,
      diffFrame: 0x0A0A0B,
      diffAccent: 0x8A6D0B,
      highlightColor: 0x0A0A0B,
      embIdleFill: 0xFFFFFF,
      embIdleEdge: 0xA1A1AA,
      embActiveFill: 0x0A0A0B,
      embActiveEdge: 0x8A6D0B,
      headFill: 0xFFFFFF,
      headEdge: 0x0A0A0B,
      fallbackText: '#0A0A0B',
      fallbackSub: '#71717A',
      fallbackBorder: '#D4D4D8',
      fallbackBg: '#FFFFFF',
    },
  };

  function normalizeGroup(groupId) {
    if (!groupId) return null;
    const g = String(groupId).toLowerCase();
    if (g === 'emb' || g === 'tok_emb' || g === 'embedding') return 'embedding';
    if (g === 'prelude' || g.startsWith('prelude')) return 'prelude';
    if (g === 'coda' || g.startsWith('coda')) return 'coda';
    if (g === 'lm_head' || g === 'head' || g === 'output' || g === 'dual_head' || g === 'final_norm' || g === 'norms') {
      return 'lm_head';
    }
    if (g === 'moe_core_shared' || g === 'core_shared') return 'moe_core_shared';
    if (g === 'moe_core_experts' || g === 'core_experts' || g === 'core_router' || g === 'experts') {
      return 'moe_core_experts';
    }
    if (g === 'moe_core_mola' || g === 'core_mola' || g === 'mola_highway' || g === 'molo_loop' || g === 'loop') {
      return 'molo_loop';
    }
    if (g === 'moe_core_attn' || g === 'core_attn' || g === 'moe_core' || g === 'core') {
      return 'moe_core';
    }
    if (g === 'diffusion' || g === 'showo') return 'diffusion';
    return g;
  }

  function disposeObject3D(obj) {
    if (!obj) return;
    if (obj.children && obj.children.length > 0) {
      for (let i = obj.children.length - 1; i >= 0; i--) {
        disposeObject3D(obj.children[i]);
      }
    }
    if (obj.geometry && typeof obj.geometry.dispose === 'function') {
      obj.geometry.dispose();
    }
    if (obj.material) {
      if (Array.isArray(obj.material)) {
        for (const m of obj.material) {
          if (m && typeof m.dispose === 'function') m.dispose();
        }
      } else if (typeof obj.material.dispose === 'function') {
        obj.material.dispose();
      }
    }
  }

  function renderWebGLFallback(containerEl, theme) {
    const th = SCENE_THEMES[theme] || SCENE_THEMES.dark;
    containerEl.innerHTML =
      '<div style="display:flex;flex-direction:column;align-items:center;justify-content:center;' +
      'width:100%;height:100%;min-height:420px;padding:28px;text-align:center;' +
      'background:' + th.fallbackBg + ';color:' + th.fallbackText + ';' +
      'border:1px solid ' + th.fallbackBorder + ';border-radius:0;' +
      'font-family:\'JetBrains Mono\',ui-monospace,monospace;">' +
      '<div style="font-size:12px;font-weight:700;letter-spacing:0.1em;margin-bottom:8px;">' +
      '3D WEBGL CAD CONTEXT UNAVAILABLE</div>' +
      '<div style="font-size:11px;color:' + th.fallbackSub + ';max-width:440px;line-height:1.6;">' +
      'WebGL hardware acceleration is disabled in this browser environment. ' +
      'Use the 2D Computational Graph tab (SVG) or State Dict Tensor Explorer for full inspection.' +
      '</div></div>';
  }

  function createNoopController(containerEl, initialState) {
    const st = { ...initialState };
    renderWebGLFallback(containerEl, st.theme);
    return {
      setVersion(v) { st.version = v === 'v01' ? 'v01' : 'v02'; },
      setModality(m) { st.modality = m; },
      setDiffusion(b) { st.diffusion = Boolean(b); },
      setAutoRotate(b) { st.autoRotate = Boolean(b); },
      setTheme(t) {
        st.theme = t === 'light' ? 'light' : 'dark';
        renderWebGLFallback(containerEl, st.theme);
      },
      setCameraPreset() {},
      highlightBlock() {},
      highlightGroup() {},
      setState(p) {
        if (!p) return;
        if (p.theme) this.setTheme(p.theme);
      },
      resetCamera() {},
      resize() {},
      destroy() { containerEl.innerHTML = ''; },
      dispose() { containerEl.innerHTML = ''; },
    };
  }

  function mountThreeScene(containerEl, opts) {
    if (!containerEl) {
      throw new Error('FumeaThreeScene.mount requires a valid container element.');
    }

    const options = opts || {};
    const state = {
      version: options.version === 'v01' ? 'v01' : 'v02',
      modality: MODALITY_META[options.modality] ? options.modality : 'vision_cosmos',
      diffusion:
        options.diffusion !== undefined
          ? Boolean(options.diffusion)
          : (options.diffusionActive !== undefined ? Boolean(options.diffusionActive) : true),
      autoRotate: options.autoRotate !== undefined ? Boolean(options.autoRotate) : true,
      theme: options.theme === 'light' ? 'light' : 'dark',
    };

    const onSelectBlock =
      typeof options.onSelectBlock === 'function'
        ? options.onSelectBlock
        : (typeof options.onInspect === 'function' ? options.onInspect : function () {});

    if (typeof window.THREE === 'undefined') {
      return createNoopController(containerEl, state);
    }

    const THREE = window.THREE;
    let renderer;
    try {
      renderer = new THREE.WebGLRenderer({
        antialias: true,
        alpha: false,
        powerPreference: 'high-performance',
      });
    } catch (_err) {
      return createNoopController(containerEl, state);
    }

    let disposed = false;
    let rafId = null;

    containerEl.innerHTML = '';
    const initW = containerEl.clientWidth || 760;
    const initH = containerEl.clientHeight || 540;

    renderer.setSize(initW, initH);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.domElement.style.display = 'block';
    renderer.domElement.style.width = '100%';
    renderer.domElement.style.height = '100%';
    renderer.domElement.style.touchAction = 'none';
    containerEl.appendChild(renderer.domElement);

    // Damped spherical orbit camera state
    const camState = {
      theta: 0.62,
      phi: 1.18,
      radius: 25.0,
      lookY: 0.0,
      targetTheta: 0.62,
      targetPhi: 1.18,
      targetRadius: 25.0,
      targetLookY: 0.0,
    };

    const scene = new THREE.Scene();
    scene.fog = null; // Explicitly zero atmospheric haze
    const camera = new THREE.PerspectiveCamera(38, initW / initH, 0.1, 180);

    // Neutral architectural studio lighting (zero colored/neon lights)
    const ambientLight = new THREE.AmbientLight(0xFFFFFF, 0.72);
    const keyLight = new THREE.DirectionalLight(0xFFFFFF, 0.95);
    keyLight.position.set(16, 24, 18);
    const fillLight = new THREE.DirectionalLight(0xD4D4D8, 0.35);
    fillLight.position.set(-14, -10, -16);
    scene.add(ambientLight, keyLight, fillLight);

    const floorGroup = new THREE.Group();
    scene.add(floorGroup);

    const modelGroup = new THREE.Group();
    scene.add(modelGroup);

    // Highlight state
    let highlightGroupName = null;
    let highlightUntil = 0;
    let highlightReticleGroup = null;

    // Scene collections rebuilt on state changes
    let interactiveObjects = [];
    let groupYAnchors = {};
    let expertRings = [];
    let activeSpokes = [];
    let dataPackets = [];
    let loopTrajectories = [];
    let molaTrajectory = null;
    let diffusionFrameGroup = null;
    let headOuterCage = null;
    let headInnerCube = null;

    const clock = new THREE.Clock();
    const raycaster = new THREE.Raycaster();
    raycaster.params.Line = { threshold: 0.38 };
    const pointer = new THREE.Vector2(-9, -9);
    const tmpScaleVec = new THREE.Vector3();

    function getThemeObj() {
      return SCENE_THEMES[state.theme] || SCENE_THEMES.dark;
    }

    function getModObj() {
      return MODALITY_META[state.modality] || MODALITY_META.vision_cosmos;
    }

    function addEdgesWireframe(mesh, colorHex, opacity) {
      const edges = new THREE.EdgesGeometry(mesh.geometry, 15);
      const lineMat = new THREE.LineBasicMaterial({
        color: colorHex,
        transparent: opacity !== undefined && opacity < 1,
        opacity: opacity !== undefined ? opacity : 1,
      });
      const wire = new THREE.LineSegments(edges, lineMat);
      mesh.add(wire);
      return wire;
    }

    function buildSquareFrameLoop(halfSize, y, colorHex, opacity) {
      const pts = [
        new THREE.Vector3(-halfSize, y, -halfSize),
        new THREE.Vector3(halfSize, y, -halfSize),
        new THREE.Vector3(halfSize, y, halfSize),
        new THREE.Vector3(-halfSize, y, halfSize),
      ];
      const geo = new THREE.BufferGeometry().setFromPoints(pts);
      const mat = new THREE.LineBasicMaterial({
        color: colorHex,
        transparent: opacity !== undefined && opacity < 1,
        opacity: opacity !== undefined ? opacity : 1,
      });
      return new THREE.LineLoop(geo, mat);
    }

    function buildCircleLineLoop(radius, y, segments, colorHex, opacity) {
      const pts = [];
      for (let i = 0; i < segments; i++) {
        const a = (i / segments) * Math.PI * 2;
        pts.push(new THREE.Vector3(Math.cos(a) * radius, y, Math.sin(a) * radius));
      }
      const geo = new THREE.BufferGeometry().setFromPoints(pts);
      const mat = new THREE.LineBasicMaterial({
        color: colorHex,
        transparent: opacity !== undefined && opacity < 1,
        opacity: opacity !== undefined ? opacity : 1,
      });
      return new THREE.LineLoop(geo, mat);
    }

    function applyEnvironmentTheme() {
      const th = getThemeObj();
      scene.background = new THREE.Color(th.bgHex);
      scene.fog = null;
      containerEl.style.background = th.bgCss;

      ambientLight.color.setHex(th.ambientColor);
      ambientLight.intensity = th.ambientIntensity;
      keyLight.color.setHex(th.keyColor);
      keyLight.intensity = th.keyIntensity;
      fillLight.color.setHex(th.fillColor);
      fillLight.intensity = th.fillIntensity;

      while (floorGroup.children.length > 0) {
        const c = floorGroup.children[0];
        floorGroup.remove(c);
        disposeObject3D(c);
      }

      // Crisp minimal architectural CAD floor reference grid
      const grid = new THREE.GridHelper(32, 32, th.gridCenter, th.gridLines);
      grid.position.y = -11.8;
      floorGroup.add(grid);

      // Clean outer square CAD datum border on floor plane
      floorGroup.add(buildSquareFrameLoop(16.0, -11.79, th.datumFrame, 1.0));
      floorGroup.add(buildSquareFrameLoop(7.5, -11.78, th.datumFrame, 0.75));
    }

    function clearModelGroup() {
      while (modelGroup.children.length > 0) {
        const obj = modelGroup.children[0];
        modelGroup.remove(obj);
        disposeObject3D(obj);
      }
      interactiveObjects = [];
      groupYAnchors = {};
      expertRings = [];
      activeSpokes = [];
      dataPackets = [];
      loopTrajectories = [];
      molaTrajectory = null;
      diffusionFrameGroup = null;
      headOuterCage = null;
      headInnerCube = null;
      highlightReticleGroup = null;
    }

    function rebuildModel() {
      clearModelGroup();

      const th = getThemeObj();
      const isV02 = state.version === 'v02';
      const nCore = isV02 ? 8 : 4;
      const nExperts = isV02 ? 16 : 12;
      const modInfo = getModObj();
      const loops = modInfo.loops;
      const dEffMod = 4 + nCore * loops;
      const resLabel = isV02 ? '1/sqrt(52)' : '1/sqrt(28)';

      const coreSpacing = isV02 ? 1.26 : 2.12;
      const coreSpan = (nCore - 1) * coreSpacing;
      const coreBottomY = -coreSpan / 2;
      const coreTopY = coreSpan / 2;

      const embY = coreBottomY - 4.45;
      const headY = coreTopY + 4.35;

      groupYAnchors = {
        embedding: embY,
        prelude: coreBottomY - 2.05,
        moe_core: 0.0,
        moe_core_shared: 0.0,
        moe_core_experts: 0.0,
        molo_loop: 0.0,
        diffusion: coreTopY + 2.3,
        coda: coreTopY + 2.2,
        lm_head: headY,
      };

      // 0. Central Vertical Residual Spine Datum Shaft (4 hairline CAD rails, zero glowing cylinders)
      const spineOff = 0.22;
      const spineVerts = [
        -spineOff, embY, -spineOff, -spineOff, headY, -spineOff,
        spineOff, embY, -spineOff, spineOff, headY, -spineOff,
        spineOff, embY, spineOff, spineOff, headY, spineOff,
        -spineOff, embY, spineOff, -spineOff, headY, spineOff,
      ];
      const spineGeo = new THREE.BufferGeometry();
      spineGeo.setAttribute('position', new THREE.Float32BufferAttribute(spineVerts, 3));
      const spineLines = new THREE.LineSegments(
        spineGeo,
        new THREE.LineBasicMaterial({ color: th.spineRail })
      );
      modelGroup.add(spineLines);

      // 1. Disjoint 70,912 Token Embedding CAD Array (6 sharp rectangular blocks on datum ring)
      const sliceOrder = ['special', 'nl_text', 'code', 'speech_mimi', 'music_wavtok', 'vision_cosmos'];
      const embR = 3.55;
      modelGroup.add(buildCircleLineLoop(embR + 0.55, embY, 48, th.ringBus, 1.0));
      modelGroup.add(buildCircleLineLoop(embR - 0.55, embY, 48, th.ringBus, 0.7));

      for (let s = 0; s < sliceOrder.length; s++) {
        const sKey = sliceOrder[s];
        const isSel = sKey === state.modality;
        const ang = (s / sliceOrder.length) * Math.PI * 2;
        const segGeo = new THREE.BoxGeometry(isSel ? 2.15 : 1.95, isSel ? 0.42 : 0.30, isSel ? 0.72 : 0.56);
        const segMat = new THREE.MeshStandardMaterial({
          color: isSel ? th.embActiveFill : th.embIdleFill,
          roughness: 0.84,
          metalness: 0.1,
          flatShading: true,
        });
        const segMesh = new THREE.Mesh(segGeo, segMat);
        segMesh.position.set(Math.cos(ang) * embR, embY, Math.sin(ang) * embR);
        segMesh.rotation.y = -ang + Math.PI / 2;
        const wire = addEdgesWireframe(segMesh, isSel ? th.embActiveEdge : th.embIdleEdge, 1.0);
        segMesh.userData = {
          group: 'embedding',
          wireframe: wire,
          baseEdgeHex: isSel ? th.embActiveEdge : th.embIdleEdge,
          info: {
            id: 'embedding',
            group: 'embedding',
            title: 'Disjoint Token Embedding (70,912 x 1,024)',
            badge: 'EMBEDDING | 6 SLICES',
            shape_in: '[B, S]',
            shape_out: '[B, S, 1024]',
            params_str: '72.61M (72,613,888)',
            formula: 'e_0 = tok_emb[x_ids], untied 128-aligned vocab',
            desc:
              'Unifies 6 non-overlapping token spaces (Special 512, 32K TR Unigram, 16K Code BPE, 16K Mimi Speech, 4K WavTok Music, 640 Cosmos FSQ Vision) into d=1024 with zero cross-modality collision.',
            v01_vs_v02: 'UNCHANGED (72.61M params): copied verbatim in G_stack warm-start.',
          },
        };
        modelGroup.add(segMesh);
        interactiveObjects.push(segMesh);
      }

      // 2. Dense Prelude Stack (x2 sharp matte dark slate slabs with high-contrast EdgesGeometry wireframes)
      for (let p = 0; p < 2; p++) {
        const py = coreBottomY - 2.6 + p * 1.1;
        const geo = new THREE.BoxGeometry(4.7, 0.34, 4.7);
        const mat = new THREE.MeshStandardMaterial({
          color: th.slabFill,
          roughness: 0.86,
          metalness: 0.08,
          flatShading: true,
        });
        const slab = new THREE.Mesh(geo, mat);
        slab.position.y = py;
        const wire = addEdgesWireframe(slab, p === 1 ? th.slabEdgeStrong : th.slabEdge, 1.0);
        slab.userData = {
          group: 'prelude',
          wireframe: wire,
          baseEdgeHex: p === 1 ? th.slabEdgeStrong : th.slabEdge,
          info: {
            id: 'prelude',
            group: 'prelude',
            title: 'Dense Prelude Layer ' + (p + 1) + '/2',
            badge: 'DENSE x2 | GQA 16:4',
            shape_in: '[B, S, 1024]',
            shape_out: '[B, S, 1024]',
            params_str: '22.55M stack (11.28M/L)',
            formula: 'e_pre = Prelude(e_0) | Sandwich RMSNorm + QK-Norm + SwiGLU(2816) | ' + resLabel,
            desc:
              'Dense entry block executed once prior to looping. Prevents early MoE router collapse and produces the shared semantic anchor e_pre reused at every MoLT-KV loop restart.',
            v01_vs_v02: 'Weights copied verbatim (22.55M); residual scale updates 1/sqrt(28) -> 1/sqrt(52).',
          },
        };
        modelGroup.add(slab);
        interactiveObjects.push(slab);
      }

      // 3. Looped Sparse MoE Core (4L x 12E in v0.1, 8L x 16E G_stack in v0.2)
      const expertRadius = isV02 ? 4.65 : 4.25;
      for (let l = 0; l < nCore; l++) {
        const ly = coreBottomY + l * coreSpacing;

        // 3a. Always-On Shared Expert Pillar (matte obsidian + brushed brass #C9A227 core trim + pure white wireframe)
        const shOuterGeo = new THREE.BoxGeometry(1.42, 0.44, 1.42);
        const shOuterMat = new THREE.MeshStandardMaterial({
          color: th.sharedFill,
          roughness: 0.78,
          metalness: 0.14,
          flatShading: true,
        });
        const shMesh = new THREE.Mesh(shOuterGeo, shOuterMat);
        shMesh.position.y = ly;
        const shWire = addEdgesWireframe(shMesh, th.sharedEdge, 1.0);

        // Brushed brass inner architectural core band on Shared Expert
        const brassBandGeo = new THREE.BoxGeometry(1.46, 0.14, 1.46);
        const brassBandMat = new THREE.MeshStandardMaterial({
          color: th.sharedCoreBrass,
          roughness: 0.48,
          metalness: 0.42,
          flatShading: true,
        });
        const brassBand = new THREE.Mesh(brassBandGeo, brassBandMat);
        shMesh.add(brassBand);

        shMesh.userData = {
          group: 'moe_core_shared',
          parentGroup: 'moe_core',
          wireframe: shWire,
          baseEdgeHex: th.sharedEdge,
          info: {
            id: 'core_shared',
            group: 'moe_core_shared',
            title: 'MoE Core Layer ' + (l + 1) + '/' + nCore + ' -- Always-On Shared Expert',
            badge: isV02 ? 'v0.2 G_STACK | SHARED FFN' : 'v0.1 SEED | SHARED FFN',
            shape_in: '[B, S, 1024]',
            shape_out: '[B, S, 1024]',
            params_str: isV02 ? '31.46M stack (3.93M/L)' : '15.73M stack (3.93M/L)',
            formula: 'y_shared = W_down(SiLU(gate) * up), d_ff_expert=1280, 100% active',
            desc:
              'Global always-on SwiGLU expert active for 100% of active MoLo tokens at layer ' +
              (l + 1) +
              ', paired with GQA 16:4 + MoLA cross-loop KV attention and FP32 Sigmoid router.',
            v01_vs_v02: 'G_stack duplicates shared expert stack 4L (15.73M) -> 8L (31.46M).',
          },
        };
        modelGroup.add(shMesh);
        interactiveObjects.push(shMesh);

        // Hairline CAD circular bus ring linking the routed experts
        modelGroup.add(buildCircleLineLoop(expertRadius, ly, 64, th.ringBus, 1.0));

        // 3b. Routed Experts (12 or 16 crisp geometric cubes with hairline EdgesGeometry wireframes)
        const layerExperts = [];
        const cubeDim = isV02 ? 0.50 : 0.58;
        for (let e = 0; e < nExperts; e++) {
          const thetaE = (e / nExperts) * Math.PI * 2;
          const ex = Math.cos(thetaE) * expertRadius;
          const ez = Math.sin(thetaE) * expertRadius;
          const isAddedExpert = isV02 && e >= 12;

          const eGeo = new THREE.BoxGeometry(cubeDim, cubeDim, cubeDim);
          const eMat = new THREE.MeshStandardMaterial({
            color: th.expertIdleFill,
            roughness: 0.85,
            metalness: 0.08,
            flatShading: true,
          });
          const eMesh = new THREE.Mesh(eGeo, eMat);
          eMesh.position.set(ex, ly, ez);
          eMesh.rotation.y = -thetaE;
          const idleEdgeHex = isAddedExpert ? th.expertNewEdge : th.expertIdleEdge;
          const eWire = addEdgesWireframe(eMesh, idleEdgeHex, 1.0);

          eMesh.userData = {
            group: 'moe_core_experts',
            parentGroup: 'moe_core',
            wireframe: eWire,
            baseEdgeHex: idleEdgeHex,
            isAddedExpert,
            info: {
              id: 'core_experts',
              group: 'moe_core_experts',
              title: 'Routed Expert E' + e + ' / ' + nExperts + ' (Core Layer ' + (l + 1) + ')',
              badge: isAddedExpert ? 'G_STACK +4 EXPERT | TOP-2' : 'AUXLOSSFREE MOE TOP-2',
              shape_in: '[N_act, 1024] sorted',
              shape_out: '[N_act, 1024]',
              params_str: isV02 ? '62.91M/L (7.86M active)' : '47.19M/L (7.86M active)',
              formula: 'idx = Top2(sigmoid(W_r x_fp32) + b_i); w_i = 2.5 * s_i / sum(s)',
              desc:
                'DeepSeek-V3 auxiliary-loss-free FP32 Sigmoid MoE expert (SwiGLU d_ff=1280). Only 2 of ' +
                nExperts +
                ' routed experts fire per token; dynamic bias b_i balances load without interfering with gating gradients.' +
                (isAddedExpert ? ' Added during v0.2 G_stack expansion (cloned + 1e-4 noise, init bias=-0.2).' : ''),
              v01_vs_v02: 'Expanded 4L x 12E (188.74M) -> 8L x 16E (503.32M) via G_stack.',
            },
          };
          modelGroup.add(eMesh);
          interactiveObjects.push(eMesh);
          layerExperts.push({ mesh: eMesh, wire: eWire, idleEdgeHex });
        }

        // Dynamic radial routing vectors connecting Shared Core -> Top-2 Active Routed Experts
        const beamPositions = new Float32Array(12);
        const beamGeo = new THREE.BufferGeometry();
        beamGeo.setAttribute('position', new THREE.BufferAttribute(beamPositions, 3));
        const beamMat = new THREE.LineBasicMaterial({ color: th.spokeColor });
        const beamLines = new THREE.LineSegments(beamGeo, beamMat);
        modelGroup.add(beamLines);
        activeSpokes.push({ geo: beamGeo, y: ly });

        expertRings.push({ y: ly, experts: layerExperts });
      }

      // 4. MoLo Recurrence Loops (r=1..6): Precision hairline elliptical CAD LineLoop rails
      // Active rails (r < loops) render in #E8FF47 (dark) / #0A0A0B (light); dormant rails in #52525B
      const maxLoops = 6;
      const ellipseRy = coreSpan * 0.5 + 1.05;
      for (let r = 0; r < maxLoops; r++) {
        const isActiveRail = r < loops;
        const angle = (r / maxLoops) * Math.PI * 2 + Math.PI / 6;
        const rx = expertRadius + 1.55 + (r % 2) * 0.32;
        const segs = 72;
        const pts = [];
        for (let s = 0; s < segs; s++) {
          const theta = (s / segs) * Math.PI * 2;
          // Closed CAD elliptical trajectory looping cleanly outside the expert ring and returning via center
          const rad = Math.cos(theta) * (rx * 0.5) + rx * 0.5 + 0.85;
          const y = Math.sin(theta) * ellipseRy;
          pts.push(new THREE.Vector3(Math.cos(angle) * rad, y, Math.sin(angle) * rad));
        }

        const railGeo = new THREE.BufferGeometry().setFromPoints(pts);
        const railMat = new THREE.LineBasicMaterial({
          color: isActiveRail ? th.loopActiveRail : th.loopIdleRail,
          transparent: !isActiveRail,
          opacity: isActiveRail ? 1.0 : 0.45,
        });
        const railLoop = new THREE.LineLoop(railGeo, railMat);
        railLoop.userData = {
          group: 'molo_loop',
          parentGroup: 'moe_core',
          wireframe: railLoop,
          baseEdgeHex: isActiveRail ? th.loopActiveRail : th.loopIdleRail,
          info: {
            id: 'molo_loop',
            group: 'molo_loop',
            title: 'MoLo Trajectory Rail (Pass r=' + (r + 1) + '/' + maxLoops + (isActiveRail ? ' -- ACTIVE' : ' -- HALTED') + ')',
            badge: 'MOLO r=' + loops + ' | D_EFF=' + dEffMod + 'L',
            shape_in: 'KV^(r) [B, 4, S, 64]',
            shape_out: 'KV^(r+1) [B, 4, S, 64]',
            params_str: (nCore * 20) + ' MoLA scalars + 5.12K loop emb',
            formula: 'h^(r) = e_pre + molt_loop_emb[r-1]; O += sigmoid(g) * SDPA(Q, K_mem[t-1], V_mem[t-1])',
            desc:
              'Precision CAD recurrence trajectory for MoLo pass ' +
              (r + 1) +
              ' of 6. Active modality ' +
              modInfo.label +
              ' executes r=' +
              loops +
              ' active loops (highlighted rails) while halting early on dormant rails to save FLOPs.',
            v01_vs_v02:
              'Same r=1..6 MoLo schedule; effective peak depth scales from 28L (v0.1) -> 52L (v0.2 G_stack).',
          },
        };
        modelGroup.add(railLoop);
        interactiveObjects.push(railLoop);

        if (isActiveRail) {
          const curve = new THREE.CatmullRomCurve3(pts, true);
          loopTrajectories.push({ curve, railLoop });
        }
      }

      // 4b. MoLA Cross-Loop KV Memory Rail (j < t) in brushed brass #C9A227
      {
        const molaPts = [];
        const molaSegs = 64;
        const molaR = expertRadius + 2.35;
        const molaAng = Math.PI * 0.0;
        for (let s = 0; s < molaSegs; s++) {
          const theta = (s / molaSegs) * Math.PI * 2;
          const rad = Math.cos(theta) * (molaR * 0.35) + molaR * 0.65;
          const y = Math.sin(theta) * (ellipseRy + 0.35);
          molaPts.push(new THREE.Vector3(Math.cos(molaAng) * rad, y, Math.sin(molaAng) * rad));
        }
        const molaGeo = new THREE.BufferGeometry().setFromPoints(molaPts);
        const molaMat = new THREE.LineDashedMaterial({
          color: th.molaRail,
          dashSize: 0.35,
          gapSize: 0.18,
        });
        const molaLine = new THREE.LineLoop(molaGeo, molaMat);
        molaLine.computeLineDistances();
        molaLine.userData = {
          group: 'molo_loop',
          parentGroup: 'moe_core',
          wireframe: molaLine,
          baseEdgeHex: th.molaRail,
          info: {
            id: 'mola_highway',
            group: 'moe_core_mola',
            title: 'MoLA Cross-Loop KV Memory Bank (j < t)',
            badge: 'MOLT-KV | PARALLEL',
            shape_in: '[B, 4, S, 64] (prev loop)',
            shape_out: '[B, 4, S, 64] (next loop)',
            params_str: (nCore * 20) + ' gate/decay scalars',
            formula: 'K_read = right_shift_1(K_mem); K_next = alpha*K_mem + (1-alpha)*K_cur',
            desc: 'Right-shifted cross-loop KV memory bank eliminating same-position serial dependency for single-traversal parallel decoding.',
            v01_vs_v02: 'Expanded from 4 core KV banks (v0.1) -> 8 core KV banks (v0.2 G_stack).',
          },
        };
        modelGroup.add(molaLine);
        interactiveObjects.push(molaLine);
        molaTrajectory = new THREE.CatmullRomCurve3(molaPts, true);
      }

      // 5. Dense Coda Stack (x2 sharp matte dark slate slabs with high-contrast white EdgesGeometry)
      for (let c = 0; c < 2; c++) {
        const cy = coreTopY + 1.68 + c * 1.1;
        const geo = new THREE.BoxGeometry(4.7, 0.34, 4.7);
        const mat = new THREE.MeshStandardMaterial({
          color: th.slabFill,
          roughness: 0.86,
          metalness: 0.08,
          flatShading: true,
        });
        const slab = new THREE.Mesh(geo, mat);
        slab.position.y = cy;
        const wire = addEdgesWireframe(slab, c === 1 ? th.codaEdge : th.slabEdge, 1.0);
        slab.userData = {
          group: 'coda',
          wireframe: wire,
          baseEdgeHex: c === 1 ? th.codaEdge : th.slabEdge,
          info: {
            id: 'coda',
            group: 'coda',
            title: 'Dense Coda Layer ' + (c + 1) + '/2',
            badge: 'DENSE x2 | FINAL NORM',
            shape_in: '[B, S, 1024]',
            shape_out: '[B, S, 1024]',
            params_str: '22.55M stack (11.28M/L)',
            formula: 'h_final = FinalRMSNorm(Coda(h_core)) | Scale ' + resLabel,
            desc:
              'Decodes recurrent MoE core states into clean pre-logit representations for both next-token Causal AR prediction and Show-o shift-0 visual unmasking.',
            v01_vs_v02: 'Copied verbatim (22.55M); residual scale updates 1/sqrt(28) -> 1/sqrt(52).',
          },
        };
        modelGroup.add(slab);
        interactiveObjects.push(slab);
      }

      // 6. Show-o Bidirectional Diffusion Path: Crisp geometric white dashed CAD frame linking Coda & Head (v0.2 active)
      if (isV02 && state.diffusion) {
        const diffGroup = new THREE.Group();
        const yBot = coreTopY + 1.15;
        const yTop = headY + 1.05;
        const halfW = 3.15;
        const isVision = state.modality === 'vision_cosmos';

        // Crisp rectangular wireframe box edges rendered with white LineDashedMaterial
        const boxSegs = [
          // bottom square
          -halfW, yBot, -halfW,  halfW, yBot, -halfW,
           halfW, yBot, -halfW,  halfW, yBot,  halfW,
           halfW, yBot,  halfW, -halfW, yBot,  halfW,
          -halfW, yBot,  halfW, -halfW, yBot, -halfW,
          // top square
          -halfW, yTop, -halfW,  halfW, yTop, -halfW,
           halfW, yTop, -halfW,  halfW, yTop,  halfW,
           halfW, yTop,  halfW, -halfW, yTop,  halfW,
          -halfW, yTop,  halfW, -halfW, yTop, -halfW,
          // 4 vertical struts linking Coda -> Dual Head
          -halfW, yBot, -halfW, -halfW, yTop, -halfW,
           halfW, yBot, -halfW,  halfW, yTop, -halfW,
           halfW, yBot,  halfW,  halfW, yTop,  halfW,
          -halfW, yBot,  halfW, -halfW, yTop,  halfW,
          // bidirectional cross-span lattice diagonals on bottom diffusion datum
          -halfW, yBot, -halfW,  halfW, yBot,  halfW,
           halfW, yBot, -halfW, -halfW, yBot,  halfW,
        ];
        const dGeo = new THREE.BufferGeometry();
        dGeo.setAttribute('position', new THREE.Float32BufferAttribute(boxSegs, 3));
        const dMat = new THREE.LineDashedMaterial({
          color: th.diffFrame,
          dashSize: 0.36,
          gapSize: 0.22,
          transparent: !isVision,
          opacity: isVision ? 0.95 : 0.55,
        });
        const dLines = new THREE.LineSegments(dGeo, dMat);
        dLines.computeLineDistances();

        const diffInfo = {
          id: 'diffusion',
          group: 'diffusion',
          title: 'Show-o Bidirectional Visual Attention Frame',
          badge: 'SHOW-O v0.2 | <|mask_tok|>',
          shape_in: '[B, 1, S, S] Hybrid Mask',
          shape_out: 'Shift-0 Visual Logits',
          params_str: '0 extra params (shared weights)',
          formula: 'Mask = Causal(j <= i) OR SameVisualSpan(<|img_start|>..<|img_end|>)',
          desc:
            'Unlocks omnidirectional intra-span attention across Cosmos FSQ visual tokens while keeping text, code, speech, and music strictly causal. Enables 16-step cosine parallel image generation with 10% CFG dropout.',
          v01_vs_v02: 'NEW in v0.2 (v0.1 was pure Causal AR).',
        };
        dLines.userData = {
          group: 'diffusion',
          wireframe: dLines,
          baseEdgeHex: th.diffFrame,
          info: diffInfo,
        };
        diffGroup.add(dLines);
        interactiveObjects.push(dLines);

        // 4 crisp corner node ticks on Show-o frame
        const cornerCoords = [
          [-halfW, yBot, -halfW], [halfW, yBot, -halfW], [halfW, yBot, halfW], [-halfW, yBot, halfW],
          [-halfW, yTop, -halfW], [halfW, yTop, -halfW], [halfW, yTop, halfW], [-halfW, yTop, halfW],
        ];
        for (const cc of cornerCoords) {
          const tickMesh = new THREE.Mesh(
            new THREE.BoxGeometry(0.18, 0.18, 0.18),
            new THREE.MeshBasicMaterial({ color: isVision ? th.diffAccent : th.diffFrame })
          );
          tickMesh.position.set(cc[0], cc[1], cc[2]);
          tickMesh.userData = { group: 'diffusion', info: diffInfo };
          diffGroup.add(tickMesh);
          interactiveObjects.push(tickMesh);
        }

        modelGroup.add(diffGroup);
        diffusionFrameGroup = diffGroup;
      }

      // 7. Dual Output Head Architectural Monolith (70,912 Classes — matte cube inside sharp geometric wireframe cage)
      const headInnerGeo = new THREE.BoxGeometry(1.15, 1.15, 1.15);
      const headInnerMat = new THREE.MeshStandardMaterial({
        color: th.headFill,
        roughness: 0.82,
        metalness: 0.12,
        flatShading: true,
      });
      headInnerCube = new THREE.Mesh(headInnerGeo, headInnerMat);
      headInnerCube.position.y = headY;
      addEdgesWireframe(headInnerCube, isV02 && state.diffusion ? th.loopActiveRail : th.headEdge, 1.0);
      modelGroup.add(headInnerCube);

      const headCageGeo = new THREE.OctahedronGeometry(1.48, 0);
      const headCageEdges = new THREE.EdgesGeometry(headCageGeo, 1);
      headCageGeo.dispose();
      const headCageMat = new THREE.LineBasicMaterial({ color: th.headEdge });
      headOuterCage = new THREE.LineSegments(headCageEdges, headCageMat);
      headOuterCage.position.y = headY;
      modelGroup.add(headOuterCage);

      const headInfo = {
        id: 'lm_head',
        group: 'lm_head',
        title: isV02 && state.diffusion
          ? 'Dual Output Head: Causal AR + Show-o Masked Diffusion'
          : 'Untied Chunked Causal AR LM Head',
        badge: isV02 ? 'DUAL HEAD | 70,912' : 'AR HEAD | 70,912',
        shape_in: '[B, S, 1024]',
        shape_out: '[B, S, 70,912]',
        params_str: '72.61M (72,613,888)',
        formula:
          'logits = (1/4) * W_lm h | L = CE_mod(AR, Q0=' +
          (isV02 ? '2.0x' : '1.0x') +
          ')' +
          (isV02 && state.diffusion ? ' + CE_shift0(Show-o)' : '') +
          ' + 1e-4*Z_loss',
        desc:
          'Untied 70,912-class chunked projection with muP 1/4 logit scaling, Z-Loss (1e-4), modality-balanced CE, Moshi Q0=' +
          (isV02 ? '2.0x' : '1.0x') +
          ' speech weighting' +
          (isV02 && state.diffusion ? ', and Show-o shift-0 masked diffusion loss.' : '.'),
        v01_vs_v02: 'Same 72.61M weights; v0.2 adds Show-o Masked Diffusion + Mimi Q0=2.0x.',
      };
      headInnerCube.userData = {
        group: 'lm_head',
        wireframe: headOuterCage,
        baseEdgeHex: th.headEdge,
        info: headInfo,
      };
      interactiveObjects.push(headInnerCube);

      // 8. Crisp Sharp Geometric Data-Packet Ticks (Octahedron & Cube — ZERO blurry glowing orb spheres!)
      for (let r = 0; r < loopTrajectories.length; r++) {
        for (let k = 0; k < 2; k++) {
          const isLead = k === 0;
          const pGeo = isLead
            ? new THREE.OctahedronGeometry(0.17, 0)
            : new THREE.BoxGeometry(0.16, 0.16, 0.16);
          const pMat = new THREE.MeshBasicMaterial({ color: th.loopPacketFill });
          const pm = new THREE.Mesh(pGeo, pMat);
          addEdgesWireframe(pm, th.loopPacketEdge, 1.0);
          modelGroup.add(pm);
          dataPackets.push({
            mesh: pm,
            t: (k * 0.5 + r * 0.13) % 1.0,
            speed: 0.22 + (r % 2) * 0.035,
            kind: 'loop',
            arcIdx: r,
          });
        }
      }

      // 2 Brass octahedron data ticks along the MoLA KV rail
      if (molaTrajectory) {
        for (let m = 0; m < 2; m++) {
          const mMesh = new THREE.Mesh(
            new THREE.OctahedronGeometry(0.15, 0),
            new THREE.MeshBasicMaterial({ color: th.molaRail })
          );
          modelGroup.add(mMesh);
          dataPackets.push({
            mesh: mMesh,
            t: (m * 0.5 + 0.2) % 1.0,
            speed: 0.18,
            kind: 'mola',
          });
        }
      }

      // 8 Crisp square ticks ascending straight up the vertical residual spine datum
      for (let i = 0; i < 8; i++) {
        const sMesh = new THREE.Mesh(
          new THREE.BoxGeometry(0.14, 0.14, 0.14),
          new THREE.MeshBasicMaterial({ color: th.spineTick })
        );
        modelGroup.add(sMesh);
        dataPackets.push({
          mesh: sMesh,
          t: i / 8,
          speed: 0.16,
          kind: 'spine',
          embY,
          headY,
        });
      }

      // 9. Precision Square CAD Reticle Frame for highlightBlock() (replaces glowing torus halo)
      highlightReticleGroup = new THREE.Group();
      highlightReticleGroup.add(buildSquareFrameLoop(5.4, 0, th.highlightColor, 1.0));
      highlightReticleGroup.add(buildSquareFrameLoop(5.6, 0, th.highlightColor, 0.55));
      highlightReticleGroup.visible = false;
      modelGroup.add(highlightReticleGroup);
    }

    // Pointer / Orbit / Raycast handlers
    const dom = renderer.domElement;
    let dragging = false;
    let dragDist = 0;
    let downX = 0;
    let downY = 0;
    let lastX = 0;
    let lastY = 0;

    function updatePointerNDC(e) {
      const rect = dom.getBoundingClientRect();
      if (rect.width <= 0 || rect.height <= 0) return;
      pointer.x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
      pointer.y = -((e.clientY - rect.top) / rect.height) * 2 + 1;
    }

    function onPointerDown(e) {
      if (e.button !== 0 && e.pointerType === 'mouse') return;
      dragging = true;
      state.autoRotate = false;
      dragDist = 0;
      downX = e.clientX;
      downY = e.clientY;
      lastX = e.clientX;
      lastY = e.clientY;
      dom.style.cursor = 'grabbing';
    }

    function onPointerMove(e) {
      updatePointerNDC(e);
      if (dragging) {
        const dx = e.clientX - lastX;
        const dy = e.clientY - lastY;
        dragDist += Math.hypot(dx, dy);
        lastX = e.clientX;
        lastY = e.clientY;
        camState.targetTheta -= dx * 0.0085;
        camState.targetPhi = Math.max(0.24, Math.min(2.72, camState.targetPhi - dy * 0.0085));
      } else {
        raycaster.setFromCamera(pointer, camera);
        const hits = raycaster.intersectObjects(interactiveObjects, false);
        dom.style.cursor = hits.length > 0 ? 'pointer' : 'grab';
      }
    }

    function onPointerUp() {
      if (!dragging) return;
      dragging = false;
      dom.style.cursor = 'grab';
    }

    function onClick(e) {
      if (dragDist > 5 || Math.hypot(e.clientX - downX, e.clientY - downY) > 5) return;
      updatePointerNDC(e);
      raycaster.setFromCamera(pointer, camera);
      const hits = raycaster.intersectObjects(interactiveObjects, false);
      if (hits.length > 0 && hits[0].object.userData && hits[0].object.userData.info) {
        const info = hits[0].object.userData.info;
        triggerHighlight(info.group);
        onSelectBlock(info, true);
      }
    }

    function onWheel(e) {
      e.preventDefault();
      camState.targetRadius = Math.max(10.5, Math.min(44, camState.targetRadius + e.deltaY * 0.016));
    }

    function handleResize() {
      if (disposed || !containerEl) return;
      const nw = containerEl.clientWidth;
      const nh = containerEl.clientHeight;
      if (nw > 20 && nh > 20) {
        camera.aspect = nw / nh;
        camera.updateProjectionMatrix();
        renderer.setSize(nw, nh);
      }
    }

    dom.style.cursor = 'grab';
    dom.addEventListener('pointerdown', onPointerDown);
    window.addEventListener('pointermove', onPointerMove);
    window.addEventListener('pointerup', onPointerUp);
    dom.addEventListener('click', onClick);
    dom.addEventListener('wheel', onWheel, { passive: false });
    window.addEventListener('resize', handleResize);

    let resizeObs = null;
    if (typeof ResizeObserver !== 'undefined') {
      resizeObs = new ResizeObserver(handleResize);
      resizeObs.observe(containerEl);
    }

    function triggerHighlight(groupId) {
      const g = normalizeGroup(groupId);
      if (!g) return;
      highlightGroupName = g;
      highlightUntil = clock.elapsedTime + 3.4;
      if (groupYAnchors[g] !== undefined) {
        camState.targetLookY = Math.max(-5.5, Math.min(5.5, groupYAnchors[g] * 0.52));
        if (highlightReticleGroup) {
          highlightReticleGroup.position.y = groupYAnchors[g];
          highlightReticleGroup.visible = true;
        }
      }
    }

    function setCameraPreset(preset) {
      state.autoRotate = false;
      if (preset === 'overview') {
        camState.targetTheta = 0.62;
        camState.targetPhi = 1.18;
        camState.targetRadius = 25.0;
        camState.targetLookY = 0.0;
      } else if (preset === 'moe') {
        camState.targetTheta = 0.28;
        camState.targetPhi = 1.42;
        camState.targetRadius = 15.2;
        camState.targetLookY = 0.0;
      } else if (preset === 'loop') {
        camState.targetTheta = 1.48;
        camState.targetPhi = 1.24;
        camState.targetRadius = 21.5;
        camState.targetLookY = 0.0;
      } else if (preset === 'top') {
        camState.targetTheta = 0.35;
        camState.targetPhi = 0.32;
        camState.targetRadius = 24.0;
        camState.targetLookY = 0.0;
      } else if (preset === 'side') {
        camState.targetTheta = 0.0;
        camState.targetPhi = 1.54;
        camState.targetRadius = 23.0;
        camState.targetLookY = 0.0;
      }
    }

    function animate() {
      if (disposed) return;
      rafId = requestAnimationFrame(animate);
      const dt = Math.min(0.05, clock.getDelta());
      const elapsed = clock.elapsedTime;
      const th = getThemeObj();

      if (state.autoRotate) {
        camState.targetTheta += dt * 0.18;
      }

      // Smooth damped camera inertia
      const damp = 1 - Math.exp(-8.5 * dt);
      camState.theta += (camState.targetTheta - camState.theta) * damp;
      camState.phi += (camState.targetPhi - camState.phi) * damp;
      camState.radius += (camState.targetRadius - camState.radius) * damp;
      camState.lookY += (camState.targetLookY - camState.lookY) * damp;

      camera.position.x = camState.radius * Math.sin(camState.phi) * Math.sin(camState.theta);
      camera.position.y = camState.lookY + camState.radius * Math.cos(camState.phi);
      camera.position.z = camState.radius * Math.sin(camState.phi) * Math.cos(camState.theta);
      camera.lookAt(0, camState.lookY, 0);

      // Clean discrete Top-2 active routed expert switching (#E8FF47 surgical fill + crisp wireframe)
      const activePulseStep = Math.floor(elapsed * 1.4);
      expertRings.forEach(function (ring, lIdx) {
        const nE = ring.experts.length;
        const top1 = (activePulseStep + lIdx * 3) % nE;
        let top2 = (activePulseStep * 2 + lIdx * 5 + 4) % nE;
        if (top2 === top1) top2 = (top1 + 3) % nE;

        ring.experts.forEach(function (entry, eIdx) {
          const isHot = eIdx === top1 || eIdx === top2;
          entry.mesh.material.color.setHex(isHot ? th.expertActiveFill : th.expertIdleFill);
          entry.wire.material.color.setHex(isHot ? th.expertActiveEdge : entry.idleEdgeHex);
          const targetS = isHot ? 1.24 : 1.0;
          tmpScaleVec.set(targetS, targetS, targetS);
          entry.mesh.scale.lerp(tmpScaleVec, 0.22);
        });

        // Update crisp CAD routing spokes from center Shared Pillar -> Top-2 active expert cubes
        const sp = activeSpokes[lIdx];
        if (sp && ring.experts[top1] && ring.experts[top2]) {
          const arr = sp.geo.attributes.position.array;
          const p1 = ring.experts[top1].mesh.position;
          const p2 = ring.experts[top2].mesh.position;
          arr[0] = 0; arr[1] = sp.y; arr[2] = 0;
          arr[3] = p1.x; arr[4] = p1.y; arr[5] = p1.z;
          arr[6] = 0; arr[7] = sp.y; arr[8] = 0;
          arr[9] = p2.x; arr[10] = p2.y; arr[11] = p2.z;
          sp.geo.attributes.position.needsUpdate = true;
        }
      });

      // Highlight square CAD reticle & wireframe accent
      const highlightActive = highlightGroupName !== null && elapsed < highlightUntil;
      if (highlightReticleGroup) {
        if (highlightActive) {
          const blink = Math.floor(elapsed * 6) % 2 === 0;
          highlightReticleGroup.visible = true;
          highlightReticleGroup.rotation.y += dt * 0.4;
          const s = blink ? 1.02 : 0.99;
          highlightReticleGroup.scale.set(s, 1, s);
        } else {
          highlightReticleGroup.visible = false;
          highlightGroupName = null;
        }
      }
      for (const obj of interactiveObjects) {
        const ud = obj.userData;
        if (!ud || !ud.wireframe || !ud.wireframe.material || !ud.wireframe.material.color) continue;
        if (ud.group === 'moe_core_experts') continue;
        const matched = highlightActive && (ud.group === highlightGroupName || ud.parentGroup === highlightGroupName);
        ud.wireframe.material.color.setHex(matched ? th.highlightColor : ud.baseEdgeHex);
      }

      // Move crisp octahedron/cube data-packet ticks cleanly along active MoLo rails, MoLA rail, and central spine
      for (const p of dataPackets) {
        p.t = (p.t + dt * p.speed) % 1.0;
        if (p.kind === 'loop' && loopTrajectories[p.arcIdx]) {
          const pos = loopTrajectories[p.arcIdx].curve.getPoint(p.t);
          p.mesh.position.copy(pos);
          p.mesh.rotation.x += dt * 2.2;
          p.mesh.rotation.y += dt * 2.6;
        } else if (p.kind === 'mola' && molaTrajectory) {
          const pos = molaTrajectory.getPoint(p.t);
          p.mesh.position.copy(pos);
          p.mesh.rotation.y += dt * 2.0;
        } else if (p.kind === 'spine') {
          const y = p.embY + p.t * (p.headY - p.embY);
          p.mesh.position.set(0, y, 0);
          p.mesh.rotation.y += dt * 1.4;
        }
      }

      if (headOuterCage) {
        headOuterCage.rotation.y += dt * 0.35;
      }
      if (headInnerCube) {
        headInnerCube.rotation.y -= dt * 0.25;
      }

      renderer.render(scene, camera);
    }

    applyEnvironmentTheme();
    rebuildModel();
    animate();

    function destroy() {
      if (disposed) return;
      disposed = true;
      if (rafId !== null) {
        cancelAnimationFrame(rafId);
        rafId = null;
      }
      dom.removeEventListener('pointerdown', onPointerDown);
      window.removeEventListener('pointermove', onPointerMove);
      window.removeEventListener('pointerup', onPointerUp);
      dom.removeEventListener('click', onClick);
      dom.removeEventListener('wheel', onWheel);
      window.removeEventListener('resize', handleResize);
      if (resizeObs) {
        resizeObs.disconnect();
        resizeObs = null;
      }
      clearModelGroup();
      while (floorGroup.children.length > 0) {
        const c = floorGroup.children[0];
        floorGroup.remove(c);
        disposeObject3D(c);
      }
      renderer.dispose();
      if (dom.parentNode === containerEl) {
        containerEl.removeChild(dom);
      }
    }

    const controller = {
      setVersion(v) {
        const next = v === 'v01' ? 'v01' : 'v02';
        if (next === state.version) return;
        state.version = next;
        rebuildModel();
      },
      setModality(modKey) {
        if (!MODALITY_META[modKey] || modKey === state.modality) return;
        state.modality = modKey;
        rebuildModel();
      },
      setDiffusion(boolVal) {
        const next = Boolean(boolVal);
        if (next === state.diffusion) return;
        state.diffusion = next;
        rebuildModel();
      },
      setAutoRotate(boolVal) {
        state.autoRotate = Boolean(boolVal);
      },
      setTheme(theme) {
        const next = theme === 'light' ? 'light' : 'dark';
        if (next === state.theme) return;
        state.theme = next;
        applyEnvironmentTheme();
        rebuildModel();
      },
      setCameraPreset,
      highlightBlock: triggerHighlight,
      highlightGroup: triggerHighlight,
      setState(partial) {
        if (!partial) return;
        let needRebuild = false;
        let needEnv = false;
        if (partial.version !== undefined && partial.version !== state.version) {
          state.version = partial.version === 'v01' ? 'v01' : 'v02';
          needRebuild = true;
        }
        if (partial.modality !== undefined && MODALITY_META[partial.modality] && partial.modality !== state.modality) {
          state.modality = partial.modality;
          needRebuild = true;
        }
        const diffVal = partial.diffusion !== undefined ? partial.diffusion : partial.diffusionActive;
        if (diffVal !== undefined && Boolean(diffVal) !== state.diffusion) {
          state.diffusion = Boolean(diffVal);
          needRebuild = true;
        }
        if (partial.autoRotate !== undefined) {
          state.autoRotate = Boolean(partial.autoRotate);
        }
        if (partial.theme !== undefined && partial.theme !== state.theme) {
          state.theme = partial.theme === 'light' ? 'light' : 'dark';
          needEnv = true;
          needRebuild = true;
        }
        if (needEnv) applyEnvironmentTheme();
        if (needRebuild) rebuildModel();
      },
      resetCamera() {
        setCameraPreset('overview');
      },
      resize: handleResize,
      destroy,
      dispose: destroy,
    };

    return controller;
  }

  class FumeaThreeVisualizer {
    constructor(containerEl, onInspectCallback, opts) {
      const merged = Object.assign({}, opts || {}, { onSelectBlock: onInspectCallback });
      this._ctrl = mountThreeScene(containerEl, merged);
    }
    setState(s) { this._ctrl.setState(s); }
    setTheme(t) { this._ctrl.setTheme(t); }
    setCameraPreset(p) { this._ctrl.setCameraPreset(p); }
    highlightBlock(g) { this._ctrl.highlightBlock(g); }
    destroy() { this._ctrl.destroy(); }
    dispose() { this._ctrl.destroy(); }
  }

  window.FumeaThreeScene = {
    mount: mountThreeScene,
  };
  window.FumeaThreeVisualizer = FumeaThreeVisualizer;
})();
