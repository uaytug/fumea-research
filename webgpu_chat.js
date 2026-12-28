/**
 * Fumea Research -- In-Browser WebGPU / WASM & Local SSE Inference Engine
 * Attaches `window.FumeaWebGPUEngine` for zero-build browser execution.
 *
 * Backends:
 *   1. Real in-browser ONNX inference via `@huggingface/transformers@3.5.1`
 *      (WebGPU primary with automatic WASM fallback).
 *   2. Real OpenAI-compatible Server-Sent Events (SSE) streaming client for
 *      local Fumea-Harness / Apple MLX / CUDA / vLLM endpoints.
 *   3. Deterministic Fumea-Omni-MoE special-token wire protocol formatter
 *      matching pinned IDs 0..511 (`fumea_omni/tokenizer/special_tokens.py`)
 *      and MoLo untied modality loop depth (`harness_contract_v0_seed.json`).
 *
 * Integrity guarantees:
 *   - Strictly zero mocked or simulated LLM replies.
 *   - Dynamic ESM import of Transformers.js occurs only when `loadModel()` is called.
 *   - API keys are kept strictly in call-local memory and never stored or logged.
 */
(function attachFumeaWebGPUEngine(globalScope) {
  'use strict';

  var TRANSFORMERS_CDN_PRIMARY = 'https://cdn.jsdelivr.net/npm/@huggingface/transformers@3.5.1/+esm';
  var TRANSFORMERS_CDN_FALLBACK = 'https://cdn.jsdelivr.net/npm/@huggingface/transformers@3/+esm';

  /**
   * Exact MoLo [arXiv:2611.41582] untied target modality loop depths
   * pinned in `harness_contract_v0_seed.json` and `fumea_omni/model/config.py`.
   */
  var MOLO_MODALITY_LOOPS = Object.freeze({
    special: 1,
    nl_text: 3,
    code: 4,
    speech_mimi: 3,
    music_wavtok: 4,
    vision_cosmos: 6
  });

  var MOLO_CONDITIONING_LOOPS = 1;

  /**
   * Exact pinned special token IDs and categories from `fumea_omni/tokenizer/special_tokens.py`.
   */
  var SPECIAL_TOKEN_REGISTRY = Object.freeze({
    '<|pad|>': { id: 0, category: 'core' },
    '<|bos|>': { id: 1, category: 'core' },
    '<|eos|>': { id: 2, category: 'core' },
    '<|unk|>': { id: 3, category: 'core' },
    '<|sep|>': { id: 4, category: 'core' },
    '<|mask_tok|>': { id: 5, category: 'core' },
    '<|eod|>': { id: 6, category: 'core' },
    '<|turn_end|>': { id: 7, category: 'core' },
    '<|trusted_sys|>': { id: 8, category: 'trust_boundary' },
    '<|/trusted_sys|>': { id: 9, category: 'trust_boundary' },
    '<|user|>': { id: 10, category: 'role' },
    '<|/user|>': { id: 11, category: 'role' },
    '<|asst|>': { id: 12, category: 'role' },
    '<|/asst|>': { id: 13, category: 'role' },
    '<|env|>': { id: 14, category: 'role' },
    '<|/env|>': { id: 15, category: 'role' },
    '<|untrusted_obs_start|>': { id: 16, category: 'trust_boundary' },
    '<|untrusted_obs_end|>': { id: 17, category: 'trust_boundary' },
    '<|citation_span|>': { id: 18, category: 'core' },
    '<|/citation_span|>': { id: 19, category: 'core' },
    '<|harness_meta|>': { id: 20, category: 'harness' },
    '<|/harness_meta|>': { id: 21, category: 'harness' },
    '<|stream_flush|>': { id: 22, category: 'harness' },
    '<|stream_abort|>': { id: 23, category: 'harness' },
    '<|stop_reason|>': { id: 24, category: 'harness' },
    '<|modality_switch|>': { id: 25, category: 'harness' },
    '<|think_start|>': { id: 32, category: 'loop_think' },
    '<|think_end|>': { id: 33, category: 'loop_think' },
    '<|reflect_start|>': { id: 34, category: 'loop_think' },
    '<|reflect_end|>': { id: 35, category: 'loop_think' },
    '<|plan_start|>': { id: 36, category: 'loop_think' },
    '<|plan_end|>': { id: 37, category: 'loop_think' },
    '<|verify_start|>': { id: 38, category: 'loop_think' },
    '<|verify_end|>': { id: 39, category: 'loop_think' },
    '<|loop_budget:1|>': { id: 40, category: 'loop_ctl' },
    '<|loop_budget:2|>': { id: 41, category: 'loop_ctl' },
    '<|loop_budget:3|>': { id: 42, category: 'loop_ctl' },
    '<|loop_budget:4|>': { id: 43, category: 'loop_ctl' },
    '<|loop_budget:6|>': { id: 44, category: 'loop_ctl' },
    '<|loop_budget:8|>': { id: 45, category: 'loop_ctl' },
    '<|loop_budget:12|>': { id: 46, category: 'loop_ctl' },
    '<|loop_budget:16|>': { id: 47, category: 'loop_ctl' },
    '<|loop_auto|>': { id: 48, category: 'loop_ctl' },
    '<|halt|>': { id: 49, category: 'loop_ctl' },
    '<|kv_share_loop0|>': { id: 50, category: 'loop_ctl' },
    '<|kv_full_loop|>': { id: 51, category: 'loop_ctl' },
    '<|text_start|>': { id: 64, category: 'modality_text' },
    '<|text_end|>': { id: 65, category: 'modality_text' },
    '<|code_start|>': { id: 66, category: 'modality_code' },
    '<|code_end|>': { id: 67, category: 'modality_code' },
    '<|inline_code_start|>': { id: 68, category: 'modality_code' },
    '<|inline_code_end|>': { id: 69, category: 'modality_code' },
    '<|fim_prefix|>': { id: 70, category: 'code_fim' },
    '<|fim_suffix|>': { id: 71, category: 'code_fim' },
    '<|fim_middle|>': { id: 72, category: 'code_fim' },
    '<|fim_pad|>': { id: 73, category: 'code_fim' },
    '<|fim_func_sig|>': { id: 74, category: 'code_fim' },
    '<|fim_cursor|>': { id: 75, category: 'code_fim' },
    '<|lang:py|>': { id: 92, category: 'code_lang' },
    '<|lang:c|>': { id: 93, category: 'code_lang' },
    '<|lang:cpp|>': { id: 94, category: 'code_lang' },
    '<|lang:rs|>': { id: 95, category: 'code_lang' },
    '<|lang:go|>': { id: 96, category: 'code_lang' },
    '<|lang:js|>': { id: 97, category: 'code_lang' },
    '<|lang:ts|>': { id: 98, category: 'code_lang' },
    '<|lang:java|>': { id: 99, category: 'code_lang' },
    '<|lang:sh|>': { id: 103, category: 'code_lang' },
    '<|lang:sql|>': { id: 105, category: 'code_lang' },
    '<|lang:html|>': { id: 106, category: 'code_lang' },
    '<|lang:css|>': { id: 107, category: 'code_lang' },
    '<|lang:json|>': { id: 108, category: 'code_lang' },
    '<|lang:yaml|>': { id: 109, category: 'code_lang' },
    '<|lang:cuda|>': { id: 116, category: 'code_lang' },
    '<|lang:metal|>': { id: 117, category: 'code_lang' },
    '<|lang:triton|>': { id: 118, category: 'code_lang' },
    '<|lang:other|>': { id: 123, category: 'code_lang' },
    '<|sec_audit_start|>': { id: 128, category: 'cybersec' },
    '<|sec_audit_end|>': { id: 129, category: 'cybersec' },
    '<|tool_def_start|>': { id: 160, category: 'tool_use' },
    '<|tool_def_end|>': { id: 161, category: 'tool_use' },
    '<|tool_call|>': { id: 162, category: 'tool_use' },
    '<|tool_call_end|>': { id: 163, category: 'tool_use' },
    '<|tool_name|>': { id: 164, category: 'tool_use' },
    '<|tool_arg|>': { id: 165, category: 'tool_use' },
    '<|tool_response|>': { id: 166, category: 'tool_use' },
    '<|tool_response_end|>': { id: 167, category: 'tool_use' },
    '<|search_query|>': { id: 176, category: 'web_search' },
    '<|search_query_end|>': { id: 177, category: 'web_search' },
    '<|search_result|>': { id: 178, category: 'web_search' },
    '<|search_result_end|>': { id: 179, category: 'web_search' },
    '<|img_start|>': { id: 240, category: 'modality_vision' },
    '<|img_end|>': { id: 241, category: 'modality_vision' },
    '<|img_row|>': { id: 242, category: 'modality_vision' },
    '<|img_res|>': { id: 243, category: 'modality_vision' },
    '<|img_hi|>': { id: 244, category: 'modality_vision' },
    '<|img_lo|>': { id: 245, category: 'modality_vision' },
    '<|vis_gen_cfg_drop|>': { id: 263, category: 'modality_vision' },
    '<|asr_mode|>': { id: 288, category: 'modality_speech' },
    '<|tts_mode|>': { id: 289, category: 'modality_speech' },
    '<|stt_mode|>': { id: 290, category: 'modality_speech' },
    '<|s2s_duplex|>': { id: 291, category: 'modality_speech' },
    '<|aud_in_start|>': { id: 292, category: 'modality_speech' },
    '<|aud_in_end|>': { id: 293, category: 'modality_speech' },
    '<|aud_out_start|>': { id: 294, category: 'modality_speech' },
    '<|aud_out_end|>': { id: 295, category: 'modality_speech' },
    '<|aud_frame|>': { id: 296, category: 'modality_speech' },
    '<|aud_pad|>': { id: 297, category: 'modality_speech' },
    '<|aud_q0|>': { id: 298, category: 'modality_speech' },
    '<|duplex_listen|>': { id: 308, category: 'modality_speech' },
    '<|duplex_speak|>': { id: 309, category: 'modality_speech' },
    '<|spk_id|>': { id: 312, category: 'modality_speech' },
    '<|lang_aud:tr|>': { id: 314, category: 'modality_speech' },
    '<|lang_aud:en|>': { id: 315, category: 'modality_speech' },
    '<|lang_aud:az|>': { id: 316, category: 'modality_speech' },
    '<|lang_aud:multi|>': { id: 317, category: 'modality_speech' },
    '<|music_start|>': { id: 320, category: 'modality_music' },
    '<|music_end|>': { id: 321, category: 'modality_music' },
    '<|music_bpm|>': { id: 322, category: 'modality_music' },
    '<|music_key|>': { id: 323, category: 'modality_music' },
    '<|music_style|>': { id: 324, category: 'modality_music' },
    '<|music_lyrics|>': { id: 325, category: 'modality_music' },
    '<|nl:tr|>': { id: 352, category: 'lang_altaic' },
    '<|nl:az|>': { id: 353, category: 'lang_altaic' },
    '<|nl:kk|>': { id: 354, category: 'lang_altaic' },
    '<|nl:uz|>': { id: 355, category: 'lang_altaic' },
    '<|nl:ky|>': { id: 356, category: 'lang_altaic' },
    '<|nl:tk|>': { id: 357, category: 'lang_altaic' },
    '<|nl:mn|>': { id: 358, category: 'lang_altaic' },
    '<|nl:ko|>': { id: 359, category: 'lang_altaic' },
    '<|nl:ja|>': { id: 360, category: 'lang_altaic' },
    '<|nl:en|>': { id: 361, category: 'lang_altaic' },
    '<|nl:multi|>': { id: 362, category: 'lang_altaic' }
  });

  var CODE_LANG_MAP = Object.freeze({
    python: '<|lang:py|>',
    py: '<|lang:py|>',
    c: '<|lang:c|>',
    cpp: '<|lang:cpp|>',
    'c++': '<|lang:cpp|>',
    rust: '<|lang:rs|>',
    rs: '<|lang:rs|>',
    go: '<|lang:go|>',
    golang: '<|lang:go|>',
    javascript: '<|lang:js|>',
    js: '<|lang:js|>',
    typescript: '<|lang:ts|>',
    ts: '<|lang:ts|>',
    java: '<|lang:java|>',
    bash: '<|lang:sh|>',
    sh: '<|lang:sh|>',
    shell: '<|lang:sh|>',
    zsh: '<|lang:sh|>',
    sql: '<|lang:sql|>',
    html: '<|lang:html|>',
    css: '<|lang:css|>',
    json: '<|lang:json|>',
    yaml: '<|lang:yaml|>',
    yml: '<|lang:yaml|>',
    cuda: '<|lang:cuda|>',
    metal: '<|lang:metal|>',
    mlx: '<|lang:metal|>',
    triton: '<|lang:triton|>'
  });

  var DEFAULT_TOOL_SCHEMA = JSON.stringify({
    name: 'fumea_sandbox_exec',
    description: 'Execute deterministic Python or shell inspection inside isolated Fumea-Harness sandbox.',
    parameters: {
      type: 'object',
      properties: {
        runtime: { type: 'string', enum: ['python3', 'posix_sh'] },
        code: { type: 'string' }
      },
      required: ['runtime', 'code']
    }
  });

  // =========================================================================
  // Internal Runtime State
  // =========================================================================

  var tfModule = null;
  var tfLoadPromise = null;
  var tfLoadedFrom = null;

  var activeTokenizer = null;
  var activeModel = null;
  var activeStoppingCriteria = null;
  var activeAbortController = null;
  var activeGenerationAborted = false;
  var loadSequenceId = 0;
  var lastCapabilities = null;
  var fileProgressMap = new Map();

  var engineState = {
    status: 'idle',       // 'idle' | 'loading' | 'ready' | 'generating' | 'error'
    backend: 'webgpu',    // 'webgpu' | 'wasm' | 'local_sse'
    modelId: null,
    dtype: null,
    loadedAt: null,
    loadTimeMs: null,
    lastError: null,
    transformersVersion: null
  };

  function nowMs() {
    if (typeof performance !== 'undefined' && typeof performance.now === 'function') {
      return performance.now();
    }
    return Date.now();
  }

  function clampNumber(val, min, max, fallback) {
    var num = Number(val);
    if (!Number.isFinite(num)) return fallback;
    if (num < min) return min;
    if (num > max) return max;
    return num;
  }

  function safeCall(fn) {
    if (typeof fn !== 'function') return;
    var args = Array.prototype.slice.call(arguments, 1);
    try {
      fn.apply(null, args);
    } catch (_err) {
      // Do not allow consumer UI callback exceptions to break inference lifecycle.
    }
  }

  function getFileProgressList() {
    var list = [];
    fileProgressMap.forEach(function (entry) {
      list.push({
        file: entry.file,
        name: entry.name,
        status: entry.status,
        progress: entry.progress,
        loaded: entry.loaded,
        total: entry.total
      });
    });
    return list;
  }

  function getState() {
    return {
      status: engineState.status,
      backend: engineState.backend,
      modelId: engineState.modelId,
      dtype: engineState.dtype,
      loadedAt: engineState.loadedAt,
      loadTimeMs: engineState.loadTimeMs,
      lastError: engineState.lastError,
      transformersVersion: engineState.transformersVersion,
      files: getFileProgressList()
    };
  }

  // =========================================================================
  // 1. Hardware Capability Probe (Real WebGPU Inspection)
  // =========================================================================

  async function detectCapabilities() {
    var diagnostics = [];
    var hasNavigator = typeof navigator !== 'undefined';
    var deviceMemoryGB = hasNavigator && typeof navigator.deviceMemory === 'number'
      ? navigator.deviceMemory
      : null;
    var hardwareConcurrency = hasNavigator && typeof navigator.hardwareConcurrency === 'number'
      ? navigator.hardwareConcurrency
      : null;

    var result = {
      webgpu: false,
      fp16: false,
      vendor: 'unavailable',
      architecture: 'unavailable',
      device: 'unavailable',
      description: 'WebGPU unavailable',
      maxBufferMB: 0,
      maxStorageBufferBindingMB: 0,
      deviceMemoryGB: deviceMemoryGB,
      hardwareConcurrency: hardwareConcurrency,
      isFallbackAdapter: false,
      recommendedDtype: 'q4',
      recommendedDevice: 'wasm',
      diagnostics: diagnostics
    };

    if (!hasNavigator) {
      diagnostics.push('Non-browser runtime detected; WebGPU requires a WebGPU-capable browser.');
      lastCapabilities = result;
      return result;
    }

    if (!('gpu' in navigator) || !navigator.gpu || typeof navigator.gpu.requestAdapter !== 'function') {
      diagnostics.push('navigator.gpu API is absent in this browser or context (requires HTTPS/localhost on Chrome 113+, Edge 113+, Safari 26+, or WebGPU-enabled Firefox).');
      diagnostics.push('Automatic fallback: ONNX Runtime WASM (q4) or Local OpenAI-Compatible SSE endpoint.');
      lastCapabilities = result;
      return result;
    }

    try {
      var adapter = await navigator.gpu.requestAdapter({ powerPreference: 'high-performance' });
      if (!adapter) {
        adapter = await navigator.gpu.requestAdapter();
      }
      if (!adapter) {
        diagnostics.push('navigator.gpu exists, but requestAdapter() returned null (GPU disabled, blocklisted, or unavailable in headless session).');
        diagnostics.push('Automatic fallback: ONNX Runtime WASM (q4) or Local SSE.');
        lastCapabilities = result;
        return result;
      }

      var info = adapter.info || null;
      if (!info && typeof adapter.requestAdapterInfo === 'function') {
        try {
          info = await adapter.requestAdapterInfo();
        } catch (_infoErr) {
          info = null;
        }
      }

      var hasFp16 = Boolean(adapter.features && typeof adapter.features.has === 'function' && adapter.features.has('shader-f16'));
      var limits = adapter.limits || {};
      var maxBufferBytes = Number(limits.maxBufferSize || 0);
      var maxStorageBytes = Number(limits.maxStorageBufferBindingSize || 0);
      var maxBufferMB = maxBufferBytes > 0 ? Math.round(maxBufferBytes / (1024 * 1024)) : 0;
      var maxStorageMB = maxStorageBytes > 0 ? Math.round(maxStorageBytes / (1024 * 1024)) : 0;
      var isFallback = Boolean(adapter.isFallbackAdapter);

      var vendor = (info && info.vendor) ? String(info.vendor) : 'generic-gpu';
      var architecture = (info && info.architecture) ? String(info.architecture) : 'unknown';
      var device = (info && info.device) ? String(info.device) : 'gpu-adapter';
      var description = (info && info.description)
        ? String(info.description)
        : (vendor + ' ' + architecture).trim();

      result.webgpu = true;
      result.fp16 = hasFp16;
      result.vendor = vendor;
      result.architecture = architecture;
      result.device = device;
      result.description = description || 'WebGPU Hardware Adapter';
      result.maxBufferMB = maxBufferMB;
      result.maxStorageBufferBindingMB = maxStorageMB;
      result.isFallbackAdapter = isFallback;

      if (isFallback) {
        diagnostics.push('WebGPU software fallback adapter detected; inference may be slower than hardware GPU.');
      } else {
        diagnostics.push('Hardware WebGPU adapter acquired: ' + vendor + ' / ' + architecture + (device !== 'gpu-adapter' ? ' (' + device + ')' : '') + '.');
      }

      if (hasFp16) {
        diagnostics.push('shader-f16 feature supported; q4f16 quantized ONNX weights recommended.');
      } else {
        diagnostics.push('shader-f16 not advertised by adapter; q4 precision selected for compatibility.');
      }

      if (maxBufferMB > 0) {
        diagnostics.push('maxBufferSize: ' + maxBufferMB + ' MB | maxStorageBufferBindingSize: ' + maxStorageMB + ' MB.');
      }

      if (maxBufferMB > 0 && maxBufferMB < 256) {
        result.recommendedDevice = 'wasm';
        result.recommendedDtype = 'q4';
        diagnostics.push('maxBufferSize below 256 MB threshold; WASM q4 fallback recommended.');
      } else {
        result.recommendedDevice = 'webgpu';
        result.recommendedDtype = hasFp16 ? 'q4f16' : 'q4';
      }
    } catch (err) {
      diagnostics.push('WebGPU probe error: ' + (err && err.message ? err.message : String(err)));
      diagnostics.push('Automatic fallback: ONNX Runtime WASM (q4).');
    }

    lastCapabilities = result;
    return result;
  }

  // =========================================================================
  // 2. Dynamic Transformers.js v3 ESM Loader (Zero Startup Cost)
  // =========================================================================

  async function loadTransformersModule(onStatus) {
    if (tfModule) return tfModule;
    if (tfLoadPromise) return tfLoadPromise;

    tfLoadPromise = (async function () {
      safeCall(onStatus, {
        phase: 'import',
        message: 'Importing @huggingface/transformers@3.5.1 runtime via ESM CDN...'
      });

      var mod = null;
      try {
        mod = await import(TRANSFORMERS_CDN_PRIMARY);
        tfLoadedFrom = '3.5.1';
      } catch (primaryErr) {
        safeCall(onStatus, {
          phase: 'import_fallback',
          message: 'Primary CDN tag unavailable (' + (primaryErr && primaryErr.message ? primaryErr.message : 'network error') + '); retrying @huggingface/transformers@3...'
        });
        mod = await import(TRANSFORMERS_CDN_FALLBACK);
        tfLoadedFrom = '3.x';
      }

      if (!mod || !mod.AutoTokenizer || !mod.AutoModelForCausalLM) {
        throw new Error('Loaded @huggingface/transformers module missing AutoTokenizer or AutoModelForCausalLM exports.');
      }

      if (mod.env) {
        // Prevent 404 requests against static GitHub Pages `/models/` origin path.
        mod.env.allowLocalModels = false;
        mod.env.allowRemoteModels = true;
        if ('useBrowserCache' in mod.env) {
          mod.env.useBrowserCache = true;
        }
      }

      tfModule = mod;
      engineState.transformersVersion = tfLoadedFrom;
      return mod;
    })();

    try {
      return await tfLoadPromise;
    } catch (err) {
      tfLoadPromise = null;
      throw err;
    }
  }

  // =========================================================================
  // 3. Error Classification & Honest Diagnostics
  // =========================================================================

  function isRepoUnavailableError(message) {
    var lower = String(message || '').toLowerCase();
    return (
      lower.indexOf('404') !== -1 ||
      lower.indexOf('401') !== -1 ||
      lower.indexOf('403') !== -1 ||
      lower.indexOf('unauthorized') !== -1 ||
      lower.indexOf('not found') !== -1 ||
      lower.indexOf('could not locate file') !== -1 ||
      lower.indexOf('repository not found') !== -1
    );
  }

  function isWebGPUSessionError(message) {
    var lower = String(message || '').toLowerCase();
    return (
      lower.indexOf('webgpu') !== -1 ||
      lower.indexOf('adapter') !== -1 ||
      lower.indexOf('wgsl') !== -1 ||
      lower.indexOf('shader') !== -1 ||
      lower.indexOf('gpu') !== -1 ||
      lower.indexOf('createbuffer') !== -1 ||
      lower.indexOf('failed to create session') !== -1 ||
      lower.indexOf('execution provider') !== -1
    );
  }

  function classifyLoadError(err, modelId, dtype, device) {
    var rawMsg = (err && err.message) ? String(err.message) : String(err || 'Unknown load failure');
    var lowerModel = String(modelId || '').toLowerCase();
    var lowerMsg = rawMsg.toLowerCase();

    if (isRepoUnavailableError(rawMsg)) {
      if (lowerModel.indexOf('fumea-omni-moe') !== -1 || lowerModel.indexOf('uaytug/fumea') !== -1) {
        return {
          code: 'PRE_RELEASE_REPO_UNAVAILABLE',
          message:
            'Repository "' + modelId + '" is not yet published on Hugging Face Hub. ' +
            'Fumea-Omni-MoE-v0.2 is currently executing Stage C pretraining on NVIDIA RTX PRO 6000 Blackwell 96 GB; ONNX weights will be published after Stage F completion. ' +
            'To test live in-browser WebGPU inference immediately, select "onnx-community/SmolLM2-360M-Instruct-ONNX" or "onnx-community/Qwen3-0.6B-ONNX", ' +
            'enter any public HF ONNX repository ID, or connect a local Fumea-Harness / MLX / CUDA SSE endpoint.',
          diagnostics: [
            'Target repo: ' + modelId,
            'Status: PRE_RELEASE_STAGE_C (Stage C pretraining active; Stage D/E/F export pending)',
            'Raw Hub response: ' + rawMsg
          ]
        };
      }

      return {
        code: 'REPO_NOT_FOUND',
        message:
          'Could not locate ONNX or tokenizer artifacts for "' + modelId + '" (dtype: ' + dtype + '). ' +
          'Verify that the repository is public on Hugging Face Hub and contains Transformers.js ONNX weights under onnx/ (try switching dtype to q4, q8, or fp16).',
        diagnostics: [
          'Target repo: ' + modelId,
          'Requested backend/dtype: ' + device + ' / ' + dtype,
          'Detail: ' + rawMsg
        ]
      };
    }

    if (lowerMsg.indexOf('out of memory') !== -1 || lowerMsg.indexOf('oom') !== -1 || lowerMsg.indexOf('allocation') !== -1) {
      return {
        code: 'OUT_OF_MEMORY',
        message:
          'Memory allocation failed while loading "' + modelId + '" (' + device + ' / ' + dtype + '). ' +
          'Switch precision to q4f16 or q4, close heavy GPU tabs, or try the lighter "onnx-community/SmolLM2-360M-Instruct-ONNX" preset.',
        diagnostics: ['Detail: ' + rawMsg]
      };
    }

    if (lowerMsg.indexOf('failed to fetch') !== -1 || lowerMsg.indexOf('networkerror') !== -1 || lowerMsg.indexOf('cors') !== -1) {
      return {
        code: 'NETWORK_ERROR',
        message:
          'Network failure while fetching runtime or model weights for "' + modelId + '". ' +
          'Check internet connectivity and ensure requests to cdn.jsdelivr.net and huggingface.co are permitted.',
        diagnostics: ['Detail: ' + rawMsg]
      };
    }

    return {
      code: 'LOAD_ERROR',
      message: 'Failed to load "' + modelId + '" (' + device + ' / ' + dtype + '): ' + rawMsg,
      diagnostics: ['Detail: ' + rawMsg]
    };
  }

  // =========================================================================
  // 4. Model Lifecycle: loadModel() & unloadModel()
  // =========================================================================

  function normalizeDtypeForDevice(requestedDtype, targetDevice, caps) {
    var dtype = requestedDtype ? String(requestedDtype).trim().toLowerCase() : '';
    var adjustedNote = null;

    if (!dtype || dtype === 'auto') {
      dtype = targetDevice === 'webgpu'
        ? (caps && caps.fp16 ? 'q4f16' : 'q4')
        : 'q4';
      return { dtype: dtype, adjustedNote: null };
    }

    if (targetDevice === 'wasm' && (dtype === 'q4f16' || dtype === 'fp16')) {
      var wasmDtype = dtype === 'fp16' ? 'q8' : 'q4';
      adjustedNote = 'WASM backend does not execute ' + dtype + ' shaders; switched precision to ' + wasmDtype + '.';
      return { dtype: wasmDtype, adjustedNote: adjustedNote };
    }

    if (targetDevice === 'webgpu' && caps && !caps.fp16 && (dtype === 'q4f16' || dtype === 'fp16')) {
      var noFp16Dtype = dtype === 'fp16' ? 'fp32' : 'q4';
      adjustedNote = 'WebGPU adapter lacks shader-f16; switched precision from ' + dtype + ' to ' + noFp16Dtype + '.';
      return { dtype: noFp16Dtype, adjustedNote: adjustedNote };
    }

    return { dtype: dtype, adjustedNote: null };
  }

  async function unloadModel() {
    abort();
    loadSequenceId += 1;

    var modelToDispose = activeModel;
    activeModel = null;
    activeTokenizer = null;
    fileProgressMap.clear();

    if (modelToDispose && typeof modelToDispose.dispose === 'function') {
      try {
        await modelToDispose.dispose();
      } catch (_disposeErr) {
        // Ignore disposal errors from already-released WebGPU sessions.
      }
    }

    engineState.status = 'idle';
    engineState.modelId = null;
    engineState.dtype = null;
    engineState.loadedAt = null;
    engineState.loadTimeMs = null;
    engineState.lastError = null;
    if (engineState.backend !== 'local_sse') {
      engineState.backend = (lastCapabilities && lastCapabilities.recommendedDevice) || 'webgpu';
    }

    return { ok: true };
  }

  async function loadModel(opts) {
    var options = opts || {};
    var modelId = typeof options.modelId === 'string' ? options.modelId.trim() : '';
    var revision = options.revision || 'main';
    var autoFallback = options.autoFallback !== false;
    var onProgress = options.onProgress;
    var onStatus = options.onStatus;

    var t0 = nowMs();

    if (!modelId) {
      var emptyErr = 'Model repository ID is required (e.g. onnx-community/SmolLM2-360M-Instruct-ONNX).';
      engineState.status = 'error';
      engineState.lastError = emptyErr;
      safeCall(onStatus, { phase: 'error', message: emptyErr });
      return {
        ok: false,
        modelId: '',
        device: engineState.backend,
        dtype: null,
        loadTimeMs: 0,
        error: emptyErr,
        errorCode: 'INVALID_MODEL_ID'
      };
    }

    // Release any active model and claim a unique load sequence token.
    await unloadModel();
    var myLoadSeq = ++loadSequenceId;

    engineState.status = 'loading';
    engineState.modelId = modelId;
    engineState.dtype = options.dtype || null;
    engineState.lastError = null;
    fileProgressMap.clear();

    safeCall(onStatus, { phase: 'probe', message: 'Probing WebGPU hardware capabilities...' });
    var caps = await detectCapabilities();

    var requestedDevice = options.device ? String(options.device).trim().toLowerCase() : 'auto';
    var targetDevice = requestedDevice;
    if (requestedDevice === 'auto' || !requestedDevice) {
      targetDevice = caps.recommendedDevice;
    } else if (requestedDevice === 'webgpu' && !caps.webgpu) {
      if (autoFallback) {
        targetDevice = 'wasm';
        safeCall(onStatus, {
          phase: 'fallback',
          message: 'WebGPU unavailable in this browser; falling back automatically to WASM backend.'
        });
      }
    }

    var dtypeResolution = normalizeDtypeForDevice(options.dtype, targetDevice, caps);
    var targetDtype = dtypeResolution.dtype;
    if (dtypeResolution.adjustedNote) {
      safeCall(onStatus, { phase: 'dtype_adjust', message: dtypeResolution.adjustedNote });
    }

    engineState.backend = targetDevice;
    engineState.dtype = targetDtype;

    function handleProgress(rawEv) {
      if (myLoadSeq !== loadSequenceId) return;
      var ev = rawEv || {};
      var fileKey = String(ev.file || ev.name || 'artifact');
      var existing = fileProgressMap.get(fileKey) || {
        file: fileKey,
        name: String(ev.name || modelId),
        status: 'initiate',
        progress: 0,
        loaded: 0,
        total: 0
      };

      var status = ev.status ? String(ev.status) : existing.status;
      var loaded = typeof ev.loaded === 'number' && Number.isFinite(ev.loaded) ? ev.loaded : existing.loaded;
      var total = typeof ev.total === 'number' && Number.isFinite(ev.total) ? ev.total : existing.total;
      var progress = existing.progress;

      if (typeof ev.progress === 'number' && Number.isFinite(ev.progress)) {
        progress = clampNumber(ev.progress, 0, 100, existing.progress);
      } else if (total > 0) {
        progress = clampNumber((loaded / total) * 100, 0, 100, existing.progress);
      }
      if (status === 'done' || status === 'ready') {
        progress = 100;
        if (total > 0 && loaded < total) loaded = total;
      }

      var normalized = {
        file: fileKey,
        name: String(ev.name || existing.name || modelId),
        status: status,
        progress: Math.round(progress * 10) / 10,
        loaded: loaded,
        total: total
      };

      fileProgressMap.set(fileKey, normalized);
      safeCall(onProgress, normalized, getFileProgressList());
    }

    try {
      var tf = await loadTransformersModule(onStatus);
      if (myLoadSeq !== loadSequenceId) {
        return { ok: false, modelId: modelId, device: targetDevice, dtype: targetDtype, loadTimeMs: Math.round(nowMs() - t0), error: 'Model load cancelled.', errorCode: 'CANCELLED' };
      }

      safeCall(onStatus, {
        phase: 'tokenizer',
        message: 'Fetching tokenizer for "' + modelId + '" from Hugging Face Hub...'
      });

      var tokenizer = await tf.AutoTokenizer.from_pretrained(modelId, {
        revision: revision,
        progress_callback: handleProgress
      });

      if (myLoadSeq !== loadSequenceId) {
        return { ok: false, modelId: modelId, device: targetDevice, dtype: targetDtype, loadTimeMs: Math.round(nowMs() - t0), error: 'Model load cancelled.', errorCode: 'CANCELLED' };
      }

      safeCall(onStatus, {
        phase: 'model',
        message: 'Fetching & compiling ONNX weights (' + targetDevice.toUpperCase() + ' / ' + targetDtype + ')...'
      });

      var model = null;
      var actualDevice = targetDevice;
      var actualDtype = targetDtype;

      try {
        model = await tf.AutoModelForCausalLM.from_pretrained(modelId, {
          dtype: targetDtype,
          device: targetDevice,
          revision: revision,
          progress_callback: handleProgress
        });
      } catch (modelErr) {
        var msg = (modelErr && modelErr.message) ? modelErr.message : String(modelErr);
        if (
          targetDevice === 'webgpu' &&
          autoFallback &&
          !isRepoUnavailableError(msg) &&
          isWebGPUSessionError(msg)
        ) {
          var fallbackDtype = (targetDtype === 'q4f16' || targetDtype === 'fp16') ? 'q4' : targetDtype;
          safeCall(onStatus, {
            phase: 'fallback',
            message: 'WebGPU session init failed (' + msg + '); retrying on WASM (' + fallbackDtype + ')...'
          });
          actualDevice = 'wasm';
          actualDtype = fallbackDtype;
          engineState.backend = actualDevice;
          engineState.dtype = actualDtype;

          model = await tf.AutoModelForCausalLM.from_pretrained(modelId, {
            dtype: actualDtype,
            device: actualDevice,
            revision: revision,
            progress_callback: handleProgress
          });
        } else {
          throw modelErr;
        }
      }

      if (myLoadSeq !== loadSequenceId) {
        if (model && typeof model.dispose === 'function') {
          try { await model.dispose(); } catch (_e) {}
        }
        return { ok: false, modelId: modelId, device: actualDevice, dtype: actualDtype, loadTimeMs: Math.round(nowMs() - t0), error: 'Model load cancelled.', errorCode: 'CANCELLED' };
      }

      activeTokenizer = tokenizer;
      activeModel = model;

      var loadTimeMs = Math.round(nowMs() - t0);
      engineState.status = 'ready';
      engineState.backend = actualDevice;
      engineState.modelId = modelId;
      engineState.dtype = actualDtype;
      engineState.loadedAt = new Date().toISOString();
      engineState.loadTimeMs = loadTimeMs;
      engineState.lastError = null;

      safeCall(onStatus, {
        phase: 'ready',
        message: 'Loaded "' + modelId + '" on ' + actualDevice.toUpperCase() + ' (' + actualDtype + ') in ' + (loadTimeMs / 1000).toFixed(2) + 's.'
      });

      return {
        ok: true,
        modelId: modelId,
        device: actualDevice,
        dtype: actualDtype,
        loadTimeMs: loadTimeMs
      };
    } catch (err) {
      if (myLoadSeq !== loadSequenceId) {
        return { ok: false, modelId: modelId, device: targetDevice, dtype: targetDtype, loadTimeMs: Math.round(nowMs() - t0), error: 'Model load cancelled.', errorCode: 'CANCELLED' };
      }
      var loadTimeMsFail = Math.round(nowMs() - t0);
      var classified = classifyLoadError(err, modelId, targetDtype, targetDevice);
      engineState.status = 'error';
      engineState.lastError = classified.message;
      engineState.loadTimeMs = loadTimeMsFail;

      safeCall(onStatus, {
        phase: 'error',
        message: classified.message,
        errorCode: classified.code
      });

      return {
        ok: false,
        modelId: modelId,
        device: targetDevice,
        dtype: targetDtype,
        loadTimeMs: loadTimeMsFail,
        error: classified.message,
        errorCode: classified.code,
        diagnostics: classified.diagnostics
      };
    }
  }

  // =========================================================================
  // 5. Reasoning Trace Parser (<think> & <|think_start|>)
  // =========================================================================

  /**
   * Parses complete AND in-flight streaming reasoning traces cleanly for both
   * Qwen3/DeepSeek `<think>...</think>` and Fumea `<|think_start|>...<|think_end|>`.
   */
  function parseReasoningTrace(rawText, externalThink) {
    var input = String(rawText || '');
    var thinkParts = [];
    if (externalThink) {
      thinkParts.push(String(externalThink));
    }

    var textParts = [];
    var inThinking = false;
    var cursor = 0;

    var openTokens = ['<|think_start|>', '<think>'];
    var closeTokens = ['<|think_end|>', '</think>'];

    function findNextToken(str, fromIdx, tokens) {
      var bestIdx = -1;
      var bestTok = '';
      for (var i = 0; i < tokens.length; i++) {
        var idx = str.indexOf(tokens[i], fromIdx);
        if (idx !== -1 && (bestIdx === -1 || idx < bestIdx)) {
          bestIdx = idx;
          bestTok = tokens[i];
        }
      }
      return { index: bestIdx, token: bestTok };
    }

    // Handle orphan closing tag (e.g. backend chat template pre-opened <think> in prompt).
    var firstOpen = findNextToken(input, 0, openTokens);
    var firstClose = findNextToken(input, 0, closeTokens);
    if (firstClose.index !== -1 && (firstOpen.index === -1 || firstClose.index < firstOpen.index)) {
      thinkParts.push(input.slice(0, firstClose.index));
      cursor = firstClose.index + firstClose.token.length;
    }

    while (cursor < input.length) {
      if (!inThinking) {
        var nextOpen = findNextToken(input, cursor, openTokens);
        if (nextOpen.index === -1) {
          textParts.push(input.slice(cursor));
          break;
        }
        if (nextOpen.index > cursor) {
          textParts.push(input.slice(cursor, nextOpen.index));
        }
        inThinking = true;
        cursor = nextOpen.index + nextOpen.token.length;
      } else {
        var nextClose = findNextToken(input, cursor, closeTokens);
        if (nextClose.index === -1) {
          thinkParts.push(input.slice(cursor));
          break;
        }
        thinkParts.push(input.slice(cursor, nextClose.index));
        inThinking = false;
        cursor = nextClose.index + nextClose.token.length;
      }
    }

    var thinkJoined = thinkParts.join('\n').replace(/^\s*\n/, '').replace(/\s+$/, '');
    var textJoined = textParts.join('').replace(/^\s*\n(?=\S)/, '');

    return {
      text: textJoined,
      think: thinkJoined,
      inThinking: inThinking
    };
  }

  function stripFumeaTerminalTokens(text) {
    return String(text || '')
      .replace(/<\|(?:eos|eod|\/asst|turn_end|pad|halt)\|>/g, '')
      .replace(/<\|text_start\|>/g, '')
      .replace(/<\|nl:[a-z]+\|>/g, '');
  }

  // =========================================================================
  // 6. Deterministic Fumea Special-Token Wire Protocol Formatter
  // =========================================================================

  function normalizeModalityMode(mode) {
    var raw = String(mode || 'text_cot').trim().toLowerCase();
    if (raw.indexOf('vision') !== -1 || raw.indexOf('image') !== -1 || raw.indexOf('diffusion') !== -1 || raw.indexOf('cosmos') !== -1) {
      return 'vision_diffusion';
    }
    if (raw.indexOf('speech') !== -1 || raw.indexOf('mimi') !== -1 || raw.indexOf('audio') !== -1 || raw.indexOf('duplex') !== -1 || raw.indexOf('tts') !== -1 || raw.indexOf('asr') !== -1) {
      return 'speech_mimi';
    }
    if (raw.indexOf('music') !== -1 || raw.indexOf('wavtok') !== -1 || raw.indexOf('sfx') !== -1) {
      return 'music_wavtok';
    }
    if (raw.indexOf('tool') !== -1 || raw.indexOf('mcp') !== -1) {
      return 'tool_call';
    }
    if (raw.indexOf('code') !== -1 || raw.indexOf('fim') !== -1) {
      return 'code_fim';
    }
    return 'text_cot';
  }

  function detectLanguageTag(text, explicitLang) {
    if (explicitLang) {
      var clean = String(explicitLang).trim().toLowerCase();
      var candidate = '<|nl:' + clean + '|>';
      if (SPECIAL_TOKEN_REGISTRY[candidate]) return candidate;
    }

    var sample = String(text || '');
    if (!sample.trim()) return '<|nl:tr|>';

    if (/[əƏ]/.test(sample) || /\b(azərbaycan|üçün|nədir|haqqında|müqayisə)\b/i.test(sample)) {
      return '<|nl:az|>';
    }
    if (/[ğĞşŞıİçÇöÖüÜ]/.test(sample) || /\b(nedir|nasıl|örnek|açıkla|türkçe|analiz|karşılaştır|hesapla)\b/i.test(sample)) {
      return '<|nl:tr|>';
    }
    if (/[\uac00-\ud7af]/.test(sample)) return '<|nl:ko|>';
    if (/[\u3040-\u30ff]/.test(sample)) return '<|nl:ja|>';
    return '<|nl:en|>';
  }

  function convertFencedCodeToFumeaWire(text) {
    var s = String(text || '')
      .replace(/<think>/g, '<|think_start|>')
      .replace(/<\/think>/g, '<|think_end|>')
      .replace(/<tool_call>/g, '<|tool_call|>')
      .replace(/<\/tool_call>/g, '<|tool_call_end|>')
      .replace(/<tools>/g, '<|tool_def_start|>')
      .replace(/<\/tools>/g, '<|tool_def_end|>');

    return s.replace(/```([a-zA-Z0-9_+#-]*)\n([\s\S]*?)```/g, function (_m, rawLang, body) {
      var key = String(rawLang || '').trim().toLowerCase();
      var langTag = CODE_LANG_MAP[key] || '<|lang:other|>';
      return '<|code_start|>' + langTag + '\n' + body + '<|code_end|><|text_start|>';
    });
  }

  function normalizeMessages(messages, systemPrompt) {
    var list = [];
    var hasLeadingSystem = false;

    if (Array.isArray(messages)) {
      for (var i = 0; i < messages.length; i++) {
        var m = messages[i];
        if (!m || typeof m !== 'object') continue;
        var role = String(m.role || 'user').trim().toLowerCase();
        if (role === 'human') role = 'user';
        if (role === 'gpt' || role === 'model') role = 'assistant';
        var content = m.content != null ? String(m.content) : '';
        if (!content.trim() && !m.think) continue;
        if (list.length === 0 && role === 'system') hasLeadingSystem = true;
        list.push({
          role: role,
          content: content,
          think: m.think ? String(m.think) : ''
        });
      }
    }

    var sys = typeof systemPrompt === 'string' ? systemPrompt.trim() : '';
    if (sys && !hasLeadingSystem) {
      list.unshift({ role: 'system', content: sys, think: '' });
    }

    return list;
  }

  function formatFumeaWire(opts) {
    var options = opts || {};
    var mode = normalizeModalityMode(options.modalityMode);
    var msgs = normalizeMessages(options.messages, options.systemPrompt);

    var modality = 'nl_text';
    if (mode === 'code_fim' || mode === 'tool_call') modality = 'code';
    else if (mode === 'vision_diffusion') modality = 'vision_cosmos';
    else if (mode === 'speech_mimi') modality = 'speech_mimi';
    else if (mode === 'music_wavtok') modality = 'music_wavtok';

    var moloLoops = MOLO_MODALITY_LOOPS[modality] || 3;
    var loopTag = '<|loop_budget:' + moloLoops + '|>';
    if (options.loopBudget === 'auto') {
      loopTag = '<|loop_auto|>';
    } else if (options.loopBudget != null && SPECIAL_TOKEN_REGISTRY['<|loop_budget:' + options.loopBudget + '|>']) {
      moloLoops = Number(options.loopBudget);
      loopTag = '<|loop_budget:' + moloLoops + '|>';
    }

    // Infer dominant language from last user message or combined messages.
    var langProbeText = '';
    for (var idx = msgs.length - 1; idx >= 0; idx--) {
      if (msgs[idx].role === 'user' && msgs[idx].content.trim()) {
        langProbeText = msgs[idx].content;
        break;
      }
    }
    if (!langProbeText && msgs.length > 0) {
      langProbeText = msgs[msgs.length - 1].content;
    }
    var langTag = detectLanguageTag(langProbeText, options.language);
    var audLangTag = langTag === '<|nl:en|>'
      ? '<|lang_aud:en|>'
      : (langTag === '<|nl:az|>' ? '<|lang_aud:az|>' : '<|lang_aud:tr|>');

    var codeLangKey = options.codeLang ? String(options.codeLang).trim().toLowerCase() : 'py';
    var codeLangTag = CODE_LANG_MAP[codeLangKey] || '<|lang:py|>';

    var parts = ['<|bos|>'];
    var lossMaskedSpans = ['<|trusted_sys|>..<|/trusted_sys|>', '<|user|>..<|/user|>'];

    // Harness MoLo loop-budget & KV-sharing envelope.
    parts.push('<|harness_meta|>' + loopTag + '<|kv_share_loop0|><|/harness_meta|>');

    // Trusted system boundary (+ optional MCP tool definitions).
    var sysContent = '';
    var turnMessages = [];
    for (var i = 0; i < msgs.length; i++) {
      if (msgs[i].role === 'system' && !sysContent) {
        sysContent = msgs[i].content;
      } else {
        turnMessages.push(msgs[i]);
      }
    }

    var toolSchemaStr = '';
    if (options.toolSchema) {
      toolSchemaStr = typeof options.toolSchema === 'string'
        ? options.toolSchema.trim()
        : JSON.stringify(options.toolSchema);
    } else if (mode === 'tool_call') {
      toolSchemaStr = DEFAULT_TOOL_SCHEMA;
    }

    if (sysContent || toolSchemaStr) {
      var sysBlock = '<|trusted_sys|>';
      if (sysContent) {
        sysBlock += '<|text_start|>' + langTag + sysContent;
      }
      if (toolSchemaStr) {
        sysBlock += '<|tool_def_start|>' + toolSchemaStr + '<|tool_def_end|>';
      }
      sysBlock += '<|/trusted_sys|>';
      parts.push(sysBlock);
    }

    // Ensure at least one placeholder user frame if inspecting wire before typing.
    if (turnMessages.length === 0) {
      turnMessages.push({ role: 'user', content: '', think: '' });
    }

    for (var t = 0; t < turnMessages.length; t++) {
      var turn = turnMessages[t];
      var isLastUser = (t === turnMessages.length - 1 && turn.role === 'user');
      var turnLang = detectLanguageTag(turn.content, options.language);

      if (turn.role === 'user') {
        if (mode === 'code_fim' && isLastUser) {
          var rawCode = turn.content;
          var cursorMarker = rawCode.indexOf('<|fim_cursor|>') !== -1
            ? '<|fim_cursor|>'
            : (rawCode.indexOf('<CURSOR>') !== -1 ? '<CURSOR>' : null);
          if (cursorMarker) {
            var splitIdx = rawCode.indexOf(cursorMarker);
            var fimPrefix = rawCode.slice(0, splitIdx);
            var fimSuffix = rawCode.slice(splitIdx + cursorMarker.length);
            parts.push('<|user|><|code_start|>' + codeLangTag + '<|fim_prefix|>' + fimPrefix + '<|fim_suffix|>' + fimSuffix + '<|fim_middle|><|/user|>');
          } else {
            parts.push('<|user|><|code_start|>' + codeLangTag + '<|fim_prefix|>' + rawCode + '<|fim_suffix|><|fim_middle|><|/user|>');
          }
        } else if (mode === 'speech_mimi' && isLastUser) {
          parts.push('<|user|><|s2s_duplex|>' + audLangTag + '<|spk_id|>0<|text_start|>' + turnLang + turn.content + '<|/user|>');
        } else {
          parts.push('<|user|><|text_start|>' + turnLang + convertFencedCodeToFumeaWire(turn.content) + '<|/user|>');
        }
      } else if (turn.role === 'tool' || turn.role === 'env') {
        lossMaskedSpans.push('<|untrusted_obs_start|>..<|untrusted_obs_end|>');
        lossMaskedSpans.push('<|tool_response|>..<|tool_response_end|>');
        parts.push('<|env|><|untrusted_obs_start|><|tool_response|>' + turn.content + '<|tool_response_end|><|untrusted_obs_end|><|/env|>');
      } else if (turn.role === 'assistant') {
        var asstBody = '';
        if (turn.think) {
          asstBody += '<|think_start|>' + turn.think + '<|think_end|>';
        }
        asstBody += '<|text_start|>' + turnLang + convertFencedCodeToFumeaWire(turn.content);
        parts.push('<|asst|>' + asstBody + '<|/asst|>');
      }
    }

    // Open target generation prompt matching modality dispatch contract.
    var moloLabel = 'r=' + moloLoops + ' (' + modality + ')';
    if (mode === 'code_fim') {
      parts.push('<|asst|><|code_start|>' + codeLangTag);
    } else if (mode === 'tool_call') {
      parts.push('<|asst|><|think_start|>');
    } else if (mode === 'vision_diffusion') {
      parts.push('<|asst|><|modality_switch|><|img_start|><|img_res|>16x16<|img_hi|><|mask_tok|>');
      moloLabel = 'r=' + moloLoops + ' (vision_cosmos | Show-o 16-step CFG)';
    } else if (mode === 'speech_mimi') {
      parts.push('<|asst|><|tts_mode|>' + audLangTag + '<|aud_out_start|><|aud_frame|><|aud_q0|>');
      moloLabel = 'r=' + moloLoops + ' (speech_mimi | 12.5Hz 80ms Q0-Q7)';
    } else if (mode === 'music_wavtok') {
      parts.push('<|asst|><|modality_switch|><|music_start|><|music_style|><|music_bpm|>');
      moloLabel = 'r=' + moloLoops + ' (music_wavtok | 40Hz single-CB)';
    } else {
      parts.push('<|asst|><|think_start|>');
    }

    var wireText = parts.join('\n');

    // Extract exact special tokens & pinned IDs.
    var tokenMatches = wireText.match(/<\|\/?[a-zA-Z0-9_:-]+\|>/g) || [];
    var seenTokens = new Set();
    var specialTokensUsed = [];
    var specialTokenStrings = [];
    for (var s = 0; s < tokenMatches.length; s++) {
      var tok = tokenMatches[s];
      if (seenTokens.has(tok)) continue;
      seenTokens.add(tok);
      var meta = SPECIAL_TOKEN_REGISTRY[tok] || { id: -1, category: 'custom' };
      specialTokensUsed.push({
        token: tok,
        id: meta.id,
        category: meta.category
      });
      specialTokenStrings.push(tok);
    }

    // Deterministic token count estimate: exact special token occurrences + subword payload.
    var payloadOnly = wireText.replace(/<\|\/?[a-zA-Z0-9_:-]+\|>/g, '').trim();
    var charsPerToken = (modality === 'code') ? 3.1 : 3.4;
    var payloadEst = payloadOnly.length > 0 ? Math.max(1, Math.ceil(payloadOnly.length / charsPerToken)) : 0;
    var estTokens = tokenMatches.length + payloadEst;

    return {
      wireText: wireText,
      modality: modality,
      modalityMode: mode,
      moloLoops: moloLoops,
      conditioningLoops: MOLO_CONDITIONING_LOOPS,
      moloLabel: moloLabel,
      specialTokensUsed: specialTokensUsed,
      specialTokenStrings: specialTokenStrings,
      lossMaskedSpans: Array.from(new Set(lossMaskedSpans)),
      estTokens: estTokens
    };
  }

  // =========================================================================
  // 7. Live In-Browser WebGPU / WASM Generation (Transformers.js v3)
  // =========================================================================

  function computeMetrics(startMs, firstTokenMs, outputTokens, promptTokens, stopped, backend, modelId) {
    var elapsedMs = Math.max(1, Math.round(nowMs() - startMs));
    var ttftMs = firstTokenMs !== null ? Math.max(1, Math.round(firstTokenMs - startMs)) : null;
    var tokPerSec = 0;

    if (outputTokens > 0) {
      if (outputTokens > 1 && ttftMs !== null && elapsedMs > ttftMs + 15) {
        var decodeSec = (elapsedMs - ttftMs) / 1000;
        tokPerSec = Math.round(((outputTokens - 1) / decodeSec) * 100) / 100;
      } else {
        tokPerSec = Math.round((outputTokens / (elapsedMs / 1000)) * 100) / 100;
      }
    }

    return {
      ttftMs: ttftMs,
      elapsedMs: elapsedMs,
      outputTokens: outputTokens,
      tokPerSec: Number.isFinite(tokPerSec) ? tokPerSec : 0,
      promptTokens: promptTokens,
      stopped: Boolean(stopped),
      backend: backend,
      modelId: modelId
    };
  }

  function buildPromptForTokenizer(tokenizer, modelId, normalizedMsgs, wireInfo, enableThinking) {
    var isFumeaModel = String(modelId || '').toLowerCase().indexOf('fumea') !== -1;

    // Fumea models without a custom Jinja template use exact native Fumea wire format.
    if (isFumeaModel && (!tokenizer.chat_template)) {
      return {
        promptText: wireInfo.wireText,
        addSpecialTokens: false,
        usedTemplate: 'fumea_native_wire'
      };
    }

    // Standard Hugging Face models (Qwen3, SmolLM2, Llama, Mistral, etc.): use native chat_template.
    if (typeof tokenizer.apply_chat_template === 'function') {
      try {
        var templateOpts = {
          tokenize: false,
          add_generation_prompt: true
        };
        if (typeof enableThinking === 'boolean') {
          templateOpts.enable_thinking = enableThinking;
        }
        var chatMessages = normalizedMsgs.map(function (m) {
          return { role: m.role, content: m.content };
        });
        var rendered = tokenizer.apply_chat_template(chatMessages, templateOpts);
        if (typeof rendered === 'string' && rendered.length > 0) {
          return {
            promptText: rendered,
            addSpecialTokens: false,
            usedTemplate: 'hf_chat_template'
          };
        }
      } catch (_templateErr) {
        // Fall through cleanly if model has no chat_template configured.
      }
    }

    if (isFumeaModel) {
      return {
        promptText: wireInfo.wireText,
        addSpecialTokens: false,
        usedTemplate: 'fumea_native_wire'
      };
    }

    // Fallback plain role formatting for base models without chat_template.
    var fallbackLines = normalizedMsgs.map(function (m) {
      return m.role.toUpperCase() + ':\n' + m.content;
    });
    fallbackLines.push('ASSISTANT:\n');
    return {
      promptText: fallbackLines.join('\n\n'),
      addSpecialTokens: true,
      usedTemplate: 'plain_role_fallback'
    };
  }

  async function generate(opts) {
    var options = opts || {};

    if (!activeModel || !activeTokenizer || !tfModule) {
      var notLoadedErr = new Error(
        'No in-browser model is currently loaded. Load a live WebGPU/WASM preset (e.g. onnx-community/SmolLM2-360M-Instruct-ONNX or onnx-community/Qwen3-0.6B-ONNX) or switch to Local SSE mode.'
      );
      notLoadedErr.code = 'MODEL_NOT_LOADED';
      throw notLoadedErr;
    }

    if (engineState.status === 'generating') {
      var busyErr = new Error('A generation request is already in progress. Call abort() before starting another.');
      busyErr.code = 'GENERATION_IN_PROGRESS';
      throw busyErr;
    }

    var normalizedMsgs = normalizeMessages(options.messages, options.systemPrompt);
    if (normalizedMsgs.length === 0) {
      var emptyMsgErr = new Error('At least one user prompt message is required.');
      emptyMsgErr.code = 'EMPTY_MESSAGES';
      throw emptyMsgErr;
    }

    var wireInfo = formatFumeaWire({
      messages: normalizedMsgs,
      modalityMode: options.modalityMode || 'text_cot',
      toolSchema: options.toolSchema || null
    });
    safeCall(options.onRawWire, wireInfo);

    var temperature = clampNumber(options.temperature, 0, 2.0, 0.7);
    var topP = clampNumber(options.topP, 0.05, 1.0, 0.9);
    var maxNewTokens = Math.round(clampNumber(options.maxNewTokens, 1, 4096, 512));
    var repetitionPenalty = clampNumber(options.repetitionPenalty, 1.0, 2.0, 1.05);
    var enableThinking = options.enableThinking !== false;

    var currentModelId = engineState.modelId || 'unknown';
    var currentBackend = engineState.backend;
    var isFumeaModel = currentModelId.toLowerCase().indexOf('fumea') !== -1;

    engineState.status = 'generating';
    activeGenerationAborted = false;

    var stoppingCriteria = new tfModule.InterruptableStoppingCriteria();
    activeStoppingCriteria = stoppingCriteria;

    var criteriaList = typeof tfModule.StoppingCriteriaList === 'function'
      ? new tfModule.StoppingCriteriaList()
      : null;
    if (criteriaList) {
      criteriaList.push(stoppingCriteria);
    }

    var startMs = nowMs();
    var firstTokenMs = null;
    var outputTokens = 0;
    var rawAccumulated = '';
    var promptTokens = null;

    try {
      var promptObj = buildPromptForTokenizer(
        activeTokenizer,
        currentModelId,
        normalizedMsgs,
        wireInfo,
        enableThinking
      );

      var inputs = activeTokenizer(promptObj.promptText, {
        add_special_tokens: promptObj.addSpecialTokens
      });

      if (inputs && inputs.input_ids && Array.isArray(inputs.input_ids.dims)) {
        promptTokens = Number(inputs.input_ids.dims[inputs.input_ids.dims.length - 1]) || null;
      }

      var streamer = new tfModule.TextStreamer(activeTokenizer, {
        skip_prompt: true,
        skip_special_tokens: !isFumeaModel,
        token_callback_function: function (tokens) {
          if (firstTokenMs === null) {
            firstTokenMs = nowMs();
          }
          if (Array.isArray(tokens)) {
            outputTokens += tokens.length;
          } else if (tokens && typeof tokens.length === 'number') {
            outputTokens += tokens.length;
          } else {
            outputTokens += 1;
          }
        },
        callback_function: function (chunk) {
          if (!chunk) return;
          if (firstTokenMs === null) {
            firstTokenMs = nowMs();
          }
          var cleanedChunk = isFumeaModel ? stripFumeaTerminalTokens(chunk) : chunk;
          if (!cleanedChunk) return;

          rawAccumulated += cleanedChunk;
          var parsed = parseReasoningTrace(rawAccumulated);
          var metrics = computeMetrics(
            startMs,
            firstTokenMs,
            outputTokens,
            promptTokens,
            activeGenerationAborted,
            currentBackend,
            currentModelId
          );

          safeCall(options.onToken, {
            delta: cleanedChunk,
            chunk: cleanedChunk,
            text: parsed.text,
            think: parsed.think,
            inThinking: parsed.inThinking,
            raw: rawAccumulated,
            tokenCount: outputTokens
          });
          safeCall(options.onMetrics, metrics);
        }
      });

      var genConfig = Object.assign({}, inputs, {
        max_new_tokens: maxNewTokens,
        do_sample: temperature > 0,
        streamer: streamer,
        stopping_criteria: criteriaList || stoppingCriteria
      });

      if (temperature > 0) {
        genConfig.temperature = temperature;
        genConfig.top_p = topP;
      }
      if (repetitionPenalty > 1.0) {
        genConfig.repetition_penalty = repetitionPenalty;
      }

      await activeModel.generate(genConfig);

      var finalParsed = parseReasoningTrace(rawAccumulated);
      var finalMetrics = computeMetrics(
        startMs,
        firstTokenMs,
        outputTokens,
        promptTokens,
        activeGenerationAborted,
        currentBackend,
        currentModelId
      );
      safeCall(options.onMetrics, finalMetrics);

      return {
        text: finalParsed.text,
        think: finalParsed.think,
        raw: rawAccumulated,
        metrics: finalMetrics,
        wire: wireInfo,
        aborted: activeGenerationAborted
      };
    } catch (err) {
      if (activeGenerationAborted) {
        var abortedParsed = parseReasoningTrace(rawAccumulated);
        var abortedMetrics = computeMetrics(
          startMs,
          firstTokenMs,
          outputTokens,
          promptTokens,
          true,
          currentBackend,
          currentModelId
        );
        safeCall(options.onMetrics, abortedMetrics);
        return {
          text: abortedParsed.text,
          think: abortedParsed.think,
          raw: rawAccumulated,
          metrics: abortedMetrics,
          wire: wireInfo,
          aborted: true
        };
      }
      throw err;
    } finally {
      activeStoppingCriteria = null;
      if (activeModel && activeTokenizer) {
        engineState.status = 'ready';
      } else {
        engineState.status = 'idle';
      }
    }
  }

  // =========================================================================
  // 8. Live Local OpenAI-Compatible Harness / MLX / CUDA SSE Client
  // =========================================================================

  async function generateLocalSSE(opts) {
    var options = opts || {};
    var endpointUrl = typeof options.endpointUrl === 'string' && options.endpointUrl.trim()
      ? options.endpointUrl.trim()
      : 'http://127.0.0.1:8000/v1/chat/completions';

    if (!/^https?:\/\//i.test(endpointUrl)) {
      var badUrlErr = new Error('Endpoint URL must start with http:// or https:// (received: "' + endpointUrl + '").');
      badUrlErr.code = 'INVALID_ENDPOINT_URL';
      throw badUrlErr;
    }

    if (engineState.status === 'generating') {
      var busyErr = new Error('A generation request is already in progress. Call abort() before starting another.');
      busyErr.code = 'GENERATION_IN_PROGRESS';
      throw busyErr;
    }

    var normalizedMsgs = normalizeMessages(options.messages, options.systemPrompt);
    if (normalizedMsgs.length === 0) {
      var emptyMsgErr = new Error('At least one user prompt message is required.');
      emptyMsgErr.code = 'EMPTY_MESSAGES';
      throw emptyMsgErr;
    }

    var wireInfo = formatFumeaWire({
      messages: normalizedMsgs,
      modalityMode: options.modalityMode || 'text_cot',
      toolSchema: options.toolSchema || null
    });
    safeCall(options.onRawWire, wireInfo);

    var modelName = typeof options.modelName === 'string' && options.modelName.trim()
      ? options.modelName.trim()
      : 'fumea-omni-moe-v0.2';

    var temperature = clampNumber(options.temperature, 0, 2.0, 0.7);
    var topP = clampNumber(options.topP, 0.05, 1.0, 0.9);
    var maxNewTokens = Math.round(clampNumber(options.maxNewTokens, 1, 8192, 512));

    // Keep apiKey strictly local to this call; never store on engineState or log.
    var headers = {
      'Content-Type': 'application/json',
      'Accept': 'text/event-stream, application/json'
    };
    if (typeof options.apiKey === 'string' && options.apiKey.trim()) {
      headers['Authorization'] = 'Bearer ' + options.apiKey.trim();
    }
    if (options.extraHeaders && typeof options.extraHeaders === 'object') {
      Object.keys(options.extraHeaders).forEach(function (k) {
        if (k.toLowerCase() !== 'authorization') {
          headers[k] = String(options.extraHeaders[k]);
        }
      });
    }

    var requestBody = {
      model: modelName,
      messages: normalizedMsgs.map(function (m) {
        return { role: m.role, content: m.content };
      }),
      temperature: temperature,
      top_p: topP,
      max_tokens: maxNewTokens,
      stream: true
    };

    var prevBackend = engineState.backend;
    var prevStatus = activeModel ? 'ready' : 'idle';

    engineState.status = 'generating';
    engineState.backend = 'local_sse';
    activeGenerationAborted = false;

    var controller = typeof AbortController !== 'undefined' ? new AbortController() : null;
    activeAbortController = controller;

    var startMs = nowMs();
    var firstTokenMs = null;
    var outputTokens = 0;
    var exactCompletionTokens = null;
    var promptTokens = null;
    var rawContent = '';
    var externalThink = '';

    function emitDelta(deltaText, deltaThink) {
      if (!deltaText && !deltaThink) return;
      if (firstTokenMs === null) {
        firstTokenMs = nowMs();
      }
      if (deltaThink) {
        externalThink += deltaThink;
      }
      if (deltaText) {
        rawContent += deltaText;
      }
      outputTokens += 1;

      var parsed = parseReasoningTrace(rawContent, externalThink);
      var effectiveCount = exactCompletionTokens !== null ? exactCompletionTokens : outputTokens;
      var metrics = computeMetrics(
        startMs,
        firstTokenMs,
        effectiveCount,
        promptTokens,
        activeGenerationAborted,
        'local_sse',
        modelName
      );

      safeCall(options.onToken, {
        delta: deltaText || '',
        chunk: deltaText || '',
        thinkDelta: deltaThink || '',
        text: parsed.text,
        think: parsed.think,
        inThinking: parsed.inThinking || (Boolean(deltaThink) && !deltaText && !parsed.text),
        raw: rawContent,
        tokenCount: effectiveCount
      });
      safeCall(options.onMetrics, metrics);
    }

    try {
      var response;
      try {
        response = await fetch(endpointUrl, {
          method: 'POST',
          headers: headers,
          body: JSON.stringify(requestBody),
          signal: controller ? controller.signal : undefined
        });
      } catch (fetchErr) {
        if (activeGenerationAborted || (fetchErr && fetchErr.name === 'AbortError')) {
          var earlyAbortMetrics = computeMetrics(startMs, firstTokenMs, outputTokens, promptTokens, true, 'local_sse', modelName);
          safeCall(options.onMetrics, earlyAbortMetrics);
          return { text: '', think: '', raw: '', metrics: earlyAbortMetrics, wire: wireInfo, aborted: true };
        }
        var netErr = new Error(
          'Could not connect to local endpoint "' + endpointUrl + '". ' +
          'Ensure your Fumea-Harness / Apple MLX / vLLM / llama.cpp server is running and allows CORS (Access-Control-Allow-Origin) from this origin.'
        );
        netErr.code = 'SSE_CONNECTION_FAILED';
        throw netErr;
      }

      if (!response.ok) {
        var errBody = '';
        try {
          errBody = (await response.text()).slice(0, 400);
        } catch (_readErr) {}
        var httpErr = new Error(
          'Local endpoint returned HTTP ' + response.status + ' ' + (response.statusText || '') +
          (errBody ? ': ' + errBody : '')
        );
        httpErr.code = 'SSE_HTTP_ERROR';
        httpErr.status = response.status;
        throw httpErr;
      }

      var contentType = (response.headers && response.headers.get('content-type')) || '';

      // Handle non-streaming JSON response if local server ignores `stream: true`.
      if (contentType.toLowerCase().indexOf('application/json') !== -1) {
        var jsonResp = await response.json();
        if (jsonResp && jsonResp.usage) {
          if (typeof jsonResp.usage.completion_tokens === 'number') {
            exactCompletionTokens = jsonResp.usage.completion_tokens;
          }
          if (typeof jsonResp.usage.prompt_tokens === 'number') {
            promptTokens = jsonResp.usage.prompt_tokens;
          }
        }
        var choice = jsonResp && Array.isArray(jsonResp.choices) ? jsonResp.choices[0] : null;
        var msgObj = choice && choice.message ? choice.message : null;
        var singleText = (msgObj && typeof msgObj.content === 'string') ? msgObj.content : '';
        var singleThink = (msgObj && typeof msgObj.reasoning_content === 'string')
          ? msgObj.reasoning_content
          : (msgObj && typeof msgObj.reasoning === 'string' ? msgObj.reasoning : '');

        if (singleText || singleThink) {
          emitDelta(singleText, singleThink);
        }
      } else {
        // Real Server-Sent Events (SSE) streaming reader.
        if (!response.body || typeof response.body.getReader !== 'function') {
          throw new Error('ReadableStream body unavailable from local SSE endpoint.');
        }

        var reader = response.body.getReader();
        var decoder = new TextDecoder('utf-8');
        var lineBuffer = '';
        var doneStreaming = false;

        while (!doneStreaming) {
          var step = await reader.read();
          if (step.done) break;

          lineBuffer += decoder.decode(step.value, { stream: true });
          var lines = lineBuffer.split(/\r?\n/);
          lineBuffer = lines.pop() || '';

          for (var i = 0; i < lines.length; i++) {
            var line = lines[i].trim();
            if (!line || line.charAt(0) === ':') continue;
            if (line.indexOf('data:') !== 0) continue;

            var payloadStr = line.slice(5).trim();
            if (!payloadStr) continue;
            if (payloadStr === '[DONE]') {
              doneStreaming = true;
              break;
            }

            var frame;
            try {
              frame = JSON.parse(payloadStr);
            } catch (_jsonErr) {
              continue;
            }

            if (frame && frame.usage) {
              if (typeof frame.usage.completion_tokens === 'number') {
                exactCompletionTokens = frame.usage.completion_tokens;
              }
              if (typeof frame.usage.prompt_tokens === 'number') {
                promptTokens = frame.usage.prompt_tokens;
              }
            }

            var choices = frame && Array.isArray(frame.choices) ? frame.choices : [];
            if (choices.length === 0) continue;
            var delta = choices[0].delta || choices[0].message || {};
            var dText = typeof delta.content === 'string'
              ? delta.content
              : (typeof choices[0].text === 'string' ? choices[0].text : '');
            var dThink = typeof delta.reasoning_content === 'string'
              ? delta.reasoning_content
              : (typeof delta.reasoning === 'string' ? delta.reasoning : '');

            if (dText || dThink) {
              emitDelta(dText, dThink);
            }
          }
        }

        // Flush decoder tail.
        var tail = decoder.decode();
        if (tail && tail.trim().indexOf('data:') === 0) {
          var tailPayload = tail.trim().slice(5).trim();
          if (tailPayload && tailPayload !== '[DONE]') {
            try {
              var tailFrame = JSON.parse(tailPayload);
              var tailDelta = tailFrame && tailFrame.choices && tailFrame.choices[0] && tailFrame.choices[0].delta;
              if (tailDelta && (tailDelta.content || tailDelta.reasoning_content)) {
                emitDelta(tailDelta.content || '', tailDelta.reasoning_content || '');
              }
            } catch (_tailErr) {}
          }
        }
      }

      var finalCount = exactCompletionTokens !== null ? exactCompletionTokens : outputTokens;
      var finalParsed = parseReasoningTrace(rawContent, externalThink);
      var finalMetrics = computeMetrics(
        startMs,
        firstTokenMs,
        finalCount,
        promptTokens,
        activeGenerationAborted,
        'local_sse',
        modelName
      );
      safeCall(options.onMetrics, finalMetrics);

      return {
        text: finalParsed.text,
        think: finalParsed.think,
        raw: rawContent,
        metrics: finalMetrics,
        wire: wireInfo,
        aborted: activeGenerationAborted
      };
    } catch (err) {
      if (activeGenerationAborted || (err && err.name === 'AbortError')) {
        var abortCount = exactCompletionTokens !== null ? exactCompletionTokens : outputTokens;
        var abortParsed = parseReasoningTrace(rawContent, externalThink);
        var abortMetrics = computeMetrics(
          startMs,
          firstTokenMs,
          abortCount,
          promptTokens,
          true,
          'local_sse',
          modelName
        );
        safeCall(options.onMetrics, abortMetrics);
        return {
          text: abortParsed.text,
          think: abortParsed.think,
          raw: rawContent,
          metrics: abortMetrics,
          wire: wireInfo,
          aborted: true
        };
      }
      throw err;
    } finally {
      activeAbortController = null;
      engineState.status = prevStatus;
      engineState.backend = activeModel ? prevBackend : 'local_sse';
    }
  }

  // =========================================================================
  // 9. Immediate Cancellation (WebGPU + SSE)
  // =========================================================================

  function abort() {
    activeGenerationAborted = true;
    if (activeStoppingCriteria && typeof activeStoppingCriteria.interrupt === 'function') {
      try {
        activeStoppingCriteria.interrupt();
      } catch (_err) {}
    }
    if (activeAbortController && typeof activeAbortController.abort === 'function') {
      try {
        activeAbortController.abort();
      } catch (_err2) {}
    }
  }

  // =========================================================================
  // Public API Export
  // =========================================================================

  var FumeaWebGPUEngine = {
    detectCapabilities: detectCapabilities,
    getState: getState,
    loadModel: loadModel,
    unloadModel: unloadModel,
    generate: generate,
    generateLocalSSE: generateLocalSSE,
    abort: abort,
    formatFumeaWire: formatFumeaWire,
    parseReasoningTrace: parseReasoningTrace,
    MOLO_MODALITY_LOOPS: MOLO_MODALITY_LOOPS,
    CDN_URLS: Object.freeze({
      primary: TRANSFORMERS_CDN_PRIMARY,
      fallback: TRANSFORMERS_CDN_FALLBACK
    })
  };

  if (typeof globalScope !== 'undefined' && globalScope) {
    globalScope.FumeaWebGPUEngine = FumeaWebGPUEngine;
  }
  if (typeof module !== 'undefined' && module.exports) {
    module.exports = FumeaWebGPUEngine;
  }
})(typeof window !== 'undefined' ? window : (typeof globalThis !== 'undefined' ? globalThis : this));
