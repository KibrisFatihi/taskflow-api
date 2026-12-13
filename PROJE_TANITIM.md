# Taskflow API — Proje Tanıtım Dokümanı

**Versiyon:** 1.0.0  
**Tarih:** Ocak 2026  
**Hazırlayan:** Taskflow Geliştirme Ekibi  

---

## 1. Yönetici Özeti

**Taskflow API**, yazılım ekiplerinin görev, proje ve sorumluluk yönetimini tek bir merkezden, standart REST prensipleriyle gerçekleştirebileceği hafif, veritabanı bağımlılığı olmayan bir backend servisidir. Node.js/Express.js teknoloji yığını üzerine kurulmuş; veri kalıcılığı için yerel JSON dosya sistemi (`fs` modülü) kullanılarak, kurulum ve dağıtım süreci sıfır bağımlılığa indirgenmiştir.

Proje; **temiz mimari (clean architecture)**, **separation of concerns** ve **production-ready** kod kalitesi hedefleriyle, modüler katmanlı yapıda (routes → controllers → middlewares → data) geliştirilmiştir.

---

## 2. Problem Alanı ve Çözüm

### Mevcut Durum (Pain Points)
- Küçük ekipler için ağır veritabanı kurulumu (MongoDB, PostgreSQL) maliyetli ve gereksiz
- Eğitim/prototip/POC projelerinde backend altyapısı kurma yükü
- Mevcut açık kaynak çözümlerin (Jira, Trello API) karmaşıkliği ve lisans maliyetleri
- Microservice mimarisinde hafif bir "task service" ihtiyacı

### Taskflow Çözümü
- **Zero-config deployment:** `npm install && npm start` → çalışır
- **Dosya tabanlı kalıcılık:** Docker volume, Kubernetes ConfigMap, basit dosya kopyalama ile yedek/taşıma
- **Standart REST + OpenAPI uyumlu:** Herhangi bir frontend (React, Vue, mobile) veya istemci (Postman, curl, SDK) entegre edilebilir
- **Extensible:** Auth, rate-limiting, WebSocket, veritabanı geçişi için hazır altyapı

---

## 3. Teknik Mimari

### 3.1 Klasör Yapısı ve Sorumluluklar

```
taskflow-api/
├── server.js                 # Bootstrap, middleware chain, error handling
├── middlewares/
│   ├── logger.js             # Request/response logging (console + file)
│   └── validator.js          # Input validation (create/update)
├── routes/
│   ├── taskRoutes.js         # /tasks endpoint mapping
│   └── reportRoutes.js       # /reports endpoint mapping
├── controllers/
│   ├── taskController.js     # CRUD, filtering, search, pagination
│   └── reportController.js   # Aggregation, statistics
└── data/
    └── tasks.json            # Persistent storage (JSON array)
```

### 3.2 Katmanlı Akış

```
HTTP Request
    │
    ▼
┌─────────────────┐
│  Global Middle  │  ← express.json(), security headers, logger
└────────┬────────┘
         │
    ┌────▼────┐
    │ Routes  │  ← /tasks, /reports path matching
    └────┬────┘
         │
    ┌────▼────┐
    │ Middle  │  ← validateId, validateCreate, validateUpdate
    │ wares   │
    └────┬────┘
         │
    ┌────▼────┐
    │Controll.│  ← Business logic, data access, filtering
    │  ers    │
    └────┬────┘
         │
    ┌────▼────┐
│  Data      │  ← fs.promises read/write tasks.json
│  Layer    │
└───────────┘
```

### 3.3 Veri Modeli

| Alan | Tip | Kısıtlamalar | Açıklama |
|------|-----|--------------|----------|
| `id` | UUID v4 | Unique, immutable | `uuid` paketi ile üretildi |
| `title` | String | Required, 1-200 char | Görev başlığı |
| `description` | String | Required, 1-2000 char | Detaylı açıklama |
| `status` | Enum | `pending \| in-progress \| completed` | Default: `pending` |
| `priority` | Enum | `low \| medium \| high` | Required |
| `assignee` | String | Required, 1-100 char | Sorumlu kişi |
| `createdAt` | ISO 8601 | Immutable | Oluşturulma anı |
| `updatedAt` | ISO 8601 | Optional | Son güncelleme (PUT) |

---

## 4. API Özellikleri

### 4.1 Temel CRUD (MVP)

| Endpoint | Method | Açıklama | Kod |
|----------|--------|----------|-----|
| `/tasks` | POST | Yeni görev oluştur | 201 |
| `/tasks` | GET | Listele (filtre/sayfalama/sıralama) | 200 |
| `/tasks/:id` | GET | Detay getir | 200/404 |
| `/tasks/:id` | PUT | Güncelle (partial) | 200/404 |
| `/tasks/:id` | DELETE | Sil | 200/404 |

### 4.2 Gelişmiş Listeleme (Bonus)

