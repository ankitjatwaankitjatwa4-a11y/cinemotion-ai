# CineMotion AI — API Documentation

Base URL: `https://api.cinemotion.ai` (or `http://localhost:5000` locally)

All endpoints require:
```
Authorization: Bearer <your_api_key>
Content-Type: application/json
```

---

## Authentication

### POST /api/auth/register
Register a new account.

**Body:**
```json
{ "email": "you@example.com", "password": "min8chars", "name": "Your Name" }
```
**Response:** `{ token, user: { id, email, name, plan, credits } }`

---

### POST /api/auth/login
```json
{ "email": "you@example.com", "password": "yourpassword" }
```
**Response:** `{ token, user }`

---

### GET /api/auth/me
Returns current authenticated user.

---

## Generation

### POST /api/generate
Submit a new video generation job.

**Body:**
```json
{
  "model": "cinemotion-v3",
  "input_url": "/uploads/your-image.jpg",
  "input_type": "image",
  "prompt": "cinematic dolly shot through misty forest, golden hour",
  "negative_prompt": "blur, artifacts, watermark",
  "duration": 10,
  "fps": 24,
  "resolution": "1080p",
  "style": "realistic",
  "animation_preset": "walk",
  "motion_intensity": 0.65,
  "camera": {
    "type": "orbit",
    "speed": 0.3,
    "intensity": 0.5
  },
  "ai_controls": {
    "creativity": 0.45,
    "consistency": 0.80,
    "cfg_scale": 7.5,
    "seed": 4827391,
    "temporal_coherence": 0.88,
    "physics_realism": 0.72
  },
  "pipeline": {
    "face_lock": true,
    "motion_smoothing": true,
    "frame_stabilization": false,
    "depth_aware_motion": true,
    "ai_upscaling": true
  }
}
```

**Response `202`:**
```json
{
  "job_id": "job_a3f8c2d9e1",
  "status": "queued",
  "estimated_time": 45,
  "queue_position": 3,
  "credits_used": 200
}
```

**Model values:** `cinemotion-v3`, `cinemotion-turbo`, `cinemotion-xl`  
**Style values:** `realistic`, `cinematic`, `hyper-real`, `anime`, `3d-render`, `cartoon`, `sci-fi`, `fantasy`  
**Camera types:** `pan`, `tilt`, `zoom`, `dolly`, `orbit`, `shake`, `crane`, `roll`  
**Animation presets:** `walk`, `dance`, `run`, `talk`, `fly`, `action`, `romantic`, `horror`, `explode`

---

### GET /api/generate/status/:jobId
Poll job progress.

**Response:**
```json
{
  "job_id": "job_a3f8c2d9e1",
  "status": "processing",
  "progress": 72,
  "stage": "Frame interpolation",
  "output_url": null,
  "error": null,
  "created_at": "2025-01-01T00:00:00Z",
  "completed_at": null
}
```

**Status values:** `queued` → `processing` → `completed` | `failed` | `cancelled`

---

### GET /api/generate/download/:jobId
Get signed download URL for completed video.

**Response:** `{ download_url, expires_in: 3600 }`

---

### POST /api/generate/batch
Submit up to 10 jobs at once.

**Body:** `{ "jobs": [ ...job_params_array ] }`

---

### GET /api/generate/queue
List your active and recent jobs.

---

### DELETE /api/generate/cancel/:jobId
Cancel a queued or processing job.

---

### GET /api/generate/history
`?page=1&limit=20` — Paginated list of completed generations.

---

## File Upload

### POST /api/upload/media
Upload a single image or video.

**Form-data:** `file` — JPG, PNG, WEBP, MP4, MOV, WEBM (max 500MB)

**Response:**
```json
{
  "id": "uuid",
  "url": "/uploads/filename.jpg",
  "type": "image",
  "size": 1234567,
  "mimetype": "image/jpeg"
}
```

### POST /api/upload/multi
Upload up to 5 reference files (multi-ref mode).

### DELETE /api/upload/:filename
Delete an uploaded file.

---

## Projects

### GET /api/projects — List all projects
### POST /api/projects — Create project
### GET /api/projects/:id — Get project
### PATCH /api/projects/:id — Update project
### DELETE /api/projects/:id — Delete project

---

## Admin

### GET /api/admin/stats — Platform statistics
### GET /api/admin/jobs — All jobs
### GET /api/admin/users — All users

---

## WebSocket Events

Connect: `ws://localhost:5000`

After connecting, subscribe to job updates:
```js
socket.emit('subscribe:job', 'job_a3f8c2d9e1')
```

**Incoming events:**
- `job:progress` — `{ jobId, progress, stage, status }`
- `job:completed` — `{ jobId, outputUrl, completedAt }`
- `job:failed` — `{ jobId, error }`

---

## Credit Costs

| Resolution | Duration | Cost |
|------------|----------|------|
| 720p       | 5s       | 50   |
| 720p       | 10s      | 100  |
| 1080p      | 5s       | 100  |
| 1080p      | 10s      | 200  |
| 1080p      | 30s      | 600  |
| 4K         | 5s       | 300  |
| 4K         | 10s      | 600  |
| 4K         | 30s      | 1800 |

---

## Rate Limits

| Plan       | Requests/min | Concurrent Jobs |
|------------|-------------|-----------------|
| Free       | 10          | 1               |
| Pro        | 100         | 3               |
| Enterprise | Unlimited   | 10              |

---

## Error Codes

| HTTP | Code                | Description                      |
|------|---------------------|----------------------------------|
| 400  | INVALID_PARAMS      | Request validation failed        |
| 401  | UNAUTHORIZED        | Missing or invalid token         |
| 403  | FORBIDDEN           | Access denied                    |
| 404  | NOT_FOUND           | Resource not found               |
| 409  | CONFLICT            | Resource already exists          |
| 429  | RATE_LIMITED        | Too many requests                |
| 402  | INSUFFICIENT_CREDITS| Not enough credits               |
| 500  | INTERNAL_ERROR      | Server error                     |
| 503  | GPU_UNAVAILABLE     | No GPU workers available         |
