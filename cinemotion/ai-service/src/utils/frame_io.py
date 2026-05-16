"""
Frame I/O utilities for the CineMotion AI pipeline.
Handles reading/writing frames, video extraction, and batch processing.
"""

import os
import logging
import subprocess
from pathlib import Path
from typing import List, Optional, Tuple, Generator
import numpy as np

logger = logging.getLogger(__name__)

FFMPEG = os.getenv("FFMPEG_PATH", "ffmpeg")
FFPROBE = os.getenv("FFPROBE_PATH", "ffprobe")


def video_info(video_path: str) -> dict:
    """Get video metadata using ffprobe."""
    cmd = [
        FFPROBE, "-v", "quiet", "-print_format", "json",
        "-show_streams", "-show_format", video_path,
    ]
    try:
        import json
        result = subprocess.run(cmd, capture_output=True, text=True, timeout=30)
        data = json.loads(result.stdout)
        video_stream = next(
            (s for s in data.get("streams", []) if s["codec_type"] == "video"), {}
        )
        return {
            "width": int(video_stream.get("width", 0)),
            "height": int(video_stream.get("height", 0)),
            "fps": eval(video_stream.get("r_frame_rate", "24/1")),
            "duration": float(data.get("format", {}).get("duration", 0)),
            "nb_frames": int(video_stream.get("nb_frames", 0)),
            "codec": video_stream.get("codec_name", "unknown"),
        }
    except Exception as e:
        logger.warning(f"ffprobe failed: {e}")
        return {}


def extract_frames(
    video_path: str,
    output_dir: str,
    fps: Optional[int] = None,
    max_frames: Optional[int] = None,
    start_time: float = 0.0,
    duration: Optional[float] = None,
) -> List[str]:
    """
    Extract frames from video using ffmpeg.
    Returns list of frame file paths sorted by index.
    """
    out = Path(output_dir)
    out.mkdir(parents=True, exist_ok=True)

    cmd = [FFMPEG, "-y"]
    if start_time > 0:
        cmd += ["-ss", str(start_time)]
    cmd += ["-i", video_path]
    if duration:
        cmd += ["-t", str(duration)]
    if fps:
        cmd += ["-vf", f"fps={fps}"]
    if max_frames:
        cmd += ["-frames:v", str(max_frames)]
    cmd += [str(out / "frame_%05d.png"), "-hide_banner", "-loglevel", "error"]

    try:
        subprocess.run(cmd, check=True, timeout=120)
    except (subprocess.CalledProcessError, FileNotFoundError) as e:
        logger.warning(f"ffmpeg frame extraction failed: {e}")
        return []

    frames = sorted(out.glob("frame_*.png"))
    logger.info(f"Extracted {len(frames)} frames from {video_path}")
    return [str(f) for f in frames]


def load_frame(path: str) -> Optional[np.ndarray]:
    """Load a single frame as numpy array (H, W, 3) uint8 RGB."""
    try:
        from PIL import Image
        img = Image.open(path).convert("RGB")
        return np.array(img)
    except ImportError:
        pass
    try:
        import cv2
        img = cv2.imread(path)
        return cv2.cvtColor(img, cv2.COLOR_BGR2RGB)
    except ImportError:
        pass
    logger.error("Neither Pillow nor OpenCV available to load frames")
    return None


def save_frame(frame: np.ndarray, path: str, quality: int = 95):
    """Save a numpy frame (H, W, 3) uint8 to PNG/JPEG."""
    try:
        from PIL import Image
        Image.fromarray(frame).save(path, quality=quality)
        return
    except ImportError:
        pass
    try:
        import cv2
        bgr = cv2.cvtColor(frame, cv2.COLOR_RGB2BGR)
        cv2.imwrite(path, bgr, [cv2.IMWRITE_JPEG_QUALITY, quality])
    except ImportError:
        logger.error("Cannot save frame — no image library available")