| Özellik | Query Param | Örnek |
|---------|-------------|-------|
| Durum filtresi | `status` | `?status=completed` |
| Öncelik filtresi | `priority` | `?priority=high` |
| Atanan filtresi | `assignee` | `?assignee=Ahmet` |
| Tam metin arama | `keyword` (search endpoint) | `/tasks/search?keyword=api` |
| Sayfalama | `page`, `limit` | `?page=2&limit=20` |
| Sıralama | `sort`, `order` | `?sort=title&order=asc` |

### 4.3 Raporlama Endpoint'leri

| Endpoint | Dönüş | Kullanım Alanı |
|----------|-------|----------------|
| `/reports/completed` | Tamamlanan görev listesi + sayaç | Sprint review |
| `/reports/pending` | Bekleyenler (pending + in-progress) + dağılım | Daily standup |
| `/reports/summary` | Genel istatistikler, dağılımlar, atan bazlı | Dashboard, yönetim paneli |

**Özet rapor örneği:**
```json
{
  "overview": { "totalTasks": 42, "pending": 12, "in-progress": 18, "completed": 12 },
  "statusDistribution": { "pending": 12, "in-progress": 18, "completed": 12 },
  "priorityDistribution": { "low": 8, "medium": 22, "high": 12 },
  "assigneeStats": { "Ahmet": { "total": 15, "completed": 5, ... } },
  "oldestTask": { ... },
  "newestTask": { ... }
}
```

---

## 5. Kalite ve Güvenlik

### 5.1 Validation & Error Handling
- **Middleware tabanlı:** `validator.js` merkezi doğrulama
- **Create:** Tüm alanlar zorunlu, enum kontrolü
- **Update:** Sadece gönderilen alanlar doğrulanır (partial update)
- **ID:** `uuid` paketi (`validate`) ile UUID format kontrolü
- **Global error handler:** JSON parse hataları, 404, 500 standart yanıt formatı

### 5.2 Logging
- **Çift çıkış:** Console + `logs/access.log` (dosya)
- **Format:** `[ISO_TIMESTAMP] REQUEST METHOD /path - IP: <ip>` / `[ISO_TIMESTAMP] RESPONSE METHOD /path - STATUS - DURATIONms`
- **Non-blocking:** `fs.appendFile` async yazım

### 5.3 Güvenlik Başlıkları
```
X-Content-Type-Options: nosniff
X-Frame-Options: DENY
X-Powered-By: Taskflow API
```
- Body limit: 10KB (DoS koruması)

---

## 6. Dağıtım ve Operasyon

### 6.1 Yerel Geliştirme
```bash
npm install
npm run dev      # --watch ile auto-reload
```

### 6.2 Üretim
```bash
NODE_ENV=production npm start
# PM2 ile: pm2 start server.js --name taskflow
```

### 6.3 Docker (Önerilen)
```dockerfile
FROM node:20-alpine
WORKDIR /app
COPY package*.json ./
RUN npm ci --omit=dev
COPY . .
EXPOSE 3000
CMD ["node", "server.js"]
```
```bash
docker build -t taskflow-api .
docker run -d -p 3000:3000 -v $(pwd)/data:/app/data -v $(pwd)/logs:/app/logs taskflow-api
```

### 6.4 Yedekleme ve Migration
- `data/tasks.json` dosyası kopyalanarak yedek alınır
- Veritabanı geçişi (PostgreSQL/MongoDB) için `controllers/*Controller.js` içindeki `readTasks`/`writeTasks` fonksiyonları adapter pattern ile değiştirilebilir

---

## 7. Yol Haritası (Roadmap)

| Sürüm | Özellik | Durum |
|-------|---------|-------|
| v1.0 | Temel CRUD, filtreleme, raporlama | ✅ Tamamlandı |
| v1.1 | Kimlik doğrulama (JWT), rol bazlı yetki | 📋 Planlandı |
| v1.2 | WebSocket real-time updates | 📋 Planlandı |
| v1.3 | Veritabanı adapter (PostgreSQL/MongoDB) | 📋 Planlandı |
| v1.4 | OpenAPI/Swagger dokümantasyonu | 📋 Planlandı |
| v2.0 | Proje/epic hiyerarşisi, bağımlılık grafiği | 💡 Vizyon |

---

## 8. Ekip ve İletişim

**Geliştirme Ekibi:** Backend Architecture Team  
**Repo:** `https://github.com/KibrisFatihi/taskflow-api`  
**Issues:** GitHub Issues üzerinden hata bildirimi ve feature request  
**Docs:** `/` endpoint'i API keşfi için self-documenting

---

## 9. Lisans

**MIT License** — Ticari ve özel projelerde serbest kullanım, dağıtım ve değiştirme hakkı.

---

*Taskflow API — "Basitlik, ölçeklenebilirlik için en güçlü mimaridir."*