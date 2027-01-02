/**
 * 國中英文互動教學模擬系統 - 主控邏輯
 * 支援：單字拼寫、句子填空、文法與時事閱讀、聽音拼寫 (Web Speech TTS)、
 *       AI 口說發音評分 (Google Gemini Interactions API + 瀏覽器語音備援)
 */

(() => {
  const DATA = window.ENGLISH_SIM_DATA;
  const BACKBONE = window.VOCAB_BACKBONE || { themes: [], words: [] };
  const API_BASE_URL = "https://english-sim-api.tsai-py.workers.dev";
  const LIVE_WS_URL = "wss://english-sim-api.tsai-py.workers.dev/api/live";
  const STORAGE_KEY_MODEL = "jh_english_gemini_model";
  const STORAGE_KEY_INPUT_MODE = "jh_english_input_mode";
  const STORAGE_KEY_STORE = "jh_english_learning_store_v1";
  const STORAGE_KEY_PREFS = "jh_english_ui_prefs_v1";

  // 安全清理：移除舊版可能殘留於瀏覽器 localStorage 的金鑰，所有金鑰一律僅存於 Cloudflare 後端 Secret
  try {
    localStorage.removeItem("jh_english_gemini_api_key");
  } catch (_) {}

  // 合併 2,000 字課綱字彙骨幹（基本 1,200 會考核心＋常用 800 國三加深）與原有精選課本／考卷單字
  const CURATED_VOCAB_MAP = new Map((DATA.vocab || []).map((v) => [v.answer.toLowerCase(), v]));
  const VOCAB_POOL =
    BACKBONE.words.length > 0
      ? BACKBONE.words.map((w) => {
          const curated = CURATED_VOCAB_MAP.get(w.word.toLowerCase());
          const posStr = curated ? curated.pos : (w.pos || []).join(" / ");
          const tier = w.tier || "basic";
          const examCore = typeof w.exam_core === "boolean" ? w.exam_core : tier !== "common";
          const level = w.grade_hint || (tier === "common" ? "國三" : "國一");
          const defaultExplanation = examCore
            ? `【108 課綱基本 1,200 會考核心字・${w.theme}】${w.word} (${posStr}) 意為「${w.zh}」，屬於國中會考必背基本字彙。`
            : `【108 課綱常用 800 國三加深字・${w.theme}】${w.word} (${posStr}) 意為「${w.zh}」，屬於國三會考閱讀與進階加深字彙。`;
          return {
            id: w.id,
            level,
            tier,
            exam_core: examCore,
            grade_band: w.grade_band || (level === "國二" ? "grade8" : level === "國三" ? "grade9" : "grade7"),
            theme: w.theme,
            chinese: curated ? curated.chinese : w.zh,
            pos: posStr,
            posList: w.pos || [],
            phonetic: curated ? curated.phonetic : `主題：${w.theme}`,
            answer: w.word,
            example: curated ? curated.example : "",
            exampleZh: curated ? curated.exampleZh : "",
            explanation: curated ? curated.explanation : defaultExplanation
          };
        })
      : (DATA.vocab || []).map((v) => ({ ...v, tier: "basic", exam_core: true }));

  function getPoolForSection(secId) {
    return secId === "vocab" ? VOCAB_POOL : DATA[secId] || [];
  }

  const state = {
    sectionId: "vocab",
    indices: {
      vocab: 0,
      cloze: 0,
      grammar_reading: 0,
      listening: 0,
      speaking: 0
    },
    results: {}, // 目前顯示結果（重練時會更新畫面，但不覆寫首次成績）
    firstAttempts: {}, // { [qId]: { isCorrect, userAnswer, userAnswerDisplay, correctAnswer, explanation, usedHint, timestamp } }
    wrongBook: {}, // 間隔重複錯題本 { [qId]: { id, sectionId, prompt, correctAnswer, explanation, intervalDays, nextDue, streak, wrongCount, corrected, lastResult } }
    activeQuestions: {}, // 目前抽出的 5 大單元各 5 題（共 25 題，可隨時刷新）
    gradeFilter: "會考總複習", // "國一" | "國二" | "國三" | "會考總複習"
    gradeOnlyCurrent: false, // 勾選後只練本年級新增（國二／國三有效）
    vocabMode: "spell", // "spell"（看中拼英） | "en2zh"（看英選中） | "audio2en"（聽音選字）
    vocabTheme: "all", // "all" | 37 主題之一
    vocabHintShown: {},
    clozeHintShown: {},
    passageZhShown: {},
    lastAutoSpokenVocabId: null,
    pendingAutoSpeak: null, // { text, rate } 當瀏覽器阻擋首次自動播放時，於首次點擊或聚焦輸入框立即補播
    inputMode: localStorage.getItem(STORAGE_KEY_INPUT_MODE) || "keyboard", // "keyboard" | "handwriting"
    isCheckingHandwriting: false,
    backendChecked: false,
    backendReady: false,
    backendError: "",
    model: localStorage.getItem(STORAGE_KEY_MODEL) || "gemini-3.5-flash-lite",

    // Gemini Live API (gemini-3.8-live) 即時語音連線狀態（第 5 關）
    liveStatus: "idle", // "idle" | "connecting" | "listening" | "speaking"
    liveWs: null,
    liveMediaStream: null,
    liveInputCtx: null,
    liveProcessor: null,
    liveAnalyser: null,
    liveMeterRafId: null,
    livePlaybackCtx: null,
    liveNextPlayTime: 0,
    liveActiveSources: [],
    liveUserTranscript: "",
    liveAiTranscript: "",
    liveLastSentQuestionId: null,
    liveTurnScored: false,
    liveRecordedPcmChunks: [], // 暫存目前這題的 16kHz PCM 語音片段，評分後供解答區「你的錄音回放」播放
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
    gradeFilterSelect: document.getElementById("gradeFilterSelect"),
    gradeOnlyCurrentWrap: document.getElementById("gradeOnlyCurrentWrap"),
    gradeOnlyCurrentToggle: document.getElementById("gradeOnlyCurrentToggle"),
    openWrongBookBtn: document.getElementById("openWrongBookBtn"),
    dueReviewCount: document.getElementById("dueReviewCount"),
    wrongBookDialog: document.getElementById("wrongBookDialog"),
    wrongBookBody: document.getElementById("wrongBookBody"),
    closeWrongBookBtn: document.getElementById("closeWrongBookBtn"),
    closeWrongBookFooterBtn: document.getElementById("closeWrongBookFooterBtn"),
    clearWrongBookBtn: document.getElementById("clearWrongBookBtn"),
    toggleFontBtn: document.getElementById("toggleFontBtn"),
    toggleContrastBtn: document.getElementById("toggleContrastBtn"),
    exportCsvBtn: document.getElementById("exportCsvBtn"),
    printReportBtn: document.getElementById("printReportBtn"),
    openSettingsBtn: document.getElementById("openSettingsBtn"),
    apiStatusDot: document.getElementById("apiStatusDot"),
    settingsDialog: document.getElementById("settingsDialog"),
    settingsForm: document.getElementById("settingsForm"),
    backendStatusBanner: document.getElementById("backendStatusBanner"),
    modelSelect: document.getElementById("modelSelect"),
    closeSettingsBtn: document.getElementById("closeSettingsBtn"),
    recheckBackendBtn: document.getElementById("recheckBackendBtn"),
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

  function renderCoreBadge(q) {
    if (!q || typeof q.exam_core !== "boolean") return "";
    return q.exam_core
      ? `<span class="core-badge core-exam">會考核心</span>`
      : `<span class="core-badge core-advanced">國三加深</span>`;
  }

  function normalizeText(str) {
    return String(str || "")
      .trim()
      .toLowerCase()
      .replace(/[’‘]/g, "'")
      .replace(/\s+/g, " ")
      .replace(/[.?!,]+$/g, "");
  }

  /**
   * 拼字錯誤模式診斷（依專家規格 P1-3：指出少字母、多字母、相鄰顛倒或母音差異）
   */
  function diagnoseSpellingError(userRaw, targetRaw) {
    const u = normalizeText(userRaw);
    const t = normalizeText(targetRaw);
    if (!u || !t || u === t || u.includes(" ") || t.includes(" ")) return "";

    // 1. 少寫 1 個字母
    if (u.length === t.length - 1) {
      for (let i = 0; i < t.length; i++) {
        if (t.slice(0, i) + t.slice(i + 1) === u) {
          return `拼字診斷：少寫了一個字母「${t[i]}」喔！`;
        }
      }
    }
    // 2. 多寫 1 個字母
    if (u.length === t.length + 1) {
      for (let i = 0; i < u.length; i++) {
        if (u.slice(0, i) + u.slice(i + 1) === t) {
          return `拼字診斷：多寫了一個字母「${u[i]}」喔！`;
        }
      }
    }
    // 3. 相鄰兩字母順序顛倒（如 freind -> friend）
    if (u.length === t.length) {
      for (let i = 0; i < u.length - 1; i++) {
        const swapped = u.slice(0, i) + u[i + 1] + u[i] + u.slice(i + 2);
        if (swapped === t) {
          return `拼字診斷：字母「${u[i]}」和「${u[i + 1]}」的順序顛倒了！`;
        }
      }
      // 4. 單一字母誤寫（特別標出母音差異）
      const diffs = [];
      for (let i = 0; i < u.length; i++) {
        if (u[i] !== t[i]) diffs.push({ u: u[i], t: t[i] });
      }
      if (diffs.length === 1) {
        const vowels = new Set(["a", "e", "i", "o", "u"]);
        if (vowels.has(diffs[0].u) && vowels.has(diffs[0].t)) {
          return `拼字診斷：母音拼寫有誤，把「${diffs[0].u}」改成「${diffs[0].t}」就對了！`;
        }
        return `拼字診斷：其中一個字母寫錯了，應把「${diffs[0].u}」改成「${diffs[0].t}」。`;
      }
    }
    if (u.length !== t.length) {
      return `拼字診斷：字數不太一樣（你寫了 ${u.length} 個字母，正確為 ${t.length} 個字母）。`;
    }
    return "拼字診斷：請對照正確答案再仔細核對每個字母與母音拼法喔！";
  }

  /**
   * 語音／麥克風錯誤訊息全面中文化並附排除步驟（依專家規格 P2-3）
   */
  function formatSpeechErrorZh(errorCode) {
    const map = {
      "not-allowed":
        "麥克風未授權（not-allowed）。排除步驟：請點瀏覽器網址列左側的「鎖頭／設定」圖示 → 允許此網站使用麥克風 → 重新整理頁面；或先改用「聽音拼寫」練習。",
      "service-not-allowed":
        "瀏覽器不允許在此環境使用語音辨識（service-not-allowed）。建議改用 Chrome／Safari 開啟，或先練習其他單元。",
      "no-speech":
        "沒有偵測到你的聲音（no-speech）。請靠近麥克風、稍微放大音量再試一次！",
      "audio-capture":
        "找不到可用的麥克風設備（audio-capture）。請檢查耳機麥克風是否插好，或裝置權限是否開啟。",
      network:
        "網路連線不穩導致語音辨識失敗（network）。請確認 Wi-Fi／行動網路正常後再重試。",
      aborted: "語音辨識已中止（aborted），如需重新練習請再點一次按鈕。"
    };
    return map[errorCode] || `語音辨識發生暫時異常（${errorCode || "unknown"}），請檢查麥克風權限與網路後再試一次。`;
  }

  function getTodayStr() {
    const d = new Date();
    const y = d.getFullYear();
    const m = String(d.getMonth() + 1).padStart(2, "0");
    const day = String(d.getDate()).padStart(2, "0");
    return `${y}-${m}-${day}`;
  }

  function addDaysStr(days) {
    const d = new Date();
    d.setDate(d.getDate() + days);
    const y = d.getFullYear();
    const m = String(d.getMonth() + 1).padStart(2, "0");
    const day = String(d.getDate()).padStart(2, "0");
    return `${y}-${m}-${day}`;
  }

  function saveLearningStore() {
    try {
      const compactResults = {};
      Object.keys(state.results).forEach((k) => {
        const r = state.results[k];
        if (!r) return;
        const { audioUrl, handwritingImage, ...rest } = r;
        compactResults[k] = rest;
      });
      const activeIds = {};
      DATA.sections.forEach((s) => {
        activeIds[s.id] = (state.activeQuestions[s.id] || []).map((q) => q.id);
      });
      localStorage.setItem(
        STORAGE_KEY_STORE,
        JSON.stringify({
          firstAttempts: state.firstAttempts,
          wrongBook: state.wrongBook,
          results: compactResults,
          activeIds,
          gradeFilter: state.gradeFilter,
          gradeOnlyCurrent: state.gradeOnlyCurrent
        })
      );
    } catch (err) {
      console.warn("Unable to persist learning store:", err);
    }
  }

  function loadLearningStore() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY_STORE);
      if (!raw) return false;
      const parsed = JSON.parse(raw);
      if (parsed.firstAttempts) state.firstAttempts = parsed.firstAttempts;
      if (parsed.wrongBook) state.wrongBook = parsed.wrongBook;
      if (parsed.results) state.results = parsed.results;
      if (parsed.gradeFilter) {
        state.gradeFilter = parsed.gradeFilter === "all" ? "會考總複習" : parsed.gradeFilter;
      }
      if (typeof parsed.gradeOnlyCurrent === "boolean") {
        state.gradeOnlyCurrent = parsed.gradeOnlyCurrent;
      }

      if (parsed.activeIds) {
        let valid = true;
        DATA.sections.forEach((s) => {
          const ids = parsed.activeIds[s.id];
          if (!Array.isArray(ids) || ids.length === 0) {
            valid = false;
            return;
          }
          const byId = new Map(getPoolForSection(s.id).map((q) => [q.id, q]));
          const restored = ids.map((id) => byId.get(id)).filter(Boolean);
          if (restored.length < 5) valid = false;
          else state.activeQuestions[s.id] = restored;
        });
        return valid;
      }
    } catch (err) {
      console.warn("Failed to load learning store:", err);
    }
    return false;
  }

  function getQuestionPromptSummary(sectionId, q) {
    if (sectionId === "vocab") return `${q.chinese}（${q.pos}）`;
    if (sectionId === "cloze") return `${q.before}____${q.after}`;
    if (sectionId === "grammar_reading") return q.question;
    if (sectionId === "listening") return `${q.kind}：${q.chinese}`;
    if (sectionId === "speaking") return q.sentence;
    return q.id;
  }

  /**
   * 誠實測量（P0-3）：永久保存「首次作答」不被重練覆寫，並同步維護 SRS 錯題本（1 / 3 / 7 天）
   */
  function commitQuestionResult(sectionId, q, evalRes) {
    const usedHint = Boolean(state.vocabHintShown[q.id] || state.clozeHintShown[q.id]);
    const isRetry = Boolean(state.firstAttempts[q.id]);

    if (!isRetry) {
      state.firstAttempts[q.id] = {
        isCorrect: Boolean(evalRes.isCorrect),
        userAnswer: evalRes.userAnswer,
        userAnswerDisplay: evalRes.userAnswerDisplay || evalRes.userAnswer,
        correctAnswer: evalRes.correctAnswer,
        explanation: evalRes.explanation,
        usedHint,
        timestamp: Date.now()
      };
    }

    // 維護錯題本與間隔重複排程（1天 → 3天 → 7天）
    const existingWrong = state.wrongBook[q.id];
    if (!evalRes.isCorrect || (!isRetry && usedHint)) {
      state.wrongBook[q.id] = {
        id: q.id,
        sectionId,
        prompt: getQuestionPromptSummary(sectionId, q),
        correctAnswer: evalRes.correctAnswer,
        explanation: evalRes.explanation,
        intervalDays: 1,
        nextDue: addDaysStr(1),
        streak: 0,
        wrongCount: (existingWrong?.wrongCount || 0) + (!evalRes.isCorrect ? 1 : 0),
        corrected: false,
        lastResult: evalRes.isCorrect ? "used_hint" : "wrong"
      };
    } else if (existingWrong && evalRes.isCorrect) {
      const nextStreak = (existingWrong.streak || 0) + 1;
      const nextInterval = existingWrong.intervalDays <= 1 ? 3 : 7;
      state.wrongBook[q.id] = {
        ...existingWrong,
        streak: nextStreak,
        intervalDays: nextInterval,
        nextDue: addDaysStr(nextInterval),
        corrected: true,
        lastResult: "corrected"
      };
    }

    evalRes.isRetry = isRetry;
    evalRes.usedHint = usedHint;
    state.results[q.id] = evalRes;
    saveLearningStore();
  }

  function updateWrongBookBadge() {
    if (!dom.dueReviewCount) return;
    const today = getTodayStr();
    const entries = Object.values(state.wrongBook);
    const dueCount = entries.filter((item) => !item.corrected || item.nextDue <= today).length;
    dom.dueReviewCount.textContent = String(dueCount);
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

  const LEVEL_ORDER = { 國一: 1, 國二: 2, 國三: 3 };

  function getAllowedGrades() {
    const gf = state.gradeFilter === "all" ? "會考總複習" : state.gradeFilter;
    if (gf === "國一") return ["國一"];
    if (gf === "國二") return state.gradeOnlyCurrent ? ["國二"] : ["國一", "國二"];
    if (gf === "國三") return state.gradeOnlyCurrent ? ["國三"] : ["國一", "國二", "國三"];
    return ["國一", "國二", "國三"];
  }

  /**
   * 同主題／同詞性干擾選項引擎（對應規格書 4.5 & T08：避免雙重正解與不同詞性過於明顯的干擾）
   */
  function buildVocabChoices(q, mode) {
    const targetZh = q.chinese;
    const targetWord = q.answer.toLowerCase();
    const firstLetter = targetWord[0];
    const primaryPos = (q.posList && q.posList[0]) || "";

    const others = VOCAB_POOL.filter((item) => item.id !== q.id && item.chinese !== targetZh && item.answer.toLowerCase() !== targetWord);

    let ranked = [];
    if (mode === "en2zh") {
      // 優先同主題且同詞性 -> 同主題 -> 同詞性 -> 其他
      const tier1 = shuffleArray(others.filter((o) => o.theme === q.theme && primaryPos && (o.posList || []).includes(primaryPos)));
      const tier2 = shuffleArray(others.filter((o) => o.theme === q.theme && !tier1.includes(o)));
      const tier3 = shuffleArray(others.filter((o) => o.theme !== q.theme && primaryPos && (o.posList || []).includes(primaryPos)));
      const tier4 = shuffleArray(others.filter((o) => o.theme !== q.theme && !tier3.includes(o)));
      ranked = [...tier1, ...tier2, ...tier3, ...tier4];
    } else {
      // audio2en（聽音選字）：優先首字母或字長相近 -> 同主題 -> 其他
      const tier1 = shuffleArray(
        others.filter((o) => o.answer.toLowerCase()[0] === firstLetter && Math.abs(o.answer.length - targetWord.length) <= 2)
      );
      const tier2 = shuffleArray(others.filter((o) => o.theme === q.theme && !tier1.includes(o)));
      const tier3 = shuffleArray(others.filter((o) => !tier1.includes(o) && !tier2.includes(o)));
      ranked = [...tier1, ...tier2, ...tier3];
    }

    const distractors = [];
    const seenLabels = new Set([mode === "en2zh" ? targetZh : targetWord]);
    for (const cand of ranked) {
      if (distractors.length >= 3) break;
      const key = mode === "en2zh" ? cand.chinese : cand.answer.toLowerCase();
      if (seenLabels.has(key)) continue;
      seenLabels.add(key);
      distractors.push(cand);
    }

    const combined = shuffleArray([q, ...distractors]);
    const letters = ["A", "B", "C", "D"];
    return combined.map((item, idx) => ({
      label: letters[idx],
      text: mode === "en2zh" ? item.chinese : item.answer,
      isAnswer: item.id === q.id
    }));
  }

  /**
   * 依單元從 108 課綱題庫抽選 5 題（支援四段累積年級：國一 / 國二 / 國三 / 會考總複習 + 只練本年級新增）
   */
  function buildSectionQuestions(secId, prevList = []) {
    let rawPool = getPoolForSection(secId);
    if (secId === "vocab" && state.vocabTheme !== "all") {
      const themed = rawPool.filter((q) => q.theme === state.vocabTheme);
      if (themed.length >= 5) rawPool = themed;
    }

    const allowedGrades = getAllowedGrades();
    const allowedSet = new Set(allowedGrades);
    const pool = rawPool.filter((q) => allowedSet.has(q.level));
    const effectivePool = pool.length >= 5 ? pool : rawPool;
    const prevSet = new Set(prevList.map((q) => q.id));

    // 單一年級模式（國一，或勾選「只練本年級新增」的國二／國三）
    if (allowedGrades.length === 1) {
      if (secId === "listening") {
        const words = effectivePool.filter((q) => q.kind === "單字聽寫");
        const sents = effectivePool.filter((q) => q.kind === "短句聽寫");
        return [...pickAvoidingPrev(words, 3, prevSet), ...pickAvoidingPrev(sents, 2, prevSet)];
      }
      return pickAvoidingPrev(effectivePool, 5, prevSet);
    }

    // 累積兩年級模式（國一＋國二）
    if (allowedGrades.length === 2) {
      if (secId === "listening") {
        const wordsG1 = effectivePool.filter((q) => q.kind === "單字聽寫" && q.level === "國一");
        const wordsG2 = effectivePool.filter((q) => q.kind === "單字聽寫" && q.level === "國二");
        const sentG1 = effectivePool.filter((q) => q.kind === "短句聽寫" && q.level === "國一");
        const sentG2 = effectivePool.filter((q) => q.kind === "短句聽寫" && q.level === "國二");
        return [
          ...pickAvoidingPrev(wordsG1, 2, prevSet),
          ...pickAvoidingPrev(wordsG2, 1, prevSet),
          ...pickAvoidingPrev(sentG1, 1, prevSet),
          ...pickAvoidingPrev(sentG2, 1, prevSet)
        ];
      }
      const picked = [
        ...pickAvoidingPrev(effectivePool.filter((q) => q.level === "國一"), 2, prevSet),
        ...pickAvoidingPrev(effectivePool.filter((q) => q.level === "國二"), 3, prevSet)
      ];
      return picked.sort((a, b) => (LEVEL_ORDER[a.level] || 1) - (LEVEL_ORDER[b.level] || 1));
    }

    // 累積三年級 / 會考總複習模式（國一＋國二＋國三，涵蓋 2,000 字與國三會考核心）
    if (secId === "listening") {
      const wordsG1 = effectivePool.filter((q) => q.kind === "單字聽寫" && q.level === "國一");
      const wordsG2 = effectivePool.filter((q) => q.kind === "單字聽寫" && q.level === "國二");
      const wordsG3 = effectivePool.filter((q) => q.kind === "單字聽寫" && q.level === "國三");
      const sentG2 = effectivePool.filter((q) => q.kind === "短句聽寫" && q.level === "國二");
      const sentG3 = effectivePool.filter((q) => q.kind === "短句聽寫" && q.level === "國三");
      return [
        ...pickAvoidingPrev(wordsG1, 1, prevSet),
        ...pickAvoidingPrev(wordsG2, 1, prevSet),
        ...pickAvoidingPrev(wordsG3, 1, prevSet),
        ...pickAvoidingPrev(sentG2, 1, prevSet),
        ...pickAvoidingPrev(sentG3, 1, prevSet)
      ];
    }

    const picked = [
      ...pickAvoidingPrev(effectivePool.filter((q) => q.level === "國一"), 1, prevSet),
      ...pickAvoidingPrev(effectivePool.filter((q) => q.level === "國二"), 2, prevSet),
      ...pickAvoidingPrev(effectivePool.filter((q) => q.level === "國三"), 2, prevSet)
    ];
    // 若特定主題缺少某年級題目，補齊至 5 題
    if (picked.length < 5) {
      const pickedIds = new Set(picked.map((p) => p.id));
      const extras = pickAvoidingPrev(effectivePool.filter((q) => !pickedIds.has(q.id)), 5 - picked.length, prevSet);
      picked.push(...extras);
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
    if (state.backendReady) {
      dom.apiStatusDot.classList.add("connected");
      dom.openSettingsBtn.title = `Cloudflare 安全後端已就緒（模型：${state.model}）`;
    } else {
      dom.apiStatusDot.classList.remove("connected");
      dom.openSettingsBtn.title = state.backendChecked
        ? "Cloudflare 後端尚未設定 GEMINI_API_KEY Secret"
        : "正在檢查 Cloudflare 安全後端連線...";
    }
    if (dom.backendStatusBanner) {
      if (!state.backendChecked) {
        dom.backendStatusBanner.innerHTML = "⏳ 正在檢查 Cloudflare 後端連線狀態...";
      } else if (state.backendReady) {
        dom.backendStatusBanner.innerHTML =
          "✅ <strong>Cloudflare 安全後端已連線且 AI 就緒！</strong><br>學生可直接使用「iPad 手寫自動辨識」與「Gemini Live 即時口說評分」，無需輸入任何 API Key。";
      } else if (state.backendError) {
        dom.backendStatusBanner.innerHTML = `⚠️ <strong>無法連線至 Cloudflare 後端</strong>：${escapeHtml(state.backendError)}`;
      } else {
        dom.backendStatusBanner.innerHTML =
          "⚠️ <strong>Cloudflare 後端已上線，但尚未設定 <code>GEMINI_API_KEY</code> Secret。</strong><br>" +
          "請管理員前往 <strong>Cloudflare Dashboard → Workers &amp; Pages → <code>english-sim-api</code> → Settings → Variables and Secrets</strong> 新增 Secret：<code>GEMINI_API_KEY</code>，完成後重新整理即可啟用！";
      }
    }
  }

  async function checkBackendHealth() {
    try {
      const res = await fetch(`${API_BASE_URL}/api/health`, { method: "GET", cache: "no-store" });
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      const data = await res.json();
      state.backendChecked = true;
      state.backendReady = Boolean(data && data.ok && data.aiReady);
      state.backendError = "";
    } catch (err) {
      state.backendChecked = true;
      state.backendReady = false;
      state.backendError = err.message || "網路連線失敗";
    }
    updateApiStatusUI();
    if (state.sectionId === "speaking") renderStage();
    return state.backendReady;
  }

  function updateOverallProgress() {
    const allIds = DATA.sections.flatMap((s) => (state.activeQuestions[s.id] || []).map((q) => q.id));
    const total = allIds.length;
    let answered = 0;
    let firstCorrect = 0;

    allIds.forEach((id) => {
      const fa = state.firstAttempts[id] || state.results[id];
      if (fa) {
        answered++;
        if (fa.isCorrect) firstCorrect++;
      }
    });

    dom.overallScorePill.textContent = `🏆 首次得分：${firstCorrect} / ${total}`;
    dom.progressText.textContent = `已完成 ${answered} / ${total} 題（首次答對 ${firstCorrect} 題，重練不洗分）`;
    dom.progressBar.setAttribute("aria-valuenow", String(answered));
    dom.progressFill.style.width = `${Math.round((answered / total) * 100)}%`;
    updateWrongBookBadge();
  }

  function renderTabs() {
    dom.sectionTabs.innerHTML = DATA.sections
      .map((sec) => {
        const qs = state.activeQuestions[sec.id] || [];
        const doneCount = qs.filter((q) => state.firstAttempts[q.id] || state.results[q.id]).length;
        const rightCount = qs.filter((q) => (state.firstAttempts[q.id] || state.results[q.id])?.isCorrect).length;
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
  checkBackendHealth();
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
        if (state.sectionId !== "speaking") stopRecordingCleanup();
        state.indices[state.sectionId] = Number(dot.dataset.idx);
        renderAll();
  checkBackendHealth();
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

  // --- Section 1: 單字遊戲（三種出題法：看中拼英 / 看英選中 / 聽音選字 + 1,200字 37 主題篩選） ---
  function renderVocabQuestion(q, existing) {
    const mode = state.vocabMode || "spell";
    const hintOn = Boolean(state.vocabHintShown[q.id]);
    const maskedHint = q.answer[0] + " " + "_ ".repeat(Math.max(0, q.answer.length - 1)).trim();
    const themeOptions = [
      `<option value="all">全部 37 主題（${VOCAB_POOL.length} 字）</option>`,
      ...(BACKBONE.themes || []).map(
        (t) => `<option value="${escapeHtml(t)}" ${state.vocabTheme === t ? "selected" : ""}>主題：${escapeHtml(t)}</option>`
      )
    ].join("");

    const modeToolbar = `
      <div class="vocab-mode-toolbar">
        <div class="mode-toggle-group" role="group" aria-label="單字出題模式切換">
          <button type="button" class="mode-pill-btn ${mode === "spell" ? "active" : ""}" data-vocab-mode="spell">🔤 看中拼英</button>
          <button type="button" class="mode-pill-btn ${mode === "en2zh" ? "active" : ""}" data-vocab-mode="en2zh">👀 看英選中</button>
          <button type="button" class="mode-pill-btn ${mode === "audio2en" ? "active" : ""}" data-vocab-mode="audio2en">🎧 聽音選字</button>
        </div>
        <select id="vocabThemeSelect" class="compact-select" aria-label="單字主題篩選">
          ${themeOptions}
        </select>
      </div>
    `;

    // 準備選項（若尚未建立則以同主題／同詞性引擎產生並快取在題目物件上）
    if (mode === "en2zh" && !q._en2zhChoices) q._en2zhChoices = buildVocabChoices(q, "en2zh");
    if (mode === "audio2en" && !q._audio2enChoices) q._audio2enChoices = buildVocabChoices(q, "audio2en");

    let bodyHtml = "";
    if (mode === "spell") {
      bodyHtml = `
        <span class="q-tag">看中拼英 · 共 ${q.answer.length} 個字母${q.theme ? ` · ${escapeHtml(q.theme)}` : ""}</span>${renderLevelBadge(q.level)}${renderCoreBadge(q)}
        <div class="vocab-prompt-box">
          <div class="vocab-chinese">${escapeHtml(q.chinese)}</div>
          <div class="vocab-meta">
            <span>詞性：${escapeHtml(q.pos)}</span>
            <span>${escapeHtml(q.phonetic)}</span>
          </div>
          <div class="audio-controls" style="margin-top:8px;">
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
    } else if (mode === "en2zh") {
      const choices = q._en2zhChoices;
      const correctChoice = choices.find((c) => c.isAnswer);
      bodyHtml = `
        <span class="q-tag">看英選中 · 同主題干擾選項${q.theme ? ` · ${escapeHtml(q.theme)}` : ""}</span>${renderLevelBadge(q.level)}${renderCoreBadge(q)}
        <div class="vocab-prompt-box">
          <div class="vocab-chinese" style="font-family:var(--font-en);">${escapeHtml(q.answer)}</div>
          <div class="vocab-meta">
            <span>詞性：${escapeHtml(q.pos)}</span>
            <span>${escapeHtml(q.phonetic)}</span>
          </div>
          <div class="audio-controls" style="margin-top:8px;">
            <button type="button" class="btn btn-primary btn-sm" id="vocabSpeakSlowBtn">🐢 慢速播放發音</button>
            <button type="button" class="btn btn-outline btn-sm" id="vocabSpeakBtn">🔊 正常速度發音</button>
          </div>
        </div>
        <div class="options-grid" role="group" aria-label="中文釋義選項">
          ${choices
            .map((opt) => {
              let cls = "option-btn";
              if (existing) {
                if (opt.label === correctChoice.label) cls += " selected-correct";
                else if (opt.label === existing.userAnswer && !existing.isCorrect) cls += " selected-wrong";
              }
              return `
                <button type="button" class="${cls}" data-vocab-choice="${opt.label}" ${existing ? "disabled" : ""}>
                  <span class="option-label">${opt.label}</span>
                  <span>${escapeHtml(opt.text)}</span>
                </button>
              `;
            })
            .join("")}
        </div>
        ${existing ? `<div style="margin-bottom:8px;"><button type="button" class="btn btn-outline btn-sm" id="retryBtn">🔁 重練此題</button></div>` : ""}
      `;
    } else {
      // audio2en：聽音選字
      const choices = q._audio2enChoices;
      const correctChoice = choices.find((c) => c.isAnswer);
      bodyHtml = `
        <span class="q-tag">🎧 聽音選字 · 聽發音選出正確英文單字${q.theme ? ` · ${escapeHtml(q.theme)}` : ""}</span>${renderLevelBadge(q.level)}${renderCoreBadge(q)}
        <div class="vocab-prompt-box">
          <div style="font-weight:800; color:#5c2740; margin-bottom:6px;">請聆聽英語發音，選出正確的英文單字</div>
          <div class="audio-controls" style="margin-top:6px;">
            <button type="button" class="btn btn-primary btn-sm" id="vocabSpeakSlowBtn">🐢 慢速播放發音</button>
            <button type="button" class="btn btn-outline btn-sm" id="vocabSpeakBtn">🔊 正常速度發音</button>
          </div>
        </div>
        <div class="options-grid" role="group" aria-label="英文單字選項">
          ${choices
            .map((opt) => {
              let cls = "option-btn";
              if (existing) {
                if (opt.label === correctChoice.label) cls += " selected-correct";
                else if (opt.label === existing.userAnswer && !existing.isCorrect) cls += " selected-wrong";
              }
              return `
                <button type="button" class="${cls}" data-vocab-choice="${opt.label}" ${existing ? "disabled" : ""}>
                  <span class="option-label">${opt.label}</span>
                  <span style="font-family:var(--font-en);">${escapeHtml(opt.text)}</span>
                </button>
              `;
            })
            .join("")}
        </div>
        ${existing ? `<div style="margin-bottom:8px;"><button type="button" class="btn btn-outline btn-sm" id="retryBtn">🔁 重練此題</button></div>` : ""}
      `;
    }

    dom.questionBody.innerHTML = modeToolbar + bodyHtml;

    // 綁定三出題法切換
    dom.questionBody.querySelectorAll("[data-vocab-mode]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const nextMode = btn.dataset.vocabMode;
        if (state.vocabMode !== nextMode) {
          state.vocabMode = nextMode;
          renderStage();
        }
      });
    });

    // 綁定 37 主題篩選
    const themeSel = document.getElementById("vocabThemeSelect");
    if (themeSel) {
      themeSel.addEventListener("change", () => {
        state.vocabTheme = themeSel.value;
        const oldList = state.activeQuestions.vocab || [];
        oldList.forEach((item) => {
          delete state.results[item.id];
          delete state.firstAttempts[item.id];
          delete state.vocabHintShown[item.id];
        });
        state.activeQuestions.vocab = buildSectionQuestions("vocab", oldList);
        state.indices.vocab = 0;
        state.lastAutoSpokenVocabId = null;
        saveLearningStore();
        renderAll();
  checkBackendHealth();
      });
    }

    document.getElementById("vocabSpeakBtn").addEventListener("click", () => {
      speakEnglish(q.answer, 0.9);
    });
    document.getElementById("vocabSpeakSlowBtn").addEventListener("click", () => {
      speakEnglish(q.answer, 0.65);
    });

    // 切換到尚未作答的新單字題時，看中拼英與聽音選字皆預設自動慢速朗讀該單字
    if (!existing && state.lastAutoSpokenVocabId !== q.id && (mode === "spell" || mode === "audio2en")) {
      state.lastAutoSpokenVocabId = q.id;
      speakEnglish(q.answer, 0.65, null, true);
    }

    const extraExample = q.example
      ? `<br><strong>例句：</strong>${escapeHtml(q.example)}${q.exampleZh ? `（${escapeHtml(q.exampleZh)}）` : ""}`
      : "";

    if (mode === "spell") {
      bindTextFormHandlers(q, (val) => {
        const isCorrect = normalizeText(val) === normalizeText(q.answer);
        const diagnostic = isCorrect ? "" : diagnoseSpellingError(val, q.answer);
        return {
          isCorrect,
          userAnswer: val,
          correctAnswer: q.answer,
          diagnostic,
          explanation: `${q.explanation}${extraExample}`,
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
    } else {
      const choices = mode === "en2zh" ? q._en2zhChoices : q._audio2enChoices;
      const correctChoice = choices.find((c) => c.isAnswer);
      dom.questionBody.querySelectorAll("[data-vocab-choice]").forEach((btn) => {
        btn.addEventListener("click", () => {
          const chosenLabel = btn.dataset.vocabChoice;
          const chosenOpt = choices.find((c) => c.label === chosenLabel);
          const isCorrect = chosenLabel === correctChoice.label;
          commitQuestionResult("vocab", q, {
            isCorrect,
            userAnswer: chosenLabel,
            userAnswerDisplay: `(${chosenLabel}) ${chosenOpt.text}`,
            correctAnswer:
              mode === "en2zh"
                ? `(${correctChoice.label}) ${q.chinese}（${q.answer}）`
                : `(${correctChoice.label}) ${q.answer}（${q.chinese}）`,
            explanation: `${q.explanation}${extraExample}`,
            speakText: q.answer
          });
          renderAll();
  checkBackendHealth();
        });
      });
      bindRetryHandler(q.id);
    }
  }

  // --- Section 2: 句子填填看 ---
  function renderClozeQuestion(q, existing) {
    const hintOn = Boolean(state.clozeHintShown[q.id]);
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
        ${hintOn ? `<span class="cloze-hint">💡 ${escapeHtml(q.hint)}</span>` : ""}
      </div>

      ${renderTextOrHandwritingInput({
        existing,
        placeholder: "請輸入空格中應填入的英文單字...",
        ariaLabel: "請填入空格單字",
        extraBtnHtml: !existing
          ? `<button type="button" class="btn btn-outline btn-sm" id="toggleClozeHintBtn">💡 ${hintOn ? "隱藏提示" : "顯示提示"}</button>`
          : "",
        tallCanvas: false,
        kindLabel: "空格單字"
      })}
    `;

    bindTextFormHandlers(q, (val) => {
      const norm = normalizeText(val);
      const exactMatch = q.accepted.some((acc) => normalizeText(acc) === norm);
      const altMatch = !exactMatch && Array.isArray(q.altAccepted) && q.altAccepted.some((acc) => normalizeText(acc) === norm);
      const isCorrect = exactMatch || altMatch;
      const diagnostic = isCorrect ? "" : diagnoseSpellingError(val, q.answer);
      const fullSentence = `${q.before}${q.answer}${q.after}`;
      return {
        isCorrect,
        isAltAnswer: altMatch,
        userAnswer: val,
        correctAnswer: q.answer,
        diagnostic,
        explanation: `${q.explanation}<br><strong>完整句子：</strong>${escapeHtml(fullSentence)}`,
        speakText: fullSentence
      };
    });

    const clozeHintBtn = document.getElementById("toggleClozeHintBtn");
    if (clozeHintBtn) {
      clozeHintBtn.addEventListener("click", () => {
        state.clozeHintShown[q.id] = !state.clozeHintShown[q.id];
        renderStage();
      });
    }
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

        commitQuestionResult(state.sectionId, q, {
          isCorrect,
          userAnswer: chosen,
          userAnswerDisplay: `(${chosen}) ${chosenOpt.text}`,
          correctAnswer: `(${q.answer}) ${correctOpt.text}`,
          explanation: q.explanation,
          speakText: q.question.includes("______")
            ? q.question.replace("______", correctOpt.text)
            : correctOpt.text
        });
        renderAll();
  checkBackendHealth();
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
      const diagnostic = isCorrect ? "" : diagnoseSpellingError(val, q.answer);
      return {
        isCorrect,
        userAnswer: val,
        correctAnswer: q.answer,
        diagnostic,
        explanation: `<strong>中文意思：</strong>${escapeHtml(q.chinese)}（${escapeHtml(q.phonetic)}）<br>${q.explanation}`,
        speakText: q.audioText
      };
    });
  }

  // --- Section 5: 看英文句子考發音 (Google Gemini Live API 即時語音串流，經 Cloudflare 安全後端代理) ---
  function renderSpeakingQuestion(q, existing) {
    const hasBackendAi = Boolean(state.backendReady);
    const isLive = state.liveStatus === "listening" || state.liveStatus === "speaking";
    const isConnecting = state.liveStatus === "connecting";

    // 若 Live 連線中且切換了題目，即時通知 Gemini Live 更新目標句子（免重新連線）
    if (isLive && state.liveLastSentQuestionId !== q.id) {
      sendLiveQuestionContext(q);
    }

    dom.questionBody.innerHTML = `
      <div class="ai-mode-banner ${hasBackendAi ? "ready" : ""}">
        <div>
          ${
            hasBackendAi
              ? `✅ <strong>Cloudflare 安全後端已就緒（Gemini Live 即時口說）</strong>— 金鑰受 Cloudflare 保護不外洩，開啟後直接開口唸即可即時語音糾正並自動評分！`
              : `⚠️ <strong>Cloudflare AI 後端尚未設定金鑰</strong> — 請管理員於 Cloudflare Worker（<code>english-sim-api</code>）設定 <code>GEMINI_API_KEY</code> Secret；學生也可先直接點下方綠色「免金鑰語音比對」練習！`
          }
        </div>
        <button type="button" class="btn btn-outline btn-sm" id="bannerSettingsBtn">
          ${hasBackendAi ? "☁️ 後端狀態" : "☁️ 查看設定說明"}
        </button>
      </div>

      <span class="q-tag">🎙️ Gemini Live 即時口說發音測驗</span>${renderLevelBadge(q.level)}
      <div class="speaking-card">
        <p class="speaking-sentence">${escapeHtml(q.sentence)}</p>
        <p class="speaking-zh">${escapeHtml(q.chinese)}</p>
        <div class="speaking-tip">💡 ${escapeHtml(q.focusTip)}</div>

        <div class="record-controls">
          <button type="button" class="btn btn-outline" id="demoSpeakBtn">🔊 先聽示範發音</button>

          ${
            !isLive && !isConnecting
              ? `<button type="button" class="btn btn-success" id="webSpeechFallbackBtn" ${state.isEvaluating ? "disabled" : ""}>
                   ${state.isEvaluating ? "🎤 聆聽辨識中..." : "🎤 免金鑰語音比對（學生直接可用）"}
                 </button>
                 <button type="button" class="btn btn-primary" id="startLiveBtn" ${state.isEvaluating ? "disabled" : ""}>
                   🎙️ AI 即時口說評分（Gemini Live）
                 </button>`
              : isConnecting
                ? `<button type="button" class="btn btn-primary" disabled>⏳ 正在連線 Gemini Live...</button>`
                : `<button type="button" class="btn btn-success" id="liveFinishTurnBtn">
                     ✅ 我唸完了（立即評分）
                   </button>
                   <button type="button" class="btn btn-danger" id="stopLiveBtn">
                     🔇 結束即時語音連線
                   </button>`
          }
        </div>
        <div style="font-size:0.78rem; color:var(--text-muted); margin-top:6px;">
          🔒 語音隱私說明：麥克風僅供即時發音比對與本機回放，不蒐集個資亦不永久留存；未設定 API 金鑰時可直接點綠色「免金鑰語音比對」按鈕練習。
        </div>

        <div class="mic-meter-wrap ${isLive ? "visible" : ""}" id="micMeterWrap">
          <div class="live-status-pill ${state.liveStatus === "speaking" ? "ai-speaking" : ""}" id="liveStatusPill">
            ${
              state.liveStatus === "speaking"
                ? "🔊 AI 老師正在即時語音講評中..."
                : "🟢 即時聆聽中 — 請直接大聲唸出上方句子（唸完停頓 1 秒即自動評分）"
            }
          </div>
          <div class="mic-meter-bar">
            <div class="mic-meter-fill" id="micMeterFill"></div>
          </div>
          <div class="live-transcript-box" id="liveTranscriptBox">
            ${state.liveUserTranscript ? `<div>🗣️ 你說：<span>${escapeHtml(state.liveUserTranscript)}</span></div>` : ""}
            ${state.liveAiTranscript ? `<div>🤖 AI 老師：<span>${escapeHtml(state.liveAiTranscript)}</span></div>` : ""}
          </div>
        </div>
      </div>
    `;

    document.getElementById("bannerSettingsBtn").addEventListener("click", openSettingsDialog);
    document.getElementById("demoSpeakBtn").addEventListener("click", () => speakEnglish(q.sentence, 0.88));

    const startLiveBtn = document.getElementById("startLiveBtn");
    if (startLiveBtn) {
      startLiveBtn.addEventListener("click", () => startGeminiLiveSession(q));
    }

    const finishTurnBtn = document.getElementById("liveFinishTurnBtn");
    if (finishTurnBtn) {
      finishTurnBtn.addEventListener("click", () => {
        if (state.liveWs && state.liveWs.readyState === WebSocket.OPEN) {
          // Hybrid VAD：主動通知 Gemini Live 使用者已唸完，加速立即回覆評分
          state.liveWs.send(JSON.stringify({ realtimeInput: { audioStreamEnd: true } }));
        }
      });
    }

    const stopLiveBtn = document.getElementById("stopLiveBtn");
    if (stopLiveBtn) {
      stopLiveBtn.addEventListener("click", () => {
        stopRecordingCleanup();
        renderStage();
      });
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
        <div class="input-inline-notice" id="inputInlineNotice" role="alert"></div>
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
      <div class="input-inline-notice" id="inputInlineNotice" role="alert"></div>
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
        const notice = document.getElementById("inputInlineNotice");
        if (!val) {
          if (notice) {
            notice.textContent = "💡 還沒有輸入答案喔！請輸入英文後再送出檢查（空白送出不計分）。";
            notice.classList.add("visible");
          }
          input.focus();
          return;
        }
        if (notice) notice.classList.remove("visible");
        commitQuestionResult(state.sectionId, q, evaluator(val));
        renderAll();
  checkBackendHealth();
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

    /**
     * 自動裁切手寫筆跡範圍並縮放為輕量高對比 JPEG（檔案縮小約 90%，大幅加快 AI 辨識速度！）
     */
    function exportCroppedHandwriting() {
      let minX = Infinity;
      let minY = Infinity;
      let maxX = -Infinity;
      let maxY = -Infinity;
      strokes.forEach((stroke) => {
        stroke.forEach((pt) => {
          if (pt.x < minX) minX = pt.x;
          if (pt.y < minY) minY = pt.y;
          if (pt.x > maxX) maxX = pt.x;
          if (pt.y > maxY) maxY = pt.y;
        });
      });

      const pad = 20;
      const rect = canvas.getBoundingClientRect();
      const sx = Math.max(0, minX - pad);
      const sy = Math.max(0, minY - pad);
      const sw = Math.max(40, Math.min(rect.width - sx, maxX - minX + pad * 2));
      const sh = Math.max(40, Math.min(rect.height - sy, maxY - minY + pad * 2));

      // 縮放至最大寬度 640px、最大高度 260px，兼顧清晰度與極速上傳/辨識
      const scale = Math.min(1.5, 640 / sw, 260 / sh);
      const outW = Math.max(80, Math.round(sw * scale));
      const outH = Math.max(60, Math.round(sh * scale));

      const exportCanvas = document.createElement("canvas");
      exportCanvas.width = outW;
      exportCanvas.height = outH;
      const exportCtx = exportCanvas.getContext("2d");
      exportCtx.fillStyle = "#ffffff";
      exportCtx.fillRect(0, 0, outW, outH);

      exportCtx.save();
      exportCtx.lineCap = "round";
      exportCtx.lineJoin = "round";
      exportCtx.strokeStyle = "#111111";

      strokes.forEach((stroke) => {
        if (!stroke.length) return;
        exportCtx.beginPath();
        exportCtx.lineWidth = Math.max(2.6, (stroke[0].width || 4) * scale);
        exportCtx.moveTo((stroke[0].x - sx) * scale, (stroke[0].y - sy) * scale);
        for (let i = 1; i < stroke.length; i++) {
          exportCtx.lineTo((stroke[i].x - sx) * scale, (stroke[i].y - sy) * scale);
        }
        if (stroke.length === 1) {
          exportCtx.lineTo((stroke[0].x - sx + 0.1) * scale, (stroke[0].y - sy) * scale);
        }
        exportCtx.stroke();
      });
      exportCtx.restore();

      const dataUrl = exportCanvas.toDataURL("image/jpeg", 0.82);
      return {
        dataUrl,
        base64: dataUrl.replace(/^data:image\/jpeg;base64,/, "")
      };
    }

    checkBtn.addEventListener("click", async () => {
      if (state.isCheckingHandwriting) return;
      if (strokes.length === 0) {
        alert("請先在手寫區寫下英文單字或句子，再點「手寫完畢請檢查」喔！");
        return;
      }

      if (!state.backendReady) {
        const ok = await checkBackendHealth();
        if (!ok) {
          alert("手寫自動辨識由 Cloudflare 安全後端代理 Google AI，請先在 Cloudflare Dashboard 設定 GEMINI_API_KEY Secret！");
          openSettingsDialog();
          return;
        }
      }

      const t0 = performance.now();
      const { dataUrl, base64 } = exportCroppedHandwriting();

      state.isCheckingHandwriting = true;
      checkBtn.disabled = true;
      checkBtn.textContent = "⚡ 極速辨識手寫中...";

      try {
        const recognized = await recognizeHandwritingWithGemini(base64, "image/jpeg");
        const elapsedSec = ((performance.now() - t0) / 1000).toFixed(1);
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
        evalRes.userAnswerDisplay = `${text}（⚡ ${elapsedSec}s 手寫辨識）`;
        commitQuestionResult(state.sectionId, q, evalRes);
        state.isCheckingHandwriting = false;
        renderAll();
  checkBackendHealth();
      } catch (err) {
        console.error("Handwriting recognition failed:", err);
        state.isCheckingHandwriting = false;
        checkBtn.disabled = false;
        checkBtn.textContent = "✍️ 手寫完畢請檢查";
        alert(`AI 手寫辨識失敗：${err.message}\n請檢查右上角 Cloudflare 後端連線狀態與網路連線。`);
      }
    });

    resizeCanvas();
  }

  /**
   * 透過 Cloudflare 安全後端（POST /api/handwriting）極速辨識學生手寫英文（前端不含任何 API Key）
   */
  async function recognizeHandwritingWithGemini(imgBase64, mimeType = "image/jpeg") {
    const res = await fetch(`${API_BASE_URL}/api/handwriting`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json"
      },
      body: JSON.stringify({
        imageBase64: imgBase64,
        mimeType,
        preferredModel: state.model || "gemini-3.5-flash-lite"
      })
    });

    const data = await res.json().catch(() => ({}));
    if (!res.ok) {
      throw new Error(data.error || `HTTP ${res.status}`);
    }
    return data;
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
  checkBackendHealth();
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
            ${res.isAltAnswer ? `<span class="alt-accepted-pill">✨ 也可以這樣說！</span>` : ""}
            ${res.isRetry ? `<span class="srs-tag corrected">重練訂正（首次成績已保留）</span>` : ""}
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
          ${res.diagnostic ? `<div class="diagnostic-pill">🔎 ${escapeHtml(res.diagnostic)}</div>` : ""}
          ${
            res.handwritingImage
              ? `<div><strong>你的手寫字跡：</strong><img class="handwriting-preview-img" src="${res.handwritingImage}" alt="學生手寫英文作答紀錄" /></div>`
              : ""
          }
          ${
            res.audioUrl
              ? `<div style="margin-top:6px;">
                   <strong>你的錄音回放：</strong>
                   <audio controls src="${res.audioUrl}" style="height:34px; max-width:100%; margin-top:4px; display:block;"></audio>
                 </div>`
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
  // Section 5: Google Gemini Live API (gemini-3.8-live) 即時雙向語音串流評分
  // =========================================================================

  function buildLiveSystemPrompt(q) {
    return [
      "你是一位親切溫柔的台灣國中（國一～國二）英文發音老師，正在進行即時語音口說評分。",
      `目前題目的目標英文句子：「${q.sentence}」`,
      `中文意思：${q.chinese}`,
      `發音重點提示：${q.focusTip}`,
      "規則：",
      "1. 仔細聆聽學生即時唸出的英文句子。當學生唸完並稍微停頓時，立刻進行評分與簡短語音講評。",
      "2. 每次評分時，務必同時呼叫工具函式 record_pronunciation_result，填入 is_correct（70分以上為 true）、score（0-100）、heard_text（實際聽到的英文）、feedback_zh（繁體中文評語）、pronunciation_tips（具體發音建議）。",
      "3. 同時用溫暖簡短的繁體中文語音告訴學生發音對不對、給幾分，若有唸錯的單字請示範正確發音並鼓勵他再試一次或前往下一題。",
      "4. 若系統後續傳來「已切換新題目」的訊息，請靜待學生開口朗讀新句子再評分，不需要先說話。"
    ].join("\n");
  }

  function sendLiveQuestionContext(q) {
    // 切換到下一題時，保留已授權的麥克風，無縫重建乾淨的 Gemini Live WebSocket，確保第 2～5 題與第 1 題完全一樣穩定出解答！
    state.liveLastSentQuestionId = q.id;
    startGeminiLiveSession(q, true);
  }

  async function startGeminiLiveSession(q, reuseMic = false) {
    if (!state.backendReady) {
      const ok = await checkBackendHealth();
      if (!ok) {
        openSettingsDialog();
        return;
      }
    }

    if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
      alert("無法存取麥克風！請確認您是透過 HTTPS 網址開啟，並使用 Safari / Chrome / Edge 瀏覽器。");
      return;
    }

    const existingStream = reuseMic ? state.liveMediaStream : null;
    if (reuseMic) {
      // 保留麥克風串流不中斷，僅關閉舊 WebSocket 與舊音訊處理節點
      state.liveMediaStream = null;
    }
    stopRecordingCleanup();
    if (existingStream) {
      state.liveMediaStream = existingStream;
    }

    state.liveStatus = "connecting";
    state.liveUserTranscript = "";
    state.liveAiTranscript = "";
    state.liveTurnScored = false;
    state.liveRecordedPcmChunks = [];
    state.liveLastSentQuestionId = q.id;
    renderStage();

    try {
      const stream =
        state.liveMediaStream ||
        (await navigator.mediaDevices.getUserMedia({
          audio: {
            echoCancellation: true,
            noiseSuppression: true,
            autoGainControl: true
          }
        }));
      state.liveMediaStream = stream;

      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      state.livePlaybackCtx = new AudioCtx();
      if (state.livePlaybackCtx.state === "suspended") {
        await state.livePlaybackCtx.resume();
      }
      state.liveNextPlayTime = state.livePlaybackCtx.currentTime;

      const ws = new WebSocket(LIVE_WS_URL);
      state.liveWs = ws;

      ws.onopen = () => {
        const setupMsg = {
          setup: {
            model: "models/gemini-3.8-live",
            generationConfig: {
              responseModalities: ["AUDIO"]
            },
            systemInstruction: {
              parts: [{ text: buildLiveSystemPrompt(q) }]
            },
            inputAudioTranscription: {},
            outputAudioTranscription: {},
            tools: [
              {
                functionDeclarations: [
                  {
                    name: "record_pronunciation_result",
                    description: "記錄學生即時朗讀英文句子的發音評分與糾正結果，讓網頁即時顯示分數與訂正卡片。",
                    behavior: "NON_BLOCKING",
                    parameters: {
                      type: "OBJECT",
                      properties: {
                        is_correct: {
                          type: "BOOLEAN",
                          description: "發音是否通過國中標準（70分以上為 true）"
                        },
                        score: {
                          type: "INTEGER",
                          description: "發音綜合分數，0 到 100"
                        },
                        heard_text: {
                          type: "STRING",
                          description: "從學生語音中實際聽到的英文句子"
                        },
                        feedback_zh: {
                          type: "STRING",
                          description: "給國中生的繁體中文評語"
                        },
                        pronunciation_tips: {
                          type: "STRING",
                          description: "具體的單字發音或語調修正建議（繁體中文）"
                        }
                      },
                      required: ["is_correct", "score", "heard_text", "feedback_zh", "pronunciation_tips"]
                    }
                  }
                ]
              }
            ]
          }
        };
        ws.send(JSON.stringify(setupMsg));
      };

      ws.onmessage = async (event) => {
        try {
          const textData = typeof event.data === "string" ? event.data : await event.data.text();
          const msg = JSON.parse(textData);
          handleGeminiLiveMessage(msg);
        } catch (err) {
          console.error("Failed to parse Gemini Live message:", err);
        }
      };

      ws.onerror = (err) => {
        console.error("Gemini Live WebSocket error:", err);
      };

      ws.onclose = (ev) => {
        if (state.liveWs !== ws) return;
        const wasConnecting = state.liveStatus === "connecting";
        const reason = ev.reason || "";
        stopRecordingCleanup();
        renderStage();
        if (wasConnecting && ev.code !== 1000) {
          alert(`無法連線至 Google Gemini Live（code ${ev.code}${reason ? `: ${reason}` : ""}）。\n請確認右上角 Google AI API Key 是否有效且網路連線正常。`);
        }
      };
    } catch (err) {
      console.error(err);
      alert("麥克風權限被拒絕或找不到麥克風設備，請檢查瀏覽器權限設定。");
      stopRecordingCleanup();
      renderStage();
    }
  }

  function startLiveMicStreaming() {
    if (!state.liveMediaStream || !state.liveWs) return;
    const AudioCtx = window.AudioContext || window.webkitAudioContext;
    const inputCtx = new AudioCtx();
    state.liveInputCtx = inputCtx;

    const source = inputCtx.createMediaStreamSource(state.liveMediaStream);
    const analyser = inputCtx.createAnalyser();
    analyser.fftSize = 256;
    state.liveAnalyser = analyser;
    source.connect(analyser);

    // 即時音量條動畫
    const freqData = new Uint8Array(analyser.frequencyBinCount);
    const updateMeter = () => {
      if (state.liveStatus === "idle" || !state.liveAnalyser) return;
      state.liveAnalyser.getByteFrequencyData(freqData);
      const avg = freqData.reduce((a, b) => a + b, 0) / freqData.length;
      const pct = Math.min(100, Math.round((avg / 85) * 100));
      const fill = document.getElementById("micMeterFill");
      if (fill) fill.style.width = `${pct}%`;
      state.liveMeterRafId = requestAnimationFrame(updateMeter);
    };
    updateMeter();

    // 串流 16kHz 16-bit mono PCM 音訊給 Gemini 3.8 Live
    const processor = inputCtx.createScriptProcessor(4096, 1, 1);
    state.liveProcessor = processor;
    const inputRate = inputCtx.sampleRate;

    processor.onaudioprocess = (e) => {
      if (!state.liveWs || state.liveWs.readyState !== WebSocket.OPEN) return;
      if (state.liveStatus !== "listening" && state.liveStatus !== "speaking") return;

      const inputSamples = e.inputBuffer.getChannelData(0);
      const pcm16 = downsampleToInt16Pcm(inputSamples, inputRate, 16000);
      // 僅在聆聽學生開口時暫存語音片段（最多保留近 18 秒），供解答區「你的錄音回放」使用
      if (state.liveStatus === "listening") {
        state.liveRecordedPcmChunks.push(pcm16);
        if (state.liveRecordedPcmChunks.length > 220) {
          state.liveRecordedPcmChunks.shift();
        }
      }
      const base64Pcm = arrayBufferToBase64(pcm16.buffer);

      state.liveWs.send(
        JSON.stringify({
          realtimeInput: {
            audio: {
              mimeType: "audio/pcm;rate=16000",
              data: base64Pcm
            }
          }
        })
      );
    };

    source.connect(processor);
    processor.connect(inputCtx.destination);
  }

  function handleGeminiLiveMessage(msg) {
    // 1. Setup 完成 -> 開始即時串流麥克風
    if (msg.setupComplete) {
      state.liveStatus = "listening";
      renderStage();
      startLiveMicStreaming();
      return;
    }

    // 2. 處理 Gemini Live 非同步評分函式呼叫 (record_pronunciation_result)
    if (msg.toolCall?.functionCalls) {
      const responses = [];
      for (const call of msg.toolCall.functionCalls) {
        if (call.name === "record_pronunciation_result" && call.args) {
          const args = call.args;
          const q = getCurrentQuestion();
          if (q && state.sectionId === "speaking") {
            const scoreNum = Number.isFinite(Number(args.score)) ? Number(args.score) : args.is_correct ? 85 : 55;
            const playbackUrl = buildWavUrlFromInt16Chunks(state.liveRecordedPcmChunks, 16000);
            state.liveRecordedPcmChunks = [];
            state.liveTurnScored = true;
            commitQuestionResult("speaking", q, {
              isCorrect: Boolean(args.is_correct),
              userAnswer: args.heard_text || state.liveUserTranscript || "（即時語音）",
              heardText: args.heard_text || state.liveUserTranscript || "",
              correctAnswer: q.sentence,
              aiScore: Math.max(0, Math.min(100, Math.round(scoreNum))),
              explanation: `${escapeHtml(args.feedback_zh || "已完成即時語音評分！")}<br><br><strong>課本重點補充：</strong>${escapeHtml(q.explanation)}`,
              tips: args.pronunciation_tips || "",
              speakText: q.sentence,
              audioUrl: playbackUrl
            });
            updateOverallProgress();
            renderTabs();
            renderQuestionDots();
            renderFeedback(q, state.results[q.id]);
          }
          responses.push({
            id: call.id,
            name: call.name,
            response: { result: "recorded" }
          });
        }
      }
      if (responses.length && state.liveWs && state.liveWs.readyState === WebSocket.OPEN) {
        state.liveWs.send(JSON.stringify({ toolResponse: { functionResponses: responses } }));
      }
    }

    // 3. 處理伺服器回傳內容（即時語音播放 + 逐字稿 + 打斷訊號）
    const sc = msg.serverContent;
    if (!sc) return;

    if (sc.interrupted) {
      clearLiveAudioQueue();
      state.liveStatus = "listening";
      updateLiveStatusUI();
    }

    if (sc.inputTranscription?.text) {
      state.liveUserTranscript = (state.liveUserTranscript + " " + sc.inputTranscription.text).trim();
      updateLiveTranscriptUI();
    }

    if (sc.outputTranscription?.text) {
      state.liveAiTranscript = (state.liveAiTranscript + sc.outputTranscription.text).trim();
      updateLiveTranscriptUI();
    }

    if (sc.modelTurn?.parts) {
      for (const part of sc.modelTurn.parts) {
        if (part.inlineData?.data) {
          state.liveStatus = "speaking";
          updateLiveStatusUI();
          playLivePcm24kChunk(part.inlineData.data);
        }
      }
    }

    if (sc.turnComplete) {
      // 保底機制：若 Gemini Live 直接用語音講評完畢但未呼叫 toolCall，仍立即依據即時逐字稿與錄音顯示下方解答區！
      const q = getCurrentQuestion();
      const hasAnySpeech = Boolean(state.liveAiTranscript || state.liveUserTranscript || state.liveRecordedPcmChunks.length > 0);
      if (!state.liveTurnScored && q && state.sectionId === "speaking" && hasAnySpeech) {
        const heard = state.liveUserTranscript.trim();
        const aiReply = state.liveAiTranscript.trim();

        // 1. 優先從 AI 老師講評文字中擷取分數（例如 "85分" / "90 分"）
        const scoreMatch = aiReply.match(/(\d{1,3})\s*分/);
        let aiScore = scoreMatch ? Math.max(0, Math.min(100, Number(scoreMatch[1]))) : null;

        // 2. 若講評中未提及明確數字，依學生實際唸出的單字吻合度估算分數
        if (aiScore === null) {
          if (heard) {
            const targetWords = normalizeText(q.sentence).split(" ").filter(Boolean);
            const heardWords = normalizeText(heard).split(" ").filter(Boolean);
            const matched = targetWords.filter((w) => heardWords.includes(w)).length;
            aiScore = targetWords.length ? Math.round((matched / targetWords.length) * 100) : 75;
          } else {
            aiScore = /很棒|正確|標準|通過|不錯|很好/.test(aiReply) ? 85 : 65;
          }
        }

        const isCorrect = aiScore >= 70;
        const playbackUrl = buildWavUrlFromInt16Chunks(state.liveRecordedPcmChunks, 16000);
        state.liveRecordedPcmChunks = [];
        state.liveTurnScored = true;

        commitQuestionResult("speaking", q, {
          isCorrect,
          userAnswer: heard || "（即時語音）",
          heardText: heard || "（已完成語音辨識）",
          correctAnswer: q.sentence,
          aiScore,
          explanation: `${escapeHtml(aiReply || "AI 老師已完成即時語音講評！")}<br><br><strong>課本重點補充：</strong>${escapeHtml(q.explanation)}`,
          tips: q.focusTip,
          speakText: q.sentence,
          audioUrl: playbackUrl
        });
        updateOverallProgress();
        renderTabs();
        renderQuestionDots();
        renderFeedback(q, state.results[q.id]);
      }

      state.liveStatus = "listening";
      updateLiveStatusUI();
      // 下一輪重新收集逐字稿與評分狀態
      setTimeout(() => {
        if (state.liveStatus === "listening") {
          state.liveUserTranscript = "";
          state.liveAiTranscript = "";
          state.liveTurnScored = false;
        }
      }, 1200);
    }
  }

  function updateLiveStatusUI() {
    const pill = document.getElementById("liveStatusPill");
    if (!pill) return;
    if (state.liveStatus === "speaking") {
      pill.classList.add("ai-speaking");
      pill.textContent = "🔊 AI 老師正在即時語音講評中...";
    } else {
      pill.classList.remove("ai-speaking");
      pill.textContent = "🟢 即時聆聽中 — 請直接大聲唸出上方句子（唸完停頓 1 秒即自動評分）";
    }
  }

  function updateLiveTranscriptUI() {
    const box = document.getElementById("liveTranscriptBox");
    if (!box) return;
    const parts = [];
    if (state.liveUserTranscript) {
      parts.push(`<div>🗣️ 你說：<span>${escapeHtml(state.liveUserTranscript)}</span></div>`);
    }
    if (state.liveAiTranscript) {
      parts.push(`<div>🤖 AI 老師：<span>${escapeHtml(state.liveAiTranscript)}</span></div>`);
    }
    box.innerHTML = parts.join("");
  }

  function playLivePcm24kChunk(base64Data) {
    if (!state.livePlaybackCtx) return;
    const binary = atob(base64Data);
    const byteLen = binary.length;
    const bytes = new Uint8Array(byteLen);
    for (let i = 0; i < byteLen; i++) bytes[i] = binary.charCodeAt(i);

    const view = new DataView(bytes.buffer);
    const sampleCount = Math.floor(byteLen / 2);
    const float32 = new Float32Array(sampleCount);
    for (let i = 0; i < sampleCount; i++) {
      float32[i] = view.getInt16(i * 2, true) / 32768;
    }

    const ctx = state.livePlaybackCtx;
    const audioBuf = ctx.createBuffer(1, sampleCount, 24000);
    audioBuf.copyToChannel(float32, 0);

    const src = ctx.createBufferSource();
    src.buffer = audioBuf;
    src.connect(ctx.destination);

    const now = ctx.currentTime;
    const startAt = Math.max(now + 0.02, state.liveNextPlayTime);
    src.start(startAt);
    state.liveNextPlayTime = startAt + audioBuf.duration;

    state.liveActiveSources.push(src);
    src.onended = () => {
      state.liveActiveSources = state.liveActiveSources.filter((s) => s !== src);
    };
  }

  function clearLiveAudioQueue() {
    state.liveActiveSources.forEach((src) => {
      try {
        src.stop();
      } catch (_) {}
    });
    state.liveActiveSources = [];
    if (state.livePlaybackCtx) {
      state.liveNextPlayTime = state.livePlaybackCtx.currentTime;
    }
  }

  function downsampleToInt16Pcm(float32Array, inputRate, targetRate) {
    if (inputRate === targetRate) {
      const out = new Int16Array(float32Array.length);
      for (let i = 0; i < float32Array.length; i++) {
        const s = Math.max(-1, Math.min(1, float32Array[i]));
        out[i] = s < 0 ? s * 0x8000 : s * 0x7fff;
      }
      return out;
    }
    const ratio = inputRate / targetRate;
    const outLen = Math.max(1, Math.floor(float32Array.length / ratio));
    const out = new Int16Array(outLen);
    for (let i = 0; i < outLen; i++) {
      const idx = Math.min(float32Array.length - 1, Math.floor(i * ratio));
      const s = Math.max(-1, Math.min(1, float32Array[idx]));
      out[i] = s < 0 ? s * 0x8000 : s * 0x7fff;
    }
    return out;
  }

  function buildWavUrlFromInt16Chunks(chunks, sampleRate = 16000) {
    if (!chunks || !chunks.length) return "";
    const totalSamples = chunks.reduce((sum, arr) => sum + arr.length, 0);
    if (totalSamples < sampleRate * 0.25) return "";

    const buffer = new ArrayBuffer(44 + totalSamples * 2);
    const view = new DataView(buffer);
    const writeStr = (offset, str) => {
      for (let i = 0; i < str.length; i++) view.setUint8(offset + i, str.charCodeAt(i));
    };

    writeStr(0, "RIFF");
    view.setUint32(4, 36 + totalSamples * 2, true);
    writeStr(8, "WAVE");
    writeStr(12, "fmt ");
    view.setUint32(16, 16, true);
    view.setUint16(20, 1, true);
    view.setUint16(22, 1, true);
    view.setUint32(24, sampleRate, true);
    view.setUint32(28, sampleRate * 2, true);
    view.setUint16(32, 2, true);
    view.setUint16(34, 16, true);
    writeStr(36, "data");
    view.setUint32(40, totalSamples * 2, true);

    const out = new Int16Array(buffer, 44, totalSamples);
    let offset = 0;
    for (const chunk of chunks) {
      out.set(chunk, offset);
      offset += chunk.length;
    }

    const blob = new Blob([buffer], { type: "audio/wav" });
    return URL.createObjectURL(blob);
  }

  function stopRecordingCleanup() {
    state.liveStatus = "idle";
    state.liveLastSentQuestionId = null;
    state.liveRecordedPcmChunks = [];
    if (state.liveMeterRafId) cancelAnimationFrame(state.liveMeterRafId);
    state.liveMeterRafId = null;

    clearLiveAudioQueue();

    if (state.liveProcessor) {
      try {
        state.liveProcessor.disconnect();
      } catch (_) {}
      state.liveProcessor = null;
    }
    if (state.liveInputCtx && state.liveInputCtx.state !== "closed") {
      state.liveInputCtx.close().catch(() => {});
      state.liveInputCtx = null;
    }
    if (state.livePlaybackCtx && state.livePlaybackCtx.state !== "closed") {
      state.livePlaybackCtx.close().catch(() => {});
      state.livePlaybackCtx = null;
    }
    if (state.liveMediaStream) {
      state.liveMediaStream.getTracks().forEach((t) => t.stop());
      state.liveMediaStream = null;
    }
    if (state.liveWs) {
      const oldWs = state.liveWs;
      state.liveWs = null;
      try {
        oldWs.onclose = null;
        oldWs.onmessage = null;
        if (oldWs.readyState === WebSocket.OPEN || oldWs.readyState === WebSocket.CONNECTING) {
          oldWs.close(1000, "User closed");
        }
      } catch (_) {}
    }
    state.liveAnalyser = null;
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

      commitQuestionResult(state.sectionId, q, {
        isCorrect,
        userAnswer: transcript,
        heardText: transcript,
        correctAnswer: q.sentence,
        aiScore: score,
        explanation: isCorrect
          ? `（免金鑰語音辨識模式）你的句子辨識準確度達 ${score}%，很棒！<br><br><strong>課本重點：</strong>${escapeHtml(q.explanation)}`
          : `（免金鑰語音辨識模式）系統辨識準確度為 ${score}%，以下單字可能唸得不夠清楚或漏唸：<strong>${escapeHtml(missing.join(", "))}</strong>。<br><br><strong>課本重點：</strong>${escapeHtml(q.explanation)}`,
        tips: q.focusTip,
        speakText: q.sentence
      });
      state.isEvaluating = false;
      renderAll();
  checkBackendHealth();
    };

    rec.onerror = (event) => {
      state.isEvaluating = false;
      alert(formatSpeechErrorZh(event.error));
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
    dom.modelSelect.value = state.model;
    updateApiStatusUI();
    dom.settingsDialog.showModal();
    checkBackendHealth();
  }

  function openSummaryDialog() {
    const allItems = [];
    let totalFirstCorrect = 0;
    let totalAnswered = 0;
    let totalUsedHint = 0;
    let totalCorrectedOnRetry = 0;

    const tilesHtml = DATA.sections
      .map((sec) => {
        const qs = state.activeQuestions[sec.id] || [];
        let secFirstRight = 0;
        let secDone = 0;

        qs.forEach((q, idx) => {
          const fa = state.firstAttempts[q.id] || state.results[q.id];
          const cur = state.results[q.id];
          if (fa) {
            secDone++;
            totalAnswered++;
            if (fa.usedHint) totalUsedHint++;
            if (fa.isCorrect) {
              secFirstRight++;
              totalFirstCorrect++;
            } else {
              const corrected = Boolean(cur && cur.isCorrect);
              if (corrected) totalCorrectedOnRetry++;
              allItems.push({ sec, num: idx + 1, q, fa, corrected });
            }
          }
        });

        return `
          <div class="summary-tile">
            <div style="font-size:0.85rem; color:var(--text-muted);">${sec.icon} ${escapeHtml(sec.title)}</div>
            <div class="tile-score">${secFirstRight} / ${qs.length}</div>
            <div style="font-size:0.78rem; color:var(--text-muted);">首次答對（已做 ${secDone} 題）</div>
          </div>
        `;
      })
      .join("");

    const wrongHtml =
      allItems.length === 0
        ? `<p style="color:#087f5b; font-weight:700; background:var(--accent-light); padding:14px; border-radius:10px;">
             ${totalAnswered === 0 ? "目前尚未開始作答，快去挑戰五大單元吧！" : "🎉 太厲害了！本回合首次作答零錯題！"}
           </p>`
        : `
          <h4 style="margin:18px 0 8px;">📌 本回首次錯題清單（共 ${allItems.length} 題，重練不刪除）</h4>
          <div class="wrong-review-list">
            ${allItems
              .map(
                ({ sec, num, fa, corrected }) => `
              <div class="wrong-item">
                <div style="font-weight:800; color:#c92a2a; margin-bottom:4px;">
                  ${sec.icon} ${escapeHtml(sec.title)} 第 ${num} 題
                  ${corrected ? `<span class="srs-tag corrected">✅ 已訂正</span>` : `<span class="srs-tag due">待訂正</span>`}
                </div>
                <div style="font-size:0.9rem; margin-bottom:4px;">
                  <strong>首次作答：</strong><span class="ans-user">${escapeHtml(fa.userAnswerDisplay || fa.userAnswer)}</span>
                  &nbsp;→&nbsp;
                  <strong>正確答案：</strong><span class="ans-correct">${escapeHtml(fa.correctAnswer)}</span>
                </div>
                <div style="font-size:0.88rem; color:var(--text-main);">${fa.explanation}</div>
              </div>
            `
              )
              .join("")}
          </div>
        `;

    const firstPct = totalAnswered ? Math.round((totalFirstCorrect / totalAnswered) * 100) : 0;

    dom.summaryBody.innerHTML = `
      <div style="text-align:center; padding:6px 0 4px;">
        <div style="font-size:0.92rem; color:var(--text-muted);">首次作答成績（以首次送出為準，重練不洗分）</div>
        <div style="font-size:2.2rem; font-weight:800; color:var(--primary);">${totalFirstCorrect} / 25 分（${firstPct}%）</div>
        <div style="font-size:0.84rem; color:var(--text-muted); margin-top:4px;">
          已作答 ${totalAnswered} 題 ｜ 重練已訂正 ${totalCorrectedOnRetry} 題 ｜ 使用提示 ${totalUsedHint} 題
        </div>
      </div>
      <div class="summary-grid">${tilesHtml}</div>
      ${wrongHtml}
    `;

    dom.summaryDialog.showModal();
  }

  function exportReportCsv() {
    const rows = [["單元", "題號", "題目代碼", "年級", "首次是否答對", "是否使用提示", "首次作答", "正確答案", "目前狀態"]];
    DATA.sections.forEach((sec) => {
      (state.activeQuestions[sec.id] || []).forEach((q, idx) => {
        const fa = state.firstAttempts[q.id];
        const cur = state.results[q.id];
        if (!fa) return;
        const status = fa.isCorrect ? "首次答對" : cur?.isCorrect ? "重練已訂正" : "待訂正";
        rows.push([
          sec.title,
          String(idx + 1),
          q.id,
          q.level || "",
          fa.isCorrect ? "對" : "錯",
          fa.usedHint ? "是" : "否",
          fa.userAnswer || "",
          fa.correctAnswer || "",
          status
        ]);
      });
    });

    if (rows.length <= 1) {
      alert("目前還沒有作答紀錄可匯出喔！");
      return;
    }

    const csv =
      "\uFEFF" +
      rows
        .map((r) => r.map((cell) => `"${String(cell).replace(/"/g, '""')}"`).join(","))
        .join("\r\n");
    const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `english-learning-report-${getTodayStr()}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  }

  function openWrongBookDialog() {
    const today = getTodayStr();
    const entries = Object.values(state.wrongBook).sort((a, b) => (a.nextDue || "").localeCompare(b.nextDue || ""));
    const dueEntries = entries.filter((e) => !e.corrected || e.nextDue <= today);

    if (entries.length === 0) {
      dom.wrongBookBody.innerHTML = `
        <p style="color:#087f5b; font-weight:700; background:var(--accent-light); padding:16px; border-radius:12px;">
          🎉 目前錯題本是空的！每當有首次答錯或使用提示的題目，系統會自動收錄並依 1 / 3 / 7 天間隔提醒複習。
        </p>
      `;
      dom.wrongBookDialog.showModal();
      return;
    }

    dom.wrongBookBody.innerHTML = `
      <p style="font-size:0.88rem; color:var(--text-muted); margin-top:0;">
        共收錄 <strong>${entries.length}</strong> 題，其中 <strong>${dueEntries.length}</strong> 題為今日待複習（依間隔重複 1 → 3 → 7 天自動排程）。
      </p>
      <div class="wrong-review-list">
        ${entries
          .map((item) => {
            const sec = DATA.sections.find((s) => s.id === item.sectionId);
            const isDue = !item.corrected || item.nextDue <= today;
            const tag = isDue
              ? `<span class="srs-tag due">今日待複習</span>`
              : `<span class="srs-tag scheduled">下次複習：${escapeHtml(item.nextDue)}（${item.intervalDays}天間隔）</span>`;
            return `
              <div class="wrong-item">
                <div style="font-weight:800; color:#5c2740; margin-bottom:4px;">
                  ${sec ? `${sec.icon} ${escapeHtml(sec.title)}` : ""} ${tag}
                  ${item.corrected ? `<span class="srs-tag corrected">✅ 已訂正</span>` : ""}
                </div>
                <div style="font-size:0.9rem; margin-bottom:4px;">
                  <strong>題目：</strong>${escapeHtml(item.prompt)}
                </div>
                <div style="font-size:0.9rem; margin-bottom:4px;">
                  <strong>正確答案：</strong><span class="ans-correct">${escapeHtml(item.correctAnswer)}</span>
                </div>
                <div style="font-size:0.84rem; color:var(--text-muted);">${item.explanation}</div>
              </div>
            `;
          })
          .join("")}
      </div>
    `;
    dom.wrongBookDialog.showModal();
  }

  // =========================================================================
  // Event Bindings & Init
  // =========================================================================

  dom.prevBtn.addEventListener("click", () => {
    const curIdx = state.indices[state.sectionId];
    if (curIdx > 0) {
      state.indices[state.sectionId] = curIdx - 1;
    } else {
      const secIdx = DATA.sections.findIndex((s) => s.id === state.sectionId);
      if (secIdx > 0) {
        stopRecordingCleanup();
        const prevSec = DATA.sections[secIdx - 1];
        state.sectionId = prevSec.id;
        state.indices[prevSec.id] = (state.activeQuestions[prevSec.id] || []).length - 1;
      }
    }
    renderAll();
  checkBackendHealth();
  });

  dom.nextBtn.addEventListener("click", () => {
    const qs = getCurrentQuestions();
    const curIdx = state.indices[state.sectionId];
    if (curIdx < qs.length - 1) {
      state.indices[state.sectionId] = curIdx + 1;
      renderAll();
  checkBackendHealth();
    } else {
      stopRecordingCleanup();
      const secIdx = DATA.sections.findIndex((s) => s.id === state.sectionId);
      if (secIdx < DATA.sections.length - 1) {
        const nextSec = DATA.sections[secIdx + 1];
        state.sectionId = nextSec.id;
        state.indices[nextSec.id] = 0;
        renderAll();
  checkBackendHealth();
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
      delete state.firstAttempts[q.id];
      delete state.vocabHintShown[q.id];
      delete state.clozeHintShown[q.id];
      delete state.passageZhShown[q.id];
    });
    state.activeQuestions[secId] = buildSectionQuestions(secId, oldList);
    state.indices[secId] = 0;
    if (secId === "vocab") state.lastAutoSpokenVocabId = null;
    saveLearningStore();
    renderAll();
  checkBackendHealth();
  });

  dom.refreshAllBtn.addEventListener("click", () => {
    stopRecordingCleanup();
    state.results = {};
    state.firstAttempts = {};
    state.vocabHintShown = {};
    state.clozeHintShown = {};
    state.passageZhShown = {};
    state.lastAutoSpokenVocabId = null;
    initAllActiveQuestions(true);
    Object.keys(state.indices).forEach((k) => (state.indices[k] = 0));
    saveLearningStore();
    renderAll();
  checkBackendHealth();
  });

  dom.resetAllBtn.addEventListener("click", () => {
    if (!confirm("確定要清除本回合所有作答紀錄並重新開始嗎？（錯題本仍會為你保留）")) return;
    stopRecordingCleanup();
    state.results = {};
    state.firstAttempts = {};
    state.vocabHintShown = {};
    state.clozeHintShown = {};
    state.passageZhShown = {};
    state.lastAutoSpokenVocabId = null;
    Object.keys(state.indices).forEach((k) => (state.indices[k] = 0));
    state.sectionId = "vocab";
    saveLearningStore();
    renderAll();
  checkBackendHealth();
  });

  function syncGradeFilterUI() {
    if (dom.gradeFilterSelect) dom.gradeFilterSelect.value = state.gradeFilter;
    const showOnlyToggle = state.gradeFilter === "國二" || state.gradeFilter === "國三";
    if (dom.gradeOnlyCurrentWrap) {
      dom.gradeOnlyCurrentWrap.style.display = showOnlyToggle ? "inline-flex" : "none";
    }
    if (dom.gradeOnlyCurrentToggle) {
      dom.gradeOnlyCurrentToggle.checked = Boolean(state.gradeOnlyCurrent);
    }
  }

  function applyGradeFilterChange() {
    stopRecordingCleanup();
    state.results = {};
    state.firstAttempts = {};
    state.vocabHintShown = {};
    state.clozeHintShown = {};
    state.lastAutoSpokenVocabId = null;
    initAllActiveQuestions(false);
    Object.keys(state.indices).forEach((k) => (state.indices[k] = 0));
    syncGradeFilterUI();
    saveLearningStore();
    renderAll();
  checkBackendHealth();
  }

  if (dom.gradeFilterSelect) {
    dom.gradeFilterSelect.addEventListener("change", () => {
      state.gradeFilter = dom.gradeFilterSelect.value;
      if (state.gradeFilter === "國一" || state.gradeFilter === "會考總複習") {
        state.gradeOnlyCurrent = false;
      }
      applyGradeFilterChange();
    });
  }

  if (dom.gradeOnlyCurrentToggle) {
    dom.gradeOnlyCurrentToggle.addEventListener("change", () => {
      state.gradeOnlyCurrent = dom.gradeOnlyCurrentToggle.checked;
      applyGradeFilterChange();
    });
  }

  dom.openSettingsBtn.addEventListener("click", openSettingsDialog);
  dom.closeSettingsBtn.addEventListener("click", () => dom.settingsDialog.close());

  dom.settingsForm.addEventListener("submit", (e) => {
    e.preventDefault();
    state.model = dom.modelSelect.value;
    localStorage.setItem(STORAGE_KEY_MODEL, state.model);
    updateApiStatusUI();
    dom.settingsDialog.close();
    renderStage();
  });

  if (dom.recheckBackendBtn) {
    dom.recheckBackendBtn.addEventListener("click", async () => {
      dom.recheckBackendBtn.disabled = true;
      dom.recheckBackendBtn.textContent = "⏳ 檢查中...";
      await checkBackendHealth();
      dom.recheckBackendBtn.disabled = false;
      dom.recheckBackendBtn.textContent = "🔄 重新檢查連線";
    });
  }

  dom.openSummaryBtn.addEventListener("click", openSummaryDialog);
  dom.closeSummaryBtn.addEventListener("click", () => dom.summaryDialog.close());
  dom.closeSummaryFooterBtn.addEventListener("click", () => dom.summaryDialog.close());

  if (dom.exportCsvBtn) dom.exportCsvBtn.addEventListener("click", exportReportCsv);
  if (dom.printReportBtn) dom.printReportBtn.addEventListener("click", () => window.print());

  if (dom.openWrongBookBtn) dom.openWrongBookBtn.addEventListener("click", openWrongBookDialog);
  if (dom.closeWrongBookBtn) dom.closeWrongBookBtn.addEventListener("click", () => dom.wrongBookDialog.close());
  if (dom.closeWrongBookFooterBtn) dom.closeWrongBookFooterBtn.addEventListener("click", () => dom.wrongBookDialog.close());
  if (dom.clearWrongBookBtn) {
    dom.clearWrongBookBtn.addEventListener("click", () => {
      if (!confirm("確定要清空所有錯題本與間隔重複排程嗎？此動作無法復原。")) return;
      state.wrongBook = {};
      saveLearningStore();
      updateWrongBookBadge();
      openWrongBookDialog();
    });
  }

  // 無障礙：字體放大與高對比開關（持久化於 localStorage）
  function applyUiPrefs(prefs) {
    document.body.classList.toggle("large-font", Boolean(prefs.largeFont));
    document.body.classList.toggle("high-contrast", Boolean(prefs.highContrast));
    if (dom.toggleFontBtn) dom.toggleFontBtn.setAttribute("aria-pressed", String(Boolean(prefs.largeFont)));
    if (dom.toggleContrastBtn) dom.toggleContrastBtn.setAttribute("aria-pressed", String(Boolean(prefs.highContrast)));
  }

  function loadUiPrefs() {
    try {
      const saved = JSON.parse(localStorage.getItem(STORAGE_KEY_PREFS) || "{}");
      applyUiPrefs(saved);
      return saved;
    } catch (_) {
      return {};
    }
  }

  const uiPrefs = loadUiPrefs();
  if (dom.toggleFontBtn) {
    dom.toggleFontBtn.addEventListener("click", () => {
      uiPrefs.largeFont = !uiPrefs.largeFont;
      localStorage.setItem(STORAGE_KEY_PREFS, JSON.stringify(uiPrefs));
      applyUiPrefs(uiPrefs);
    });
  }
  if (dom.toggleContrastBtn) {
    dom.toggleContrastBtn.addEventListener("click", () => {
      uiPrefs.highContrast = !uiPrefs.highContrast;
      localStorage.setItem(STORAGE_KEY_PREFS, JSON.stringify(uiPrefs));
      applyUiPrefs(uiPrefs);
    });
  }

  function renderAll() {
    updateApiStatusUI();
    updateOverallProgress();
    renderTabs();
    renderStage();
  }

  const restored = loadLearningStore();
  syncGradeFilterUI();
  if (!restored) {
    initAllActiveQuestions(false);
    saveLearningStore();
  }
  renderAll();
  checkBackendHealth();

  // 註冊 PWA Service Worker（支援 iPhone / iPad Safari「加入主畫面」原生 App 體驗與離線快取）
  if ("serviceWorker" in navigator) {
    window.addEventListener("load", () => {
      navigator.serviceWorker.register("./sw.js").catch((err) => {
        console.warn("Service Worker registration failed:", err);
      });
    });
  }
})();
