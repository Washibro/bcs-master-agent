const state = {
  data: null,
  currentView: "dashboard",
  selectedWeek: 1,
  selectedDay: 1,
  activeExam: null,
  instantCheckEnabled: false,
  patternTab: "preli",
  tricksFilter: "All",
  studyFilterImp: "All",
  intelCategory: "All",
  syncingOnline: false,
  writtenSubject: "All",
  writtenSelectedId: null,
  writtenUseCustom: false,
  writtenUploadDataUrl: "",
  writtenUploadFilename: "",
  writtenTypedAnswer: "",
  writtenSubmitting: false,
  writtenLastChatPrompt: "",
  writtenLastImagePath: "",
  writtenLastError: "",
};

const VIEW_META = {
  dashboard: {
    title: "Dashboard & Agent Command Center",
    subtitle: "এজেন্ট আপনার প্রতিটি বিষয়ের অগ্রগতি, দুর্বলতা, রিমাইন্ডার এবং দৈনিক অনলাইন আপডেট পরিচালনা করছে।",
  },
  agent: {
    title: "AI Mentor Agent — Progress, Weaknesses & Reminders",
    subtitle: "কোন বিষয়ে কত % পড়া হয়েছে, কোথায় Accuracy কম এবং এখন কী করা দরকার তার পূর্ণ অ্যানালাইসিস।",
  },
  intel: {
    title: "Online Daily Sync — Current Affairs, Circulars, Books & Strategy",
    subtitle: "প্রতিদিন অনলাইন থেকে নতুন বিসিএস তথ্য, বই, স্ট্র্যাটেজি ও সার্কুলার স্বয়ংক্রিয়ভাবে যুক্ত করুন।",
  },
  study: {
    title: "6-Day Micro-Study Engine (All 10 Subjects)",
    subtitle: "সপ্তাহ ১–৬ জুড়ে ১০টি প্রিলি বিষয় ও লিখিত ফাউন্ডেশন প্রতিদিন ছোট ছোট অংশে ভাগ করে পড়া।",
  },
  syllabus: {
    title: "Full BCS Syllabus Tracker — Preli (200 / 10 Subjects) & Written (900)",
    subtitle: "সম্পূর্ণ অফিশিয়াল প্রিলি ১০টি বিষয় ও লিখিত ৯০০ নম্বরের প্রতিটি অধ্যায় টিক দিয়ে অগ্রগতি ট্র্যাক করুন।",
  },
  exam: {
    title: "Exam Center (Daily, Weekly Fri/Sat & Monthly Mega)",
    subtitle: "বিসিএস প্রিলি নিয়মে (-০.৫০ নেগেটিভ মার্কিং) পরীক্ষা দিন এবং প্রতিটি প্রশ্নের ৪টি অপশনের ব্যাখ্যা দেখুন।",
  },
  written: {
    title: "Written Lab (900 Marks) — Photo Evaluator & Examiner Notes",
    subtitle: "লিখিত প্রশ্নের উত্তর খাতায় লিখে ছবি আপলোড করুন অথবা টাইপ করুন — Gemini API, Antigravity চ্যাট বা অফলাইন রুব্রিকে মার্কিং, ভুল শনাক্ত ও নোটস পান।",
  },
  mistakes: {
    title: "Mistake Notebook (ভুল প্রশ্ন ব্যাংক)",
    subtitle: "শুক্র/শনিবার রিক্যাপের আগে আপনার ভুল করা প্রশ্নগুলোর ৪-অপশন ব্যাখ্যা রিভিশন দিন এবং Re-Test দিন।",
  },
  patterns: {
    title: "BCS & PSC Blueprint + Question Maker's Pattern",
    subtitle: "৫০তম বিসিএস ২০০ নম্বর প্রিলি, ৯০০ নম্বর লিখিত এবং প্রশ্নকর্তা কোথায় ফাঁদ পাতেন তার পূর্ণ বিশ্লেষণ।",
  },
  books: {
    title: "Book Hub (অগ্রদূত, MP3, প্রফেসরস, উত্তরণ, খাইরুলস ও NCTB)",
    subtitle: "কোন বিষয়ের জন্য কোন বইয়ের কোন অংশ পড়বেন এবং অধ্যায়ভিত্তিক অগ্রগতি ট্র্যাক করুন।",
  },
  tricks: {
    title: "Memory Tricks Vault & Personal Short Notes",
    subtitle: "ছন্দে ও সূত্রে মনে রাখার শর্টকাট + আপনার নিজের পড়া নোট সংরক্ষণ করুন।",
  },
};

function escapeHtml(str) {
  if (str === null || str === undefined) return "";
  return String(str)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

function showToast(msg) {
  const el = document.getElementById("toast");
  el.textContent = msg;
  el.classList.remove("hidden");
  clearTimeout(el._t);
  el._t = setTimeout(() => el.classList.add("hidden"), 3000);
}

function impBadge(imp) {
  if (imp === "Most Important") return `<span class="badge badge-most">Most Important</span>`;
  if (imp === "Important") return `<span class="badge badge-imp">Important</span>`;
  return `<span class="badge badge-rel">Relevant</span>`;
}

function statusBadge(st) {
  if (st === "Strong") return `<span class="badge badge-ok">Strong</span>`;
  if (st === "Needs Focus") return `<span class="badge badge-most">Needs Focus</span>`;
  if (st === "In Progress") return `<span class="badge badge-imp">In Progress</span>`;
  return `<span class="badge badge-rel">${escapeHtml(st)}</span>`;
}

async function apiGet(url) {
  const res = await fetch(url);
  return res.json();
}

async function apiPost(url, payload) {
  const res = await fetch(url, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(payload),
  });
  return res.json();
}

async function bootstrap() {
  state.data = await apiGet("/api/bootstrap");
  const mode = state.data.settings.student_mode || "normal";
  document.getElementById("studentModeSelect").value = mode;
  updateModeHint(mode);

  if (state.data.settings.theme === "light") {
    document.body.classList.remove("theme-dark");
    document.body.classList.add("theme-light");
  }

  updateTopStats();
  renderCurrentView();
  startReminderLoop();
}

function updateModeHint(mode) {
  const found = state.data.studentStrategies.modes.find((m) => m.id === mode);
  document.getElementById("modeHint").textContent = found ? found.schedule : "";
}

function getAllStudyItems() {
  const list = [];
  for (const w of state.data.curriculum) {
    for (const d of w.days) {
      for (const item of d.items) {
        list.push({ ...item, week: w.week, day: d.day });
      }
    }
  }
  return list;
}

function updateTopStats() {
  const allItems = getAllStudyItems();
  const doneCount = allItems.filter((it) => state.data.progress[it.id]).length;
  const rep = state.data.agentReport || {};
  const unreadIntel = (state.data.onlineIntel || []).filter((x) => !x.is_read).length;

  document.getElementById("topStreak").textContent = `${rep.streakDays || 0} দিন`;
  document.getElementById("topTopicsDone").textContent = `${doneCount} / ${allItems.length}`;
  document.getElementById("topPredictedScore").textContent = `${rep.predictedScore || 0} / 200`;
  document.getElementById("mistakeCountBadge").textContent = state.data.wrongQuestions.length;
  document.getElementById("agentActionBadge").textContent = (rep.actions || []).length;
  document.getElementById("intelUnreadBadge").textContent = unreadIntel;
}

function switchView(view) {
  state.currentView = view;
  document.querySelectorAll(".nav-btn").forEach((btn) => {
    btn.classList.toggle("active", btn.dataset.view === view);
  });
  const meta = VIEW_META[view];
  document.getElementById("viewTitle").textContent = meta.title;
  document.getElementById("viewSubtitle").textContent = meta.subtitle;
  renderCurrentView();
}

function renderCurrentView() {
  const root = document.getElementById("contentRoot");
  if (!state.data) return;
  switch (state.currentView) {
    case "dashboard":
      root.innerHTML = renderDashboard();
      break;
    case "agent":
      root.innerHTML = renderAgentView();
      break;
    case "intel":
      root.innerHTML = renderOnlineIntelView();
      break;
    case "study":
      root.innerHTML = renderStudyEngine();
      break;
    case "syllabus":
      root.innerHTML = renderFullSyllabus();
      break;
    case "exam":
      root.innerHTML = renderExamCenter();
      break;
    case "written":
      root.innerHTML = renderWrittenLab();
      break;
    case "mistakes":
      root.innerHTML = renderMistakeNotebook();
      break;
    case "patterns":
      root.innerHTML = renderPatterns();
      break;
    case "books":
      root.innerHTML = renderBooks();
      break;
    case "tricks":
      root.innerHTML = renderTricksAndNotes();
      break;
  }
}

/* ---------------- REMINDER DAEMON ---------------- */
let _reminderTimer = null;
function startReminderLoop() {
  if (_reminderTimer) clearInterval(_reminderTimer);
  checkAndFireReminder();
  _reminderTimer = setInterval(checkAndFireReminder, 30000);
}

async function checkAndFireReminder() {
  if (!state.data || !state.data.settings) return;
  const s = state.data.settings;
  if (s.desktop_notify_enabled !== "1") return;

  const now = new Date();
  const todayStr = now.toISOString().slice(0, 10);
  if (s.last_reminded_date === todayStr) return;

  const remTime = s.reminder_time || "20:00";
  const [rh, rm] = remTime.split(":").map(Number);
  const nowMinutes = now.getHours() * 60 + now.getMinutes();
  const targetMinutes = (rh || 20) * 60 + (rm || 0);

  if (nowMinutes >= targetMinutes) {
    const rep = state.data.agentReport;
    const topAction = rep.actions && rep.actions[0]
      ? rep.actions[0].title
      : `সপ্তাহ ${rep.nextWeek}, দিন ${rep.nextDay} এর মাইক্রো-পাঠ বাকি আছে।`;
    await apiPost("/api/agent/notify", {
      title: "BCS Master Agent Reminder",
      message: topAction,
      markRemindedToday: true,
    });
    state.data.settings.last_reminded_date = todayStr;
    showToast(`🔔 Agent Reminder: ${topAction}`);
  }
}

async function testWindowsReminder() {
  const rep = state.data.agentReport;
  const msg = rep.actions && rep.actions[0]
    ? rep.actions[0].title
    : `সপ্তাহ ${rep.nextWeek}, দিন ${rep.nextDay} পড়ার সময় হয়েছে!`;
  await apiPost("/api/agent/notify", {
    title: "BCS & PSC Mentor Agent",
    message: msg,
    markRemindedToday: false,
  });
  showToast("Windows ডেস্কটপ নোটিফিকেশন পাঠানো হয়েছে!");
}

/* ---------------- AGENT ACTIONS ---------------- */
function runAgentAction(idx) {
  const act = (state.data.agentReport.actions || [])[idx];
  if (!act) return;
  if (act.actionType === "weekly_exam") return startWeeklyExam(act.week || 1);
  if (act.actionType === "mistake_retest") return startMistakeRetest();
  if (act.actionType === "recovery_quiz") return startAgentRecoveryQuiz(act.subject);
  if (act.actionType === "open_study") return openStudyDay(act.week || 1, act.day || 1);
}

async function startAgentRecoveryQuiz(subject = null) {
  const url = subject
    ? `/api/agent/recovery-exam?subject=${encodeURIComponent(subject)}`
    : "/api/agent/recovery-exam";
  const res = await apiGet(url);
  if (!res.questions || !res.questions.length) {
    showToast("এই বিষয়ের জন্য প্রশ্ন পাওয়া যায়নি—কাস্টম প্রশ্নব্যাংকে যোগ করতে পারেন!");
    return;
  }
  beginExam({
    type: "agent_recovery",
    title: subject ? `🤖 Agent রিকভারি কুইজ: ${subject}` : "🤖 Agent স্মার্ট রিকভারি মক টেস্ট",
    questions: res.questions,
  });
}

async function triggerManualSync() {
  if (state.syncingOnline) return;
  state.syncingOnline = true;
  const btn = document.getElementById("topSyncBtn");
  if (btn) btn.textContent = "⏳ Syncing...";
  try {
    const res = await apiPost("/api/agent/sync-online", { force: true });
    state.data = res.bootstrap;
    updateTopStats();
    renderCurrentView();
    const added = res.syncResult ? res.syncResult.added : 0;
    showToast(added > 0 ? `🌐 অনলাইন থেকে ${added}টি নতুন তথ্য যুক্ত হয়েছে!` : "🌐 অনলাইন সিঙ্ক সম্পন্ন (সব সর্বশেষ তথ্য আপডেটেড)।");
  } catch (e) {
    showToast("⚠️ ইন্টারনেট সংযোগ পাওয়া যায়নি; অফলাইন ক্যাশ চালু আছে।");
  } finally {
    state.syncingOnline = false;
    if (btn) btn.textContent = "🔄 Sync Online";
  }
}

