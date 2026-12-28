# Fumea Research

Sıfırdan kademeli büyütme (`G_stack`) ile eğitilen çok-modaliteli döngülü seyrek MoE temel modeller, sondan eklemeli Türkçe / Türkî / Altaic dil ve kod tokenizasyonu ile ayrık çalışma zamanı mimarilerinin açık araştırma platformu.

- **Üretim Alan Adı:** [https://research.uaytug.dev/](https://research.uaytug.dev/)
- **Kaynak Deposu:** [https://github.com/uaytug/fumea-research](https://github.com/uaytug/fumea-research)
- **Kurucu ve Baş Araştırmacı:** Umut Aytuğ Semerci (İstanbul, Türkiye)
- **Lisans:** MIT + No Capture License (`MITNC-1.1` / `LicenseRef-MITNC-1.1`) — bkz. [LICENSE](./LICENSE)

---

## Uygulama Mimarisi (7 Statik Rota, Sıfır Derleme Adımı)

Platform `%100` statik HTML/CSS/JS olarak paketlenmiştir; yerel sunucuda veya GitHub Pages özel alan adında ek derleme (build) gerektirmez.

| Rota | Kapsam |
| --- | --- |
| `#/overview` | Laboratuvar özeti, canlı Stage C metrik şeridi, `01..04` araştırma eksenleri, sürüm kaydı (`v0.1-Seed`, `v0.2-Instruct`, `v0.3-Next`, `Fumea-Harness`) ve teknik rapor dizini. |
| `#/models` | `v0.2` (`746,249,888` param) / `v0.1` (`405,363,792` param) / `v0.3` yol haritası seçici; etkileşimli 2D `hfviewer`-benzeri hesaplama grafiği (`v0.1 <-> v0.2 G_stack DIFF`), 3D Three.js CAD topoloji görünümü, gerçek `state_dict` tensör envanteri (`188`/`120` tensör), 6 KaTeX denklemi ve `70,912` sözlük + 6-paket BPB turnuvası inceleyici. |
| `#/playground` | Tarayıcı içi canlı **WebGPU + Transformers.js v3** (`@huggingface/transformers@3.5.1`) sohbet çalışma ortamı (WASM yedekli), donanım yetenek ölçümü (`shader-f16`, `maxBufferSize`), yerel OpenAI-uyumlu SSE (`Fumea-Harness` / Apple MLX / CUDA) istemcisi ve deterministik özel-token tel protokolü (`formatFumeaWire`) denetleyicisi. |
| `#/harness` | **Fumea-Harness** 5-katmanlı sistem mimarisi (sansürsüz temel ağırlık + harici politika ara katmanı + araç/web/GUI sandbox + 6-modaliteli gerçek zamanlı kodek çoklayıcı + 5 donanım backend'i), `harness_contract_v0_seed.json` kuralları, OpenAI `/v1/chat/completions` ve `/v1/omni/stream` sözleşmeleri ile nicemleme/VRAM/KV önbellek hesaplayıcısı. |
| `#/research` | 4 uzun-form teknik makale (`v0.2` Teknik Raporu, `v0.1-Seed` Olumsuz Bulgular ve Kök Neden Analizi, 6-Paketlik BPB Turnuvası, `v0.3` Yol Haritası), Apple M4 Pro `Adım 9,000` ham örnekleme ve Show-o `139/256` (`6.726 bit`) görsel difüzyon çıktıları, `H1-H7` hipotez kütüğü ve Stage B ablasyonları. |
| `#/telemetry` | Canlı Google Drive senkronlu Stage C kayıp, 6-modalite, Grad Norm / WSD `1-sqrt` öğrenme oranı ve sistem verimliliği grafikleri, Stage B karşılaştırma katmanı, 13-kaynak `1.361B` korpus dağılımı, `Qwen/Qwen3-0.6B` Stage F arena protokolü (`PENDING_STAGE_F`), 5-aşamalı ön-kontrol sertifikası ve 7-düğümlü SHA-256 soy kütüğü. |
| `#/about` | Epistemik etiketleme standardı (`[MEASURED]`, `[DERIVED]`, `[CITED]`, `[HYPOTHESIS]`), kurucu ve açık araştırma katkıları, hızlı başlangıç kod parçaları, BibTeX kaydı, tam metin `MITNC-1.1` lisansı ve 10-satırlık üçüncü parti veri/kodek atıf tablosu. |

---

## Yerel Çalıştırma

Herhangi bir paket yöneticisi veya derleme aracı gerekmeden depo kökünden statik HTTP sunucusu başlatılabilir:

```bash
python3 -m http.server 8765
```

Ardından tarayıcıda `http://127.0.0.1:8765/` adresini açın.

---

## Canlı Stage C Telemetri Senkronizasyonu

`data/telemetry_data.js` dosyası, ana eğitim deposundaki doğrulama ve telemetri aktarıcısından üretilir. Bu depo kökünde `data/` klasörü bulunduğu sürece aşağıdaki komut hem ana depodaki `web/data/telemetry_data.js` dosyasını hem de bu depodaki `data/telemetry_data.js` kopyasını otomatik olarak günceller:

```bash
cd /Users/fumea/projects/fumea-omni-moe-v0.1
python3 scripts/export_web_telemetry.py --pull-drive
```

---

## GitHub Pages ve Özel Alan Adı (`research.uaytug.dev`)

- Depo kökündeki [`CNAME`](./CNAME) dosyası `research.uaytug.dev` özel alan adını sabitler.
- DNS yapılandırmasında `research` alt alanı için `CNAME` kaydı `uaytug.github.io` hedefine yönlendirilmelidir.
- [`.github/workflows/deploy-pages.yml`](./.github/workflows/deploy-pages.yml) iş akışı, `main` dalına yapılan her gönderimde (veya manuel `workflow_dispatch` tetiklemesinde) depo kökünü (`.`) GitHub Pages üzerine otomatik olarak yayımlar; [`.nojekyll`](./.nojekyll) dosyası Jekyll işlemesini devre dışı bırakır.

---

## Atıf (BibTeX)

```bibtex
@misc{fumea_omni_moe_v02,
  title        = {Fumea-Omni-MoE: From-Scratch Looped Sparse Mixture-of-Experts Any-to-Any Foundation Models for Agglutinative Languages},
  author       = {Umut Aytuğ Semerci},
  organization = {Fumea Research},
  year         = {2026},
  url          = {https://research.uaytug.dev/},
  note         = {v0.1-Seed (405.36M) and v0.2-Growth G_stack (746.25M, Show-o Masked Diffusion, MoLo + MoLT-KV), MITNC-1.1}
}
```
