# Postman Test Koleksiyonu - Taskflow API

Bu dosya, Postman'e içe aktarabileceğiniz veya manuel test için kopyalayabileceğiniz örnek istekleri içerir.

---

## 📥 Postman Collection Import

Aşağıdaki JSON'ı `Taskflow_API.postman_collection.json` olarak kaydedip Postman'e **Import** edin:

```json
{
  "info": {
    "name": "Taskflow API",
    "description": "Görev Yönetim Sistemi API Test Koleksiyonu",
    "schema": "https://schema.getpostman.com/json/collection/v2.1.0/collection.json"
  },
  "variable": [
    { "key": "baseUrl", "value": "http://localhost:3000" },
    { "key": "taskId", "value": "" }
  ],
  "item": [
    {
      "name": "API Info",
      "request": {
        "method": "GET",
        "url": "{{baseUrl}}/"
      }
    },
    {
      "name": "Tasks - Create",
      "request": {
        "method": "POST",
        "url": "{{baseUrl}}/tasks",
        "header": [{ "key": "Content-Type", "value": "application/json" }],
        "body": {
          "mode": "raw",
          "raw": "{\n  \"title\": \"API Test Görevi\",\n  \"description\": \"Postman ile oluşturulan test görevi\",\n  \"priority\": \"high\",\n  \"assignee\": \"Test Kullanıcısı\",\n  \"status\": \"pending\"\n}"
        }
      },
      "event": [
        {
          "listen": "test",
          "script": {
            "exec": [
              "pm.test('Status 201', () => pm.response.to.have.status(201));",
              "pm.test('Response has task', () => {",
              "  const json = pm.response.json();",
              "  pm.expect(json.success).to.be.true;",
              "  pm.expect(json.data.id).to.exist;",
              "  pm.collectionVariables.set('taskId', json.data.id);",
              "});"
            ]
          }
        }
      ]
    },
    {
      "name": "Tasks - List All",
      "request": { "method": "GET", "url": "{{baseUrl}}/tasks" }
    },
    {
      "name": "Tasks - List with Filters",
      "request": {
        "method": "GET",
        "url": "{{baseUrl}}/tasks",
        "queryParams": [
          { "key": "status", "value": "pending" },
          { "key": "priority", "value": "high" },
          { "key": "page", "value": "1" },
          { "key": "limit", "value": "5" },
          { "key": "sort", "value": "createdAt" },
          { "key": "order", "value": "desc" }
        ]
      }
    },
    {
      "name": "Tasks - Search by Keyword",
      "request": {
        "method": "GET",
        "url": "{{baseUrl}}/tasks/search",
        "queryParams": [{ "key": "keyword", "value": "test" }]
      }
    },
    {
      "name": "Tasks - Filter by Assignee",
      "request": {
        "method": "GET",
        "url": "{{baseUrl}}/tasks/assignee/Test Kullanıcısı"
      }
    },
    {
      "name": "Tasks - Get by ID",
      "request": { "method": "GET", "url": "{{baseUrl}}/tasks/{{taskId}}" }
    },
    {
      "name": "Tasks - Update",
      "request": {
        "method": "PUT",
        "url": "{{baseUrl}}/tasks/{{taskId}}",
        "header": [{ "key": "Content-Type", "value": "application/json" }],
        "body": {
          "mode": "raw",
          "raw": "{\n  \"status\": \"in-progress\",\n  \"priority\": \"medium\"\n}"
        }
      }
    },
    {
      "name": "Tasks - Delete",
      "request": { "method": "DELETE", "url": "{{baseUrl}}/tasks/{{taskId}}" }
    },
    {
      "name": "Reports - Completed",
      "request": { "method": "GET", "url": "{{baseUrl}}/reports/completed" }
    },
    {
      "name": "Reports - Pending",
      "request": { "method": "GET", "url": "{{baseUrl}}/reports/pending" }
    },
    {
      "name": "Reports - Summary",
      "request": { "method": "GET", "url": "{{baseUrl}}/reports/summary" }
    },
    {
      "name": "Validation - Missing Title (400)",
      "request": {
        "method": "POST",
        "url": "{{baseUrl}}/tasks",
        "header": [{ "key": "Content-Type", "value": "application/json" }],
        "body": {
          "mode": "raw",
          "raw": "{\n  \"description\": \"Title eksik\",\n  \"priority\": \"high\",\n  \"assignee\": \"Test\"\n}"
        }
      }
    },
    {
      "name": "Validation - Invalid Priority (400)",
      "request": {
        "method": "POST",
        "url": "{{baseUrl}}/tasks",
        "header": [{ "key": "Content-Type", "value": "application/json" }],
        "body": {
          "mode": "raw",
          "raw": "{\n  \"title\": \"Test\",\n  \"description\": \"Test\",\n  \"priority\": \"urgent\",\n  \"assignee\": \"Test\"\n}"
        }
      }
    },
    {
      "name": "Validation - Invalid UUID (400)",
      "request": { "method": "GET", "url": "{{baseUrl}}/tasks/invalid-id" }
    },
    {
      "name": "404 - Non-existent Task",
      "request": {
        "method": "GET",
        "url": "{{baseUrl}}/tasks/00000000-0000-4000-8000-000000000000"
      }
    }
  ]
}
```

