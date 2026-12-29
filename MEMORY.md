# SYSTEM & ENGINEERING RULES (READ FIRST)
- **Audit First, Never Trial-and-Error:** Run a fast (<2s) read-only pre-flight audit of all failure modes, conflicts, permissions, and exact paths before any long command (`mkarchiso`, `pacman`, `rsync`).
- **Explicit Paths Under `sudo`:** Never use `Path.home()` or `~` inside `sudo`; always pass `"$HOME"` or `/home/Orko`.
- **Shell & Formatting:** Always target `bash` on Linux. Split code into small, numbered, self-contained parts (Part 1 first, wait for `next`).
- **Arch Linux Boot & Audio:**
  - Working UKI: `/boot/efi/EFI/arch-baremetal/arch-linux.efi` (`Boot0000`, `root=UUID=6351dc73-7c4f-41a4-a6b3-ef237d22685c rw nvidia-drm.modeset=1`).
  - Audio DAC: MOONDROP Dawn 3.5 (`alsa_output.usb-MOONDROP_Dawn_3.5_Dawn_3.5-00.analog-stereo`); HDA NVidia (`05:00.1`) disabled.
  - ISO Build Profile: `/home/Orko/archiso-snap` -> `/home/Orko/archiso-out`.

## Hermes Local Student–Cloud Teacher Evolution Architecture
- **Hardware:** 8 GB VRAM GPU (Tesla P4; 4-bit QLoRA + tight KV-cache) + 64 GB system RAM (CPU/RAM offload & `/dev/shm` GGUF merge).
- **Model Roles (`~/.dev/config.json`):**
  - `student_coder`: `qwen3.5:4b` (`num_ctx: 16384`, `keep_alive: "-1"`)
  - `student_comm`: `gemma4:latest`
  - `hermes_curator`: `qwen3.5:4b`
  - `local_master`: `deepseek-r1-0528-qwen3-8b:latest`
  - `top_teacher`: `qwen3.5:35b-a3b`
- **Supervisors & Escalation Chain:**
  1. `deepseek-r1-0528-qwen3-8b:latest` (Local Master)
  2. `qwen3.5:35b-a3b` (Top Teacher — sole cloud/top teacher + failsafes Day 11+)
  3. `groq:openai/gpt-oss-120b` (100,000 token budget)
  4. `online:gemini-3.5-flash-lite` (250,000 token budget)
  5. `openrouter:openrouter/free` (200,000 token budget)
- **10-Day Bootstrap Schedule (`~/.dev/bootstrap.json`, started `2026-12-28`):**
  - **Days 1–10:** Cloud supervises and evolves all models (priority `qwen3.5:4b` & `gemma4:latest`).
  - **Day 11+:** Cloud restricted to Top Teacher (`qwen3.5:35b-a3b`) + failsafes.
