# CLAUDE.md — Pegasus Flyer Oyun Projesi

## Proje Özeti

Flappy Bird oyun mekaniğinden esinlenilerek geliştirilecek, **Pegasus havacılık konseptine** uygun görsel ve ses tasarımıyla özelleştirilmiş bir tarayıcı tabanlı 2D oyun.  
Hedef: Saf HTML + CSS + JavaScript (Canvas API) ile, herhangi bir sunucu veya backend gerekmeksizin **tamamen localhost / dosya sistemi üzerinde** çalışan tek dosya ya da küçük dosya paketi.

---

## Teknoloji Yığını

| Katman | Tercih |
|---|---|
| Dil | Vanilla JavaScript (ES6+) |
| Render | HTML5 Canvas API |
| Stil | CSS3 (oyun dışı UI için) |
| Ses | Web Audio API + base64 gömülü ses veya harici `.mp3/.ogg` |
| Veri Saklama | `localStorage` (skor tablosu kalıcılığı) |
| Bağımlılık | **Yok** — sıfır NPM paketi, sıfır CDN |
| Çalışma Ortamı | Herhangi bir modern tarayıcı (Chrome, Firefox, Edge); `file://` protokolü yeterli |

---

## Dosya Yapısı

```
pegasus-flyer/
├── index.html          # Tek giriş noktası
├── CLAUDE.md           # Bu döküman
├── assets/
│   ├── sounds/
│   │   ├── start.mp3         # Pegasus uçak biniş/bildirim sesi
│   │   ├── lose.mp3          # Kaybetme trompet sesi
│   │   └── flap.mp3          # Kanat çırpma / motor sesi (uçuş sırasında)
│   ├── sprites/
│   │   ├── plane.png         # Geçici animasyonlu uçak (placeholder)
│   │   └── player_custom.png # Kullanıcının sonradan ekleyeceği karakter görseli
│   └── fonts/
│       └── (isteğe bağlı özel font dosyaları)
├── js/
│   ├── main.js         # Oyun döngüsü, state yönetimi
│   ├── player.js       # Oyuncu fizik ve animasyonu
│   ├── pipes.js        # Engel (boru/mania) üretimi ve hareketi
│   ├── background.js   # Parallax arka plan (dağ, deniz, bulut katmanları)
│   ├── ui.js           # Ana menü, kullanıcı adı ekranı, skor tablosu UI
│   ├── audio.js        # Ses yönetimi (Web Audio API wrapper)
│   └── storage.js      # localStorage skor okuma/yazma
└── css/
    └── style.css       # Canvas dışı UI stilleri
```

> **Not:** Tek dosya (`index.html`) tercih edilirse tüm JS ve CSS inline/embedded olarak yazılabilir.

---

## Renk Paleti

Pegasus havacılık markasından esinlenilmiştir.

```css
:root {
  --pegasus-yellow:      #F5C400;   /* Ana marka sarısı */
  --pegasus-yellow-deep: #D4A800;   /* Koyu sarı / vurgu */
  --pegasus-red:         #C8102E;   /* Ana marka kırmızısı */
  --pegasus-red-dark:    #960020;   /* Koyu kırmızı / gölge */
  --pegasus-white:       #FFFDF0;   /* Kırık beyaz */
  --pegasus-navy:        #1A1A2E;   /* Arka plan koyu lacivert */
  --sky-blue:            #87CEEB;   /* Gökyüzü açık mavi */
  --mountain-grey:       #6B7B8C;   /* Dağ tonu */
  --sea-teal:            #1B7A8C;   /* Deniz tonu */

  /* Skor madalyaları */
  --gold:   #F5C400;
  --silver: #B0B0C0;
  --bronze: #CD7F32;
}
```

---

## Ekran / Oyun Durumları (Game States)

```
MENU → USERNAME_INPUT → PLAYING → GAME_OVER → MENU
                                            ↘ PLAYING  (Tekrar Dene)
```

### 1. MENU (Ana Menü)
- Pegasus sarısı ve kırmızısı baskın arka plan veya animasyonlu gradient.
- Sadece **"OYUNA BAŞLA"** butonu (başka buton yok).
- Butonun altında en yüksek skor gösterilebilir (opsiyonel küçük metin).

### 2. USERNAME_INPUT (Kullanıcı Adı)
- Overlay modal veya tam ekran form.
- Tek input alanı: `placeholder="Kullanıcı adın"`.
- **Validasyon:** Yalnızca `[A-Za-z0-9]` — harf ve rakam. Özel karakter, boşluk, Türkçe karakter yasak.
- Min 2, Max 16 karakter önerilir.
- "BAŞLA" butonu ile oyuna geçiş.

### 3. PLAYING (Oyun)
- Canvas üzerinde tam oyun döngüsü aktif.
- Sol üstte aktif kullanıcı adı ve anlık skor gösterimi.
- Sağ üstte (opsiyonel) o oturumun en yüksek skoru.

