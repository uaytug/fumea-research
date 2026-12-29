/* ==========================================================================
   FUMEA RESEARCH — PRECISION BRUTALIST AI RESEARCH LAB CONTROLLER
   Hash-Routed 7-Page Zero-Build Vue 3 SPA + WebGPU Playground + hfviewer + 3D CAD
   Zero AI Slop · Monochrome + Surgical #E8FF47 · Zero Fabricated Metrics
   ========================================================================== */

(function () {
  'use strict';

  const { createApp, ref, reactive, computed, watch, onMounted, onBeforeUnmount, nextTick } = Vue;

  const VALID_ROUTES = ['overview', 'models', 'playground', 'harness', 'research', 'telemetry', 'about'];

  const NAV_ITEMS = [
    { id: 'overview', idx: '01', label: 'OVERVIEW' },
    { id: 'models', idx: '02', label: 'MODELS' },
    { id: 'playground', idx: '03', label: 'WEBGPU PLAYGROUND' },
    { id: 'harness', idx: '04', label: 'HARNESS' },
    { id: 'research', idx: '05', label: 'RESEARCH' },
    { id: 'telemetry', idx: '06', label: 'TELEMETRY' },
    { id: 'about', idx: '07', label: 'LAB' },
  ];

  const MODALITY_LABELS = {
    nl_text: 'Dogal Dil (TR / STEM)',
    code: 'Kod + Satir-Ici FIM',
    speech_mimi: 'Konusma (Mimi Q0=2x)',
    vision_cosmos: 'Gorsel/Video (Cosmos AR)',
    vision_diffusion: 'Show-o Maskeli Difuzyon',
    music_wavtok: 'Muzik (WavTok 40Hz)',
    special: 'Ozel Kontrol (512 slot)',
  };

  const MODALITY_LABELS_TR = {
    nl_text: 'Doğal Dil (TR / STEM)',
    code: 'Kod + Satır-İçi FIM',
    speech_mimi: 'Konuşma (Mimi Q0=2x)',
    vision_cosmos: 'Görsel/Video (Cosmos AR)',
    vision_diffusion: 'Show-o Maskeli Difüzyon',
    music_wavtok: 'Müzik (WavTok 40Hz)',
    special: 'Özel Kontrol (512 slot)',
  };

  const MODALITY_SHORT = {
    nl_text: 'NL TEXT',
    code: 'CODE+FIM',
    speech_mimi: 'SPEECH Q0',
    vision_cosmos: 'VISION AR',
    vision_diffusion: 'SHOW-O DIFF',
    music_wavtok: 'MUSIC 40HZ',
    special: 'SPECIAL',
  };

  function getModalitySeriesStyle(key, isLight) {
    if (isLight) {
      const map = {
        nl_text: { color: '#0A0A0B', dash: [], width: 2.2 },
        code: { color: '#3F3F46', dash: [], width: 1.9 },
        speech_mimi: { color: '#8A6D0B', dash: [], width: 2.2 },
        vision_cosmos: { color: '#52525B', dash: [6, 3], width: 1.8 },
        vision_diffusion: { color: '#0A0A0B', dash: [3, 3], width: 2.4 },
        music_wavtok: { color: '#71717A', dash: [2, 3], width: 1.7 },
        special: { color: '#A1A1AA', dash: [2, 4], width: 1.5 },
      };
      return map[key] || { color: '#3F3F46', dash: [], width: 1.8 };
    }
    const map = {
      nl_text: { color: '#E8FF47', dash: [], width: 2.2 },
      code: { color: '#FFFFFF', dash: [], width: 1.9 },
      speech_mimi: { color: '#C9A227', dash: [], width: 2.2 },
      vision_cosmos: { color: '#D4D4D8', dash: [6, 3], width: 1.8 },
      vision_diffusion: { color: '#E8FF47', dash: [3, 3], width: 2.4 },
      music_wavtok: { color: '#8A8A93', dash: [2, 3], width: 1.7 },
      special: { color: '#52525B', dash: [2, 4], width: 1.5 },
    };
    return map[key] || { color: '#D4D4D8', dash: [], width: 1.8 };
  }

  function getVocabBarStyle(key, isLight) {
    if (isLight) {
      const map = {
        special: { bg: '#D4D4D8', fg: '#0A0A0B' },
        nl_text: { bg: '#0A0A0B', fg: '#FFFFFF' },
        code: { bg: '#3F3F46', fg: '#FFFFFF' },
        speech_mimi: { bg: '#8A6D0B', fg: '#FFFFFF' },
        music_wavtok: { bg: '#71717A', fg: '#FFFFFF' },
        vision_cosmos: { bg: '#E8FF47', fg: '#0A0A0B' },
      };
      return map[key] || { bg: '#52525B', fg: '#FFFFFF' };
    }
    const map = {
      special: { bg: '#27272A', fg: '#E4E4E7' },
      nl_text: { bg: '#FFFFFF', fg: '#0A0A0B' },
      code: { bg: '#52525B', fg: '#FFFFFF' },
      speech_mimi: { bg: '#C9A227', fg: '#0A0A0B' },
      music_wavtok: { bg: '#3A3A42', fg: '#E4E4E7' },
      vision_cosmos: { bg: '#E8FF47', fg: '#0A0A0B' },
    };
    return map[key] || { bg: '#27272A', fg: '#E4E4E7' };
  }

  const DEFAULT_FOCUS_PILLARS = [
    {
      index: '01',
      title: 'Döngülü Seyrek MoE (MoLo + MoLA)',
      summary:
        'Ağırlık paylaşımlı döngüsel çekirdek, modaliteye göre uyarlanan döngü derinliği (r=1..6), çapraz-döngü KV belleği (j < t) ve DeepSeek-V3 AuxLossFree FP32 yönlendirme.',
      tag: '746.25M / 160.61M 1-PASS',
    },
    {
      index: '02',
      title: 'Ayrık 6-Modalite Kodekleri & Show-o',
      summary:
        'Cosmos FSQ görsel/video, Kyutai Mimi 24 kHz (Q0=2.0x) gerçek zamanlı konuşma, WavTokenizer 40 Hz müzik ve tek model içinde birleşik Show-o ayrık maskeli difüzyon.',
      tag: '6 MODALITIES · 1 BACKBONE',
    },
    {
      index: '03',
      title: 'Eklemeli Dil & Ayrık Kod Sözlüğü',
      summary:
        '32K Türkçe/Türkî/Altaic Unigram ile 16K adanmış Byte-BPE kod sözlüğünün 70,912 boyutlu 128-hizalı birleşik uzayda sıfır çakışmayla birleştirilmesi.',
      tag: '70,912 VOCAB · 100% ROUNDTRIP',
    },
    {
      index: '04',
      title: 'Sansürsüz Temel + Harici Çalışma Zamanı',
      summary:
        'Model ağırlıklarına gömülü politika/reddetme yerine deterministik güven sınırı tokenları (<|trusted_sys|> vs <|untrusted_obs|>) ve çok-platformlu Fumea-Harness ara katmanı.',
      tag: 'POLICY-CAPABILITY SPLIT',
    },
  ];

  const DEFAULT_RELEASES = [
    {
      id: 'v01_seed',
      name: 'Fumea-Omni-MoE-v0.1-Seed',
      params: '405.36M (102.84M 1-pass)',
      status: 'COMPLETED · BASE',
      stage: 'Stage A + B (855.3M tok)',
      route: '#/models',
      summary: 'İlk sıfırdan tohum çekirdek (4L x 12E Top-2). H6 MoLo %18.16 tasarruf kanıtı ve v0.2 tasarımına yön veren açık negatif bulgular.',
    },
    {
      id: 'v02_instruct',
      name: 'Fumea-Omni-MoE-v0.2-Instruct',
      params: '746.25M (160.61M 1-pass)',
      status: 'STAGE D+F MEASURED · EXPERIMENTAL',
      stage: 'Stage C 11K + Stage D 3K (4096) + Stage F Arena',
      route: '#/telemetry',
      summary: 'G_stack 8L x 16E, Show-o maskeli difüzyon ve Mimi Q0=2.0x tamamlandı; Qwen3-0.6B Arenası ölçüldü (çıktılar erken deneysel aşamada, v0.3 sıçraması planlandı).',
    },
    {
      id: 'v03_next',
      name: 'Fumea-Omni-MoE-v0.3-Next',
      params: '1.2B–1.8B Target (Looped Sparse)',
      status: 'SPECIFIED',
      stage: 'Roadmap · Block AttnRes + MTP',
      route: '#/research',
      summary: 'Döngü-farkında Block AttnRes (arXiv:2603.15031), Çapraz-KV MTP taslaklama ve 5:1 hibrit uzun bağlam mimari şartnamesi.',
    },
    {
      id: 'fumea_harness',
      name: 'Fumea-Harness v0.1',
      params: 'Runtime & Policy Middleware',
      status: 'SPEC READY',
      stage: 'Contract v0-Seed · 5 Backends',
      route: '#/harness',
      summary: 'CUDA, Apple MLX, WebGPU ONNX, TPU v6e ve CPU üzerinde birleşik any-to-any akış, araç sanal alanı ve harici politika denetimi.',
    },
  ];

  const DEFAULT_PLAYGROUND_MODELS = [
    {
      id: 'uaytug/Fumea-Omni-MoE-v0.2-Instruct-ONNX',
      key: 'fumea_v02_onnx',
      label: 'Fumea-Omni-MoE-v0.2-Instruct (ONNX)',
      status: 'PRE_RELEASE_STAGE_C',
      params: '746.25M (160.6M active)',
      quant: 'q4f16',
      note: 'Stage C -> D -> E -> F tamamlandığında otomatik aktifleştirilecek; özel Hugging Face repo ID ile anında test edilebilir.',
    },
    {
      id: 'onnx-community/Qwen3-0.6B-ONNX',
      key: 'qwen3_06b_onnx',
      label: 'Qwen3-0.6B-ONNX (Stage F Arena Referansı)',
      status: 'LIVE_WEBGPU',
      params: '600M',
      quant: 'q4f16',
      note: 'Stage F arena rakibi — şu an tarayıcıda WebGPU / WASM ile canlı yüklenip sohbet edilebilir.',
    },
    {
      id: 'onnx-community/SmolLM2-360M-Instruct-ONNX',
      key: 'smollm2_360m_onnx',
      label: 'SmolLM2-360M-Instruct-ONNX (Hızlı WebGPU Probe)',
      status: 'LIVE_WEBGPU',
      params: '360M',
      quant: 'q4f16',
      note: 'Hızlı WebGPU + Transformers.js v3 tarayıcı doğrulama modeli (~220 MB).',
    },
    {
      id: 'http://127.0.0.1:8000/v1/chat/completions',
      key: 'local_harness_endpoint',
      label: 'Fumea-Harness Local / MLX / CUDA Endpoint',
      status: 'LOCAL_SSE',
      params: 'LOCAL SERVER',
      quant: 'bf16/fp8',
      note: 'Yerel Apple MLX, CUDA veya Fumea-Harness sunucusuna doğrudan OpenAI-uyumlu SSE akış bağlantısı.',
    },
  ];

  const DEFAULT_PLAYGROUND_PROMPTS = [
    {
      label: 'TR Reasoning',
      modality: 'TEXT_COT',
      prompt: 'Döngülü seyrek MoE mimarilerinde ağırlık paylaşımı ile çapraz-döngü KV belleği (j < t) arasındaki çıkarım hızı dengesini maddeler halinde açıkla.',
    },
    {
      label: 'Python Algorithm',
      modality: 'CODE_FIM',
      prompt: 'Python ile O(N log N) zaman karmaşıklığında artan en uzun alt dizi (LIS) uzunluğunu ve elemanlarını döndüren temiz bir fonksiyon yaz.',
    },
    {
      label: 'CyberSec Audit',
      modality: 'TEXT_COT',
      prompt: 'SQL enjeksiyonu riski taşıyan dinamik sorgu birleştirmesini parametreli sorgu ve en az yetki ilkesi ile nasıl güvenli hale getiririz? Kısa teknik kontrol listesi ver.',
    },
    {
      label: 'Azerbaijani',
      modality: 'TEXT_COT',
      prompt: 'Azərbaycan və Türkiyə türkcəsi kimi iltisaqi dillərdə Unigram tokenizatorunun Byte-BPE qarşısında üstünlüklərini qısaca izah et.',
    },
    {
      label: 'MCP Tool Call',
      modality: 'MCP_TOOL',
      prompt: 'Yerel telemetry_data.js dosyasındaki güncel Stage C adım sayısını ve en düşük kayıp değerini sorgulayan bir MCP araç çağrısı şeması oluştur.',
    },
  ];

  const DEFAULT_PLAYGROUND_MODALITY_MODES = [
    { id: 'text_cot', label: 'TEXT + COT', molo_loops: 3 },
    { id: 'code_fim', label: 'CODE + FIM', molo_loops: 4 },
    { id: 'mcp_tool', label: 'MCP TOOL CALL', molo_loops: 4 },
    { id: 'vision_diff', label: 'VISION DIFFUSION WIRE', molo_loops: 6 },
    { id: 'speech_mimi', label: 'SPEECH MIMI WIRE', molo_loops: 3 },
    { id: 'music_wavtok', label: 'MUSIC WAVTOK WIRE', molo_loops: 4 },
  ];

  const DEFAULT_HARNESS_LAYERS = [
    {
      code: 'L01',
      name: 'Uncensored Base Weights',
      role: 'Fumea-Omni-MoE-v0.2 (746.25M · 6 Modalities)',
      detail: 'Ağırlıklara gömülü reddetme veya sabit politika yok. Saf yetenek çekirdeği; güven sınırı yalnızca token seviyesinde ayrılır.',
      accent: false,
    },
    {
      code: 'L02',
      name: 'External Policy & Refusal Guard',
      role: 'Deterministic Harness Middleware',
      detail: 'Kurumsal, araştırma veya yerel dağıtım politikaları model dışında denetlenir; <|trusted_sys|> ile <|untrusted_obs|> kesin biçimde ayrıştırılır.',
      accent: true,
    },
    {
      code: 'L03',
      name: 'Tool / Computer / Web Sandbox',
      role: 'MCP + Browser + Isolated Shell',
      detail: 'Tüm araç çıktıları, web yanıtları ve ekran gözlemleri <|untrusted_obs|>...|</untrusted_obs|> içine sarılır ve eğitimde -100 ile maskelenir.',
      accent: false,
    },
    {
      code: 'L04',
      name: '6-Modality Streaming Codec Muxer',
      role: 'Cosmos FSQ · Mimi 80ms · WavTok 40Hz',
      detail: 'Tek 70,912 token akışı gerçek zamanlı olarak 24 kHz dupleks konuşma, 16 adımlı Show-o görsel difüzyon ve 40 Hz müzik çözücülerine çoklanır.',
      accent: false,
    },
    {
      code: 'L05',
      name: 'Cross-Platform Execution Backends',
      role: 'CUDA · Apple MLX · WebGPU ONNX · TPU v6e · CPU',
      detail: 'Tek tip OpenAI-uyumlu /v1/chat/completions ve /v1/omni/stream sözleşmesi ile buluttan tarayıcıya sıfır kilitlenme.',
      accent: false,
    },
  ];

  const DEFAULT_BACKEND_MATRIX = [
    {
      backend: 'NVIDIA CUDA (BF16 / FP8)',
      precision: 'BF16 / FP8 E4M3',
      kv_mode: 'MoLA j<t Single-Traversal',
      mtp_target: 'Cross-KV MTP (v0.3)',
      codec_offload: 'GPU Native (Mimi/Cosmos)',
      status: 'ACTIVE · STAGE C',
    },
    {
      backend: 'Apple Silicon MLX / MPS',
      precision: 'BF16 / Q4 MLX',
      kv_mode: 'Unified Memory MoLA Shared',
      mtp_target: '2-Step Speculative Draft',
      codec_offload: 'MPS / CoreML Hybrid',
      status: 'VERIFIED (M4 PRO)',
    },
    {
      backend: 'WebGPU ONNX (Transformers.js v3)',
      precision: 'Q4F16 / Q4 / FP16',
      kv_mode: 'WebGPU KV Buffer',
      mtp_target: 'Planned ONNX Export',
      codec_offload: 'WebAudio / Canvas WASM',
      status: 'LIVE PLAYGROUND',
    },
    {
      backend: 'Google TPU v6e-1 (Trillium XLA)',
      precision: 'BF16 Static XLA',
      kv_mode: 'Static Padded MoLA Bank',
      mtp_target: 'XLA Fused Step',
      codec_offload: 'Host Offload Pipeline',
      status: 'READY (32 GB HBM)',
    },
    {
      backend: 'llama.cpp / GGUF CPU',
      precision: 'Q4_K_M / Q8_0',
      kv_mode: 'Shared Physical 12L KV',
      mtp_target: 'CPU Lookahead',
      codec_offload: 'Optional Sidecar',
      status: 'SPECIFIED',
    },
  ];

  const DEFAULT_WIRE_EXAMPLES = [
    {
      key: 'chat_cot',
      label: 'Chat + CoT',
      code: `<|bos|><|trusted_sys|>Sen Fumea Research tarafından geliştirilen teknik asistansın.<|/trusted_sys|>
<|user|><|text_start|><|nl:tr|>MoLo neden sabit r=6 döngüye göre %18.16 daha az MoE FLOP harcar?<|/user|>
<|asst|><|think_start|>Modality-specific loop budgets: special=1, nl_text=3, code=4, vision=6.<|think_end|>
Doğal dil tokenları r=3 döngüsünde çıkış yaptığı için yalnızca görsel tokenlar r=6 derinliğine kadar MoE yönlendirmesine girer.<|/asst|><|eos|>`,
    },
    {
      key: 'code_fim',
      label: 'Python FIM',
      code: `<|bos|><|code_start|><|lang:py|><|fim_prefix|>def cosine_masked_ratio(step: int, total: int) -> float:
    """Show-o discrete masked diffusion schedule."""
    <|fim_suffix|>
    return max(0.0, min(1.0, ratio))<|fim_middle|>ratio = math.cos(0.5 * math.pi * (step / max(1, total)))<|code_end|><|eos|>`,
    },
    {
      key: 'mcp_tool',
      label: 'MCP + Untrusted Obs',
      code: `<|bos|><|trusted_sys|>Yalnızca doğrulanmış telemetri araçlarını kullan.<|tool_def_start|>{"name":"get_stage_c_status","args":{}}<|tool_def_end|><|/trusted_sys|>
<|user|>Güncel Stage C adımını bildir.<|/user|>
<|asst|><|tool_call|>{"name":"get_stage_c_status","args":{}}<|/tool_call|>
<|untrusted_obs|>{"step":9760,"target":11000,"min_loss":1.8869,"nan_count":0}<|/untrusted_obs|>
Stage C eğitimi 9,760 / 11,000 adımında, en düşük kayıp 1.8869 nat ve 0 NaN ile ilerlemektedir.<|/asst|><|eos|>`,
    },
    {
      key: 'vision_diff',
      label: 'Show-o Diffusion',
      code: `<|bos|><|user|><|loop_budget:6|>İstanbul Boğazı üzerinde gece sisli minimalist mimari silüet üret.<|/user|>
<|asst|><|img_start|><|mask_tok|><|mask_tok|>... (512 Cosmos FSQ slots · 16-step cosine unmasking · CFG 3.0) ...<|img_end|><|/asst|><|eos|>`,
    },
    {
      key: 'speech_duplex',
      label: 'Mimi 80ms Duplex',
      code: `<|bos|><|user|><|aud_start|><|spk:0|>mimi_q0_412 mimi_q1_108 ... (80ms frame @ 12.5Hz)<|aud_end|><|/user|>
<|asst|><|aud_start|><|spk:1|>mimi_q0_884 mimi_q1_201 ... (Q0=2.0x semantic priority)<|aud_end|><|/asst|><|eos|>`,
    },
  ];

  const DEFAULT_API_SNIPPETS = {
    openai_chat: `curl -N http://127.0.0.1:8000/v1/chat/completions \\
  -H "Content-Type: application/json" \\
  -d '{
    "model": "fumea-omni-moe-v0.2",
    "stream": true,
    "temperature": 0.6,
    "max_tokens": 512,
    "messages": [
      {"role": "system", "content": "Kısa ve ölçülü teknik yanıtlar ver."},
      {"role": "user", "content": "G_stack büyütmesinde b_new = -0.2 neden kullanılır?"}
    ]
  }'`,
    omni_stream: `POST /v1/omni/stream HTTP/1.1
Content-Type: application/json

{
  "model": "fumea-omni-moe-v0.2",
  "trust_policy": "research_local_strict",
  "loop_budget_override": null,
  "modalities_out": ["nl_text", "vision_diffusion", "speech_mimi"],
  "diffusion": { "steps": 16, "cfg_scale": 3.0, "schedule": "cosine" },
  "speech": { "codec": "kyutai/mimi", "frame_ms": 80, "q0_priority": 2.0 },
  "input": [
    { "type": "text", "lang": "tr", "content": "İstanbul Boğazı için görsel ve sesli özet üret." }
  ]
}`,
  };

  function movingAverage(arr, win) {
    if (win <= 1) return arr;
    return arr.map((_, idx) => {
      let sum = 0;
      let cnt = 0;
      for (let j = Math.max(0, idx - win + 1); j <= idx; j++) {
        const val = arr[j];
        if (val !== null && val !== undefined && Number.isFinite(val)) {
          sum += val;
          cnt++;
        }
      }
      return cnt > 0 ? +(sum / cnt).toFixed(4) : null;
    });
  }

  function escapeHtml(str) {
    return String(str)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;');
  }

  function looksLikeLatex(str) {
    return /\\(frac|tfrac|sqrt|operatorname|sigma|sum|mathcal|mathbb|mathrm|text|left|right|quad|begin|alpha|beta|gamma|epsilon|lambda|theta|ell|cdot|odot|times|leftarrow|bmod|overline|ge|le|in)/.test(
      str
    );
  }

  function parseHashLocation() {
    const raw = (window.location.hash || '').replace(/^#\/?/, '');
    const [pathPart, queryPart] = raw.split('?');
    const segments = (pathPart || '').split('/').filter(Boolean);
    const first = (segments[0] || 'overview').toLowerCase();
    const route = VALID_ROUTES.includes(first) ? first : 'overview';
    const subId = segments[1] || null;
    const params = {};
    if (queryPart) {
      queryPart.split('&').forEach((pair) => {
        const [k, v] = pair.split('=');
        if (k) params[decodeURIComponent(k)] = decodeURIComponent(v || '');
      });
    }
    return { route, subId, params };
  }

  function localFormatFumeaWire({ messages = [], systemPrompt = '', modalityMode = 'text_cot' }) {
    const norm = String(modalityMode || 'text_cot').toLowerCase();
    const modeMap = {
      text_cot: { mod: 'nl_text', loops: 3, open: '<|text_start|><|nl:tr|>', close: '', tokens: ['<|bos|>', '<|trusted_sys|>', '<|user|>', '<|text_start|>', '<|nl:tr|>', '<|asst|>', '<|think_start|>'] },
      code_fim: { mod: 'code', loops: 4, open: '<|code_start|><|lang:py|><|fim_prefix|>', close: '<|code_end|>', tokens: ['<|bos|>', '<|trusted_sys|>', '<|code_start|>', '<|lang:py|>', '<|fim_prefix|>', '<|fim_middle|>', '<|code_end|>'] },
      mcp_tool: { mod: 'nl_text', loops: 4, open: '<|tool_def_start|>{"mode":"mcp"}<|tool_def_end|>', close: '<|tool_call|>', tokens: ['<|bos|>', '<|trusted_sys|>', '<|tool_def_start|>', '<|tool_call|>', '<|untrusted_obs_start|>'] },
      vision_diff: { mod: 'vision_cosmos', loops: 6, open: '<|loop_budget:6|><|img_start|><|mask_tok|>', close: '<|img_end|>', tokens: ['<|bos|>', '<|loop_budget:6|>', '<|img_start|>', '<|mask_tok|>', '<|img_end|>'] },
      speech_mimi: { mod: 'speech_mimi', loops: 3, open: '<|aud_out_start|><|spk_id|>', close: '<|aud_out_end|>', tokens: ['<|bos|>', '<|aud_out_start|>', '<|spk_id|>', '<|aud_frame|>'] },
      music_wavtok: { mod: 'music_wavtok', loops: 4, open: '<|music_start|>', close: '<|music_end|>', tokens: ['<|bos|>', '<|music_start|>', '<|music_bpm|>', '<|music_end|>'] },
    };
    const cfg = modeMap[norm] || modeMap.text_cot;
    const lines = ['<|bos|>'];
    if (systemPrompt && systemPrompt.trim()) {
      lines.push(`<|trusted_sys|>${systemPrompt.trim()}<|/trusted_sys|>`);
    }
    const visibleMsgs = messages.filter((m) => m.role === 'user' || m.role === 'assistant');
    for (const m of visibleMsgs) {
      if (m.role === 'user') {
        lines.push(`<|user|>${cfg.open}${m.content}${cfg.close}<|/user|>`);
      } else if (m.role === 'assistant') {
        lines.push(`<|asst|>${m.content}<|/asst|>`);
      }
    }
    lines.push('<|asst|>');
    const wireText = lines.join('\n');
    const estTokens = Math.max(4, Math.ceil(wireText.length / 3.4));
    return {
      wireText,
      modality: cfg.mod,
      moloLoops: cfg.loops,
      specialTokensUsed: cfg.tokens.map((t) => ({ token: t, id: null })),
      specialTokenStrings: cfg.tokens,
      estTokens,
    };
  }

  createApp({
    setup() {
      const data = window.FUMEA_DATA || {};

      // =====================================================================
      // ROUTING & THEME STATE
      // =====================================================================
      const initialLoc = parseHashLocation();
      const currentRoute = ref(initialLoc.route);
      const mobileMenuOpen = ref(false);
      const initialTheme = document.documentElement.getAttribute('data-theme') === 'light' ? 'light' : 'dark';
      const theme = ref(initialTheme);

      function navigate(route, opts = {}) {
        const target = VALID_ROUTES.includes(route) ? route : 'overview';
        let hash = '#/' + target;
        if (opts.subId) hash += '/' + encodeURIComponent(opts.subId);
        if (opts.tab) hash += '?tab=' + encodeURIComponent(opts.tab);
        mobileMenuOpen.value = false;
        if (window.location.hash !== hash) {
          window.location.hash = hash;
        } else {
          applyRouteFromHash();
        }
      }

      function applyRouteFromHash() {
        const loc = parseHashLocation();
        currentRoute.value = loc.route;
        if (loc.route === 'models' && loc.params.tab && ['graph', '3d', 'tensors'].includes(loc.params.tab)) {
          studioTab.value = loc.params.tab;
        }
        if (loc.route === 'research') {
          if (loc.subId) {
            activePostId.value = loc.subId;
          } else if (loc.params.post) {
            activePostId.value = loc.params.post;
          }
        }
        mobileMenuOpen.value = false;
        window.scrollTo(0, 0);
      }

      function toggleTheme() {
        const next = theme.value === 'dark' ? 'light' : 'dark';
        theme.value = next;
        document.documentElement.setAttribute('data-theme', next);
        try {
          localStorage.setItem('fumea_theme', next);
        } catch (e) {}
      }

      // =====================================================================
      // NORMALIZED TELEMETRY & LAB DATA VIEWS
      // =====================================================================
      const archV01 = computed(() => data.architecture?.v01 || {
        name: 'Fumea-Omni-MoE-v0.1-Seed',
        d_model: 1024, n_heads: 16, n_kv_heads: 4, d_head: 64, n_prelude: 2, n_core: 4, n_coda: 2, n_shared: 1, n_routed: 12, top_k: 2, default_loops: 6, speech_q0_weight: 1,
        params: { total_params: 405363792, active_1pass_non_emb_params: 102843472, active_effective_looped_params: 391532512 },
        molo_loops: { special: 1, nl_text: 3, code: 4, speech_mimi: 3, music_wavtok: 4, vision_cosmos: 6 },
      });

      const archV02 = computed(() => data.architecture?.v02 || {
        name: 'Fumea-Omni-MoE-v0.2-Growth-Instruct',
        d_model: 1024, n_heads: 16, n_kv_heads: 4, d_head: 64, n_prelude: 2, n_core: 8, n_coda: 2, n_shared: 1, n_routed: 16, top_k: 2, default_loops: 6, speech_q0_weight: 2,
        params: { total_params: 746249888, active_1pass_non_emb_params: 160614048, active_effective_looped_params: 738155968 },
        molo_loops: { special: 1, nl_text: 3, code: 4, speech_mimi: 3, music_wavtok: 4, vision_cosmos: 6 },
      });

      const stageA = computed(() => data.stage_a || {});
      const stageB = computed(() => data.stage_b || { series: [], ablation: {} });
      const stageD = computed(() => data.stage_d || { series: [], checkpoints_saved: [], current_step: 0, target_steps: 3000 });
      const stageC = computed(() => data.stage_c || {
        series: [], buckets: [], checkpoints_saved: [], checkpoints_meta: [], modality_records: {},
        current_step: 0, target_steps: 11000, progress_pct: 0, min_loss: 0, mean_tps: 0, peak_vram_gb: 0,
        cumulative_tokens_m: 855.3, fresh_tokens_seen_m: 0, nan_count: 0,
      });
      const metaLicense = computed(() => data.meta?.license || {
        name: 'MIT + No Capture License (MITNC-1.1)',
        spdx: 'LicenseRef-MITNC-1.1',
        url: 'https://github.com/the-shop/mitnc',
      });
      const lastSyncUtc = computed(() => stageC.value.synced_at_utc || data.meta?.generated_at_utc || '-');

      const labInfo = computed(() => {
        const l = data.lab || {};
        const rawTeam = Array.isArray(l.team) && l.team.length > 0
          ? l.team
          : [
              {
                name: data.meta?.author || 'Umut Aytuğ Semerci',
                initials: 'US',
                role: 'Founder & Principal Investigator',
                location: 'Istanbul, Turkey',
                bio: 'Fumea-Omni-MoE model ailesinin, 70,912 ayrık sözlük tasarımının ve Fumea-Harness kontratının kurucusu ve baş araştırmacısı.',
                focus: [
                  'Looped Sparse MoE Architecture (MoLo, MoLA, G_stack)',
                  'GPU (Blackwell/A100) & TPU v6e XLA Training Systems',
                ],
                links: [{ label: 'Hugging Face', url: 'https://huggingface.co/uaytug' }],
              },
            ];
        return {
          name: l.name || 'Fumea Research',
          tagline_tr: l.tagline_tr || 'Sıfırdan Kademeli Çok-Modaliteli Temel Modeller ve Ayrık Çalışma Zamanı Mimarileri.',
          location: l.location || 'Istanbul, Turkey',
          mission:
            l.mission ||
            'Sıfırdan kademeli çok-modaliteli temel modeller, Türkçe/Türkî/Altaic dillerde verimli ayrık sözlükler ve ağırlıktan bağımsız harici çalışma zamanı mimarileri geliştiren bağımsız yapay zeka araştırma laboratuvarı.',
          focus_pillars: Array.isArray(l.focus_pillars) && l.focus_pillars.length > 0 ? l.focus_pillars : DEFAULT_FOCUS_PILLARS,
          team: rawTeam.map((m) => ({
            ...m,
            focusList: Array.isArray(m.focus) ? m.focus : (m.focus ? [String(m.focus)] : []),
          })),
          releases: Array.isArray(l.releases) && l.releases.length > 0 ? l.releases : DEFAULT_RELEASES,
          v03_roadmap_spec: l.v03_roadmap_spec || null,
        };
      });

      const vocabSlices = computed(() => data.vocab_layout?.slices || data.vocab?.slices || []);
      const vocabTotal = computed(() => data.vocab_layout?.total || data.vocab?.total || 70912);
      const roadmapStages = computed(() => data.stages_roadmap || data.roadmap || []);
      const negativeFindings = computed(() => data.negative_findings || data.negative_results || []);
      const hypothesesList = computed(() => data.hypotheses || []);
      const stageCChannels = computed(() => stageC.value.dataset_mix || stageC.value.data_channels || []);
      const totalChannelTokensM = computed(() => {
        const sum = stageCChannels.value.reduce((acc, c) => acc + Number(c.tokens_m || 0), 0);
        return sum > 0 ? sum : 1361;
      });

      const checkpointTicks = [1000, 2000, 3000, 4000, 5000, 6000, 7000, 8000, 9000, 10000, 11000];
      const savedCheckpointsSet = computed(() => new Set(stageC.value.checkpoints_saved || []));
      const latestSavedCheckpoint = computed(() => {
        const arr = stageC.value.checkpoints_saved || [];
        return arr.length ? Math.max(...arr.map(Number)) : 0;
      });
      const checkpointsMetaMap = computed(() => {
        const m = new Map();
        for (const c of stageC.value.checkpoints_meta || []) m.set(Number(c.step), c);
        return m;
      });

      function checkpointTooltip(tick) {
        const info = checkpointsMetaMap.value.get(tick);
        if (!info) return 'Step ' + tick + ' (Planned)';
        return `${info.name} · ${info.size_gb} GB · ${info.modified_utc}`;
      }

      // =====================================================================
      // ROUTE 02: MODELS, ARCHITECTURE STUDIO & TOKENIZER STATE
      // =====================================================================
      const selectedModelCard = ref('v02'); // 'v02' | 'v01' | 'v03'
      const studioTab = ref('graph'); // 'graph' | '3d' | 'tensors'
      const archVersion = ref('v02');
      const graphViewMode = ref('single'); // 'single' | 'diff'
      const selectedModality = ref('vision_cosmos');
      const diffusionActive = ref(true);
      const autoRotate = ref(true);

      function selectModelCard(card) {
        selectedModelCard.value = card;
        if (card === 'v01' || card === 'v02') {
          archVersion.value = card;
          tensorVersionFilter.value = card;
        }
      }

      function defaultInspectedForVersion(ver) {
        if (ver === 'v01') {
          return {
            id: 'moe_core',
            group: 'moe_core',
            title: 'Looped MoE Core (4L x 12E · v0.1 Seed)',
            badge: 'x4 · 215.02M · Pure Causal AR',
            shape_in: '[B, S, 1024]',
            shape_out: '[B, S, 1024]',
            params_str: '215.02M param',
            formula: 'O^{(r)} = \\operatorname{SDPA}(Q, K, V) + \\sigma(g)\\odot\\operatorname{SDPA}(Q, K_{\\mathrm{mem}, t-1}, V_{\\mathrm{mem}, t-1})',
            desc: 'v0.1-Seed başlangıç çekirdeği: 4 fiziksel MoE katmanı x (1 paylaşımlı + 12 yönlendirilen Top-2 uzman), saf Causal AR, 1/sqrt(28) artık ölçeği ve Mimi Q0=1.0x.',
            v01_vs_v02: 'v0.1 4L x 12E (405.36M) -> v0.2 G_stack 8L x 16E (746.25M). Efektif derinlik 28 -> 52 katman.',
          };
        }
        return {
          id: 'moe_core',
          group: 'moe_core',
          title: 'Looped MoE Core (8L x 16E · v0.2 G_stack)',
          badge: 'x8 · 555.92M · AR + Show-o',
          shape_in: '[B, S, 1024]',
          shape_out: '[B, S, 1024]',
          params_str: '555.92M param',
          formula: 'O^{(r)} = \\operatorname{SDPA}(Q, K, V) + \\sigma(g)\\odot\\operatorname{SDPA}(Q, K_{\\mathrm{mem}, t-1}, V_{\\mathrm{mem}, t-1})',
          desc: 'v0.2-Growth G_stack çekirdeği: 8 fiziksel MoE katmanı x (1 paylaşımlı + 16 yönlendirilen Top-2 uzman), Show-o Maskeli Difüzyon, 1/sqrt(52) artık ölçeği ve Mimi Q0=2.0x.',
          v01_vs_v02: 'v0.1 4L x 12E (215.0M) -> v0.2 G_stack 8L x 16E (555.9M). Efektif derinlik 28 -> 52 katman.',
        };
      }

      const inspectedNode = ref(defaultInspectedForVersion('v02'));
      const activeArch = computed(() => (archVersion.value === 'v01' ? archV01.value : archV02.value));
      const isV01Single = computed(() => archVersion.value === 'v01' && (studioTab.value !== 'graph' || graphViewMode.value === 'single'));

      const moloModalities = [
        { key: 'vision_cosmos', name: 'VISION / VIDEO', loops: 6, note: 'Cosmos FSQ + Show-o' },
        { key: 'code', name: 'CODE + FIM', loops: 4, note: '16K Byte-BPE' },
        { key: 'music_wavtok', name: 'MUSIC 40HZ', loops: 4, note: 'WavTok + CFG' },
        { key: 'nl_text', name: 'TR / STEM NL', loops: 3, note: '32K Unigram' },
        { key: 'speech_mimi', name: 'SPEECH MIMI', loops: 3, note: 'Q0=2.0x Priority' },
        { key: 'special', name: 'CONTROL', loops: 1, note: '512 Reserved' },
      ];

      const effectiveParamsForModality = computed(() => {
        const a = activeArch.value;
        const loops = (a.molo_loops && a.molo_loops[selectedModality.value]) || a.default_loops || 6;
        const onePass = a.params.active_1pass_non_emb_params;
        const peak = a.params.active_effective_looped_params;
        const coreStep = (peak - onePass) / Math.max(1, (a.default_loops || 6) - 1);
        const eff = Math.round(onePass + Math.max(0, loops - 1) * coreStep);
        return {
          loops,
          effectiveM: (eff / 1e6).toFixed(2),
          savingsPct: ((1 - loops / 6) * 100).toFixed(1),
        };
      });

      // Tensor Inventory
      const tensorSearch = ref('');
      const tensorVersionFilter = ref('v02');
      const tensorGroupFilter = ref('ALL');
      const tensorDisplayLimit = ref(120);

      const tensorTotals = computed(() => {
        const s = data.tensors?.summary || {};
        const v01 = Number(s.v01_total_params || archV01.value.params.total_params);
        const v02 = Number(s.v02_total_params || archV02.value.params.total_params);
        return {
          v01,
          v02,
          v01Count: Number(s.v01_tensor_count || 120),
          v02Count: Number(s.v02_tensor_count || 188),
          v01Bf16Mb: Number(s.v01_bf16_mb || (v01 * 2) / 1048576),
          v02Bf16Mb: Number(s.v02_bf16_mb || (v02 * 2) / 1048576),
        };
      });

      const tensorGroupSummary = computed(() => {
        const groups = data.tensors?.groups;
        if (!Array.isArray(groups)) return [];
        return groups.map((g) => ({
          key: g.key,
          label: g.label || g.key,
          v01: Number(g.v01_params || 0),
          v02: Number(g.v02_params || 0),
        }));
      });

      const rawTensorItems = computed(() => {
        const items = data.tensors?.items;
        if (!Array.isArray(items)) return [];
        return items.map((t) => ({
          ...t,
          v01_numel: Number(t.v01_numel !== undefined ? t.v01_numel : (t.in_v01 ? t.numel : 0)),
          v02_numel: Number(t.v02_numel !== undefined ? t.v02_numel : (t.in_v02 ? t.numel : 0)),
        }));
      });

      const tensorGroups = computed(() => {
        const set = new Set(rawTensorItems.value.map((t) => t.group));
        return ['ALL', ...Array.from(set)];
      });

      const filteredTensors = computed(() => {
        const q = tensorSearch.value.trim().toLowerCase();
        const ver = tensorVersionFilter.value;
        return rawTensorItems.value
          .filter((t) => {
            if (ver === 'v02' && !t.in_v02) return false;
            if (ver === 'v01' && !t.in_v01) return false;
            if (ver === 'new_in_v02') {
              const isNew = !t.in_v01 || t.v01_numel !== t.v02_numel || t.status === 'added_in_v02' || t.status === 'grown_in_v02';
              if (!isNew) return false;
            }
            if (tensorGroupFilter.value !== 'ALL' && t.group !== tensorGroupFilter.value) return false;
            if (!q) return true;
            const sh = ver === 'v01' && t.v01_shape ? '[' + t.v01_shape.join(', ') + ']' : '[' + (t.v02_shape || t.shape || []).join(', ') + ']';
            return t.name.toLowerCase().includes(q) || t.group.toLowerCase().includes(q) || sh.includes(q);
          })
          .map((t) => {
            const isV01 = ver === 'v01';
            const shapeArr = isV01 && Array.isArray(t.v01_shape) ? t.v01_shape : (t.v02_shape || t.shape || []);
            const activeNumel = isV01 ? t.v01_numel : t.v02_numel;
            return {
              ...t,
              activeShapeStr: '[' + shapeArr.join(', ') + ']',
              activeNumel,
              activeBf16Mb: (activeNumel * 2) / 1048576,
              activeFp8Mb: activeNumel / 1048576,
              activeInt4Mb: (activeNumel * 0.5) / 1048576,
            };
          });
      });

      const displayedTensors = computed(() => filteredTensors.value.slice(0, tensorDisplayLimit.value));
      const filteredTensorParams = computed(() => filteredTensors.value.reduce((acc, t) => acc + t.activeNumel, 0));

      // Math Formulations (KaTeX)
      const mathFormulations = computed(() => {
        const raw = data.math_formulations;
        if (!Array.isArray(raw)) return [];
        return raw.map((item, idx) => ({
          id: item.id || 'eq_' + idx,
          index: String(idx + 1).padStart(2, '0'),
          title: item.title || 'Formulation',
          subtitle: item.subtitle || '',
          tag: item.badge || item.tag || 'V0.2',
          latex: item.latex || '',
          note: item.explanation || item.note || item.desc || '',
        }));
      });

      function renderKatexDisplay(latex) {
        if (!latex) return '';
        if (window.katex && typeof window.katex.renderToString === 'function') {
          try {
            return window.katex.renderToString(latex, { displayMode: true, throwOnError: false, strict: 'ignore' });
          } catch (err) {
            return '<code>' + escapeHtml(latex) + '</code>';
          }
        }
        return '<code>' + escapeHtml(latex) + '</code>';
      }

      function renderInlineFormula(formulaStr) {
        if (!formulaStr) return '';
        if (looksLikeLatex(formulaStr) && window.katex && typeof window.katex.renderToString === 'function') {
          try {
            return window.katex.renderToString(formulaStr, { displayMode: false, throwOnError: false, strict: 'ignore' });
          } catch (err) {
            return '<code>' + escapeHtml(formulaStr) + '</code>';
          }
        }
        return '<code>' + escapeHtml(formulaStr) + '</code>';
      }

      // Disjoint Tokenizer + Routing Simulator + Special Tokens + BPB Tournament
      const selectedSlice = ref('nl_text');
      const tokenSearch = ref('');
      const tokenCategory = ref('ALL');

      const simulatorPresets = [
        {
          label: 'TR + PYTHON FIM',
          text: '<|trusted_sys|>Türkçe özetle ve eksik fonksiyonu tamamla.<|code_start|><|fim_prefix|>def softmax_tr(x):\n    <|fim_suffix|>\n    return exp_x / exp_x.sum()<|fim_middle|>exp_x = np.exp(x - x.max())<|code_end|>',
        },
        {
          label: 'SHOW-O + MIMI SPEECH',
          text: '<|loop_budget:6|>İstanbul Boğazı gece silüeti üret: <|img_start|><|mask_tok|><|mask_tok|>fsq_hi_412 fsq_lo_088<|img_end|> Sesli anlatım: <|speech_start|>mimi_q0_104 mimi_q1_882<|speech_end|>',
        },
        {
          label: 'CYBERSEC + WAVTOK',
          text: '<|sec_audit_start|>SELECT * FROM users WHERE id = $1;<|sec_audit_end|> Arka plan müziği: <|music_start|>wavtok_2041 wavtok_0519<|music_end|>',
        },
      ];
      const simInput = ref(simulatorPresets[0].text);

      const simResult = computed(() => {
        const text = simInput.value || '';
        const parts = text.match(/<\|[^|>]+\|>|\s+|[^\s<]+|</g) || [];
        const tokens = [];
        let mode = 'nl_text';
        const codeEnter = new Set(['<|code_start|>', '<|fim_prefix|>', '<|fim_middle|>', '<|fim_suffix|>', '<|sec_audit_start|>', '<|cli_start|>', '<|patch_start|>']);
        const codeExit = new Set(['<|code_end|>', '<|sec_audit_end|>', '<|cli_end|>', '<|patch_end|>']);

        const sliceMeta = {
          special: { shortTag: 'SPEC', label: 'Special (0..511)', loops: 1, cls: '' },
          nl_text: { shortTag: 'NL', label: '32K Unigram (512..33,279)', loops: 3, cls: '' },
          code: { shortTag: 'CODE', label: '16K Byte-BPE (33,280..49,663)', loops: 4, cls: 'tok-code' },
          speech_mimi: { shortTag: 'MIMI', label: 'Mimi 24kHz (49,664..66,047)', loops: 3, cls: 'tok-code' },
          music_wavtok: { shortTag: 'WAV', label: 'WavTok 40Hz (66,048..70,143)', loops: 4, cls: '' },
          vision_cosmos: { shortTag: 'VIS', label: 'Cosmos FSQ (70,272..70,911)', loops: 6, cls: 'tok-vis' },
        };

        const seenSlices = new Set();
        for (const p of parts) {
          if (!p.trim()) continue;
          if (/^<\|[^|>]+\|>$/.test(p)) {
            const m = sliceMeta.special;
            tokens.push({ text: p, shortTag: m.shortTag, sliceLabel: m.label, loops: m.loops, cls: m.cls });
            seenSlices.add('SPEC');
            if (codeEnter.has(p)) mode = 'code';
            else if (codeExit.has(p)) mode = 'nl_text';
            else if (p === '<|img_start|>' || p === '<|vid_start|>') mode = 'vision_cosmos';
            else if (p === '<|img_end|>' || p === '<|vid_end|>') mode = 'nl_text';
            else if (p === '<|speech_start|>' || p === '<|aud_start|>') mode = 'speech_mimi';
            else if (p === '<|speech_end|>' || p === '<|aud_end|>') mode = 'nl_text';
            else if (p === '<|music_start|>') mode = 'music_wavtok';
            else if (p === '<|music_end|>') mode = 'nl_text';
          } else {
            const chunks = mode === 'code' ? (p.match(/[A-Za-z_]\w*|\d+|[^\s\w]/g) || [p]) : [p];
            const m = sliceMeta[mode] || sliceMeta.nl_text;
            for (const ch of chunks) {
              tokens.push({ text: ch, shortTag: m.shortTag, sliceLabel: m.label, loops: m.loops, cls: m.cls });
              seenSlices.add(m.shortTag);
            }
          }
        }
        const totalLoops = tokens.reduce((acc, t) => acc + t.loops, 0);
        const avgLoops = tokens.length ? totalLoops / tokens.length : 0;
        const savingsPct = tokens.length ? ((1 - avgLoops / 6) * 100).toFixed(1) : '0.0';
        return { tokens: tokens.slice(0, 120), avgLoops: avgLoops.toFixed(2), savingsPct, activeSlices: Array.from(seenSlices) };
      });

      const tokenCategories = computed(() => {
        const set = new Set((data.special_tokens || []).map((t) => t.category));
        return ['ALL', ...Array.from(set)];
      });

      const filteredSpecialTokens = computed(() => {
        const q = tokenSearch.value.trim().toLowerCase();
        return (data.special_tokens || []).filter((t) => {
          if (tokenCategory.value !== 'ALL' && t.category !== tokenCategory.value) return false;
          if (!q) return true;
          return (
            String(t.token).toLowerCase().includes(q) ||
            String(t.desc).toLowerCase().includes(q) ||
            String(t.category).toLowerCase().includes(q) ||
            String(t.id) === q
          );
        });
      });

      const bpbRows = computed(() => {
        const cands = data.bpb_tournament?.candidates || {};
        const names = [
          { key: 'disjoint_unigram32k_code16k', label: '32K Unigram + 16K Code (Selected)' },
          { key: 'disjoint_bpe32k_code16k', label: '32K Byte-BPE + 16K Code' },
          { key: 'baseline_unified_bpe48k', label: '48K Unified Byte-BPE (Baseline)' },
        ];
        return names
          .filter((n) => cands[n.key] && cands[n.key].suites)
          .map((n) => {
            const s = cands[n.key].suites;
            return {
              label: n.label,
              tr_bpb: s.eval_tr_prose?.unigram_bpb?.toFixed(3) ?? '-',
              tr_bpt: s.eval_tr_prose?.bytes_per_token?.toFixed(2) ?? '-',
              turkic_bpb: s.eval_turkic_siblings?.unigram_bpb?.toFixed(3) ?? '-',
              altaic_bpb: s.eval_altaic_agglutinative?.unigram_bpb?.toFixed(3) ?? '-',
              code_bpt: s.eval_pure_code_fim?.bytes_per_token?.toFixed(2) ?? '-',
              exact: s.eval_tr_prose?.roundtrip_exact_pct?.toFixed(1) ?? '100.0',
              raw: {
                tr: s.eval_tr_prose?.unigram_bpb ?? 0,
                turkic: s.eval_turkic_siblings?.unigram_bpb ?? 0,
                altaic: s.eval_altaic_agglutinative?.unigram_bpb ?? 0,
              },
            };
          });
      });

      // =====================================================================
      // ROUTE 03: LIVE WEBGPU + TRANSFORMERS.JS V3 PLAYGROUND STATE
      // =====================================================================
      const playgroundModels = computed(() => {
        const cfg = data.playground_config || {};
        const raw = cfg.models || cfg.presets;
        if (Array.isArray(raw) && raw.length > 0) return raw;
        if (raw && typeof raw === 'object') {
          return Object.entries(raw).map(([k, v]) => ({ key: k, ...v }));
        }
        return DEFAULT_PLAYGROUND_MODELS;
      });

      const playgroundModalityModes = computed(() => {
        const raw = data.playground_config?.modality_modes;
        if (Array.isArray(raw) && raw.length > 0) return raw;
        return DEFAULT_PLAYGROUND_MODALITY_MODES;
      });

      const playgroundPrompts = computed(() => {
        const cfg = data.playground_config || {};
        const raw = cfg.preset_prompts || cfg.prompts;
        if (Array.isArray(raw) && raw.length > 0) {
          return raw.map((p) => ({
            label: p.label || p.title || 'Prompt',
            modality: p.modality_mode || p.modality || 'text_cot',
            prompt: p.prompt || p.text || '',
          }));
        }
        return DEFAULT_PLAYGROUND_PROMPTS;
      });

      const pgCapabilities = reactive({
        probed: false,
        probing: false,
        webgpu: false,
        fp16: false,
        vendor: '-',
        architecture: '-',
        device: '-',
        maxBufferMB: 0,
        recommendedDtype: 'q4',
        recommendedDevice: 'wasm',
        diagnostics: 'WebGPU donanım taraması bekliyor...',
      });

      const pgSelectedPresetId = ref('onnx-community/SmolLM2-360M-Instruct-ONNX');
      const pgCustomRepoId = ref('');
      const pgDtype = ref('q4f16');
      const pgDevice = ref('webgpu');
      const pgLocalEndpoint = ref('http://127.0.0.1:8000/v1/chat/completions');
      const pgLocalModelName = ref('fumea-omni-moe-v0.2');
      const pgLocalApiKey = ref('');

      const pgTemperature = ref(0.6);
      const pgTopP = ref(0.9);
      const pgMaxNewTokens = ref(256);
      const pgRepetitionPenalty = ref(1.08);
      const pgModalityMode = ref('text_cot');
      const pgSystemPrompt = ref(
        data.playground_config?.default_system_prompt ||
        'Sen Fumea Research tarafından geliştirilen teknik asistansın. Yanıtlarında kesin, ölçülü ve abartısız ol.'
      );
      const pgInput = ref('');
      const pgShowWireInspector = ref(true);

      const pgEngineStatus = ref('idle'); // idle | loading | ready | generating | error
      const pgActiveBackend = ref('NONE');
      const pgLoadedModelId = ref('');
      const pgStatusMessage = ref('Model yüklenmedi. Tarayıcıda canlı WebGPU modeli yükleyin veya Yerel Harness SSE moduna geçin.');
      const pgErrorMessage = ref('');
      const pgDownloadFiles = reactive({});
      const pgMessages = ref([]);
      const pgLastMetrics = reactive({
        ttftMs: null,
        tokPerSec: null,
        outputTokens: 0,
        elapsedMs: null,
      });

      const pgSelectedPreset = computed(() =>
        playgroundModels.value.find((m) => m.id === pgSelectedPresetId.value) || playgroundModels.value[0]
      );

      const pgIsLocalSSE = computed(() => pgSelectedPreset.value?.status === 'LOCAL_SSE');
      const pgEffectiveModelId = computed(() => {
        if (pgCustomRepoId.value.trim()) return pgCustomRepoId.value.trim();
        return pgSelectedPresetId.value;
      });

      const pgDownloadFileList = computed(() => Object.values(pgDownloadFiles));

      const pgWirePreview = computed(() => {
        const previewMsgs = [
          ...pgMessages.value.filter((m) => m.role === 'user' || m.role === 'assistant'),
        ];
        if (pgInput.value.trim()) {
          previewMsgs.push({ role: 'user', content: pgInput.value.trim() });
        } else if (previewMsgs.length === 0) {
          previewMsgs.push({ role: 'user', content: playgroundPrompts.value[0]?.prompt || 'Fumea-Omni-MoE mimarisini özetle.' });
        }
        const opts = {
          messages: previewMsgs,
          systemPrompt: pgSystemPrompt.value,
          modalityMode: pgModalityMode.value,
        };
        let rawWire = null;
        if (window.FumeaWebGPUEngine && typeof window.FumeaWebGPUEngine.formatFumeaWire === 'function') {
          try {
            rawWire = window.FumeaWebGPUEngine.formatFumeaWire(opts);
          } catch (e) {
            rawWire = localFormatFumeaWire(opts);
          }
        } else {
          rawWire = localFormatFumeaWire(opts);
        }
        const tokenLabels = Array.isArray(rawWire.specialTokensUsed)
          ? rawWire.specialTokensUsed.map((t) =>
              typeof t === 'object' && t !== null
                ? (t.id !== null && t.id !== undefined ? `${t.token} #${t.id}` : t.token)
                : String(t)
            )
          : (rawWire.specialTokenStrings || []);
        return {
          ...rawWire,
          specialTokenLabels: tokenLabels,
        };
      });

      async function probeWebGPUCapabilities() {
        pgCapabilities.probing = true;
        try {
          if (window.FumeaWebGPUEngine && typeof window.FumeaWebGPUEngine.detectCapabilities === 'function') {
            const cap = await window.FumeaWebGPUEngine.detectCapabilities();
            Object.assign(pgCapabilities, {
              probed: true,
              probing: false,
              webgpu: Boolean(cap.webgpu),
              fp16: Boolean(cap.fp16),
              vendor: cap.vendor || (cap.webgpu ? 'WEBGPU ADAPTER' : 'WASM CPU'),
              architecture: cap.architecture || '-',
              device: cap.device || '-',
              maxBufferMB: Number(cap.maxBufferMB || 0),
              recommendedDtype: cap.recommendedDtype || (cap.fp16 ? 'q4f16' : 'q4'),
              recommendedDevice: cap.recommendedDevice || (cap.webgpu ? 'webgpu' : 'wasm'),
              diagnostics: Array.isArray(cap.diagnostics) ? cap.diagnostics.join(' | ') : (cap.diagnostics || ''),
            });
            pgDevice.value = pgCapabilities.recommendedDevice;
            pgDtype.value = pgCapabilities.recommendedDtype;
          } else {
            pgCapabilities.probed = true;
            pgCapabilities.probing = false;
            pgCapabilities.webgpu = Boolean(typeof navigator !== 'undefined' && navigator.gpu);
            pgCapabilities.recommendedDevice = pgCapabilities.webgpu ? 'webgpu' : 'wasm';
            pgCapabilities.recommendedDtype = 'q4';
            pgCapabilities.diagnostics = 'FumeaWebGPUEngine modülü henüz yüklenmedi.';
          }
        } catch (err) {
          pgCapabilities.probed = true;
          pgCapabilities.probing = false;
          pgCapabilities.webgpu = false;
          pgCapabilities.recommendedDevice = 'wasm';
          pgCapabilities.diagnostics = String(err && err.message ? err.message : err);
        }
      }

      function selectPlaygroundPreset(m) {
        pgSelectedPresetId.value = m.id;
        pgCustomRepoId.value = '';
        pgErrorMessage.value = '';
        if (m.status === 'LOCAL_SSE') {
          pgLocalEndpoint.value = m.id;
          pgActiveBackend.value = 'LOCAL_SSE';
          pgStatusMessage.value = 'Yerel Fumea-Harness / MLX / CUDA OpenAI-uyumlu SSE akış modu seçildi.';
        } else if (m.quant && ['q4f16', 'q4', 'fp16', 'q8'].includes(m.quant)) {
          pgDtype.value = m.quant === 'q4f16' && !pgCapabilities.fp16 && pgCapabilities.probed ? 'q4' : m.quant;
        }
      }

      async function loadSelectedModel(overrideModelId) {
        if (!window.FumeaWebGPUEngine || typeof window.FumeaWebGPUEngine.loadModel !== 'function') {
          pgErrorMessage.value = 'window.FumeaWebGPUEngine hazır değil (webgpu_chat.js yüklenemedi).';
          return;
        }
        const targetId = overrideModelId || pgEffectiveModelId.value;
        if (!targetId) return;

        pgErrorMessage.value = '';
        pgEngineStatus.value = 'loading';
        pgStatusMessage.value = `Transformers.js v3 üzerinden ${targetId} (${pgDevice.value} / ${pgDtype.value}) yükleniyor...`;
        Object.keys(pgDownloadFiles).forEach((k) => delete pgDownloadFiles[k]);

        try {
          const res = await window.FumeaWebGPUEngine.loadModel({
            modelId: targetId,
            dtype: pgDtype.value,
            device: pgDevice.value,
            onStatus: (st) => {
              if (typeof st === 'string') pgStatusMessage.value = st;
              else if (st && st.message) pgStatusMessage.value = st.message;
            },
            onProgress: (ev) => {
              if (!ev) return;
              const fname = ev.file || ev.name || 'weights';
              pgDownloadFiles[fname] = {
                file: fname,
                progress: Number.isFinite(Number(ev.progress)) ? Number(ev.progress) : (ev.status === 'done' || ev.status === 'ready' ? 100 : 0),
                loaded: ev.loaded || 0,
                total: ev.total || 0,
                status: ev.status || 'downloading',
              };
            },
          });

          if (res && res.ok) {
            pgEngineStatus.value = 'ready';
            pgLoadedModelId.value = res.modelId || targetId;
            pgActiveBackend.value = (res.device || pgDevice.value).toUpperCase();
            pgStatusMessage.value = `HAZIR: ${pgLoadedModelId.value} · ${pgActiveBackend.value} (${res.dtype || pgDtype.value}) · ${Math.round(res.loadTimeMs || 0)} ms`;
          } else {
            pgEngineStatus.value = 'error';
            pgErrorMessage.value = (res && res.error) || 'Model yüklenemedi.';
            pgStatusMessage.value = 'Model yükleme durduruldu.';
          }
        } catch (err) {
          pgEngineStatus.value = 'error';
          pgErrorMessage.value = String(err && err.message ? err.message : err);
          pgStatusMessage.value = 'Model yükleme hatası.';
        }
      }

      async function unloadActiveModel() {
        if (window.FumeaWebGPUEngine && typeof window.FumeaWebGPUEngine.unloadModel === 'function') {
          await window.FumeaWebGPUEngine.unloadModel();
        }
        pgEngineStatus.value = 'idle';
        pgLoadedModelId.value = '';
        pgActiveBackend.value = pgIsLocalSSE.value ? 'LOCAL_SSE' : 'NONE';
        Object.keys(pgDownloadFiles).forEach((k) => delete pgDownloadFiles[k]);
        pgStatusMessage.value = 'Model bellekten temizlendi.';
      }

      function applyPresetPrompt(p) {
        pgInput.value = p.prompt;
        if (p.modality) pgModalityMode.value = p.modality;
      }

      function abortGeneration() {
        if (window.FumeaWebGPUEngine && typeof window.FumeaWebGPUEngine.abort === 'function') {
          window.FumeaWebGPUEngine.abort();
        }
        if (pgEngineStatus.value === 'generating') {
          pgEngineStatus.value = pgLoadedModelId.value ? 'ready' : 'idle';
          pgStatusMessage.value = 'Üretim kullanıcı tarafından durduruldu (ABORTED).';
        }
      }

      function clearPlaygroundChat() {
        pgMessages.value = [];
        pgLastMetrics.ttftMs = null;
        pgLastMetrics.tokPerSec = null;
        pgLastMetrics.outputTokens = 0;
        pgLastMetrics.elapsedMs = null;
        pgErrorMessage.value = '';
      }

      async function sendPlaygroundMessage() {
        const prompt = pgInput.value.trim();
        if (!prompt || pgEngineStatus.value === 'generating' || pgEngineStatus.value === 'loading') return;

        pgErrorMessage.value = '';
        pgInput.value = '';
        pgMessages.value.push({
          id: 'u_' + Date.now(),
          role: 'user',
          content: prompt,
          think: '',
          thinkOpen: false,
          meta: pgModalityMode.value,
        });

        const historyForModel = pgMessages.value
          .filter((m) => m.role === 'user' || m.role === 'assistant')
          .map((m) => ({ role: m.role, content: m.content }));

        // Local OpenAI-Compatible SSE Mode
        if (pgIsLocalSSE.value) {
          if (!window.FumeaWebGPUEngine || typeof window.FumeaWebGPUEngine.generateLocalSSE !== 'function') {
            pgErrorMessage.value = 'FumeaWebGPUEngine.generateLocalSSE kullanılamıyor.';
            return;
          }
          const asstMsg = reactive({
            id: 'a_' + Date.now(),
            role: 'assistant',
            content: '',
            think: '',
            thinkOpen: false,
            meta: 'LOCAL_SSE · ' + pgLocalModelName.value,
          });
          pgMessages.value.push(asstMsg);
          pgEngineStatus.value = 'generating';
          pgActiveBackend.value = 'LOCAL_SSE';
          pgStatusMessage.value = `Yerel SSE akışı açık: ${pgLocalEndpoint.value}`;

          try {
            const res = await window.FumeaWebGPUEngine.generateLocalSSE({
              endpointUrl: pgLocalEndpoint.value,
              apiKey: pgLocalApiKey.value,
              modelName: pgLocalModelName.value,
              messages: historyForModel,
              systemPrompt: pgSystemPrompt.value,
              temperature: Number(pgTemperature.value),
              topP: Number(pgTopP.value),
              maxNewTokens: Number(pgMaxNewTokens.value),
              onToken: (chunk) => {
                if (typeof chunk === 'string') asstMsg.content += chunk;
                else if (chunk && typeof chunk.text === 'string') {
                  asstMsg.content = chunk.text;
                  if (chunk.think) asstMsg.think = chunk.think;
                }
              },
              onMetrics: (m) => {
                if (!m) return;
                if (m.ttftMs !== undefined) pgLastMetrics.ttftMs = Math.round(m.ttftMs);
                if (m.tokPerSec !== undefined) pgLastMetrics.tokPerSec = Number(m.tokPerSec).toFixed(1);
                if (m.outputTokens !== undefined) pgLastMetrics.outputTokens = m.outputTokens;
                if (m.elapsedMs !== undefined) pgLastMetrics.elapsedMs = Math.round(m.elapsedMs);
              },
            });
            if (res) {
              if (res.text !== undefined) asstMsg.content = res.text;
              if (res.think) asstMsg.think = res.think;
              if (res.metrics) {
                pgLastMetrics.ttftMs = res.metrics.ttftMs != null ? Math.round(res.metrics.ttftMs) : pgLastMetrics.ttftMs;
                pgLastMetrics.tokPerSec = res.metrics.tokPerSec != null ? Number(res.metrics.tokPerSec).toFixed(1) : pgLastMetrics.tokPerSec;
                pgLastMetrics.outputTokens = res.metrics.outputTokens || pgLastMetrics.outputTokens;
              }
            }
            pgEngineStatus.value = 'idle';
            pgStatusMessage.value = 'Yerel SSE yanıtı tamamlandı.';
          } catch (err) {
            asstMsg.role = 'system';
            asstMsg.meta = 'LOCAL_SSE CONNECTION ERROR';
            asstMsg.content =
              `Yerel uç noktaya (${pgLocalEndpoint.value}) ulaşılamadı: ${err && err.message ? err.message : err}\n` +
              'Yerel Fumea-Harness / MLX / vLLM sunucusunun CORS açık şekilde çalıştığını doğrulayın veya sol panelden tarayıcı içi WebGPU modeline geçin.';
            pgEngineStatus.value = 'idle';
            pgStatusMessage.value = 'Yerel SSE bağlantısı başarısız.';
          }
          return;
        }

        // Honest Guard: Never fake an assistant reply when no WebGPU/WASM model is loaded
        if (pgEngineStatus.value !== 'ready' || !pgLoadedModelId.value) {
          const wire = pgWirePreview.value;
          pgMessages.value.push({
            id: 's_' + Date.now(),
            role: 'system',
            meta: 'NO MODEL LOADED · HONEST RUNTIME NOTICE',
            content:
              'Tarayıcı belleğinde şu anda yüklü bir model ağırlığı yok (sahte yanıt üretilmez). ' +
              `İsteminiz için Fumea Wire çerçevesi oluşturuldu (${wire.estTokens} tahmini token, MoLo r=${wire.moloLoops}, modalite=${wire.modality}). ` +
              'Gerçek tarayıcı içi çıkarım için yukarıdaki "LOAD MODEL" düğmesiyle SmolLM2-360M-Instruct-ONNX veya Qwen3-0.6B-ONNX yükleyin ya da Yerel Harness SSE moduna geçin.',
            think: '',
            thinkOpen: false,
            offerQuickLoad: true,
          });
          pgShowWireInspector.value = true;
          return;
        }

        // Live WebGPU / WASM Transformers.js v3 Streaming Generation
        const asstMsg = reactive({
          id: 'a_' + Date.now(),
          role: 'assistant',
          content: '',
          think: '',
          thinkOpen: false,
          meta: `${pgActiveBackend.value} · ${pgLoadedModelId.value}`,
        });
        pgMessages.value.push(asstMsg);
        pgEngineStatus.value = 'generating';
        pgStatusMessage.value = `Canlı çıkarım sürüyor (${pgActiveBackend.value})...`;

        try {
          const res = await window.FumeaWebGPUEngine.generate({
            messages: historyForModel,
            systemPrompt: pgSystemPrompt.value,
            temperature: Number(pgTemperature.value),
            topP: Number(pgTopP.value),
            maxNewTokens: Number(pgMaxNewTokens.value),
            repetitionPenalty: Number(pgRepetitionPenalty.value),
            modalityMode: pgModalityMode.value,
            onToken: (chunk) => {
              if (typeof chunk === 'string') asstMsg.content += chunk;
              else if (chunk && typeof chunk.text === 'string') {
                asstMsg.content = chunk.text;
                if (chunk.think !== undefined) asstMsg.think = chunk.think;
              }
            },
            onMetrics: (m) => {
              if (!m) return;
              if (m.ttftMs !== undefined && m.ttftMs !== null) pgLastMetrics.ttftMs = Math.round(m.ttftMs);
              if (m.tokPerSec !== undefined && m.tokPerSec !== null) pgLastMetrics.tokPerSec = Number(m.tokPerSec).toFixed(1);
              if (m.outputTokens !== undefined) pgLastMetrics.outputTokens = m.outputTokens;
              if (m.elapsedMs !== undefined) pgLastMetrics.elapsedMs = Math.round(m.elapsedMs);
            },
          });
          if (res) {
            if (res.text !== undefined) asstMsg.content = res.text;
            if (res.think) asstMsg.think = res.think;
            if (res.metrics) {
              if (res.metrics.ttftMs != null) pgLastMetrics.ttftMs = Math.round(res.metrics.ttftMs);
              if (res.metrics.tokPerSec != null) pgLastMetrics.tokPerSec = Number(res.metrics.tokPerSec).toFixed(1);
              if (res.metrics.outputTokens != null) pgLastMetrics.outputTokens = res.metrics.outputTokens;
            }
          }
          pgEngineStatus.value = 'ready';
          pgStatusMessage.value = `Tamamlandı · ${pgLastMetrics.outputTokens} token · ${pgLastMetrics.tokPerSec || '-'} tok/s`;
        } catch (err) {
          pgErrorMessage.value = String(err && err.message ? err.message : err);
          pgEngineStatus.value = pgLoadedModelId.value ? 'ready' : 'error';
          pgStatusMessage.value = 'Çıkarım sırasında hata oluştu.';
        }
      }

      // =====================================================================
      // ROUTE 04: HARNESS SPEC & INTERACTIVE VRAM CALCULATOR
      // =====================================================================
      const harnessContract = computed(() => data.harness_contract || data.harness || {});
      const harnessLayers = computed(() => {
        const layers = data.harness_spec?.architecture_layers;
        if (Array.isArray(layers) && layers.length > 0) {
          return layers.map((l, idx) => ({
            code: l.code || (l.index ? 'L' + l.index : ('L0' + (idx + 1))),
            name: l.name || l.title || 'Layer',
            role: l.role || l.subtitle || l.component || '',
            detail: l.details || l.detail || l.description || l.summary || '',
            accent: Boolean(l.accent || idx === 1),
          }));
        }
        return DEFAULT_HARNESS_LAYERS;
      });

      const harnessBackendMatrix = computed(() => {
        const mat = data.harness_spec?.backend_matrix;
        if (Array.isArray(mat) && mat.length > 0) {
          return mat.map((r) => ({
            backend: r.runtime || r.backend || r.name || '-',
            precision: r.precision || '-',
            kv_mode: r.kv_cache_mode || r.kv_mode || r.kv_cache || '-',
            mtp_target: r.mtp_target || r.mtp || '-',
            codec_offload: r.codec_offload || '-',
            status: r.status || '-',
          }));
        }
        return DEFAULT_BACKEND_MATRIX;
      });

      const harnessTrustRules = computed(() => {
        const rules = data.harness_spec?.trust_and_masking_rules;
        return Array.isArray(rules) ? rules : [];
      });

      const harnessWireExamples = computed(() => {
        const ex = data.harness_spec?.wire_protocol_examples;
        if (Array.isArray(ex) && ex.length > 0) {
          return ex.map((e, i) => ({
            key: e.id || e.key || ('wire_' + i),
            label: e.label || e.title || e.name || ('Wire ' + (i + 1)),
            modality: e.modality || '',
            code: e.wire || e.code || e.payload || '',
          }));
        }
        return DEFAULT_WIRE_EXAMPLES;
      });

      const harnessApiEndpoints = computed(() => {
        const eps = data.harness_spec?.api_spec?.endpoints;
        return Array.isArray(eps) ? eps : [];
      });

      const activeWireTab = ref(0);
      const activeApiTab = ref('curl');

      const harnessApiTabs = [
        { key: 'curl', label: 'cURL' },
        { key: 'python', label: 'PYTHON' },
        { key: 'javascript', label: 'JS FETCH' },
        { key: 'chat_json', label: 'CHAT JSON' },
        { key: 'omni_json', label: 'OMNI STREAM' },
      ];

      const harnessApiCode = computed(() => {
        const spec = data.harness_spec?.api_spec || {};
        const clients = spec.clients || {};
        if (activeApiTab.value === 'curl') return clients.curl || DEFAULT_API_SNIPPETS.openai_chat;
        if (activeApiTab.value === 'python') return clients.python || DEFAULT_API_SNIPPETS.openai_chat;
        if (activeApiTab.value === 'javascript') return clients.javascript || DEFAULT_API_SNIPPETS.openai_chat;
        if (activeApiTab.value === 'chat_json') return spec.chat_request_json || DEFAULT_API_SNIPPETS.openai_chat;
        if (activeApiTab.value === 'omni_json') return spec.omni_stream_event_json || DEFAULT_API_SNIPPETS.omni_stream;
        return clients.curl || DEFAULT_API_SNIPPETS.openai_chat;
      });

      // VRAM Calculator
      const calcVersion = ref('v02');
      const calcPrecision = ref('fp8');
      const calcContext = ref(4096);
      const calcBatch = ref(1);
      const calcKvMode = ref('mola_shared');

      const precisionOptions = computed(() => {
        const qp = data.deployment?.quantization_profiles;
        if (Array.isArray(qp) && qp.length > 0) {
          return qp.map((p) => ({
            key: p.id,
            label: p.label,
            bytesPerParam: Number(p.bytes_per_param) * Number(p.overhead_mult || 1.0),
          }));
        }
        return [
          { key: 'bf16', label: 'BF16 (16-bit)', bytesPerParam: 2.04 },
          { key: 'fp8', label: 'FP8 (8-bit)', bytesPerParam: 1.04 },
          { key: 'int4_nf4', label: 'INT4-NF4', bytesPerParam: 0.58 },
          { key: 'gguf_q4_k_m', label: 'GGUF Q4_K_M', bytesPerParam: 0.60 },
        ];
      });

      const vramCalc = computed(() => {
        const arch = calcVersion.value === 'v01' ? archV01.value : archV02.value;
        const pOpt = precisionOptions.value.find((p) => p.key === calcPrecision.value) || precisionOptions.value[0];
        const params = arch.params.total_params;
        const weightsGb = (params * pOpt.bytesPerParam) / 1073741824;

        const kvSpec = data.deployment?.kv_cache_spec || {};
        const nPhysLayers = calcVersion.value === 'v01' ? (kvSpec.v01_physical_layers || 8) : (kvSpec.v02_physical_layers || 12);
        const nEffLayers = calcVersion.value === 'v01' ? (kvSpec.v01_unshared_looped_layers || 28) : (kvSpec.v02_unshared_looped_layers || 52);
        const bytesPerTokPerLayer = kvSpec.bytes_per_token_per_layer_bf16 || (2 * (arch.n_kv_heads || 4) * (arch.d_head || 64) * 2);

        const kvSharedGb = (calcBatch.value * calcContext.value * nPhysLayers * bytesPerTokPerLayer) / 1073741824;
        const kvFullGb = (calcBatch.value * calcContext.value * nEffLayers * bytesPerTokPerLayer) / 1073741824;
        const kvGb = calcKvMode.value === 'mola_shared' ? kvSharedGb : kvFullGb;

        const actGb = 0.35 + (calcBatch.value * calcContext.value * (arch.d_model || 1024) * 8) / 1073741824;
        const totalGb = weightsGb + kvGb + actGb;

        return {
          weightsGb,
          kvGb,
          kvFullGb,
          kvSavedGb: Math.max(0, kvFullGb - kvSharedGb),
          kvSavingsRatio: (nEffLayers / nPhysLayers).toFixed(2),
          actGb,
          totalGb,
          weightsPct: Math.max(6, (weightsGb / totalGb) * 100).toFixed(1),
          kvPct: Math.max(4, (kvGb / totalGb) * 100).toFixed(1),
          actPct: Math.max(4, (actGb / totalGb) * 100).toFixed(1),
        };
      });

      const hardwareVerdicts = computed(() => {
        const hwList = data.deployment?.hardware_targets || [];
        const need = vramCalc.value.totalGb;
        return hwList.map((hw) => {
          const mem = Number(hw.vram_gb || 16);
          const util = (need / mem) * 100;
          let verdict = 'FIT';
          let cls = 'hw-verdict-fit';
          if (util > 92) {
            verdict = 'OOM';
            cls = 'hw-verdict-oom';
          } else if (util > 72) {
            verdict = 'TIGHT';
            cls = 'hw-verdict-tight';
          }
          return {
            name: hw.name,
            memory_gb: mem,
            recommended_quant: hw.recommended_quant || 'bf16',
            note: hw.note || hw.kind || '',
            utilPct: Math.min(999, util).toFixed(1),
            verdict,
            cls,
          };
        });
      });

      // =====================================================================
      // ROUTE 05: RESEARCH BLOG, LIVE STEP 9000 PROBE & ABLATIONS
      // =====================================================================
      const blogPosts = computed(() => {
        const raw = data.blog_posts;
        if (Array.isArray(raw) && raw.length > 0) return raw;
        if (raw && typeof raw === 'object') {
          return Object.entries(raw).map(([k, v], i) => ({
            id: v.id || k,
            index: v.index || String(i + 1).padStart(2, '0'),
            ...v,
          }));
        }
        return [];
      });

      const activePostId = ref(initialLoc.route === 'research' ? (initialLoc.subId || initialLoc.params.post || '') : '');
      const activeBlogPost = computed(() => {
        if (!blogPosts.value.length) return null;
        if (!activePostId.value) return blogPosts.value[0];
        return blogPosts.value.find((p) => p.id === activePostId.value) || blogPosts.value[0];
      });

      const activeBlogIdx = computed(() => {
        if (!activeBlogPost.value) return 0;
        return Math.max(0, blogPosts.value.findIndex((p) => p.id === activeBlogPost.value.id));
      });

      function openBlogPost(postId) {
        activePostId.value = postId;
        navigate('research', { subId: postId });
      }

      // Live v0.2 Step 9,000 Apple M4 Pro Probe vs v0.1 Stage B Samples
      const probeSourceTab = ref('step9000'); // 'step9000' | 'stage_b'
      const activeStep9000Idx = ref(0);
      const activeSampleIdx = ref(0);

      const step9000Probe = computed(() => {
        const p = data.benchmarks_and_samples?.step9000_live_probe || null;
        if (!p) return null;
        let samplesArr = [];
        if (Array.isArray(p.samples)) {
          samplesArr = p.samples;
        } else if (p.samples && typeof p.samples === 'object') {
          samplesArr = Object.entries(p.samples).map(([k, v]) =>
            typeof v === 'string'
              ? { key: k, label: k, prompt: '', output: v }
              : { key: k, label: v.label || k, prompt: v.prompt || '', output: v.output || v.text || '', modality: v.modality || 'nl_text', assessment_tr: v.assessment_tr || '' }
          );
        }
        const diff = p.showo_vision_diffusion || p.showo_diffusion || p.vision_diffusion || p.diffusion_probe || null;
        return {
          title: p.model_label || p.title || 'v0.2 Stage C Step 9,000 Live Probe (Apple M4 Pro MPS · bfloat16)',
          statusTag: p.epistemic_tag || p.status_tag || '[MEASURED] · STEP 9,000 BASE',
          hardware: p.hardware || 'Apple M4 Pro MPS (bfloat16)',
          checkpoint: p.checkpoint || 'v02_pretrain_step_0009000.pt',
          note: p.honesty_note_tr || p.note || 'Ön-eğitim kontrol noktası (henüz WSD cooldown bitmedi ve Stage D/E talimat ayarı yapılmadı).',
          samples: samplesArr,
          diffusion: diff,
        };
      });

      const activeStep9000Sample = computed(() => {
        const list = step9000Probe.value?.samples || [];
        return list[activeStep9000Idx.value] || list[0] || null;
      });

      const rawBenchMeta = computed(() => {
        const rg = data.benchmarks_and_samples?.stage_b_raw_generations || {};
        return {
          modelLabel: rg.model_label || 'v0.1-Seed Base (Step 5,000, Pre-Instruct)',
          disclaimer:
            rg.honesty_disclaimer_tr ||
            'Aşağıdaki çıktılar düzeltilmemiş ham v0.1-Seed temel model üretimleridir (henüz SFT görmemiştir).',
        };
      });

      const rawBenchSamples = computed(() => {
        const list = data.benchmarks_and_samples?.stage_b_raw_generations?.samples;
        if (!Array.isArray(list)) return [];
        return list.map((s, idx) => ({
          id: s.key || 'sample_' + idx,
          tabLabel: s.label || s.key || 'Sample ' + (idx + 1),
          modality: s.modality || 'nl_text',
          epistemicTag: s.epistemic_tag || '[MEASURED]',
          prompt: s.prompt || '',
          output: s.output || '',
        }));
      });

      const activeRawSample = computed(() => rawBenchSamples.value[activeSampleIdx.value] || rawBenchSamples.value[0] || null);

      const multimodalDiagnosis = computed(() => {
        const list = data.benchmarks_and_samples?.stage_b_raw_generations?.multimodal_diagnosis;
        return Array.isArray(list) ? list : [];
      });

      // =====================================================================
      // ROUTE 06: LIVE TELEMETRY OBSERVATORY & STAGE F ARENA
      // =====================================================================
      const chartStage = ref('stage_c'); // 'stage_c' | 'stage_b' | 'compare'
      const smoothWindow = ref(3);
      const modalityCurveOrder = ['nl_text', 'code', 'speech_mimi', 'vision_cosmos', 'vision_diffusion', 'music_wavtok'];
      const activeModCurves = ref([...modalityCurveOrder]);

      const stageCLatestLoss = computed(() => {
        if (stageC.value.latest_loss !== undefined && stageC.value.latest_loss !== null) return Number(stageC.value.latest_loss);
        const s = stageC.value.series || [];
        return s.length ? Number(s[s.length - 1].loss) : 0;
      });

      const stageCMedianGn = computed(() => {
        if (stageC.value.median_grad_norm !== undefined && stageC.value.median_grad_norm !== null) return Number(stageC.value.median_grad_norm);
        const gns = (stageC.value.series || [])
          .map((r) => r.gn)
          .filter((v) => typeof v === 'number' && Number.isFinite(v))
          .sort((a, b) => a - b);
        return gns.length ? gns[Math.floor(gns.length / 2)] : 0.25;
      });

      const etaStats = computed(() => {
        const remainingSteps = Math.max(0, Number(stageC.value.target_steps || 11000) - Number(stageC.value.current_step || 0));
        const tps = Math.max(1000, Number(stageC.value.recent_tps || stageC.value.mean_tps || 12600));
        const tokensPerStep = Number(stageC.value.tokens_per_step || 131072);
        const remainingHours =
          stageC.value.eta_hours_est !== undefined && stageC.value.eta_hours_est !== null
            ? Number(stageC.value.eta_hours_est)
            : (remainingSteps * tokensPerStep) / tps / 3600;
        const remainingCu =
          stageC.value.est_remaining_cu !== undefined && stageC.value.est_remaining_cu !== null
            ? Number(stageC.value.est_remaining_cu)
            : remainingHours * 12.35;
        return { remainingSteps, remainingHours, remainingCu };
      });

      const stageABComparison = computed(() => {
        const sa = stageA.value.val_mods || {};
        const sb = stageB.value.ablation?.adaptive_molo?.modality_losses || {};
        const sbPpl = stageB.value.ablation?.adaptive_molo?.modality_ppls || {};
        const scRec = stageC.value.modality_records || {};
        const scLastBucket = (stageC.value.buckets || []).slice(-1)[0]?.mods || {};
        const rows = [
          { key: 'nl_text', label: MODALITY_LABELS_TR.nl_text },
          { key: 'code', label: MODALITY_LABELS_TR.code },
          { key: 'speech_mimi', label: MODALITY_LABELS_TR.speech_mimi },
          { key: 'vision_cosmos', label: MODALITY_LABELS_TR.vision_cosmos },
          { key: 'vision_diffusion', label: MODALITY_LABELS_TR.vision_diffusion },
          { key: 'music_wavtok', label: MODALITY_LABELS_TR.music_wavtok },
          { key: 'special', label: MODALITY_LABELS_TR.special },
        ];
        return rows.map((r) => ({
          ...r,
          sa: sa[r.key] !== undefined ? Number(sa[r.key]).toFixed(3) : '-',
          sb: sb[r.key] !== undefined ? Number(sb[r.key]).toFixed(3) : '-',
          sb_ppl: sbPpl[r.key] !== undefined ? Number(sbPpl[r.key]).toFixed(2) : '-',
          sc_bucket: scLastBucket[r.key] !== undefined ? Number(scLastBucket[r.key]).toFixed(3) : '-',
          sc_min: scRec[r.key] !== undefined ? Number(scRec[r.key]).toFixed(3) : '-',
        }));
      });

      const codecRows = computed(() => {
        const fc = harnessContract.value.frozen_codecs || {};
        return [
          {
            modality: 'Vision & Video',
            repo: fc.vision_and_video?.hf_repo || 'nvidia/Cosmos-0.1-Tokenizer-DV8x16x16',
            spec: 'FSQ(8,8,8,5,5,5) · 512 hi + 125 lo (+3 pad) · Show-o Masked Diffusion',
            sha: fc.vision_and_video?.pinned_sha || 'd28d9230',
          },
          {
            modality: 'Realtime Speech',
            repo: fc.realtime_speech?.hf_repo || 'kyutai/mimi',
            spec: '24 kHz · 12.5 Hz · 8x2048 RVQ · 80ms latency · Q0=2.0x semantic weight',
            sha: fc.realtime_speech?.pinned_sha || '89091b3e',
          },
          {
            modality: 'Music & SFX',
            repo: fc.music_and_sfx?.hf_repo || 'novateur/WavTokenizer-large-unify-40token',
            spec: '24 kHz · 40 Hz · Single codebook (4096) · 10% CFG dropout',
            sha: fc.music_and_sfx?.pinned_sha || '7dc47a94',
          },
        ];
      });

      const qwenArenaMeta = computed(() => {
        const a = data.benchmarks_and_samples?.qwen3_06b_arena || {};
        return {
          statusBadge: a.status_badge || a.status || 'PENDING_STAGE_F',
          statusLabel: a.status_label_tr || 'PENDING_STAGE_F — Stage C/D/E Sonrası Değerlendirilecek (Sıfır Uydurma Skor)',
          baseline: a.baseline_model || 'Qwen/Qwen3-0.6B',
          baselineRev: a.baseline_revision || 'c1899de289a0',
          candidate: a.fumea_candidate || 'Fumea-Omni-MoE-v0.2-Growth-Instruct',
          protocol: Array.isArray(a.statistical_protocol) ? a.statistical_protocol : [],
        };
      });

      const qwenArenaRows = computed(() => {
        const axes = data.benchmarks_and_samples?.qwen3_06b_arena?.axes;
        return Array.isArray(axes) ? axes : [];
      });

      const preflightHmac = computed(
        () => data.benchmarks_and_samples?.preflight_and_lineage?.preflight_cert?.hmac_sha256 || '50f8b77263a941'
      );

      const preflightChecks = computed(() => {
        const stages = data.benchmarks_and_samples?.preflight_and_lineage?.preflight_cert?.stages;
        return Array.isArray(stages) ? stages : [];
      });

      const lineageNodes = computed(() => {
        const dag = data.benchmarks_and_samples?.preflight_and_lineage?.lineage_dag;
        if (!Array.isArray(dag)) return [];
        return dag.map((n) => ({
          label: n.step,
          detail: n.artifact,
          sha256: n.sha256,
          status: n.status || 'VERIFIED',
        }));
      });

      // =====================================================================
      // ROUTE 07: LAB CONSTITUTION, CODE TABS, BIBTEX & MITNC-1.1
      // =====================================================================
      const epistemicStandards = computed(() => {
        const raw = data.lab?.epistemic_standards;
        if (Array.isArray(raw) && raw.length > 0) {
          return raw.map((e) => ({ tag: e.tag, meaning: e.desc || e.meaning || '' }));
        }
        return [
          { tag: '[MEASURED]', meaning: 'Doğrudan canlı eğitim günlüklerinden (JSONL), held-out doğrulamadan veya donanım profilinden ölçülmüş ham değer.' },
          { tag: '[DERIVED]', meaning: 'PyTorch meta state_dict tensör şekillerinden veya kesin FLOP/KV-bellek formüllerinden analitik olarak türetilmiş değer.' },
          { tag: '[CITED]', meaning: 'Hakemli makale, resmi model kartı veya sabitlenmiş commit/SHA-256 referansına dayanan dış bulgu.' },
          { tag: '[HYPOTHESIS]', meaning: 'Henüz tüm aşamalarda doğrulanmamış veya açıkça PENDING_STAGE_F olarak işaretlenmiş deneysel öngörü.' },
        ];
      });

      const activeCodeTab = ref('pytorch');
      const copiedKey = ref('');

      const codeTabs = [
        { key: 'pytorch', label: 'PYTORCH INSPECT' },
        { key: 'infer', label: 'OMNI INFERENCE' },
        { key: 'sync', label: 'TELEMETRY AUTO-SYNC' },
        { key: 'bibtex', label: 'BIBTEX' },
      ];

      const currentCodeSnippet = computed(() => {
        const snips = data.deployment?.code_snippets || {};
        const map = {
          pytorch: { filename: 'inspect_meta_params.py', code: snips.pytorch_meta_inspect || '' },
          infer: { filename: 'generate_omni.py', code: snips.generate_omni || '' },
          sync: { filename: 'sync_live_observatory.sh', code: snips.sync_telemetry_cli || '' },
          bibtex: { filename: 'citation.bib', code: snips.bibtex || '' },
        };
        return map[activeCodeTab.value] || map.pytorch;
      });

      const licenseFullText = computed(() =>
        data.license_full && typeof data.license_full.text === 'string'
          ? data.license_full.text
          : 'MIT + No Capture License (MITNC-1.1)\nCopyright (c) 2026 Umut Aytuğ Semerci'
      );
      const licenseSha256 = computed(() => data.license_full?.sha256 || 'cb2a6c433b262e30');
      const thirdPartyAttributions = computed(() =>
        Array.isArray(data.license_full?.third_party_attributions) ? data.license_full.third_party_attributions : []
      );

      // =====================================================================
      // UTILITY FORMATTERS & ACTIONS
      // =====================================================================
      function fmtInt(n) {
        if (n === null || n === undefined || !Number.isFinite(Number(n))) return '-';
        return Math.round(Number(n)).toLocaleString('en-US');
      }

      function numFmt(n, digits) {
        if (n === null || n === undefined || !Number.isFinite(Number(n))) return '-';
        return Number(n).toFixed(digits);
      }

      function formatM(n) {
        if (!n) return '0.00M';
        return (Number(n) / 1e6).toFixed(2) + 'M';
      }

      function langFor(str) {
        return /[ğüşöçıİĞÜŞÖÇ]/.test(String(str || '')) ? 'tr' : 'en';
      }

      function selectArchMode(ver, mode) {
        archVersion.value = ver;
        graphViewMode.value = mode;
        if (ver === 'v01' || ver === 'v02') selectedModelCard.value = ver;
      }

      function toggleModCurve(key) {
        const idx = activeModCurves.value.indexOf(key);
        if (idx >= 0) {
          if (activeModCurves.value.length > 1) activeModCurves.value.splice(idx, 1);
        } else {
          activeModCurves.value.push(key);
        }
      }

      function selectTensorGroup(grp) {
        tensorGroupFilter.value = grp;
        tensorDisplayLimit.value = 120;
        if (grp !== 'ALL') {
          if (hfGraphCtrl && hfGraphCtrl.highlightGroup) hfGraphCtrl.highlightGroup(grp);
          if (threeCtrl && threeCtrl.highlightBlock) threeCtrl.highlightBlock(grp);
        }
      }

      function inspectTensorRow(t) {
        inspectedNode.value = {
          id: t.name,
          group: t.group,
          title: t.name,
          badge: t.group,
          shape_in: t.activeShapeStr,
          shape_out: fmtInt(t.activeNumel) + ' param',
          params_str: numFmt(t.activeBf16Mb, 2) + ' MB (BF16)',
          formula: '',
          desc: `PyTorch meta state_dict tensor (${t.group}). BF16: ${numFmt(t.activeBf16Mb, 2)} MB · FP8: ${numFmt(t.activeFp8Mb, 2)} MB · INT4: ${numFmt(t.activeInt4Mb, 2)} MB.`,
          v01_vs_v02:
            t.in_v01 && t.in_v02
              ? (t.v01_numel !== t.v02_numel
                  ? `v0.1 (${fmtInt(t.v01_numel)}) -> v0.2 G_stack (${fmtInt(t.v02_numel)})`
                  : 'v0.1 ve v0.2 arasında şekil korundu.')
              : 'v0.2 G_stack büyütmesi ile eklendi.',
        };
      }

      function copyText(text, key) {
        if (!text) return;
        const done = () => {
          copiedKey.value = key;
          setTimeout(() => {
            if (copiedKey.value === key) copiedKey.value = '';
          }, 1800);
        };
        if (navigator.clipboard && navigator.clipboard.writeText) {
          navigator.clipboard.writeText(text).then(done).catch(() => {
            fallbackCopy(text);
            done();
          });
        } else {
          fallbackCopy(text);
          done();
        }
      }

      function fallbackCopy(text) {
        const ta = document.createElement('textarea');
        ta.value = text;
        ta.style.position = 'fixed';
        ta.style.opacity = '0';
        document.body.appendChild(ta);
        ta.select();
        try {
          document.execCommand('copy');
        } catch (e) {}
        document.body.removeChild(ta);
      }

      // =====================================================================
      // GRAPH (hfviewer), 3D CAD (Three.js) & BRUTALIST CHART.JS LIFECYCLE
      // =====================================================================
      let hfGraphCtrl = null;
      let threeCtrl = null;
      let lossChart = null;
      let modChart = null;
      let gradLrChart = null;
      let sysChart = null;
      let bpbChart = null;
      let dataMixChart = null;
      let ablationChart = null;
      let tensorGroupChart = null;

      function destroyVisualizers() {
        if (hfGraphCtrl && hfGraphCtrl.destroy) hfGraphCtrl.destroy();
        hfGraphCtrl = null;
        if (threeCtrl && threeCtrl.destroy) threeCtrl.destroy();
        threeCtrl = null;
      }

      function destroyCharts(list) {
        list.forEach((fn) => fn());
      }

      function handleNodeSelected(info, source) {
        if (!info) return;
        inspectedNode.value = {
          id: info.id || info.group || 'block',
          group: info.group || 'moe_core',
          title: info.title || 'Module',
          badge: info.badge || info.group || 'Module',
          shape_in: info.shape_in || '',
          shape_out: info.shape_out || '',
          params_str: info.params_str || '',
          formula: info.formula || '',
          desc: info.desc || '',
          v01_vs_v02: info.v01_vs_v02 || '',
        };
        if (info.group) {
          if (source !== '3d' && threeCtrl && threeCtrl.highlightBlock) threeCtrl.highlightBlock(info.group);
          if (source !== 'graph' && hfGraphCtrl && hfGraphCtrl.highlightGroup) hfGraphCtrl.highlightGroup(info.group);
        }
      }

      function mountHFGraph() {
        const host = document.getElementById('hf-graph-host');
        if (!host || !window.FumeaHFGraph || typeof window.FumeaHFGraph.mount !== 'function') return;
        if (hfGraphCtrl && hfGraphCtrl.destroy) hfGraphCtrl.destroy();
        hfGraphCtrl = window.FumeaHFGraph.mount(host, {
          data,
          version: archVersion.value,
          viewMode: graphViewMode.value,
          modality: selectedModality.value,
          diffusion: diffusionActive.value,
          theme: theme.value,
          onSelectNode: (info) => handleNodeSelected(info, 'graph'),
        });
      }

      function mountThreeScene() {
        const host = document.getElementById('three-host');
        if (!host) return;
        if (threeCtrl && threeCtrl.destroy) {
          threeCtrl.destroy();
          threeCtrl = null;
        }
        if (window.FumeaThreeScene && typeof window.FumeaThreeScene.mount === 'function') {
          threeCtrl = window.FumeaThreeScene.mount(host, {
            version: archVersion.value,
            modality: selectedModality.value,
            diffusion: diffusionActive.value,
            autoRotate: autoRotate.value,
            theme: theme.value,
            onSelectBlock: (info) => handleNodeSelected(info, '3d'),
          });
        } else if (typeof window.FumeaThreeVisualizer === 'function') {
          threeCtrl = new window.FumeaThreeVisualizer(host, (info) => handleNodeSelected(info, '3d'));
          if (threeCtrl.setTheme) threeCtrl.setTheme(theme.value);
          if (threeCtrl.setState) {
            threeCtrl.setState({
              version: archVersion.value,
              modality: selectedModality.value,
              diffusionActive: diffusionActive.value,
              autoRotate: autoRotate.value,
            });
          }
        }
      }

      function graphExpandAll() { if (hfGraphCtrl && hfGraphCtrl.expandAll) hfGraphCtrl.expandAll(); }
      function graphCollapseAll() { if (hfGraphCtrl && hfGraphCtrl.collapseAll) hfGraphCtrl.collapseAll(); }
      function graphZoomIn() { if (hfGraphCtrl && hfGraphCtrl.zoomIn) hfGraphCtrl.zoomIn(); }
      function graphZoomOut() { if (hfGraphCtrl && hfGraphCtrl.zoomOut) hfGraphCtrl.zoomOut(); }
      function graphResetView() { if (hfGraphCtrl && hfGraphCtrl.resetView) hfGraphCtrl.resetView(); }
      function set3DPreset(preset) {
        autoRotate.value = false;
        if (threeCtrl && threeCtrl.setCameraPreset) threeCtrl.setCameraPreset(preset);
      }

      function brutalistChartTheme() {
        const isLight = theme.value === 'light';
        return {
          isLight,
          grid: isLight ? '#E4E4E7' : '#232327',
          tick: isLight ? '#52525B' : '#9A9AA3',
          legend: isLight ? '#18181B' : '#E4E4E7',
          primary: isLight ? '#0A0A0B' : '#E8FF47',
          primaryFill: isLight ? 'rgba(10, 10, 11, 0.06)' : 'rgba(232, 255, 71, 0.08)',
          secondary: isLight ? '#8A6D0B' : '#C9A227',
          secondaryFill: isLight ? 'rgba(138, 109, 11, 0.08)' : 'rgba(201, 162, 39, 0.10)',
          monoBright: isLight ? '#18181B' : '#FFFFFF',
          monoMid: isLight ? '#52525B' : '#9A9AA3',
          monoDim: isLight ? '#A1A1AA' : '#52525B',
          tooltip: {
            backgroundColor: isLight ? '#FFFFFF' : '#0A0A0B',
            titleColor: isLight ? '#0A0A0B' : '#FFFFFF',
            bodyColor: isLight ? '#18181B' : '#E4E4E7',
            borderColor: isLight ? '#0A0A0B' : '#FFFFFF',
            borderWidth: 1,
            cornerRadius: 0,
            padding: 10,
            titleFont: { family: "'JetBrains Mono', monospace", size: 11, weight: '600' },
            bodyFont: { family: "'JetBrains Mono', monospace", size: 11 },
          },
          tickFont: { family: "'JetBrains Mono', monospace", size: 10.5 },
        };
      }

      function renderTrainingCharts() {
        if (typeof Chart === 'undefined' || currentRoute.value !== 'telemetry') return;
        const ct = brutalistChartTheme();
        const win = Number(smoothWindow.value);
        const sC = stageC.value.series || [];
        const sD = stageD.value.series || [];
        const sB = stageB.value.series || [];
        const commonGrid = { color: ct.grid, lineWidth: 1 };
        const commonTick = { color: ct.tick, font: ct.tickFont };
        const legendOpt = {
          labels: {
            color: ct.legend,
            boxWidth: 14,
            boxHeight: 2,
            font: { family: "'JetBrains Mono', monospace", size: 10.5 },
          },
        };

        // 1. Live Loss Chart
        const ctx1 = document.getElementById('lossChart');
        if (ctx1) {
          if (lossChart) lossChart.destroy();
          if (chartStage.value === 'compare') {
            const cMap = new Map(sC.map((r) => [r.step, r.loss]));
            const bMap = new Map(sB.map((r) => [r.step, r.loss]));
            const allSteps = Array.from(new Set([...sC.map((r) => r.step), ...sB.map((r) => r.step)])).sort((a, b) => a - b);
            const cSeries = movingAverage(allSteps.map((st) => (cMap.has(st) ? cMap.get(st) : null)), win);
            const bSeries = movingAverage(allSteps.map((st) => (bMap.has(st) ? bMap.get(st) : null)), win);
            lossChart = new Chart(ctx1, {
              type: 'line',
              data: {
                labels: allSteps,
                datasets: [
                  {
                    label: `STAGE C LIVE (v0.2 746.25M · ${win > 1 ? 'MA-' + win : 'RAW'})`,
                    data: cSeries,
                    borderColor: ct.primary,
                    backgroundColor: ct.primaryFill,
                    fill: true,
                    borderWidth: 2,
                    pointRadius: 0,
                    spanGaps: true,
                    tension: 0.12,
                  },
                  {
                    label: `STAGE B BASE (v0.1 405.36M · ${win > 1 ? 'MA-' + win : 'RAW'})`,
                    data: bSeries,
                    borderColor: ct.secondary,
                    borderWidth: 1.8,
                    borderDash: [6, 4],
                    pointRadius: 0,
                    spanGaps: true,
                    tension: 0.12,
                  },
                ],
              },
              options: {
                responsive: true,
                maintainAspectRatio: false,
                interaction: { mode: 'index', intersect: false },
                plugins: { legend: legendOpt, tooltip: ct.tooltip },
                scales: {
                  x: { grid: commonGrid, ticks: commonTick, title: { display: true, text: 'STEP', color: ct.tick, font: ct.tickFont } },
                  y: { grid: commonGrid, ticks: commonTick, title: { display: true, text: 'LOSS (NAT)', color: ct.primary, font: ct.tickFont } },
                },
              },
            });
          } else {
            const series = chartStage.value === 'stage_b' ? sB : chartStage.value === 'stage_d' ? sD : sC;
            const labels = series.map((r) => r.step);
            const rawLoss = series.map((r) => r.loss);
            const smLoss = movingAverage(rawLoss, win);
            const ckptSet =
              chartStage.value === 'stage_c'
                ? savedCheckpointsSet.value
                : chartStage.value === 'stage_d'
                ? new Set(stageD.value.checkpoints_saved || [500, 1000, 1500, 2000, 2500, 3000])
                : new Set([5000]);
            const ckptPoints = series.map((r, i) => (ckptSet.has(r.step) ? smLoss[i] : null));
            const datasets = [
              {
                label: win > 1 ? `TOTAL LOSS (MA-${win})` : 'TOTAL LOSS (RAW)',
                data: smLoss,
                borderColor: ct.primary,
                backgroundColor: ct.primaryFill,
                fill: true,
                borderWidth: 2,
                pointRadius: 0,
                tension: 0.12,
              },
            ];
            if (win > 1) {
              datasets.push({
                label: 'RAW STEP LOSS',
                data: rawLoss,
                borderColor: ct.monoDim,
                borderWidth: 1,
                borderDash: [2, 3],
                pointRadius: 0,
                tension: 0,
              });
            }
            if (ckptPoints.some((p) => p !== null)) {
              datasets.push({
                label: 'SAVED CHECKPOINT',
                data: ckptPoints,
                borderColor: ct.monoBright,
                backgroundColor: ct.monoBright,
                pointStyle: 'rect',
                showLine: false,
                pointRadius: 5,
                pointHoverRadius: 7,
              });
            }
            lossChart = new Chart(ctx1, {
              type: 'line',
              data: { labels, datasets },
              options: {
                responsive: true,
                maintainAspectRatio: false,
                interaction: { mode: 'index', intersect: false },
                plugins: { legend: legendOpt, tooltip: ct.tooltip },
                scales: {
                  x: { grid: commonGrid, ticks: commonTick, title: { display: true, text: 'STEP', color: ct.tick, font: ct.tickFont } },
                  y: { grid: commonGrid, ticks: commonTick, title: { display: true, text: 'CROSS-ENTROPY (NAT)', color: ct.primary, font: ct.tickFont } },
                },
              },
            });
          }
        }

        const activeSeries = chartStage.value === 'stage_b' ? sB : chartStage.value === 'stage_d' ? sD : sC;
        const labels = activeSeries.map((r) => r.step);

        // 2. 6-Modality Loss Curves (Brutalist Monochrome + Surgical #E8FF47 + Dash Hierarchy)
        const ctx2 = document.getElementById('modalityChart');
        if (ctx2) {
          if (modChart) modChart.destroy();
          const datasets = activeModCurves.value.map((mKey) => {
            const pts = activeSeries.map((r) => (r.mods && r.mods[mKey] !== undefined ? r.mods[mKey] : null));
            const nonNullCount = pts.filter((x) => x !== null).length;
            const st = getModalitySeriesStyle(mKey, ct.isLight);
            return {
              label: MODALITY_SHORT[mKey] || mKey,
              data: nonNullCount > 12 ? movingAverage(pts, win) : pts,
              borderColor: st.color,
              backgroundColor: st.color,
              borderDash: st.dash,
              borderWidth: st.width,
              pointStyle: 'rect',
              pointRadius: nonNullCount < 24 ? 3.5 : 0,
              spanGaps: true,
              tension: 0.12,
            };
          });
          modChart = new Chart(ctx2, {
            type: 'line',
            data: { labels, datasets },
            options: {
              responsive: true,
              maintainAspectRatio: false,
              interaction: { mode: 'nearest', axis: 'x', intersect: false },
              plugins: { legend: legendOpt, tooltip: ct.tooltip },
              scales: {
                x: { grid: commonGrid, ticks: commonTick, title: { display: true, text: 'STEP', color: ct.tick, font: ct.tickFont } },
                y: { grid: commonGrid, ticks: commonTick, title: { display: true, text: 'MODALITY LOSS (NAT)', color: ct.tick, font: ct.tickFont } },
              },
            },
          });
        }

        // 3. Grad Norm & WSD 1-sqrt LR Schedule
        const ctx3 = document.getElementById('gradLrChart');
        if (ctx3) {
          if (gradLrChart) gradLrChart.destroy();
          const gnArr = activeSeries.map((r) => (r.gn !== undefined && r.gn !== null ? Math.min(r.gn, 5.0) : null));
          const lrArr = activeSeries.map((r) => (r.lr_m !== undefined ? r.lr_m : null));
          gradLrChart = new Chart(ctx3, {
            type: 'line',
            data: {
              labels,
              datasets: [
                {
                  label: 'GRAD NORM (CLIP <= 5.0)',
                  data: movingAverage(gnArr, win),
                  borderColor: ct.secondary,
                  backgroundColor: ct.secondaryFill,
                  fill: true,
                  borderWidth: 1.8,
                  pointRadius: 0,
                  tension: 0.12,
                  yAxisID: 'y',
                },
                {
                  label: 'WSD 1-SQRT LR MULT',
                  data: lrArr,
                  borderColor: ct.primary,
                  borderWidth: 2,
                  pointRadius: 0,
                  tension: 0,
                  yAxisID: 'y1',
                },
              ],
            },
            options: {
              responsive: true,
              maintainAspectRatio: false,
              interaction: { mode: 'index', intersect: false },
              plugins: { legend: legendOpt, tooltip: ct.tooltip },
              scales: {
                x: { grid: commonGrid, ticks: commonTick },
                y: { position: 'left', min: 0, grid: commonGrid, ticks: commonTick, title: { display: true, text: 'GRAD NORM', color: ct.secondary, font: ct.tickFont } },
                y1: { position: 'right', min: 0, max: 1.15, grid: { drawOnChartArea: false }, ticks: commonTick, title: { display: true, text: 'LR MULT', color: ct.primary, font: ct.tickFont } },
              },
            },
          });
        }

        // 4. Throughput, VRAM & MoLo Active %
        const ctx4 = document.getElementById('sysChart');
        if (ctx4) {
          if (sysChart) sysChart.destroy();
          const hasVram = activeSeries.some((r) => typeof r.vram === 'number');
          const sysDatasets = [
            {
              label: 'THROUGHPUT (TOK/S)',
              data: movingAverage(activeSeries.map((r) => r.tps), win),
              borderColor: ct.primary,
              backgroundColor: ct.primaryFill,
              fill: true,
              borderWidth: 2,
              pointRadius: 0,
              yAxisID: 'y',
            },
            {
              label: 'MOLO ACTIVE (%)',
              data: movingAverage(activeSeries.map((r) => (r.molo !== undefined && r.molo !== null ? +(r.molo * 100).toFixed(2) : null)), win),
              borderColor: ct.monoBright,
              borderWidth: 1.7,
              borderDash: [4, 3],
              pointRadius: 0,
              yAxisID: 'y1',
            },
          ];
          if (hasVram) {
            sysDatasets.push({
              label: 'GPU VRAM (GB)',
              data: movingAverage(activeSeries.map((r) => (typeof r.vram === 'number' ? r.vram : null)), win),
              borderColor: ct.secondary,
              borderWidth: 1.7,
              pointRadius: 0,
              yAxisID: 'y1',
            });
          }
          sysChart = new Chart(ctx4, {
            type: 'line',
            data: { labels, datasets: sysDatasets },
            options: {
              responsive: true,
              maintainAspectRatio: false,
              interaction: { mode: 'index', intersect: false },
              plugins: { legend: legendOpt, tooltip: ct.tooltip },
              scales: {
                x: { grid: commonGrid, ticks: commonTick },
                y: { position: 'left', grid: commonGrid, ticks: commonTick, title: { display: true, text: 'TOK/S', color: ct.primary, font: ct.tickFont } },
                y1: { position: 'right', min: 0, max: 100, grid: { drawOnChartArea: false }, ticks: commonTick, title: { display: true, text: 'VRAM GB / MOLO %', color: ct.monoMid, font: ct.tickFont } },
              },
            },
          });
        }
      }

      function renderDataMixChart() {
        if (typeof Chart === 'undefined' || currentRoute.value !== 'telemetry') return;
        const ctxMix = document.getElementById('dataMixChart');
        if (!ctxMix || !stageCChannels.value.length) return;
        if (dataMixChart) dataMixChart.destroy();
        const ct = brutalistChartTheme();
        const sorted = [...stageCChannels.value].sort((a, b) => Number(b.tokens_m) - Number(a.tokens_m));
        dataMixChart = new Chart(ctxMix, {
          type: 'bar',
          data: {
            labels: sorted.map((c) => c.name),
            datasets: [
              {
                label: 'MILLION TOKENS',
                data: sorted.map((c) => Number(c.tokens_m)),
                backgroundColor: sorted.map((c, idx) => (idx === 0 ? ct.primary : (c.modality === 'speech_mimi' ? ct.secondary : (ct.isLight ? '#3F3F46' : '#71717A')))),
                borderColor: ct.monoBright,
                borderWidth: 0,
                borderRadius: 0,
              },
            ],
          },
          options: {
            indexAxis: 'y',
            responsive: true,
            maintainAspectRatio: false,
            plugins: { legend: { display: false }, tooltip: ct.tooltip },
            scales: {
              x: { grid: { color: ct.grid }, ticks: { color: ct.tick, font: ct.tickFont }, title: { display: true, text: 'MILLION TOKENS (M)', color: ct.tick, font: ct.tickFont } },
              y: { grid: { display: false }, ticks: { color: ct.legend, font: ct.tickFont } },
            },
          },
        });
      }

      function renderBpbChart() {
        if (typeof Chart === 'undefined' || currentRoute.value !== 'models') return;
        const ctxBpb = document.getElementById('bpbChart');
        if (!ctxBpb || !bpbRows.value.length) return;
        if (bpbChart) bpbChart.destroy();
        const ct = brutalistChartTheme();
        const fills = [ct.primary, ct.monoMid, ct.secondary];
        bpbChart = new Chart(ctxBpb, {
          type: 'bar',
          data: {
            labels: ['TR PROSE', 'TURKIC (AZ/KK/UZ)', 'ALTAIC (MN/KO/JA)'],
            datasets: bpbRows.value.map((r, i) => ({
              label: r.label,
              data: [r.raw.tr, r.raw.turkic, r.raw.altaic],
              backgroundColor: fills[i % fills.length],
              borderRadius: 0,
            })),
          },
          options: {
            responsive: true,
            maintainAspectRatio: false,
            plugins: {
              legend: { labels: { color: ct.legend, boxWidth: 12, font: { family: "'JetBrains Mono', monospace", size: 10.5 } } },
              tooltip: ct.tooltip,
            },
            scales: {
              x: { grid: { display: false }, ticks: { color: ct.tick, font: ct.tickFont } },
              y: { grid: { color: ct.grid }, ticks: { color: ct.tick, font: ct.tickFont }, title: { display: true, text: 'BITS-PER-BYTE (LOWER BETTER)', color: ct.tick, font: ct.tickFont } },
            },
          },
        });
      }

      function renderTensorGroupChart() {
        if (typeof Chart === 'undefined' || currentRoute.value !== 'models' || studioTab.value !== 'tensors') return;
        const ctx = document.getElementById('tensorGroupChart');
        if (!ctx) return;
        if (tensorGroupChart) tensorGroupChart.destroy();
        const ct = brutalistChartTheme();
        const summary = tensorGroupSummary.value;
        tensorGroupChart = new Chart(ctx, {
          type: 'bar',
          data: {
            labels: summary.map((g) => g.label),
            datasets: [
              {
                label: 'V0.1 SEED (405.36M)',
                data: summary.map((g) => +(g.v01 / 1e6).toFixed(2)),
                backgroundColor: ct.secondary,
                borderRadius: 0,
              },
              {
                label: 'V0.2 G_STACK (746.25M)',
                data: summary.map((g) => +(g.v02 / 1e6).toFixed(2)),
                backgroundColor: ct.primary,
                borderRadius: 0,
              },
            ],
          },
          options: {
            indexAxis: 'y',
            responsive: true,
            maintainAspectRatio: false,
            onClick: (_evt, elems) => {
              if (elems && elems.length > 0 && summary[elems[0].index]) {
                selectTensorGroup(summary[elems[0].index].key);
              }
            },
            plugins: {
              legend: { labels: { color: ct.legend, boxWidth: 12, font: { family: "'JetBrains Mono', monospace", size: 10.5 } } },
              tooltip: ct.tooltip,
            },
            scales: {
              x: { grid: { color: ct.grid }, ticks: { color: ct.tick, font: ct.tickFont }, title: { display: true, text: 'PARAMETERS (MILLION)', color: ct.tick, font: ct.tickFont } },
              y: { grid: { display: false }, ticks: { color: ct.legend, font: ct.tickFont } },
            },
          },
        });
      }

      function renderAblationChart() {
        if (typeof Chart === 'undefined' || currentRoute.value !== 'research') return;
        const ctxAbl = document.getElementById('ablationChart');
        const abl = stageB.value.ablation || {};
        const ablKeys = ['r1', 'r3', 'r6', 'adaptive_molo'].filter((k) => abl[k]);
        if (!ctxAbl || !ablKeys.length) return;
        if (ablationChart) ablationChart.destroy();
        const ct = brutalistChartTheme();
        ablationChart = new Chart(ctxAbl, {
          type: 'bar',
          data: {
            labels: ablKeys.map((k) => (k === 'adaptive_molo' ? 'ADAPTIVE MOLO' : 'FIXED ' + k.toUpperCase())),
            datasets: [
              {
                type: 'bar',
                label: 'MOLO ACTIVE TOKEN RATIO (%)',
                data: ablKeys.map((k) => +(abl[k].molo_active_token_ratio * 100).toFixed(2)),
                backgroundColor: ablKeys.map((k) => (k === 'adaptive_molo' ? ct.primary : ct.monoDim)),
                borderRadius: 0,
                yAxisID: 'y',
              },
              {
                type: 'line',
                label: 'HELD-OUT VAL CE (NAT)',
                data: ablKeys.map((k) => +abl[k].val_ce_mean.toFixed(5)),
                borderColor: ct.secondary,
                backgroundColor: ct.secondary,
                borderWidth: 2.2,
                pointStyle: 'rect',
                pointRadius: 5,
                yAxisID: 'y1',
              },
            ],
          },
          options: {
            responsive: true,
            maintainAspectRatio: false,
            plugins: {
              legend: { labels: { color: ct.legend, boxWidth: 12, font: { family: "'JetBrains Mono', monospace", size: 10.5 } } },
              tooltip: ct.tooltip,
            },
            scales: {
              x: { grid: { display: false }, ticks: { color: ct.tick, font: ct.tickFont } },
              y: { position: 'left', min: 70, max: 105, grid: { color: ct.grid }, ticks: { color: ct.tick, font: ct.tickFont }, title: { display: true, text: 'ACTIVE RATIO (%)', color: ct.primary, font: ct.tickFont } },
              y1: { position: 'right', grid: { drawOnChartArea: false }, ticks: { color: ct.tick, font: ct.tickFont }, title: { display: true, text: 'VAL CE (NAT)', color: ct.secondary, font: ct.tickFont } },
            },
          },
        });
      }

      // =====================================================================
      // ROUTE-AWARE MOUNTING & WATCHERS
      // =====================================================================
      function syncActiveRouteMounts() {
        destroyVisualizers();
        destroyCharts([
          () => { if (lossChart) { lossChart.destroy(); lossChart = null; } },
          () => { if (modChart) { modChart.destroy(); modChart = null; } },
          () => { if (gradLrChart) { gradLrChart.destroy(); gradLrChart = null; } },
          () => { if (sysChart) { sysChart.destroy(); sysChart = null; } },
          () => { if (bpbChart) { bpbChart.destroy(); bpbChart = null; } },
          () => { if (dataMixChart) { dataMixChart.destroy(); dataMixChart = null; } },
          () => { if (ablationChart) { ablationChart.destroy(); ablationChart = null; } },
          () => { if (tensorGroupChart) { tensorGroupChart.destroy(); tensorGroupChart = null; } },
        ]);

        nextTick(() => {
          if (currentRoute.value === 'models') {
            if (studioTab.value === 'graph') mountHFGraph();
            else if (studioTab.value === '3d') mountThreeScene();
            else if (studioTab.value === 'tensors') renderTensorGroupChart();
            renderBpbChart();
          } else if (currentRoute.value === 'telemetry') {
            renderTrainingCharts();
            renderDataMixChart();
          } else if (currentRoute.value === 'research') {
            renderAblationChart();
          } else if (currentRoute.value === 'playground') {
            if (!pgCapabilities.probed && !pgCapabilities.probing) {
              probeWebGPUCapabilities();
            }
          }
        });
      }

      watch(currentRoute, () => {
        syncActiveRouteMounts();
      });

      watch(studioTab, (tab) => {
        if (currentRoute.value !== 'models') return;
        nextTick(() => {
          if (tab === 'graph') {
            mountHFGraph();
          } else if (tab === '3d') {
            mountThreeScene();
            if (threeCtrl && threeCtrl.resize) threeCtrl.resize();
          } else if (tab === 'tensors') {
            renderTensorGroupChart();
          }
        });
      });

      watch(archVersion, (v) => {
        inspectedNode.value = defaultInspectedForVersion(v);
        if (hfGraphCtrl && hfGraphCtrl.setVersion) hfGraphCtrl.setVersion(v);
        if (threeCtrl && threeCtrl.setVersion) threeCtrl.setVersion(v);
        else if (threeCtrl && threeCtrl.setState) threeCtrl.setState({ version: v });
      });

      watch(graphViewMode, (mode) => {
        if (hfGraphCtrl && hfGraphCtrl.setViewMode) hfGraphCtrl.setViewMode(mode);
      });

      watch(selectedModality, (mod) => {
        if (hfGraphCtrl && hfGraphCtrl.setModality) hfGraphCtrl.setModality(mod);
        if (threeCtrl && threeCtrl.setModality) threeCtrl.setModality(mod);
        else if (threeCtrl && threeCtrl.setState) threeCtrl.setState({ modality: mod });
      });

      watch(diffusionActive, (val) => {
        if (hfGraphCtrl && hfGraphCtrl.setDiffusion) hfGraphCtrl.setDiffusion(val);
        if (threeCtrl && threeCtrl.setDiffusion) threeCtrl.setDiffusion(val);
        else if (threeCtrl && threeCtrl.setState) threeCtrl.setState({ diffusionActive: val });
      });

      watch(autoRotate, (val) => {
        if (threeCtrl && threeCtrl.setAutoRotate) threeCtrl.setAutoRotate(val);
        else if (threeCtrl && threeCtrl.setState) threeCtrl.setState({ autoRotate: val });
      });

      watch(theme, (t) => {
        if (hfGraphCtrl && hfGraphCtrl.setTheme) hfGraphCtrl.setTheme(t);
        if (threeCtrl && threeCtrl.setTheme) threeCtrl.setTheme(t);
        nextTick(() => {
          if (currentRoute.value === 'telemetry') {
            renderTrainingCharts();
            renderDataMixChart();
          } else if (currentRoute.value === 'models') {
            renderBpbChart();
            if (studioTab.value === 'tensors') renderTensorGroupChart();
          } else if (currentRoute.value === 'research') {
            renderAblationChart();
          }
        });
      });

      watch([chartStage, smoothWindow, activeModCurves], () => {
        if (currentRoute.value === 'telemetry') nextTick(renderTrainingCharts);
      }, { deep: true });

      onMounted(() => {
        window.addEventListener('hashchange', applyRouteFromHash);
        if (!window.location.hash) {
          window.history.replaceState(null, '', '#/overview');
        }
        syncActiveRouteMounts();
      });

      onBeforeUnmount(() => {
        window.removeEventListener('hashchange', applyRouteFromHash);
        destroyVisualizers();
        destroyCharts([
          () => { if (lossChart) lossChart.destroy(); },
          () => { if (modChart) modChart.destroy(); },
          () => { if (gradLrChart) gradLrChart.destroy(); },
          () => { if (sysChart) sysChart.destroy(); },
          () => { if (bpbChart) bpbChart.destroy(); },
          () => { if (dataMixChart) dataMixChart.destroy(); },
          () => { if (ablationChart) ablationChart.destroy(); },
          () => { if (tensorGroupChart) tensorGroupChart.destroy(); },
        ]);
      });

      return {
        data,
        NAV_ITEMS,
        currentRoute,
        mobileMenuOpen,
        navigate,
        theme,
        toggleTheme,
        labInfo,
        archV01,
        archV02,
        stageA,
        stageB,
        stageC,
        stageD,
        metaLicense,
        lastSyncUtc,
        vocabSlices,
        vocabTotal,
        roadmapStages,
        negativeFindings,
        hypothesesList,
        stageCChannels,
        totalChannelTokensM,
        MODALITY_LABELS,
        MODALITY_LABELS_TR,
        MODALITY_SHORT,
        modalityCurveOrder,
        getVocabBarStyle,
        checkpointTicks,
        savedCheckpointsSet,
        latestSavedCheckpoint,
        checkpointTooltip,
        // Models & Studio
        selectedModelCard,
        selectModelCard,
        studioTab,
        archVersion,
        graphViewMode,
        selectArchMode,
        selectedModality,
        diffusionActive,
        autoRotate,
        inspectedNode,
        activeArch,
        isV01Single,
        moloModalities,
        effectiveParamsForModality,
        graphExpandAll,
        graphCollapseAll,
        graphZoomIn,
        graphZoomOut,
        graphResetView,
        set3DPreset,
        tensorTotals,
        tensorSearch,
        tensorVersionFilter,
        tensorGroupFilter,
        tensorDisplayLimit,
        tensorGroups,
        filteredTensors,
        displayedTensors,
        filteredTensorParams,
        selectTensorGroup,
        inspectTensorRow,
        mathFormulations,
        renderKatexDisplay,
        renderInlineFormula,
        selectedSlice,
        simulatorPresets,
        simInput,
        simResult,
        tokenSearch,
        tokenCategory,
        tokenCategories,
        filteredSpecialTokens,
        bpbRows,
        // Playground
        playgroundModels,
        playgroundModalityModes,
        playgroundPrompts,
        pgCapabilities,
        pgSelectedPresetId,
        pgSelectedPreset,
        pgIsLocalSSE,
        pgCustomRepoId,
        pgEffectiveModelId,
        pgDtype,
        pgDevice,
        pgLocalEndpoint,
        pgLocalModelName,
        pgLocalApiKey,
        pgTemperature,
        pgTopP,
        pgMaxNewTokens,
        pgRepetitionPenalty,
        pgModalityMode,
        pgSystemPrompt,
        pgInput,
        pgShowWireInspector,
        pgEngineStatus,
        pgActiveBackend,
        pgLoadedModelId,
        pgStatusMessage,
        pgErrorMessage,
        pgDownloadFileList,
        pgMessages,
        pgLastMetrics,
        pgWirePreview,
        probeWebGPUCapabilities,
        selectPlaygroundPreset,
        loadSelectedModel,
        unloadActiveModel,
        applyPresetPrompt,
        abortGeneration,
        clearPlaygroundChat,
        sendPlaygroundMessage,
        // Harness & VRAM
        harnessContract,
        harnessLayers,
        harnessBackendMatrix,
        harnessTrustRules,
        harnessWireExamples,
        harnessApiEndpoints,
        harnessApiTabs,
        activeWireTab,
        activeApiTab,
        harnessApiCode,
        calcVersion,
        calcPrecision,
        calcContext,
        calcBatch,
        calcKvMode,
        precisionOptions,
        vramCalc,
        hardwareVerdicts,
        // Research & Blog
        blogPosts,
        activePostId,
        activeBlogPost,
        activeBlogIdx,
        openBlogPost,
        probeSourceTab,
        step9000Probe,
        activeStep9000Idx,
        activeStep9000Sample,
        activeSampleIdx,
        rawBenchMeta,
        rawBenchSamples,
        activeRawSample,
        multimodalDiagnosis,
        // Telemetry
        chartStage,
        smoothWindow,
        activeModCurves,
        toggleModCurve,
        stageCLatestLoss,
        stageCMedianGn,
        etaStats,
        stageABComparison,
        codecRows,
        qwenArenaMeta,
        qwenArenaRows,
        preflightHmac,
        preflightChecks,
        lineageNodes,
        // About & License
        epistemicStandards,
        activeCodeTab,
        codeTabs,
        currentCodeSnippet,
        copiedKey,
        copyText,
        licenseFullText,
        licenseSha256,
        thirdPartyAttributions,
        // Formatters
        fmtInt,
        numFmt,
        formatM,
        langFor,
      };
    },
  }).mount('#app');
})();
