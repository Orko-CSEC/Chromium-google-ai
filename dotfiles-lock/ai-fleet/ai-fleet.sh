# === HERMES & OLLAMA MULTI-TIER AI FLEET (ROLE-SPECIFIC COMMANDS) ===
export PATH="$HOME/.local/bin:/usr/local/bin:$PATH"

# 1. student_coder & hermes_curator -> qwen3.5:4b (Fast shell/Python code, CLI fixes & trajectory curation)
coder()   { ollama run qwen3.5:4b "You are a concise Arch Linux/Python/bash engineer. Output clean runnable code only. Task: $*"; }
fixcmd()  { local last_cmd; last_cmd=$(fc -ln -1); ollama run qwen3.5:4b "Fix this failed Arch Linux bash command and give only the corrected command: $last_cmd"; }
hl()      { set -a; [ -f "$HOME/.hermes/.env" ] && source "$HOME/.hermes/.env"; set +a; hermes chat -q "$*"; }
curate()  { "$HOME/.dev/venv-qlora/bin/python" "$HOME/.dev/extract_and_grade.py"; }

# 2. student_comm -> gemma4:latest (Academic prose, structured writing, editing & Zotero/LaTeX synthesis)
draft()   { ollama run gemma4:latest "Draft clear, rigorous academic/technical prose for: $*"; }
polish()  { [ -f "$1" ] && ollama run gemma4:latest "Line-edit and tighten the prose in this text while preserving all citations and meaning:\n\n$(cat "$1")" || echo "Usage: polish <file>"; }
citetbl() { [ -f "$1" ] && ollama run gemma4:latest "Extract key claims, methods, and findings into a structured Markdown table:\n\n$(cat "$1")" || echo "Usage: citetbl <file>"; }

# 3. local_master -> deepseek-r1:8b (Step-by-step chain-of-thought reasoning & multi-file diff auditing)
reason()  { ollama run deepseek-r1:8b "Think step-by-step and solve rigorously: $*"; }
auditdiff() { git diff --cached | ollama run deepseek-r1:8b "Audit this staged git diff for logic bugs, security flaws, and regressions:"; }

# 4. top_teacher -> qwen3.5:35b-a3b (Heavy MoE architecture planning, cross-doc synthesis & Day 11+ sole teacher)
teacher() { ollama run qwen3.5:35b-a3b "Act as Senior Principal Architect. Provide an exact, verified plan for: $*"; }
synthdir(){ [ -d "$1" ] && head -n 120 "$1"/*.md 2>/dev/null | ollama run qwen3.5:35b-a3b "Synthesize patterns, contradictions, and actionable fixes across these files:" || echo "Usage: synthdir <dir>"; }

# 5. Fleet Ops, Evolution & Kernel Control
alias evolve='"$HOME/.dev/evolve_student.sh"'
alias aistat='/usr/local/bin/ai-telemetry'
alias hdesk='/usr/local/bin/hermes-desktop &'
alias kexec='sudo /usr/local/bin/hermes-kernel-exec'
alias fleet-board='pkill -f "conky.*ai-fleet.conf" 2>/dev/null || true; conky -c "$HOME/.config/conky/ai-fleet.conf" -d'