---

## 🧪 Manuel Test Senaryoları (cURL)

### Temel CRUD

```bash
# 1. API Bilgisi
curl http://localhost:3000/

# 2. Görev Oluştur
curl -X POST http://localhost:3000/tasks \
  -H "Content-Type: application/json" \
  -d '{
    "title": "Login Sayfası Tasarımı",
    "description": "Figma tasarımından HTML/CSS kodlama",
    "priority": "high",
    "assignee": "Elif Kaya",
    "status": "pending"
  }'

# 3. Tüm Görevler
curl http://localhost:3000/tasks

# 4. Filtreli Listeleme (pending + high + sayfa 1, 5 kayıt)
curl "http://localhost:3000/tasks?status=pending&priority=high&page=1&limit=5&sort=createdAt&order=desc"

# 5. Arama
curl "http://localhost:3000/tasks/search?keyword=login"

# 6. Atanana Göre
curl "http://localhost:3000/tasks/assignee/Elif Kaya"

# 7. Tek Görev (ID'yi yukarıdaki yanıtlardan alın)
curl http://localhost:3000/tasks/<TASK_ID>

# 8. Güncelle
curl -X PUT http://localhost:3000/tasks/<TASK_ID> \
  -H "Content-Type: application/json" \
  -d '{"status": "in-progress", "priority": "medium"}'

# 9. Sil
curl -X DELETE http://localhost:3000/tasks/<TASK_ID>
```

### Raporlama

```bash
# Tamamlananlar
curl http://localhost:3000/reports/completed

# Bekleyenler
curl http://localhost:3000/reports/pending

# Özet (Dashboard)
curl http://localhost:3000/reports/summary
```

### Hata Testleri

```bash
# 400 - Title eksik
curl -X POST http://localhost:3000/tasks \
  -H "Content-Type: application/json" \
  -d '{"description":"Test","priority":"high","assignee":"Test"}'

# 400 - Geçersiz priority
curl -X POST http://localhost:3000/tasks \
  -H "Content-Type: application/json" \
  -d '{"title":"Test","description":"Test","priority":"urgent","assignee":"Test"}'

# 400 - Geçersiz UUID
curl http://localhost:3000/tasks/abc

# 404 - Olmayan ID
curl http://localhost:3000/tasks/00000000-0000-4000-8000-000000000000
```

---

## 📋 Test Verisi (Seed Data)

`data/tasks.json` dosyasını şu içerikle değiştirerek hazır test verisiyle başlayabilirsiniz:

