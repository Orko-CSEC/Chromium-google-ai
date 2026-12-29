# SYSTEM & ENGINEERING RULES (READ FIRST)
- **Audit First, Never Trial-and-Error:** Run a fast (<2s) read-only pre-flight audit of all failure modes, conflicts, permissions, and exact paths before any long command (`mkarchiso`, `pacman`, `rsync`).
- **Explicit Paths Under `sudo`:** Never use `Path.home()` or `~` inside `sudo`; always pass `"$HOME"` or `/home/Orko`.
- **Shell & Formatting:** Always target `bash` on Linux. Split code into small, numbered, self-contained parts (Part 1 first, wait for `next`).
- **Arch Linux Boot & Audio:**
  - Working UKI: `/boot/efi/EFI/arch-baremetal/arch-linux.efi` (`Boot0000`, `root=UUID=6351dc73-7c4f-41a4-a6b3-ef237d22685c rw nvidia-drm.modeset=1`).
  - Audio DAC: MOONDROP Dawn 3.5 (`alsa_output.usb-MOONDROP_Dawn_3.5_Dawn_3.5-00.analog-stereo`); HDA NVidia (`05:00.1`) disabled.
  - ISO Build Profile: `/home/Orko/archiso-snap` -> `/home/Orko/archiso-out`.
