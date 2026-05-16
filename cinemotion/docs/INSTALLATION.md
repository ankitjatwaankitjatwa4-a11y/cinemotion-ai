# CineMotion AI — Installation Guide

## Minimum Requirements

- Node.js 20+ (https://nodejs.org)
- Python 3.11+ (https://python.org)
- MongoDB 7+ or Atlas free tier
- Redis 7+ (or via Docker)
- 8GB RAM minimum; 16GB+ recommended
- NVIDIA GPU with CUDA 12.1 for real AI generation (optional)

---

## Step-by-Step Local Setup

### 1 — Install Node.js dependencies

```bash
# From project root
npm run install:all
# This installs root + frontend + backend packages
```

### 2 — Install Python dependencies

```bash
cd ai-service
pip install fastapi uvicorn python-multipart pydantic httpx aiofiles Pillow numpy
# For GPU generation also run:
# pip install torch torchvision --extra-index-url https://download.pytorch.org/whl/cu121
# pip install diffusers transformers accelerate xformers safetensors
cd ..
```

### 3 — Configure environment

```bash
cp .env.example .env
```

Minimum required values in `.env`:

```
JWT_SECRET=any-long-random-string-at-least-32-chars
MONGODB_URI=mongodb://localhost:27017/cinemotion
REDIS_URL=redis://localhost:6379
AI_SERVICE_URL=http://localhost:8000
CLIENT_URL=http://localhost:3000
```

### 4 — Start infrastructure (MongoDB + Redis)

**Option A — Docker (recommended):**
```bash
docker run -d --name cm-mongo -p 27017:27017 mongo:7
docker run -d --name cm-redis -p 6379:6379 redis:7-alpine
```

**Option B — Homebrew (macOS):**
```bash
brew services start mongodb-community
brew services start redis
```

**Option C — Linux:**
```bash
sudo systemctl start mongod redis
```

### 5 — Start all services

```bash
# Terminal 1: AI service
cd ai-service && uvicorn src.main:app --port 8000 --reload

# Terminal 2: Backend API + Frontend (concurrent)
cd ..
npm run dev
```

### 6 — Open in browser

```
http://localhost:3000
```

Click **"Try Demo"** for instant access — no backend required.

---

## Full Docker Stack

```bash
# Build & start all services
docker-compose up -d --build

# View logs
docker-compose logs -f backend
docker-compose logs -f ai-service

# Stop
docker-compose down

# Stop and remove volumes
docker-compose down -v
```

---

## Enable Real AI Generation

By default the platform runs in simulation mode. To enable real GPU generation:

1. Install CUDA 12.1 from https://developer.nvidia.com/cuda-downloads
2. Install GPU PyTorch:
   ```bash
   pip install torch==2.1.1+cu121 --extra-index-url https://download.pytorch.org/whl/cu121
   pip install diffusers transformers accelerate xformers safetensors
   pip install opencv-python insightface onnxruntime-gpu
   pip install basicsr realesrgan
   ```
3. Uncomment the model loading code in:
   - `ai-service/src/pipelines/temporal_diffusion.py` → `load()` method
   - `ai-service/src/pipelines/optical_flow.py` → `load()` method
   - `ai-service/src/pipelines/face_upscaling.py` → `load()` method
4. Set in `.env`:
   ```
   GPU_ENABLED=true
   ```
5. Restart AI service — models will auto-download from HuggingFace Hub on first use.

Model weights are cached to `ai-service/models/` (configurable via `MODEL_CACHE` env var).

---

## Common Issues

| Problem | Fix |
|---------|-----|
| `MongoDB connection failed` | Start MongoDB or check `MONGODB_URI` |
| `Redis connection failed` | Start Redis or check `REDIS_URL` |
| `Port 3000 in use` | Kill process: `lsof -ti:3000 \| xargs kill` |
| `Port 5000 in use` | Kill process: `lsof -ti:5000 \| xargs kill` |
| `Cannot find module 'bull'` | Run `cd backend && npm install` |
| `ffmpeg not found` | Install: `brew install ffmpeg` or `apt install ffmpeg` |
| `CUDA out of memory` | Reduce batch size or use a smaller model |

---

## Testing the API

```bash
# Health check
curl http://localhost:5000/api/health

# Register
curl -X POST http://localhost:5000/api/auth/register \
  -H "Content-Type: application/json" \
  -d '{"name":"Test","email":"test@test.com","password":"Test1234!"}'

# Login
curl -X POST http://localhost:5000/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{"email":"test@test.com","password":"Test1234!"}'

# AI service health
curl http://localhost:8000/health
```

---

## Production Checklist

- [ ] Set strong `JWT_SECRET` (64+ chars, random)
- [ ] Use MongoDB Atlas or dedicated MongoDB instance
- [ ] Use Redis Cloud or ElastiCache
- [ ] Configure AWS S3 or compatible storage for uploads
- [ ] Set up Stripe for payments
- [ ] Configure SMTP for transactional emails
- [ ] Enable HTTPS via Certbot / Nginx
- [ ] Set `NODE_ENV=production`
- [ ] Configure rate limiting appropriately
- [ ] Set up log rotation for `/backend/logs/`
- [ ] Monitor GPU utilization and queue depth

---

*Questions? Open an issue or check README.md for full documentation.*
