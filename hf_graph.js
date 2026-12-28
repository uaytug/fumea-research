/* Fumea-Omni-MoE Precision Brutalist Computational Graph & Architecture Diff Engine
 * Swiss architectural CAD schematic SVG DAG with pan/zoom, multi-granularity
 * in-place stack folding/unfolding, orthogonal MoLo recurrence & MoLA cross-loop
 * KV memory rails, Show-o masked diffusion bypass, and side-by-side v0.1 <-> v0.2
 * G_stack structural diff mode.
 *
 * Public API: window.FumeaHFGraph.mount(containerEl, opts)
 */
(function () {
  'use strict';

  const SVG_NS = 'http://www.w3.org/2000/svg';

  const MODALITY_CONFIG = {
    vision_cosmos: {
      key: 'vision_cosmos',
      label: 'Vision / Video (Cosmos FSQ)',
      shortLabel: 'VISION/VIDEO',
      sliceTag: 'VIS',
      loops: 6,
      sliceRange: '70,272..70,911',
      sliceSize: 640,
    },
    code: {
      key: 'code',
      label: 'Dedicated Code + FIM',
      shortLabel: 'CODE/FIM',
      sliceTag: 'CODE',
      loops: 4,
      sliceRange: '33,280..49,663',
      sliceSize: 16384,
    },
    music_wavtok: {
      key: 'music_wavtok',
      label: 'Music (WavTokenizer 40Hz)',
      shortLabel: 'MUSIC 40HZ',
      sliceTag: 'MUS',
      loops: 4,
      sliceRange: '66,048..70,143',
      sliceSize: 4096,
    },
    nl_text: {
      key: 'nl_text',
      label: 'Turkish / Turkic / STEM NL',
      shortLabel: 'TEXT/NL',
      sliceTag: 'NL',
      loops: 3,
      sliceRange: '512..33,279',
      sliceSize: 32768,
    },
    speech_mimi: {
      key: 'speech_mimi',
      label: 'Speech (Mimi 24kHz RVQ)',
      shortLabel: 'SPEECH',
      sliceTag: 'SPH',
      loops: 3,
      sliceRange: '49,664..66,047',
      sliceSize: 16384,
    },
    special: {
      key: 'special',
      label: 'Special Control Registry',
      shortLabel: 'SPECIAL',
      sliceTag: 'SPEC',
      loops: 1,
      sliceRange: '0..511',
      sliceSize: 512,
    },
  };

  const VOCAB_SLICES = [
    { key: 'special', tag: 'SPEC', size: 512, shadeDark: '#26262B', shadeLight: '#D4D4D8' },
    { key: 'nl_text', tag: 'NL 32K', size: 32768, shadeDark: '#36363D', shadeLight: '#C4C4CC' },
    { key: 'code', tag: 'CODE 16K', size: 16384, shadeDark: '#2C2C32', shadeLight: '#D4D4D8' },
    { key: 'speech_mimi', tag: 'MIMI 16K', size: 16384, shadeDark: '#3F3F46', shadeLight: '#B4B4BC' },
    { key: 'music_wavtok', tag: 'MUS 4K', size: 4096, shadeDark: '#2A2A30', shadeLight: '#D4D4D8' },
    { key: 'vision_cosmos', tag: 'VIS', size: 640, shadeDark: '#4A4A52', shadeLight: '#A1A1AA' },
  ];

  // Exact mathematically verified specs matching FumeaOmniMoEModel.named_parameters()
  const FALLBACK_SPECS = {
    v01: {
      id: 'v01',
      name: 'Fumea-Omni-MoE-v0.1-Seed',
      shortName: 'v0.1-Seed',
      vocabSize: 70912,
      dModel: 1024,
      nHeads: 16,
      nKvHeads: 4,
      dHead: 64,
      dFfDense: 2816,
      dFfExpert: 1280,
      ropeTheta: 100000,
      nPrelude: 2,
      nCore: 4,
      nCoda: 2,
      nShared: 1,
      nRouted: 12,
      topK: 2,
      defaultLoops: 6,
      maxSeqLen: 4096,
      effectiveDepthDefault: 28,
      residualScaleLabel: '1/sqrt(28)',
      residualScaleVal: 1 / Math.sqrt(28),
      maskedDiffusion: false,
      speechQ0Weight: 1.0,
      params: {
        total: 405363792,
        tokEmb: 72613888,
        preludeTotal: 22552832,
        preludePerLayer: 11276416,
        coreTotal: 215024208,
        corePerLayer: 53756052,
        moltLoopEmb: 5120,
        codaTotal: 22552832,
        codaPerLayer: 11276416,
        finalNorm: 1024,
        lmHead: 72613888,
        denseAttnPerLayer: 2621568,
        coreAttnMolaPerLayer: 2621588,
        molaScalarsPerLayer: 20,
        denseFfnPerLayer: 8650752,
        sharedPerLayer: 3932160,
        routerPerLayer: 12288,
        routedAllPerLayer: 47185920,
        routedActivePerLayer: 7864320,
        rmsNormSingle: 1024,
        active1Pass: 102843472,
        activeLoopedPeak: 391532512,
      },
    },
    v02: {
      id: 'v02',
      name: 'Fumea-Omni-MoE-v0.2-Omni-Instruct',
      shortName: 'v0.2-G_stack',
      vocabSize: 70912,
      dModel: 1024,
      nHeads: 16,
      nKvHeads: 4,
      dHead: 64,
      dFfDense: 2816,
      dFfExpert: 1280,
      ropeTheta: 100000,
      nPrelude: 2,
      nCore: 8,
      nCoda: 2,
      nShared: 1,
      nRouted: 16,
      topK: 2,
      defaultLoops: 6,
      maxSeqLen: 4096,
      effectiveDepthDefault: 52,
      residualScaleLabel: '1/sqrt(52)',
      residualScaleVal: 1 / Math.sqrt(52),
      maskedDiffusion: true,
      speechQ0Weight: 2.0,
      params: {
        total: 746249888,
        tokEmb: 72613888,
        preludeTotal: 22552832,
        preludePerLayer: 11276416,
        coreTotal: 555910304,
        corePerLayer: 69488788,
        moltLoopEmb: 5120,
        codaTotal: 22552832,
        codaPerLayer: 11276416,
        finalNorm: 1024,
        lmHead: 72613888,
        denseAttnPerLayer: 2621568,
        coreAttnMolaPerLayer: 2621588,
        molaScalarsPerLayer: 20,
        denseFfnPerLayer: 8650752,
        sharedPerLayer: 3932160,
        routerPerLayer: 16384,
        routedAllPerLayer: 62914560,
        routedActivePerLayer: 7864320,
        rmsNormSingle: 1024,
        active1Pass: 160614048,
        activeLoopedPeak: 738155968,
      },
    },
  };

  // Strict Precision Brutalist Research palette — zero neon, zero gradients, zero glow
  const THEMES = {
    dark: {
      bg: '#0A0A0B',
      gridMinor: '#121215',
      gridMajor: '#18181B',
      nodeBg: '#111111',
      subnodeBg: '#161618',
      nodeHeaderBg: '#161618',
      subnodeHeaderBg: '#1C1C20',
      nodeBorder: '#2A2A30',
      nodeBorderHover: '#52525B',
      groupBg: '#0E0E10',
      groupHeaderBg: '#111111',
      groupBorder: '#2A2A30',
      stackOffsetFill: '#0E0E10',
      stackOffsetBorder: '#242429',
      textPrimary: '#FFFFFF',
      textSecondary: '#D4D4D8',
      textMuted: '#8A8A93',
      edgeStructural: '#52525B',
      edgeSpine: '#FFFFFF',
      edgeSkip: '#52525B',
      edgeMolo: '#E8FF47',
      edgeMola: '#C9A227',
      edgeDiff: '#E8FF47',
      edgeLabelBg: '#0A0A0B',
      edgeLabelBorder: '#2A2A30',
      edgeLabelText: '#D4D4D8',
      selectedStroke: '#FFFFFF',
      surgical: '#E8FF47',
      surgicalBorder: '#E8FF47',
      surgicalBadgeBg: '#E8FF47',
      surgicalBadgeText: '#0A0A0B',
      brass: '#C9A227',
      brassBg: '#161618',
      badgeBg: '#0E0E10',
      badgeBorder: '#2A2A30',
      badgeText: '#D4D4D8',
      foldBg: '#161618',
      foldBorder: '#52525B',
      foldText: '#FFFFFF',
      diffSameBorder: '#2A2A30',
      diffSameBg: '#111111',
      diffSameText: '#8A8A93',
      diffActiveBorder: '#E8FF47',
      diffActiveBg: '#111111',
      diffActiveText: '#E8FF47',
      hudBg: '#0E0E10',
      hudBorder: '#2A2A30',
      hudText: '#D4D4D8',
      expertIdleFill: '#111111',
      expertIdleStroke: '#2A2A30',
      expertIdleText: '#8A8A93',
      expertActiveFill: '#E8FF47',
      expertActiveText: '#0A0A0B',
      expertNewStroke: '#E8FF47',
      tickColor: '#52525B',
    },
    light: {
      bg: '#FAFAFA',
      gridMinor: '#F2F2F4',
      gridMajor: '#EBEBED',
      nodeBg: '#FFFFFF',
      subnodeBg: '#FFFFFF',
      nodeHeaderBg: '#F4F4F5',
      subnodeHeaderBg: '#F4F4F5',
      nodeBorder: '#D4D4D8',
      nodeBorderHover: '#71717A',
      groupBg: '#F7F7F8',
      groupHeaderBg: '#FFFFFF',
      groupBorder: '#D4D4D8',
      stackOffsetFill: '#F4F4F5',
      stackOffsetBorder: '#D4D4D8',
      textPrimary: '#0A0A0B',
      textSecondary: '#3F3F46',
      textMuted: '#71717A',
      edgeStructural: '#71717A',
      edgeSpine: '#0A0A0B',
      edgeSkip: '#A1A1AA',
      edgeMolo: '#0A0A0B',
      edgeMola: '#8A6D0B',
      edgeDiff: '#18181B',
      edgeLabelBg: '#FFFFFF',
      edgeLabelBorder: '#D4D4D8',
      edgeLabelText: '#18181B',
      selectedStroke: '#0A0A0B',
      surgical: '#18181B',
      surgicalBorder: '#0A0A0B',
      surgicalBadgeBg: '#0A0A0B',
      surgicalBadgeText: '#E8FF47',
      brass: '#8A6D0B',
      brassBg: '#FAFAFA',
      badgeBg: '#FAFAFA',
      badgeBorder: '#D4D4D8',
      badgeText: '#3F3F46',
      foldBg: '#FFFFFF',
      foldBorder: '#71717A',
      foldText: '#0A0A0B',
      diffSameBorder: '#D4D4D8',
      diffSameBg: '#FFFFFF',
      diffSameText: '#71717A',
      diffActiveBorder: '#0A0A0B',
      diffActiveBg: '#FFFFFF',
      diffActiveText: '#0A0A0B',
      hudBg: '#FFFFFF',
      hudBorder: '#D4D4D8',
      hudText: '#18181B',
      expertIdleFill: '#F4F4F5',
      expertIdleStroke: '#D4D4D8',
      expertIdleText: '#71717A',
      expertActiveFill: '#0A0A0B',
      expertActiveText: '#E8FF47',
      expertNewStroke: '#8A6D0B',
      tickColor: '#A1A1AA',
    },
  };

  function injectStylesOnce() {
    if (document.getElementById('fumea-hfgraph-styles')) return;
    const style = document.createElement('style');
    style.id = 'fumea-hfgraph-styles';
    style.textContent = `
      .fumea-hfg-root {
        position: relative;
        width: 100%;
        height: 100%;
        min-height: 540px;
        overflow: hidden;
        user-select: none;
        -webkit-user-select: none;
        font-family: 'Space Grotesk', 'IBM Plex Sans', -apple-system, BlinkMacSystemFont, sans-serif;
        border-radius: 0;
      }
      .fumea-hfg-svg {
        display: block;
        width: 100%;
        height: 100%;
        cursor: grab;
        touch-action: none;
      }
      .fumea-hfg-svg.is-dragging {
        cursor: grabbing;
      }
      .fumea-hfg-node {
        cursor: pointer;
      }
      .fumea-hfg-node:not(.is-selected):not(.is-surgical):hover .fumea-hfg-node-box {
        stroke: var(--hfg-hover-border, #52525B);
      }
      .fumea-hfg-fold-btn {
        cursor: pointer;
      }
      .fumea-hfg-fold-btn:hover rect {
        stroke: var(--hfg-fold-hover, #FFFFFF);
      }
      .fumea-hfg-flow-dash {
        animation: fumeaHfgFlow 1.6s linear infinite;
      }
      .fumea-hfg-flow-slow {
        animation: fumeaHfgFlow 2.6s linear infinite;
      }
      @keyframes fumeaHfgFlow {
        from { stroke-dashoffset: 24; }
        to   { stroke-dashoffset: 0; }
      }
      @keyframes fumeaHfgReticle {
        0%   { stroke-opacity: 1; }
        50%  { stroke-opacity: 0.25; }
        100% { stroke-opacity: 1; }
      }
      .fumea-hfg-reticle {
        pointer-events: none;
        animation: fumeaHfgReticle 0.9s steps(2, end) 4;
      }
      .fumea-hfg-hud {
        position: absolute;
        left: 12px;
        bottom: 12px;
        display: flex;
        align-items: center;
        gap: 10px;
        padding: 5px 10px;
        border-radius: 0;
        font-family: 'JetBrains Mono', ui-monospace, monospace;
        font-size: 10.5px;
        letter-spacing: 0.04em;
        text-transform: uppercase;
        pointer-events: none;
        z-index: 4;
      }
      .fumea-hfg-hud-mark {
        display: inline-block;
        width: 7px;
        height: 7px;
        border-radius: 0;
        margin-right: 6px;
        vertical-align: -1px;
      }
    `;
    document.head.appendChild(style);
  }

  function svgEl(tag, attrs, textContent) {
    const el = document.createElementNS(SVG_NS, tag);
    if (attrs) {
      for (const k in attrs) {
        if (Object.prototype.hasOwnProperty.call(attrs, k) && attrs[k] !== undefined && attrs[k] !== null) {
          el.setAttribute(k, String(attrs[k]));
        }
      }
    }
    if (textContent !== undefined && textContent !== null) {
      el.textContent = String(textContent);
    }
    return el;
  }

  function fmtParams(n) {
    if (n === null || n === undefined || !Number.isFinite(n)) return '-';
    if (n >= 1e9) return (n / 1e9).toFixed(2) + 'B';
    if (n >= 1e6) return (n / 1e6).toFixed(2) + 'M';
    if (n >= 1e3) return (n / 1e3).toFixed(1) + 'K';
    return String(Math.round(n));
  }

  function fmtExact(n) {
    if (!Number.isFinite(n)) return '-';
    return Math.round(n).toLocaleString('en-US');
  }

  function fmtRopeTheta(theta) {
    if (!theta) return '100K';
    if (theta >= 1000) return Math.round(theta / 1000) + 'K';
    return String(theta);
  }

  function resolveVersionSpec(data, version) {
    const key = version === 'v01' ? 'v01' : 'v02';
    const base = FALLBACK_SPECS[key];
    const spec = {
      ...base,
      params: { ...base.params },
    };

    if (!data) return spec;

    const arch = data.architecture && data.architecture[key];
    if (arch) {
      if (arch.name) spec.name = arch.name;
      if (Number.isFinite(arch.d_model)) spec.dModel = arch.d_model;
      if (Number.isFinite(arch.n_heads)) spec.nHeads = arch.n_heads;
      if (Number.isFinite(arch.n_kv_heads)) spec.nKvHeads = arch.n_kv_heads;
      if (Number.isFinite(arch.d_head)) spec.dHead = arch.d_head;
      if (Number.isFinite(arch.d_ff_dense)) spec.dFfDense = arch.d_ff_dense;
      if (Number.isFinite(arch.d_ff_expert)) spec.dFfExpert = arch.d_ff_expert;
      if (Number.isFinite(arch.n_prelude)) spec.nPrelude = arch.n_prelude;
      if (Number.isFinite(arch.n_core)) spec.nCore = arch.n_core;
      if (Number.isFinite(arch.n_coda)) spec.nCoda = arch.n_coda;
      if (Number.isFinite(arch.n_shared)) spec.nShared = arch.n_shared;
      if (Number.isFinite(arch.n_routed)) spec.nRouted = arch.n_routed;
      if (Number.isFinite(arch.top_k)) spec.topK = arch.top_k;
      if (Number.isFinite(arch.default_loops)) spec.defaultLoops = arch.default_loops;
      if (Number.isFinite(arch.max_seq_len)) spec.maxSeqLen = arch.max_seq_len;
      if (Number.isFinite(arch.rope_theta)) spec.ropeTheta = arch.rope_theta;
      if (typeof arch.masked_diffusion === 'boolean') spec.maskedDiffusion = arch.masked_diffusion;
      if (Number.isFinite(arch.speech_q0_weight)) spec.speechQ0Weight = arch.speech_q0_weight;

      if (arch.params) {
        if (Number.isFinite(arch.params.total_params)) spec.params.total = arch.params.total_params;
        if (Number.isFinite(arch.params.active_1pass_non_emb_params)) {
          spec.params.active1Pass = arch.params.active_1pass_non_emb_params;
        }
        if (Number.isFinite(arch.params.active_effective_looped_params)) {
          spec.params.activeLoopedPeak = arch.params.active_effective_looped_params;
        }
      }
    }

    const mg = data.model_graph && (data.model_graph[key] || (data.model_graph.versions && data.model_graph.versions[key]));
    if (mg) {
      if (mg.label) spec.name = mg.label;
      if (Number.isFinite(mg.rope_theta)) spec.ropeTheta = mg.rope_theta;
      if (Number.isFinite(mg.total_params)) spec.params.total = mg.total_params;
      if (Number.isFinite(mg.active_1pass_params)) spec.params.active1Pass = mg.active_1pass_params;
      if (Number.isFinite(mg.active_looped_params)) spec.params.activeLoopedPeak = mg.active_looped_params;
      if (Number.isFinite(mg.n_core_layers)) spec.nCore = mg.n_core_layers;
      if (Number.isFinite(mg.n_routed_experts)) spec.nRouted = mg.n_routed_experts;
      if (Number.isFinite(mg.effective_depth)) {
        spec.effectiveDepthDefault = mg.effective_depth;
        spec.residualScaleLabel = mg.residual_scale || ('1/sqrt(' + mg.effective_depth + ')');
        spec.residualScaleVal = Number.isFinite(mg.residual_scale_num)
          ? mg.residual_scale_num
          : 1 / Math.sqrt(mg.effective_depth);
      }
      const nodeList = Array.isArray(mg.nodes) ? mg.nodes : (Array.isArray(mg.blocks) ? mg.blocks : []);
      for (const blk of nodeList) {
        const bid = String(blk.id || blk.group || '').toLowerCase();
        const pVal = blk.params !== undefined ? blk.params : blk.numel;
        if (Number.isFinite(pVal)) {
          if (bid === 'embedding' || bid === 'tok_emb') spec.params.tokEmb = pVal;
          else if (bid === 'prelude') spec.params.preludeTotal = pVal;
          else if (bid === 'moe_core' || bid === 'core') spec.params.coreTotal = pVal;
          else if (bid === 'coda') spec.params.codaTotal = pVal;
          else if (bid === 'final_norm') spec.params.finalNorm = pVal;
          else if (bid === 'output_head' || bid === 'lm_head') spec.params.lmHead = pVal;
        }
        if (Array.isArray(blk.subnodes)) {
          for (const sub of blk.subnodes) {
            const sid = String(sub.id || '').toLowerCase();
            if (sid === 'core_loop_init' && Number.isFinite(sub.params_total)) spec.params.moltLoopEmb = sub.params_total;
            else if (sid === 'core_attn_mola' && Number.isFinite(sub.params_per_layer)) spec.params.coreAttnMolaPerLayer = sub.params_per_layer;
            else if (sid === 'core_moe_router' && Number.isFinite(sub.params_per_layer)) spec.params.routerPerLayer = sub.params_per_layer;
            else if (sid === 'core_moe_shared' && Number.isFinite(sub.params_per_layer)) spec.params.sharedPerLayer = sub.params_per_layer;
            else if (sid === 'core_moe_routed' && Number.isFinite(sub.params_per_layer)) spec.params.routedAllPerLayer = sub.params_per_layer;
            else if (sid === 'prelude_gqa' && Number.isFinite(sub.params_per_layer)) spec.params.denseAttnPerLayer = sub.params_per_layer;
            else if (sid === 'prelude_swiglu' && Number.isFinite(sub.params_per_layer)) spec.params.denseFfnPerLayer = sub.params_per_layer;
          }
        }
      }
    }

    spec.effectiveDepthDefault = spec.nPrelude + spec.nCore * spec.defaultLoops + spec.nCoda;
    spec.residualScaleLabel = '1/sqrt(' + spec.effectiveDepthDefault + ')';
    spec.residualScaleVal = 1 / Math.sqrt(spec.effectiveDepthDefault);
    return spec;
  }

  function resolveModality(data, modKey) {
    const base = MODALITY_CONFIG[modKey] || MODALITY_CONFIG.vision_cosmos;
    const loopsFromData =
      data &&
      data.architecture &&
      data.architecture.v02 &&
      data.architecture.v02.molo_loops &&
      data.architecture.v02.molo_loops[base.key];
    return {
      ...base,
      loops: Number.isFinite(loopsFromData) ? loopsFromData : base.loops,
    };
  }

  function normalizeGroupTarget(groupId) {
    if (!groupId) return null;
    const g = String(groupId).toLowerCase();
    if (g === 'emb' || g === 'tok_emb' || g === 'embedding') return 'embedding';
    if (g === 'prelude' || g.startsWith('prelude')) return 'prelude';
    if (g === 'coda' || g.startsWith('coda')) return 'coda';
    if (g === 'lm_head' || g === 'head' || g === 'output' || g === 'dual_head') return 'lm_head';
    if (g === 'final_norm' || g === 'norms' || g === 'norm') return 'final_norm';
    if (g === 'moe_core_attn') return 'core_attn';
    if (g === 'moe_core_mola' || g === 'mola') return 'core_mola';
    if (g === 'moe_core_shared') return 'core_shared';
    if (g === 'moe_core_experts' || g === 'experts') return 'core_experts';
    if (g === 'moe_core_router' || g === 'router') return 'core_router';
    if (g === 'moe_core' || g === 'core') return 'moe_core';
    if (g === 'molo_loop' || g === 'loop') return 'molo_loop';
    if (g === 'diffusion' || g === 'showo') return 'diffusion';
    return g;
  }

  function buildNodeInfoMap(spec, mod, diffusionEnabled, data) {
    const isV02 = spec.id === 'v02';
    const D = spec.dModel;
    const V = spec.vocabSize;
    const resLbl = spec.residualScaleLabel;
    const ropeLbl = fmtRopeTheta(spec.ropeTheta);
    const dEffMod = spec.nPrelude + spec.nCore * mod.loops + spec.nCoda;
    const p = spec.params;
    const diffActive = isV02 && diffusionEnabled;

    const onePassCore = p.active1Pass - p.preludeTotal - p.codaTotal;
    const effAtMod = p.preludeTotal + p.codaTotal + mod.loops * onePassCore;

    const map = {
      input: {
        id: 'input',
        group: 'input',
        title: 'Input Token Sequence',
        badge: 'INT64 [B, S]',
        shape_in: '[B, S]',
        shape_out: '[B, S]',
        params_str: '0 (discrete IDs)',
        formula: 'x_ids in [0, 70911], S <= ' + spec.maxSeqLen + ' | MoLo budget r(' + mod.key + ') = ' + mod.loops,
        desc:
          'Unified discrete token stream spanning 6 disjoint modality slices (Special 512, Turkish/STEM 32K Unigram, Code 16K BPE, Mimi Speech 16K RVQ, WavTokenizer Music 4K, Cosmos FSQ Vision 640). Active modality: ' +
          mod.label +
          ' (slice ' +
          mod.sliceRange +
          ', MoLo depth r=' +
          mod.loops +
          ').',
        v01_vs_v02:
          'Identical 70,912 disjoint vocabulary contract across v0.1 and v0.2. v0.2 activates <|mask_tok|> (ID 5) for Show-o visual masked diffusion and 4096 sequence context.',
      },
      embedding: {
        id: 'embedding',
        group: 'embedding',
        title: 'Disjoint Token Embedding (tok_emb)',
        badge: 'EMBEDDING',
        shape_in: '[B, S]',
        shape_out: '[B, S, ' + D + ']',
        params_str: fmtParams(p.tokEmb) + ' (' + fmtExact(p.tokEmb) + ')',
        formula: 'e_0 = tok_emb[x_ids], W_emb in R^{70912 x 1024}, init N(0, 0.02^2), untied',
        desc:
          '128-aligned untied embedding table mapping all 6 non-overlapping modality ranges into a single d=1024 latent space. muP keeps input embedding learning rate invariant (lr = base_lr, zero weight decay).',
        v01_vs_v02:
          'UNCHANGED (72,613,888 params): copied verbatim from v0.1 Stage B checkpoint into v0.2 G_stack warm-start.',
      },
      prelude: {
        id: 'prelude',
        group: 'prelude',
        title: 'Dense Prelude Stack (x' + spec.nPrelude + ' Layers)',
        badge: 'DENSE x' + spec.nPrelude,
        shape_in: '[B, S, ' + D + ']',
        shape_out: '[B, S, ' + D + ']',
        params_str: fmtParams(p.preludeTotal) + ' (' + fmtParams(p.preludePerLayer) + '/L)',
        formula: 'e_pre = Prelude_1(Prelude_0(e_0)), Sandwich RMSNorm + GQA 16:4 + SwiGLU(2816)',
        desc:
          'Two dense Transformer layers executed once before recurrence. Stabilizes early cross-modal feature alignment and prevents MoE router collapse by producing the shared anchor representation e_pre.',
        v01_vs_v02:
          'Weights copied verbatim (22,552,832 params). Depth-muP residual scale adjusts from 1/sqrt(28) in v0.1 to 1/sqrt(52) in v0.2.',
      },
      prelude_n1: {
        id: 'prelude_n1',
        group: 'prelude',
        title: 'Prelude Pre-Attention RMSNorm (n1)',
        badge: 'RMSNORM',
        shape_in: '[B, S, ' + D + ']',
        shape_out: '[B, S, ' + D + ']',
        params_str: fmtExact(p.rmsNormSingle) + ' / L (' + fmtExact(p.rmsNormSingle * spec.nPrelude) + ' total)',
        formula: 'y = (x / sqrt(mean(x^2) + 1e-6)) * gamma, computed in FP32',
        desc: 'Pre-attention RMSNorm (first layer of Sandwich-RMSNorm) stabilizes attention inputs across heterogeneous token modalities.',
        v01_vs_v02: 'Identical (1,024 params per Prelude layer).',
      },
      prelude_attn: {
        id: 'prelude_attn',
        group: 'prelude',
        title: 'Prelude GQA Attention (16Q : 4KV)',
        badge: diffActive ? 'GQA + HYBRID' : 'GQA ATTN',
        shape_in: '[B, S, ' + D + ']',
        shape_out: '[B, S, ' + D + ']',
        params_str: fmtParams(p.denseAttnPerLayer) + ' / L',
        formula: 'SDPA(QK-Norm(RoPE(Q, K)), V; scale=1/64, theta=' + ropeLbl + ')',
        desc:
          'Grouped-Query Attention (16 query heads, 4 KV heads, d_head=64) with per-head QK-RMSNorm, RoPE theta=' +
          ropeLbl +
          ', and muP 1/d_head=1/64 scaling.' +
          (diffActive ? ' Applies Show-o hybrid causal + bidirectional intra-span mask inside <|img_start|>..<|img_end|>.' : ''),
        v01_vs_v02:
          'Identical parameter tensor shapes (2,621,568/L). v0.2 enables hybrid bidirectional visual attention mask.',
      },
      prelude_res1: {
        id: 'prelude_res1',
        group: 'prelude',
        title: 'Prelude Residual ' + resLbl + ' + Post-Norm (n2)',
        badge: 'SCALE ' + resLbl.toUpperCase(),
        shape_in: '[B, S, ' + D + ']',
        shape_out: '[B, S, ' + D + ']',
        params_str: fmtExact(p.rmsNormSingle) + ' / L (n2)',
        formula: 'x <- RMSNorm_n2(x + ' + resLbl + ' * attn_delta)',
        desc:
          'Depth-muP residual scaling (' +
          resLbl +
          ' = ' +
          spec.residualScaleVal.toFixed(4) +
          ') followed by Post-Attention RMSNorm (n2) keeps activation variance bounded across deep effective stacks.',
        v01_vs_v02: 'Residual scale updates from 1/sqrt(28) (0.1890) in v0.1 to 1/sqrt(52) (0.1387) in v0.2.',
      },
      prelude_n3: {
        id: 'prelude_n3',
        group: 'prelude',
        title: 'Prelude Pre-FFN RMSNorm (n3)',
        badge: 'RMSNORM',
        shape_in: '[B, S, ' + D + ']',
        shape_out: '[B, S, ' + D + ']',
        params_str: fmtExact(p.rmsNormSingle) + ' / L',
        formula: 'y = RMSNorm_n3(x), eps = 1e-6 (FP32)',
        desc: 'Pre-FFN RMSNorm before Dense SwiGLU projection in each Prelude block.',
        v01_vs_v02: 'Identical (1,024 params per Prelude layer).',
      },
      prelude_ffn: {
        id: 'prelude_ffn',
        group: 'prelude',
        title: 'Prelude Dense SwiGLU FFN',
        badge: 'DENSE FFN',
        shape_in: '[B, S, ' + D + ']',
        shape_out: '[B, S, ' + D + ']',
        params_str: fmtParams(p.denseFfnPerLayer) + ' / L (d_ff=' + spec.dFfDense + ')',
        formula: 'y = W_down(SiLU(gate) * up), [gate, up] = chunk(W_gate_up(x), 2)',
        desc:
          'Fused Gate+Up SwiGLU feed-forward block (2 GEMMs instead of 3: [1024 -> 5632] and [2816 -> 1024]) for higher HBM arithmetic intensity.',
        v01_vs_v02: 'Identical (8,650,752 params per Prelude layer), copied verbatim.',
      },
      prelude_res2: {
        id: 'prelude_res2',
        group: 'prelude',
        title: 'Prelude Residual ' + resLbl + ' + Post-Norm (n4)',
        badge: 'SCALE ' + resLbl.toUpperCase(),
        shape_in: '[B, S, ' + D + ']',
        shape_out: '[B, S, ' + D + ']',
        params_str: fmtExact(p.rmsNormSingle) + ' / L (n4)',
        formula: 'e_pre = RMSNorm_n4(x + ' + resLbl + ' * ffn_out)',
        desc: 'Completes the Sandwich-RMSNorm block and produces the Prelude anchor state e_pre fed into every MoLT-KV loop restart.',
        v01_vs_v02: 'Residual scale updates from 1/sqrt(28) to 1/sqrt(52).',
      },
      moe_core: {
        id: 'moe_core',
        group: 'moe_core',
        title: 'Looped Sparse MoE Core (x' + spec.nCore + ' Physical Layers)',
        badge: 'MOE x' + spec.nCore + ' (r=1..' + spec.defaultLoops + ')',
        shape_in: '[B, S, ' + D + ']',
        shape_out: '[B, S, ' + D + ']',
        params_str: fmtParams(p.coreTotal) + ' physical | ' + fmtParams(effAtMod) + ' active @ r=' + mod.loops,
        formula: 'Core^r(e_pre): ' + spec.nCore + 'L x (' + spec.nShared + ' Shared + Top-' + spec.topK + '/' + spec.nRouted + ' Routed) | D_eff(' + mod.shortLabel + ') = ' + dEffMod + 'L',
        desc:
          'Recurrent Sparse MoE backbone looped r=1..6 times per token via MoLo untied modality depth and MoLT-KV (j<t) cross-loop KV memory. Click to unfold/fold the internal GQA+MoLA and AuxLossFree MoE sub-graph.',
        v01_vs_v02:
          'MAJOR G_STACK EXPANSION: Core 4L -> 8L (cyclic block duplication), Routed Experts 12 -> 16 (+4 cloned experts with 1e-4 noise and bias=-0.2), physical core params 215.02M -> 555.91M (+340.89M), peak looped active 391.53M -> 738.16M.',
      },
      core_restart: {
        id: 'core_restart',
        group: 'moe_core_mola',
        title: 'MoLT-KV Loop Entry & Active Token Mask',
        badge: 'MOLT-KV',
        shape_in: '[B, S, ' + D + ']',
        shape_out: '[B, S, ' + D + ']',
        params_str: fmtParams(p.moltLoopEmb) + ' (molt_loop_emb [5, 1024])',
        formula: 'h_0^(r) = where(budget > r, e_pre + molt_loop_emb[r-1], h_prev)',
        desc:
          'At loop r >= 1, active tokens restart from Prelude anchor e_pre + learned loop-step embedding so Layer 0 projects loop-distinct Q/K/V while reading prior-loop states exclusively via strictly prior-position (j < t) MoLA KV memory. Finished tokens remain frozen, saving MoE FLOPs.',
        v01_vs_v02: 'Identical MoLT-KV parameter tensor ([5, 1024] = 5,120 params), copied verbatim.',
      },
      core_n1: {
        id: 'core_n1',
        group: 'moe_core',
        title: 'Core Pre-Attention RMSNorm (n1)',
        badge: 'RMSNORM',
        shape_in: '[B, S, ' + D + ']',
        shape_out: '[B, S, ' + D + ']',
        params_str: fmtExact(p.rmsNormSingle) + ' / L',
        formula: 'y = RMSNorm_n1(h), eps = 1e-6 (FP32)',
        desc: 'Pre-attention Sandwich RMSNorm for each MoE core layer.',
        v01_vs_v02: 'Duplicated from 4 layers -> 8 layers via G_stack.',
      },
      core_attn: {
        id: 'core_attn',
        group: 'moe_core_attn',
        title: 'Core GQA Attention + QK-Norm + RoPE',
        badge: 'GQA+MOLA',
        shape_in: '[B, S, ' + D + ']',
        shape_out: '[B, S, ' + D + ']',
        params_str: fmtParams(p.coreAttnMolaPerLayer) + ' / L (' + fmtParams(p.coreAttnMolaPerLayer * spec.nCore) + ' stack)',
        formula: 'O = SDPA(Q, K_cur, V_cur) + sigmoid(g) * SDPA(Q, K_mem[t-1], V_mem[t-1]), scale=1/64',
        desc:
          '16-head Query / 4-head KV Grouped-Query Attention (d_head=64) with per-head QK-RMSNorm, RoPE theta=' +
          ropeLbl +
          ', fused with MoLA cross-loop KV readout.' +
          (diffActive ? ' Supports Show-o omnidirectional attention inside visual spans.' : ''),
        v01_vs_v02:
          'G_stack duplicates attention blocks 4L -> 8L (10.49M -> 20.97M total core attention params). v0.2 activates hybrid bidirectional visual mask.',
      },
      core_mola: {
        id: 'core_mola',
        group: 'moe_core_mola',
        title: 'MoLA KV Bank (j < t)',
        badge: 'MOLA KV',
        shape_in: '[B, 4, S, 64] (prev loop)',
        shape_out: '[B, 4, S, 64] (next loop)',
        params_str: p.molaScalarsPerLayer + ' scalars / L (' + p.molaScalarsPerLayer * spec.nCore + ' total)',
        formula: 'K_read = right_shift_1(K_mem); K_next = alpha*K_mem + (1-alpha)*K_cur, alpha=sigmoid(decay)',
        desc:
          'Mixture-of-Loops Attention (U-MoLT / MoLT-KV): right-shifts the previous loop KV bank by 1 token position (j < t) to eliminate same-position cross-loop serial dependency, enabling parallel single-traversal loop decoding at inference with only 16 gate logits + 4 KV decay scalars per layer.',
        v01_vs_v02: 'Expanded from 4 core layers (80 scalars) -> 8 core layers (160 scalars) via G_stack.',
      },
      core_res1: {
        id: 'core_res1',
        group: 'moe_core',
        title: 'Residual ' + resLbl + ' + Post-Attn RMSNorm (n2)',
        badge: 'SCALE ' + resLbl.toUpperCase(),
        shape_in: '[B, S, ' + D + ']',
        shape_out: '[B, S, ' + D + ']',
        params_str: fmtExact(p.rmsNormSingle) + ' / L (n2)',
        formula: 'h <- where(active, RMSNorm_n2(h + ' + resLbl + ' * attn_delta), h)',
        desc:
          'Depth-muP residual scaling (' +
          resLbl +
          ') + Post-Attn RMSNorm (n2), masked by MoLo active_mask so already-halted tokens stay strictly unchanged.',
        v01_vs_v02: 'Residual scale updates from 1/sqrt(28) in v0.1 to 1/sqrt(52) in v0.2.',
      },
      core_n3: {
        id: 'core_n3',
        group: 'moe_core',
        title: 'Core Pre-MoE RMSNorm (n3)',
        badge: 'RMSNORM',
        shape_in: '[B, S, ' + D + ']',
        shape_out: '[B, S, ' + D + ']',
        params_str: fmtExact(p.rmsNormSingle) + ' / L',
        formula: 'y = RMSNorm_n3(h), eps = 1e-6 (FP32)',
        desc: 'Normalizes hidden states prior to parallel Shared Expert and FP32 Sigmoid MoE Router dispatch.',
        v01_vs_v02: 'Duplicated 4L -> 8L via G_stack.',
      },
      core_shared: {
        id: 'core_shared',
        group: 'moe_core_shared',
        title: 'Shared SwiGLU Expert (x1 Always-On)',
        badge: 'SHARED FFN',
        shape_in: '[B, S, ' + D + ']',
        shape_out: '[B, S, ' + D + ']',
        params_str: fmtParams(p.sharedPerLayer) + ' / L (' + fmtParams(p.sharedPerLayer * spec.nCore) + ' stack)',
        formula: 'y_shared = W_down(SiLU(gate) * up), d_ff_expert = ' + spec.dFfExpert,
        desc:
          'Single global always-on SwiGLU expert per core layer (100% active for all active MoLo tokens). Captures cross-modal shared syntax and universal structure while letting routed experts specialize.',
        v01_vs_v02: 'G_stack expands shared expert stack 4L -> 8L (15.73M -> 31.46M total).',
      },
      core_router: {
        id: 'core_router',
        group: 'moe_core_experts',
        title: 'AuxLossFree MoE Top-2 Router (FP32 Sigmoid)',
        badge: 'MOE ROUTER',
        shape_in: '[B, S, ' + D + ']',
        shape_out: 'Top-' + spec.topK + ' / ' + spec.nRouted + ' [B, S, 2]',
        params_str: fmtParams(p.routerPerLayer) + ' / L (' + spec.nRouted + ' x ' + D + ')',
        formula: 's = sigmoid(W_r x_fp32); idx = Top2(s + b_i); w_i = 2.5 * s_i / sum(s_j); b_i -= gamma*sign(load_i - 1/E)',
        desc:
          'DeepSeek-V3 auxiliary-loss-free load balancing: FP32 sigmoid affinity scores determine gating weights (unbiased, route_scale=2.5), while dynamic bias vector b_i affects ONLY Top-2 selection — zero routing interference gradients.',
        v01_vs_v02:
          'Router width expands 12 -> 16 experts per layer (12,288 -> 16,384 params/L). New expert slots E12..E15 initialize with expert_bias = -0.2 for zero-loss warm-start.',
      },
      core_experts: {
        id: 'core_experts',
        group: 'moe_core_experts',
        title: 'Routed SwiGLU Experts (' + spec.nRouted + ' x d_ff=' + spec.dFfExpert + ')',
        badge: 'MOE TOP-' + spec.topK,
        shape_in: '[N_act, ' + D + '] sorted',
        shape_out: '[N_act, ' + D + ']',
        params_str: fmtParams(p.routedAllPerLayer) + ' / L (' + fmtParams(p.routedActivePerLayer) + ' active)',
        formula: 'W_gate_up: [' + spec.nRouted + ', 1024, 2560], W_down: [' + spec.nRouted + ', 1280, 1024] | grouped_mm / bmm',
        desc:
          'Contiguous 3D expert tensors executing zero-drop single-sort Top-2 dispatch via CUDA grouped_mm (or static [E, C, D] bmm on TPU v6e-1). Only 2 of ' +
          spec.nRouted +
          ' experts fire per active token (' +
          ((spec.topK / spec.nRouted) * 100).toFixed(1) +
          '% sparse activation).',
        v01_vs_v02:
          'Expanded from 4L x 12E (188.74M) -> 8L x 16E (503.32M) via G_stack block duplication + 4 cloned experts per layer with 1e-4 perturbation.',
      },
      core_moe_sum: {
        id: 'core_moe_sum',
        group: 'moe_core_experts',
        title: 'MoE Combine (Shared + Weighted Top-2)',
        badge: 'COMBINE',
        shape_in: '[B, S, ' + D + '] x 2',
        shape_out: '[B, S, ' + D + ']',
        params_str: '0 (weighted scatter-add)',
        formula: 'y_moe = y_shared + sum_{k in Top2} w_k * E_k(x)',
        desc: 'Combines the always-on shared expert output with the unbiased Top-2 routed expert outputs scaled by route_scale=2.5.',
        v01_vs_v02: 'Same Top-2 active compute per layer; executed across 8 physical core layers in v0.2 vs 4 in v0.1.',
      },
      core_res2: {
        id: 'core_res2',
        group: 'moe_core',
        title: 'Residual ' + resLbl + ' + Post-MoE RMSNorm (n4)',
        badge: 'SCALE ' + resLbl.toUpperCase(),
        shape_in: '[B, S, ' + D + ']',
        shape_out: '[B, S, ' + D + ']',
        params_str: fmtExact(p.rmsNormSingle) + ' / L (n4)',
        formula: 'h <- where(active, RMSNorm_n4(h + ' + resLbl + ' * y_moe), h)',
        desc: 'Final Sandwich-RMSNorm residual merge of each MoE Core layer before passing to the next physical layer or looping back via MoLo.',
        v01_vs_v02: 'Residual scale updates from 1/sqrt(28) in v0.1 to 1/sqrt(52) in v0.2.',
      },
      molo_loop: {
        id: 'molo_loop',
        group: 'molo_loop',
        title: 'MoLo Untied Per-Modality Recurrence (r=' + mod.loops + ')',
        badge: 'MOLO r=' + mod.loops + 'X',
        shape_in: 'Core Out [B, S, ' + D + ']',
        shape_out: 'Loop r+1 [B, S, ' + D + ']',
        params_str: 'D_eff = ' + dEffMod + 'L (' + fmtParams(effAtMod) + ' eff. active)',
        formula: 'r(mod): Vision=6, Code=4, Music=4, Text=3, Speech=3, Special/Cond=1',
        desc:
          'Mixture of Looped Modalities allocates independent loop depth per token based on modality slice and conditioning mask. For ' +
          mod.label +
          ', tokens traverse the ' +
          spec.nCore +
          '-layer core r=' +
          mod.loops +
          ' times (' +
          dEffMod +
          ' effective layers), saving ' +
          (((6 - mod.loops) / 6) * 100).toFixed(1) +
          '% core FLOPs vs fixed r=6.',
        v01_vs_v02:
          'Same untied MoLo schedule r=1..6; because v0.2 doubles core depth (4L -> 8L), effective depth at r=6 scales from 28L -> 52L.',
      },
      mola_highway: {
        id: 'mola_highway',
        group: 'moe_core_mola',
        title: 'MoLA Cross-Loop KV Memory Highway (j < t)',
        badge: 'MOLT-KV',
        shape_in: 'KV^(r) [B, 4, S, 64]',
        shape_out: 'KV^(r+1) [B, 4, S, 64]',
        params_str: p.molaScalarsPerLayer * spec.nCore + ' gate/decay scalars',
        formula: 'O_mem = sigmoid(g) * SDPA(Q^(r), right_shift(K_mem^(r-1)), right_shift(V_mem^(r-1)))',
        desc:
          'Carries exponential-moving-average KV cache strictly across prior token positions (j < t) from loop r-1 to loop r. Zero same-position cross-loop dependency allows parallel single-traversal decoding in CUDA/MLX harnesses.',
        v01_vs_v02: 'Expanded from 4 core KV banks (v0.1) to 8 core KV banks (v0.2 G_stack).',
      },
      diffusion: {
        id: 'diffusion',
        group: 'diffusion',
        title: 'Show-o Bidirectional Visual Masked Diffusion Path',
        badge: 'SHOW-O v0.2',
        shape_in: '<|mask_tok|> (ID 5) spans',
        shape_out: 'Shift-0 Visual Logits [B, S_vis, 640]',
        params_str: '0 extra params (shared weights)',
        formula: 'Mask_hybrid = Causal(j<=i) OR SameVisualSpan; L_diff = CE_shift0(logits[mask], y_vis)',
        desc:
          'Vectorized hybrid attention mask keeps text/code/speech strictly causal while unlocking full bidirectional attention inside <|img_start|>..<|img_end|> and <|vid_start|>..<|vid_end|> spans, paired with cosine-scheduled discrete masking + 10% CFG dropout for 16-step parallel image synthesis.',
        v01_vs_v02: 'NEW in v0.2: v0.1 was pure Causal AR (enabled_masked_diffusion_v02=False); v0.2 enables dual AR + Show-o Discrete Masked Diffusion.',
      },
      coda: {
        id: 'coda',
        group: 'coda',
        title: 'Dense Coda Stack (x' + spec.nCoda + ' Layers)',
        badge: 'DENSE x' + spec.nCoda,
        shape_in: '[B, S, ' + D + ']',
        shape_out: '[B, S, ' + D + ']',
        params_str: fmtParams(p.codaTotal) + ' (' + fmtParams(p.codaPerLayer) + '/L)',
        formula: 'h_out = Coda_1(Coda_0(h_core)), Sandwich RMSNorm + GQA 16:4 + SwiGLU(2816)',
        desc:
          'Two dense Transformer layers decoding the looped MoE core hidden states into unified token-prediction representations for both Causal AR next-token prediction and Show-o shift-0 visual unmasking.',
        v01_vs_v02: 'Weights copied verbatim (22,552,832 params). Residual scale adjusts 1/sqrt(28) -> 1/sqrt(52).',
      },
      coda_n1: {
        id: 'coda_n1',
        group: 'coda',
        title: 'Coda Pre-Attention RMSNorm (n1)',
        badge: 'RMSNORM',
        shape_in: '[B, S, ' + D + ']',
        shape_out: '[B, S, ' + D + ']',
        params_str: fmtExact(p.rmsNormSingle) + ' / L',
        formula: 'y = RMSNorm_n1(h), eps = 1e-6 (FP32)',
        desc: 'Pre-attention RMSNorm in each Dense Coda block.',
        v01_vs_v02: 'Identical (1,024 params per Coda layer).',
      },
      coda_attn: {
        id: 'coda_attn',
        group: 'coda',
        title: 'Coda GQA Attention (16Q : 4KV)',
        badge: diffActive ? 'GQA + HYBRID' : 'GQA ATTN',
        shape_in: '[B, S, ' + D + ']',
        shape_out: '[B, S, ' + D + ']',
        params_str: fmtParams(p.denseAttnPerLayer) + ' / L',
        formula: 'SDPA(QK-Norm(RoPE(Q, K)), V; scale=1/64, theta=' + ropeLbl + ')',
        desc: 'Dense Grouped-Query Attention (16Q:4KV, d_head=64) in the Coda decoding stack.',
        v01_vs_v02: 'Copied verbatim (2,621,568 params/L); hybrid visual mask active in v0.2.',
      },
      coda_res1: {
        id: 'coda_res1',
        group: 'coda',
        title: 'Coda Residual ' + resLbl + ' + Post-Norm (n2)',
        badge: 'SCALE ' + resLbl.toUpperCase(),
        shape_in: '[B, S, ' + D + ']',
        shape_out: '[B, S, ' + D + ']',
        params_str: fmtExact(p.rmsNormSingle) + ' / L (n2)',
        formula: 'h <- RMSNorm_n2(h + ' + resLbl + ' * attn_delta)',
        desc: 'Depth-muP residual scaling + Post-Attn RMSNorm in Coda.',
        v01_vs_v02: 'Residual scale updates 1/sqrt(28) -> 1/sqrt(52).',
      },
      coda_n3: {
        id: 'coda_n3',
        group: 'coda',
        title: 'Coda Pre-FFN RMSNorm (n3)',
        badge: 'RMSNORM',
        shape_in: '[B, S, ' + D + ']',
        shape_out: '[B, S, ' + D + ']',
        params_str: fmtExact(p.rmsNormSingle) + ' / L',
        formula: 'y = RMSNorm_n3(h), eps = 1e-6 (FP32)',
        desc: 'Pre-FFN RMSNorm before Dense SwiGLU in Coda.',
        v01_vs_v02: 'Identical (1,024 params/L).',
      },
      coda_ffn: {
        id: 'coda_ffn',
        group: 'coda',
        title: 'Coda Dense SwiGLU FFN',
        badge: 'DENSE FFN',
        shape_in: '[B, S, ' + D + ']',
        shape_out: '[B, S, ' + D + ']',
        params_str: fmtParams(p.denseFfnPerLayer) + ' / L (d_ff=' + spec.dFfDense + ')',
        formula: 'y = W_down(SiLU(gate) * up), d_ff_dense = ' + spec.dFfDense,
        desc: 'Fused Gate+Up Dense SwiGLU projection decoding representations prior to Final RMSNorm.',
        v01_vs_v02: 'Identical (8,650,752 params/L), copied verbatim.',
      },
      coda_res2: {
        id: 'coda_res2',
        group: 'coda',
        title: 'Coda Residual ' + resLbl + ' + Post-Norm (n4)',
        badge: 'SCALE ' + resLbl.toUpperCase(),
        shape_in: '[B, S, ' + D + ']',
        shape_out: '[B, S, ' + D + ']',
        params_str: fmtExact(p.rmsNormSingle) + ' / L (n4)',
        formula: 'h <- RMSNorm_n4(h + ' + resLbl + ' * ffn_out)',
        desc: 'Final residual merge of the Coda block.',
        v01_vs_v02: 'Residual scale updates 1/sqrt(28) -> 1/sqrt(52).',
      },
      final_norm: {
        id: 'final_norm',
        group: 'final_norm',
        title: 'Final RMSNorm (final_norm)',
        badge: 'RMSNORM',
        shape_in: '[B, S, ' + D + ']',
        shape_out: '[B, S, ' + D + ']',
        params_str: fmtExact(p.finalNorm) + ' (' + D + ')',
        formula: 'h_final = RMSNorm(h_coda), eps = 1e-6 (FP32)',
        desc: 'Final RMSNorm stabilizing pre-logit hidden states before chunked unembedding projection.',
        v01_vs_v02: 'UNCHANGED (1,024 params), copied verbatim.',
      },
      lm_head: {
        id: 'lm_head',
        group: 'lm_head',
        title: diffActive
          ? 'Dual Head: Causal AR + Show-o Masked Diffusion'
          : 'Causal AR LM Head (Untied Chunked CE)',
        badge: diffActive ? 'DUAL HEAD' : 'AR HEAD',
        shape_in: '[B, S, ' + D + ']',
        shape_out: '[B, S, ' + V + ']',
        params_str: fmtParams(p.lmHead) + ' (' + fmtExact(p.lmHead) + ')',
        formula:
          'logits = (1/4) * W_lm h_final | L = CE_mod(AR, Q0=' +
          spec.speechQ0Weight.toFixed(1) +
          'x)' +
          (diffActive ? ' + CE_shift0(Show-o)' : '') +
          ' + 1e-4 * Z_loss',
        desc:
          'Untied 70,912-class chunked projection with muP 1/m=0.25 logit scaling, Output Z-Loss (1e-4), token-count-normalized modality-balanced Cross-Entropy, Moshi Mimi Q0=' +
          spec.speechQ0Weight.toFixed(1) +
          'x semantic speech weight' +
          (diffActive ? ', and Show-o shift-0 masked visual diffusion objective.' : '.'),
        v01_vs_v02:
          'Weight matrix copied verbatim (72,613,888 params). Objective upgraded from pure Causal AR (Q0=1.0x) -> Dual AR + Show-o Masked Diffusion + Mimi Q0=2.0x.',
      },
    };

    const mg = data && data.model_graph && data.model_graph[spec.id];
    if (mg && Array.isArray(mg.nodes)) {
      const idAlias = {
        input_tokens: 'input',
        embedding: 'embedding',
        prelude: 'prelude',
        prelude_n1: 'prelude_n1',
        prelude_gqa: 'prelude_attn',
        prelude_res1: 'prelude_res1',
        prelude_n3: 'prelude_n3',
        prelude_swiglu: 'prelude_ffn',
        prelude_res2: 'prelude_res2',
        moe_core: 'moe_core',
        core_loop_init: 'core_restart',
        core_n1: 'core_n1',
        core_attn_mola: 'core_attn',
        core_res1: 'core_res1',
        core_n3: 'core_n3',
        core_moe_router: 'core_router',
        core_moe_shared: 'core_shared',
        core_moe_routed: 'core_experts',
        core_res2: 'core_res2',
        coda: 'coda',
        coda_n1: 'coda_n1',
        coda_gqa: 'coda_attn',
        coda_res1: 'coda_res1',
        coda_n3: 'coda_n3',
        coda_swiglu: 'coda_ffn',
        coda_res2: 'coda_res2',
        final_norm: 'final_norm',
        output_head: 'lm_head',
      };
      function applyEnrich(src) {
        const localKey = idAlias[src.id];
        if (!localKey || !map[localKey]) return;
        const dst = map[localKey];
        if (src.desc) dst.desc = src.desc + (src.mup_lr_scale && src.mup_lr_scale !== 'N/A' ? ' [muP: ' + src.mup_lr_scale + ']' : '');
        if (src.v01_vs_v02) dst.v01_vs_v02 = src.v01_vs_v02;
        if (src.params_str && src.id !== 'moe_core') dst.params_str = src.params_str;
        if (src.shape_in) dst.shape_in = src.shape_in;
        if (src.shape_out) dst.shape_out = src.shape_out;
      }
      for (const n of mg.nodes) {
        applyEnrich(n);
        if (Array.isArray(n.subnodes)) {
          for (const sub of n.subnodes) applyEnrich(sub);
        }
      }
    }

    return map;
  }

  function buildDiffItems(specV01, specV02) {
    const p1 = specV01.params;
    const p2 = specV02.params;
    const coreDeltaM = ((p2.coreTotal - p1.coreTotal) / 1e6).toFixed(2);
    return [
      {
        id: 'diff_emb',
        group: 'embedding',
        rowKey: 'embedding',
        kind: 'same',
        badge: 'UNCHANGED // EXACT COPY',
        sub: '70,912 x 1,024 | 72.61M (untied)',
        title: 'G_stack Diff: Disjoint Token Embedding',
        shape_in: '[B, S]',
        shape_out: '[B, S, 1024]',
        params_str: '72.61M -> 72.61M (0 delta)',
        formula: 'tok_emb_v02.copy_(tok_emb_v01)',
        desc: 'All 70,912 disjoint modality token embeddings transfer losslessly from v0.1 Stage B to v0.2.',
        v01_vs_v02: 'Zero parameter delta; 100% weight preservation.',
      },
      {
        id: 'diff_prelude',
        group: 'prelude',
        rowKey: 'prelude',
        kind: 'same',
        badge: 'UNCHANGED // EXACT COPY',
        sub: 'x2 Dense Layers | 22.55M',
        title: 'G_stack Diff: Dense Prelude Stack',
        shape_in: '[B, S, 1024]',
        shape_out: '[B, S, 1024]',
        params_str: '22.55M -> 22.55M (0 delta)',
        formula: 'prelude_v02.copy_(prelude_v01); res_scale: 1/sqrt(28) -> 1/sqrt(52)',
        desc: 'Dense Prelude weights copy verbatim while Depth-muP residual scaling updates to reflect deeper 52-layer effective depth.',
        v01_vs_v02: 'Same weights (22.55M); residual scale 1/sqrt(28) -> 1/sqrt(52).',
      },
      {
        id: 'diff_core_layers',
        group: 'moe_core',
        rowKey: 'moe_core',
        kind: 'add',
        badge: 'CORE 4L -> 8L [G_STACK DUPLICATION]',
        sub: '+' + coreDeltaM + 'M core params | D_eff 28L -> 52L',
        title: 'G_stack Core Depth Expansion (4L -> 8L)',
        shape_in: '[B, S, 1024]',
        shape_out: '[B, S, 1024]',
        params_str: fmtParams(p1.coreTotal) + ' -> ' + fmtParams(p2.coreTotal) + ' (+' + coreDeltaM + 'M)',
        formula: 'core_v02[i] <- core_v01[i mod 4], i in 0..7',
        desc: 'Cyclic G_stack unrolling doubles physical MoE core depth from 4 layers to 8 layers without disrupting learned representations.',
        v01_vs_v02: 'Core 4L -> 8L [G_stack block duplication]; Peak Looped Active 391.5M -> 738.2M.',
      },
      {
        id: 'diff_core_experts',
        group: 'moe_core_experts',
        rowKey: 'moe_core',
        kind: 'add',
        badge: '12 -> 16 ROUTED EXPERTS [+4, BIAS=-0.2]',
        sub: '1-Pass 102.8M -> 160.6M | Looped 391.5M -> 738.2M',
        title: 'Zero-Disruption MoE Expert Expansion (12 -> 16)',
        shape_in: '[B, S, 1024]',
        shape_out: '[B, S, 1024]',
        params_str: '4L x 12E -> 8L x 16E (Top-2 active)',
        formula: 'E_new = E_{i mod 12} + N(0, 1e-4^2), b_new = -0.2',
        desc: 'Adds 4 routed experts per core layer initialized from existing experts with tiny symmetry-breaking noise and negative bias (-0.2) so step-0 routing remains smooth before specializing.',
        v01_vs_v02: '12 -> 16 Routed Experts (+4 per layer), Active 1-pass 102.8M -> 160.6M, Peak Looped 391.5M -> 738.2M.',
      },
      {
        id: 'diff_residual',
        group: 'moe_core',
        rowKey: 'moe_core',
        kind: 'mod',
        badge: 'RESIDUAL 1/SQRT(28) -> 1/SQRT(52)',
        sub: 'Depth-muP scale: 0.1890 -> 0.1387',
        title: 'Depth-muP Residual Scale Adjustment',
        shape_in: '[B, S, 1024]',
        shape_out: '[B, S, 1024]',
        params_str: '0 params (structural scalar)',
        formula: 'res_scale = 1 / sqrt(n_pre + n_core * default_loops + n_coda)',
        desc: 'Automatically rescales residual branch additions across all blocks to preserve gradient and activation norms at 52 effective layers.',
        v01_vs_v02: '1/sqrt(28) in v0.1 -> 1/sqrt(52) in v0.2.',
      },
      {
        id: 'diff_coda',
        group: 'coda',
        rowKey: 'coda',
        kind: 'same',
        badge: 'UNCHANGED // EXACT COPY',
        sub: 'x2 Dense + Final RMSNorm | 22.55M',
        title: 'G_stack Diff: Dense Coda & Final RMSNorm',
        shape_in: '[B, S, 1024]',
        shape_out: '[B, S, 1024]',
        params_str: '22.55M -> 22.55M (0 delta)',
        formula: 'coda_v02.copy_(coda_v01); final_norm_v02.copy_(final_norm_v01)',
        desc: 'Both Coda layers and Final RMSNorm transfer verbatim from v0.1 Stage B.',
        v01_vs_v02: 'Zero parameter delta; 100% weight preservation.',
      },
      {
        id: 'diff_head',
        group: 'lm_head',
        rowKey: 'lm_head',
        kind: 'add',
        badge: 'CAUSAL AR -> DUAL AR + SHOW-O DIFFUSION',
        sub: 'Mimi Speech Q0: 1.0x -> 2.0x | Hybrid Visual Mask',
        title: 'Dual Output Objective & Speech Q0=2.0x Upgrade',
        shape_in: '[B, S, 1024]',
        shape_out: '[B, S, 70912]',
        params_str: '72.61M -> 72.61M (objective upgrade)',
        formula: 'L_v02 = CE_mod(AR, Q0=2x) + CE_shift0(<|mask_tok|>) + 1e-4*Z_loss',
        desc: 'Unlocks bidirectional visual attention inside <|img_start|>..<|img_end|> spans, shift-0 discrete masked diffusion loss with 10% CFG drop, and 2.0x Mimi Q0 semantic acoustic weighting without adding extra head parameters.',
        v01_vs_v02: 'Pure Causal AR (Q0=1.0x) -> Dual AR + Show-o Masked Diffusion + Mimi Q0=2.0x.',
      },
    ];
  }

  function createGraphInstance(containerEl, opts) {
    if (!containerEl) {
      throw new Error('FumeaHFGraph.mount requires a valid container element.');
    }
    injectStylesOnce();

    const options = opts || {};
    const state = {
      data: options.data || window.FUMEA_DATA || null,
      version: options.version === 'v01' ? 'v01' : 'v02',
      viewMode: options.viewMode === 'diff' ? 'diff' : 'single',
      modality: MODALITY_CONFIG[options.modality] ? options.modality : 'vision_cosmos',
      diffusion: options.diffusion !== undefined ? Boolean(options.diffusion) : true,
      theme: options.theme === 'light' ? 'light' : 'dark',
      expanded: {
        prelude: false,
        moe_core: false,
        coda: false,
      },
      selectedId: null,
      highlightTarget: null,
      destroyed: false,
    };

    const onSelectNode = typeof options.onSelectNode === 'function' ? options.onSelectNode : function () {};

    const cam = {
      x: 0,
      y: 0,
      scale: 1,
      minScale: 0.28,
      maxScale: 2.6,
    };
    let animFrame = null;
    let sceneBounds = { x: 0, y: 0, width: 920, height: 840 };
    let nodeBoundsMap = new Map();
    let activeNodeInfoMap = {};

    containerEl.innerHTML = '';
    const root = document.createElement('div');
    root.className = 'fumea-hfg-root';

    const svg = svgEl('svg', {
      class: 'fumea-hfg-svg',
      xmlns: SVG_NS,
      role: 'img',
      'aria-label': 'Fumea-Omni-MoE Precision Architectural Computational Graph',
    });

    const uid = 'hfg_' + Math.random().toString(36).slice(2, 9);
    const defs = svgEl('defs');
    const bgRect = svgEl('rect', { x: 0, y: 0, width: '100%', height: '100%' });
    const viewportG = svgEl('g', { class: 'fumea-hfg-viewport' });

    svg.appendChild(defs);
    svg.appendChild(bgRect);
    svg.appendChild(viewportG);

    const hud = document.createElement('div');
    hud.className = 'fumea-hfg-hud';
    root.appendChild(svg);
    root.appendChild(hud);
    containerEl.appendChild(root);

    function getTheme() {
      return THEMES[state.theme] || THEMES.dark;
    }

    function applyTransform() {
      viewportG.setAttribute(
        'transform',
        'translate(' + cam.x.toFixed(2) + ',' + cam.y.toFixed(2) + ') scale(' + cam.scale.toFixed(4) + ')'
      );
      updateHud();
    }

    function updateHud() {
      const th = getTheme();
      const spec = resolveVersionSpec(state.data, state.version);
      const mod = resolveModality(state.data, state.modality);
      hud.style.background = th.hudBg;
      hud.style.border = '1px solid ' + th.hudBorder;
      hud.style.color = th.hudText;
      const pct = Math.round(cam.scale * 100);
      const markColor = state.theme === 'light' ? '#0A0A0B' : '#E8FF47';
      if (state.viewMode === 'diff') {
        hud.innerHTML =
          '<span><i class="fumea-hfg-hud-mark" style="background:' + markColor + '"></i>DIFF // v0.1 (405.36M) <-> v0.2 (746.25M)</span>' +
          '<span style="color:' + th.textMuted + '">/</span>' +
          '<span>ZOOM ' + pct + '%</span>' +
          '<span style="color:' + th.textMuted + '">/</span>' +
          '<span>DRAG: PAN | SCROLL: ZOOM | CLICK: INSPECT</span>';
      } else {
        hud.innerHTML =
          '<span><i class="fumea-hfg-hud-mark" style="background:' + markColor + '"></i>' +
          spec.shortName + ' // ' + mod.shortLabel + ' r=' + mod.loops + '</span>' +
          '<span style="color:' + th.textMuted + '">/</span>' +
          '<span>ZOOM ' + pct + '%</span>' +
          '<span style="color:' + th.textMuted + '">/</span>' +
          '<span>CLICK STACKS TO UNFOLD</span>';
      }
    }

    function cancelCameraAnim() {
      if (animFrame !== null) {
        cancelAnimationFrame(animFrame);
        animFrame = null;
      }
    }

    function animateCameraTo(targetX, targetY, targetScale, durationMs) {
      cancelCameraAnim();
      const startX = cam.x;
      const startY = cam.y;
      const startS = cam.scale;
      const clampedS = Math.max(cam.minScale, Math.min(cam.maxScale, targetScale));
      const dur = Math.max(120, durationMs || 240);
      const t0 = performance.now();

      function step(now) {
        if (state.destroyed) return;
        const p = Math.min(1, (now - t0) / dur);
        const ease = 1 - Math.pow(1 - p, 3);
        cam.x = startX + (targetX - startX) * ease;
        cam.y = startY + (targetY - startY) * ease;
        cam.scale = startS + (clampedS - startS) * ease;
        applyTransform();
        if (p < 1) {
          animFrame = requestAnimationFrame(step);
        } else {
          animFrame = null;
        }
      }
      animFrame = requestAnimationFrame(step);
    }

    function computeFitTransform(bounds, padding) {
      const pad = padding !== undefined ? padding : 30;
      const cw = root.clientWidth || containerEl.clientWidth || 860;
      const ch = root.clientHeight || containerEl.clientHeight || 580;
      const bw = Math.max(100, bounds.width);
      const bh = Math.max(100, bounds.height);
      const availW = Math.max(120, cw - pad * 2);
      const availH = Math.max(120, ch - pad * 2 - 28);
      const scale = Math.max(cam.minScale, Math.min(1.18, Math.min(availW / bw, availH / bh)));
      const tx = (cw - bw * scale) * 0.5 - bounds.x * scale;
      const ty = (ch - 22 - bh * scale) * 0.5 - bounds.y * scale;
      return { x: tx, y: ty, scale };
    }

    function fitToView(animate) {
      const fit = computeFitTransform(sceneBounds, 28);
      if (animate) {
        animateCameraTo(fit.x, fit.y, fit.scale, 260);
      } else {
        cancelCameraAnim();
        cam.x = fit.x;
        cam.y = fit.y;
        cam.scale = fit.scale;
        applyTransform();
      }
    }

    function zoomBy(factor, clientX, clientY, animate) {
      const rect = svg.getBoundingClientRect();
      const px = clientX !== undefined ? clientX - rect.left : rect.width * 0.5;
      const py = clientY !== undefined ? clientY - rect.top : rect.height * 0.5;
      const nextScale = Math.max(cam.minScale, Math.min(cam.maxScale, cam.scale * factor));
      const ratio = nextScale / cam.scale;
      const nextX = px - (px - cam.x) * ratio;
      const nextY = py - (py - cam.y) * ratio;
      if (animate) {
        animateCameraTo(nextX, nextY, nextScale, 190);
      } else {
        cancelCameraAnim();
        cam.x = nextX;
        cam.y = nextY;
        cam.scale = nextScale;
        applyTransform();
      }
    }

    function buildDefs(th) {
      defs.innerHTML = '';

      // Strict 16px / 32px architectural technical CAD grid (crisp 1px hairlines, zero blur/glow)
      const patMinor = svgEl('pattern', {
        id: uid + '_grid_16',
        width: 16,
        height: 16,
        patternUnits: 'userSpaceOnUse',
      });
      patMinor.appendChild(
        svgEl('path', {
          d: 'M 16 0 L 0 0 0 16',
          fill: 'none',
          stroke: th.gridMinor,
          'stroke-width': 1,
        })
      );
      defs.appendChild(patMinor);

      const patMajor = svgEl('pattern', {
        id: uid + '_grid_32',
        width: 32,
        height: 32,
        patternUnits: 'userSpaceOnUse',
      });
      patMajor.appendChild(svgEl('rect', { width: 32, height: 32, fill: 'url(#' + uid + '_grid_16)' }));
      patMajor.appendChild(
        svgEl('path', {
          d: 'M 32 0 L 0 0 0 32',
          fill: 'none',
          stroke: th.gridMajor,
          'stroke-width': 1,
        })
      );
      defs.appendChild(patMajor);

      // Sharp CAD triangular arrowheads
      function makeMarker(idSuffix, color) {
        const m = svgEl('marker', {
          id: uid + '_arr_' + idSuffix,
          viewBox: '0 0 10 10',
          refX: 9,
          refY: 5,
          markerWidth: 6,
          markerHeight: 6,
          orient: 'auto-start-reverse',
        });
        m.appendChild(svgEl('path', { d: 'M 0 1.5 L 9.5 5 L 0 8.5 z', fill: color }));
        defs.appendChild(m);
      }

      makeMarker('spine', th.edgeSpine);
      makeMarker('struct', th.edgeStructural);
      makeMarker('skip', th.edgeSkip);
      makeMarker('molo', th.edgeMolo);
      makeMarker('mola', th.edgeMola);
      makeMarker('diff', th.edgeDiff);
    }

    function drawEdge(parent, pathD, optsEdge) {
      const th = getTheme();
      const o = optsEdge || {};
      const g = svgEl('g');
      const attrs = {
        d: pathD,
        fill: 'none',
        stroke: o.color || th.edgeSpine,
        'stroke-width': o.width || 1.4,
        'stroke-linecap': 'square',
        'stroke-linejoin': 'miter',
        'marker-end': 'url(#' + uid + '_arr_' + (o.marker || 'spine') + ')',
      };
      if (o.dashed) {
        attrs['stroke-dasharray'] = o.dashArray || '6 4';
      }
      if (o.opacity !== undefined) {
        attrs['stroke-opacity'] = o.opacity;
      }
      if (o.animClass) {
        attrs.class = o.animClass;
      }
      g.appendChild(svgEl('path', attrs));

      if (o.label && o.labelX !== undefined && o.labelY !== undefined) {
        const textStr = String(o.label);
        const w = Math.max(62, textStr.length * 6.4 + 14);
        const h = 18;
        g.appendChild(
          svgEl('rect', {
            x: o.labelX - w / 2,
            y: o.labelY - h / 2,
            width: w,
            height: h,
            rx: 0,
            fill: th.edgeLabelBg,
            stroke: o.labelBorder || th.edgeLabelBorder,
            'stroke-width': 1,
          })
        );
        g.appendChild(
          svgEl(
            'text',
            {
              x: o.labelX,
              y: o.labelY + 3.5,
              'text-anchor': 'middle',
              'font-family': "'JetBrains Mono', ui-monospace, monospace",
              'font-size': 9.5,
              'font-weight': 500,
              fill: o.labelColor || th.edgeLabelText,
            },
            textStr
          )
        );
      }
      parent.appendChild(g);
    }

    function drawCornerReticle(parent, x, y, w, h, color) {
      const len = 10;
      const ox = x - 5;
      const oy = y - 5;
      const ow = w + 10;
      const oh = h + 10;
      const d =
        'M ' + ox + ' ' + (oy + len) + ' L ' + ox + ' ' + oy + ' L ' + (ox + len) + ' ' + oy +
        ' M ' + (ox + ow - len) + ' ' + oy + ' L ' + (ox + ow) + ' ' + oy + ' L ' + (ox + ow) + ' ' + (oy + len) +
        ' M ' + (ox + ow) + ' ' + (oy + oh - len) + ' L ' + (ox + ow) + ' ' + (oy + oh) + ' L ' + (ox + ow - len) + ' ' + (oy + oh) +
        ' M ' + (ox + len) + ' ' + (oy + oh) + ' L ' + ox + ' ' + (oy + oh) + ' L ' + ox + ' ' + (oy + oh - len);
      parent.appendChild(
        svgEl('path', {
          class: 'fumea-hfg-reticle',
          d,
          fill: 'none',
          stroke: color,
          'stroke-width': 2,
          'stroke-linecap': 'square',
        })
      );
    }

    function drawNodeCard(parent, cfg) {
      const th = getTheme();
      const {
        x, y, w, h, id,
        indexHeader, title, badge, subtitle,
        shapeText, paramsText,
        stacked, isSubnode,
        tone, // 'default' | 'surgical' | 'brass'
        foldLabel, onFoldClick, unfoldOnClick, extras,
      } = cfg;

      const isSelected = state.selectedId === id;
      const isHighlighted = state.highlightTarget === id;
      const isSurgical = tone === 'surgical';
      const isBrass = tone === 'brass';

      nodeBoundsMap.set(id, { x, y, width: w, height: h });

      const cls =
        'fumea-hfg-node' +
        (isSelected ? ' is-selected' : '') +
        (isSurgical ? ' is-surgical' : '');

      const g = svgEl('g', {
        class: cls,
        'data-node-id': id,
      });

      // Flat CAD stacked offset frames for folded multi-layer blocks (zero drop shadow)
      if (stacked) {
        g.appendChild(
          svgEl('rect', {
            x: x + 8,
            y: y + 8,
            width: w,
            height: h,
            rx: 0,
            fill: th.stackOffsetFill,
            stroke: th.stackOffsetBorder,
            'stroke-width': 1,
          })
        );
        g.appendChild(
          svgEl('rect', {
            x: x + 4,
            y: y + 4,
            width: w,
            height: h,
            rx: 0,
            fill: th.stackOffsetFill,
            stroke: th.nodeBorder,
            'stroke-width': 1,
          })
        );
      }

      const cardFill = isSubnode ? th.subnodeBg : th.nodeBg;
      const headerFill = isSubnode ? th.subnodeHeaderBg : th.nodeHeaderBg;
      let strokeCol = th.nodeBorder;
      let strokeW = 1;
      if (isSelected) {
        strokeCol = th.selectedStroke;
        strokeW = 1.5;
      } else if (isSurgical) {
        strokeCol = th.surgicalBorder;
        strokeW = 1.5;
      } else if (isBrass) {
        strokeCol = th.brass;
        strokeW = 1.25;
      }

      // Main razor-sharp rectangular CAD frame
      g.appendChild(
        svgEl('rect', {
          class: 'fumea-hfg-node-box',
          x,
          y,
          width: w,
          height: h,
          rx: 0,
          fill: cardFill,
          stroke: strokeCol,
          'stroke-width': strokeW,
        })
      );

      // Top 22px uppercase tracked JetBrains Mono op-type index header strip
      const headerH = 22;
      g.appendChild(
        svgEl('rect', {
          x: x + 0.5,
          y: y + 0.5,
          width: w - 1,
          height: headerH,
          rx: 0,
          fill: headerFill,
        })
      );
      g.appendChild(
        svgEl('line', {
          x1: x,
          y1: y + headerH,
          x2: x + w,
          y2: y + headerH,
          stroke: isSurgical ? th.surgicalBorder : (isBrass ? th.brass : th.nodeBorder),
          'stroke-width': 1,
          'stroke-opacity': isSurgical || isBrass ? 0.55 : 1,
        })
      );

      // Left architectural surgical / brass bar inside header strip only
      if (isSurgical || isBrass) {
        g.appendChild(
          svgEl('rect', {
            x: x,
            y: y,
            width: 3,
            height: headerH,
            rx: 0,
            fill: isSurgical ? th.surgical : th.brass,
          })
        );
      }

      const hdrLabel = String(indexHeader || badge || id);
      g.appendChild(
        svgEl(
          'text',
          {
            x: x + 10,
            y: y + 14.5,
            'font-family': "'JetBrains Mono', ui-monospace, monospace",
            'font-size': 9.2,
            'font-weight': 600,
            'letter-spacing': '0.09em',
            fill: isSurgical ? th.surgical : (isBrass ? th.brass : th.textMuted),
          },
          hdrLabel
        )
      );

      // Right-aligned controls in header strip: optional [+ UNFOLD] button + sharp op badge
      let rightCursor = x + w - 6;

      if (foldLabel) {
        const foldTxt = String(foldLabel);
        const fw = Math.max(76, foldTxt.length * 5.8 + 12);
        const fx = rightCursor - fw;
        const fy = y + 3;
        const fBtn = svgEl('g', { class: 'fumea-hfg-fold-btn' });
        fBtn.appendChild(
          svgEl('rect', {
            x: fx,
            y: fy,
            width: fw,
            height: 16,
            rx: 0,
            fill: th.foldBg,
            stroke: isSurgical ? th.surgicalBorder : th.foldBorder,
            'stroke-width': 1,
          })
        );
        fBtn.appendChild(
          svgEl(
            'text',
            {
              x: fx + fw / 2,
              y: fy + 11.2,
              'text-anchor': 'middle',
              'font-family': "'JetBrains Mono', ui-monospace, monospace",
              'font-size': 8.6,
              'font-weight': 600,
              'letter-spacing': '0.05em',
              fill: isSurgical ? th.surgical : th.foldText,
            },
            foldTxt
          )
        );
        if (onFoldClick) {
          fBtn.addEventListener('click', function (ev) {
            ev.stopPropagation();
            onFoldClick();
          });
        }
        g.appendChild(fBtn);
        rightCursor = fx - 6;
      }

      if (badge) {
        const bTxt = String(badge);
        const bw = Math.max(52, bTxt.length * 5.8 + 12);
        const bx = rightCursor - bw;
        const by = y + 3;
        const bFill = isSurgical ? th.surgicalBadgeBg : (isBrass ? th.brassBg : th.badgeBg);
        const bStroke = isSurgical ? th.surgicalBadgeBg : (isBrass ? th.brass : th.badgeBorder);
        const bTextCol = isSurgical ? th.surgicalBadgeText : (isBrass ? th.brass : th.badgeText);

        g.appendChild(
          svgEl('rect', {
            x: bx,
            y: by,
            width: bw,
            height: 16,
            rx: 0,
            fill: bFill,
            stroke: bStroke,
            'stroke-width': 1,
          })
        );
        g.appendChild(
          svgEl(
            'text',
            {
              x: bx + bw / 2,
              y: by + 11.2,
              'text-anchor': 'middle',
              'font-family': "'JetBrains Mono', ui-monospace, monospace",
              'font-size': 8.6,
              'font-weight': 700,
              'letter-spacing': '0.04em',
              fill: bTextCol,
            },
            bTxt
          )
        );
      }

      // Primary title (zero truncation — scaled gently only if mathematically needed)
      const availTitleW = w - 24;
      let titleSize = 13;
      if (title.length * 7.2 > availTitleW) titleSize = 12;
      if (title.length * 6.6 > availTitleW) titleSize = 11.2;
      g.appendChild(
        svgEl(
          'text',
          {
            x: x + 12,
            y: y + headerH + 20,
            'font-family': "'Space Grotesk', 'IBM Plex Sans', -apple-system, sans-serif",
            'font-size': titleSize,
            'font-weight': 700,
            fill: th.textPrimary,
            'letter-spacing': '-0.01em',
          },
          title
        )
      );

      let bodyCursorY = y + headerH + 37;
      if (subtitle) {
        let subSize = 10.2;
        if (subtitle.length * 6.0 > availTitleW) subSize = 9.5;
        g.appendChild(
          svgEl(
            'text',
            {
              x: x + 12,
              y: bodyCursorY,
              'font-family': "'JetBrains Mono', ui-monospace, monospace",
              'font-size': subSize,
              fill: th.textSecondary,
            },
            subtitle
          )
        );
        bodyCursorY += 14;
      }

      if (typeof extras === 'function') {
        extras(g, x + 12, bodyCursorY - 4, w - 24);
      }

      // Footer hairline + exact tensor shape (left) & param count (right)
      const footerLineY = y + h - 22;
      g.appendChild(
        svgEl('line', {
          x1: x,
          y1: footerLineY,
          x2: x + w,
          y2: footerLineY,
          stroke: th.nodeBorder,
          'stroke-width': 1,
        })
      );

      if (shapeText) {
        g.appendChild(
          svgEl(
            'text',
            {
              x: x + 12,
              y: y + h - 7.5,
              'font-family': "'JetBrains Mono', ui-monospace, monospace",
              'font-size': 10,
              fill: th.textMuted,
            },
            shapeText
          )
        );
      }

      if (paramsText) {
        g.appendChild(
          svgEl(
            'text',
            {
              x: x + w - 12,
              y: y + h - 7.5,
              'text-anchor': 'end',
              'font-family': "'JetBrains Mono', ui-monospace, monospace",
              'font-size': 10,
              'font-weight': 600,
              fill: isSurgical ? th.surgical : (isBrass ? th.brass : th.textPrimary),
            },
            paramsText
          )
        );
      }

      if (isHighlighted) {
        drawCornerReticle(g, x, y, w, h, th.surgicalBorder);
      }

      g.addEventListener('click', function (ev) {
        if (dragMoved) return;
        ev.stopPropagation();
        selectAndNotify(id);
        if (unfoldOnClick && onFoldClick) {
          onFoldClick();
        }
      });

      parent.appendChild(g);
    }

    function drawExpandedContainer(parent, cfg) {
      const th = getTheme();
      const { x, y, w, h, id, indexHeader, title, subtitle, surgical, onCollapse } = cfg;
      const isSelected = state.selectedId === id;
      const isHighlighted = state.highlightTarget === id;
      nodeBoundsMap.set(id, { x, y, width: w, height: h });

      const g = svgEl('g', { 'data-group-id': id });
      g.appendChild(
        svgEl('rect', {
          x,
          y,
          width: w,
          height: h,
          rx: 0,
          fill: th.groupBg,
          stroke: isSelected ? th.selectedStroke : (surgical ? th.surgicalBorder : th.groupBorder),
          'stroke-width': isSelected || surgical ? 1.5 : 1,
          'stroke-dasharray': isSelected ? 'none' : '6 3',
        })
      );

      // Sharp CAD header band
      const headerH = 48;
      g.appendChild(
        svgEl('rect', {
          x: x + 0.5,
          y: y + 0.5,
          width: w - 1,
          height: headerH,
          rx: 0,
          fill: th.groupHeaderBg,
        })
      );
      g.appendChild(
        svgEl('line', {
          x1: x,
          y1: y + headerH,
          x2: x + w,
          y2: y + headerH,
          stroke: th.groupBorder,
          'stroke-width': 1,
        })
      );

      // Left architectural stripe
      g.appendChild(
        svgEl('rect', {
          x: x,
          y: y,
          width: 4,
          height: headerH,
          rx: 0,
          fill: surgical ? th.surgical : th.textPrimary,
        })
      );

      const headerClickArea = svgEl('g', { style: 'cursor:pointer' });
      headerClickArea.appendChild(
        svgEl(
          'text',
          {
            x: x + 16,
            y: y + 16,
            'font-family': "'JetBrains Mono', ui-monospace, monospace",
            'font-size': 9.5,
            'font-weight': 700,
            'letter-spacing': '0.1em',
            fill: surgical ? th.surgical : th.textMuted,
          },
          String(indexHeader || '')
        )
      );
      headerClickArea.appendChild(
        svgEl(
          'text',
          {
            x: x + 16,
            y: y + 31,
            'font-family': "'Space Grotesk', 'IBM Plex Sans', sans-serif",
            'font-size': 13.5,
            'font-weight': 700,
            fill: th.textPrimary,
          },
          title
        )
      );
      headerClickArea.appendChild(
        svgEl(
          'text',
          {
            x: x + 16,
            y: y + 43,
            'font-family': "'JetBrains Mono', ui-monospace, monospace",
            'font-size': 9.8,
            fill: th.textMuted,
          },
          subtitle
        )
      );
      headerClickArea.addEventListener('click', function (ev) {
        if (dragMoved) return;
        ev.stopPropagation();
        selectAndNotify(id);
      });
      g.appendChild(headerClickArea);

      // Crisp square Fold button top-right
      const btnW = 92;
      const btnX = x + w - btnW - 12;
      const btnY = y + 13;
      const btn = svgEl('g', { class: 'fumea-hfg-fold-btn' });
      btn.appendChild(
        svgEl('rect', {
          x: btnX,
          y: btnY,
          width: btnW,
          height: 22,
          rx: 0,
          fill: th.foldBg,
          stroke: surgical ? th.surgicalBorder : th.foldBorder,
          'stroke-width': 1,
        })
      );
      btn.appendChild(
        svgEl(
          'text',
          {
            x: btnX + btnW / 2,
            y: btnY + 14.5,
            'text-anchor': 'middle',
            'font-family': "'JetBrains Mono', ui-monospace, monospace",
            'font-size': 9.5,
            'font-weight': 600,
            'letter-spacing': '0.06em',
            fill: surgical ? th.surgical : th.foldText,
          },
          '- FOLD'
        )
      );
      btn.addEventListener('click', function (ev) {
        if (dragMoved) return;
        ev.stopPropagation();
        if (onCollapse) onCollapse();
      });
      g.appendChild(btn);

      if (isHighlighted) {
        drawCornerReticle(g, x, y, w, h, th.surgicalBorder);
      }

      parent.appendChild(g);
    }

    function drawDenseExpandedStack(parent, prefix, startY, cx, spec, mod, diffusionActive) {
      const th = getTheme();
      const isPrelude = prefix === 'prelude';
      const idxPrefix = isPrelude ? '02' : '04';
      const nLayers = isPrelude ? spec.nPrelude : spec.nCoda;
      const totalParams = isPrelude ? spec.params.preludeTotal : spec.params.codaTotal;
      const boxW = 584;
      const boxX = cx - boxW / 2;
      const innerW = 444;
      const innerX = cx - innerW / 2 + 18;
      const skipX = boxX + 34;

      const gap = 28;
      let curY = startY + 66;

      const yN1 = curY; const hN1 = 68; curY += hN1 + gap;
      const yAttn = curY; const hAttn = 84; curY += hAttn + gap;
      const yRes1 = curY; const hRes1 = 70; curY += hRes1 + gap;
      const yN3 = curY; const hN3 = 68; curY += hN3 + gap;
      const yFfn = curY; const hFfn = 84; curY += hFfn + gap;
      const yRes2 = curY; const hRes2 = 70; curY += hRes2 + 22;

      const totalH = curY - startY;

      drawExpandedContainer(parent, {
        x: boxX,
        y: startY,
        w: boxW,
        h: totalH,
        id: prefix,
        indexHeader: idxPrefix + ' ' + (isPrelude ? 'PRELUDE' : 'CODA') + ' x' + nLayers,
        title: (isPrelude ? 'Dense Prelude Stack' : 'Dense Coda Stack') + ' [0..' + (nLayers - 1) + ']',
        subtitle:
          fmtParams(totalParams) +
          ' | Sandwich RMSNorm | GQA ' +
          spec.nHeads +
          ':' +
          spec.nKvHeads +
          ' | SwiGLU ' +
          spec.dFfDense,
        surgical: false,
        onCollapse: function () {
          state.expanded[prefix] = false;
          render(true);
        },
      });

      const nodeCx = innerX + innerW / 2;
      const shapeD = '[B, S, ' + spec.dModel + ']';

      // Orthogonal dashed residual skip 1 (top of n1 -> left of res1)
      drawEdge(
        parent,
        'M ' + nodeCx + ' ' + (yN1 - 12) + ' L ' + skipX + ' ' + (yN1 - 12) + ' L ' + skipX + ' ' + (yRes1 + hRes1 / 2) + ' L ' + innerX + ' ' + (yRes1 + hRes1 / 2),
        { color: th.edgeSkip, dashed: true, dashArray: '4 3', width: 1.25, marker: 'skip' }
      );

      // Orthogonal dashed residual skip 2 (below res1 -> left of res2)
      const midSkipY = yRes1 + hRes1 + 12;
      drawEdge(
        parent,
        'M ' + nodeCx + ' ' + midSkipY + ' L ' + skipX + ' ' + midSkipY + ' L ' + skipX + ' ' + (yRes2 + hRes2 / 2) + ' L ' + innerX + ' ' + (yRes2 + hRes2 / 2),
        { color: th.edgeSkip, dashed: true, dashArray: '4 3', width: 1.25, marker: 'skip' }
      );

      // Main residual vertical spine edges
      drawEdge(parent, 'M ' + nodeCx + ' ' + (yN1 + hN1) + ' L ' + nodeCx + ' ' + yAttn, {
        color: th.edgeSpine,
        marker: 'spine',
        label: shapeD,
        labelX: nodeCx,
        labelY: yN1 + hN1 + gap / 2,
      });
      drawEdge(parent, 'M ' + nodeCx + ' ' + (yAttn + hAttn) + ' L ' + nodeCx + ' ' + yRes1, {
        color: th.edgeSpine,
        marker: 'spine',
        label: shapeD,
        labelX: nodeCx,
        labelY: yAttn + hAttn + gap / 2,
      });
      drawEdge(parent, 'M ' + nodeCx + ' ' + (yRes1 + hRes1) + ' L ' + nodeCx + ' ' + yN3, {
        color: th.edgeSpine,
        marker: 'spine',
        label: shapeD,
        labelX: nodeCx,
        labelY: yRes1 + hRes1 + gap / 2,
      });
      drawEdge(parent, 'M ' + nodeCx + ' ' + (yN3 + hN3) + ' L ' + nodeCx + ' ' + yFfn, {
        color: th.edgeSpine,
        marker: 'spine',
        label: shapeD,
        labelX: nodeCx,
        labelY: yN3 + hN3 + gap / 2,
      });
      drawEdge(parent, 'M ' + nodeCx + ' ' + (yFfn + hFfn) + ' L ' + nodeCx + ' ' + yRes2, {
        color: th.edgeSpine,
        marker: 'spine',
        label: '[B, S, ' + spec.dFfDense + '] -> ' + shapeD,
        labelX: nodeCx,
        labelY: yFfn + hFfn + gap / 2,
      });

      drawNodeCard(parent, {
        x: innerX,
        y: yN1,
        w: innerW,
        h: hN1,
        id: prefix + '_n1',
        indexHeader: idxPrefix + '.1 PRE-ATTN NORM',
        title: 'Pre-Attention RMSNorm (n1)',
        badge: 'RMSNORM',
        isSubnode: true,
        shapeText: shapeD,
        paramsText: fmtExact(spec.params.rmsNormSingle) + ' / L',
      });

      drawNodeCard(parent, {
        x: innerX,
        y: yAttn,
        w: innerW,
        h: hAttn,
        id: prefix + '_attn',
        indexHeader: idxPrefix + '.2 GROUPED-QUERY ATTENTION',
        title: 'GQA Attention (' + spec.nHeads + 'Q:' + spec.nKvHeads + 'KV, d_h=' + spec.dHead + ')',
        badge: diffusionActive ? 'GQA + HYBRID' : 'GQA ATTN',
        subtitle: 'QK-RMSNorm | RoPE theta=' + fmtRopeTheta(spec.ropeTheta) + ' | muP 1/64',
        isSubnode: true,
        shapeText: shapeD,
        paramsText: fmtParams(spec.params.denseAttnPerLayer) + ' / L',
      });

      drawNodeCard(parent, {
        x: innerX,
        y: yRes1,
        w: innerW,
        h: hRes1,
        id: prefix + '_res1',
        indexHeader: idxPrefix + '.3 POST-ATTN RESIDUAL',
        title: 'Residual ' + spec.residualScaleLabel + ' + Post-Attn RMSNorm (n2)',
        badge: spec.residualScaleLabel,
        isSubnode: true,
        shapeText: shapeD,
        paramsText: 'scale ' + spec.residualScaleVal.toFixed(4),
      });

      drawNodeCard(parent, {
        x: innerX,
        y: yN3,
        w: innerW,
        h: hN3,
        id: prefix + '_n3',
        indexHeader: idxPrefix + '.4 PRE-FFN NORM',
        title: 'Pre-FFN RMSNorm (n3)',
        badge: 'RMSNORM',
        isSubnode: true,
        shapeText: shapeD,
        paramsText: fmtExact(spec.params.rmsNormSingle) + ' / L',
      });

      drawNodeCard(parent, {
        x: innerX,
        y: yFfn,
        w: innerW,
        h: hFfn,
        id: prefix + '_ffn',
        indexHeader: idxPrefix + '.5 DENSE SWIGLU FFN',
        title: 'Dense SwiGLU FFN (d_ff=' + spec.dFfDense + ')',
        badge: 'DENSE FFN',
        subtitle: 'Fused Gate+Up [1024 -> 5632] + Down [2816 -> 1024]',
        isSubnode: true,
        shapeText: shapeD,
        paramsText: fmtParams(spec.params.denseFfnPerLayer) + ' / L',
      });

      drawNodeCard(parent, {
        x: innerX,
        y: yRes2,
        w: innerW,
        h: hRes2,
        id: prefix + '_res2',
        indexHeader: idxPrefix + '.6 POST-FFN RESIDUAL',
        title: 'Residual ' + spec.residualScaleLabel + ' + Post-FFN RMSNorm (n4)',
        badge: spec.residualScaleLabel,
        isSubnode: true,
        shapeText: isPrelude ? 'e_pre ' + shapeD : shapeD,
        paramsText: 'x' + nLayers + ' layers',
      });

      return { bottomY: startY + totalH, boxX, boxW, centerX: cx };
    }

    function drawMoECoreExpanded(parent, startY, cx, spec, mod, diffusionActive) {
      const th = getTheme();
      const boxW = 836;
      const boxX = cx - boxW / 2;
      const skipX = boxX + 26;
      const gap = 28;
      const shapeD = '[B, S, ' + spec.dModel + ']';

      const mainW = 540;
      const mainX = cx - mainW / 2 + 12;
      const mainCx = mainX + mainW / 2;

      let curY = startY + 66;
      const yRestart = curY; const hRestart = 84; curY += hRestart + gap;
      const yN1 = curY; const hN1 = 68; curY += hN1 + gap;

      // Parallel Attn + MoLA row (wide enough for zero label truncation)
      const yAttn = curY; const hAttn = 94; curY += hAttn + gap;
      const attnW = 428;
      const attnX = boxX + 54;
      const molaW = 304;
      const molaX = attnX + attnW + 26;

      const yRes1 = curY; const hRes1 = 70; curY += hRes1 + gap;
      const yN3 = curY; const hN3 = 68; curY += hN3 + gap;

      // Parallel Shared SwiGLU Expert (left, brass) + AuxLossFree Router -> Routed Experts (right)
      const yMoeTop = curY;
      const sharedW = 286;
      const sharedX = boxX + 54;
      const routerW = 446;
      const routerX = sharedX + sharedW + 26;

      const hRouter = 86;
      const hExperts = 122;
      const routerGap = 24;
      const yExperts = yMoeTop + hRouter + routerGap;
      const hShared = hRouter + routerGap + hExperts;

      curY = yExperts + hExperts + gap;
      const yCombine = curY; const hCombine = 68; curY += hCombine + gap;
      const yRes2 = curY; const hRes2 = 70; curY += hRes2 + 22;

      const totalH = curY - startY;
      const dEffMod = spec.nPrelude + spec.nCore * mod.loops + spec.nCoda;

      drawExpandedContainer(parent, {
        x: boxX,
        y: startY,
        w: boxW,
        h: totalH,
        id: 'moe_core',
        indexHeader: '03 CORE MOE x' + spec.nCore,
        title: 'Looped Sparse MoE Core [0..' + (spec.nCore - 1) + '] (MoLo r=' + mod.loops + ')',
        subtitle:
          fmtParams(spec.params.coreTotal) +
          ' physical | ' +
          spec.nShared +
          ' Shared + Top-' +
          spec.topK +
          '/' +
          spec.nRouted +
          ' Routed | D_eff(' +
          mod.shortLabel +
          ') = ' +
          dEffMod +
          'L',
        surgical: true,
        onCollapse: function () {
          state.expanded.moe_core = false;
          render(true);
        },
      });

      // Orthogonal residual skip 1: restart -> res1
      const skip1Y = yRestart + hRestart + 12;
      drawEdge(
        parent,
        'M ' + mainCx + ' ' + skip1Y + ' L ' + skipX + ' ' + skip1Y + ' L ' + skipX + ' ' + (yRes1 + hRes1 / 2) + ' L ' + mainX + ' ' + (yRes1 + hRes1 / 2),
        { color: th.edgeSkip, dashed: true, dashArray: '4 3', width: 1.25, marker: 'skip' }
      );

      // Orthogonal residual skip 2: res1 -> res2
      const skip2Y = yRes1 + hRes1 + 12;
      drawEdge(
        parent,
        'M ' + mainCx + ' ' + skip2Y + ' L ' + skipX + ' ' + skip2Y + ' L ' + skipX + ' ' + (yRes2 + hRes2 / 2) + ' L ' + mainX + ' ' + (yRes2 + hRes2 / 2),
        { color: th.edgeSkip, dashed: true, dashArray: '4 3', width: 1.25, marker: 'skip' }
      );

      // Restart -> n1
      drawEdge(parent, 'M ' + mainCx + ' ' + (yRestart + hRestart) + ' L ' + mainCx + ' ' + yN1, {
        color: th.edgeSpine,
        marker: 'spine',
        label: shapeD,
        labelX: mainCx,
        labelY: yRestart + hRestart + gap / 2,
      });

      // n1 -> Attn (orthogonal CAD elbow)
      const attnCx = attnX + attnW / 2;
      const midN1AttnY = yN1 + hN1 + gap / 2;
      drawEdge(
        parent,
        'M ' + mainCx + ' ' + (yN1 + hN1) + ' L ' + mainCx + ' ' + midN1AttnY + ' L ' + attnCx + ' ' + midN1AttnY + ' L ' + attnCx + ' ' + yAttn,
        {
          color: th.edgeSpine,
          marker: 'spine',
          label: shapeD,
          labelX: (mainCx + attnCx) / 2,
          labelY: midN1AttnY,
        }
      );

      // MoLA KV -> Attn dashed brass bridge
      drawEdge(
        parent,
        'M ' + molaX + ' ' + (yAttn + hAttn * 0.52) + ' L ' + (attnX + attnW) + ' ' + (yAttn + hAttn * 0.52),
        {
          color: th.edgeMola,
          width: 1.8,
          dashed: true,
          dashArray: '5 3',
          marker: 'mola',
          animClass: 'fumea-hfg-flow-dash',
        }
      );

      // Attn -> res1 (orthogonal elbow)
      const midAttnResY = yAttn + hAttn + gap / 2;
      drawEdge(
        parent,
        'M ' + attnCx + ' ' + (yAttn + hAttn) + ' L ' + attnCx + ' ' + midAttnResY + ' L ' + mainCx + ' ' + midAttnResY + ' L ' + mainCx + ' ' + yRes1,
        {
          color: th.edgeSpine,
          marker: 'spine',
          label: shapeD,
          labelX: (mainCx + attnCx) / 2,
          labelY: midAttnResY,
        }
      );

      // res1 -> n3
      drawEdge(parent, 'M ' + mainCx + ' ' + (yRes1 + hRes1) + ' L ' + mainCx + ' ' + yN3, {
        color: th.edgeSpine,
        marker: 'spine',
        label: shapeD,
        labelX: mainCx,
        labelY: yRes1 + hRes1 + gap / 2,
      });

      // n3 -> split to Shared SwiGLU Expert (left, brass) & AuxLossFree MoE Top-2 (right, structural/surgical)
      const sharedCx = sharedX + sharedW / 2;
      const routerCx = routerX + routerW / 2;
      const splitY = yN3 + hN3 + gap / 2;
      drawEdge(
        parent,
        'M ' + mainCx + ' ' + (yN3 + hN3) + ' L ' + mainCx + ' ' + splitY + ' L ' + sharedCx + ' ' + splitY + ' L ' + sharedCx + ' ' + yMoeTop,
        {
          color: th.edgeMola,
          marker: 'mola',
          width: 1.5,
          label: '100% ACTIVE',
          labelX: sharedCx + 42,
          labelY: splitY,
          labelColor: th.brass,
          labelBorder: th.brass,
        }
      );
      drawEdge(
        parent,
        'M ' + mainCx + ' ' + (yN3 + hN3) + ' L ' + mainCx + ' ' + splitY + ' L ' + routerCx + ' ' + splitY + ' L ' + routerCx + ' ' + yMoeTop,
        {
          color: th.edgeSpine,
          marker: 'spine',
          width: 1.5,
          label: shapeD,
          labelX: routerCx - 20,
          labelY: splitY,
        }
      );

      // Router -> Routed Experts
      drawEdge(parent, 'M ' + routerCx + ' ' + (yMoeTop + hRouter) + ' L ' + routerCx + ' ' + yExperts, {
        color: th.edgeMolo,
        marker: 'molo',
        width: 1.6,
        label: 'TOP-' + spec.topK + ' [B, S, 2]',
        labelX: routerCx,
        labelY: yMoeTop + hRouter + routerGap / 2,
        labelColor: th.surgical,
        labelBorder: th.surgicalBorder,
      });

      // Shared + Routed Experts -> Combine (orthogonal elbows)
      const mergeY = yExperts + hExperts + gap / 2;
      drawEdge(
        parent,
        'M ' + sharedCx + ' ' + (yMoeTop + hShared) + ' L ' + sharedCx + ' ' + mergeY + ' L ' + (mainCx - 48) + ' ' + mergeY + ' L ' + (mainCx - 48) + ' ' + yCombine,
        { color: th.edgeMola, marker: 'mola', width: 1.5 }
      );
      drawEdge(
        parent,
        'M ' + routerCx + ' ' + (yExperts + hExperts) + ' L ' + routerCx + ' ' + mergeY + ' L ' + (mainCx + 48) + ' ' + mergeY + ' L ' + (mainCx + 48) + ' ' + yCombine,
        {
          color: th.edgeSpine,
          marker: 'spine',
          width: 1.5,
          label: shapeD,
          labelX: routerCx - 44,
          labelY: mergeY,
        }
      );

      // Combine -> res2
      drawEdge(parent, 'M ' + mainCx + ' ' + (yCombine + hCombine) + ' L ' + mainCx + ' ' + yRes2, {
        color: th.edgeSpine,
        marker: 'spine',
        label: shapeD,
        labelX: mainCx,
        labelY: yCombine + hCombine + gap / 2,
      });

      // Internal subnodes — 100% legible, zero label truncation
      drawNodeCard(parent, {
        x: mainX,
        y: yRestart,
        w: mainW,
        h: hRestart,
        id: 'core_restart',
        indexHeader: '03.1 LOOP ENTRY',
        title: 'MoLT-KV Loop Entry: e_pre + molt_loop_emb[r-1]',
        badge: 'MOLT-KV',
        subtitle: 'Active token mask: budget(mod) > r | Halted tokens frozen',
        isSubnode: true,
        tone: 'brass',
        shapeText: shapeD,
        paramsText: fmtParams(spec.params.moltLoopEmb),
      });

      drawNodeCard(parent, {
        x: mainX,
        y: yN1,
        w: mainW,
        h: hN1,
        id: 'core_n1',
        indexHeader: '03.2 PRE-ATTN NORM',
        title: 'Pre-Attention RMSNorm (n1)',
        badge: 'RMSNORM',
        isSubnode: true,
        shapeText: shapeD,
        paramsText: fmtExact(spec.params.rmsNormSingle) + ' / L',
      });

      drawNodeCard(parent, {
        x: attnX,
        y: yAttn,
        w: attnW,
        h: hAttn,
        id: 'core_attn',
        indexHeader: '03.3 GROUPED-QUERY ATTN',
        title: 'GQA Attention (' + spec.nHeads + 'Q:' + spec.nKvHeads + 'KV, d_h=' + spec.dHead + ')',
        badge: 'GQA+MOLA',
        subtitle:
          'QK-Norm | RoPE theta=' +
          fmtRopeTheta(spec.ropeTheta) +
          ' | muP 1/64' +
          (diffusionActive ? ' | Show-o' : ''),
        isSubnode: true,
        shapeText: shapeD,
        paramsText: fmtParams(spec.params.coreAttnMolaPerLayer) + ' / L',
      });

      drawNodeCard(parent, {
        x: molaX,
        y: yAttn,
        w: molaW,
        h: hAttn,
        id: 'core_mola',
        indexHeader: '03.3B CROSS-LOOP KV',
        title: 'MoLA KV Bank (j < t)',
        badge: 'MOLA KV',
        subtitle: 'Right-shifted prev-loop KV',
        isSubnode: true,
        tone: 'brass',
        shapeText: '[B, 4, S, 64]',
        paramsText: spec.params.molaScalarsPerLayer + ' scalars/L',
      });

      drawNodeCard(parent, {
        x: mainX,
        y: yRes1,
        w: mainW,
        h: hRes1,
        id: 'core_res1',
        indexHeader: '03.4 POST-ATTN RESIDUAL',
        title: 'Residual ' + spec.residualScaleLabel + ' + Post-Attn RMSNorm (n2)',
        badge: spec.residualScaleLabel,
        isSubnode: true,
        shapeText: shapeD,
        paramsText: 'scale ' + spec.residualScaleVal.toFixed(4),
      });

      drawNodeCard(parent, {
        x: mainX,
        y: yN3,
        w: mainW,
        h: hN3,
        id: 'core_n3',
        indexHeader: '03.5 PRE-MOE NORM',
        title: 'Pre-MoE RMSNorm (n3)',
        badge: 'RMSNORM',
        isSubnode: true,
        shapeText: shapeD,
        paramsText: fmtExact(spec.params.rmsNormSingle) + ' / L',
      });

      drawNodeCard(parent, {
        x: sharedX,
        y: yMoeTop,
        w: sharedW,
        h: hShared,
        id: 'core_shared',
        indexHeader: '03.6A ALWAYS-ON EXPERT',
        title: 'Shared SwiGLU Expert',
        badge: 'SHARED x' + spec.nShared,
        subtitle: 'Always-On | d_ff=' + spec.dFfExpert,
        isSubnode: true,
        tone: 'brass',
        shapeText: shapeD,
        paramsText: fmtParams(spec.params.sharedPerLayer) + '/L',
        extras: function (g, ex, ey, ew) {
          g.appendChild(
            svgEl('rect', {
              x: ex,
              y: ey + 18,
              width: ew,
              height: 54,
              rx: 0,
              fill: th.nodeBg,
              stroke: th.brass,
              'stroke-width': 1,
            })
          );
          g.appendChild(
            svgEl(
              'text',
              {
                x: ex + ew / 2,
                y: ey + 38,
                'text-anchor': 'middle',
                'font-family': "'JetBrains Mono', ui-monospace, monospace",
                'font-size': 10,
                'font-weight': 600,
                fill: th.brass,
              },
              'W_gate_up [1024, 2560]'
            )
          );
          g.appendChild(
            svgEl(
              'text',
              {
                x: ex + ew / 2,
                y: ey + 56,
                'text-anchor': 'middle',
                'font-family': "'JetBrains Mono', ui-monospace, monospace",
                'font-size': 9.8,
                fill: th.textSecondary,
              },
              'W_down [1280, 1024] | 100% ON'
            )
          );
        },
      });

      drawNodeCard(parent, {
        x: routerX,
        y: yMoeTop,
        w: routerW,
        h: hRouter,
        id: 'core_router',
        indexHeader: '03.6B SPARSE ROUTER',
        title: 'AuxLossFree MoE Top-' + spec.topK,
        badge: 'TOP-' + spec.topK + '/' + spec.nRouted,
        subtitle: 'FP32 Sigmoid + dynamic bias b_i | route_scale=2.5',
        isSubnode: true,
        tone: 'surgical',
        shapeText: shapeD + ' -> [B, S, 2]',
        paramsText: fmtParams(spec.params.routerPerLayer) + '/L',
      });

      drawNodeCard(parent, {
        x: routerX,
        y: yExperts,
        w: routerW,
        h: hExperts,
        id: 'core_experts',
        indexHeader: '03.6C ROUTED EXPERTS',
        title: 'Routed SwiGLU Experts (' + spec.nRouted + ' x d_ff=' + spec.dFfExpert + ')',
        badge: 'MOE TOP-' + spec.topK,
        subtitle: 'Contiguous 3D [E, 1024, 2560] | Zero token drop',
        isSubnode: true,
        shapeText: '2/' + spec.nRouted + ' active per token',
        paramsText: fmtParams(spec.params.routedAllPerLayer) + '/L',
        extras: function (g, ex, ey, ew) {
          const count = spec.nRouted;
          const cols = count === 16 ? 8 : 6;
          const cellGap = 4;
          const cellW = (ew - cellGap * (cols - 1)) / cols;
          const cellH = 14;
          const activeA = (mod.loops + 1) % count;
          const activeB = (mod.loops * 3 + 5) % count;
          for (let i = 0; i < count; i++) {
            const r = Math.floor(i / cols);
            const c = i % cols;
            const isActive = i === activeA || i === activeB;
            const isNewV02 = spec.id === 'v02' && i >= 12;
            const cxCell = ex + c * (cellW + cellGap);
            const cyCell = ey + 4 + r * (cellH + 4);
            const rectAttrs = {
              x: cxCell,
              y: cyCell,
              width: cellW,
              height: cellH,
              rx: 0,
              fill: isActive ? th.expertActiveFill : th.expertIdleFill,
              stroke: isActive ? th.expertActiveFill : (isNewV02 ? th.expertNewStroke : th.expertIdleStroke),
              'stroke-width': isActive || isNewV02 ? 1.1 : 1,
            };
            if (isNewV02 && !isActive) {
              rectAttrs['stroke-dasharray'] = '3 2';
            }
            g.appendChild(svgEl('rect', rectAttrs));
            g.appendChild(
              svgEl(
                'text',
                {
                  x: cxCell + cellW / 2,
                  y: cyCell + 10.2,
                  'text-anchor': 'middle',
                  'font-family': "'JetBrains Mono', ui-monospace, monospace",
                  'font-size': 8.2,
                  'font-weight': isActive ? 700 : 500,
                  fill: isActive ? th.expertActiveText : (isNewV02 ? th.textPrimary : th.expertIdleText),
                },
                'E' + i
              )
            );
          }
        },
      });

      drawNodeCard(parent, {
        x: mainX,
        y: yCombine,
        w: mainW,
        h: hCombine,
        id: 'core_moe_sum',
        indexHeader: '03.7 SPARSE COMBINE',
        title: 'MoE Combine: Shared + 2.5 * Sum(w_k E_k)',
        badge: 'COMBINE',
        isSubnode: true,
        shapeText: shapeD,
        paramsText: fmtParams(spec.params.routedActivePerLayer + spec.params.sharedPerLayer) + ' act/L',
      });

      drawNodeCard(parent, {
        x: mainX,
        y: yRes2,
        w: mainW,
        h: hRes2,
        id: 'core_res2',
        indexHeader: '03.8 POST-MOE RESIDUAL',
        title: 'Residual ' + spec.residualScaleLabel + ' + Post-MoE RMSNorm (n4)',
        badge: spec.residualScaleLabel,
        isSubnode: true,
        shapeText: shapeD,
        paramsText: 'x' + spec.nCore + ' physical L',
      });

      return { bottomY: startY + totalH, boxX, boxW, centerX: cx };
    }

    function renderSingleView(spec, mod) {
      const th = getTheme();
      const isV02 = spec.id === 'v02';
      const diffusionActive = isV02 && state.diffusion;
      const shapeD = '[B, S, ' + spec.dModel + ']';

      const cx = 610;
      const cardW = 504;
      const cardX = cx - cardW / 2;
      const gap = 36;

      let y = 32;

      // 00. Input Token Sequence
      const yInput = y; const hInput = 80;
      drawNodeCard(viewportG, {
        x: cardX,
        y: yInput,
        w: cardW,
        h: hInput,
        id: 'input',
        indexHeader: '00 INPUT STREAM',
        title: 'Input Token Sequence',
        badge: mod.shortLabel,
        subtitle: 'Slice ' + mod.sliceRange + ' | MoLo r=' + mod.loops + ' | S <= ' + spec.maxSeqLen,
        tone: 'default',
        shapeText: '[B, S] (int64)',
        paramsText: '6 disjoint slices',
      });
      y += hInput + gap;

      drawEdge(viewportG, 'M ' + cx + ' ' + (yInput + hInput) + ' L ' + cx + ' ' + y, {
        color: th.edgeSpine,
        marker: 'spine',
        label: '[B, S]',
        labelX: cx,
        labelY: yInput + hInput + gap / 2,
      });

      // 01. Disjoint Token Embedding
      const yEmb = y; const hEmb = 108;
      drawNodeCard(viewportG, {
        x: cardX,
        y: yEmb,
        w: cardW,
        h: hEmb,
        id: 'embedding',
        indexHeader: '01 EMBEDDING',
        title: 'Disjoint Token Embedding (70,912 x ' + spec.dModel + ')',
        badge: 'UNTIED 128-ALIGN',
        subtitle: 'muP base_lr | Zero cross-modality token collision',
        shapeText: '[B, S] -> ' + shapeD,
        paramsText: fmtParams(spec.params.tokEmb),
        extras: function (g, ex, ey, ew) {
          const totalVocab = 70912;
          let sx = ex;
          for (const sl of VOCAB_SLICES) {
            const minFrac = sl.key === 'special' || sl.key === 'vision_cosmos' ? 0.055 : sl.size / totalVocab;
            const sw = Math.max(18, Math.min(ew - (sx - ex), minFrac * ew));
            const isSel = sl.key === mod.key;
            const fillCol = isSel
              ? th.expertActiveFill
              : (state.theme === 'light' ? sl.shadeLight : sl.shadeDark);
            g.appendChild(
              svgEl('rect', {
                x: sx,
                y: ey + 3,
                width: Math.max(6, sw - 2),
                height: 12,
                rx: 0,
                fill: fillCol,
                stroke: isSel ? th.surgicalBorder : th.nodeBorder,
                'stroke-width': isSel ? 1.2 : 0.8,
              })
            );
            if (sw >= 42) {
              g.appendChild(
                svgEl(
                  'text',
                  {
                    x: sx + (sw - 2) / 2,
                    y: ey + 11.8,
                    'text-anchor': 'middle',
                    'font-family': "'JetBrains Mono', ui-monospace, monospace",
                    'font-size': 7.5,
                    'font-weight': isSel ? 700 : 500,
                    fill: isSel ? th.expertActiveText : th.textSecondary,
                  },
                  sl.tag
                )
              );
            }
            sx += sw;
          }
        },
      });
      y += hEmb + gap;

      drawEdge(viewportG, 'M ' + cx + ' ' + (yEmb + hEmb) + ' L ' + cx + ' ' + y, {
        color: th.edgeSpine,
        marker: 'spine',
        label: shapeD,
        labelX: cx,
        labelY: yEmb + hEmb + gap / 2,
      });

      // 02. Prelude Stack
      const yPrelude = y;
      let preludeBottomY;
      if (state.expanded.prelude) {
        const res = drawDenseExpandedStack(viewportG, 'prelude', yPrelude, cx, spec, mod, diffusionActive);
        preludeBottomY = res.bottomY;
      } else {
        const hPre = 92;
        drawNodeCard(viewportG, {
          x: cardX,
          y: yPrelude,
          w: cardW,
          h: hPre,
          id: 'prelude',
          indexHeader: '02 PRELUDE x' + spec.nPrelude,
          title: 'Dense Prelude Stack (x' + spec.nPrelude + ' Transformer Layers)',
          badge: 'DENSE x' + spec.nPrelude,
          subtitle: 'Sandwich RMSNorm | GQA 16:4 + QK-Norm | SwiGLU 2816 -> e_pre',
          shapeText: shapeD,
          paramsText: fmtParams(spec.params.preludeTotal),
          stacked: true,
          foldLabel: '+ UNFOLD',
          unfoldOnClick: true,
          onFoldClick: function () {
            state.expanded.prelude = true;
            render(true);
          },
        });
        preludeBottomY = yPrelude + hPre;
      }
      y = preludeBottomY + gap;

      drawEdge(viewportG, 'M ' + cx + ' ' + preludeBottomY + ' L ' + cx + ' ' + y, {
        color: th.edgeSpine,
        marker: 'spine',
        label: 'e_pre ' + shapeD,
        labelX: cx,
        labelY: preludeBottomY + gap / 2,
      });

      // 03. Looped MoE Core
      const yCore = y;
      let coreBottomY;
      let coreLeftEdge;
      let coreRightEdge;
      if (state.expanded.moe_core) {
        const res = drawMoECoreExpanded(viewportG, yCore, cx, spec, mod, diffusionActive);
        coreBottomY = res.bottomY;
        coreLeftEdge = res.boxX;
        coreRightEdge = res.boxX + res.boxW;
      } else {
        const hCore = 114;
        const dEffMod = spec.nPrelude + spec.nCore * mod.loops + spec.nCoda;
        drawNodeCard(viewportG, {
          x: cardX,
          y: yCore,
          w: cardW,
          h: hCore,
          id: 'moe_core',
          indexHeader: '03 CORE MOE x' + spec.nCore,
          title: 'Looped Sparse MoE Core (' + spec.nCore + 'L x ' + spec.nRouted + 'E Top-' + spec.topK + ' + 1 Shared)',
          badge: 'MOE x' + spec.nCore,
          subtitle:
            'MoLo r=' +
            mod.loops +
            ' (' +
            dEffMod +
            'L eff) | MoLA KV j<t | Residual ' +
            spec.residualScaleLabel,
          tone: 'surgical',
          shapeText: shapeD + ' x ' + mod.loops + ' loops',
          paramsText: fmtParams(spec.params.coreTotal),
          stacked: true,
          foldLabel: '+ UNFOLD',
          unfoldOnClick: true,
          onFoldClick: function () {
            state.expanded.moe_core = true;
            render(true);
          },
          extras: function (g, ex, ey, ew) {
            // 1 Shared brass cell + N routed expert sharp cells (Top-2 in surgical #E8FF47)
            const sharedW = 72;
            g.appendChild(
              svgEl('rect', {
                x: ex,
                y: ey + 4,
                width: sharedW,
                height: 13,
                rx: 0,
                fill: th.nodeBg,
                stroke: th.brass,
                'stroke-width': 1,
              })
            );
            g.appendChild(
              svgEl(
                'text',
                {
                  x: ex + sharedW / 2,
                  y: ey + 13.2,
                  'text-anchor': 'middle',
                  'font-family': "'JetBrains Mono', ui-monospace, monospace",
                  'font-size': 8.2,
                  'font-weight': 700,
                  fill: th.brass,
                },
                '1 SHARED'
              )
            );
            const startEx = ex + sharedW + 8;
            const availW = ew - sharedW - 8;
            const nE = spec.nRouted;
            const cellW = Math.max(8, (availW - (nE - 1) * 3) / nE);
            const a1 = (mod.loops + 1) % nE;
            const a2 = (mod.loops * 3 + 5) % nE;
            for (let i = 0; i < nE; i++) {
              const hot = i === a1 || i === a2;
              const isNew = spec.id === 'v02' && i >= 12;
              const rAttrs = {
                x: startEx + i * (cellW + 3),
                y: ey + 4,
                width: cellW,
                height: 13,
                rx: 0,
                fill: hot ? th.expertActiveFill : th.expertIdleFill,
                stroke: hot ? th.expertActiveFill : (isNew ? th.expertNewStroke : th.expertIdleStroke),
                'stroke-width': hot || isNew ? 1 : 0.8,
              };
              if (isNew && !hot) rAttrs['stroke-dasharray'] = '2 2';
              g.appendChild(svgEl('rect', rAttrs));
            }
          },
        });
        coreBottomY = yCore + hCore;
        coreLeftEdge = cardX;
        coreRightEdge = cardX + cardW;
      }

      // 03A. Left Orthogonal CAD Loop Rail: MoLo Recurrence (r=1..6) in surgical #E8FF47
      const loopExitY = coreBottomY - 22;
      const loopEnterY = yCore + 26;
      const loopRailX = coreLeftEdge - 72;
      const loopMidY = (loopExitY + loopEnterY) / 2;
      const loopPath =
        'M ' + coreLeftEdge + ' ' + loopExitY +
        ' L ' + loopRailX + ' ' + loopExitY +
        ' L ' + loopRailX + ' ' + loopEnterY +
        ' L ' + (coreLeftEdge - 2) + ' ' + loopEnterY;

      drawEdge(viewportG, loopPath, {
        color: th.edgeMolo,
        width: 2,
        dashed: true,
        dashArray: '8 4',
        marker: 'molo',
        animClass: 'fumea-hfg-flow-dash',
      });

      const moloCardW = 192;
      const moloCardH = 74;
      const moloCardX = loopRailX - moloCardW - 16;
      const moloCardY = loopMidY - moloCardH / 2;
      // Short leader tick connecting callout card to rail
      viewportG.appendChild(
        svgEl('line', {
          x1: moloCardX + moloCardW,
          y1: loopMidY,
          x2: loopRailX,
          y2: loopMidY,
          stroke: th.edgeMolo,
          'stroke-width': 1,
          'stroke-dasharray': '3 2',
        })
      );
      drawNodeCard(viewportG, {
        x: moloCardX,
        y: moloCardY,
        w: moloCardW,
        h: moloCardH,
        id: 'molo_loop',
        indexHeader: 'MOLO LOOP',
        title: 'Recurrence (r=' + mod.loops + ')',
        badge: mod.sliceTag,
        tone: 'surgical',
        shapeText: 'D_eff = ' + (spec.nPrelude + spec.nCore * mod.loops + spec.nCoda) + 'L',
        paramsText: mod.loops + 'x pass',
      });

      // 03B. Right Orthogonal CAD Rail: MoLA Cross-Loop KV Bank (j < t) in warm brass #C9A227
      const molaRailX = coreRightEdge + 72;
      const molaPath =
        'M ' + coreRightEdge + ' ' + (yCore + 26) +
        ' L ' + molaRailX + ' ' + (yCore + 26) +
        ' L ' + molaRailX + ' ' + (coreBottomY - 22) +
        ' L ' + (coreRightEdge + 2) + ' ' + (coreBottomY - 22);
      drawEdge(viewportG, molaPath, {
        color: th.edgeMola,
        width: 1.8,
        dashed: true,
        dashArray: '6 3 2 3',
        marker: 'mola',
        animClass: 'fumea-hfg-flow-dash',
      });

      const molaCardW = 192;
      const molaCardH = 74;
      const molaCardX = molaRailX + 16;
      const molaCardY = loopMidY - molaCardH / 2;
      viewportG.appendChild(
        svgEl('line', {
          x1: molaRailX,
          y1: loopMidY,
          x2: molaCardX,
          y2: loopMidY,
          stroke: th.edgeMola,
          'stroke-width': 1,
          'stroke-dasharray': '3 2',
        })
      );
      drawNodeCard(viewportG, {
        x: molaCardX,
        y: molaCardY,
        w: molaCardW,
        h: molaCardH,
        id: 'mola_highway',
        indexHeader: 'MOLA KV BANK',
        title: 'KV Memory (j < t)',
        badge: 'MOLT-KV',
        tone: 'brass',
        shapeText: '[B, 4, S, 64]',
        paramsText: 'parallel',
      });

      y = coreBottomY + gap;

      drawEdge(viewportG, 'M ' + cx + ' ' + coreBottomY + ' L ' + cx + ' ' + y, {
        color: th.edgeSpine,
        marker: 'spine',
        label: shapeD,
        labelX: cx,
        labelY: coreBottomY + gap / 2,
      });

      // 04. Coda Stack
      const yCoda = y;
      let codaBottomY;
      if (state.expanded.coda) {
        const res = drawDenseExpandedStack(viewportG, 'coda', yCoda, cx, spec, mod, diffusionActive);
        codaBottomY = res.bottomY;
      } else {
        const hCoda = 92;
        drawNodeCard(viewportG, {
          x: cardX,
          y: yCoda,
          w: cardW,
          h: hCoda,
          id: 'coda',
          indexHeader: '04 CODA x' + spec.nCoda,
          title: 'Dense Coda Stack (x' + spec.nCoda + ' Transformer Layers)',
          badge: 'DENSE x' + spec.nCoda,
          subtitle: 'Sandwich RMSNorm | GQA 16:4 + QK-Norm | SwiGLU 2816',
          shapeText: shapeD,
          paramsText: fmtParams(spec.params.codaTotal),
          stacked: true,
          foldLabel: '+ UNFOLD',
          unfoldOnClick: true,
          onFoldClick: function () {
            state.expanded.coda = true;
            render(true);
          },
        });
        codaBottomY = yCoda + hCoda;
      }
      y = codaBottomY + gap;

      drawEdge(viewportG, 'M ' + cx + ' ' + codaBottomY + ' L ' + cx + ' ' + y, {
        color: th.edgeSpine,
        marker: 'spine',
        label: shapeD,
        labelX: cx,
        labelY: codaBottomY + gap / 2,
      });

      // 04B. Final RMSNorm
      const yFinalNorm = y; const hFinalNorm = 68;
      drawNodeCard(viewportG, {
        x: cardX,
        y: yFinalNorm,
        w: cardW,
        h: hFinalNorm,
        id: 'final_norm',
        indexHeader: '04B FINAL NORM',
        title: 'Final RMSNorm (final_norm)',
        badge: 'RMSNORM',
        shapeText: shapeD,
        paramsText: fmtExact(spec.params.finalNorm),
      });
      y += hFinalNorm + gap;

      drawEdge(viewportG, 'M ' + cx + ' ' + (yFinalNorm + hFinalNorm) + ' L ' + cx + ' ' + y, {
        color: th.edgeSpine,
        marker: 'spine',
        label: shapeD,
        labelX: cx,
        labelY: yFinalNorm + hFinalNorm + gap / 2,
      });

      // 05. Dual Head
      const yHead = y; const hHead = 94;
      drawNodeCard(viewportG, {
        x: cardX,
        y: yHead,
        w: cardW,
        h: hHead,
        id: 'lm_head',
        indexHeader: diffusionActive ? '05 DUAL HEAD' : '05 AR HEAD',
        title: diffusionActive
          ? 'Dual Head: Causal AR + Show-o Masked Diffusion'
          : 'Causal AR LM Head (Untied Chunked CE)',
        badge: diffusionActive ? 'DUAL HEAD' : 'AR HEAD',
        subtitle:
          'muP logit 1/4 | Z-Loss 1e-4 | Mimi Q0=' +
          spec.speechQ0Weight.toFixed(1) +
          'x' +
          (diffusionActive ? ' | Shift-0 <|mask_tok|>' : ''),
        tone: diffusionActive ? 'surgical' : 'default',
        shapeText: '[B, S, 70,912]',
        paramsText: fmtParams(spec.params.lmHead),
      });

      let maxX = molaCardX + molaCardW + 24;

      // Show-o Bidirectional Masked Diffusion Orthogonal Bypass (v0.2 active)
      if (diffusionActive) {
        const diffRailX = Math.max(coreRightEdge + 318, molaCardX + molaCardW + 46);
        const startX = cardX + cardW;
        const startY = yInput + hInput * 0.5;
        const endY = yHead + hHead * 0.5;

        const diffPath =
          'M ' + startX + ' ' + startY +
          ' L ' + diffRailX + ' ' + startY +
          ' L ' + diffRailX + ' ' + endY +
          ' L ' + (startX + 2) + ' ' + endY;

        drawEdge(viewportG, diffPath, {
          color: th.edgeDiff,
          width: 1.8,
          dashed: true,
          dashArray: '10 4',
          marker: 'diff',
          animClass: 'fumea-hfg-flow-slow',
        });

        const dCardW = 204;
        const dCardH = 84;
        const dCardX = diffRailX - dCardW / 2;
        const dCardY = yEmb + 12;
        drawNodeCard(viewportG, {
          x: dCardX,
          y: dCardY,
          w: dCardW,
          h: dCardH,
          id: 'diffusion',
          indexHeader: 'SHOW-O PATH',
          title: 'Show-o Diffusion',
          badge: 'BIDIR MASK',
          subtitle: '<|mask_tok|> ID 5 | 10% CFG',
          tone: 'surgical',
          shapeText: 'Shift-0 Visual CE',
          paramsText: '16-step',
        });
        maxX = Math.max(maxX, dCardX + dCardW + 24);
      }

      const minX = moloCardX - 24;
      sceneBounds = {
        x: minX,
        y: 12,
        width: maxX - minX,
        height: yHead + hHead + 34,
      };
    }

    function renderDiffView(specV01, specV02, mod) {
      const th = getTheme();
      const diffItems = buildDiffItems(specV01, specV02);

      for (const item of diffItems) {
        activeNodeInfoMap[item.id] = item;
      }

      const leftX = 28;
      const colW = 414;
      const midX = leftX + colW + 38;
      const midW = 410;
      const rightX = midX + midW + 38;

      function drawColumnBanner(x, w, tag, title, subtitle, metricsLine, isSurgical) {
        const g = svgEl('g');
        g.appendChild(
          svgEl('rect', {
            x,
            y: 20,
            width: w,
            height: 82,
            rx: 0,
            fill: th.nodeBg,
            stroke: isSurgical ? th.surgicalBorder : th.nodeBorder,
            'stroke-width': isSurgical ? 1.5 : 1,
          })
        );
        g.appendChild(
          svgEl('rect', {
            x,
            y: 20,
            width: w,
            height: 20,
            rx: 0,
            fill: isSurgical ? th.surgicalBadgeBg : th.nodeHeaderBg,
          })
        );
        g.appendChild(
          svgEl(
            'text',
            {
              x: x + 12,
              y: 33.5,
              'font-family': "'JetBrains Mono', ui-monospace, monospace",
              'font-size': 9.2,
              'font-weight': 700,
              'letter-spacing': '0.1em',
              fill: isSurgical ? th.surgicalBadgeText : th.textMuted,
            },
            tag
          )
        );
        g.appendChild(
          svgEl(
            'text',
            {
              x: x + 12,
              y: 59,
              'font-family': "'Space Grotesk', 'IBM Plex Sans', sans-serif",
              'font-size': 14.5,
              'font-weight': 700,
              fill: th.textPrimary,
            },
            title
          )
        );
        g.appendChild(
          svgEl(
            'text',
            {
              x: x + 12,
              y: 76,
              'font-family': "'JetBrains Mono', ui-monospace, monospace",
              'font-size': 10.2,
              'font-weight': 600,
              fill: isSurgical ? th.surgical : th.textSecondary,
            },
            subtitle
          )
        );
        g.appendChild(
          svgEl(
            'text',
            {
              x: x + 12,
              y: 92,
              'font-family': "'JetBrains Mono', ui-monospace, monospace",
              'font-size': 9.6,
              fill: th.textMuted,
            },
            metricsLine
          )
        );
        viewportG.appendChild(g);
      }

      drawColumnBanner(
        leftX,
        colW,
        'BASELINE // v0.1-SEED',
        'v0.1-Seed (Base Pretrain)',
        '405.36M Physical | 4L Core x 12E Top-2',
        '1-Pass: 102.8M | Peak Looped: 391.5M | 1/sqrt(28)',
        false
      );

      // Center Diff Header Box
      const chG = svgEl('g');
      chG.appendChild(
        svgEl('rect', {
          x: midX,
          y: 26,
          width: midW,
          height: 70,
          rx: 0,
          fill: th.nodeBg,
          stroke: th.surgicalBorder,
          'stroke-width': 1.5,
        })
      );
      chG.appendChild(
        svgEl('rect', {
          x: midX,
          y: 26,
          width: midW,
          height: 18,
          rx: 0,
          fill: th.surgicalBadgeBg,
        })
      );
      chG.appendChild(
        svgEl(
          'text',
          {
            x: midX + midW / 2,
            y: 38.5,
            'text-anchor': 'middle',
            'font-family': "'JetBrains Mono', ui-monospace, monospace",
            'font-size': 9.2,
            'font-weight': 700,
            'letter-spacing': '0.1em',
            fill: th.surgicalBadgeText,
          },
          'STRUCTURAL DIFF // v0.1 <-> v0.2'
        )
      );
      chG.appendChild(
        svgEl(
          'text',
          {
            x: midX + midW / 2,
            y: 63,
            'text-anchor': 'middle',
            'font-family': "'Space Grotesk', 'IBM Plex Sans', sans-serif",
            'font-size': 13.5,
            'font-weight': 700,
            fill: th.textPrimary,
          },
          'G_stack Progressive Expansion'
        )
      );
      chG.appendChild(
        svgEl(
          'text',
          {
            x: midX + midW / 2,
            y: 82,
            'text-anchor': 'middle',
            'font-family': "'JetBrains Mono', ui-monospace, monospace",
            'font-size': 10,
            fill: th.surgical,
          },
          '+340.89M params | Zero-Loss Warm-Start'
        )
      );
      viewportG.appendChild(chG);

      drawColumnBanner(
        rightX,
        colW,
        'CANDIDATE // v0.2-G_STACK',
        'v0.2-Omni-Instruct (G_stack)',
        '746.25M Physical | 8L Core x 16E Top-2',
        '1-Pass: 160.6M | Peak Looped: 738.2M | 1/sqrt(52)',
        true
      );

      const rows = [
        {
          key: 'embedding',
          h: 86,
          changed: false,
          left: {
            id: 'diff_v01_emb',
            baseInfoKey: 'embedding',
            indexHeader: '01 EMBEDDING',
            title: 'Disjoint Token Embedding',
            badge: 'UNCHANGED',
            subtitle: '70,912 x 1,024 | Untied | 6 slices',
            shapeText: '[B, S] -> [B, S, 1024]',
            paramsText: '72.61M',
          },
          right: {
            id: 'diff_v02_emb',
            baseInfoKey: 'embedding',
            indexHeader: '01 EMBEDDING',
            title: 'Disjoint Token Embedding',
            badge: 'EXACT COPY',
            subtitle: '70,912 x 1,024 | Untied | Exact copy',
            shapeText: '[B, S] -> [B, S, 1024]',
            paramsText: '72.61M',
          },
          deltas: [diffItems[0]],
        },
        {
          key: 'prelude',
          h: 88,
          changed: false,
          left: {
            id: 'diff_v01_pre',
            baseInfoKey: 'prelude',
            indexHeader: '02 PRELUDE x2',
            title: 'Prelude Stack (x2 Dense)',
            badge: 'DENSE x2',
            subtitle: 'GQA 16:4 | SwiGLU 2816 | 1/sqrt(28)',
            shapeText: '[B, S, 1024]',
            paramsText: '22.55M',
            stacked: true,
          },
          right: {
            id: 'diff_v02_pre',
            baseInfoKey: 'prelude',
            indexHeader: '02 PRELUDE x2',
            title: 'Prelude Stack (x2 Dense)',
            badge: 'EXACT COPY',
            subtitle: 'GQA 16:4 | SwiGLU 2816 | 1/sqrt(52)',
            shapeText: '[B, S, 1024]',
            paramsText: '22.55M',
            stacked: true,
          },
          deltas: [diffItems[1]],
        },
        {
          key: 'moe_core',
          h: 230,
          changed: true,
          left: {
            id: 'diff_v01_core',
            baseInfoKey: 'moe_core',
            indexHeader: '03 CORE MOE x4',
            title: 'Looped MoE Core (4L x 12E Top-2)',
            badge: '4L x 12E',
            subtitle: '1 Shared + 12 Routed | MoLo r=1..6 | D_eff=28L',
            shapeText: '1-Pass 102.8M | Looped 391.5M',
            paramsText: '215.02M',
            stacked: true,
            extraLines: [
              'GQA+MoLA KV (j<t): 4 core KV banks',
              'Routed Experts: 4L x 12E = 188.74M',
              'Shared Experts: 4L x 1E = 15.73M',
              'Residual Scale: 1/sqrt(28) = 0.1890',
            ],
          },
          right: {
            id: 'diff_v02_core',
            baseInfoKey: 'moe_core',
            indexHeader: '03 CORE MOE x8',
            title: 'Looped MoE Core (8L x 16E Top-2)',
            badge: 'G_STACK +340.9M',
            subtitle: '1 Shared + 16 Routed | MoLo r=1..6 | D_eff=52L',
            shapeText: '1-Pass 160.6M | Looped 738.2M',
            paramsText: '555.91M',
            tone: 'surgical',
            stacked: true,
            extraLines: [
              'GQA+MoLA KV (j<t): 8 core KV banks [2x]',
              'Routed Experts: 8L x 16E = 503.32M [+314.6M]',
              'Shared Experts: 8L x 1E = 31.46M [2x]',
              'Residual Scale: 1/sqrt(52) = 0.1387',
            ],
          },
          deltas: [diffItems[2], diffItems[3], diffItems[4]],
        },
        {
          key: 'coda',
          h: 88,
          changed: false,
          left: {
            id: 'diff_v01_coda',
            baseInfoKey: 'coda',
            indexHeader: '04 CODA x2',
            title: 'Coda Stack (x2 Dense) + Final Norm',
            badge: 'DENSE x2',
            subtitle: 'GQA 16:4 | SwiGLU 2816 | RMSNorm(1024)',
            shapeText: '[B, S, 1024]',
            paramsText: '22.55M',
            stacked: true,
          },
          right: {
            id: 'diff_v02_coda',
            baseInfoKey: 'coda',
            indexHeader: '04 CODA x2',
            title: 'Coda Stack (x2 Dense) + Final Norm',
            badge: 'EXACT COPY',
            subtitle: 'GQA 16:4 | SwiGLU 2816 | RMSNorm(1024)',
            shapeText: '[B, S, 1024]',
            paramsText: '22.55M',
            stacked: true,
          },
          deltas: [diffItems[5]],
        },
        {
          key: 'lm_head',
          h: 94,
          changed: true,
          left: {
            id: 'diff_v01_head',
            baseInfoKey: 'lm_head',
            indexHeader: '05 AR HEAD',
            title: 'Causal AR LM Head (Pure AR)',
            badge: 'AR HEAD',
            subtitle: 'muP 1/4 | Z-Loss 1e-4 | Mimi Q0 = 1.0x',
            shapeText: '[B, S, 70,912]',
            paramsText: '72.61M',
          },
          right: {
            id: 'diff_v02_head',
            baseInfoKey: 'lm_head',
            indexHeader: '05 DUAL HEAD',
            title: 'Dual Head: Causal AR + Show-o Diffusion',
            badge: 'DUAL UPGRADE',
            subtitle: 'muP 1/4 | Shift-0 <|mask_tok|> | Mimi Q0 = 2.0x',
            shapeText: '[B, S, 70,912]',
            paramsText: '72.61M',
            tone: 'surgical',
          },
          deltas: [diffItems[6]],
        },
      ];

      const infoV01 = buildNodeInfoMap(specV01, mod, false, state.data);
      const infoV02 = buildNodeInfoMap(specV02, mod, true, state.data);

      let curY = 128;
      const rowGap = 30;
      const leftCx = leftX + colW / 2;
      const rightCx = rightX + colW / 2;

      for (let idx = 0; idx < rows.length; idx++) {
        const r = rows[idx];

        if (idx > 0) {
          const prevBottom = curY - rowGap;
          drawEdge(viewportG, 'M ' + leftCx + ' ' + prevBottom + ' L ' + leftCx + ' ' + curY, {
            color: th.edgeStructural,
            marker: 'struct',
          });
          drawEdge(viewportG, 'M ' + rightCx + ' ' + prevBottom + ' L ' + rightCx + ' ' + curY, {
            color: r.changed ? th.edgeMolo : th.edgeSpine,
            marker: r.changed ? 'molo' : 'spine',
          });
        }

        activeNodeInfoMap[r.left.id] = {
          ...infoV01[r.left.baseInfoKey],
          id: r.left.id,
          title: '[v0.1-Seed] ' + infoV01[r.left.baseInfoKey].title,
        };
        activeNodeInfoMap[r.right.id] = {
          ...infoV02[r.right.baseInfoKey],
          id: r.right.id,
          title: '[v0.2-G_stack] ' + infoV02[r.right.baseInfoKey].title,
        };

        function makeExtraLinesFn(lines, isSurgicalCol) {
          if (!lines || !lines.length) return undefined;
          return function (g, ex, ey, ew) {
            for (let li = 0; li < lines.length; li++) {
              const isDeltaLine = isSurgicalCol && (li === 1 || li === 0);
              g.appendChild(
                svgEl('rect', {
                  x: ex,
                  y: ey + 6 + li * 27,
                  width: ew,
                  height: 22,
                  rx: 0,
                  fill: th.subnodeBg,
                  stroke: isDeltaLine ? th.surgicalBorder : th.nodeBorder,
                  'stroke-width': 1,
                })
              );
              g.appendChild(
                svgEl(
                  'text',
                  {
                    x: ex + 9,
                    y: ey + 20.5 + li * 27,
                    'font-family': "'JetBrains Mono', ui-monospace, monospace",
                    'font-size': 9.8,
                    'font-weight': isDeltaLine ? 600 : 400,
                    fill: isDeltaLine ? th.surgical : (li === 2 ? th.brass : th.textSecondary),
                  },
                  lines[li]
                )
              );
            }
          };
        }

        drawNodeCard(viewportG, {
          x: leftX,
          y: curY,
          w: colW,
          h: r.h,
          id: r.left.id,
          indexHeader: r.left.indexHeader,
          title: r.left.title,
          badge: r.left.badge,
          subtitle: r.left.subtitle,
          shapeText: r.left.shapeText,
          paramsText: r.left.paramsText,
          stacked: r.left.stacked,
          extras: makeExtraLinesFn(r.left.extraLines, false),
        });

        drawNodeCard(viewportG, {
          x: rightX,
          y: curY,
          w: colW,
          h: r.h,
          id: r.right.id,
          indexHeader: r.right.indexHeader,
          title: r.right.title,
          badge: r.right.badge,
          subtitle: r.right.subtitle,
          tone: r.right.tone || 'default',
          shapeText: r.right.shapeText,
          paramsText: r.right.paramsText,
          stacked: r.right.stacked,
          extras: makeExtraLinesFn(r.right.extraLines, Boolean(r.right.tone === 'surgical')),
        });

        // Center structural delta badges
        const nD = r.deltas.length;
        const dH = nD === 1 ? 54 : 60;
        const dGap = 12;
        const totalDH = nD * dH + (nD - 1) * dGap;
        const dStartY = curY + (r.h - totalDH) / 2;

        for (let di = 0; di < nD; di++) {
          const dItem = r.deltas[di];
          const dy = dStartY + di * (dH + dGap);
          const midY = dy + dH / 2;
          const isChanged = dItem.kind === 'add' || dItem.kind === 'mod';
          const lineCol = isChanged ? th.edgeMolo : th.edgeSkip;
          const markerName = isChanged ? 'molo' : 'skip';

          drawEdge(viewportG, 'M ' + (leftX + colW) + ' ' + midY + ' L ' + midX + ' ' + midY, {
            color: lineCol,
            width: isChanged ? 1.5 : 1.1,
            dashed: !isChanged,
            dashArray: '4 3',
            marker: markerName,
          });
          drawEdge(viewportG, 'M ' + (midX + midW) + ' ' + midY + ' L ' + rightX + ' ' + midY, {
            color: lineCol,
            width: isChanged ? 1.6 : 1.1,
            dashed: !isChanged,
            dashArray: '4 3',
            marker: markerName,
          });

          const isSel = state.selectedId === dItem.id;
          nodeBoundsMap.set(dItem.id, { x: midX, y: dy, width: midW, height: dH });
          const dg = svgEl('g', {
            class: 'fumea-hfg-node' + (isSel ? ' is-selected' : '') + (isChanged ? ' is-surgical' : ''),
            'data-node-id': dItem.id,
          });
          dg.appendChild(
            svgEl('rect', {
              class: 'fumea-hfg-node-box',
              x: midX,
              y: dy,
              width: midW,
              height: dH,
              rx: 0,
              fill: isChanged ? th.diffActiveBg : th.diffSameBg,
              stroke: isSel ? th.selectedStroke : (isChanged ? th.diffActiveBorder : th.diffSameBorder),
              'stroke-width': isSel || isChanged ? 1.5 : 1,
            })
          );
          if (isChanged) {
            dg.appendChild(
              svgEl('rect', {
                x: midX,
                y: dy,
                width: 4,
                height: dH,
                rx: 0,
                fill: th.surgical,
              })
            );
          }
          dg.appendChild(
            svgEl(
              'text',
              {
                x: midX + midW / 2,
                y: dy + 23,
                'text-anchor': 'middle',
                'font-family': "'JetBrains Mono', ui-monospace, monospace",
                'font-size': 10,
                'font-weight': 700,
                'letter-spacing': '0.04em',
                fill: isChanged ? th.diffActiveText : th.diffSameText,
              },
              dItem.badge
            )
          );
          dg.appendChild(
            svgEl(
              'text',
              {
                x: midX + midW / 2,
                y: dy + 42,
                'text-anchor': 'middle',
                'font-family': "'JetBrains Mono', ui-monospace, monospace",
                'font-size': 9.4,
                fill: th.textSecondary,
              },
              dItem.sub
            )
          );
          dg.addEventListener('click', function (ev) {
            if (dragMoved) return;
            ev.stopPropagation();
            selectAndNotify(dItem.id);
          });
          viewportG.appendChild(dg);
        }

        curY += r.h + rowGap;
      }

      sceneBounds = {
        x: 12,
        y: 8,
        width: rightX + colW + 24,
        height: curY + 14,
      };
    }

    function selectAndNotify(nodeId) {
      state.selectedId = nodeId;
      const info = activeNodeInfoMap[nodeId];
      render(false);
      if (info) {
        onSelectNode({
          id: info.id,
          group: info.group,
          title: info.title,
          badge: info.badge,
          shape_in: info.shape_in,
          shape_out: info.shape_out,
          params_str: info.params_str,
          formula: info.formula,
          desc: info.desc,
          v01_vs_v02: info.v01_vs_v02,
        });
      }
    }

    function render(shouldRefit) {
      if (state.destroyed) return;
      const th = getTheme();
      const specV01 = resolveVersionSpec(state.data, 'v01');
      const specV02 = resolveVersionSpec(state.data, 'v02');
      const spec = state.version === 'v01' ? specV01 : specV02;
      const mod = resolveModality(state.data, state.modality);

      root.style.background = th.bg;
      root.style.setProperty('--hfg-hover-border', th.nodeBorderHover);
      root.style.setProperty('--hfg-fold-hover', th.textPrimary);
      buildDefs(th);
      bgRect.setAttribute('fill', 'url(#' + uid + '_grid_32)');

      viewportG.innerHTML = '';
      nodeBoundsMap = new Map();
      activeNodeInfoMap = buildNodeInfoMap(spec, mod, state.diffusion, state.data);

      if (state.viewMode === 'diff') {
        renderDiffView(specV01, specV02, mod);
      } else {
        renderSingleView(spec, mod);
      }

      if (shouldRefit) {
        fitToView(true);
      } else {
        applyTransform();
      }
    }

    // Pan & Zoom wiring
    let isPointerDown = false;
    let dragMoved = false;
    let startClientX = 0;
    let startClientY = 0;
    let startCamX = 0;
    let startCamY = 0;

    function onPointerDown(e) {
      if (e.button !== 0 && e.pointerType === 'mouse') return;
      cancelCameraAnim();
      isPointerDown = true;
      dragMoved = false;
      startClientX = e.clientX;
      startClientY = e.clientY;
      startCamX = cam.x;
      startCamY = cam.y;
      svg.classList.add('is-dragging');
      if (svg.setPointerCapture) {
        try {
          svg.setPointerCapture(e.pointerId);
        } catch (_err) {}
      }
    }

    function onPointerMove(e) {
      if (!isPointerDown) return;
      const dx = e.clientX - startClientX;
      const dy = e.clientY - startClientY;
      if (Math.hypot(dx, dy) > 4) {
        dragMoved = true;
      }
      cam.x = startCamX + dx;
      cam.y = startCamY + dy;
      applyTransform();
    }

    function onPointerUp(e) {
      if (!isPointerDown) return;
      isPointerDown = false;
      svg.classList.remove('is-dragging');
      if (svg.releasePointerCapture) {
        try {
          svg.releasePointerCapture(e.pointerId);
        } catch (_err) {}
      }
      setTimeout(function () {
        dragMoved = false;
      }, 0);
    }

    function onWheel(e) {
      e.preventDefault();
      const delta = -e.deltaY;
      const factor = delta > 0 ? 1.12 : 1 / 1.12;
      zoomBy(factor, e.clientX, e.clientY, false);
    }

    svg.addEventListener('pointerdown', onPointerDown);
    svg.addEventListener('pointermove', onPointerMove);
    svg.addEventListener('pointerup', onPointerUp);
    svg.addEventListener('pointercancel', onPointerUp);
    svg.addEventListener('wheel', onWheel, { passive: false });

    let resizeObs = null;
    let lastW = root.clientWidth;
    let lastH = root.clientHeight;
    function handleResize() {
      if (state.destroyed) return;
      const nw = root.clientWidth;
      const nh = root.clientHeight;
      if (nw > 40 && nh > 40 && (Math.abs(nw - lastW) > 6 || Math.abs(nh - lastH) > 6)) {
        const wasHidden = lastW < 40 || lastH < 40;
        lastW = nw;
        lastH = nh;
        if (wasHidden) {
          fitToView(false);
        }
      }
    }
    if (typeof ResizeObserver !== 'undefined') {
      resizeObs = new ResizeObserver(handleResize);
      resizeObs.observe(root);
    }
    window.addEventListener('resize', handleResize);

    render(false);
    fitToView(false);

    function emitNodeInfo(nodeId) {
      const info = activeNodeInfoMap[nodeId];
      if (!info) return;
      onSelectNode({
        id: info.id,
        group: info.group,
        title: info.title,
        badge: info.badge,
        shape_in: info.shape_in,
        shape_out: info.shape_out,
        params_str: info.params_str,
        formula: info.formula,
        desc: info.desc,
        v01_vs_v02: info.v01_vs_v02,
      });
    }

    return {
      setVersion(v) {
        const next = v === 'v01' ? 'v01' : 'v02';
        if (next === state.version) return;
        state.version = next;
        render(false);
        if (state.selectedId && activeNodeInfoMap[state.selectedId]) {
          emitNodeInfo(state.selectedId);
        } else if (state.viewMode === 'single' && activeNodeInfoMap.moe_core) {
          emitNodeInfo('moe_core');
        }
      },
      setViewMode(mode) {
        const next = mode === 'diff' ? 'diff' : 'single';
        if (next === state.viewMode) return;
        state.viewMode = next;
        state.selectedId = null;
        state.highlightTarget = null;
        render(true);
      },
      setModality(modKey) {
        if (!MODALITY_CONFIG[modKey]) return;
        if (modKey === state.modality) return;
        state.modality = modKey;
        render(false);
        if (state.selectedId && activeNodeInfoMap[state.selectedId]) {
          emitNodeInfo(state.selectedId);
        }
      },
      setDiffusion(boolVal) {
        const next = Boolean(boolVal);
        if (next === state.diffusion) return;
        state.diffusion = next;
        render(state.viewMode === 'single');
        if (state.selectedId && activeNodeInfoMap[state.selectedId]) {
          emitNodeInfo(state.selectedId);
        }
      },
      setTheme(theme) {
        const next = theme === 'light' ? 'light' : 'dark';
        if (next === state.theme) return;
        state.theme = next;
        render(false);
      },
      toggleGroup(groupId) {
        const g = normalizeGroupTarget(groupId);
        if (g === 'prelude' || g === 'moe_core' || g === 'coda') {
          state.expanded[g] = !state.expanded[g];
          render(true);
        }
      },
      expandAll() {
        state.expanded.prelude = true;
        state.expanded.moe_core = true;
        state.expanded.coda = true;
        render(true);
      },
      collapseAll() {
        state.expanded.prelude = false;
        state.expanded.moe_core = false;
        state.expanded.coda = false;
        render(true);
      },
      zoomIn() {
        zoomBy(1.24, undefined, undefined, true);
      },
      zoomOut() {
        zoomBy(1 / 1.24, undefined, undefined, true);
      },
      resetView() {
        fitToView(true);
      },
      highlightGroup(groupId) {
        let target = normalizeGroupTarget(groupId);
        if (!target) return;
        if (state.viewMode === 'diff') {
          const diffMap = {
            embedding: 'diff_v02_emb',
            prelude: 'diff_v02_pre',
            moe_core: 'diff_v02_core',
            core_attn: 'diff_v02_core',
            core_mola: 'diff_v02_core',
            core_shared: 'diff_v02_core',
            core_experts: 'diff_v02_core',
            core_router: 'diff_v02_core',
            molo_loop: 'diff_v02_core',
            coda: 'diff_v02_coda',
            final_norm: 'diff_v02_coda',
            lm_head: 'diff_v02_head',
            diffusion: 'diff_v02_head',
          };
          target = diffMap[target] || target;
        } else if (
          !state.expanded.moe_core &&
          (target === 'core_attn' ||
            target === 'core_mola' ||
            target === 'core_shared' ||
            target === 'core_experts' ||
            target === 'core_router')
        ) {
          state.expanded.moe_core = true;
        }
        state.highlightTarget = target;
        state.selectedId = target;
        render(false);

        const b = nodeBoundsMap.get(target);
        if (b) {
          const cw = root.clientWidth || 860;
          const ch = root.clientHeight || 580;
          const desiredScale = Math.max(0.65, Math.min(1.15, cam.scale));
          const tx = cw * 0.5 - (b.x + b.width * 0.5) * desiredScale;
          const ty = ch * 0.5 - (b.y + b.height * 0.5) * desiredScale;
          animateCameraTo(tx, ty, desiredScale, 300);
        }
        if (activeNodeInfoMap[target]) {
          emitNodeInfo(target);
        }
        setTimeout(function () {
          if (!state.destroyed && state.highlightTarget === target) {
            state.highlightTarget = null;
          }
        }, 3600);
      },
      destroy() {
        if (state.destroyed) return;
        state.destroyed = true;
        cancelCameraAnim();
        svg.removeEventListener('pointerdown', onPointerDown);
        svg.removeEventListener('pointermove', onPointerMove);
        svg.removeEventListener('pointerup', onPointerUp);
        svg.removeEventListener('pointercancel', onPointerUp);
        svg.removeEventListener('wheel', onWheel);
        window.removeEventListener('resize', handleResize);
        if (resizeObs) {
          resizeObs.disconnect();
          resizeObs = null;
        }
        containerEl.innerHTML = '';
      },
    };
  }

  window.FumeaHFGraph = {
    mount: createGraphInstance,
  };
})();