/* ---------------- DASHBOARD ---------------- */
function renderDashboard() {
  const allItems = getAllStudyItems();
  const doneCount = allItems.filter((it) => state.data.progress[it.id]).length;
  const pct = allItems.length ? Math.round((doneCount / allItems.length) * 100) : 0;
  const rep = state.data.agentReport;

  const currentMode = state.data.settings.student_mode || "normal";
  const modeObj = state.data.studentStrategies.modes.find((m) => m.id === currentMode) || state.data.studentStrategies.modes[0];

  const weekObj = state.data.curriculum.find((w) => w.week === rep.nextWeek) || state.data.curriculum[0];
  const dayObj = weekObj.days.find((d) => d.day === rep.nextDay) || weekObj.days[0];
  const visibleItems = currentMode === "busy_ct"
    ? dayObj.items.filter((it) => it.importance === "Most Important")
    : currentMode === "exam_sprint"
      ? dayObj.items.slice(0, 1)
      : dayObj.items;

  const recentAttemptsHtml = state.data.attempts.length
    ? `<table class="data-table">
        <thead><tr><th>পরীক্ষা</th><th>তারিখ</th><th>সঠিক/ভুল</th><th>নেট নম্বর (-০.৫০)</th></tr></thead>
        <tbody>
          ${state.data.attempts.slice(0, 5).map((a) => `
            <tr>
              <td><strong>${escapeHtml(a.exam_title)}</strong></td>
              <td class="muted">${escapeHtml(a.created_at.slice(0, 16))}</td>
              <td><span class="badge badge-ok">✓ ${a.correct_count}</span> <span class="badge badge-most">✕ ${a.wrong_count}</span></td>
              <td><strong>${a.net_score} / ${a.max_score}</strong></td>
            </tr>
          `).join("")}
        </tbody>
      </table>`
    : `<p class="muted">এখনো কোনো পরীক্ষা দেননি। আজকের টপিক পড়ে প্রথম ডেইলি এক্সাম দিন!</p>`;

  return `
    <div class="stack-md">
      <div class="agent-banner">
        <div>
          <div class="row-wrap" style="margin-bottom:4px">
            <span class="badge badge-ok">🤖 AI Mentor Brief</span>
            <span class="muted">সর্বশেষ সিঙ্ক: ${escapeHtml(state.data.settings.last_online_sync_time || "—")}</span>
          </div>
          <h3 style="font-size:17px">আনুমানিক বিসিএস প্রিলি প্রস্তুতি: <strong>${rep.predictedScore} / 200</strong> (কাট-অফ টার্গেট ১২০+)</h3>
          <p class="muted">আজকের করণীয় ${rep.actions.length}টি অ্যাকশন ও ${rep.reminders.length}টি সক্রিয় রিমাইন্ডার শনাক্ত হয়েছে।</p>
        </div>
        <div class="row-wrap">
          <button class="btn btn-primary" onclick="startAgentRecoveryQuiz()">🤖 স্মার্ট রিকভারি টেস্ট দিন</button>
          <button class="ghost-btn" onclick="switchView('agent')">পূর্ণ Agent রিপোর্ট দেখুন →</button>
        </div>
      </div>

      ${rep.reminders.length ? `
        <div class="grid-2">
          ${rep.reminders.map((r) => `
            <div class="reminder-item ${r.level === "urgent" ? "urgent" : ""}">
              <strong>🔔 ${escapeHtml(r.title)}</strong>
              <p style="font-size:13px;margin-top:3px">${escapeHtml(r.message)}</p>
            </div>
          `).join("")}
        </div>
      ` : ""}

      <div class="grid-4">
        <div class="card">
          <div class="muted">৬-সপ্তাহের মাইক্রো অগ্রগতি</div>
          <h2 style="font-size:26px;margin:6px 0">${pct}%</h2>
          <div class="progress-track"><div class="progress-fill" style="width:${pct}%"></div></div>
          <p class="muted" style="margin-top:6px">${doneCount} / ${allItems.length} মাইক্রো-টপিক সম্পন্ন</p>
        </div>
        <div class="card">
          <div class="muted">স্টাডি স্ট্রিক ও আজকের কাজ</div>
          <h2 style="font-size:26px;margin:6px 0;color:var(--primary)">${rep.streakDays} দিন 🔥</h2>
          <p class="muted">আজ সম্পন্ন করেছেন: ${rep.todayActionsCount}টি সেশন</p>
        </div>
        <div class="card">
          <div class="muted">ভুল নোটবুক (Review Due)</div>
          <h2 style="font-size:26px;margin:6px 0;color:var(--danger)">${state.data.wrongQuestions.length}</h2>
          <p class="muted">শুক্র/শনিবার রিক্যাপের আগে ক্লিয়ার করুন</p>
        </div>
        <div class="card">
          <div class="muted">অনলাইন নতুন আপডেট</div>
          <h2 style="font-size:26px;margin:6px 0;color:var(--secondary)">${state.data.onlineIntel.filter((x) => !x.is_read).length}</h2>
          <p class="muted">নতুন বিসিএস/সাম্প্রতিক/সার্কুলার অপেক্ষমাণ</p>
        </div>
      </div>

      <div class="grid-2">
        <div class="card stack-sm">
          <div class="card-header">
            <div>
              <div class="card-title">আজকের রিকমেন্ডেড মাইক্রো-সেশন (সপ্তাহ ${rep.nextWeek}, দিন ${rep.nextDay})</div>
              <div class="muted">Mode: <strong>${escapeHtml(modeObj.name)}</strong></div>
            </div>
            <button class="btn btn-primary" onclick="openStudyDay(${rep.nextWeek}, ${rep.nextDay})">পড়া শুরু করুন →</button>
          </div>
          <div class="stack-sm">
            ${visibleItems.map((it) => `
              <div class="opt-note-item ${state.data.progress[it.id] ? "right-note" : ""}">
                <div class="row-wrap" style="justify-content:space-between">
                  <span><strong>${escapeHtml(it.subject)}:</strong> ${escapeHtml(it.partTitle)}</span>
                  <span>${impBadge(it.importance)}</span>
                </div>
              </div>
            `).join("")}
          </div>
          <div class="row-wrap" style="margin-top:6px">
            <button class="btn btn-secondary" onclick="startDailyExam(${rep.nextWeek}, ${rep.nextDay})">📝 ডেইলি এক্সাম দিন</button>
            <button class="btn btn-amber" onclick="startWeeklyExam(${rep.nextWeek})">📅 সপ্তাহ ${rep.nextWeek} সাপ্তাহিক পরীক্ষা</button>
          </div>
        </div>

        <div class="card stack-sm">
          <div class="card-header">
            <div class="card-title">🤖 এজেন্টের অগ্রাধিকার অ্যাকশন (কী কী করা দরকার)</div>
            <button class="ghost-btn" onclick="switchView('agent')">সব দেখুন</button>
          </div>
          ${rep.actions.slice(0, 3).map((a, idx) => `
            <div class="opt-note-item">
              <div class="row-wrap" style="justify-content:space-between">
                <span class="badge ${a.priority === "Urgent" ? "badge-most" : a.priority === "High" ? "badge-imp" : "badge-rel"}">${escapeHtml(a.priority)}</span>
                <button class="btn btn-primary" style="padding:5px 10px;font-size:12px" onclick="runAgentAction(${idx})">${escapeHtml(a.buttonText)}</button>
              </div>
              <div style="font-weight:700;margin-top:4px;font-size:13.5px">${escapeHtml(a.title)}</div>
              <div class="muted" style="font-size:12px">${escapeHtml(a.reason)}</div>
            </div>
          `).join("")}
        </div>
      </div>

      <div class="card stack-sm">
        <div class="card-header">
          <div class="card-title">সাম্প্রতিক পরীক্ষার ফলাফল (নেগেটিভ মার্কিং -০.৫০ সহ)</div>
          <button class="ghost-btn" onclick="switchView('exam')">সব পরীক্ষা ও কাস্টম এক্সাম →</button>
        </div>
        ${recentAttemptsHtml}
      </div>
    </div>
  `;
}

/* ---------------- AI MENTOR & AGENT TRACKER ---------------- */
function renderAgentView() {
  const rep = state.data.agentReport;
  const s = state.data.settings;

  return `
    <div class="stack-md">
      <div class="grid-3">
        <div class="card">
          <div class="muted">বর্তমান প্রস্তুতি স্কোর (২০০-তে)</div>
          <h2 style="font-size:30px;margin:6px 0;color:var(--primary)">${rep.predictedScore} / 200</h2>
          <p class="muted">১০টি বিষয়ের টপিক কমপ্লিশন ও পরীক্ষার Accuracy মিলিয়ে হিসাবকৃত</p>
        </div>
        <div class="card">
          <div class="muted">নিয়মিত স্টাডি স্ট্রিক</div>
          <h2 style="font-size:30px;margin:6px 0;color:var(--amber)">${rep.streakDays} দিন</h2>
          <p class="muted">আজকের লগকৃত অ্যাক্টিভিটি: ${rep.todayActionsCount}টি</p>
        </div>
        <div class="card">
          <div class="muted">পরবর্তী লক্ষ্য</div>
          <h2 style="font-size:22px;margin:6px 0">সপ্তাহ ${rep.nextWeek} • দিন ${rep.nextDay}</h2>
          <button class="btn btn-primary" onclick="openStudyDay(${rep.nextWeek}, ${rep.nextDay})">সরাসরি পড়তে যান →</button>
        </div>
      </div>

      <div class="card stack-sm">
        <div class="card-header">
          <div>
            <div class="card-title">📊 ১০টি প্রিলি বিষয়ের অগ্রগতি, Accuracy ও দুর্বলতা ট্র্যাকার</div>
            <p class="muted">এজেন্ট প্রতিটি বিষয়ের পড়া ও পরীক্ষার ফলাফল বিশ্লেষণ করে কোথায় রিকভারি দরকার তা দেখাচ্ছে:</p>
          </div>
          <button class="btn btn-primary" onclick="startAgentRecoveryQuiz()">🤖 সব দুর্বলতার মিক্সড টেস্ট</button>
        </div>
        <table class="data-table">
          <thead>
            <tr>
              <th>বিষয় (বিসিএস নম্বর)</th>
              <th>স্টাডি অগ্রগতি</th>
              <th>পরীক্ষার Accuracy</th>
              <th>ভুল বাকি</th>
              <th>অবস্থা</th>
              <th>এজেন্ট অ্যাকশন</th>
            </tr>
          </thead>
          <tbody>
            ${rep.subjectBreakdown.map((sb) => `
              <tr>
                <td><strong>${escapeHtml(sb.subject)}</strong> <span class="muted">(${sb.weight})</span></td>
                <td style="min-width:140px">
                  ${sb.studyTotal > 0 ? `
                    <div class="muted" style="font-size:12px">${sb.studyDone}/${sb.studyTotal} (${sb.studyPct}%)</div>
                    <div class="progress-track"><div class="progress-fill" style="width:${sb.studyPct}%"></div></div>
                  ` : `<span class="muted">পরীক্ষা-ভিত্তিক ট্র্যাকড</span>`}
                </td>
                <td>
                  ${sb.accuracy !== null ? `<strong>${sb.accuracy}%</strong> <span class="muted">(${sb.qCorrect}/${sb.qAttempted})</span>` : `<span class="muted">এখনো পরীক্ষা হয়নি</span>`}
                </td>
                <td><span class="badge ${sb.unmasteredMistakes > 0 ? "badge-most" : "badge-ok"}">${sb.unmasteredMistakes}টি</span></td>
                <td>${statusBadge(sb.status)}</td>
                <td>
                  <button class="btn btn-secondary" style="padding:5px 10px;font-size:12px" onclick="startAgentRecoveryQuiz('${escapeHtml(sb.subject)}')">
                    🎯 ফোকাস কুইজ
                  </button>
                </td>
              </tr>
            `).join("")}
          </tbody>
        </table>
      </div>

      <div class="grid-2">
        <div class="card stack-sm">
          <div class="card-title">🧭 এজেন্ট অ্যাকশন প্ল্যান (এখন কী কী করা দরকার)</div>
          ${rep.actions.length ? rep.actions.map((a, idx) => `
            <div class="opt-note-item ${a.priority === "Urgent" ? "" : "right-note"}">
              <div class="row-wrap" style="justify-content:space-between">
                <span class="badge ${a.priority === "Urgent" ? "badge-most" : a.priority === "High" ? "badge-imp" : "badge-rel"}">${escapeHtml(a.priority)}</span>
                <button class="btn btn-primary" style="padding:5px 11px;font-size:12px" onclick="runAgentAction(${idx})">${escapeHtml(a.buttonText)}</button>
              </div>
              <div style="font-weight:700;margin-top:5px">${escapeHtml(a.title)}</div>
              <p class="muted" style="font-size:12.5px">${escapeHtml(a.reason)}</p>
            </div>
          `).join("") : `<p class="muted">দারুণ! আপাতত সব লক্ষ্য ট্র্যাকে আছে।</p>`}
        </div>

        <div class="card stack-sm">
          <div class="card-title">🔔 স্মার্ট রিমাইন্ডার ও Windows নোটিফিকেশন সেটিংস</div>
          <p class="muted">অ্যাপ খোলা থাকলে নির্ধারিত সময়ে এজেন্ট আপনাকে Windows ডেস্কটপ নোটিফিকেশন ও ইন-অ্যাপ অ্যালার্ট দিয়ে মনে করিয়ে দেবে:</p>
          <div class="grid-2">
            <div>
              <label class="muted" style="font-size:12px">দৈনিক পড়ার রিমাইন্ডার সময়</label>
              <input type="time" id="remTimeInput" value="${escapeHtml(s.reminder_time || "20:00")}" />
            </div>
            <div>
              <label class="muted" style="font-size:12px">Windows ডেস্কটপ নোটিফিকেশন</label>
              <select id="desktopNotifySelect">
                <option value="1" ${s.desktop_notify_enabled === "1" ? "selected" : ""}>চালু (Enabled)</option>
                <option value="0" ${s.desktop_notify_enabled === "0" ? "selected" : ""}>বন্ধ (Off)</option>
              </select>
            </div>
          </div>
          <div class="grid-2">
            <div>
              <label class="muted" style="font-size:12px">শুক্র/শনি সাপ্তাহিক পরীক্ষা অ্যালার্ট</label>
              <select id="fridayRemSelect">
                <option value="1" ${s.friday_exam_reminder === "1" ? "selected" : ""}>চালু (Enabled)</option>
                <option value="0" ${s.friday_exam_reminder === "0" ? "selected" : ""}>বন্ধ (Off)</option>
              </select>
            </div>
            <div>
              <label class="muted" style="font-size:12px">দৈনিক অটো অনলাইন সিঙ্ক</label>
              <select id="autoSyncSelect">
                <option value="1" ${s.auto_sync_enabled === "1" ? "selected" : ""}>চালু (প্রতিদিন ১বার)</option>
                <option value="0" ${s.auto_sync_enabled === "0" ? "selected" : ""}>ম্যানুয়াল</option>
              </select>
            </div>
          </div>
          <div class="row-wrap" style="margin-top:6px">
            <button class="btn btn-primary" onclick="saveAgentSettings()">সেটিংস সেভ করুন</button>
            <button class="btn btn-amber" onclick="testWindowsReminder()">🔔 Test Windows Reminder</button>
          </div>
        </div>
      </div>
    </div>
  `;
}