### 4. GAME_OVER (Oyun Sonu)
- Canvas üzerinde yarı saydam overlay.
- Gösterilecekler:
  - "TEKRAR DENE" butonu
  - "ANA MENÜ" butonu
- **Skor tablosu bu ekranda gösterilmez** — sadece iki aksiyon butonu.
- Kaybetme sesi bu ekrana geçişte tetiklenir.

### 5. LEADERBOARD (Skor Tablosu)
- Ana Menü'den veya oyun sonu sonrası ulaşılabilir (isteğe bağlı akış).
- `localStorage`'dan okunan tüm oyuncuların en yüksek skorları listelenir.
- **1. sıra:** Pegasus sarısı çerçeve + altın kupa ikonu + uçak süslemesi.
- **2. sıra:** Gümüş çerçeve + gümüş kupa ikonu + uçak süslemesi.
- **3. sıra:** Bronz çerçeve + bronz kupa ikonu + uçak süslemesi.
- 4. sıra ve sonrası: Sade liste görünümü.

---

## Oyun Mekaniği (Flappy Bird Uyumlu)

### Fizik
```
GRAVITY         = 0.5   px/frame²
JUMP_FORCE      = -9    px/frame   (tıklama / boşluk tuşu)
MAX_FALL_SPEED  = 12    px/frame
PIPE_SPEED      = 3     px/frame   (skor arttıkça kademeli hızlanır)
PIPE_GAP        = 150   px         (engellerinin arası)
PIPE_INTERVAL   = 90    frame      (~1.5 sn @ 60fps)
```

### Kontroller
| Eylem | Kontrol |
|---|---|
| Zıpla / Uç | `Space` tuşu veya sol fare tıklaması veya ekrana dokunuş |

### Skor
- Her geçilen engel çifti = **+1 puan**.
- Yüksek skor `localStorage`'a kullanıcı adıyla kaydedilir.
- Aynı kullanıcının skoru geçilirse güncellenir; geçilmezse değişmez.

