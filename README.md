# BCS & PSC Master Agent

Offline-first, student-friendly desktop preparation system for **BCS Preliminary (200 Marks)**, **BCS Written (900 Marks)**, and **PSC / Govt Job** non-technical exams—built for university students balancing classes, CTs, and labs.

---

## Key Features

- **6-Day Micro-Study Engine:** Splits large topics (e.g., সমাস, Verb & Tense, শতকরা, সংবিধান, জাতিসংঘ) into 6 daily parts across **6 weeks (36 days, 174 study items)** so you progress in all subjects simultaneously without burnout.
- **Full Syllabus Tracker (`200 + 900`):** Covers all **10 Preliminary subjects (72 official topics)** and **6 Written papers (24 modules)** with chapter completion tracking.
- **Exam Center (`-0.50` Negative Marking):**
  - **142+ MCQs** with explanations for **all 4 options (`ক, খ, গ, ঘ`)**, why the correct answer is right, and memory tricks.
  - Supports **Daily Micro-Exams**, **Friday/Saturday Weekly Exams**, **Monthly Mega Mocks**, **Agent Recovery Quizzes**, and **Custom MCQ Creation**.
  - Toggleable **⚡ Instant Check Mode** (immediate 4-option explanation after each click) or **Standard Exam Mode** (full review after submit).
- **Written Lab (`900 Marks`) + Handwritten Photo Evaluator:**
  - Includes **18 high-yield Written questions** with grading rubrics & model answers + custom question input.
  - Upload handwritten answer photos (`JPG`/`PNG`/`WEBP`) and/or typed text, then grade and generate revision notes via:
    1. **Gemini Interactions API** (`gemini-3.8-flash` / `gemini-4-hydrogen` with your own API key in Settings)
    2. **Free Chat Prompt Export** (1-click examiner prompt + local image path for Antigravity or Gemini web chat)
    3. **Offline Rubric & Keyword Self-Check**
- **AI Mentor & Online Intel Sync:** Tracks readiness score (`/200`), weak subjects, mistake notebook, Windows desktop reminders, and live BCS/PSC news RSS sync.
- **Student Schedule Modes:** Switch anytime between **Regular Week (90 min/day)**, **CT/Lab Week (45 min/day)**, and **Semester Final (20 min/day)**.

---

## Preliminary Subjects Covered (200 Marks)

| Subject | Marks |
|---|---:|
| বাংলা ভাষা ও সাহিত্য | 30 |
| English Language & Literature | 30 |
| বাংলাদেশ বিষয়াবলি | 25 |
| আন্তর্জাতিক বিষয়াবলি | 25 |
| গাণিতিক যুক্তি | 20 |
| সাধারণ বিজ্ঞান | 15 |
| কম্পিউটার ও তথ্যপ্রযুক্তি | 15 |
| মানসিক দক্ষতা | 15 |
| নৈতিকতা, মূল্যবোধ ও সুশাসন | 15 |
| ভূগোল, পরিবেশ ও দুর্যোগ ব্যবস্থাপনা | 10 |

---

## Quick Start (Windows)

**Requirements:** Python 3.10+ (uses Python standard library only—no `pip install` needed).

1. Clone the repository:
   ```bat
   git clone https://github.com/shaidur-71/bcs-master-agent.git
   cd bcs-master-agent
   ```
2. Launch as a standalone desktop window (Edge/Chrome `--app=` mode):
   - Double-click **`Launch_BCS_Master.vbs`** (or **`Launch_BCS_Master.bat`**)
   - Or run directly via terminal:
     ```bat
     python app.py
     ```
     Then open `http://127.0.0.1:8765` in your browser.

---

## Project Structure

- `app.py` — Local HTTP server (`127.0.0.1`), SQLite persistence, MCQ/Written APIs, Gemini evaluator
- `agent_engine.py` — Readiness scoring, weak-subject recommendations, RSS intel sync, desktop notifications
- `launcher.py` / `Launch_BCS_Master.vbs` — Standalone desktop window launcher
- `data/` — Preli & Written syllabus, 6-week micro-curriculum, 142 MCQs, 18 Written prompts, book & pattern guides
- `web/` — Single-page HTML/CSS/JS interface

## Privacy & Security

- Runs strictly on `127.0.0.1` (localhost only).
- `.gitignore` excludes your personal SQLite database (`bcs_master.db`), optional Gemini API key (`app_settings`), and uploaded handwritten answer photos (`written_submissions/`).