async function saveAgentSettings() {
  const payload = {
    reminder_time: document.getElementById("remTimeInput").value || "20:00",
    desktop_notify_enabled: document.getElementById("desktopNotifySelect").value,
    friday_exam_reminder: document.getElementById("fridayRemSelect").value,
    auto_sync_enabled: document.getElementById("autoSyncSelect").value,
  };
  state.data = await apiPost("/api/settings", payload);
  showToast("এজেন্ট রিমাইন্ডার সেটিংস সেভ হয়েছে!");
  renderCurrentView();
}

/* ---------------- ONLINE DAILY SYNC & INTEL ---------------- */
function renderOnlineIntelView() {
  const categories = ["All", "BPSC & Circular", "Current Affairs", "Books & Strategy", "Govt Jobs"];
  const items = state.intelCategory === "All"
    ? state.data.onlineIntel
    : state.data.onlineIntel.filter((it) => it.category === state.intelCategory);

  return `
    <div class="stack-md">
      <div class="agent-banner">
        <div>
          <div class="card-title">🌐 দৈনিক অনলাইন নলেজ সিঙ্ক (BCS, সাম্প্রতিক, বই, সার্কুলার ও স্ট্র্যাটেজি)</div>
          <p class="muted">সর্বশেষ সিঙ্ক: <strong>${escapeHtml(state.data.settings.last_online_sync_time || "Never")}</strong> • অটো-সিঙ্ক প্রতিদিন অ্যাপ চালুর সময় নতুন তথ্য খুঁজে ডাটাবেজে যোগ করে।</p>
        </div>
        <div class="row-wrap">
          <button class="btn btn-primary" onclick="triggerManualSync()">🔄 এখনই অনলাইন থেকে আপডেট আনুন</button>
        </div>
      </div>

      <div class="tab-bar">
        ${categories.map((c) => `
          <button class="tab-btn ${state.intelCategory === c ? "active" : ""}" onclick="setIntelCategory('${escapeHtml(c)}')">${escapeHtml(c)}</button>
        `).join("")}
      </div>

      <div class="grid-2">
        ${items.slice(0, 30).map((it) => `
          <div class="card stack-sm" style="${it.is_read ? "opacity:0.86" : "border-color:rgba(56,189,248,0.45)"}">
            <div class="row-wrap" style="justify-content:space-between">
              <span class="badge badge-rel">${escapeHtml(it.category)}</span>
              <span class="muted">${escapeHtml(it.source)} • ${escapeHtml(it.pub_date)}</span>
            </div>
            <h3 style="font-size:15px">${escapeHtml(it.title)}</h3>
            ${it.summary ? `<p class="muted" style="font-size:13px">${escapeHtml(it.summary)}</p>` : ""}
            <div class="row-wrap" style="margin-top:auto;padding-top:6px">
              ${it.url ? `<a href="${escapeHtml(it.url)}" target="_blank" class="btn btn-secondary" style="text-decoration:none;padding:6px 11px;font-size:12px" onclick="markIntelRead('${it.id}')">🔗 বিস্তারিত পড়ুন</a>` : ""}
              <button class="btn ${it.is_saved ? "btn-primary" : "ghost-btn"}" style="padding:6px 11px;font-size:12px" onclick="saveIntelToNote('${it.id}')">
                ${it.is_saved ? "✓ নোটে সেভ করা হয়েছে" : "📝 আমার নোটে সেভ করুন"}
              </button>
            </div>
          </div>
        `).join("")}
      </div>

      <div class="grid-3">
        <div class="card stack-sm">
          <div class="card-title">📚 নতুন বই যোগ করুন (Book Hub)</div>
          <input id="nbSubject" placeholder="বিষয় (যেমন: বাংলা / English)" />
          <input id="nbName" placeholder="বইয়ের নাম (যেমন: প্রফেসরস কারেন্ট ওয়ার্ল্ড)" />
          <input id="nbPub" placeholder="প্রকাশনী" />
          <textarea id="nbWhy" rows="2" placeholder="কেন ও কীভাবে পড়বেন..."></textarea>
          <button class="btn btn-primary" onclick="addCustomBook()">বই যুক্ত করুন</button>
        </div>

        <div class="card stack-sm">
          <div class="card-title">⚡ নতুন এক্সাম স্ট্র্যাটেজি / ট্রিক যোগ করুন</div>
          <input id="nsSubject" placeholder="বিষয় (যেমন: গণিত / Strategy)" />
          <input id="nsTitle" placeholder="শিরোনাম" />
          <input id="nsTrick" placeholder="মূল সূত্র বা কৌশল" />
          <textarea id="nsDetail" rows="2" placeholder="বিস্তারিত ব্যাখ্যা..."></textarea>
          <button class="btn btn-primary" onclick="addCustomStrategy()">স্ট্র্যাটেজি যুক্ত করুন</button>
        </div>

        <div class="card stack-sm">
          <div class="card-title">📡 অনলাইন RSS ফিড ম্যানেজার</div>
          <div class="stack-sm" style="max-height:140px;overflow-y:auto">
            ${state.data.feedSources.map((f) => `
              <div class="row-wrap" style="justify-content:space-between;font-size:12px">
                <span><strong>${escapeHtml(f.name)}</strong></span>
                <button class="ghost-btn" style="padding:3px 8px;font-size:11px" onclick="toggleFeed('${f.id}', ${!f.enabled})">
                  ${f.enabled ? "✓ Active" : "Paused"}
                </button>
              </div>
            `).join("")}
          </div>
          <input id="nfName" placeholder="ফিডের নাম" />
          <input id="nfUrl" placeholder="RSS Feed URL (https://...)" />
          <select id="nfCat">
            <option value="BPSC & Circular">BPSC &amp; Circular</option>
            <option value="Current Affairs">Current Affairs</option>
            <option value="Books & Strategy">Books &amp; Strategy</option>
            <option value="Govt Jobs">Govt Jobs</option>
          </select>
          <button class="btn btn-secondary" onclick="addCustomFeed()">ফিড যোগ করুন</button>
        </div>
      </div>
    </div>
  `;
}

function setIntelCategory(c) { state.intelCategory = c; renderCurrentView(); }

async function saveIntelToNote(id) {
  state.data = await apiPost("/api/agent/save-intel-note", { id });
  updateTopStats();
  renderCurrentView();
  showToast("তথ্যটি আপনার Personal Short Notes-এ সেভ হয়েছে!");
}

async function markIntelRead(id) {
  await apiPost("/api/agent/mark-intel-read", { id });
  const item = state.data.onlineIntel.find((x) => x.id === id);
  if (item) item.is_read = 1;
  updateTopStats();
}

async function addCustomBook() {
  const bookName = document.getElementById("nbName").value.trim();
  if (!bookName) return showToast("বইয়ের নাম লিখুন!");
  state.data = await apiPost("/api/agent/add-book", {
    subject: document.getElementById("nbSubject").value.trim() || "General",
    bookName,
    publisher: document.getElementById("nbPub").value.trim() || "Custom",
    whyUse: document.getElementById("nbWhy").value.trim() || "রেফারেন্স বই",
    howToRead: "নির্বাচিত অধ্যায় অনুশীলন",
  });
  showToast("নতুন বই Book Hub-এ যুক্ত হয়েছে!");
  renderCurrentView();
}

async function addCustomStrategy() {
  const title = document.getElementById("nsTitle").value.trim();
  if (!title) return showToast("স্ট্র্যাটেজির শিরোনাম লিখুন!");
  state.data = await apiPost("/api/agent/add-strategy", {
    subject: document.getElementById("nsSubject").value.trim() || "Strategy",
    title,
    trick: document.getElementById("nsTrick").value.trim() || title,
    detail: document.getElementById("nsDetail").value.trim() || "",
  });
  showToast("নতুন স্ট্র্যাটেজি Tricks Vault-এ যুক্ত হয়েছে!");
  renderCurrentView();
}

async function addCustomFeed() {
  const url = document.getElementById("nfUrl").value.trim();
  if (!url) return showToast("RSS URL দিন!");
  state.data = await apiPost("/api/agent/add-feed", {
    name: document.getElementById("nfName").value.trim() || "Custom Feed",
    url,
    category: document.getElementById("nfCat").value,
  });
  showToast("নতুন RSS ফিড যুক্ত হয়েছে!");
  renderCurrentView();
}

async function toggleFeed(id, enabled) {
  state.data = await apiPost("/api/agent/toggle-feed", { id, enabled });
  renderCurrentView();
}

/* ---------------- 6-DAY STUDY ENGINE ---------------- */
function openStudyDay(week, day) {
  state.selectedWeek = week;
  state.selectedDay = day;
  switchView("study");
}

function renderStudyEngine() {
  const weekObj = state.data.curriculum.find((w) => w.week === state.selectedWeek) || state.data.curriculum[0];
  const dayObj = weekObj.days.find((d) => d.day === state.selectedDay) || weekObj.days[0];

  const weekTabs = state.data.curriculum.map((w) => `
    <button class="tab-btn ${w.week === state.selectedWeek ? "active" : ""}" onclick="selectWeek(${w.week})">
      সপ্তাহ ${w.week}
    </button>
  `).join("");

  const dayTabs = weekObj.days.map((d) => {
    const doneInDay = d.items.filter((it) => state.data.progress[it.id]).length;
    return `
      <button class="tab-btn ${d.day === state.selectedDay ? "active" : ""}" onclick="selectDay(${d.day})">
        দিন ${d.day} (${doneInDay}/${d.items.length})
      </button>
    `;
  }).join("");

  let items = dayObj.items;
  if (state.studyFilterImp !== "All") {
    items = items.filter((it) => it.importance === state.studyFilterImp);
  }

  const dayQuestionsCount = state.data.questions.filter((q) => q.week === weekObj.week && q.day === dayObj.day).length;

  return `
    <div class="stack-md">
      <div class="card">
        <div class="card-header">
          <div>
            <div class="card-title">${escapeHtml(weekObj.title)}</div>
            <div class="muted">${escapeHtml(weekObj.theme)}</div>
          </div>
          <span class="badge badge-ok">${escapeHtml(weekObj.weeklyExamDay)}</span>
        </div>
        <div class="tab-bar" style="margin-bottom:10px">${weekTabs}</div>
        <div class="tab-bar" style="margin-bottom:0">${dayTabs}</div>
      </div>

      <div class="card">
        <div class="card-header">
          <div>
            <div class="card-title">সপ্তাহ ${weekObj.week} • ${escapeHtml(dayObj.label)}</div>
            <div class="muted">আজকের ফোকাস: ${escapeHtml(dayObj.focus)}</div>
          </div>
          <div class="row-wrap">
            <select style="width:auto" onchange="setStudyFilter(this.value)">
              <option value="All" ${state.studyFilterImp === "All" ? "selected" : ""}>সব গুরুত্ব (All)</option>
              <option value="Most Important" ${state.studyFilterImp === "Most Important" ? "selected" : ""}>Most Important Only (CT Week)</option>
              <option value="Important" ${state.studyFilterImp === "Important" ? "selected" : ""}>Important</option>
            </select>
            <button class="btn btn-primary" onclick="startDailyExam(${weekObj.week}, ${dayObj.day})">
              📝 দিন ${dayObj.day}-এর পরীক্ষা দিন (${dayQuestionsCount} প্রশ্ন)
            </button>
            <button class="btn btn-amber" onclick="startWeeklyExam(${weekObj.week})">
              🏆 সপ্তাহ ${weekObj.week} সাপ্তাহিক পরীক্ষা
            </button>
          </div>
        </div>
      </div>

      <div class="grid-2">
        ${items.map((it) => {
          const isDone = !!state.data.progress[it.id];
          return `
            <div class="study-item ${isDone ? "done" : ""}">
              <div class="row-wrap" style="justify-content:space-between">
                <div class="row-wrap">
                  <span class="badge badge-rel">${escapeHtml(it.subject)}</span>
                  <span class="muted">${escapeHtml(it.topic)}</span>
                </div>
                <div class="row-wrap">
                  ${impBadge(it.importance)}
                  <span class="muted">⏱ ${it.minutes} মি.</span>
                </div>
              </div>
              <h3 style="font-size:15.5px">${escapeHtml(it.partTitle)}</h3>
              <div class="book-ref">📖 বই রেফারেন্স: ${escapeHtml(it.bookRef)}</div>
              <p style="font-size:13.5px">${escapeHtml(it.notes)}</p>
              <div class="trick-box"><strong>⚡ এক্সাম ট্রিক / ফাঁদ:</strong> ${escapeHtml(it.trick)}</div>
              <div class="row-wrap" style="justify-content:space-between;margin-top:auto;padding-top:6px">
                <button class="btn ${isDone ? "btn-primary" : "ghost-btn"}" onclick="toggleProgress('${it.id}', ${!isDone})">
                  ${isDone ? "✓ পড়া সম্পন্ন হয়েছে" : "☐ পড়া শেষ হিসেবে চিহ্নিত করুন"}
                </button>
              </div>
            </div>
          `;
        }).join("")}
      </div>
    </div>
  `;
}