```json
[
  {
    "id": "a1b2c3d4-e5f6-7890-abcd-ef1234567890",
    "title": "Proje Planlaması",
    "description": "Q1 sprint planlaması ve backlog grooming",
    "status": "completed",
    "priority": "high",
    "assignee": "Ahmet Yılmaz",
    "createdAt": "2026-01-01T09:00:00.000Z"
  },
  {
    "id": "b2c3d4e5-f6a7-8901-bcde-f23456789012",
    "title": "Veritabanı Şeması Tasarımı",
    "description": "Users, Tasks, Projects tabloları için ER diyagramı",
    "status": "in-progress",
    "priority": "high",
    "assignee": "Ayşe Demir",
    "createdAt": "2026-01-02T10:30:00.000Z"
  },
  {
    "id": "c3d4e5f6-a7b8-9012-cdef-345678901234",
    "title": "API Dokümantasyonu",
    "description": "Swagger/OpenAPI spec yazımı",
    "status": "pending",
    "priority": "medium",
    "assignee": "Mehmet Kaya",
    "createdAt": "2026-01-03T11:15:00.000Z"
  },
  {
    "id": "d4e5f6a7-b8c9-0123-defa-456789012345",
    "title": "Unit Test Kapsamı Artırma",
    "description": "Coverage %80'in üzerüne çıkarma",
    "status": "pending",
    "priority": "low",
    "assignee": "Ahmet Yılmaz",
    "createdAt": "2026-01-04T14:00:00.000Z"
  },
  {
    "id": "e5f6a7b8-c9d0-1234-efab-567890123456",
    "title": "CI/CD Pipeline Kurulumu",
    "description": "GitHub Actions ile deploy otomasyonu",
    "status": "completed",
    "priority": "high",
    "assignee": "Ayşe Demir",
    "createdAt": "2026-01-05T09:30:00.000Z"
  }
]
```

---

## ✅ Test Checklist

| Senaryo | Beklenen Sonuç | Durum |
|---------|----------------|-------|
| POST /tasks (valid) | 201, task döner | ☐ |
| POST /tasks (missing title) | 400, validation errors | ☐ |
| POST /tasks (invalid priority) | 400, validation errors | ☐ |
| GET /tasks | 200, paginated list | ☐ |
| GET /tasks?status=pending | 200, filtered | ☐ |
| GET /tasks?priority=high | 200, filtered | ☐ |
| GET /tasks?page=2&limit=3 | 200, page 2 | ☐ |
| GET /tasks?sort=title&order=asc | 200, sorted | ☐ |
| GET /tasks/search?keyword=plan | 200, results | ☐ |
| GET /tasks/assignee/Ahmet Yılmaz | 200, filtered | ☐ |
| GET /tasks/:id (valid) | 200, task | ☐ |
| GET /tasks/:id (invalid uuid) | 400 | ☐ |
| GET /tasks/:id (not found) | 404 | ☐ |
| PUT /tasks/:id (valid) | 200, updated | ☐ |
| PUT /tasks/:id (partial) | 200, merged | ☐ |
| DELETE /tasks/:id (valid) | 200, deleted | ☐ |
| DELETE /tasks/:id (not found) | 404 | ☐ |
| GET /reports/completed | 200, completed list | ☐ |
| GET /reports/pending | 200, pending list | ☐ |
| GET /reports/summary | 200, stats object | ☐ |

---

## 🐛 Sorun Giderme

| Sorun | Çözüm |
|-------|-------|
| `ECONNREFUSED` | Sunucu çalışmıyor: `npm start` |
| `400 Invalid JSON` | JSON sözdizimi kontrol et, `Content-Type: application/json` header'ı var mı? |
| `404 Not Found` | URL doğru mu? `/tasks` vs `/task` |
| Log dosyası oluşmuyor | `logs/` klasörü yazılabilir mi? |
| Veri kayboluyor | `data/tasks.json` dosya izinleri kontrol et |

---

**Not:** Collection'ı Postman'e import ettikten sonra `baseUrl` variable'ını ortamınıza göre güncelleyin (production için farklı URL).