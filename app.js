/**
 * 國中英文互動教學模擬系統 - 主控邏輯
 * 支援：單字拼寫、句子填空、文法與時事閱讀、聽音拼寫 (Web Speech TTS)、
 *       AI 口說發音評分 (Google Gemini Interactions API + 瀏覽器語音備援)
 */

(() => {
  const DATA = window.ENGLISH_SIM_DATA;
  const STORAGE_KEY_API = "jh_english_gemini_api_key";
  const STORAGE_KEY_MODEL = "jh_english_gemini_model";
  const STORAGE_KEY_INPUT_MODE = "jh_english_input_mode";

  const state = {
    sectionId: "vocab",
    indices: {
      vocab: 0,
      cloze: 0,
      grammar_reading: 0,
      listening: 0,
      speaking: 0
    },
    results: {}, // { [qId]: { isCorrect, userAnswer, correctAnswer, explanation, aiScore?, heardText?, tips?, audioUrl?, handwritingImage? } }
    activeQuestions: {}, // 目前抽出的 5 大單元各 5 題（共 25 題，可隨時刷新）
    vocabHintShown: {},
    passageZhShown: {},
    lastAutoSpokenVocabId: null,
    pendingAutoSpeak: null, // { text, rate } 當瀏覽器阻擋首次自動播放時，於首次點擊或聚焦輸入框立即補播
    inputMode: localStorage.getItem(STORAGE_KEY_INPUT_MODE) || "keyboard", // "keyboard" | "handwriting"
    isCheckingHandwriting: false,
    apiKey: localStorage.getItem(STORAGE_KEY_API) || "",
    model: localStorage.getItem(STORAGE_KEY_MODEL) || "gemini-4-hydrogen",

    // Recording state for Section 5
    isRecording: false,
    mediaRecorder: null,
    mediaStream: null,
    audioChunks: [],
    audioContext: null,
    analyser: null,
    meterRafId: null,
    recordStartTime: 0,
    recordTimerId: null,
    isEvaluating: false
  };

  // DOM References
  const dom = {
    sectionTabs: document.getElementById("sectionTabs"),
    quizStage: document.getElementById("quizStage"),
    stageTitle: document.getElementById("stageTitle"),
    stageDesc: document.getElementById("stageDesc"),
    questionDots: document.getElementById("questionDots"),
    questionBody: document.getElementById("questionBody"),
    feedbackContainer: document.getElementById("feedbackContainer"),
    prevBtn: document.getElementById("prevBtn"),
    nextBtn: document.getElementById("nextBtn"),
    overallScorePill: document.getElementById("overallScorePill"),
    progressText: document.getElementById("progressText"),
    progressBar: document.getElementById("progressBar"),
    progressFill: document.getElementById("progressFill"),
    refreshAllBtn: document.getElementById("refreshAllBtn"),
    refreshSectionBtn: document.getElementById("refreshSectionBtn"),
    resetAllBtn: document.getElementById("resetAllBtn"),
    openSettingsBtn: document.getElementById("openSettingsBtn"),
    apiStatusDot: document.getElementById("apiStatusDot"),
    settingsDialog: document.getElementById("settingsDialog"),
    settingsForm: document.getElementById("settingsForm"),
    apiKeyInput: document.getElementById("apiKeyInput"),
    modelSelect: document.getElementById("modelSelect"),
    closeSettingsBtn: document.getElementById("closeSettingsBtn"),
    clearApiKeyBtn: document.getElementById("clearApiKeyBtn"),
    openSummaryBtn: document.getElementById("openSummaryBtn"),
    summaryDialog: document.getElementById("summaryDialog"),
    summaryBody: document.getElementById("summaryBody"),
    closeSummaryBtn: document.getElementById("closeSummaryBtn"),
    closeSummaryFooterBtn: document.getElementById("closeSummaryFooterBtn")
  };

  // =========================================================================
  // Utilities
  // =========================================================================

  function escapeHtml(str) {
    return String(str ?? "")
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#39;");
  }

  function renderLevelBadge(level) {
    if (!level) return "";
    const cls = level === "國一" ? "level-g6" : level === "國二" ? "level-g7" : "level-g8";
    return `<span class="level-badge ${cls}">難度：${escapeHtml(level)}</span>`;
  }

  function normalizeText(str) {
    return String(str || "")
      .trim()
      .toLowerCase()
      .replace(/[’‘]/g, "'")
      .replace(/\s+/g, " ")
      .replace(/[.?!,]+$/g, "");
  }

  function shuffleArray(arr) {
    const copy = arr.slice();
    for (let i = copy.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [copy[i], copy[j]] = [copy[j], copy[i]];
    }
    return copy;
  }

  function pickAvoidingPrev(pool, count, prevSet) {
    const fresh = shuffleArray(pool.filter((item) => !prevSet.has(item.id)));
    const used = shuffleArray(pool.filter((item) => prevSet.has(item.id)));
    return [...fresh, ...used].slice(0, count);
  }

  const LEVEL_ORDER = { 國一: 1, 國二: 2 };

  /**
   * 依單元從 90 題 108 課綱題庫抽選 5 題，確保全系統平均分布於 國一 (13題) 與 國二 (12題)
   */
  function buildSectionQuestions(secId, prevList = []) {
    const pool = DATA[secId] || [];
    const prevSet = new Set(prevList.map((q) => q.id));
    let picked = [];

    if (secId === "vocab") {
      picked = [
        ...pickAvoidingPrev(pool.filter((q) => q.level === "國一"), 3, prevSet),
        ...pickAvoidingPrev(pool.filter((q) => q.level === "國二"), 2, prevSet)
      ];
    } else if (secId === "cloze") {
      picked = [
        ...pickAvoidingPrev(pool.filter((q) => q.level === "國一"), 2, prevSet),
        ...pickAvoidingPrev(pool.filter((q) => q.level === "國二"), 3, prevSet)
      ];
    } else if (secId === "grammar_reading") {
      // 純文法選擇題：國一 2 題 + 國二 3 題
      picked = [
        ...pickAvoidingPrev(pool.filter((q) => q.level === "國一"), 2, prevSet),
        ...pickAvoidingPrev(pool.filter((q) => q.level === "國二"), 3, prevSet)
      ];
    } else if (secId === "listening") {
      // 3 個單字 + 2 個短句（國一 3 / 國二 2）
      const wordsG1 = pool.filter((q) => q.kind === "單字聽寫" && q.level === "國一");
      const wordsG2 = pool.filter((q) => q.kind === "單字聽寫" && q.level === "國二");
      const sentG1 = pool.filter((q) => q.kind === "短句聽寫" && q.level === "國一");
      const sentG2 = pool.filter((q) => q.kind === "短句聽寫" && q.level === "國二");
      picked = [
        ...pickAvoidingPrev(wordsG1, 2, prevSet),
        ...pickAvoidingPrev(wordsG2, 1, prevSet),
        ...pickAvoidingPrev(sentG1, 1, prevSet),
        ...pickAvoidingPrev(sentG2, 1, prevSet)
      ];
      return picked;
    } else if (secId === "speaking") {
      picked = [
        ...pickAvoidingPrev(pool.filter((q) => q.level === "國一"), 3, prevSet),
        ...pickAvoidingPrev(pool.filter((q) => q.level === "國二"), 2, prevSet)
      ];
    }

    return picked.sort((a, b) => (LEVEL_ORDER[a.level] || 1) - (LEVEL_ORDER[b.level] || 1));
  }

  function initAllActiveQuestions(usePrev = false) {
    DATA.sections.forEach((sec) => {
      const prev = usePrev ? state.activeQuestions[sec.id] || [] : [];
      state.activeQuestions[sec.id] = buildSectionQuestions(sec.id, prev);
    });
  }

  function getCurrentQuestions() {
    return state.activeQuestions[state.sectionId] || [];
  }

  function getCurrentQuestion() {
    return getCurrentQuestions()[state.indices[state.sectionId]];
  }

  // Web Speech Synthesis (TTS)
  let cachedVoices = [];
  function loadVoices() {
    if (!("speechSynthesis" in window)) return;
    cachedVoices = window.speechSynthesis.getVoices();
  }
  if ("speechSynthesis" in window) {
    loadVoices();
    window.speechSynthesis.onvoiceschanged = loadVoices;
  }

  function speakEnglish(text, rate = 0.92, waveEl = null, isAuto = false) {
    if (!("speechSynthesis" in window)) {
      if (!isAuto) {
        alert("您的瀏覽器不支援語音朗讀功能，請改用 Chrome 或 Edge 瀏覽器。");
      }
      return;
    }
    window.speechSynthesis.cancel();
    const utter = new SpeechSynthesisUtterance(text);
    utter.lang = "en-US";
    utter.rate = rate;

    const voices = cachedVoices.length ? cachedVoices : window.speechSynthesis.getVoices();
    const preferred =
      voices.find((v) => v.lang === "en-US" && /Google|Natural|Aria|Jenny|Samantha/i.test(v.name)) ||
      voices.find((v) => v.lang === "en-US") ||
      voices.find((v) => v.lang.startsWith("en"));
    if (preferred) utter.voice = preferred;

    let started = false;
    utter.onstart = () => {
      started = true;
      state.pendingAutoSpeak = null;
      if (waveEl) waveEl.classList.add("playing");
    };
    utter.onend = () => {
      if (waveEl) waveEl.classList.remove("playing");
    };
    utter.onerror = () => {
      if (waveEl) waveEl.classList.remove("playing");
      if (isAuto && !started) {
        state.pendingAutoSpeak = { text, rate };
      }
    };

    if (isAuto) {
      state.pendingAutoSpeak = { text, rate };
    } else {
      state.pendingAutoSpeak = null;
    }

    window.speechSynthesis.speak(utter);

    // 若瀏覽器因尚未互動而靜默阻擋自動播放，保留 pendingAutoSpeak 於首次互動時立即補播
    if (isAuto) {
      setTimeout(() => {
        if (!started && !window.speechSynthesis.speaking) {
          state.pendingAutoSpeak = { text, rate };
        }
      }, 350);
    }
  }

  // 瀏覽器安全政策若阻擋剛開啟網頁時的自動發聲，在使用者第一次點擊或按下鍵盤時立即補播慢速發音
  function flushPendingAutoSpeak(e) {
    if (!state.pendingAutoSpeak) return;
    if (e.target && e.target.closest && e.target.closest("#vocabSpeakBtn, #vocabSpeakSlowBtn")) {
      state.pendingAutoSpeak = null;
      return;
    }
    const { text, rate } = state.pendingAutoSpeak;
    state.pendingAutoSpeak = null;
    speakEnglish(text, rate, null, false);
  }
  document.addEventListener("pointerdown", flushPendingAutoSpeak, { capture: true });
  document.addEventListener("keydown", flushPendingAutoSpeak, { capture: true });

  // =========================================================================
  // Header, Progress & Tabs Rendering
  // =========================================================================

  function updateApiStatusUI() {
    if (state.apiKey) {
      dom.apiStatusDot.classList.add("connected");
      dom.openSettingsBtn.title = `已連線 Google AI (${state.model})`;
    } else {
      dom.apiStatusDot.classList.remove("connected");
      dom.openSettingsBtn.title = "尚未設定 Google AI API Key";
    }
  }

  function updateOverallProgress() {
    const allIds = DATA.sections.flatMap((s) => (state.activeQuestions[s.id] || []).map((q) => q.id));
    const total = allIds.length;
    let answered = 0;
    let correct = 0;

    allIds.forEach((id) => {
      if (state.results[id]) {
        answered++;
        if (state.results[id].isCorrect) correct++;
      }
    });

    dom.overallScorePill.textContent = `🏆 得分：${correct} / ${total}`;
    dom.progressText.textContent = `已完成 ${answered} / ${total} 題（答對 ${correct} 題，每個單元 5 題）`;
    dom.progressBar.setAttribute("aria-valuenow", String(answered));
    dom.progressFill.style.width = `${Math.round((answered / total) * 100)}%`;
  }

  function renderTabs() {
    dom.sectionTabs.innerHTML = DATA.sections
      .map((sec) => {
        const qs = state.activeQuestions[sec.id] || [];
        const doneCount = qs.filter((q) => state.results[q.id]).length;
        const rightCount = qs.filter((q) => state.results[q.id]?.isCorrect).length;
        const isActive = sec.id === state.sectionId;
        const isCompleted = doneCount === qs.length;

        return `
          <button
            type="button"
            class="tab-btn ${isActive ? "active" : ""} ${isCompleted ? "completed" : ""}"
            role="tab"
            aria-selected="${isActive}"
            data-section="${sec.id}"
            title="${escapeHtml(sec.title)} - ${escapeHtml(sec.subtitle)}"
          >
            <div class="tab-top">
              <div class="tab-title-row">
                <span class="tab-icon" aria-hidden="true">${sec.icon}</span>
                <span class="tab-title">${sec.number}. ${escapeHtml(sec.title)}</span>
              </div>
              <span class="tab-badge">${doneCount === 0 ? "0/5" : `對 ${rightCount}/${qs.length}`}</span>
            </div>
            <div class="tab-sub">${escapeHtml(sec.subtitle)}</div>
          </button>
        `;
      })
      .join("");

    dom.sectionTabs.querySelectorAll(".tab-btn").forEach((btn) => {
      btn.addEventListener("click", () => {
        stopRecordingCleanup();
        state.sectionId = btn.dataset.section;
        renderAll();
      });
    });
  }

  function renderQuestionDots() {
    const qs = getCurrentQuestions();
    const curIdx = state.indices[state.sectionId];

    dom.questionDots.innerHTML = qs
      .map((q, idx) => {
        const res = state.results[q.id];
        const classes = ["q-dot"];
        if (idx === curIdx) classes.push("current");
        if (res) classes.push(res.isCorrect ? "correct" : "wrong");

        return `
          <button
            type="button"
            class="${classes.join(" ")}"
            data-idx="${idx}"
            aria-label="第 ${idx + 1} 題"
          >${idx + 1}</button>
        `;
      })
      .join("");

    dom.questionDots.querySelectorAll(".q-dot").forEach((dot) => {
      dot.addEventListener("click", () => {
        stopRecordingCleanup();
        state.indices[state.sectionId] = Number(dot.dataset.idx);
        renderAll();
      });
    });
  }

  // =========================================================================
  // Question Renderers (5 Sections)
  // =========================================================================

  function renderStage() {
    const sec = DATA.sections.find((s) => s.id === state.sectionId);
    const qs = getCurrentQuestions();
    const idx = state.indices[state.sectionId];
    const q = qs[idx];
    const existing = state.results[q.id];

    if (dom.quizStage) {
      dom.quizStage.dataset.section = state.sectionId;
    }

    dom.stageTitle.innerHTML = `<span aria-hidden="true">${sec.icon}</span> 第 ${sec.number} 關：${escapeHtml(sec.title)}（第 ${idx + 1} / ${qs.length} 題）`;
    dom.stageDesc.textContent = sec.description;

    renderQuestionDots();

    if (state.sectionId === "vocab") renderVocabQuestion(q, existing);
    else if (state.sectionId === "cloze") renderClozeQuestion(q, existing);
    else if (state.sectionId === "grammar_reading") renderGrammarReadingQuestion(q, existing);
    else if (state.sectionId === "listening") renderListeningQuestion(q, existing);
    else if (state.sectionId === "speaking") renderSpeakingQuestion(q, existing);

    renderFeedback(q, existing);

    // Navigation buttons
    const secIdx = DATA.sections.findIndex((s) => s.id === state.sectionId);
    dom.prevBtn.disabled = secIdx === 0 && idx === 0;

    if (idx < qs.length - 1) {
      dom.nextBtn.textContent = "下一題 →";
    } else if (secIdx < DATA.sections.length - 1) {
      const nextSec = DATA.sections[secIdx + 1];
      dom.nextBtn.textContent = `前往第 ${nextSec.number} 關：${nextSec.title} →`;
    } else {
      dom.nextBtn.textContent = "📊 查看總成績報告";
    }
  }

  // --- Section 1: 單字遊戲 ---
  function renderVocabQuestion(q, existing) {
    const hintOn = Boolean(state.vocabHintShown[q.id]);
    const maskedHint = q.answer[0] + " " + "_ ".repeat(q.answer.length - 1).trim();

    dom.questionBody.innerHTML = `
      <span class="q-tag">單字拼寫挑戰 · 共 ${q.answer.length} 個字母</span>${renderLevelBadge(q.level)}
      <div class="vocab-prompt-box">
        <div class="vocab-chinese">${escapeHtml(q.chinese)}</div>
        <div class="vocab-meta">
          <span>詞性：${escapeHtml(q.pos)}</span>
          <span>音標：${escapeHtml(q.phonetic)}</span>
        </div>
        <div class="audio-controls" style="margin-top:14px;">
          <button type="button" class="btn btn-primary btn-sm" id="vocabSpeakSlowBtn">🐢 慢速播放發音</button>
          <button type="button" class="btn btn-outline btn-sm" id="vocabSpeakBtn">🔊 正常速度發音</button>
        </div>
        ${hintOn ? `<div class="letter-hint-bar" aria-label="首字母提示">${escapeHtml(maskedHint)}</div>` : ""}
      </div>

      ${renderTextOrHandwritingInput({
        existing,
        placeholder: "請輸入對應的英文單字...",
        ariaLabel: "請輸入英文單字",
        extraBtnHtml: !existing
          ? `<button type="button" class="btn btn-outline btn-sm" id="toggleHintBtn">💡 ${hintOn ? "隱藏提示" : "首字母提示"}</button>`
          : "",
        tallCanvas: false,
        kindLabel: "單字"
      })}
    `;

    document.getElementById("vocabSpeakBtn").addEventListener("click", () => {
      speakEnglish(q.answer, 0.9);
    });
    document.getElementById("vocabSpeakSlowBtn").addEventListener("click", () => {
      speakEnglish(q.answer, 0.65);
    });

    // 切換到尚未作答的新單字題時，預設先以慢速自動朗讀該英文單字發音
    if (!existing && state.lastAutoSpokenVocabId !== q.id) {
      state.lastAutoSpokenVocabId = q.id;
      speakEnglish(q.answer, 0.65, null, true);
    }

    bindTextFormHandlers(q, (val) => {
      const isCorrect = normalizeText(val) === normalizeText(q.answer);
      return {
        isCorrect,
        userAnswer: val,
        correctAnswer: q.answer,
        explanation: `${q.explanation}<br><strong>例句：</strong>${escapeHtml(q.example)}（${escapeHtml(q.exampleZh)}）`,
        speakText: q.answer
      };
    });

    const hintBtn = document.getElementById("toggleHintBtn");
    if (hintBtn) {
      hintBtn.addEventListener("click", () => {
        state.vocabHintShown[q.id] = !state.vocabHintShown[q.id];
        renderStage();
      });
    }
  }

  // --- Section 2: 句子填填看 ---
  function renderClozeQuestion(q, existing) {
    const blankDisplay = existing
      ? escapeHtml(existing.isCorrect ? existing.userAnswer : q.answer)
      : "________";

    dom.questionBody.innerHTML = `
      <span class="q-tag">句子空格填空</span>${renderLevelBadge(q.level)}
      <div class="cloze-sentence-box">
        <p class="cloze-en">
          ${escapeHtml(q.before)}<span class="inline-blank">${blankDisplay}</span>${escapeHtml(q.after)}
        </p>
        <p class="cloze-zh">中文意思：${escapeHtml(q.chinese)}</p>
        <span class="cloze-hint">💡 ${escapeHtml(q.hint)}</span>
      </div>

      ${renderTextOrHandwritingInput({
        existing,
        placeholder: "請輸入空格中應填入的英文單字...",
        ariaLabel: "請填入空格單字",
        extraBtnHtml: "",
        tallCanvas: false,
        kindLabel: "空格單字"
      })}
    `;

    bindTextFormHandlers(q, (val) => {
      const norm = normalizeText(val);
      const isCorrect = q.accepted.some((acc) => normalizeText(acc) === norm);
      const fullSentence = `${q.before}${q.answer}${q.after}`;
      return {
        isCorrect,
        userAnswer: val,
        correctAnswer: q.answer,
        explanation: `${q.explanation}<br><strong>完整句子：</strong>${escapeHtml(fullSentence)}`,
        speakText: fullSentence
      };
    });
  }

  // --- Section 3: 文法選擇題 + 時事短文閱讀選擇題 ---
  function renderGrammarReadingQuestion(q, existing) {
    const hasPassage = Boolean(q.passage);
    const zhVisible = Boolean(state.passageZhShown[q.id]);

    dom.questionBody.innerHTML = `
      <span class="q-tag">${escapeHtml(q.category)}</span>${renderLevelBadge(q.level)}
      ${
        hasPassage
          ? `
        <article class="reading-box">
          <h3>📰 ${escapeHtml(q.passageTitle)}</h3>
          ${q.passage.map((p) => `<p>${escapeHtml(p)}</p>`).join("")}
          <div style="margin-top:12px; display:flex; gap:10px; flex-wrap:wrap;">
            <button type="button" class="btn btn-outline btn-sm" id="speakPassageBtn">🔊 朗讀短文</button>
            <button type="button" class="btn btn-outline btn-sm" id="togglePassageZhBtn">
              ${zhVisible ? "隱藏中文翻譯" : "顯示中文翻譯輔助"}
            </button>
          </div>
          ${
            zhVisible
              ? `<p style="margin-top:12px; padding-top:10px; border-top:1px dashed #e2d1a3; color:#5b4b25; font-size:0.93rem;">${escapeHtml(q.passageZh)}</p>`
              : ""
          }
        </article>
      `
          : ""
      }

      <p class="mcq-question">${escapeHtml(q.question)}</p>

      <div class="options-grid" role="group" aria-label="作答選項">
        ${q.options
          .map((opt) => {
            let cls = "option-btn";
            if (existing) {
              if (opt.label === q.answer) cls += " selected-correct";
              else if (opt.label === existing.userAnswer && !existing.isCorrect) cls += " selected-wrong";
            }
            return `
              <button
                type="button"
                class="${cls}"
                data-label="${opt.label}"
                ${existing ? "disabled" : ""}
              >
                <span class="option-label">${opt.label}</span>
                <span>${escapeHtml(opt.text)}</span>
              </button>
            `;
          })
          .join("")}
      </div>

      ${
        existing
          ? `<div style="margin-bottom:8px;"><button type="button" class="btn btn-outline btn-sm" id="retryBtn">🔁 重練此題</button></div>`
          : ""
      }
    `;

    const speakPassageBtn = document.getElementById("speakPassageBtn");
    if (speakPassageBtn) {
      speakPassageBtn.addEventListener("click", () => speakEnglish(q.passage.join(" "), 0.9));
    }

    const toggleZhBtn = document.getElementById("togglePassageZhBtn");
    if (toggleZhBtn) {
      toggleZhBtn.addEventListener("click", () => {
        state.passageZhShown[q.id] = !state.passageZhShown[q.id];
        renderStage();
      });
    }

    dom.questionBody.querySelectorAll(".option-btn").forEach((btn) => {
      btn.addEventListener("click", () => {
        const chosen = btn.dataset.label;
        const chosenOpt = q.options.find((o) => o.label === chosen);
        const correctOpt = q.options.find((o) => o.label === q.answer);
        const isCorrect = chosen === q.answer;

        state.results[q.id] = {
          isCorrect,
          userAnswer: chosen,
          userAnswerDisplay: `(${chosen}) ${chosenOpt.text}`,
          correctAnswer: `(${q.answer}) ${correctOpt.text}`,
          explanation: q.explanation,
          speakText: q.question.includes("______")
            ? q.question.replace("______", correctOpt.text)
            : correctOpt.text
        };
        renderAll();
      });
    });

    bindRetryHandler(q.id);
  }

  // --- Section 4: 聽發音寫單字或短句 ---
  function renderListeningQuestion(q, existing) {
    dom.questionBody.innerHTML = `
      <span class="q-tag">🎧 ${escapeHtml(q.kind)}</span>${renderLevelBadge(q.level)}
      <div class="audio-panel">
        <div class="wave-bars" id="listenWave" aria-hidden="true">
          <span></span><span></span><span></span><span></span><span></span>
        </div>
        <div style="font-weight:700; color:#1e3a8a;">請點擊下方按鈕聆聽發音，再拼寫出英文內容</div>
        <div class="audio-controls">
          <button type="button" class="btn btn-primary" id="playNormalBtn">🔊 正常速度播放</button>
          <button type="button" class="btn btn-outline" id="playSlowBtn">🐢 慢速清晰播放</button>
        </div>
      </div>

      ${renderTextOrHandwritingInput({
        existing,
        placeholder: q.kind === "短句聽寫" ? "請輸入聽到的完整英文短句..." : "請輸入聽到的英文單字...",
        ariaLabel: "請輸入你聽到的英文",
        extraBtnHtml: "",
        tallCanvas: q.kind === "短句聽寫",
        kindLabel: q.kind === "短句聽寫" ? "英文短句" : "英文單字"
      })}
    `;

    const waveEl = document.getElementById("listenWave");
    document.getElementById("playNormalBtn").addEventListener("click", () => {
      speakEnglish(q.audioText, 0.92, waveEl);
    });
    document.getElementById("playSlowBtn").addEventListener("click", () => {
      speakEnglish(q.audioText, 0.65, waveEl);
    });

    bindTextFormHandlers(q, (val) => {
      const norm = normalizeText(val);
      const isCorrect = q.accepted.some((acc) => normalizeText(acc) === norm);
      return {
        isCorrect,
        userAnswer: val,
        correctAnswer: q.answer,
        explanation: `<strong>中文意思：</strong>${escapeHtml(q.chinese)}（${escapeHtml(q.phonetic)}）<br>${q.explanation}`,
        speakText: q.audioText
      };
    });
  }

  // --- Section 5: 看英文句子考發音 (Google AI 評分) ---
  function renderSpeakingQuestion(q, existing) {
    const hasKey = Boolean(state.apiKey);

    dom.questionBody.innerHTML = `
      <div class="ai-mode-banner ${hasKey ? "ready" : ""}">
        <div>
          ${
            hasKey
              ? `✅ <strong>Google AI 語音評分已就緒</strong>（使用模型：<code>${escapeHtml(state.model)}</code>）— 錄音後將由 Google AI 聆聽並即時糾正發音。`
              : `⚠️ <strong>尚未設定 Google AI API Key</strong> — 請點擊右側設定金鑰以啟用 Google AI 真實語音發音評分；或先使用「免金鑰語音辨識試用」。`
          }
        </div>
        <button type="button" class="btn btn-outline btn-sm" id="bannerSettingsBtn">
          ${hasKey ? "更換設定" : "⚙️ 設定 Google AI Key"}
        </button>
      </div>

      <span class="q-tag">🎙️ AI 英語口說發音測驗</span>${renderLevelBadge(q.level)}
      <div class="speaking-card">
        <p class="speaking-sentence">${escapeHtml(q.sentence)}</p>
        <p class="speaking-zh">${escapeHtml(q.chinese)}</p>
        <div class="speaking-tip">💡 ${escapeHtml(q.focusTip)}</div>

        <div class="record-controls">
          <button type="button" class="btn btn-outline" id="demoSpeakBtn">🔊 先聽示範發音</button>

          ${
            !state.isRecording
              ? `<button type="button" class="btn btn-primary" id="startRecordBtn" ${state.isEvaluating ? "disabled" : ""}>
                   ${state.isEvaluating ? "⏳ Google AI 評分中..." : "🎙️ 開始錄音（Google AI 評分）"}
                 </button>`
              : `<button type="button" class="btn btn-danger" id="stopRecordBtn">
                   ⏹️ 停止錄音並送交評分 (<span id="recSeconds">0</span>s)
                 </button>`
          }

          ${
            !hasKey && !state.isRecording
              ? `<button type="button" class="btn btn-success" id="webSpeechFallbackBtn" ${state.isEvaluating ? "disabled" : ""}>
                   🎤 免金鑰語音辨識試用
                 </button>`
              : ""
          }
        </div>

        <div class="mic-meter-wrap ${state.isRecording ? "visible" : ""}" id="micMeterWrap">
          <div class="mic-meter-bar">
            <div class="mic-meter-fill" id="micMeterFill"></div>
          </div>
          <div style="font-size:0.82rem; color:#4c1d95;">正在錄音中... 請清楚大聲唸出上方英文句子</div>
        </div>

        ${
          existing?.audioUrl
            ? `<div style="margin-top:14px;">
                 <div style="font-size:0.82rem; color:var(--text-muted); margin-bottom:4px;">你的錄音回放：</div>
                 <audio controls src="${existing.audioUrl}" style="height:36px; max-width:100%;"></audio>
               </div>`
            : ""
        }
      </div>
    `;

    document.getElementById("bannerSettingsBtn").addEventListener("click", openSettingsDialog);
    document.getElementById("demoSpeakBtn").addEventListener("click", () => speakEnglish(q.sentence, 0.88));

    const startBtn = document.getElementById("startRecordBtn");
    if (startBtn) {
      startBtn.addEventListener("click", () => startGoogleAiRecording(q));
    }

    const stopBtn = document.getElementById("stopRecordBtn");
    if (stopBtn) {
      stopBtn.addEventListener("click", () => stopRecordingAndEvaluate(q));
    }

    const fallbackBtn = document.getElementById("webSpeechFallbackBtn");
    if (fallbackBtn) {
      fallbackBtn.addEventListener("click", () => runBrowserSpeechFallback(q));
    }
  }

  // =========================================================================
  // Common Input / Retry / Feedback Handlers
  // =========================================================================

  function renderTextOrHandwritingInput({ existing, placeholder, ariaLabel, extraBtnHtml, tallCanvas, kindLabel }) {
    const isHW = state.inputMode === "handwriting";

    if (existing) {
      return `
        <form class="answer-form" id="textAnswerForm" autocomplete="off">
          <label for="answerInput" style="position:absolute;left:-9999px;">${escapeHtml(ariaLabel)}</label>
          <input
            type="text"
            id="answerInput"
            class="text-input ${existing.isCorrect ? "input-correct" : "input-wrong"}"
            value="${escapeHtml(existing.userAnswer)}"
            disabled
            spellcheck="false"
          />
          <button type="button" class="btn btn-outline" id="retryBtn">🔁 重練此題</button>
        </form>
      `;
    }

    const modeBar = `
      <div class="input-mode-bar">
        <div class="mode-toggle-group" role="group" aria-label="輸入方式切換">
          <button type="button" class="mode-pill-btn ${!isHW ? "active" : ""}" data-input-mode="keyboard">⌨️ 鍵盤輸入</button>
          <button type="button" class="mode-pill-btn ${isHW ? "active" : ""}" data-input-mode="handwriting">✍️ 手寫觸控（iPad）</button>
        </div>
        ${extraBtnHtml || ""}
      </div>
    `;

    if (!isHW) {
      return `
        ${modeBar}
        <form class="answer-form" id="textAnswerForm" autocomplete="off">
          <label for="answerInput" style="position:absolute;left:-9999px;">${escapeHtml(ariaLabel)}</label>
          <input
            type="text"
            id="answerInput"
            class="text-input"
            placeholder="${escapeHtml(placeholder)}"
            spellcheck="false"
          />
          <button type="submit" class="btn btn-primary">送出檢查</button>
        </form>
      `;
    }

    return `
      ${modeBar}
      <div class="handwriting-wrap" id="handwritingWrap">
        <div class="handwriting-canvas-box ${tallCanvas ? "tall" : ""}">
          <canvas id="handwritingCanvas" class="handwriting-canvas" aria-label="英文手寫輸入畫布"></canvas>
          <div class="handwriting-placeholder" id="handwritingPlaceholder">
            ✍️ 請用 Apple Pencil 或手指在此直接書寫${escapeHtml(kindLabel)}（支援上下兩行書寫）...
          </div>
        </div>
        <div class="handwriting-toolbar">
          <div class="handwriting-tools-left">
            <button type="button" class="btn btn-outline btn-sm" id="hwUndoBtn">↩️ 復原一筆</button>
            <button type="button" class="btn btn-outline btn-sm" id="hwClearBtn">🗑️ 清除重寫</button>
          </div>
          <div class="handwriting-tools-right">
            <button type="button" class="btn btn-primary" id="hwCheckBtn" ${state.isCheckingHandwriting ? "disabled" : ""}>
              ${state.isCheckingHandwriting ? "⏳ AI 辨識手寫中..." : "✍️ 手寫完畢請檢查"}
            </button>
          </div>
        </div>
      </div>
    `;
  }

  function bindTextFormHandlers(q, evaluator) {
    // 綁定輸入模式切換（鍵盤 / iPad 手寫觸控）
    dom.questionBody.querySelectorAll("[data-input-mode]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const nextMode = btn.dataset.inputMode;
        if (state.inputMode !== nextMode) {
          state.inputMode = nextMode;
          localStorage.setItem(STORAGE_KEY_INPUT_MODE, nextMode);
          renderStage();
        }
      });
    });

    const form = document.getElementById("textAnswerForm");
    const input = document.getElementById("answerInput");
    if (input && !input.disabled && state.inputMode === "keyboard") {
      setTimeout(() => input.focus(), 20);
    }
    if (form) {
      form.addEventListener("submit", (e) => {
        e.preventDefault();
        if (state.results[q.id]) return;
        const val = input.value.trim();
        if (!val) {
          input.focus();
          return;
        }
        state.results[q.id] = evaluator(val);
        renderAll();
      });
    }

    const hwCanvas = document.getElementById("handwritingCanvas");
    if (hwCanvas && !state.results[q.id]) {
      initHandwritingPad(hwCanvas, q, evaluator);
    }

    bindRetryHandler(q.id);
  }

  /**
   * iPad 觸控 / Apple Pencil 手寫畫布控制器（含英文四線三格輔助線）
   */
  function initHandwritingPad(canvas, q, evaluator) {
    const ctx = canvas.getContext("2d");
    const placeholder = document.getElementById("handwritingPlaceholder");
    const undoBtn = document.getElementById("hwUndoBtn");
    const clearBtn = document.getElementById("hwClearBtn");
    const checkBtn = document.getElementById("hwCheckBtn");

    let strokes = [];
    let currentStroke = null;
    let dpr = Math.max(window.devicePixelRatio || 1, 1);

    function resizeCanvas() {
      const rect = canvas.getBoundingClientRect();
      dpr = Math.max(window.devicePixelRatio || 1, 1);
      canvas.width = Math.max(1, Math.round(rect.width * dpr));
      canvas.height = Math.max(1, Math.round(rect.height * dpr));
      redraw();
    }

    function drawGuideLines(targetCtx, w, h) {
      targetCtx.save();
      targetCtx.fillStyle = "#fffefc";
      targetCtx.fillRect(0, 0, w, h);

      // 兩行英文四線三格輔助線（方便長單字或完整句子分兩行書寫）
      const rows = [
        { top: 0.08, mid: 0.22, base: 0.36, bottom: 0.44 },
        { top: 0.56, mid: 0.70, base: 0.84, bottom: 0.92 }
      ];

      rows.forEach((row) => {
        const lines = [
          { y: h * row.top, color: "#f6d8e6", dash: [] },
          { y: h * row.mid, color: "#f8c9dc", dash: [6, 6] },
          { y: h * row.base, color: "#e68ab0", dash: [] },
          { y: h * row.bottom, color: "#f6d8e6", dash: [] }
        ];
        lines.forEach((ln) => {
          targetCtx.beginPath();
          targetCtx.setLineDash(ln.dash);
          targetCtx.strokeStyle = ln.color;
          targetCtx.lineWidth = 1.2 * dpr;
          targetCtx.moveTo(0, ln.y);
          targetCtx.lineTo(w, ln.y);
          targetCtx.stroke();
        });
      });
      targetCtx.restore();
    }

    function drawStrokesOn(targetCtx, scale) {
      targetCtx.save();
      targetCtx.lineCap = "round";
      targetCtx.lineJoin = "round";
      targetCtx.strokeStyle = "#2b1d26";

      strokes.forEach((stroke) => {
        if (!stroke.length) return;
        targetCtx.beginPath();
        targetCtx.lineWidth = (stroke[0].width || 4) * scale;
        targetCtx.moveTo(stroke[0].x * scale, stroke[0].y * scale);
        for (let i = 1; i < stroke.length; i++) {
          targetCtx.lineTo(stroke[i].x * scale, stroke[i].y * scale);
        }
        if (stroke.length === 1) {
          targetCtx.lineTo((stroke[0].x + 0.1) * scale, stroke[0].y * scale);
        }
        targetCtx.stroke();
      });
      targetCtx.restore();
    }

    function redraw() {
      drawGuideLines(ctx, canvas.width, canvas.height);
      drawStrokesOn(ctx, dpr);
      if (placeholder) {
        placeholder.style.display = strokes.length > 0 ? "none" : "grid";
      }
    }

    function getPoint(e) {
      const rect = canvas.getBoundingClientRect();
      const pressure = e.pointerType === "pen" && e.pressure > 0 ? e.pressure : 0.5;
      return {
        x: e.clientX - rect.left,
        y: e.clientY - rect.top,
        width: 3.2 + pressure * 2.6
      };
    }

    canvas.addEventListener("pointerdown", (e) => {
      if (state.isCheckingHandwriting) return;
      e.preventDefault();
      canvas.setPointerCapture(e.pointerId);
      currentStroke = [getPoint(e)];
      strokes.push(currentStroke);
      redraw();
    });

    canvas.addEventListener("pointermove", (e) => {
      if (!currentStroke || state.isCheckingHandwriting) return;
      e.preventDefault();
      currentStroke.push(getPoint(e));
      redraw();
    });

    const endStroke = (e) => {
      if (!currentStroke) return;
      if (e && canvas.hasPointerCapture && canvas.hasPointerCapture(e.pointerId)) {
        canvas.releasePointerCapture(e.pointerId);
      }
      currentStroke = null;
    };
    canvas.addEventListener("pointerup", endStroke);
    canvas.addEventListener("pointercancel", endStroke);

    undoBtn.addEventListener("click", () => {
      if (state.isCheckingHandwriting) return;
      strokes.pop();
      redraw();
    });

    clearBtn.addEventListener("click", () => {
      if (state.isCheckingHandwriting) return;
      strokes = [];
      redraw();
    });

    checkBtn.addEventListener("click", async () => {
      if (state.isCheckingHandwriting) return;
      if (strokes.length === 0) {
        alert("請先在手寫區寫下英文單字或句子，再點「手寫完畢請檢查」喔！");
        return;
      }

      if (!state.apiKey) {
        alert("手寫自動辨識需要使用 Google AI（Gemini）視覺功能，請先設定 Google AI API Key！");
        openSettingsDialog();
        return;
      }

      // 匯出純白底高對比手寫圖片給 Google AI 辨識
      const exportCanvas = document.createElement("canvas");
      exportCanvas.width = canvas.width;
      exportCanvas.height = canvas.height;
      const exportCtx = exportCanvas.getContext("2d");
      exportCtx.fillStyle = "#ffffff";
      exportCtx.fillRect(0, 0, exportCanvas.width, exportCanvas.height);
      drawStrokesOn(exportCtx, dpr);

      const dataUrl = exportCanvas.toDataURL("image/png");
      const pngBase64 = dataUrl.replace(/^data:image\/png;base64,/, "");

      state.isCheckingHandwriting = true;
      checkBtn.disabled = true;
      checkBtn.textContent = "⏳ AI 辨識手寫中...";

      try {
        const recognized = await recognizeHandwritingWithGemini(pngBase64);
        const text = (recognized.recognized_text || "").trim();
        if (!text) {
          alert("AI 無法辨識出手寫英文字母，請寫大一點再試一次！");
          state.isCheckingHandwriting = false;
          checkBtn.disabled = false;
          checkBtn.textContent = "✍️ 手寫完畢請檢查";
          return;
        }
        const evalRes = evaluator(text);
        evalRes.handwritingImage = dataUrl;
        evalRes.userAnswerDisplay = `${text}（手寫辨識）`;
        state.results[q.id] = evalRes;
        state.isCheckingHandwriting = false;
        renderAll();
      } catch (err) {
        console.error("Handwriting recognition failed:", err);
        state.isCheckingHandwriting = false;
        checkBtn.disabled = false;
        checkBtn.textContent = "✍️ 手寫完畢請檢查";
        alert(`Google AI 手寫辨識失敗：${err.message}\n請檢查右上角 Google AI API Key 設定與網路連線。`);
      }
    });

    resizeCanvas();
  }

  /**
   * 呼叫 Google Gemini Interactions API（遇 503/429 尖峰負載時自動切換備援模型重試）
   */
  async function callGeminiInteraction({ input, responseSchema }) {
    const preferred = state.model || "gemini-4-hydrogen";
    const candidates = Array.from(
      new Set([preferred, "gemini-3.5-flash-lite", "gemini-4-argon", "gemini-4-hydrogen", "gemini-4-neon"])
    );

    let lastErr = null;
    for (const modelName of candidates) {
      const res = await fetch("https://generativelanguage.googleapis.com/v1beta/interactions", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "x-goog-api-key": state.apiKey
        },
        body: JSON.stringify({
          model: modelName,
          store: false,
          input,
          response_format: {
            type: "text",
            mime_type: "application/json",
            schema: responseSchema
          }
        })
      });

      if (res.ok) {
        const data = await res.json();
        const rawText = extractInteractionText(data);
        if (!rawText) {
          throw new Error("Google AI 未回傳可解析的結果");
        }
        const cleaned = rawText.replace(/^```json\s*/i, "").replace(/```\s*$/i, "").trim();
        return JSON.parse(cleaned);
      }

      const errText = await res.text();
      lastErr = new Error(`HTTP ${res.status} (${modelName}) - ${errText.slice(0, 220)}`);
      // 僅針對暫時性負載過高 (503/429/500) 自動切換下一個備援模型
      if (res.status === 503 || res.status === 429 || res.status === 500) {
        console.warn(`Model ${modelName} busy (${res.status}), trying fallback...`);
        continue;
      }
      throw lastErr;
    }

    throw lastErr || new Error("Google AI 目前暫時繁忙，請稍後再試");
  }

  /**
   * 呼叫 Google Gemini Interactions API (/v1beta/interactions) 辨識學生手寫英文
   */
  async function recognizeHandwritingWithGemini(pngBase64) {
    const prompt = [
      "你是英文手寫辨識系統。請仔細辨識這張圖片中學生手寫的英文單字或短句。",
      "【極重要規則】：",
      "1. 請嚴格按照圖片中學生實際寫出的每一個英文字母逐字轉寫，千萬不要幫學生自動修正拼字錯誤！",
      "2. 學生可能分兩行書寫（第一行接續第二行），請由上而下、由左而右合併為完整英文（不同單字間加一個空格）。",
      "3. 例如學生手寫成 freind 就必須回傳 freind，寫成 tomorow 就必須回傳 tomorow。",
      "4. 只輸出英文文字（保留原本的空格與標點），不要加上任何多餘解釋。"
    ].join("\n");

    const responseSchema = {
      type: "object",
      properties: {
        recognized_text: {
          type: "string",
          description: "圖片中學生實際手寫的英文單字或句子（嚴格逐字，不可自動修正拼字）"
        }
      },
      required: ["recognized_text"]
    };

    return callGeminiInteraction({
      input: [
        { type: "text", text: prompt },
        { type: "image", data: pngBase64, mime_type: "image/png" }
      ],
      responseSchema
    });
  }

  function bindRetryHandler(qId) {
    const retryBtn = document.getElementById("retryBtn");
    if (retryBtn) {
      retryBtn.addEventListener("click", () => {
        delete state.results[qId];
        if (state.lastAutoSpokenVocabId === qId) {
          state.lastAutoSpokenVocabId = null;
        }
        renderAll();
      });
    }
  }

  function renderFeedback(q, res) {
    if (!res) {
      dom.feedbackContainer.innerHTML = "";
      return;
    }

    const userDisp = res.userAnswerDisplay || res.userAnswer;
    const isSpeaking = state.sectionId === "speaking";

    dom.feedbackContainer.innerHTML = `
      <div class="feedback-card ${res.isCorrect ? "is-correct" : "is-wrong"}">
        <div class="feedback-header">
          <div class="feedback-title">
            ${res.isCorrect ? "✅ 太棒了！答對了！" : "❌ 答錯囉！立即訂正"}
          </div>
          <div style="display:flex; gap:8px; align-items:center; flex-wrap:wrap;">
            ${
              typeof res.aiScore === "number"
                ? `<span class="ai-score-badge">🤖 發音分數：${res.aiScore} / 100</span>`
                : ""
            }
            ${
              res.speakText
                ? `<button type="button" class="btn btn-outline btn-sm" id="feedbackSpeakBtn">🔊 聽正確發音</button>`
                : ""
            }
          </div>
        </div>

        <div class="answer-compare">
          ${
            !res.isCorrect
              ? `<div><strong>${isSpeaking ? "AI 聽到的內容：" : "你的作答："}</strong><span class="ans-user">${escapeHtml(userDisp || "（未偵測到清晰內容）")}</span></div>`
              : isSpeaking && res.heardText
                ? `<div><strong>AI 聽到的內容：</strong><span style="font-family:var(--font-en); font-weight:700;">${escapeHtml(res.heardText)}</span></div>`
                : ""
          }
          <div><strong>正確答案：</strong><span class="ans-correct">${escapeHtml(res.correctAnswer)}</span></div>
          ${
            res.handwritingImage
              ? `<div><strong>你的手寫字跡：</strong><img class="handwriting-preview-img" src="${res.handwritingImage}" alt="學生手寫英文作答紀錄" /></div>`
              : ""
          }
        </div>

        <div class="explanation-box">
          <strong>📘 解析與說明：</strong><br />
          ${res.explanation}
          ${
            res.tips
              ? `<div style="margin-top:8px; padding-top:8px; border-top:1px dashed rgba(0,0,0,0.12);">
                   <strong>🎯 發音改進建議：</strong>${escapeHtml(res.tips)}
                 </div>`
              : ""
          }
        </div>
      </div>
    `;

    const speakBtn = document.getElementById("feedbackSpeakBtn");
    if (speakBtn && res.speakText) {
      speakBtn.addEventListener("click", () => speakEnglish(res.speakText, 0.88));
    }
  }

  // =========================================================================
  // Section 5: Microphone Recording -> WAV -> Google Gemini Interactions API
  // =========================================================================

  async function startGoogleAiRecording(q) {
    if (!state.apiKey) {
      openSettingsDialog();
      return;
    }

    if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
      alert("無法存取麥克風！請確認您是透過 http://localhost 網址開啟，並使用 Chrome 或 Edge 瀏覽器。");
      return;
    }

    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      state.mediaStream = stream;
      state.audioChunks = [];

      const mimeType = MediaRecorder.isTypeSupported("audio/webm;codecs=opus")
        ? "audio/webm;codecs=opus"
        : MediaRecorder.isTypeSupported("audio/webm")
          ? "audio/webm"
          : "";

      const recorder = mimeType ? new MediaRecorder(stream, { mimeType }) : new MediaRecorder(stream);
      state.mediaRecorder = recorder;

      recorder.ondataavailable = (ev) => {
        if (ev.data && ev.data.size > 0) state.audioChunks.push(ev.data);
      };

      recorder.start();
      state.isRecording = true;
      state.recordStartTime = Date.now();
      renderStage();

      // Volume meter
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      state.audioContext = new AudioCtx();
      const source = state.audioContext.createMediaStreamSource(stream);
      state.analyser = state.audioContext.createAnalyser();
      state.analyser.fftSize = 256;
      source.connect(state.analyser);

      const dataArr = new Uint8Array(state.analyser.frequencyBinCount);
      const updateMeter = () => {
        if (!state.isRecording || !state.analyser) return;
        state.analyser.getByteFrequencyData(dataArr);
        const avg = dataArr.reduce((a, b) => a + b, 0) / dataArr.length;
        const pct = Math.min(100, Math.round((avg / 90) * 100));
        const fill = document.getElementById("micMeterFill");
        if (fill) fill.style.width = `${pct}%`;
        state.meterRafId = requestAnimationFrame(updateMeter);
      };
      updateMeter();

      state.recordTimerId = setInterval(() => {
        const secEl = document.getElementById("recSeconds");
        const elapsed = Math.floor((Date.now() - state.recordStartTime) / 1000);
        if (secEl) secEl.textContent = String(elapsed);
        if (elapsed >= 15) {
          stopRecordingAndEvaluate(q);
        }
      }, 300);
    } catch (err) {
      console.error(err);
      alert("麥克風權限被拒絕或找不到麥克風設備，請檢查瀏覽器權限設定。");
      stopRecordingCleanup();
    }
  }

  function stopRecordingCleanup() {
    state.isRecording = false;
    if (state.meterRafId) cancelAnimationFrame(state.meterRafId);
    if (state.recordTimerId) clearInterval(state.recordTimerId);
    if (state.mediaStream) {
      state.mediaStream.getTracks().forEach((t) => t.stop());
      state.mediaStream = null;
    }
    if (state.audioContext && state.audioContext.state !== "closed") {
      state.audioContext.close().catch(() => {});
      state.audioContext = null;
    }
    state.analyser = null;
    state.meterRafId = null;
    state.recordTimerId = null;
  }

  async function stopRecordingAndEvaluate(q) {
    if (!state.mediaRecorder || !state.isRecording) return;

    const recorder = state.mediaRecorder;
    const stoppedPromise = new Promise((resolve) => {
      recorder.onstop = resolve;
    });

    recorder.stop();
    await stoppedPromise;
    stopRecordingCleanup();

    const rawBlob = new Blob(state.audioChunks, { type: recorder.mimeType || "audio/webm" });
    if (rawBlob.size < 400) {
      alert("錄音時間太短或沒有錄到聲音，請再試一次。");
      renderStage();
      return;
    }

    const audioUrl = URL.createObjectURL(rawBlob);
    state.isEvaluating = true;
    renderStage();

    try {
      const wavBase64 = await convertBlobToWavBase64(rawBlob);
      const aiResult = await evaluateWithGoogleGemini(q, wavBase64);

      state.results[q.id] = {
        isCorrect: Boolean(aiResult.is_correct),
        userAnswer: aiResult.heard_text || "（語音錄音）",
        heardText: aiResult.heard_text || "",
        correctAnswer: q.sentence,
        aiScore: typeof aiResult.score === "number" ? aiResult.score : aiResult.is_correct ? 85 : 50,
        explanation: `${escapeHtml(aiResult.feedback_zh)}<br><br><strong>課本重點補充：</strong>${escapeHtml(q.explanation)}`,
        tips: aiResult.pronunciation_tips || "",
        speakText: q.sentence,
        audioUrl
      };
    } catch (err) {
      console.error("Google AI evaluation failed:", err);
      state.results[q.id] = {
        isCorrect: false,
        userAnswer: "（Google AI 連線失敗）",
        correctAnswer: q.sentence,
        explanation: `無法連線至 Google AI API：<code>${escapeHtml(err.message)}</code>。<br>請檢查右上角「Google AI 設定」中的 API Key 是否正確，或確認網路連線正常。`,
        speakText: q.sentence,
        audioUrl
      };
    } finally {
      state.isEvaluating = false;
      renderAll();
    }
  }

  /**
   * 將瀏覽器錄製的音訊 Blob 轉成標準 16kHz 單聲道 WAV Base64，確保 Gemini API 完美辨識
   */
  async function convertBlobToWavBase64(blob) {
    const arrayBuffer = await blob.arrayBuffer();
    const AudioCtx = window.AudioContext || window.webkitAudioContext;
    const decodeCtx = new AudioCtx();
    const decoded = await decodeCtx.decodeAudioData(arrayBuffer);
    await decodeCtx.close();

    // Resample to 16kHz mono via OfflineAudioContext
    const targetRate = 16000;
    const frameCount = Math.max(1, Math.ceil(decoded.duration * targetRate));
    const offlineCtx = new OfflineAudioContext(1, frameCount, targetRate);
    const src = offlineCtx.createBufferSource();
    src.buffer = decoded;
    src.connect(offlineCtx.destination);
    src.start(0);
    const rendered = await offlineCtx.startRendering();

    const samples = rendered.getChannelData(0);
    const wavBuffer = encodeMonoPcmWav(samples, targetRate);
    return arrayBufferToBase64(wavBuffer);
  }

  function encodeMonoPcmWav(samples, sampleRate) {
    const buffer = new ArrayBuffer(44 + samples.length * 2);
    const view = new DataView(buffer);

    const writeStr = (offset, str) => {
      for (let i = 0; i < str.length; i++) view.setUint8(offset + i, str.charCodeAt(i));
    };

    writeStr(0, "RIFF");
    view.setUint32(4, 36 + samples.length * 2, true);
    writeStr(8, "WAVE");
    writeStr(12, "fmt ");
    view.setUint32(16, 16, true); // PCM chunk size
    view.setUint16(20, 1, true); // PCM format
    view.setUint16(22, 1, true); // Mono
    view.setUint32(24, sampleRate, true);
    view.setUint32(28, sampleRate * 2, true);
    view.setUint16(32, 2, true);
    view.setUint16(34, 16, true);
    writeStr(36, "data");
    view.setUint32(40, samples.length * 2, true);

    let offset = 44;
    for (let i = 0; i < samples.length; i++, offset += 2) {
      const s = Math.max(-1, Math.min(1, samples[i]));
      view.setInt16(offset, s < 0 ? s * 0x8000 : s * 0x7fff, true);
    }
    return buffer;
  }

  function arrayBufferToBase64(buffer) {
    const bytes = new Uint8Array(buffer);
    let binary = "";
    const chunkSize = 0x8000;
    for (let i = 0; i < bytes.length; i += chunkSize) {
      binary += String.fromCharCode.apply(null, bytes.subarray(i, i + chunkSize));
    }
    return btoa(binary);
  }

  /**
   * 呼叫 Google Gemini Interactions API (/v1/interactions) 評分發音
   */
  async function evaluateWithGoogleGemini(q, wavBase64) {
    const prompt = [
      `你是一位親切專業的台灣英文老師，正在評分學生的英文短句朗讀發音（本題難度為「${q.level || "國一"}」程度）。`,
      `題目目標句子：「${q.sentence}」`,
      `發音重點提示：${q.focusTip}`,
      "請仔細聆聽附帶的學生錄音，判斷學生是否有正確唸出目標句子，並評估發音清晰度、母音/子音準確度與語調。",
      `評分標準（適合台灣${q.level || "國一"}學生程度，以鼓勵為主）：`,
      "- 若學生完整唸出句子且大多數單字發音清晰可辨識（score >= 70），is_correct 設為 true。",
      "- 若漏字、唸錯單字、發音嚴重不清楚、或錄音無聲（score < 70），is_correct 設為 false，並溫柔具體地指出哪幾個字需要加強。",
      "請一律使用繁體中文撰寫 feedback_zh 與 pronunciation_tips。"
    ].join("\n");

    const responseSchema = {
      type: "object",
      properties: {
        is_correct: {
          type: "boolean",
          description: "發音是否通過國中標準（70分以上為 true）"
        },
        score: {
          type: "integer",
          description: "發音綜合分數，範圍 0 到 100"
        },
        heard_text: {
          type: "string",
          description: "你從錄音中實際聽到的英文句子（若無聲請填 '(無聲)'）"
        },
        feedback_zh: {
          type: "string",
          description: "給國中生的繁體中文評語，明確說明對錯與原因"
        },
        pronunciation_tips: {
          type: "string",
          description: "具體的單字發音或語調修正建議（繁體中文）"
        }
      },
      required: ["is_correct", "score", "heard_text", "feedback_zh", "pronunciation_tips"]
    };

    return callGeminiInteraction({
      input: [
        { type: "text", text: prompt },
        { type: "audio", data: wavBase64, mime_type: "audio/wav" }
      ],
      responseSchema
    });
  }

  function extractInteractionText(data) {
    if (typeof data.output_text === "string" && data.output_text.trim()) {
      return data.output_text;
    }
    if (Array.isArray(data.steps)) {
      for (let i = data.steps.length - 1; i >= 0; i--) {
        const step = data.steps[i];
        if (step.type === "model_output" && Array.isArray(step.content)) {
          const texts = step.content.filter((c) => c.type === "text" && c.text).map((c) => c.text);
          if (texts.length) return texts.join("");
        }
      }
    }
    if (Array.isArray(data.outputs)) {
      const texts = data.outputs.filter((c) => c.type === "text" && c.text).map((c) => c.text);
      if (texts.length) return texts.join("");
    }
    return "";
  }

  /**
   * 免金鑰備援：瀏覽器內建 Web Speech Recognition 試用模式
   */
  function runBrowserSpeechFallback(q) {
    const SpeechRec = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (!SpeechRec) {
      alert("您的瀏覽器不支援內建語音辨識，請設定 Google AI API Key 或改用 Chrome / Edge 瀏覽器。");
      return;
    }

    const rec = new SpeechRec();
    rec.lang = "en-US";
    rec.interimResults = false;
    rec.maxAlternatives = 1;

    state.isEvaluating = true;
    renderStage();

    rec.onresult = (event) => {
      const transcript = event.results[0][0].transcript || "";
      const targetWords = normalizeText(q.sentence).split(" ");
      const heardWords = normalizeText(transcript).split(" ");

      let matched = 0;
      const missing = [];
      targetWords.forEach((w) => {
        if (heardWords.includes(w)) matched++;
        else missing.push(w);
      });

      const score = Math.round((matched / targetWords.length) * 100);
      const isCorrect = score >= 75;

      state.results[q.id] = {
        isCorrect,
        userAnswer: transcript,
        heardText: transcript,
        correctAnswer: q.sentence,
        aiScore: score,
        explanation: isCorrect
          ? `（免金鑰語音辨識模式）你的句子辨識準確度達 ${score}%，很棒！若想獲得更細緻的母音/子音與語調評分，歡迎在右上角填入 Google AI API Key。<br><br><strong>課本重點：</strong>${escapeHtml(q.explanation)}`
          : `（免金鑰語音辨識模式）系統辨識準確度為 ${score}%，以下單字可能唸得不夠清楚或漏唸：<strong>${escapeHtml(missing.join(", "))}</strong>。<br><br><strong>課本重點：</strong>${escapeHtml(q.explanation)}`,
        tips: q.focusTip,
        speakText: q.sentence
      };
      state.isEvaluating = false;
      renderAll();
    };

    rec.onerror = (event) => {
      state.isEvaluating = false;
      alert(`語音辨識發生錯誤：${event.error}。請確認麥克風權限並重試。`);
      renderStage();
    };

    rec.onend = () => {
      if (state.isEvaluating) {
        state.isEvaluating = false;
        renderStage();
      }
    };

    rec.start();
  }

  // =========================================================================
  // Modals: Settings & Summary Report
  // =========================================================================

  function openSettingsDialog() {
    dom.apiKeyInput.value = state.apiKey;
    dom.modelSelect.value = state.model;
    dom.settingsDialog.showModal();
  }

  function openSummaryDialog() {
    const allItems = [];
    let totalCorrect = 0;
    let totalAnswered = 0;

    const tilesHtml = DATA.sections
      .map((sec) => {
        const qs = state.activeQuestions[sec.id] || [];
        const secRight = qs.filter((q) => state.results[q.id]?.isCorrect).length;
        const secDone = qs.filter((q) => state.results[q.id]).length;
        totalCorrect += secRight;
        totalAnswered += secDone;

        qs.forEach((q, idx) => {
          const r = state.results[q.id];
          if (r && !r.isCorrect) {
            allItems.push({ sec, num: idx + 1, q, r });
          }
        });

        return `
          <div class="summary-tile">
            <div style="font-size:0.85rem; color:var(--text-muted);">${sec.icon} ${escapeHtml(sec.title)}</div>
            <div class="tile-score">${secRight} / ${qs.length}</div>
            <div style="font-size:0.78rem; color:var(--text-muted);">已作答 ${secDone} 題</div>
          </div>
        `;
      })
      .join("");

    const wrongHtml =
      allItems.length === 0
        ? `<p style="color:#087f5b; font-weight:700; background:var(--accent-light); padding:14px; border-radius:10px;">
             ${totalAnswered === 0 ? "目前尚未開始作答，快去挑戰五大單元吧！" : "🎉 太厲害了！目前沒有任何錯題喔！"}
           </p>`
        : `
          <h4 style="margin:18px 0 8px;">📌 錯題立即複習（共 ${allItems.length} 題）</h4>
          <div class="wrong-review-list">
            ${allItems
              .map(
                ({ sec, num, r }) => `
              <div class="wrong-item">
                <div style="font-weight:800; color:#c92a2a; margin-bottom:4px;">
                  ${sec.icon} ${escapeHtml(sec.title)} 第 ${num} 題
                </div>
                <div style="font-size:0.9rem; margin-bottom:4px;">
                  <strong>你的作答：</strong><span class="ans-user">${escapeHtml(r.userAnswerDisplay || r.userAnswer)}</span>
                  &nbsp;→&nbsp;
                  <strong>正確答案：</strong><span class="ans-correct">${escapeHtml(r.correctAnswer)}</span>
                </div>
                <div style="font-size:0.88rem; color:var(--text-main);">${r.explanation}</div>
              </div>
            `
              )
              .join("")}
          </div>
        `;

    dom.summaryBody.innerHTML = `
      <div style="text-align:center; padding:8px 0 4px;">
        <div style="font-size:0.95rem; color:var(--text-muted);">總成績（共 25 題）</div>
        <div style="font-size:2.3rem; font-weight:800; color:var(--primary);">${totalCorrect} / 25 分</div>
      </div>
      <div class="summary-grid">${tilesHtml}</div>
      ${wrongHtml}
    `;

    dom.summaryDialog.showModal();
  }

  // =========================================================================
  // Event Bindings & Init
  // =========================================================================

  dom.prevBtn.addEventListener("click", () => {
    stopRecordingCleanup();
    const curIdx = state.indices[state.sectionId];
    if (curIdx > 0) {
      state.indices[state.sectionId] = curIdx - 1;
    } else {
      const secIdx = DATA.sections.findIndex((s) => s.id === state.sectionId);
      if (secIdx > 0) {
        const prevSec = DATA.sections[secIdx - 1];
        state.sectionId = prevSec.id;
        state.indices[prevSec.id] = (state.activeQuestions[prevSec.id] || []).length - 1;
      }
    }
    renderAll();
  });

  dom.nextBtn.addEventListener("click", () => {
    stopRecordingCleanup();
    const qs = getCurrentQuestions();
    const curIdx = state.indices[state.sectionId];
    if (curIdx < qs.length - 1) {
      state.indices[state.sectionId] = curIdx + 1;
      renderAll();
    } else {
      const secIdx = DATA.sections.findIndex((s) => s.id === state.sectionId);
      if (secIdx < DATA.sections.length - 1) {
        const nextSec = DATA.sections[secIdx + 1];
        state.sectionId = nextSec.id;
        state.indices[nextSec.id] = 0;
        renderAll();
      } else {
        openSummaryDialog();
      }
    }
  });

  dom.refreshSectionBtn.addEventListener("click", () => {
    stopRecordingCleanup();
    const secId = state.sectionId;
    const oldList = state.activeQuestions[secId] || [];
    oldList.forEach((q) => {
      delete state.results[q.id];
      delete state.vocabHintShown[q.id];
      delete state.passageZhShown[q.id];
    });
    state.activeQuestions[secId] = buildSectionQuestions(secId, oldList);
    state.indices[secId] = 0;
    if (secId === "vocab") state.lastAutoSpokenVocabId = null;
    renderAll();
  });

  dom.refreshAllBtn.addEventListener("click", () => {
    stopRecordingCleanup();
    state.results = {};
    state.vocabHintShown = {};
    state.passageZhShown = {};
    state.lastAutoSpokenVocabId = null;
    initAllActiveQuestions(true);
    Object.keys(state.indices).forEach((k) => (state.indices[k] = 0));
    renderAll();
  });

  dom.resetAllBtn.addEventListener("click", () => {
    if (!confirm("確定要清除所有單元作答紀錄並重新開始嗎？")) return;
    stopRecordingCleanup();
    state.results = {};
    state.vocabHintShown = {};
    state.passageZhShown = {};
    state.lastAutoSpokenVocabId = null;
    Object.keys(state.indices).forEach((k) => (state.indices[k] = 0));
    state.sectionId = "vocab";
    renderAll();
  });

  dom.openSettingsBtn.addEventListener("click", openSettingsDialog);
  dom.closeSettingsBtn.addEventListener("click", () => dom.settingsDialog.close());

  dom.settingsForm.addEventListener("submit", (e) => {
    e.preventDefault();
    state.apiKey = dom.apiKeyInput.value.trim();
    state.model = dom.modelSelect.value;
    localStorage.setItem(STORAGE_KEY_API, state.apiKey);
    localStorage.setItem(STORAGE_KEY_MODEL, state.model);
    updateApiStatusUI();
    dom.settingsDialog.close();
    renderStage();
  });

  dom.clearApiKeyBtn.addEventListener("click", () => {
    state.apiKey = "";
    dom.apiKeyInput.value = "";
    localStorage.removeItem(STORAGE_KEY_API);
    updateApiStatusUI();
    renderStage();
  });

  dom.openSummaryBtn.addEventListener("click", openSummaryDialog);
  dom.closeSummaryBtn.addEventListener("click", () => dom.summaryDialog.close());
  dom.closeSummaryFooterBtn.addEventListener("click", () => dom.summaryDialog.close());

  function renderAll() {
    updateApiStatusUI();
    updateOverallProgress();
    renderTabs();
    renderStage();
  }

  initAllActiveQuestions(false);
  renderAll();
})();