function selectWeek(w) { state.selectedWeek = w; state.selectedDay = 1; renderCurrentView(); }
function selectDay(d) { state.selectedDay = d; renderCurrentView(); }
function setStudyFilter(val) { state.studyFilterImp = val; renderCurrentView(); }

async function toggleProgress(taskKey, completed) {
  state.data = await apiPost("/api/progress", { taskKey, completed });
  updateTopStats();
  renderCurrentView();
  showToast(completed ? "অভিনন্দন! এজেন্ট আপনার স্টাডি লগ ও স্ট্রিক আপডেট করেছে।" : "টপিক অসম্পূর্ণ হিসেবে চিহ্নিত।");
}

/* ---------------- FULL SYLLABUS (200 + 900) ---------------- */
let _syllabusTab = "preli";
function setSyllabusTab(t) { _syllabusTab = t; renderCurrentView(); }

async function toggleSyllabusTopic(topicId, completed, subject) {
  state.data = await apiPost("/api/syllabus-progress", { topicId, completed, subject });
  updateTopStats();
  renderCurrentView();
  showToast(completed ? "সিলেবাস টপিক সম্পন্ন হিসেবে সংরক্ষিত!" : "টপিক আনমার্ক করা হয়েছে।");
}

function renderFullSyllabus() {
  const preli = state.data.fullPreliSyllabus || [];
  const written = state.data.fullWrittenSyllabus || { papers: [], note: "" };
  const sProg = state.data.syllabusProgress || {};

  const totalPreliTopics = preli.reduce((acc, s) => acc + s.topics.length, 0);
  const donePreliTopics = preli.reduce((acc, s) => acc + s.topics.filter((t) => sProg[t.id]).length, 0);
  const preliPct = totalPreliTopics ? Math.round((donePreliTopics / totalPreliTopics) * 100) : 0;

  const totalWrModules = written.papers.reduce((acc, p) => acc + p.modules.length, 0);
  const doneWrModules = written.papers.reduce((acc, p) => acc + p.modules.filter((m) => sProg[m.id]).length, 0);

  return `
    <div class="stack-md">
      <div class="card">
        <div class="card-header">
          <div>
            <div class="card-title">সম্পূর্ণ বিসিএস সিলেবাস মাস্টার ট্র্যাকার (প্রিলি ২০০ + লিখিত ৯০০)</div>
            <p class="muted">প্রিলিমিনারি: ${donePreliTopics}/${totalPreliTopics} টপিক (${preliPct}%) • লিখিত ফাউন্ডেশন: ${doneWrModules}/${totalWrModules} মডিউল সম্পন্ন</p>
          </div>
          <div class="tab-bar" style="margin-bottom:0">
            <button class="tab-btn ${_syllabusTab === "preli" ? "active" : ""}" onclick="setSyllabusTab('preli')">Preliminary — ২০০ মার্ক (১০ বিষয়)</button>
            <button class="tab-btn ${_syllabusTab === "written" ? "active" : ""}" onclick="setSyllabusTab('written')">Written — ৯০০ মার্ক (General &amp; Tech)</button>
          </div>
        </div>
      </div>

      ${_syllabusTab === "preli" ? `
        <div class="grid-2">
          ${preli.map((subj) => {
            const doneHere = subj.topics.filter((t) => sProg[t.id]).length;
            const pct = Math.round((doneHere / subj.topics.length) * 100);
            return `
              <div class="card stack-sm">
                <div class="card-header">
                  <div>
                    <div class="card-title">${escapeHtml(subj.subject)}</div>
                    <div class="muted">নম্বর: <strong>${subj.marks}</strong> • ${escapeHtml(subj.split)}</div>
                  </div>
                  <div class="row-wrap">
                    <span class="badge badge-ok">${doneHere}/${subj.topics.length} (${pct}%)</span>
                    <button class="btn btn-secondary" style="padding:5px 9px;font-size:12px" onclick="startAgentRecoveryQuiz('${escapeHtml(subj.subject)}')">🎯 কুইজ</button>
                  </div>
                </div>
                <div class="progress-track"><div class="progress-fill" style="width:${pct}%"></div></div>
                <div class="stack-sm">
                  ${subj.topics.map((tp) => {
                    const isDone = !!sProg[tp.id];
                    return `
                      <div class="opt-note-item ${isDone ? "right-note" : ""}" style="cursor:pointer" onclick="toggleSyllabusTopic('${tp.id}', ${!isDone}, '${escapeHtml(subj.subject)}')">
                        <div class="row-wrap" style="justify-content:space-between;flex-wrap:nowrap">
                          <span><strong>${isDone ? "☑" : "☐"}</strong> ${escapeHtml(tp.name)}</span>
                          <span>${impBadge(tp.importance)}</span>
                        </div>
                      </div>
                    `;
                  }).join("")}
                </div>
              </div>
            `;
          }).join("")}
        </div>
      ` : `
        <div class="stack-md">
          <div class="opt-note-item right-note">
            <strong>📌 General vs Technical/Professional Cadre নোট:</strong> ${escapeHtml(written.note)}
          </div>
          <div class="grid-2">
            ${written.papers.map((p) => {
              const doneM = p.modules.filter((m) => sProg[m.id]).length;
              return `
                <div class="card stack-sm">
                  <div class="card-header">
                    <div>
                      <div class="card-title">${escapeHtml(p.subject)}</div>
                      <div class="muted">পূর্ণমান: <strong>${p.marks} নম্বর</strong> • ${escapeHtml(p.technicalNote)}</div>
                    </div>
                    <span class="badge badge-imp">${doneM}/${p.modules.length}</span>
                  </div>
                  <div class="stack-sm">
                    ${p.modules.map((m) => {
                      const isDone = !!sProg[m.id];
                      return `
                        <div class="opt-note-item ${isDone ? "right-note" : ""}" style="cursor:pointer" onclick="toggleSyllabusTopic('${m.id}', ${!isDone}, '${escapeHtml(p.subject)}')">
                          <strong>${isDone ? "☑" : "☐"}</strong> ${escapeHtml(m.name)}
                        </div>
                      `;
                    }).join("")}
                  </div>
                </div>
              `;
            }).join("")}
          </div>
        </div>
      `}
    </div>
  `;
}

/* ---------------- EXAM CENTER ---------------- */
function renderExamCenter() {
  if (state.activeExam) {
    return renderActiveExam();
  }

  const subjects = [...new Set(state.data.questions.map((q) => q.subject))];

  return `
    <div class="stack-md">
      <div class="card row-wrap" style="justify-content:space-between;border-color:var(--primary)">
        <div>
          <div class="card-title">⚡ পরীক্ষা মোড ও ৪-অপশন ব্যাখ্যা</div>
          <p class="muted"><strong>Instant Check ON</strong> রাখলে প্রতি প্রশ্নে উত্তর দেওয়ার সাথে সাথেই সঠিক উত্তর ও ৪টি অপশনের ব্যাখ্যা দেখাবে; আর OFF রাখলে পুরো পরীক্ষা জমা দেওয়ার পর একসাথে দেখাবে।</p>
        </div>
        <button class="toggle-pill ${state.instantCheckEnabled ? "active" : ""}" onclick="toggleDefaultInstantCheck()">
          ${state.instantCheckEnabled ? "⚡ Instant Check: ON (তাৎক্ষণিক ব্যাখ্যা)" : "📝 Standard Exam: OFF (শেষে ৪-অপশন ব্যাখ্যা)"}
        </button>
      </div>

      <div class="grid-3">
        <div class="card stack-sm">
          <div class="badge badge-ok" style="width:fit-content">Daily Micro-Exam</div>
          <div class="card-title">দৈনিক টপিক পরীক্ষা</div>
          <p class="muted">একটি নির্দিষ্ট সপ্তাহ ও দিনের পড়া শেষ করে সাথে সাথে সেই দিনের প্রশ্নের ওপর পরীক্ষা দিন।</p>
          <div class="grid-2">
            <select id="dailyExWeek">
              ${state.data.curriculum.map((w) => `<option value="${w.week}" ${w.week === state.selectedWeek ? "selected" : ""}>সপ্তাহ ${w.week}</option>`).join("")}
            </select>
            <select id="dailyExDay">
              ${[1, 2, 3, 4, 5, 6].map((d) => `<option value="${d}" ${d === state.selectedDay ? "selected" : ""}>দিন ${d}</option>`).join("")}
            </select>
          </div>
          <button class="btn btn-primary" onclick="launchDailyFromSelect()">ডেইলি এক্সাম শুরু করুন</button>
        </div>

        <div class="card stack-sm">
          <div class="badge badge-imp" style="width:fit-content">Friday / Saturday</div>
          <div class="card-title">সাপ্তাহিক পরীক্ষা + রিক্যাপ</div>
          <p class="muted">পুরো সপ্তাহের (দিন ১–৬) সব বিষয়ের ওপর সম্মিলিত পরীক্ষা এবং সাপ্তাহিক রিক্যাপ।</p>
          <select id="weeklyExWeek">
            ${state.data.curriculum.map((w) => `<option value="${w.week}">সপ্তাহ ${w.week} — সাপ্তাহিক পরীক্ষা</option>`).join("")}
          </select>
          <button class="btn btn-amber" onclick="startWeeklyExam(Number(document.getElementById('weeklyExWeek').value))">সাপ্তাহিক পরীক্ষা দিন</button>
        </div>

        <div class="card stack-sm">
          <div class="badge badge-most" style="width:fit-content">Monthly &amp; Agent Recovery</div>
          <div class="card-title">মাসিক মেগা ও এজেন্ট রিকভারি</div>
          <p class="muted">সম্পূর্ণ প্রশ্নব্যাংক মক অথবা এজেন্টের তৈরি দুর্বল টপিকের স্মার্ট রিকভারি টেস্ট।</p>
          <div class="row-wrap">
            <button class="btn btn-primary" onclick="startMonthlyExam(999)">সম্পূর্ণ মক (${state.data.questions.length})</button>
            <button class="btn btn-secondary" onclick="startAgentRecoveryQuiz()">🤖 রিকভারি কুইজ</button>
          </div>
        </div>
      </div>

      <div class="grid-2">
        <div class="card stack-sm">
          <div class="card-title">বিষয়ভিত্তিক ও গুরুত্বভিত্তিক প্র্যাকটিস</div>
          <p class="muted">যেকোনো একটি বিষয় বা শুধু 'Most Important' প্রশ্নগুলো বাছাই করে পরীক্ষা দিন।</p>
          <div class="grid-2">
            <select id="customSubjSelect">
              <option value="All">সব বিষয় (All Subjects)</option>
              ${subjects.map((s) => `<option value="${escapeHtml(s)}">${escapeHtml(s)}</option>`).join("")}
            </select>
            <select id="customImpSelect">
              <option value="All">সব গুরুত্ব</option>
              <option value="Most Important">Most Important Only</option>
              <option value="Important">Important</option>
            </select>
          </div>
          <button class="btn btn-secondary" onclick="startFilteredExam()">কাস্টম প্র্যাকটিস শুরু করুন</button>
        </div>

        <div class="card stack-sm">
          <div class="card-title">নিজের নতুন MCQ প্রশ্ন যোগ করুন (৪-অপশন ব্যাখ্যাসহ)</div>
          <p class="muted">বই (অগ্রদূত/MP3/উত্তরণ) বা কারেন্ট অ্যাফেয়ার্স থেকে পাওয়া গুরুত্বপূর্ণ প্রশ্ন সরাসরি লোকাল ডাটাবেজে সেভ করুন।</p>
          <button class="ghost-btn" onclick="toggleCustomQForm()">+ নতুন MCQ ফর্ম খুলুন / বন্ধ করুন</button>
        </div>
      </div>

      <div id="customQFormWrap" class="card hidden">
        <div class="card-title" style="margin-bottom:12px">নতুন MCQ যোগ করুন (SQLite-এ সংরক্ষিত হবে)</div>
        <div class="grid-3" style="margin-bottom:10px">
          <select id="cqWeek">${state.data.curriculum.map(w => `<option value="${w.week}">সপ্তাহ ${w.week}</option>`).join("")}</select>
          <select id="cqDay">${[1,2,3,4,5,6].map(d => `<option value="${d}">দিন ${d}</option>`).join("")}</select>
          <input id="cqSubject" placeholder="বিষয় (যেমন: বাংলা / English / গণিত)" value="বাংলা" />
        </div>
        <div class="grid-3" style="margin-bottom:10px">
          <input id="cqTopic" placeholder="টপিক (যেমন: সমাস)" />
          <select id="cqImp">
            <option value="Most Important">Most Important</option>
            <option value="Important">Important</option>
            <option value="Relevant">Relevant</option>
          </select>
          <input id="cqSource" placeholder="উৎস (যেমন: ৪৬তম বিসিএস / MP3)" value="বিসিএস প্রশ্নব্যাংক" />
        </div>
        <textarea id="cqQuestion" rows="2" placeholder="প্রশ্নটি লিখুন..." style="margin-bottom:10px"></textarea>
        <div class="grid-2" style="margin-bottom:10px">
          <input id="cqOpt0" placeholder="অপশন ক" />
          <input id="cqOpt1" placeholder="অপশন খ" />
          <input id="cqOpt2" placeholder="অপশন গ" />
          <input id="cqOpt3" placeholder="অপশন ঘ" />
        </div>
        <div class="grid-2" style="margin-bottom:10px">
          <select id="cqCorrect">
            <option value="0">সঠিক উত্তর: ক (Option 1)</option>
            <option value="1">সঠিক উত্তর: খ (Option 2)</option>
            <option value="2">সঠিক উত্তর: গ (Option 3)</option>
            <option value="3">সঠিক উত্তর: ঘ (Option 4)</option>
          </select>
          <input id="cqTrick" placeholder="মনে রাখার ট্রিক (ঐচ্ছিক)" />
        </div>
        <textarea id="cqReason" rows="2" placeholder="সঠিক উত্তরটি কেন সঠিক তার মূল ব্যাখ্যা লিখুন..." style="margin-bottom:10px"></textarea>
        <div class="grid-2" style="margin-bottom:12px">
          <input id="cqNote0" placeholder="ক অপশনের সংক্ষিপ্ত ব্যাখ্যা" />
          <input id="cqNote1" placeholder="খ অপশনের সংক্ষিপ্ত ব্যাখ্যা" />
          <input id="cqNote2" placeholder="গ অপশনের সংক্ষিপ্ত ব্যাখ্যা" />
          <input id="cqNote3" placeholder="ঘ অপশনের সংক্ষিপ্ত ব্যাখ্যা" />
        </div>
        <button class="btn btn-primary" onclick="saveCustomQuestion()">ডাটাবেজে প্রশ্ন সংরক্ষণ করুন</button>
      </div>
    </div>
  `;
}

