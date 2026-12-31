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

## Hermes Agent & Claude Desktop Fixes (2026-12-30)
- **Workspace & Session CWD:** Created `/mnt/work/ai-workspace` (`Orko:Orko`) to match `terminal.cwd` in `/home/Orko/.hermes/config.yaml`, resolving `TERMINAL_CWD does not exist` and `session.create` failures.
- **Gateway & Relay:** Removed stale update lock, patched `/home/Orko/.hermes/hermes-agent/agent/relay_runtime.py` (backed up to `/home/Orko/.hermes/backups/local-patches-20261230.patch`), raised per-task step limit to `200`, and enabled context compaction progress notices.
- **Model & Reasoning Config:** Set `model.default: qwen2.5:14b` (`65536` context) and `reasoning_effort: none` in `/home/Orko/.hermes/config.yaml` (preserving `qwen2.5-coder-7b-orko-tuned:latest`'s raw `TEMPLATE {{ .Prompt }}` for `~/.dev` error-repair distillation).
- **Claude Desktop MCP:** Installed `@anthropic-ai/claude-code` and `@modelcontextprotocol/server-filesystem` via `pnpm`, and wired `filesystem` MCP in `/home/Orko/.config/Claude/claude_desktop_config.json` for `/home/Orko/.hermes`, `/opt/hermes-desktop`, `/home/Orko/.config/Hermes`, and `/mnt/work/ai-workspace`.
- **Tools:** Installed `ripgrep` (`rg`) via `pacman`.

## 2026-12-31 Crash Post-Mortem, Dual-GPU 64K YaRN & /mnt/work Repair
- **12:31 Crash Fix:** Aligned `OPENAI_BASE_URL=http://127.0.0.1:8080/v1` in `~/.hermes/.env`, set `destructive_slash_confirm: true` and `threshold: 0.65` in `~/.hermes/config.yaml`, and added the **Strict Process & Port Safety Mandate** to `~/.hermes/SOUL.md` and `~/.hermes/memories/MEMORY.md`.
- **Dual-GPU 64K YaRN (`llama-server.service`):** Pooled Tesla P4 (`0000:04:00.0`, `3327 MiB`) + RTX 2060 SUPER (`0000:07:00.0`, `4098 MiB`) via `--main-gpu 1 --tensor-split 0.48,0.52 --ctx-size 65536 --rope-scaling yarn --rope-scale 2.0 --yarn-orig-ctx 32768` (`n_ctx_slot = 65536`).
- **`/mnt/work` Repair:** Cleared NTFS dirty bit + repaired `$MFTMirr` record 3 via `ntfsfix -d /dev/nvme1n1p1`, pinned `UUID=01DD90D776558F30` in `/etc/fstab`, merged stranded files, and verified `hermes-joint-sync.service`.

## 2026-12-31 PSU Transient Immunity, CUDA 12.6 QLoRA & Pacman/Yay Lock
- **PSU 12V Transient Immunity (`gpu-power-cap.service` + `llama-server.service`):**
  - Locked GPU VRM graphics clocks (`nvidia-smi -i 0000:07:00.0 -lgc 300,1470` on RTX 2060 SUPER @ `125W`, `nvidia-smi -i 0000:04:00.0 -lgc 300,1114` on Tesla P4 @ `60W`) and disabled Ryzen 5 3600X boost (`echo 0 > /sys/devices/system/cpu/cpufreq/boost`).
  - Tuned `llama-server.service` prefill micro-batching to `--batch-size 512 --ubatch-size 128` alongside `--tensor-split 0.48,0.52` and `65536` YaRN context, eliminating 12V rail OCP trips during heavy prompt prefills.
- **CUDA 12.6 QLoRA & Storage:**
  - Relocated `torch-cu12` (`2.14.1+cu126`, `sm_61`+`sm_75` safe) to `/mnt/nvme1/venvs/torch-cu12`, removed CUDA 13.2 `.venv`, and patched `/mnt/work/ai-workspace/train.py` with `use_kernels=False`, `dtype=torch.float16`, `fp16=True`, `bf16=False`, `os.nice(10)`, and `OMP_NUM_THREADS=6`.
- **Pacman & Yay Freeze (`/etc/pacman.conf`, `chattr +i`):**
  - Pinned `cuda`, `cuda-12.9`, `cuda-tools`, `cudnn`, `nccl`, `gcc14`, `gcc14-libs`, and all `nvidia-580xx*` / `nvidia*` / `opencl-nvidia*` packages in `IgnorePkg` and `HoldPkg` to prevent any CUDA 13+ or unverified driver upgrades.