def load_frames_batch(paths: List[str]) -> List[np.ndarray]:
    """Load a batch of frame paths as numpy arrays."""
    frames = []
    for p in paths:
        f = load_frame(p)
        if f is not None:
            frames.append(f)
    return frames


def save_frames(frames: List[np.ndarray], output_dir: str) -> List[str]:
    """Save a list of frames to output_dir as frame_00001.png, ..."""
    out = Path(output_dir)
    out.mkdir(parents=True, exist_ok=True)
    paths = []
    for i, frame in enumerate(frames):
        p = str(out / f"frame_{i + 1:05d}.png")
        save_frame(frame, p)
        paths.append(p)
    logger.info(f"Saved {len(paths)} frames to {output_dir}")
    return paths


def encode_video(
    frames_dir: str,
    output_path: str,
    fps: int = 24,
    codec: str = "libx265",
    crf: int = 18,
    preset: str = "medium",
    audio_path: Optional[str] = None,
    resolution: Optional[Tuple[int, int]] = None,
) -> bool:
    """
    Encode frame directory to MP4 using ffmpeg H.265.
    frames_dir must contain frame_00001.png, frame_00002.png, ...
    """
    cmd = [
        FFMPEG, "-y",
        "-framerate", str(fps),
        "-i", str(Path(frames_dir) / "frame_%05d.png"),
    ]

    vf_filters = []
    if resolution:
        vf_filters.append(f"scale={resolution[0]}:{resolution[1]}")

    if vf_filters:
        cmd += ["-vf", ",".join(vf_filters)]

    cmd += [
        "-c:v", codec,
        "-crf", str(crf),
        "-preset", preset,
        "-pix_fmt", "yuv420p",
        "-movflags", "+faststart",
    ]

    if audio_path:
        cmd += ["-i", audio_path, "-c:a", "aac", "-b:a", "192k", "-shortest"]

    cmd += [output_path, "-hide_banner", "-loglevel", "error"]

    try:
        subprocess.run(cmd, check=True, timeout=600)
        size_mb = Path(output_path).stat().st_size / 1024 / 1024
        logger.info(f"Video encoded: {output_path} ({size_mb:.1f}MB)")
        return True
    except FileNotFoundError:
        logger.warning("ffmpeg not found — video encoding skipped")
        # Create empty placeholder
        Path(output_path).write_text(f"[placeholder:{output_path}]")
        return False
    except subprocess.CalledProcessError as e:
        logger.error(f"ffmpeg encode failed: {e}")
        return False
    except subprocess.TimeoutExpired:
        logger.error("ffmpeg encode timed out")
        return False


def load_image(path: str, target_size: Optional[Tuple[int, int]] = None) -> Optional[np.ndarray]:
    """Load an image file as numpy array, optionally resizing."""
    try:
        from PIL import Image
        img = Image.open(path).convert("RGB")
        if target_size:
            img = img.resize(target_size, Image.LANCZOS)
        return np.array(img)
    except ImportError:
        try:
            import cv2
            img = cv2.imread(path)
            img = cv2.cvtColor(img, cv2.COLOR_BGR2RGB)
            if target_size:
                img = cv2.resize(img, target_size)
            return img
        except ImportError:
            logger.error("Cannot load image — no library available")
            return None


def resize_to_target(
    frame: np.ndarray,
    resolution: str = "1080p",
) -> np.ndarray:
    """Resize frame to target resolution string."""
    targets = {
        "720p": (1280, 720),
        "1080p": (1920, 1080),
        "4K": (3840, 2160),
    }
    w, h = targets.get(resolution, (1920, 1080))
    try:
        from PIL import Image
        pil = Image.fromarray(frame)
        return np.array(pil.resize((w, h), Image.LANCZOS))
    except ImportError:
        try:
            import cv2
            return cv2.resize(frame, (w, h), interpolation=cv2.INTER_LANCZOS4)
        except ImportError:
            return frame