function toggleCustomQForm() {
  document.getElementById("customQFormWrap").classList.toggle("hidden");
}

async function saveCustomQuestion() {
  const options = [
    document.getElementById("cqOpt0").value.trim(),
    document.getElementById("cqOpt1").value.trim(),
    document.getElementById("cqOpt2").value.trim(),
    document.getElementById("cqOpt3").value.trim(),
  ];
  const question = document.getElementById("cqQuestion").value.trim();
  if (!question || options.some((o) => !o)) {
    showToast("প্রশ্ন ও ৪টি অপশন অবশ্যই পূরণ করুন!");
    return;
  }
  const payload = {
    week: Number(document.getElementById("cqWeek").value),
    day: Number(document.getElementById("cqDay").value),
    subject: document.getElementById("cqSubject").value.trim() || "বাংলা",
    topic: document.getElementById("cqTopic").value.trim() || "Custom",
    importance: document.getElementById("cqImp").value,
    source: document.getElementById("cqSource").value.trim() || "Self",
    question,
    options,
    correctIndex: Number(document.getElementById("cqCorrect").value),
    correctReason: document.getElementById("cqReason").value.trim() || "সঠিক উত্তর।",
    optionNotes: [
      document.getElementById("cqNote0").value.trim() || options[0],
      document.getElementById("cqNote1").value.trim() || options[1],
      document.getElementById("cqNote2").value.trim() || options[2],
      document.getElementById("cqNote3").value.trim() || options[3],
    ],
    trick: document.getElementById("cqTrick").value.trim(),
  };
  await apiPost("/api/custom-question", payload);
  state.data = await apiGet("/api/bootstrap");
  updateTopStats();
  showToast("নতুন MCQ সফলভাবে যুক্ত হয়েছে!");
  renderCurrentView();
}

function launchDailyFromSelect() {
  const w = Number(document.getElementById("dailyExWeek").value);
  const d = Number(document.getElementById("dailyExDay").value);
  startDailyExam(w, d);
}

