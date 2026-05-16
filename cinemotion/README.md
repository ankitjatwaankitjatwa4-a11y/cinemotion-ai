# 🎬 CineMotion AI

> Premium Cinematic AI Motion Control Platform — Image-to-Video & Video-to-Video Generation

![CineMotion AI](https://img.shields.io/badge/CineMotion-AI%20Powered-e8c547?style=for-the-badge)
![Node.js](https://img.shields.io/badge/Node.js-20+-339933?style=flat-square&logo=node.js)
![React](https://img.shields.io/badge/React-18-61DAFB?style=flat-square&logo=react)
![Python](https://img.shields.io/badge/Python-3.11-3776AB?style=flat-square&logo=python)
![Docker](https://img.shields.io/badge/Docker-Ready-2496ED?style=flat-square&logo=docker)

---

## ✨ Features

- **Image → Video** — Animate any static image with cinematic motion
- **Video → Video** — Re-style, transform, and enhance existing footage
- **Multi-Reference** — Character-consistent generation across frames
- **8 Camera Motions** — Pan, Tilt, Zoom, Dolly, Orbit, Shake, Crane, Roll
- **9 Animation Presets** — Walk, Dance, Run, Talk, Fly, Action, Romantic, Horror, Explode
- **8 Style Presets** — Cinematic, Realistic, Hyper Real, Anime, 3D, Cartoon, Sci-Fi, Fantasy
- **Advanced AI Controls** — CFG scale, seed, physics realism, temporal coherence
- **Timeline Editor** — Keyframe animation, motion curves, scrubbing
- **Before/After Comparison** — Draggable split-view slider
- **REST API + WebSocket** — Full programmatic access with real-time progress
- **GPU Acceleration** — CUDA-ready pipeline with batch processing
- **Pro Dashboard** — Usage analytics, project management, credit tracking

---

## 🏗 Architecture

```
cinemotion/
├── frontend/          # React 18 + Vite + TailwindCSS + Framer Motion
├── backend/           # Node.js + Express + Socket.IO + Bull queue
├── ai-service/        # Python + FastAPI + PyTorch AI pipeline
├── nginx/             # Reverse proxy config
├── docs/              # API docs, database schema
└── docker-compose.yml # Full stack orchestration
```

---

## 🚀 Quick Start (Local Development)

### Prerequisites
- Node.js 20+
- Python 3.11+
- MongoDB (optional — app runs without it)
- Redis (optional — queue features require it)
- NVIDIA GPU + CUDA 12.1 (optional — CPU fallback available)

### 1. Clone & Configure

```bash
git clone https://github.com/your-org/cinemotion-ai.git
cd cinemotion-ai
cp .env.example .env
# Edit .env with your settings
```

### 2. Install All Dependencies

```bash
# Root
npm install

# Frontend
cd frontend && npm install && cd ..

# Backend
cd backend && npm install && cd ..

# AI Service
cd ai-service
pip install -r requirements.txt
cd ..
```

### 3. Start Development Servers

```bash
# Option A: Run all services at once
npm run dev

# Option B: Run individually (separate terminals)
cd frontend  && npm run dev     # → http://localhost:3000
cd backend   && npm run dev     # → http://localhost:5000
cd ai-service && uvicorn src.main:app --reload --port 8000
```

### 4. Open the App

Visit **http://localhost:3000** and click **"Try Demo — No Account Needed"** to start immediately.

---

## 🐳 Docker Deployment

```bash
# Build and start all services
docker-compose up -d --build

# View logs
docker-compose logs -f backend

# Stop
docker-compose down
```

GPU support (requires nvidia-docker):
```bash
docker-compose up -d ai-service  # GPU worker only
```

---

## ☁️ Production Deployment

### Environment Variables (Production)

```bash
# .env (backend)
NODE_ENV=production
JWT_SECRET=<64-char-random-string>
MONGODB_URI=mongodb+srv://user:pass@cluster.mongodb.net/cinemotion
REDIS_URL=rediss://user:pass@redis-host:6380
AWS_ACCESS_KEY_ID=...
AWS_SECRET_ACCESS_KEY=...
S3_BUCKET=cinemotion-uploads-prod
STRIPE_SECRET_KEY=sk_live_...
```

### Recommended Stack
| Service     | Provider                              |
|-------------|---------------------------------------|
| Frontend    | Vercel / Cloudflare Pages             |
| Backend API | Railway / Render / AWS ECS            |
| AI Service  | RunPod / Lambda Labs / AWS EC2 (GPU)  |
| Database    | MongoDB Atlas                         |
| Cache/Queue | Upstash Redis                         |
| Storage     | AWS S3 + CloudFront CDN               |
| Payments    | Stripe                                |

### Deploy Frontend to Vercel
```bash
cd frontend
npx vercel --prod
```

### Deploy Backend to Railway
```bash
railway login
railway link
railway up
```

---

## 🎮 Usage Guide

### Generating Your First Video

1. **Upload** — Drag & drop an image or video into the left panel
2. **Choose Mode** — Image→Video, Video→Video, Multi-Ref, or Depth Map
3. **Set Camera** — Select camera motions (Pan, Tilt, Orbit, etc.)
4. **Adjust Controls** — Motion Intensity, Creativity, Consistency sliders
5. **Pick Style** — Cinematic, Realistic, Anime, etc.
6. **Write Prompt** — Describe the motion and atmosphere
7. **Click Generate** — Watch real-time progress in the right panel

### API Quick Start

```js
// JavaScript SDK example
const response = await fetch('http://localhost:5000/api/generate', {
  method: 'POST',
  headers: {
    'Authorization': 'Bearer YOUR_TOKEN',
    'Content-Type': 'application/json'
  },
  body: JSON.stringify({
    input_url: '/uploads/portrait.jpg',
    input_type: 'image',
    prompt: 'cinematic slow dolly, golden hour light',
    duration: 10,
    resolution: '1080p',
    fps: 24,
    style: 'realistic',
    camera: { type: 'dolly', speed: 0.3 }
  })
})

const { job_id } = await response.json()

// Poll for completion
const status = await fetch(`/api/generate/status/${job_id}`, {
  headers: { 'Authorization': 'Bearer YOUR_TOKEN' }
}).then(r => r.json())
```

```python
# Python example
import requests

r = requests.post('http://localhost:5000/api/generate',
  headers={'Authorization': 'Bearer YOUR_TOKEN'},
  json={
    'input_url': '/uploads/scene.jpg',
    'prompt': 'cinematic orbit, anamorphic lens flares',
    'duration': 10, 'resolution': '4K', 'style': 'cinematic'
  }
)
job_id = r.json()['job_id']
```

---

## 🔌 Wiring Real AI Models

The AI pipeline in `ai-service/src/main.py` has production-ready stubs for every stage. To activate real generation:

### Stable Video Diffusion (Image → Video)
```python
from diffusers import StableVideoDiffusionPipeline
import torch

pipe = StableVideoDiffusionPipeline.from_pretrained(
    "stabilityai/stable-video-diffusion-img2vid-xt",
    torch_dtype=torch.float16, variant="fp16"
)
pipe.enable_model_cpu_offload()
pipe.unet.enable_forward_chunking()
```

### AnimateDiff (Text → Video)
```python
from diffusers import AnimateDiffPipeline, MotionAdapter

adapter = MotionAdapter.from_pretrained("guoyww/animatediff-motion-adapter-v1-5-2")
pipe = AnimateDiffPipeline.from_pretrained("emilianJR/epiCRealism", motion_adapter=adapter)
```

### RAFT Optical Flow
```python
# pip install torchvision
from torchvision.models.optical_flow import raft_large
model = raft_large(pretrained=True)
```

### Real-ESRGAN Upscaling
```python
# pip install realesrgan
from realesrgan import RealESRGANer
upsampler = RealESRGANer(scale=4, model_path="weights/RealESRGAN_x4plus.pth")
```

---

## 📁 Project Structure

```
frontend/src/
├── components/
│   ├── layout/         Navbar, AuthPage, Dashboard
│   ├── studio/         Studio, LeftSidebar, CanvasArea, RightPanel
│   ├── gallery/        Gallery
│   ├── compare/        Compare (before/after slider)
│   └── api/            ApiDocs
├── store/
│   ├── generationStore.js   Zustand — all generation state
│   └── authStore.js         Zustand — auth + user
└── styles/
    └── globals.css     CSS custom properties + Tailwind

backend/src/
├── routes/
│   ├── auth.js         JWT auth (register/login/me)
│   ├── generate.js     Job management (create/status/download/cancel)
│   ├── upload.js       File uploads (multer + S3)
│   ├── projects.js     Project CRUD
│   ├── webhooks.js     Stripe + GPU worker callbacks
│   └── admin.js        Admin stats
├── workers/
│   └── queueWorker.js  Bull queue + job simulation
├── config/
│   ├── database.js     MongoDB connection
│   └── redis.js        Redis connection
└── utils/
    └── logger.js       Winston logger

ai-service/src/
└── main.py             FastAPI + all pipeline stages (10 AI stages)
```

---

## 🧩 Adding New Features

### Add a new camera motion
1. Add to `CAMERA_MOTIONS` array in `frontend/src/components/studio/LeftSidebar.jsx`
2. Handle in `apply_camera_motion()` in `ai-service/src/main.py`

### Add a new style preset
1. Add to `STYLE_PRESETS` array in `LeftSidebar.jsx`
2. Map to a LoRA/checkpoint in `load_models()` in `main.py`

### Add a subscription plan
1. Create product in Stripe dashboard
2. Add price ID to `.env`
3. Update `webhookRouter` to handle `customer.subscription.updated`

---

## 📊 Credit System

| Action                    | Credits |
|---------------------------|---------|
| 720p · 5s                 | 50      |
| 1080p · 10s               | 200     |
| 4K · 30s                  | 1,800   |
| Face lock (per job)       | +20%    |
| AI upscaling (per job)    | +30%    |

### Plans
| Plan       | Monthly Credits | Price   |
|------------|-----------------|---------|
| Free       | 1,000           | $0      |
| Pro        | 5,000           | $29/mo  |
| Enterprise | 50,000          | $199/mo |

---

## 🛡 Security

- JWT authentication with 7-day expiry
- Bcrypt password hashing (12 rounds)
- Rate limiting per IP and per user
- Multer file validation (type + size)
- Helmet.js HTTP security headers
- CORS restricted to client origin
- Input validation with express-validator
- API keys stored hashed in DB
- Stripe webhook signature verification

---

## 📄 License

MIT License — see LICENSE file.

---

## 🙏 Credits

Built with:
- [Stable Video Diffusion](https://stability.ai/stable-video) by Stability AI
- [AnimateDiff](https://animatediff.github.io/) by Guo et al.
- [RAFT](https://github.com/princeton-vl/RAFT) optical flow
- [Real-ESRGAN](https://github.com/xinntao/Real-ESRGAN) upscaling
- [Diffusers](https://github.com/huggingface/diffusers) by HuggingFace