### Çarpışma
- Oyuncu sprite'ının küçültülmüş hitbox'u (görsel boyutun ~%70'i) ile engel dikdörtgenleri AABB kontrolü.
- Zemin veya tavan temasında da oyun biter.

---

## Arka Plan Animasyonu (Parallax)

Üç bağımsız katman, soldan sağa kaydırarak döngüsel parallax efekti oluşturur.

| Katman | İçerik | Hız Çarpanı |
|---|---|---|
| 1 (En uzak) | Dağ silüetleri | `PIPE_SPEED × 0.2` |
| 2 (Orta) | Deniz dalgaları + ufuk çizgisi | `PIPE_SPEED × 0.5` |
| 3 (Yakın) | Bulutlar | `PIPE_SPEED × 0.8` |

- Tüm katmanlar Canvas 2D API ile çizilir (harici görsel zorunlu değil).
- Renk geçişleri: gökyüzü `#87CEEB → #1A1A2E` (gündüzden akşama doğru, opsiyonel).

---

## Oyuncu Karakteri

### Geçici (Placeholder)
- Canvas üzerinde çizilen animasyonlu bir uçak.
- Kanatlar veya pervaneler için basit sinüs dalgası animasyonu.
- Renk: Pegasus sarısı gövde, kırmızı detaylar.

### Kalıcı (Kullanıcı Görseli)
- `assets/sprites/player_custom.png` dosyası mevcut olduğunda otomatik yüklenir.
- Boyutlandırma: Canvas üzerinde `48×48 px` veya orantılı küçültme.
- Yoksa placeholder uçak kullanılmaya devam eder.

**Geliştirici notu:** Görsel değiştirme talimatı `js/player.js` dosyasının başında yorum olarak belirtilecek.

---

## Ses Tasarımı

| Olay | Ses Dosyası | Açıklama |
|---|---|---|
| "Oyuna Başla" tıklanması | `start.mp3` | Pegasus uçak biniş/bildirim melodisi |
| "Tekrar Dene" tıklanması | `start.mp3` | Aynı ses tekrar çalar |
| Oyun sonu (çarpışma) | `lose.mp3` | Kaybetmeyi andıran trompet sesi |
| Zıplama / motor itişi | `flap.mp3` | Kısa motor / kanat sesi |
| Puan kazanma (engel geçme) | *(opsiyonel)* | Kısa "ding" veya zil sesi |
| Arka plan müziği oyun içi | *(opsiyonel)* | Hafif ambiyans, döngüsel, düşük ses |

**Uygulama Notu:**
- `AudioContext` kullanıcı etkileşimiyle başlatılır (tarayıcı politikası).
- Ses dosyaları yoksa hata vermeden sessizce devam edilir (`try/catch`).
- Ses seviyesi sabit, kullanıcı kontrolü bu aşamada gerekli değil.

---

## Skor Tablosu — Veri Formatı (localStorage)

```json
// Key: "pegasus_scores"
[
  { "name": "AliVeli",  "score": 42, "date": "2025-01-15" },
  { "name": "Ahmet123", "score": 37, "date": "2025-01-14" },
  { "name": "Test01",   "score": 21, "date": "2025-01-13" }
]
```

- Kayıt üst sınırı: **50 oyuncu** (en yüksek 50 skor saklanır).
- Aynı kullanıcı adı için yalnızca en yüksek skor saklanır.
- Skor tablosu her zaman azalan sıra ile sunulur.

---

## Skor Tablosu — Görsel Spesifikasyon

### 1. Sıra — Altın
```
┌─────────────────────────────────────┐  ← Pegasus sarısı (#F5C400) çerçeve, 3px border
│  🏆  ✈  1. AliVeli          42 puan │  ← Kupa ikonu + uçak SVG süslemesi
└─────────────────────────────────────┘
  Arka plan: hafif altın gradient
  Font: kalın, büyük
```

### 2. Sıra — Gümüş
```
┌─────────────────────────────────────┐  ← Gümüş (#B0B0C0) çerçeve
│  🥈  ✈  2. Ahmet123         37 puan │
└─────────────────────────────────────┘
```

### 3. Sıra — Bronz
```
┌─────────────────────────────────────┐  ← Bronz (#CD7F32) çerçeve
│  🥉  ✈  3. Test01           21 puan │
└─────────────────────────────────────┘
```

- Kupa ve uçak ikonları inline SVG veya Unicode/emoji ile sağlanır.
- Çerçeveler CSS `box-shadow` ve `border` ile oluşturulur.

---

## Engel Tasarımı

- Flappy Bird'deki boru yerine **havacılık temalı engeller** kullanılabilir:
  - Bulut blokları, radar kuleleri, fırtına bulutları vb.
  - Varsayılan: Pegasus kırmızısı (`#C8102E`) dikdörtgen bloklar, üstünde sarı şerit.
- Engel rengi skor arttıkça değişebilir (opsiyonel).

---

## Performans Hedefleri

- **60 FPS** hedefi, `requestAnimationFrame` döngüsü.
- Canvas boyutu: `480×640 px` (mobil orantılı, dikey).
- Tüm varlıklar (görseller, sesler) önceden yüklenir, oyun sırasında takılma olmaz.
- `localStorage` yazma işlemleri yalnızca oyun bitişinde yapılır.

---

## Erişilebilirlik & Tarayıcı Desteği

- **Hedef:** Chrome 90+, Firefox 88+, Edge 90+.
- `file://` protokolünde çalışmalı (Web Audio API ve localStorage desteği bu protokolde mevcuttur).
- Mobil dokunuş (`touchstart`) ile de oynanabilir olmalı.

---

## Geliştirme Aşamaları (Önerilen Sıra)

1. **Temel Oyun Döngüsü** — Canvas kurulumu, fizik, engel döngüsü, çarpışma
2. **UI Ekranları** — Menü, kullanıcı adı girişi, oyun sonu ekranı
3. **Arka Plan Animasyonu** — Parallax katmanları
4. **Ses Entegrasyonu** — Web Audio API, ses olayları
5. **Skor Sistemi** — localStorage okuma/yazma, tablo görünümü
6. **Görsel Cilalama** — Renk paleti uygulaması, ikonlar, çerçeveler
7. **Test & Hata Giderme** — Farklı tarayıcılar, `file://` protokolü
8. **Karakter Güncelleme** — Kullanıcı görselinin eklenmesi

---

## Değiştirilmesi Planlanan Öğeler

| Öğe | Mevcut Durum | Gelecek Durum |
|---|---|---|
| Oyuncu karakteri | Animasyonlu placeholder uçak | Kullanıcının ekleyeceği özel görsel |
| Sesler | Geçici / üretilmiş | Pegasus orijinal ses klipleri |
| Engel görseli | Geometrik bloklar | Özel havacılık temalı sanat |

---

## Geliştirici Notları

- Tüm sabitler (`GRAVITY`, `PIPE_SPEED` vb.) `js/main.js` veya ayrı `config.js` dosyasının en üstünde tanımlanmalı, kolayca ayarlanabilir olmalı.
- Karakter görseli değiştirmek için `assets/sprites/player_custom.png` dosyasını yerleştirmek yeterli olmalı — kod değişikliği gerekmemeli.
- `localStorage` anahtarı: `pegasus_scores` (tüm modüllerde tutarlı kullanılacak).
- Proje tamamen statik; HTTP sunucusu, Node.js veya herhangi bir build aracı **gerekmez**.