function shuffleArr(arr) {
  const copy = [...arr];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

function beginExam({ type, title, weekNum = null, dayNum = null, questions }) {
  if (!questions.length) {
    showToast("এই ফিল্টারে কোনো প্রশ্ন পাওয়া যায়নি!");
    return;
  }
  clearExamTimer();
  const totalSec = Math.max(180, questions.length * 45);
  state.activeExam = {
    type,
    title,
    weekNum,
    dayNum,
    questions,
    answers: {},
    submitted: false,
    instantMode: state.instantCheckEnabled,
    result: null,
    remainingSec: totalSec,
    totalSec,
    intervalId: null,
  };
  switchView("exam");
  state.activeExam.intervalId = setInterval(() => {
    if (!state.activeExam || state.activeExam.submitted) return;
    state.activeExam.remainingSec -= 1;
    const el = document.getElementById("examTimerEl");
    if (el) el.textContent = formatSec(state.activeExam.remainingSec);
    if (state.activeExam.remainingSec <= 0) {
      submitExam();
    }
  }, 1000);
}

function clearExamTimer() {
  if (state.activeExam && state.activeExam.intervalId) {
    clearInterval(state.activeExam.intervalId);
  }
}

function formatSec(sec) {
  const m = Math.floor(Math.max(0, sec) / 60);
  const s = Math.max(0, sec) % 60;
  return `${String(m).padStart(2, "0")}:${String(s).padStart(2, "0")}`;
}

function startDailyExam(week, day) {
  const qs = state.data.questions.filter((q) => q.week === week && q.day === day);
  beginExam({
    type: "daily",
    title: `সপ্তাহ ${week}, দিন ${day} — ডেইলি এক্সাম`,
    weekNum: week,
    dayNum: day,
    questions: qs,
  });
}

function startWeeklyExam(week) {
  const qs = shuffleArr(state.data.questions.filter((q) => q.week === week));
  beginExam({
    type: "weekly",
    title: `সপ্তাহ ${week} — সাপ্তাহিক পরীক্ষা ও রিক্যাপ (Fri/Sat)`,
    weekNum: week,
    questions: qs,
  });
}

function startMonthlyExam(limit) {
  const qs = shuffleArr(state.data.questions).slice(0, limit);
  beginExam({
    type: "monthly",
    title: `মাসিক মেগা মক টেস্ট (${qs.length} প্রশ্ন • -০.৫০ নেগেটিভ)`,
    questions: qs,
  });
}

function startFilteredExam() {
  const subj = document.getElementById("customSubjSelect").value;
  const imp = document.getElementById("customImpSelect").value;
  let qs = state.data.questions;
  if (subj !== "All") qs = qs.filter((q) => q.subject === subj);
  if (imp !== "All") qs = qs.filter((q) => q.importance === imp);
  beginExam({
    type: "custom",
    title: `কাস্টম প্র্যাকটিস: ${subj} (${imp})`,
    questions: shuffleArr(qs),
  });
}

function startMistakeRetest() {
  const wrongIds = new Set(state.data.wrongQuestions.map((w) => w.question_id));
  const qs = state.data.questions.filter((q) => wrongIds.has(q.id));
  beginExam({
    type: "mistake_retest",
    title: `ভুল নোটবুক Re-Test (${qs.length} প্রশ্ন)`,
    questions: qs,
  });
}

function toggleDefaultInstantCheck() {
  state.instantCheckEnabled = !state.instantCheckEnabled;
  renderCurrentView();
  showToast(state.instantCheckEnabled ? "Instant Check চালু হয়েছে — প্রতি প্রশ্নের পরই ৪-অপশন ব্যাখ্যা দেখাবে!" : "Standard Exam মোড — পরীক্ষা শেষে সব প্রশ্নের ব্যাখ্যা দেখাবে।");
}

function toggleInstantExamMode() {
  if (!state.activeExam) return;
  state.activeExam.instantMode = !state.activeExam.instantMode;
  state.instantCheckEnabled = state.activeExam.instantMode;
  renderCurrentView();
}

function selectOption(qid, idx) {
  if (!state.activeExam || state.activeExam.submitted) return;
  if (state.activeExam.instantMode && state.activeExam.answers[qid] !== undefined) {
    return;
  }
  if (state.activeExam.answers[qid] === idx) {
    delete state.activeExam.answers[qid];
  } else {
    state.activeExam.answers[qid] = idx;
  }
  renderCurrentView();
}

async function submitExam() {
  const ex = state.activeExam;
  if (!ex || ex.submitted) return;
  clearExamTimer();
  ex.submitted = true;

  let correct = 0, wrong = 0, skipped = 0;
  const wrongIds = [];
  const masteredIds = [];
  const answersRecord = [];
  const subjStats = {};

  for (const q of ex.questions) {
    if (!subjStats[q.subject]) subjStats[q.subject] = { total: 0, correct: 0, wrong: 0, skipped: 0 };
    subjStats[q.subject].total += 1;

    const chosen = ex.answers[q.id];
    if (chosen === undefined) {
      skipped += 1;
      subjStats[q.subject].skipped += 1;
    } else if (chosen === q.correctIndex) {
      correct += 1;
      subjStats[q.subject].correct += 1;
      masteredIds.push(q.id);
    } else {
      wrong += 1;
      subjStats[q.subject].wrong += 1;
      wrongIds.push(q.id);
    }
    answersRecord.push({ qid: q.id, chosen: chosen === undefined ? null : chosen, correctIndex: q.correctIndex });
  }

  const netScore = Number((correct - wrong * 0.5).toFixed(2));
  const durationUsed = ex.totalSec - ex.remainingSec;

  ex.result = { correct, wrong, skipped, netScore, maxScore: ex.questions.length, subjStats };

  const resp = await apiPost("/api/exam-submit", {
    examType: ex.type,
    examTitle: ex.title,
    weekNum: ex.weekNum,
    dayNum: ex.dayNum,
    totalQuestions: ex.questions.length,
    correctCount: correct,
    wrongCount: wrong,
    skippedCount: skipped,
    netScore,
    maxScore: ex.questions.length,
    durationSeconds: durationUsed,
    answers: answersRecord,
    wrongIds,
    masteredIds,
  });

  state.data = resp.bootstrap || (await apiGet("/api/bootstrap"));
  updateTopStats();
  renderCurrentView();
  showToast(`পরীক্ষা সম্পন্ন! নেট স্কোর: ${netScore} / ${ex.questions.length}`);
}

function exitExam() {
  clearExamTimer();
  state.activeExam = null;
  renderCurrentView();
}

function renderActiveExam() {
  const ex = state.activeExam;
  const answeredCount = Object.keys(ex.answers).length;
  const letters = ["ক", "খ", "গ", "ঘ"];

  let resultSummaryHtml = "";
  if (ex.submitted && ex.result) {
    const r = ex.result;
    const pct = r.maxScore ? Math.round((r.netScore / r.maxScore) * 100) : 0;
    resultSummaryHtml = `
      <div class="card stack-sm" style="margin-bottom:16px;border-color:var(--primary)">
        <div class="card-header">
          <div>
            <div class="card-title">ফলাফল ও রিক্যাপ — ${escapeHtml(ex.title)}</div>
            <p class="muted">নেগেটিভ মার্কিং: প্রতিটি ভুলে -০.৫০ কাটা হয়েছে (${r.wrong} × ০.৫০ = -${(r.wrong * 0.5).toFixed(2)})</p>
          </div>
          <div class="row-wrap">
            <span class="badge badge-ok" style="font-size:14px">নেট স্কোর: ${r.netScore} / ${r.maxScore} (${pct}%)</span>
            <button class="ghost-btn" onclick="exitExam()">← এক্সাম সেন্টারে ফিরুন</button>
          </div>
        </div>
        <div class="grid-4">
          <div class="opt-note-item right-note"><strong>✓ সঠিক:</strong> ${r.correct} টি (+${r.correct})</div>
          <div class="opt-note-item" style="border-left-color:var(--danger)"><strong>✕ ভুল:</strong> ${r.wrong} টি (-${(r.wrong * 0.5).toFixed(2)})</div>
          <div class="opt-note-item"><strong>⏭ স্কিপ:</strong> ${r.skipped} টি (০)</div>
          <div class="opt-note-item"><strong>🤖 Agent মন্তব্য:</strong> ${pct >= 65 ? "ক্যাডার-মানের প্রস্তুতি!" : pct >= 50 ? "ভালো, ভুলগুলো রিভিশন দিন" : "ভুল নোটবুক ও রিকভারি কুইজ দিন"}</div>
        </div>
        <div style="margin-top:6px">
          <div class="muted" style="margin-bottom:6px"><strong>বিষয়ভিত্তিক পারফরম্যান্স ব্রেকডাউন:</strong></div>
          <div class="row-wrap">
            ${Object.entries(r.subjStats).map(([s, st]) => `
              <span class="badge badge-rel">${escapeHtml(s)}: ${st.correct}/${st.total} (ভুল ${st.wrong})</span>
            `).join("")}
          </div>
        </div>
      </div>
    `;
  }

  return `
    <div>
      <div class="exam-banner">
        <div>
          <strong style="font-size:15.5px">${escapeHtml(ex.title)}</strong>
          <div class="muted">উত্তর দিয়েছেন: ${answeredCount} / ${ex.questions.length} • নেগেটিভ: -০.৫০ (না জানলে দ্বিতীয়বার ক্লিক করে আনসিলেক্ট করুন)</div>
        </div>
        <div class="row-wrap">
          ${!ex.submitted ? `
            <button class="toggle-pill ${ex.instantMode ? "active" : ""}" onclick="toggleInstantExamMode()">
              ${ex.instantMode ? "⚡ Instant Check: ON" : "⚡ Instant Check: OFF"}
            </button>
          ` : ""}
          ${!ex.submitted ? `<div class="timer-pill" id="examTimerEl">${formatSec(ex.remainingSec)}</div>` : ""}
          ${!ex.submitted
            ? `<button class="btn btn-primary" onclick="submitExam()">জমা দিন ও ৪-অপশন ব্যাখ্যা দেখুন</button>
               <button class="ghost-btn" onclick="exitExam()">বাতিল</button>`
            : `<button class="btn btn-primary" onclick="exitExam()">পরীক্ষা শেষ করুন</button>`
          }
        </div>
      </div>

      ${resultSummaryHtml}

      ${ex.questions.map((q, idx) => {
        const chosen = ex.answers[q.id];
        const revealNow = ex.submitted || (ex.instantMode && chosen !== undefined);
        return `
          <div class="q-card">
            <div class="row-wrap" style="justify-content:space-between">
              <div class="row-wrap">
                <span class="badge badge-rel">প্রশ্ন ${idx + 1}</span>
                <span class="badge badge-imp">${escapeHtml(q.subject)} • ${escapeHtml(q.topic)}</span>
                ${impBadge(q.importance)}
              </div>
              <span class="muted">${escapeHtml(q.source)}</span>
            </div>
            <div class="q-title">${escapeHtml(q.question)}</div>
            <div class="opt-list">
              ${q.options.map((opt, oi) => {
                let cls = "opt-btn";
                if (!revealNow) {
                  if (chosen === oi) cls += " selected";
                } else {
                  if (oi === q.correctIndex) cls += " correct";
                  else if (chosen === oi && chosen !== q.correctIndex) cls += " wrong";
                }
                return `<button class="${cls}" onclick="selectOption('${q.id}', ${oi})">
                  <strong>${letters[oi]})</strong> ${escapeHtml(opt)}
                </button>`;
              }).join("")}
            </div>

            ${revealNow ? `
              <div class="four-option-box">
                <h4>✓ কেন সঠিক উত্তর '${letters[q.correctIndex]}) ${escapeHtml(q.options[q.correctIndex])}'?</h4>
                <p style="font-size:13.5px;margin-bottom:8px">${escapeHtml(q.correctReason)}</p>
                <div class="muted" style="font-weight:700;margin-bottom:4px">৪টি অপশনের সংক্ষিপ্ত বিশ্লেষণ (Option-by-Option Notes):</div>
                ${(q.optionNotes || []).map((note, ni) => `
                  <div class="opt-note-item ${ni === q.correctIndex ? "right-note" : ""}">
                    ${escapeHtml(note)}
                  </div>
                `).join("")}
                ${q.trick ? `<div class="trick-box" style="margin-top:8px"><strong>⚡ মনে রাখার কৌশল:</strong> ${escapeHtml(q.trick)}</div>` : ""}
              </div>
            ` : ""}
          </div>
        `;
      }).join("")}
    </div>
  `;
}

/* ---------------- MISTAKE NOTEBOOK ---------------- */
function renderMistakeNotebook() {
  const wrongMap = new Map(state.data.wrongQuestions.map((w) => [w.question_id, w]));
  const wrongQs = state.data.questions.filter((q) => wrongMap.has(q.id));

  if (!wrongQs.length) {
    return `
      <div class="card stack-sm" style="text-align:center;padding:40px">
        <h2>🎉 আপনার Mistake Notebook একদম খালি!</h2>
        <p class="muted">ডেইলি, সাপ্তাহিক বা মাসিক পরীক্ষা দিলে যেসব প্রশ্ন ভুল হবে, সেগুলো স্বয়ংক্রিয়ভাবে এখানে জমা হবে যাতে আপনি রিভিশন দিয়ে মাস্টার হতে পারেন।</p>
        <div><button class="btn btn-primary" onclick="switchView('exam')">পরীক্ষা দিতে যান →</button></div>
      </div>
    `;
  }

  return `
    <div class="stack-md">
      <div class="card">
        <div class="card-header">
          <div>
            <div class="card-title">আপনার ভুল করা ${wrongQs.length}টি প্রশ্ন (Weak Area Killer)</div>
            <div class="muted">শুক্র ও শনিবারের রিক্যাপে এই প্রশ্নগুলো একবার Re-Test দিলে স্থায়ীভাবে মনে থাকবে।</div>
          </div>
          <button class="btn btn-primary" onclick="startMistakeRetest()">🎯 সব ভুল প্রশ্নের Re-Test দিন</button>
        </div>
      </div>

      ${wrongQs.map((q) => {
        const meta = wrongMap.get(q.id);
        return `
          <div class="q-card">
            <div class="row-wrap" style="justify-content:space-between">
              <div class="row-wrap">
                <span class="badge badge-most">ভুল হয়েছে ${meta.wrong_count} বার</span>
                <span class="badge badge-rel">${escapeHtml(q.subject)} • ${escapeHtml(q.topic)}</span>
                ${impBadge(q.importance)}
              </div>
              <button class="btn btn-primary" onclick="markWrongMastered('${q.id}')">✓ আয়ত্ত হয়েছে (সরান)</button>
            </div>
            <div class="q-title">${escapeHtml(q.question)}</div>
            <div class="four-option-box">
              <h4>✓ সঠিক উত্তর: ${escapeHtml(q.options[q.correctIndex])}</h4>
              <p style="font-size:13.5px;margin-bottom:8px">${escapeHtml(q.correctReason)}</p>
              ${(q.optionNotes || []).map((note, ni) => `
                <div class="opt-note-item ${ni === q.correctIndex ? "right-note" : ""}">${escapeHtml(note)}</div>
              `).join("")}
              ${q.trick ? `<div class="trick-box" style="margin-top:8px"><strong>⚡ ট্রিক:</strong> ${escapeHtml(q.trick)}</div>` : ""}
            </div>
          </div>
        `;
      }).join("")}
    </div>
  `;
}

async function markWrongMastered(qid) {
  state.data = await apiPost("/api/wrong-master", { questionId: qid });
  updateTopStats();
  renderCurrentView();
  showToast("প্রশ্নটি Mastered হিসেবে সংরক্ষিত হয়েছে!");
}

/* ---------------- PATTERNS & BLUEPRINT ---------------- */
function renderPatterns() {
  const bp = state.data.blueprint;
  const wb = state.data.writtenBlueprint;

  return `
    <div class="stack-md">
      <div class="tab-bar">
        <button class="tab-btn ${state.patternTab === "preli" ? "active" : ""}" onclick="setPatternTab('preli')">৫০তম বিসিএস প্রিলি (২০০ নম্বর)</button>
        <button class="tab-btn ${state.patternTab === "analyzer" ? "active" : ""}" onclick="setPatternTab('analyzer')">Question Maker's Trap Analyzer</button>
        <button class="tab-btn ${state.patternTab === "written" ? "active" : ""}" onclick="setPatternTab('written')">লিখিত (৯০০) ও PSC নন-ক্যাডার ম্যাপ</button>
      </div>

      ${state.patternTab === "preli" ? `
        <div class="card stack-sm">
          <div class="card-header">
            <div>
              <div class="card-title">${escapeHtml(bp.title)}</div>
              <p class="muted">${escapeHtml(bp.note)}</p>
            </div>
            <span class="badge badge-ok">সেইফ স্কোর: ${escapeHtml(bp.safeScore)}</span>
          </div>
          <table class="data-table">
            <thead><tr><th>বিষয়</th><th>নম্বর</th><th>লক্ষ্যমাত্রা</th><th>বিন্যাস ও গুরুত্ব</th><th>অবশ্যপাঠ্য টপিকসমূহ</th></tr></thead>
            <tbody>
              ${bp.subjects.map((s) => `
                <tr>
                  <td><strong>${escapeHtml(s.name)}</strong></td>
                  <td><strong>${s.marks}</strong></td>
                  <td><span class="badge badge-ok">${s.target}+</span></td>
                  <td><div class="muted">${escapeHtml(s.split)}</div><span class="badge badge-imp">${escapeHtml(s.priority)}</span></td>
                  <td style="font-size:12.5px">${s.mustTopics.map(escapeHtml).join(" • ")}</td>
                </tr>
              `).join("")}
            </tbody>
          </table>
        </div>
      ` : ""}

      ${state.patternTab === "analyzer" ? `
        <div class="grid-2">
          ${state.data.patternAnalysis.map((p) => `
            <div class="card stack-sm">
              <div class="card-title">${escapeHtml(p.subject)}</div>
              <div class="opt-note-item right-note"><strong>🎯 প্রশ্নকর্তার মাইন্ডসেট:</strong> ${escapeHtml(p.makerMindset)}</div>
              <div>
                <strong style="font-size:13px;color:var(--primary)">Most Important টপিক:</strong>
                <ul style="padding-left:18px;font-size:13px;margin-top:4px">
                  ${p.highYield.map((h) => `<li>${escapeHtml(h)}</li>`).join("")}
                </ul>
              </div>
              <div class="trick-box">
                <strong>⚠️ কমন ফাঁদ (Common Traps):</strong>
                <ul style="padding-left:18px;margin-top:4px">
                  ${p.commonTraps.map((t) => `<li>${escapeHtml(t)}</li>`).join("")}
                </ul>
              </div>
            </div>
          `).join("")}
        </div>
      ` : ""}

      ${state.patternTab === "written" ? `
        <div class="grid-2">
          <div class="card stack-sm">
            <div class="card-title">${escapeHtml(wb.title)}</div>
            <p class="muted">${escapeHtml(wb.passMark)}</p>
            <table class="data-table">
              <thead><tr><th>বিষয়</th><th>নম্বর</th><th>ছাত্রাবস্থায় করণীয়</th></tr></thead>
              <tbody>
                ${wb.subjects.map((s) => `
                  <tr>
                    <td><strong>${escapeHtml(s.name)}</strong></td>
                    <td><strong>${s.marks}</strong></td>
                    <td style="font-size:13px">${escapeHtml(s.studentFoundation)}</td>
                  </tr>
                `).join("")}
              </tbody>
            </table>
          </div>

          <div class="card stack-sm">
            <div class="card-title">PSC ও অন্যান্য সরকারি চাকরির সাথে সিলেবাস ওভারল্যাপ</div>
            <p class="muted">বিসিএসের প্রস্তুতি নিলে বাংলাদেশের প্রায় সব সরকারি চাকরির জেনারেল অংশ একসাথে কভার হয়ে যায়:</p>
            ${wb.pscAndGovtOverlap.map((o) => `
              <div class="opt-note-item right-note">
                <div class="row-wrap" style="justify-content:space-between">
                  <strong>${escapeHtml(o.exam)}</strong>
                  <span class="badge badge-ok">ওভারল্যাপ: ${escapeHtml(o.overlap)}</span>
                </div>
                <p style="font-size:13px;margin-top:4px">${escapeHtml(o.note)}</p>
              </div>
            `).join("")}
          </div>
        </div>
      ` : ""}
    </div>
  `;
}

function setPatternTab(tab) { state.patternTab = tab; renderCurrentView(); }

/* ---------------- BOOK HUB ---------------- */
function renderBooks() {
  return `
    <div class="stack-md">
      <div class="card">
        <div class="card-header">
          <div>
            <div class="card-title">এক বইয়ে সীমাবদ্ধ থাকার কৌশল (Book Hoarding এড়ান)</div>
            <p class="muted">সব পাবলিশারের সব বই পড়ার দরকার নেই—প্রতি বিষয়ে ১টি মূল গাইড + NCTB বোর্ড বই + বিগত প্রশ্নব্যাংক বারবার রিভিশন দিন।</p>
          </div>
          <button class="btn btn-secondary" onclick="switchView('intel')">+ নতুন বই যোগ করুন</button>
        </div>
      </div>

      <div class="grid-2">
        ${state.data.bookRecommendations.map((b) => {
          const st = state.data.booksState[b.id] || { completed_chapters: 0, notes: "" };
          const pct = Math.min(100, Math.round((st.completed_chapters / b.totalChapters) * 100));
          return `
            <div class="card stack-sm">
              <div class="row-wrap" style="justify-content:space-between">
                <span class="badge badge-rel">${escapeHtml(b.subject)}</span>
                <span class="muted">${escapeHtml(b.publisher)}</span>
              </div>
              <div class="card-title">${escapeHtml(b.bookName)}</div>
              <p style="font-size:13px"><strong>কেন পড়বেন:</strong> ${escapeHtml(b.whyUse)}</p>
              <div class="opt-note-item right-note"><strong>পড়ার কৌশল:</strong> ${escapeHtml(b.howToRead)}</div>
              <div class="muted" style="font-size:12px">বিকল্প: ${escapeHtml(b.alternatives)}</div>

              <div class="progress-track"><div class="progress-fill" style="width:${pct}%"></div></div>
              <div class="row-wrap" style="justify-content:space-between">
                <span class="muted">সম্পন্ন অধ্যায়: <strong>${st.completed_chapters} / ${b.totalChapters}</strong> (${pct}%)</span>
                <div class="row-wrap">
                  <button class="ghost-btn" onclick="updateBookChapter('${b.id}', ${Math.max(0, st.completed_chapters - 1)})">-</button>
                  <button class="btn btn-primary" onclick="updateBookChapter('${b.id}', ${Math.min(b.totalChapters, st.completed_chapters + 1)})">+ অধ্যায়</button>
                </div>
              </div>
            </div>
          `;
        }).join("")}
      </div>
    </div>
  `;
}

async function updateBookChapter(bookId, completedChapters) {
  const existing = state.data.booksState[bookId] || { notes: "" };
  await apiPost("/api/book-progress", { bookId, completedChapters, notes: existing.notes || "" });
  state.data.booksState[bookId] = { completed_chapters: completedChapters, notes: existing.notes || "" };
  renderCurrentView();
  showToast("বইয়ের অধ্যায় অগ্রগতি সেভ হয়েছে!");
}

/* ---------------- TRICKS & PERSONAL NOTES ---------------- */
function renderTricksAndNotes() {
  const subjects = ["All", ...new Set(state.data.tricksVault.map((t) => t.subject))];
  const filteredTricks = state.tricksFilter === "All"
    ? state.data.tricksVault
    : state.data.tricksVault.filter((t) => t.subject === state.tricksFilter);

  return `
    <div class="stack-md">
      <div class="card">
        <div class="card-header">
          <div>
            <div class="card-title">⚡ BCS Memory Tricks &amp; Shortcut Formulas</div>
            <div class="muted">এক নজরে মনে রাখার ছন্দ, ফর্মুলা ও কনফিউশন কিলার।</div>
          </div>
          <div class="tab-bar" style="margin-bottom:0">
            ${subjects.map((s) => `
              <button class="tab-btn ${state.tricksFilter === s ? "active" : ""}" onclick="setTricksFilter('${escapeHtml(s)}')">${escapeHtml(s)}</button>
            `).join("")}
          </div>
        </div>
      </div>

      <div class="grid-2">
        ${filteredTricks.map((t) => `
          <div class="card stack-sm">
            <div class="row-wrap" style="justify-content:space-between">
              <span class="badge badge-imp">${escapeHtml(t.subject)}</span>
            </div>
            <div class="card-title">${escapeHtml(t.title)}</div>
            <div class="trick-box"><strong>সূত্র/ছন্দ:</strong> ${escapeHtml(t.trick)}</div>
            <p style="font-size:13.5px">${escapeHtml(t.detail)}</p>
          </div>
        `).join("")}
      </div>

      <div class="grid-2">
        <div class="card stack-sm">
          <div class="card-title">📝 আমার পার্সোনাল শর্ট নোট লিখুন</div>
          <input id="noteTitle" placeholder="নোটের শিরোনাম (যেমন: ৪৬তম বিসিএস সাম্প্রতিক নোট)" />
          <input id="noteSubject" placeholder="বিষয় (যেমন: বাংলাদেশ / English / গণিত)" value="বাংলাদেশ" />
          <textarea id="noteContent" rows="5" placeholder="এখানে আপনার নিজের শর্ট নোট, তারিখ বা সূত্র লিখুন..."></textarea>
          <button class="btn btn-primary" onclick="saveUserNote()">নোট সংরক্ষণ করুন</button>
        </div>

        <div class="card stack-sm">
          <div class="card-title">সংরক্ষিত পার্সোনাল নোটসমূহ (${state.data.userNotes.length})</div>
          ${state.data.userNotes.length ? state.data.userNotes.map((n) => `
            <div class="opt-note-item right-note">
              <div class="row-wrap" style="justify-content:space-between">
                <strong>${escapeHtml(n.title)}</strong>
                <div class="row-wrap">
                  <span class="badge badge-rel">${escapeHtml(n.subject)}</span>
                  <button class="btn-danger" style="padding:3px 8px;border-radius:6px;border:none;cursor:pointer" onclick="deleteUserNote(${n.id})">মুছুন</button>
                </div>
              </div>
              <p style="font-size:13px;margin-top:6px;white-space:pre-wrap">${escapeHtml(n.content)}</p>
            </div>
          `).join("") : `<p class="muted">এখনো কোনো ব্যক্তিগত নোট সংরক্ষণ করেননি। বাম পাশ থেকে নোট লিখুন।</p>`}
        </div>
      </div>
    </div>
  `;
}

function setTricksFilter(s) { state.tricksFilter = s; renderCurrentView(); }

async function saveUserNote() {
  const title = document.getElementById("noteTitle").value.trim();
  const subject = document.getElementById("noteSubject").value.trim() || "General";
  const content = document.getElementById("noteContent").value.trim();
  if (!title || !content) {
    showToast("নোটের শিরোনাম ও বিবরণ লিখুন!");
    return;
  }
  const res = await apiPost("/api/notes", { title, subject, content });
  state.data.userNotes = res.notes;
  renderCurrentView();
  showToast("নোট সফলভাবে সেভ হয়েছে!");
}

async function deleteUserNote(id) {
  const res = await apiPost("/api/notes/delete", { id });
  state.data.userNotes = res.notes;
  renderCurrentView();
  showToast("নোট মুছে ফেলা হয়েছে।");
}

/* ---------------- WRITTEN LAB (900 MARKS + PHOTO EVALUATOR) ---------------- */
function renderWrittenLab() {
  const allW = state.data.writtenQuestions || [];
  const subs = state.data.writtenSubmissions || [];
  const settings = state.data.settings || {};
  const subjects = ["All", ...new Set(allW.map((q) => q.subject))];
  const filtered = allW.filter((q) => state.writtenSubject === "All" || q.subject === state.writtenSubject);
  const currentQ = filtered.find((q) => q.id === state.writtenSelectedId) || filtered[0] || allW[0];
  if (currentQ && state.writtenSelectedId !== currentQ.id && !state.writtenUseCustom) {
    state.writtenSelectedId = currentQ.id;
  }

  const savedKey = settings.gemini_api_key || "";
  const savedModel = settings.gemini_model || "gemini-3.8-flash";

  return `
    <div class="stack-md">
      <!-- Gemini API + Mode Bar -->
      <div class="card stack-sm" style="border-color:var(--secondary)">
        <div class="card-header">
          <div>
            <div class="card-title">🤖 Written Khata Evaluator Settings (Gemini API + Antigravity ফ্রি চ্যাট + অফলাইন)</div>
            <p class="muted">খাতায় লিখে ছবি তুলুন ও এখানে আপলোড করুন। আপনার Gemini API Key থাকলে অ্যাপের ভেতরেই অটো-মার্কিং ও ভুল ধরে দেবে; আর Key না থাকলে ১-ক্লিকে Antigravity বা ফ্রি Gemini চ্যাটে দেওয়ার প্রম্পট ও সেভ করা ছবি রেডি করে দেবে।</p>
          </div>
          <span class="badge ${savedKey ? "badge-ok" : "badge-imp"}">${savedKey ? "✓ Gemini Key Configured" : "Free Chat / Offline Mode Ready"}</span>
        </div>
        <div class="grid-3">
          <input id="geminiApiKeyInput" type="password" placeholder="${savedKey ? "নতুন Key দিলে আপডেট হবে (বর্তমানে সেভ আছে)" : "আপনার Gemini API Key দিন (ঐচ্ছিক)"}" />
          <select id="geminiModelSelect">
            <option value="gemini-3.8-flash" ${savedModel === "gemini-3.8-flash" ? "selected" : ""}>gemini-3.8-flash (দ্রুত ও সাশ্রয়ী — Recommended)</option>
            <option value="gemini-4-hydrogen" ${savedModel === "gemini-4-hydrogen" ? "selected" : ""}>gemini-4-hydrogen (গভীর লিখিত বিশ্লেষণ)</option>
          </select>
          <button class="btn btn-secondary" onclick="saveGeminiConfig()">⚙️ Gemini সেটিংস সেভ করুন</button>
        </div>
      </div>

      <div class="grid-2" style="align-items:start">
        <!-- Left: Question Picker + Handwritten Photo Upload + Submit -->
        <div class="card stack-sm">
          <div class="card-header">
            <div class="card-title">১. লিখিত প্রশ্ন বাছাই ও খাতা আপলোড</div>
            <button class="toggle-pill ${state.writtenUseCustom ? "active" : ""}" onclick="toggleWrittenCustomMode()">
              ${state.writtenUseCustom ? "← সাজেশন প্রশ্নব্যাংকে ফিরুন" : "+ নিজস্ব লিখিত প্রশ্ন লিখুন"}
            </button>
          </div>

          ${!state.writtenUseCustom ? `
            <div class="row-wrap">
              ${subjects.map((s) => `
                <button class="chip-btn ${state.writtenSubject === s ? "active" : ""}" onclick="setWrittenSubject('${escapeHtml(s)}')">${s === "All" ? "সব বিষয়" : escapeHtml(s)}</button>
              `).join("")}
            </div>

            <select id="writtenQuestionSelect" onchange="selectWrittenQuestion(this.value)">
              ${filtered.map((q) => `
                <option value="${q.id}" ${currentQ && q.id === currentQ.id ? "selected" : ""}>
                  [${escapeHtml(q.subject)} • ${q.marks} নম্বর] ${escapeHtml(q.question.slice(0, 72))}${q.question.length > 72 ? "..." : ""}
                </option>
              `).join("")}
            </select>

            ${currentQ ? `
              <div class="four-option-box" style="margin-top:4px">
                <div class="row-wrap" style="justify-content:space-between;margin-bottom:6px">
                  <span class="badge badge-imp">${escapeHtml(currentQ.paper)}</span>
                  <span class="badge badge-most">পূর্ণমান: ${currentQ.marks}</span>
                </div>
                <p style="font-weight:700;font-size:14.5px;white-space:pre-wrap">${escapeHtml(currentQ.question)}</p>
                <details style="margin-top:8px">
                  <summary style="cursor:pointer;font-size:12.5px;color:var(--primary);font-weight:700">📌 পরীক্ষক কী কী দেখে নম্বর দেন (Rubric) ও মডেল উত্তর</summary>
                  <ul class="bullet-list" style="margin-top:6px">
                    ${(currentQ.rubric || []).map((r) => `<li>${escapeHtml(r)}</li>`).join("")}
                  </ul>
                  <div class="trick-box" style="margin-top:8px;white-space:pre-wrap"><strong>মডেল উত্তর:</strong>\n${escapeHtml(currentQ.sampleAnswer || "")}</div>
                </details>
              </div>
            ` : ""}
          ` : `
            <div class="stack-sm">
              <div class="grid-2">
                <select id="customWrittenSubj">
                  <option value="বাংলা">বাংলা (২০০)</option>
                  <option value="English">English (200)</option>
                  <option value="বাংলাদেশ বিষয়াবলি">বাংলাদেশ বিষয়াবলি (২০০)</option>
                  <option value="আন্তর্জাতিক বিষয়াবলি">আন্তর্জাতিক বিষয়াবলি (১০০)</option>
                  <option value="গাণিতিক যুক্তি">গাণিতিক যুক্তি (৫০)</option>
                  <option value="সাধারণ বিজ্ঞান ও প্রযুক্তি">সাধারণ বিজ্ঞান ও প্রযুক্তি (১০০)</option>
                </select>
                <input id="customWrittenMarks" type="number" min="1" max="50" value="15" placeholder="পূর্ণমান (Marks)" />
              </div>
              <textarea id="customWrittenPrompt" rows="3" placeholder="যেকোনো বই বা বিগত BCS লিখিত প্রশ্ন এখানে লিখুন..."></textarea>
            </div>
          `}

          <!-- Photo Upload Dropzone -->
          <div>
            <div class="muted" style="font-weight:700;margin-bottom:6px">২. খাতায় লেখা উত্তরের ছবি আপলোড করুন (JPG/PNG/WEBP):</div>
            <label class="upload-dropzone" for="writtenPhotoInput" style="display:block">
              <input id="writtenPhotoInput" type="file" accept="image/*" style="display:none" onchange="handleWrittenImageChange(event)" />
              ${state.writtenUploadDataUrl
                ? `<div class="badge badge-ok">✓ ছবি যুক্ত হয়েছে: ${escapeHtml(state.writtenUploadFilename)}</div>
                   <img src="${state.writtenUploadDataUrl}" class="upload-preview-img" alt="Uploaded handwritten preview" />`
                : `<div style="font-size:22px">📷</div>
                   <div style="font-weight:700;margin-top:4px">খাতার ছবি সিলেক্ট করতে এখানে ক্লিক করুন</div>
                   <p class="muted">ফোন বা ওয়েবক্যাম দিয়ে তোলা হাতের লেখার স্পষ্ট ছবি আপলোড করুন</p>`
              }
            </label>
            ${state.writtenUploadDataUrl ? `<button class="ghost-btn" style="margin-top:6px" onclick="clearWrittenImage()">✕ ছবি সরান</button>` : ""}
          </div>

          <div>
            <div class="muted" style="font-weight:700;margin-bottom:6px">৩. অথবা উত্তর এখানে টাইপ করুন (ছবির সাথে বা আলাদাভাবে):</div>
            <textarea id="writtenTypedInput" rows="5" placeholder="বাংলা বা ইংরেজিতে আপনার লিখিত উত্তর লিখুন (শুধু ছবি দিলেও খাতা চেক হবে)..." oninput="state.writtenTypedAnswer = this.value">${escapeHtml(state.writtenTypedAnswer)}</textarea>
          </div>

          <div class="grid-2" style="align-items:center">
            <input id="writtenSelfScore" type="number" step="0.5" min="0" max="50" placeholder="অফলাইন সেল্ফ-নম্বর (ঐচ্ছিক)" />
            <span class="muted" style="font-size:12px">Gemini API ছাড়া নিজস্ব মার্ক বসাতে চাইলে এখানে নম্বর দিন।</span>
          </div>

          <div class="stack-sm">
            <button class="btn btn-primary" ${state.writtenSubmitting ? "disabled" : ""} onclick="submitWrittenAnswer('gemini')">
              ${state.writtenSubmitting ? "⏳ মূল্যায়ন চলছে..." : "🤖 Gemini API দিয়ে খাতা দেখুন (Mark + ভুল + Notes)"}
            </button>
            <div class="grid-2">
              <button class="btn btn-amber" ${state.writtenSubmitting ? "disabled" : ""} onclick="submitWrittenAnswer('prepare_chat')">
                💬 Antigravity / ফ্রি চ্যাটে চেক প্রম্পট কপি করুন
              </button>
              <button class="btn btn-secondary" ${state.writtenSubmitting ? "disabled" : ""} onclick="submitWrittenAnswer('self_rubric')">
                ✅ অফলাইন রুব্রিক চেক ও সেভ
              </button>
            </div>
          </div>

          ${state.writtenLastError ? `
            <div class="opt-note-item" style="border-left-color:var(--danger);background:var(--danger-soft)">
              <strong>⚠️ তথ্য/ত্রুটি:</strong> ${escapeHtml(state.writtenLastError)}
            </div>
          ` : ""}
        </div>

        <!-- Right: Chat Prompt Export & Graded Submission History -->
        <div class="stack-md">
          ${state.writtenLastChatPrompt ? `
            <div class="card stack-sm" style="border-color:var(--amber)">
              <div class="card-header">
                <div class="card-title">💬 Antigravity / ফ্রি Gemini চ্যাটের জন্য রেডি প্রম্পট</div>
                <button class="btn btn-amber" onclick="copyWrittenChatPrompt()">📋 প্রম্পট কপি করুন</button>
              </div>
              ${state.writtenLastImagePath ? `
                <div class="opt-note-item right-note" style="font-size:12.5px">
                  <strong>📷 সেভ করা ছবির পাথ:</strong> <code>${escapeHtml(state.writtenLastImagePath)}</code><br/>
                  <span class="muted">টিপস: এই ছবিটি সরাসরি Antigravity চ্যাটে বা gemini.google.com-এ Attach করে নিচের প্রম্পটটি পেস্ট করুন — সাথে সাথেই মার্কিং ও ভুল ধরে দেবে!</span>
                </div>
              ` : ""}
              <div class="written-prompt-box" id="writtenChatPromptBox">${escapeHtml(state.writtenLastChatPrompt)}</div>
            </div>
          ` : ""}

          <div class="card stack-sm">
            <div class="card-header">
              <div>
                <div class="card-title">📚 মূল্যায়িত খাতা ও নোটস হিস্ট্রি (${subs.length})</div>
                <p class="muted">প্রতিটি খাতার নম্বর, ঠিক/ভুল দিক এবং পরীক্ষকের পরামর্শ এখানে সংরক্ষিত থাকবে।</p>
              </div>
            </div>

            ${subs.length ? subs.map((s) => {
              const modeLabel = s.evaluator_mode === "gemini" ? "🤖 Gemini Examiner" : s.evaluator_mode === "prepare_chat" ? "💬 Chat Export" : "✅ Offline Rubric";
              const pct = s.max_marks ? Math.round((s.awarded_marks / s.max_marks) * 100) : 0;
              return `
                <div class="four-option-box stack-sm" style="margin-top:4px">
                  <div class="row-wrap" style="justify-content:space-between">
                    <div class="row-wrap">
                      <span class="badge badge-imp">${escapeHtml(s.subject)}</span>
                      <span class="badge badge-rel">${modeLabel}</span>
                    </div>
                    <div class="row-wrap">
                      <span class="badge ${pct >= 65 ? "badge-ok" : pct >= 45 ? "badge-imp" : "badge-most"}" style="font-size:13px">নম্বর: ${s.awarded_marks} / ${s.max_marks} (${pct}%)</span>
                      <span class="muted" style="font-size:11.5px">${escapeHtml((s.created_at || "").slice(0, 16))}</span>
                    </div>
                  </div>

                  <div style="font-weight:700;font-size:13.5px">${escapeHtml(s.question_title)}</div>

                  ${s.imageUrl ? `
                    <div>
                      <a href="${escapeHtml(s.imageUrl)}" target="_blank" title="পূর্ণ সাইজে দেখতে ক্লিক করুন">
                        <img src="${escapeHtml(s.imageUrl)}" class="written-thumb" alt="Graded answer script" />
                      </a>
                    </div>
                  ` : ""}

                  ${s.typed_answer ? `
                    <details>
                      <summary class="muted" style="cursor:pointer;font-size:12.5px">আপনার টাইপ করা উত্তর দেখুন</summary>
                      <p style="font-size:12.5px;margin-top:4px;white-space:pre-wrap">${escapeHtml(s.typed_answer)}</p>
                    </details>
                  ` : ""}

                  ${(s.strengths || []).length ? `
                    <div class="opt-note-item right-note">
                      <strong>✓ কী কী ঠিক হয়েছে:</strong>
                      <ul class="bullet-list" style="margin-top:4px">
                        ${s.strengths.map((st) => `<li>${escapeHtml(st)}</li>`).join("")}
                      </ul>
                    </div>
                  ` : ""}

                  ${(s.mistakes || []).length ? `
                    <div class="opt-note-item" style="border-left-color:var(--danger)">
                      <strong>✕ ভুল ও যে জায়গায় উন্নতি দরকার:</strong>
                      <ul class="bullet-list" style="margin-top:4px">
                        ${s.mistakes.map((mk) => `<li>${escapeHtml(mk)}</li>`).join("")}
                      </ul>
                    </div>
                  ` : ""}

                  ${s.improvement_notes ? `
                    <div class="trick-box" style="white-space:pre-wrap"><strong>📝 রিভিশন ও সংশোধিত নোটস:</strong>\n${escapeHtml(s.improvement_notes)}</div>
                  ` : ""}

                  <div class="row-wrap" style="justify-content:space-between">
                    <span class="muted" style="font-size:12px">${escapeHtml(s.raw_feedback || "")}</span>
                    <div class="row-wrap">
                      <button class="btn btn-secondary" style="padding:5px 10px;font-size:12px" onclick="saveWrittenNote(${s.id})">📌 My Notes-এ সেভ</button>
                      <button class="btn-danger" style="padding:5px 10px;font-size:12px;border-radius:8px;border:none;cursor:pointer" onclick="deleteWrittenSubmission(${s.id})">🗑️</button>
                    </div>
                  </div>
                </div>
              `;
            }).join("") : `<p class="muted">এখনো কোনো লিখিত খাতা জমা দেওয়া হয়নি। বাম পাশ থেকে একটি প্রশ্ন নিয়ে খাতার ছবি আপলোড করে শুরু করুন!</p>`}
          </div>
        </div>
      </div>
    </div>
  `;
}

function setWrittenSubject(s) {
  state.writtenSubject = s;
  state.writtenSelectedId = null;
  renderCurrentView();
}

function selectWrittenQuestion(id) {
  state.writtenSelectedId = id;
  state.writtenLastError = "";
  renderCurrentView();
}

function toggleWrittenCustomMode() {
  state.writtenUseCustom = !state.writtenUseCustom;
  renderCurrentView();
}

function handleWrittenImageChange(event) {
  const file = event.target.files && event.target.files[0];
  if (!file) return;
  const reader = new FileReader();
  reader.onload = () => {
    state.writtenUploadDataUrl = String(reader.result || "");
    state.writtenUploadFilename = file.name || "answer.jpg";
    renderCurrentView();
    showToast("খাতার ছবি লোড হয়েছে!");
  };
  reader.readAsDataURL(file);
}

function clearWrittenImage() {
  state.writtenUploadDataUrl = "";
  state.writtenUploadFilename = "";
  renderCurrentView();
}

async function saveGeminiConfig() {
  const keyInput = document.getElementById("geminiApiKeyInput");
  const modelSelect = document.getElementById("geminiModelSelect");
  const payload = { gemini_model: modelSelect ? modelSelect.value : "gemini-3.8-flash" };
  const newKey = keyInput ? keyInput.value.trim() : "";
  if (newKey) payload.gemini_api_key = newKey;
  state.data = await apiPost("/api/settings", payload);
  renderCurrentView();
  showToast("Gemini API সেটিংস সেভ হয়েছে!");
}

async function submitWrittenAnswer(mode) {
  if (state.writtenSubmitting) return;
  const typedEl = document.getElementById("writtenTypedInput");
  if (typedEl) state.writtenTypedAnswer = typedEl.value;
  const selfScoreEl = document.getElementById("writtenSelfScore");
  const selfScore = selfScoreEl && selfScoreEl.value !== "" ? Number(selfScoreEl.value) : null;

  let questionId = state.writtenSelectedId;
  let customQuestion = null;
  if (state.writtenUseCustom) {
    const qText = (document.getElementById("customWrittenPrompt")?.value || "").trim();
    if (!qText) {
      showToast("অনুগ্রহ করে কাস্টম লিখিত প্রশ্নটি লিখুন!");
      return;
    }
    questionId = `wr-custom-${Date.now()}`;
    customQuestion = {
      subject: document.getElementById("customWrittenSubj")?.value || "বাংলাদেশ বিষয়াবলি",
      marks: Number(document.getElementById("customWrittenMarks")?.value || 15),
      question: qText,
    };
  }

  if (!state.writtenUploadDataUrl && !state.writtenTypedAnswer.trim()) {
    showToast("খাতার ছবি আপলোড করুন অথবা উত্তর টাইপ করুন!");
    return;
  }

  state.writtenSubmitting = true;
  state.writtenLastError = "";
  renderCurrentView();

  try {
    const modelSel = document.getElementById("geminiModelSelect");
    const keyInput = document.getElementById("geminiApiKeyInput");
    const resp = await fetch("/api/written/submit", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        questionId,
        customQuestion,
        typedAnswer: state.writtenTypedAnswer,
        imageBase64: state.writtenUploadDataUrl,
        imageFilename: state.writtenUploadFilename,
        mode,
        selfScore,
        geminiModel: modelSel ? modelSel.value : undefined,
        geminiApiKey: keyInput && keyInput.value.trim() ? keyInput.value.trim() : undefined,
      }),
    });
    const res = await resp.json();
    if (res.chatPrompt) state.writtenLastChatPrompt = res.chatPrompt;
    if (res.imageAbsPath) state.writtenLastImagePath = res.imageAbsPath;

    if (!resp.ok || res.error) {
      state.writtenLastError = res.error || "মূল্যায়ন ব্যর্থ হয়েছে।";
      showToast("সমস্যা হয়েছে — নিচের নির্দেশনা বা ফ্রি চ্যাট প্রম্পট দেখুন।");
    } else {
      state.data = res.bootstrap;
      updateTopStats();
      if (mode === "prepare_chat" && state.writtenLastChatPrompt) {
        try {
          await navigator.clipboard.writeText(state.writtenLastChatPrompt);
          showToast("প্রম্পট কপি হয়েছে! ছবি + প্রম্পট Antigravity বা Gemini চ্যাটে দিন।");
        } catch {
          showToast("প্রম্পট ও ছবির পাথ তৈরি হয়েছে — ডান পাশ থেকে কপি করুন!");
        }
      } else {
        showToast(mode === "gemini" ? "Gemini দিয়ে খাতা মূল্যায়ন সম্পন্ন!" : "খাতা সেভ ও অফলাইন রুব্রিক চেক সম্পন্ন!");
      }
    }
  } catch (err) {
    state.writtenLastError = String(err);
    showToast("সার্ভার সংযোগে সমস্যা হয়েছে।");
  } finally {
    state.writtenSubmitting = false;
    renderCurrentView();
  }
}

