# Taskflow API

> **Görev ve Proje Yönetim Sistemi REST API** — Node.js + Express + JSON File Storage

[![Node.js](https://img.shields.io/badge/Node.js-18%2B-green.svg)](https://nodejs.org/)
[![Express](https://img.shields.io/badge/Express-4.19-blue.svg)](https://expressjs.com/)
[![License](https://img.shields.io/badge/License-MIT-yellow.svg)](LICENSE)

---

## 📋 İçindekiler

- [Özellikler](#-özellikler)
- [Teknoloji Yığını](#-teknoloji-yığını)
- [Proje Yapısı](#-proje-yapısı)
- [Kurulum](#-kurulum)
- [Çalıştırma](#-çalıştırma)
- [API Endpoint'leri](#-api-endpointleri)
- [Query Parametreleri](#-query-parametreleri)
- [Veri Modeli](#-veri-modeli)
- [Örnek İstekler](#-örnek-istekler)
- [Loglama](#-loglama)
- [Hata Yönetimi](#-hata-yönetimi)
- [Geliştirme](#-geliştirme)
- [Lisans](#-lisans)

---

## ✨ Özellikler

### Temel CRUD (MVP)
- ✅ **POST /tasks** — Yeni görev oluştur
- ✅ **GET /tasks** — Tüm görevleri listele (filtreleme, sayfalama, sıralama)
- ✅ **GET /tasks/:id** — Tek görev detayı
- ✅ **PUT /tasks/:id** — Görev güncelle
- ✅ **DELETE /tasks/:id** — Görev sil

### Gelişmiş Özellikler (Bonus)
- 🔍 **GET /tasks/search?keyword=...** — Başlık/açıklamada tam metin arama
- 👤 **GET /tasks/assignee/:name** — Atanana göre filtreleme
- 📄 **Sayfalama** — `page`, `limit` parametreleri
- ↕️ **Sıralama** — `sort`, `order` parametreleri
- 📊 **Raporlama Endpoint'leri**
  - `GET /reports/completed` — Tamamlanan görevler
  - `GET /reports/pending` — Bekleyen görevler (pending + in-progress)
  - `GET /reports/summary` — Genel sistem özeti (dashboard için)

### Altyapı
- 📝 **Request Logging** — Konsol + `logs/access.log` dosyasına
- ✅ **Validation Middleware** — Girdi doğrulama (400 Bad Request)
- 🛡️ **Error Handling** — Merkezi hata yönetimi
- 🔒 **Güvenlik Başlıkları** — X-Content-Type-Options, X-Frame-Options

---

## 🛠 Teknoloji Yığını

| Teknoloji | Versiyon | Kullanım Alanı |
|-----------|----------|----------------|
| **Node.js** | ≥ 18.0.0 | Runtime |
| **Express.js** | 4.19.x | Web Framework |
| **uuid** | 10.x | Benzersiz ID üretimi |
| **fs (native)** | — | JSON dosya okuma/yazma |

> **Not:** Harici veritabanı (MongoDB, PostgreSQL, vb.) **kullanılmamıştır**. Veri kalıcılığı `data/tasks.json` dosyası üzerinden sağlanır.

---

## 📁 Proje Yapısı

```
taskflow-api/
├── server.js                 # Uygulama giriş noktası
├── package.json              # Bağımlılıklar ve scriptler
├── README.md                 # Bu dosya
├── data/
│   └── tasks.json            # Veri deposu (JSON)
├── logs/
│   └── access.log            # İstek logları (otomatik oluşur)
├── middlewares/
│   ├── logger.js             # HTTP istek loglama
│   └── validator.js          # Girdi doğrulama
├── routes/
│   ├── taskRoutes.js         # Görev endpoint'leri
│   └── reportRoutes.js       # Rapor endpoint'leri
└── controllers/
    ├── taskController.js     # Görev iş mantığı
    └── reportController.js   # Rapor iş mantığı
```

---

## 🚀 Kurulum

### Ön Koşullar
- **Node.js 18+** kurulu olmalı
- `npm` veya `yarn` paket yöneticisi

### Adımlar

```bash
# 1. Proje klasörüne gir
cd taskflow-api

# 2. Bağımlılıkları yükle
npm install

# 3. Geliştirme modunda başlat (auto-reload ile)
npm run dev

# VEYA üretim modunda
npm start
```

Sunucu varsayılan olarak **http://localhost:3000** adresinde çalışır.

---

## 🏃 Çalıştırma

| Komut | Açıklama |
|-------|----------|
| `npm start` | Üretim modunda başlat |
| `npm run dev` | Geliştirme modunda başlat (--watch ile auto-reload) |

### Ortam Değişkenleri

```bash
PORT=3000          # Sunucu portu (varsayılan: 3000)
NODE_ENV=development  # Ortam (development/production)
```

---

## 📡 API Endpoint'leri

### Görev Yönetimi (`/tasks`)

| Method | Endpoint | Açıklama |
|--------|----------|----------|
| `GET` | `/tasks` | Tüm görevleri listele |
| `GET` | `/tasks/search` | Anahtar kelime ile ara |
| `GET` | `/tasks/assignee/:name` | Atanana göre listele |
| `GET` | `/tasks/:id` | ID ile görev getir |
| `POST` | `/tasks` | Yeni görev oluştur |
| `PUT` | `/tasks/:id` | Görev güncelle |
| `DELETE` | `/tasks/:id` | Görev sil |

### Raporlama (`/reports`)

| Method | Endpoint | Açıklama |
|--------|----------|----------|
| `GET` | `/reports/completed` | Tamamlanan görevler |
| `GET` | `/reports/pending` | Bekleyen görevler |
| `GET` | `/reports/summary` | Genel sistem özeti |

### Sistem

| Method | Endpoint | Açıklama |
|--------|----------|----------|
| `GET` | `/` | API bilgisi ve endpoint listesi |

---

## 🔍 Query Parametreleri

### GET `/tasks` için

| Parametre | Tip | Varsayılan | Açıklama |
|-----------|-----|------------|----------|
| `status` | string | — | Filtre: `pending`, `in-progress`, `completed` |
| `priority` | string | — | Filtre: `low`, `medium`, `high` |
| `assignee` | string | — | Atanan kişiye göre filtre |
| `keyword` | string | — | Başlık/açıklamada arama |
| `page` | integer | `1` | Sayfa numarası |
| `limit` | integer | `10` | Sayfa başına kayıt (max 100) |
| `sort` | string | `createdAt` | Sıralama alanı: `createdAt`, `title`, `priority`, `status`, `assignee` |
| `order` | string | `desc` | Sıralama yönü: `asc`, `desc` |

### Örnek Kullanımlar

```bash
# Sadece yüksek öncelikli, tamamlanmamış görevler (2. sayfa, 5'erli)
GET /tasks?priority=high&status=pending&page=2&limit=5

# En yeni görevler önce (varsayılan)
GET /tasks?sort=createdAt&order=desc

# Alfabetik başlık sıralaması
GET /tasks?sort=title&order=asc

# "rapor" kelimesi içeren görevler
GET /tasks/search?keyword=rapor

# Ahmet'in görevleri
GET /tasks/assignee/ahmet
```

---

## 📦 Veri Modeli

### Task Object

```json
{
  "id": "uuid-v4-string",
  "title": "string (max 200 char)",
  "description": "string (max 2000 char)",
  "status": "pending | in-progress | completed",
  "priority": "low | medium | high",
  "assignee": "string (max 100 char)",
  "createdAt": "ISO 8601 datetime",
  "updatedAt": "ISO 8601 datetime (sadece güncellemede)"
}
```

### Örnek Görev

```json
{
  "id": "c8aa46f4-bbd9-40b8-b7e9-917465f5c27d",
  "title": "API Dokümantasyonu Yaz",
  "description": "Swagger/OpenAPI spec hazırla ve Postman collection oluştur",
  "status": "in-progress",
  "priority": "high",
  "assignee": "Ayşe Yılmaz",
  "createdAt": "2026-01-15T10:30:00.000Z",
  "updatedAt": "2026-01-16T14:22:10.000Z"
}
```

---

## 📮 Örnek İstekler

### 1. Görev Oluştur (POST)

```bash
curl -X POST http://localhost:3000/tasks \
  -H "Content-Type: application/json" \
  -d '{
    "title": "Yeni Özellik Geliştir",
    "description": "Kullanıcı profil sayfası için avatar yükleme özelliği",
    "priority": "high",
    "assignee": "Mehmet Demir",
    "status": "pending"
  }'
```

**Yanıt (201 Created):**
```json
{
  "success": true,
  "message": "Görev başarıyla oluşturuldu",
  "data": {
    "id": "f47ac10b-58cc-4372-a567-0e02b2c3d479",
    "title": "Yeni Özellik Geliştir",
    "description": "Kullanıcı profil sayfası için avatar yükleme özelliği",
    "status": "pending",
    "priority": "high",
    "assignee": "Mehmet Demir",
    "createdAt": "2026-01-15T10:30:00.000Z"
  }
}
```

### 2. Tüm Görevleri Listele (GET)

```bash
curl http://localhost:3000/tasks
```

**Yanıt (200 OK):**
```json
{
  "success": true,
  "data": [...],
  "pagination": {
    "currentPage": 1,
    "limit": 10,
    "totalItems": 25,
    "totalPages": 3,
    "hasNextPage": true,
    "hasPrevPage": false
  }
}
```

### 3. Görev Güncelle (PUT)

```bash
curl -X PUT http://localhost:3000/tasks/f47ac10b-58cc-4372-a567-0e02b2c3d479 \
  -H "Content-Type: application/json" \
  -d '{
    "status": "completed",
    "priority": "medium"
  }'
```

### 4. Görev Sil (DELETE)

```bash
curl -X DELETE http://localhost:3000/tasks/f47ac10b-58cc-4372-a567-0e02b2c3d479
```

### 5. Rapor: Sistem Özeti (GET)

```bash
curl http://localhost:3000/reports/summary
```

**Yanıt:**
```json
{
  "success": true,
  "data": {
    "overview": {
      "totalTasks": 25,
      "pending": 8,
      "in-progress": 12,
      "completed": 5
    },
    "statusDistribution": { "pending": 8, "in-progress": 12, "completed": 5 },
    "priorityDistribution": { "low": 5, "medium": 12, "high": 8 },
    "assigneeStats": {
      "Mehmet Demir": { "total": 10, "pending": 3, "in-progress": 5, "completed": 2 },
      "Ayşe Yılmaz": { "total": 15, "pending": 5, "in-progress": 7, "completed": 3 }
    },
    "oldestTask": { ... },
    "newestTask": { ... },
    "generatedAt": "2026-01-15T15:45:00.000Z"
  },
  "reportType": "summary"
}
```

---

## 📝 Loglama

Tüm HTTP istekleri şu formatta loglanır:

**Konsol Çıktısı:**
```
[2026-01-15T10:30:00.123Z] REQUEST GET /tasks - IP: ::1
[2026-01-15T10:30:00.135Z] RESPONSE GET /tasks - 200 - 12ms
[2026-01-15T10:30:01.050Z] REQUEST POST /tasks - IP: ::1
[2026-01-15T10:30:01.058Z] RESPONSE POST /tasks - 201 - 8ms
```

**Dosya (`logs/access.log`):**
```
[2026-01-15T10:30:00.123Z] REQUEST GET /tasks - IP: ::1
[2026-01-15T10:30:00.135Z] RESPONSE GET /tasks - 200 - 12ms
```

---

## ⚠️ Hata Yönetimi

### Standart Hata Yanıtı

```json
{
  "success": false,
  "message": "Hata açıklaması",
  "errors": ["Detaylı hata listesi (validation hatalarında)"]
}
```

### HTTP Status Kodları

| Kod | Anlam | Ne Zaman |
|-----|-------|----------|
| `200` | OK | Başarılı GET, PUT, DELETE |
| `201` | Created | Başarılı POST |
| `400` | Bad Request | Geçersiz JSON, validation hatası, geçersiz ID |
| `404` | Not Found | Görev bulunamadı |
| `500` | Internal Server Error | Beklenmeyen sunucu hatası |

### Validation Hatası Örneği (400)

```json
{
  "success": false,
  "message": "Doğrulama hatası",
  "errors": [
    "\"title\" alanı zorunludur ve string tipinde olmalıdır.",
    "\"priority\" alanı zorunludur ve geçerli değerler: low, medium, high"
  ]
}
```

---

## 👨‍💻 Geliştirme

### Klasör Yapısı Genişletme

Yeni özellikler için:
1. `controllers/` — İş mantığı
2. `routes/` — Endpoint tanımları
3. `middlewares/` — Ortak mantık (auth, rate-limit, vb.)

### Test Verisi Ekleme

`data/tasks.json` dosyasını doğrudan düzenleyebilir veya API üzerinden POST ile veri ekleyebilirsiniz.

### Log Dosyasını Temizleme

```bash
> logs/access.log
# veya
rm logs/access.log
```

---

## 📄 Lisans

**MIT License** — Detaylar için [LICENSE](LICENSE) dosyasına bakın.

---

## 🤝 Katkıda Bulunma

1. Fork yapın
2. Feature branch oluşturun (`git checkout -b feature/yeni-ozellik`)
3. Değişikliklerinizi commit edin (`git commit -m 'feat: yeni özellik eklendi'`)
4. Branch'inizi pushlayın (`git push origin feature/yeni-ozellik`)
5. Pull Request açın

---

**Taskflow API** — Temiz kod, modüler mimari, üretim hazır. 🚀

## 📸 Postman Test Ekran Görüntüleri

### 1. Görev Ekleme (POST /tasks)
![POST Tasks](./screenshots/1-post-tasks.png)

### 2. Görev Listeleme (GET /tasks)
![GET Tasks](./screenshots/2-get-tasks.png)

### 3. Görev Detayı (GET /tasks/:id)
![GET Task Detail](./screenshots/3-get-task-detail.png)

### 4. Görev Güncelleme (PUT /tasks/:id)
![PUT Task](./screenshots/4-put-task.png)

### 5. Görev Silme (DELETE /tasks/:id)
![DELETE Task](./screenshots/5-delete-task.png)