async function copyWrittenChatPrompt() {
  if (!state.writtenLastChatPrompt) return;
  try {
    await navigator.clipboard.writeText(state.writtenLastChatPrompt);
    showToast("প্রম্পট ক্লিপবোর্ডে কপি হয়েছে!");
  } catch {
    showToast("কপি করতে বক্স থেকে টেক্সট সিলেক্ট করে Ctrl+C চাপুন।");
  }
}

async function saveWrittenNote(submissionId) {
  state.data = await apiPost("/api/written/save-note", { submissionId });
  renderCurrentView();
  showToast("লিখিত নোট ও ভুল-সংশোধন My Notes-এ সেভ হয়েছে!");
}

async function deleteWrittenSubmission(submissionId) {
  state.data = await apiPost("/api/written/delete", { submissionId });
  renderCurrentView();
  showToast("জমা দেওয়া খাতাটি মুছে ফেলা হয়েছে।");
}

/* ---------------- EVENT WIRING ---------------- */
document.getElementById("navList").addEventListener("click", (e) => {
  const btn = e.target.closest(".nav-btn");
  if (!btn) return;
  switchView(btn.dataset.view);
});

document.getElementById("studentModeSelect").addEventListener("change", async (e) => {
  const mode = e.target.value;
  state.data = await apiPost("/api/settings", { student_mode: mode });
  updateModeHint(mode);
  if (state.currentView === "dashboard") renderCurrentView();
  showToast("স্টুডেন্ট রুটিন মোড আপডেট হয়েছে!");
});

document.getElementById("themeToggleBtn").addEventListener("click", async () => {
  const isLight = document.body.classList.toggle("theme-light");
  document.body.classList.toggle("theme-dark", !isLight);
  state.data = await apiPost("/api/settings", { theme: isLight ? "light" : "dark" });
});

bootstrap();
