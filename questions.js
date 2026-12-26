/**
 * 國中英文互動教學模擬系統 - 108 課綱全階段課本與會考題庫（國一～國三＋會考總複習）
 * 參考台灣 108 課綱（康軒／翰林／南一）七年級（國一）、八年級（國二）與九年級（國三）必學文法、句型與 2,000 字參考字彙表編寫。
 * 每次測驗與「刷新題目」皆自動依所選年級範圍抽出 25 題（每單元 5 題）！
 */

window.ENGLISH_SIM_DATA = {
  sections: [
    {
      id: "vocab",
      number: 1,
      title: "單字遊戲",
      subtitle: "2,000字・三種出題法",
      icon: "🔤",
      description: "完整收錄 108 課綱 2,000 字（基本 1,200 會考核心字＋常用 800 國三加深字），支援看中拼英、看英選中、聽音選字與 37 主題篩選。"
    },
    {
      id: "cloze",
      number: 2,
      title: "句子填填看",
      subtitle: "英文句子空格填空",
      icon: "✏️",
      description: "涵蓋國一（be動詞、進行式）、國二（過去式、比較級、不定詞）至國三（現在完成式、被動語態、關係子句、條件句）課本句型。"
    },
    {
      id: "grammar_reading",
      number: 3,
      title: "文法選擇題",
      subtitle: "國一～國三會考文法選擇",
      icon: "📖",
      description: "收錄 108 課綱國一至國三課本與會考必考文法選擇題（含現在完成式、被動語態、關係子句、條件句與複合句），作答立即顯示詳解。"
    },
    {
      id: "listening",
      number: 4,
      title: "聽音拼寫",
      subtitle: "聽發音寫單字或短句",
      icon: "🎧",
      description: "聆聽英文發音（可切換慢速），練習國一～國三課本高頻單字與生活／會考實用短句。"
    },
    {
      id: "speaking",
      number: 5,
      title: "AI 口說發音考驗",
      subtitle: "看句子唸英文 · AI 評分",
      icon: "🎙️",
      description: "朗讀國一～國三課本實用與會考重點句子，支援免費瀏覽器語音比對與 Google Gemini Live 即時口說評分。"
    }
  ],

  // 單元 1 題庫：單字遊戲 (共 20 題：國一 10 題 / 國二 10 題)
  vocab: [
    // 國一 (10)
    {
      id: "v1",
      level: "國一",
      chinese: "朋友",
      pos: "n. 名詞",
      phonetic: "/frɛnd/",
      answer: "friend",
      example: "Amy is my good friend.",
      exampleZh: "艾咪是我的好朋友。",
      explanation: "【國一課本核心字】friend (n.) 意為「朋友」。記得中間是 i 在 e 前面（f-r-i-e-n-d），口訣：「好朋友最後（end）都在一起」！"
    },
    {
      id: "v2",
      level: "國一",
      chinese: "圖書館",
      pos: "n. 名詞",
      phonetic: "/ˈlaɪˌbrɛri/",
      answer: "library",
      example: "We often study together at the library.",
      exampleZh: "我們常一起在圖書館讀書。",
      explanation: "【國一課本核心字】library (n.) 意為「圖書館」。注意中間第一個 r 不要漏寫（li-brar-y）。"
    },
    {
      id: "v3",
      level: "國一",
      chinese: "早餐",
      pos: "n. 名詞",
      phonetic: "/ˈbrɛkfəst/",
      answer: "breakfast",
      example: "I eat eggs and toast for breakfast every morning.",
      exampleZh: "我每天早上早餐吃蛋和吐司。",
      explanation: "【國一課本核心字】breakfast (n.) 由 break + fast 組成，三餐前通常不加冠詞（for breakfast）。"
    },
    {
      id: "v4",
      level: "國一",
      chinese: "週末",
      pos: "n. 名詞",
      phonetic: "/ˈwikˌɛnd/",
      answer: "weekend",
      example: "What do you usually do on the weekend?",
      exampleZh: "你週末通常做什麼？",
      explanation: "【國一課本核心字】weekend (n.) 由 week（星期）+ end（結束）組成，常說 on the weekend。"
    },
    {
      id: "v5",
      level: "國一",
      chinese: "廚房",
      pos: "n. 名詞",
      phonetic: "/ˈkɪtʃən/",
      answer: "kitchen",
      example: "My dad is making soup in the kitchen.",
      exampleZh: "我爸爸正在廚房煮湯。",
      explanation: "【國一課本核心字】kitchen (n.) 中間有不發音的 t（k-i-t-c-h-e-n），別跟 chicken（雞肉）搞混喔！"
    },
    {
      id: "v6",
      level: "國一",
      chinese: "教室",
      pos: "n. 名詞",
      phonetic: "/ˈklæsˌrum/",
      answer: "classroom",
      example: "Please keep our classroom clean.",
      exampleZh: "請保持我們的教室整潔。",
      explanation: "【國一課本核心字】classroom (n.) 由 class（班級）+ room（房間）合成，中間不空格。"
    },
    {
      id: "v7",
      level: "國一",
      chinese: "回家作業",
      pos: "n. 名詞（不可數）",
      phonetic: "/ˈhomˌwɝk/",
      answer: "homework",
      example: "I always finish my homework before dinner.",
      exampleZh: "我總是晚餐前完成回家作業。",
      explanation: "【國一課本核心字】homework (n.) 是不可數名詞（不可加 s），由 home + work 組成。"
    },
    {
      id: "v8",
      level: "國一",
      chinese: "醫院",
      pos: "n. 名詞",
      phonetic: "/ˈhɑspɪtəl/",
      answer: "hospital",
      example: "My aunt works as a nurse at a big hospital.",
      exampleZh: "我阿姨在大醫院當護理師。",
      explanation: "【國一課本核心字】hospital (n.) 拆成 hos-pi-tal 記憶，結尾是 -tal。"
    },
    {
      id: "v9",
      level: "國一",
      chinese: "科目；主題",
      pos: "n. 名詞",
      phonetic: "/ˈsʌbdʒɪkt/",
      answer: "subject",
      example: "What is your favorite subject at school?",
      exampleZh: "你在學校最喜歡的科目是什麼？",
      explanation: "【國一課本核心字】subject (n.) 意為「科目」，拆成 sub-ject 很好記。"
    },
    {
      id: "v10",
      level: "國一",
      chinese: "通常",
      pos: "adv. 頻率副詞",
      phonetic: "/ˈjuʒuəli/",
      answer: "usually",
      example: "She usually walks to school at seven.",
      exampleZh: "她通常七點走路去上學。",
      explanation: "【國一下頻率副詞】usually (adv.) 位置在「be 動詞之後、一般動詞之前」，注意有兩個 l（u-su-al-ly）。"
    },

    // 國二 (10)
    {
      id: "v11",
      level: "國二",
      chinese: "練習",
      pos: "v. / n. 動詞・名詞",
      phonetic: "/ˈpræktɪs/",
      answer: "practice",
      example: "You need to practice speaking English every day.",
      exampleZh: "你需要每天練習說英文。",
      explanation: "【國二上動名詞必背】practice (v./n.) 後面接動詞必須用 V-ing（如 practice playing）。拼法拆解：prac-tice。"
    },
    {
      id: "v12",
      level: "國二",
      chinese: "健康的",
      pos: "adj. 形容詞",
      phonetic: "/ˈhɛlθi/",
      answer: "healthy",
      example: "Eating vegetables and fruits keeps us healthy.",
      exampleZh: "吃蔬菜和水果讓我們保持健康。",
      explanation: "【國二課本核心字】healthy (adj.) 由名詞 health 加上 -y 組成，注意 ea 唸短音 /ɛ/。"
    },
    {
      id: "v13",
      level: "國二",
      chinese: "最喜愛的",
      pos: "adj. 形容詞",
      phonetic: "/ˈfevərɪt/",
      answer: "favorite",
      example: "Baseball is my favorite sport.",
      exampleZh: "棒球是我最喜歡的運動。",
      explanation: "【國二課本核心字】favorite (adj.) 意為「最喜愛的」，美式拼法為 fa-vor-ite。"
    },
    {
      id: "v14",
      level: "國二",
      chinese: "記得",
      pos: "v. 動詞",
      phonetic: "/rɪˈmɛmbɚ/",
      answer: "remember",
      example: "Please remember to bring your water bottle.",
      exampleZh: "請記得帶你的水壺。",
      explanation: "【國二上不定詞必背】remember to V 表示「記得要去做某事」，拆成 re-mem-ber 很好記！"
    },
    {
      id: "v15",
      level: "國二",
      chinese: "天氣",
      pos: "n. 名詞",
      phonetic: "/ˈwɛðɚ/",
      answer: "weather",
      example: "The weather in Osaka is cool in autumn.",
      exampleZh: "大阪秋天的天氣很涼爽。",
      explanation: "【國二課本核心字】weather (n.) 為不可數名詞（不可加 a 或 s），拼法為 wea-ther。"
    },
    {
      id: "v16",
      level: "國二",
      chinese: "美味的",
      pos: "adj. 形容詞",
      phonetic: "/dɪˈlɪʃəs/",
      answer: "delicious",
      example: "The takoyaki in Osaka is very delicious.",
      exampleZh: "大阪的章魚燒非常美味。",
      explanation: "【國二課本核心字】delicious (adj.) 拆成 de-li-cious，字尾 -cious 唸 /ʃəs/。"
    },
    {
      id: "v17",
      level: "國二",
      chinese: "節慶；祭典",
      pos: "n. 名詞",
      phonetic: "/ˈfɛstəvəl/",
      answer: "festival",
      example: "Many tourists visit the Snow Festival in Hokkaido.",
      exampleZh: "許多遊客去北海道參觀雪祭。",
      explanation: "【國二課本核心字】festival (n.) 拆成 fes-ti-val，如 Moon Festival（中秋節）。"
    },
    {
      id: "v18",
      level: "國二",
      chinese: "受歡迎的",
      pos: "adj. 形容詞",
      phonetic: "/ˈpɑpjəlɚ/",
      answer: "popular",
      example: "Pokémon is very popular with students in Taiwan.",
      exampleZh: "寶可夢在台灣學生之間非常受歡迎。",
      explanation: "【國二下比較級常考】popular 為多音節形容詞，比較級是 more popular、最高級是 the most popular。"
    },
    {
      id: "v19",
      level: "國二",
      chinese: "感到興奮的",
      pos: "adj. 形容詞",
      phonetic: "/ɪkˈsaɪtɪd/",
      answer: "excited",
      example: "We are excited about our school trip.",
      exampleZh: "我們對校外教學感到很興奮。",
      explanation: "【國二課本常考】excited 形容「人感到興奮」，exciting 形容「事物令人興奮」。拼法：ex-ci-ted。"
    },
    {
      id: "v20",
      level: "國二",
      chinese: "假日；節日",
      pos: "n. 名詞",
      phonetic: "/ˈhɑləˌde/",
      answer: "holiday",
      example: "We had a great time during the winter holiday.",
      exampleZh: "我們在寒假期間玩得很開心。",
      explanation: "【國二課本核心字】holiday (n.) 拆成 ho-li-day，常說 on a holiday。"
    },
    // 康軒國一 L3-L4 模擬考卷補充單字 (12題)
    {
      id: "v21",
      level: "國一",
      chinese: "事實",
      pos: "n. 名詞",
      phonetic: "/fækt/",
      answer: "fact",
      example: "In fact, Jill is my sister, not my cousin.",
      exampleZh: "事實上，吉兒是我的姊妹，不是我的表姊妹。",
      explanation: "【康軒國一 L3-L4 考卷】fact (n.) 意為「事實」，常搭配片語 in fact（事實上）。"
    },
    {
      id: "v22",
      level: "國一",
      chinese: "說話；交談",
      pos: "v. 動詞",
      phonetic: "/tɔk/",
      answer: "talk",
      example: "Don't talk with your classmate in class.",
      exampleZh: "上課時不要和同學講話。",
      explanation: "【康軒國一 L3-L4 考卷】talk (v.) 注意中間的 l 不發音，常說 talk with / talk to（和某人說話）。"
    },
    {
      id: "v23",
      level: "國一",
      chinese: "請",
      pos: "adv. 副詞",
      phonetic: "/pliz/",
      answer: "please",
      example: "Welcome to our house. Please come in.",
      exampleZh: "歡迎來到我們家，請進。",
      explanation: "【康軒國一 L3-L4 考卷】please (adv.) 用於禮貌請求或邀請，可放句首或句尾。"
    },
    {
      id: "v24",
      level: "國一",
      chinese: "主題",
      pos: "n. 名詞",
      phonetic: "/θim/",
      answer: "theme",
      example: "E-DA Theme Park is a great place in Kaohsiung.",
      exampleZh: "義大遊樂世界（主題樂園）是高雄很棒的地方。",
      explanation: "【康軒國一 L3-L4 考卷】theme (n.) 意為「主題」，theme park 即「主題樂園」。注意 th 咬舌音。"
    },
    {
      id: "v25",
      level: "國一",
      chinese: "聲音；嗓音",
      pos: "n. 名詞",
      phonetic: "/vɔɪs/",
      answer: "voice",
      example: "Lisa's voice is very beautiful. She is a great singer.",
      exampleZh: "麗莎的嗓音很美，她是一位很棒的歌手。",
      explanation: "【康軒國一 L3-L4 考卷】voice (n.) 指「人的聲音、嗓音」，區別於 noise（噪音）。"
    },
    {
      id: "v26",
      level: "國一",
      chinese: "風格；樣式",
      pos: "n. 名詞",
      phonetic: "/staɪl/",
      answer: "style",
      example: "Maybe, but it's not my style.",
      exampleZh: "也許吧，但這不是我的風格。",
      explanation: "【康軒國一 L3-L4 考卷】style (n.) 意為「風格」，常用句型 It's not my style.（那不是我的風格）。"
    },
    {
      id: "v27",
      level: "國一",
      chinese: "吵鬧的",
      pos: "adj. 形容詞",
      phonetic: "/ˈnɔɪzi/",
      answer: "noisy",
      example: "I can't hear you. It's too noisy here.",
      exampleZh: "我聽不到你說話，這裡太吵了。",
      explanation: "【康軒國一 L3-L4 考卷】noisy (adj.) 由名詞 noise（噪音）去 e 加 y 變成形容詞，相反詞為 quiet（安靜的）。"
    },
    {
      id: "v28",
      level: "國一",
      chinese: "安靜的",
      pos: "adj. 形容詞",
      phonetic: "/ˈkwaɪət/",
      answer: "quiet",
      example: "Can't you just be quiet?",
      exampleZh: "你就不能安靜一點嗎？",
      explanation: "【康軒國一 L3-L4 考卷】quiet (adj.) 意為「安靜的」，注意拼法是 q-u-i-e-t，別和 quite（相當）搞混喔！"
    },
    {
      id: "v29",
      level: "國一",
      chinese: "照片",
      pos: "n. 名詞",
      phonetic: "/ˈfoto/",
      answer: "photo",
      example: "Look at this photo. It is the Taj Mahal in India.",
      exampleZh: "看這張照片，這是印度的泰姬瑪哈陵。",
      explanation: "【康軒國一 L3-L4 考卷】photo (n.) 意為「照片」，複數直接加 s（photos），常說 take a photo（拍照）。"
    },
    {
      id: "v30",
      level: "國一",
      chinese: "檢查；查看",
      pos: "v. 動詞",
      phonetic: "/tʃɛk/",
      answer: "check",
      example: "Don't check your cellphone for messages all the time.",
      exampleZh: "不要一直查看手機訊息。",
      explanation: "【康軒國一 L3-L4 考卷】check (v.) 意為「檢查、查看」，拼法為 c-h-e-c-k。"
    },
    {
      id: "v31",
      level: "國一",
      chinese: "世界",
      pos: "n. 名詞",
      phonetic: "/wɝld/",
      answer: "world",
      example: "Mothers are the greatest people in the world.",
      exampleZh: "媽媽是世界上最偉大的人。",
      explanation: "【康軒國一 L3-L4 考卷】world (n.) 意為「世界」，常搭配 in the world（在世界上）或 around the world（世界各地）。"
    },
    {
      id: "v32",
      level: "國一",
      chinese: "刷子",
      pos: "n. 名詞",
      phonetic: "/brʌʃ/",
      answer: "brush",
      example: "Where is the brush? It's on the desk.",
      exampleZh: "刷子在哪裡？在書桌上。",
      explanation: "【康軒國一 L3-L4 考卷】brush (n./v.) 意為「刷子；刷」，複數為 brushes。"
    }
  ],

  // 單元 2 題庫：句子填填看 (共 20 題：國一 10 題 / 國二 10 題，對應 108 課綱完整文法)
  cloze: [
    // 國一 (10)
    {
      id: "c1",
      level: "國一",
      before: "My mom ",
      after: " cooking dinner in the kitchen now.",
      hint: "提示：國一上現在進行式，請填入 be 動詞（am / is / are）",
      chinese: "我媽媽現在正在廚房煮晚餐。",
      answer: "is",
      accepted: ["is"],
      explanation: "【國一上・現在進行式】看到 now 與 cooking (V-ing)，句型為 be 動詞 + V-ing。主詞 My mom 為單數，故填 is。"
    },
    {
      id: "c2",
      level: "國一",
      before: "He ",
      after: " two cute dogs at home.",
      hint: "提示：國一下現在簡單式，請填入 have 或 has",
      chinese: "他家裡有兩隻可愛的狗。",
      answer: "has",
      accepted: ["has"],
      explanation: "【國一下・第三人稱單數】主詞 He 是第三人稱單數，「有」必須用 has（I/You/We/They 才用 have）。"
    },
    {
      id: "c3",
      level: "國一",
      before: "My sister ",
      after: " to the library every Saturday.",
      hint: "提示：國一下現在簡單式，請填入 go 的正確形式",
      chinese: "我姊姊每個星期六都會去圖書館。",
      answer: "goes",
      accepted: ["goes"],
      explanation: "【國一下・現在簡單式】every Saturday 表示習慣，主詞 My sister 為三單，go 字尾為 o 要加 -es 變成 goes。"
    },
    {
      id: "c4",
      level: "國一",
      before: "There ",
      after: " many people at the night market tonight.",
      hint: "提示：國一上存在句，請填入 is 或 are",
      chinese: "今晚夜市裡有很多人。",
      answer: "are",
      accepted: ["are"],
      explanation: "【國一上・There is/are】看後面名詞決定單複數，many people 為複數，故填入 are。"
    },
    {
      id: "c5",
      level: "國一",
      before: "",
      after: " you like playing basketball after school?",
      hint: "提示：國一下疑問句，請填入助動詞（Do / Does）",
      chinese: "你喜歡放學後打籃球嗎？",
      answer: "Do",
      accepted: ["do"],
      explanation: "【國一下・助動詞 Do/Does】一般動詞 like 形成問句，主詞為 you，句首搭配助動詞 Do。"
    },
    {
      id: "c6",
      level: "國一",
      before: "Our English class starts ",
      after: " nine o'clock every Monday.",
      hint: "提示：國一下時間介系詞（at / on / in）",
      chinese: "我們的英文課每週一九點開始。",
      answer: "at",
      accepted: ["at"],
      explanation: "【國一下・時間介系詞】精確的「幾點幾分」用 at；星期幾或特定日期用 on；月份、季節、年份用 in。"
    },
    {
      id: "c7",
      level: "國一",
      before: "Kevin can ",
      after: " the guitar very well.",
      hint: "提示：國一上情態助動詞 can，請填入 play 的正確形式",
      chinese: "凱文吉他彈得非常好。",
      answer: "play",
      accepted: ["play"],
      explanation: "【國一上・助動詞 can】情態助動詞 can 後面一律接「原形動詞」，不管主詞是不是三單，都直接填 play！"
    },
    {
      id: "c8",
      level: "國一",
      before: "I ",
      after: " at my grandma's house yesterday.",
      hint: "提示：國一下 be 動詞過去式（was / were）",
      chinese: "我昨天在我奶奶家。",
      answer: "was",
      accepted: ["was"],
      explanation: "【國一下・be 動詞過去式】看到 yesterday（昨天），主詞 I 搭配過去式 be 動詞 was。"
    },
    {
      id: "c9",
      level: "國一",
      before: "Let's ",
      after: " to the park and ride bikes together!",
      hint: "提示：國一上祈使句 Let's，請填入 go 的正確形式",
      chinese: "我們一起去公園騎腳踏車吧！",
      answer: "go",
      accepted: ["go"],
      explanation: "【國一上・Let's 祈使句】Let's (= Let us) 後面接「原形動詞」，表示「我們一起……吧！」，故填 go。"
    },
    {
      id: "c10",
      level: "國一",
      before: "How ",
      after: " is this cute Pikachu toy? — It is 500 dollars.",
      hint: "提示：國一下問價錢（much / many）",
      chinese: "這隻可愛的皮卡丘玩偶多少錢？—— 500 元。",
      answer: "much",
      accepted: ["much"],
      explanation: "【國一下・詢問價錢】問多少錢固定用「How much is/are ...?」（How many 是問可數名詞的數量）。"
    },

    // 國二 (10)
    {
      id: "c11",
      level: "國二",
      before: "I ",
      after: " my grandparents in Taichung last weekend.",
      hint: "提示：國二上過去簡單式，請填入 visit 的過去式",
      chinese: "我上週末去台中拜訪了我的祖父母。",
      answer: "visited",
      accepted: ["visited"],
      explanation: "【國二上・過去簡單式】last weekend（上週末）為過去時間，visit 規則變化加 -ed 變成 visited。"
    },
    {
      id: "c12",
      level: "國二",
      before: "This math test is ",
      after: " than the last one.",
      hint: "提示：國二下形容詞比較級，請填入 easy 的比較級",
      chinese: "這次的數學考試比上一次簡單。",
      answer: "easier",
      accepted: ["easier"],
      explanation: "【國二下・比較級】看到 than 要用比較級！easy 字尾為「子音 + y」，去 y 加 -ier 變成 easier。"
    },
    {
      id: "c13",
      level: "國二",
      before: "My brother enjoys ",
      after: " comic books after dinner.",
      hint: "提示：國二上動名詞，請填入 read 的正確形式",
      chinese: "我哥哥喜歡晚餐後看漫畫書。",
      answer: "reading",
      accepted: ["reading"],
      explanation: "【國二上・動名詞 V-ing】動詞 enjoy（喜愛）後面接動詞必須用動名詞 (V-ing)，故填入 reading。"
    },
    {
      id: "c14",
      level: "國二",
      before: "We will ",
      after: " a baseball game at the Taipei Dome tomorrow.",
      hint: "提示：國二下未來式 will，請填入 watch 的正確形式",
      chinese: "我們明天將在台北大巨蛋看棒球比賽。",
      answer: "watch",
      accepted: ["watch"],
      explanation: "【國二下・未來式】助動詞 will 後面一律接「原形動詞」，故直接填入 watch。"
    },
    {
      id: "c15",
      level: "國二",
      before: "Mt. Jade is the ",
      after: " mountain in Taiwan.",
      hint: "提示：國二下最高級，請填入 high 的最高級",
      chinese: "玉山是台灣最高的山。",
      answer: "highest",
      accepted: ["highest"],
      explanation: "【國二下・最高級】看到 the 與範圍 in Taiwan 要用最高級，單音節 high 字尾加 -est 變成 highest。"
    },
    {
      id: "c16",
      level: "國二",
      before: "I was ",
      after: " my homework when the phone rang.",
      hint: "提示：國二上過去進行式，請填入 do 的正確形式",
      chinese: "當電話響起時，我正在寫回家作業。",
      answer: "doing",
      accepted: ["doing"],
      explanation: "【國二上・過去進行式】描述過去某刻（電話響時）正在進行的動作，用 was/were + V-ing，故填 doing。"
    },
    {
      id: "c17",
      level: "國二",
      before: "She wants to ",
      after: " a new song on the piano.",
      hint: "提示：國二上不定詞 to V，請填入 learn 的正確形式",
      chinese: "她想在鋼琴上學一首新歌。",
      answer: "learn",
      accepted: ["learn"],
      explanation: "【國二上・不定詞】want to 後面接「原形動詞」，表示「想要做某事」，故填 learn。"
    },
    {
      id: "c18",
      level: "國二",
      before: "Thank you for ",
      after: " me carry these heavy bags.",
      hint: "提示：國二上介系詞後接動名詞，請填入 help 的正確形式",
      chinese: "謝謝你幫我提這些重袋子。",
      answer: "helping",
      accepted: ["helping"],
      explanation: "【國二上・介系詞 + V-ing】介系詞（如 for、of、about）後接動詞須改為動名詞 (V-ing)，故填 helping。"
    },
    {
      id: "c19",
      level: "國二",
      before: "He bought a nice gift ",
      after: " his best friend in Japan.",
      hint: "提示：國二上授與動詞 buy，請填入介系詞（to / for）",
      chinese: "他在日本買了一份很棒的禮物給他最好的朋友。",
      answer: "for",
      accepted: ["for"],
      explanation: "【國二上・授與動詞】buy + 物 + for + 人（為某人買某物），搭配介系詞 for（give/send 則是搭配 to）。"
    },
    {
      id: "c20",
      level: "國二",
      before: "My dad ",
      after: " to Tokyo on a business trip last month.",
      hint: "提示：國二上不規則過去式，請填入 go 的過去式",
      chinese: "我爸爸上個月去東京出差。",
      answer: "went",
      accepted: ["went"],
      explanation: "【國二上・不規則動詞過去式】last month 為過去時間，動詞 go 的不規則過去式為 went。"
    },
    // 康軒國一 L3-L4 模擬考卷補充填空 (12題)
    {
      id: "c21",
      level: "國一",
      before: "In ",
      after: ", Jill is my sister, not my cousin.",
      hint: "提示：f_____t（事實上）",
      chinese: "事實上，吉兒是我的姊妹，不是我的表姊妹。",
      answer: "fact",
      accepted: ["fact"],
      explanation: "【康軒國一 L3-L4 考卷】片語 in fact 表示「事實上」，故填入 fact。"
    },
    {
      id: "c22",
      level: "國一",
      before: "Don't ",
      after: " with your classmate in class.",
      hint: "提示：t_____k（講話；交談）",
      chinese: "上課時不要和同學講話。",
      answer: "talk",
      accepted: ["talk"],
      explanation: "【康軒國一 L3-L4 考卷】Don't 後接原形動詞，talk with 表示「和……講話」。"
    },
    {
      id: "c23",
      level: "國一",
      before: "Jason: May I come in? Mark: Sure, ",
      after: ".",
      hint: "提示：p_____e（請）",
      chinese: "傑森：我可以進來嗎？馬克：當然，請進。",
      answer: "please",
      accepted: ["please"],
      explanation: "【康軒國一 L3-L4 考卷】回應禮貌請求可用 Sure, please.（當然，請）。"
    },
    {
      id: "c24",
      level: "國一",
      before: "E-DA ",
      after: " Park is a great place in Kaohsiung.",
      hint: "提示：T_____e（主題樂園）",
      chinese: "義大主題樂園是高雄很棒的地方。",
      answer: "Theme",
      accepted: ["theme"],
      explanation: "【康軒國一 L3-L4 考卷】Theme Park 意為「主題樂園」，專有名詞字首通常大寫。"
    },
    {
      id: "c25",
      level: "國一",
      before: "Ivan is cooking in the ",
      after: ".",
      hint: "提示：k_____n（廚房）",
      chinese: "伊凡正在廚房煮飯。",
      answer: "kitchen",
      accepted: ["kitchen"],
      explanation: "【康軒國一 L3-L4 考卷】cooking（煮飯）的地點是 kitchen（廚房），注意中間有 t。"
    },
    {
      id: "c26",
      level: "國一",
      before: "The cat is ",
      after: " the table.",
      hint: "提示：方位介系詞（在……下面）",
      chinese: "那隻貓在桌子下面。",
      answer: "under",
      accepted: ["under"],
      explanation: "【康軒國一 L3-L4 考卷】表示「在……下面」的方位介系詞為 under。"
    },
    {
      id: "c27",
      level: "國一",
      before: "The park is ",
      after: " front of Jerry's house.",
      hint: "提示：方位片語（在……前面，請填介系詞）",
      chinese: "公園在傑瑞家前面。",
      answer: "in",
      accepted: ["in"],
      explanation: "【康軒國一 L3-L4 考卷】固定方位片語「in front of」意為「在……前面」，介系詞用 in。"
    },
    {
      id: "c28",
      level: "國一",
      before: "My house is ",
      after: " here. It's not so far.",
      hint: "提示：方位介系詞（在……附近）",
      chinese: "我家在這裡附近，不會太遠。",
      answer: "near",
      accepted: ["near"],
      explanation: "【康軒國一 L3-L4 考卷】not so far（不會太遠）呼應「在附近」，使用介系詞 near（next to 才需要加 to）。"
    },
    {
      id: "c29",
      level: "國一",
      before: "Lisa's ",
      after: " is very beautiful. She is a great singer.",
      hint: "提示：v_____e（聲音；嗓音）",
      chinese: "麗莎的嗓音很美，她是一位很棒的歌手。",
      answer: "voice",
      accepted: ["voice"],
      explanation: "【康軒國一 L3-L4 考卷】形容歌手的優美嗓音要用 voice。"
    },
    {
      id: "c30",
      level: "國一",
      before: "I can't hear you. It's too ",
      after: " here.",
      hint: "提示：n_____y（吵鬧的）",
      chinese: "我聽不到你說話，這裡太吵了。",
      answer: "noisy",
      accepted: ["noisy"],
      altAccepted: ["loud"],
      explanation: "【康軒國一 L3-L4 考卷】聽不到對方說話代表現場太「吵鬧（noisy）」，語意上 loud 也可通。"
    },
    {
      id: "c31",
      level: "國一",
      before: "Put your cellphone down. Don't ",
      after: " your cellphone for messages all the time.",
      hint: "提示：c_____k（查看；檢查）",
      chinese: "把手機放下，不要一直查看手機訊息。",
      answer: "check",
      accepted: ["check"],
      explanation: "【康軒國一 L3-L4 考卷】check one's cellphone for messages 表示「查看手機訊息」。"
    },
    {
      id: "c32",
      level: "國一",
      before: "Mothers are the greatest people in the ",
      after: ".",
      hint: "提示：w_____d（世界）",
      chinese: "媽媽是世界上最偉大的人。",
      answer: "world",
      accepted: ["world"],
      explanation: "【康軒國一 L3-L4 考卷】in the world 意為「在世界上」。"
    },
    // 國三會考核心句型填空 (15題)
    {
      id: "c33",
      level: "國三",
      before: "My family has lived in Kaohsiung ",
      after: " 2018.",
      hint: "提示：國三現在完成式，接「過去時間點」的介系詞（since / for）",
      chinese: "我們家自從 2018 年就住在高雄了。",
      answer: "since",
      accepted: ["since"],
      explanation: "【國三・現在完成式】2018 是「過去的時間點」，搭配現在完成式表示「自從……」要用 since（接一段時間才用 for）。"
    },
    {
      id: "c34",
      level: "國三",
      before: "She has studied English ",
      after: " five years.",
      hint: "提示：國三現在完成式，接「一段時間」的介系詞（since / for）",
      chinese: "她已經學英文五年了。",
      answer: "for",
      accepted: ["for"],
      explanation: "【國三・現在完成式】five years 是「持續的一段時間」，搭配現在完成式要用 for。"
    },
    {
      id: "c35",
      level: "國三",
      before: "Have you ever ",
      after: " to Japan with your family?",
      hint: "提示：國三現在完成式經驗用法，請填入 be 動詞的過去分詞（p.p.）",
      chinese: "你曾經和家人去過日本嗎？",
      answer: "been",
      accepted: ["been"],
      explanation: "【國三・現在完成式】「have/has been to + 地點」表示「曾經去過某地（現在已回來）」，故填入 been。"
    },
    {
      id: "c36",
      level: "國三",
      before: "English is ",
      after: " by millions of people around the world.",
      hint: "提示：國三現在被動語態，請填入 speak 的過去分詞（p.p.）",
      chinese: "全世界有數百萬人說英語。",
      answer: "spoken",
      accepted: ["spoken"],
      explanation: "【國三・被動語態】被動語態結構為「be + p.p.」，speak 的三態為 speak - spoke - spoken，故填入 spoken。"
    },
    {
      id: "c37",
      level: "國三",
      before: "Taipei 101 was ",
      after: " in 2004 and became a famous landmark.",
      hint: "提示：國三過去被動語態，請填入 build 的過去分詞（p.p.）",
      chinese: "台北 101 建於 2004 年，成為著名地標。",
      answer: "built",
      accepted: ["built"],
      explanation: "【國三・過去被動語態】was + p.p. 表示過去被動，build 的三態為 build - built - built，故填 built。"
    },
    {
      id: "c38",
      level: "國三",
      before: "The boy ",
      after: " is wearing a red cap is my cousin.",
      hint: "提示：國三關係代名詞，先行詞是「人」（who / which）",
      chinese: "那個戴紅帽子的男孩是我的表弟。",
      answer: "who",
      accepted: ["who"],
      altAccepted: ["that"],
      explanation: "【國三・關係子句】先行詞 The boy 是「人」，且在子句中當主詞，最標準的關係代名詞為 who（that 亦可接受）。"
    },
    {
      id: "c39",
      level: "國三",
      before: "The cake ",
      after: " my mom made tastes delicious.",
      hint: "提示：國三關係代名詞，先行詞是「事物」（who / which）",
      chinese: "我媽媽做的蛋糕嚐起來很美味。",
      answer: "which",
      accepted: ["which"],
      altAccepted: ["that"],
      explanation: "【國三・關係子句】先行詞 The cake 是「事物」，關係代名詞用 which（that 亦可接受）。"
    },
    {
      id: "c40",
      level: "國三",
      before: "If it ",
      after: " tomorrow, we will stay home and watch a movie.",
      hint: "提示：國三條件句（以現在式代替未來式），請填入 rain 的正確形式",
      chinese: "如果明天下雨，我們就待在家看電影。",
      answer: "rains",
      accepted: ["rains"],
      explanation: "【國三・條件子句】If 引導的條件副詞子句須用「現在簡單式代替未來式」，主詞 it 為三單，故填入 rains。"
    },
    {
      id: "c41",
      level: "國三",
      before: "If I ",
      after: " you, I would start preparing for the exam earlier.",
      hint: "提示：國三與現在事實相反的假設，be 動詞一律用哪個字？",
      chinese: "如果我是你，我會早點開始準備考試。",
      answer: "were",
      accepted: ["were"],
      explanation: "【國三・假設語氣基礎】與現在事實相反的假設句「If I were you, I would...」，不論主詞為何，be 動詞一律使用 were。"
    },
    {
      id: "c42",
      level: "國三",
      before: "",
      after: " it was raining heavily, they still finished the race.",
      hint: "提示：國三讓步連接詞「雖然」，請填入一個字（不可與 but 連用）",
      chinese: "雖然雨下得很大，他們還是完成了比賽。",
      answer: "Although",
      accepted: ["although"],
      altAccepted: ["though"],
      explanation: "【國三・連接詞】Although / Though 表示「雖然」，注意英文中 although 與 but 不可出現在同一個句子裡！"
    },
    {
      id: "c43",
      level: "國三",
      before: "The box is ",
      after: " heavy for the little boy to carry.",
      hint: "提示：國三句型「太……以至於不能……」（too ... to）",
      chinese: "這個箱子對小男孩來說太重了而搬不動。",
      answer: "too",
      accepted: ["too"],
      explanation: "【國三・too...to 句型】「too + adj. + (for 人) + to V」表示「太……而無法……」，故填入 too。"
    },
    {
      id: "c44",
      level: "國三",
      before: "The movie was ",
      after: " touching that everyone in the theater cried.",
      hint: "提示：國三句型「如此……以至於……」（so ... that）",
      chinese: "這部電影如此感人，以至於戲院裡每個人都哭了。",
      answer: "so",
      accepted: ["so"],
      explanation: "【國三・so...that 句型】「so + 形容詞/副詞 + that + 子句」表示「如此……以至於……」，故填入 so。"
    },
    {
      id: "c45",
      level: "國三",
      before: "My grandpa ",
      after: " to be a math teacher, but now he is retired.",
      hint: "提示：國三句型「過去曾經……」（_____ to + 原形動詞）",
      chinese: "我爺爺以前是一位數學老師，但現在退休了。",
      answer: "used",
      accepted: ["used"],
      explanation: "【國三・used to 句型】「used to + 原形動詞」表示「過去習慣／曾經……（現在已不再如此）」，故填入 used。"
    },
    {
      id: "c46",
      level: "國三",
      before: "The weather is nice today, ",
      after: " it?",
      hint: "提示：國三附加問句（前肯後否），請填入縮寫",
      chinese: "今天天氣很好，不是嗎？",
      answer: "isn't",
      accepted: ["isn't"],
      explanation: "【國三・附加問句】前句為肯定 be 動詞 is，附加問句須採「前肯後否」並使用縮寫 isn't。"
    },
    {
      id: "c47",
      level: "國三",
      before: "The school sports day will be ",
      after: " next Friday.",
      hint: "提示：國三未來被動語態，請填入 hold（舉辦）的過去分詞",
      chinese: "學校運動會將於下週五舉行。",
      answer: "held",
      accepted: ["held"],
      explanation: "【國三・未來被動語態】will be + p.p. 表示未來將被……；hold（舉辦）三態為 hold - held - held，故填入 held。"
    }
  ],

  // 單元 3 題庫：純文法選擇題 (共 16 題：國一 8 題 / 國二 8 題，完整涵蓋 108 課綱課本文法)
  grammar_reading: [
    // 國一文法選擇題 (8)
    {
      id: "g_gr1",
      kind: "grammar",
      level: "國一",
      category: "國一課本文法選擇",
      question: "What ______ your brother do after school? — He plays basketball with his friends.",
      options: [
        { label: "A", text: "do" },
        { label: "B", text: "does" },
        { label: "C", text: "is" },
        { label: "D", text: "are" }
      ],
      answer: "B",
      explanation: "【國一下・助動詞】詢問某人平常做什麼事用「What do/does + 主詞 + do?」。主詞 your brother 為第三人稱單數，故選 (B) does。"
    },
    {
      id: "g_gr2",
      kind: "grammar",
      level: "國一",
      category: "國一課本文法選擇",
      question: "Look! The baseball players are ______ on the field right now.",
      options: [
        { label: "A", text: "practice" },
        { label: "B", text: "practices" },
        { label: "C", text: "practicing" },
        { label: "D", text: "practiced" }
      ],
      answer: "C",
      explanation: "【國一上・現在進行式】看到 Look! 與 right now（現在），且前面有 are，代表現在進行式「be + V-ing」，故選 (C) practicing。"
    },
    {
      id: "g_gr3",
      kind: "grammar",
      level: "國一",
      category: "國一課本文法選擇",
      question: "Lisa is never late for school. She ______ gets up early.",
      options: [
        { label: "A", text: "always" },
        { label: "B", text: "never" },
        { label: "C", text: "seldom" },
        { label: "D", text: "not" }
      ],
      answer: "A",
      explanation: "【國一下・頻率副詞】前句說麗莎上學從不遲到，所以她「總是」早起，且頻率副詞放在一般動詞 gets 前面，故選 (A) always。"
    },
    {
      id: "g_gr4",
      kind: "grammar",
      level: "國一",
      category: "國一課本文法選擇",
      question: "My birthday is ______ May 12. Let's have a party!",
      options: [
        { label: "A", text: "at" },
        { label: "B", text: "in" },
        { label: "C", text: "on" },
        { label: "D", text: "to" }
      ],
      answer: "C",
      explanation: "【國一下・時間介系詞】只有月份用 in（in May），但只要加上「幾號（特定日期）」就要用 (C) on（on May 12）！"
    },
    {
      id: "g_gr5",
      kind: "grammar",
      level: "國一",
      category: "國一課本文法選擇",
      question: "There ______ two cups of green tea on the table.",
      options: [
        { label: "A", text: "is" },
        { label: "B", text: "am" },
        { label: "C", text: "are" },
        { label: "D", text: "be" }
      ],
      answer: "C",
      explanation: "【國一下・量詞與存在句】tea 雖不可數，但前面有複數量詞 two cups of（兩杯），因此 be 動詞要用複數 (C) are。"
    },
    {
      id: "g_gr6",
      kind: "grammar",
      level: "國一",
      category: "國一課本文法選擇",
      question: "______ quiet in the library, please. Everyone is studying.",
      options: [
        { label: "A", text: "Be" },
        { label: "B", text: "Is" },
        { label: "C", text: "Are" },
        { label: "D", text: "Being" }
      ],
      answer: "A",
      explanation: "【國一上・祈使句】quiet 是形容詞，祈使句以「原形動詞」開頭，be 動詞的原形是 (A) Be（Be quiet!）。"
    },
    {
      id: "g_gr7",
      kind: "grammar",
      level: "國一",
      category: "國一課本文法選擇",
      question: "How ______ do you play basketball? — Twice a week.",
      options: [
        { label: "A", text: "many" },
        { label: "B", text: "much" },
        { label: "C", text: "old" },
        { label: "D", text: "often" }
      ],
      answer: "D",
      explanation: "【國一下・頻率問句】答句是 Twice a week（一週兩次，頻率），詢問頻率要用 (D) How often（多久一次）。"
    },
    {
      id: "g_gr8",
      kind: "grammar",
      level: "國一",
      category: "國一課本文法選擇",
      question: "Where ______ you last night? I called you, but nobody answered.",
      options: [
        { label: "A", text: "are" },
        { label: "B", text: "is" },
        { label: "C", text: "was" },
        { label: "D", text: "were" }
      ],
      answer: "D",
      explanation: "【國一下・be 動詞過去式】last night（昨晚）為過去時間，主詞 you 搭配過去式 be 動詞 (D) were。"
    },

    // 國二文法選擇題 (8)
    {
      id: "g_gr9",
      kind: "grammar",
      level: "國二",
      category: "國二課本文法選擇",
      question: "It ______ me twenty minutes to walk to school every morning.",
      options: [
        { label: "A", text: "takes" },
        { label: "B", text: "spends" },
        { label: "C", text: "costs" },
        { label: "D", text: "pays" }
      ],
      answer: "A",
      explanation: "【國二・花費動詞】虛主詞 It 開頭表示「花費時間」固定用 take：It takes + 人 + 時間 + to V，故選 (A) takes。"
    },
    {
      id: "g_gr10",
      kind: "grammar",
      level: "國二",
      category: "國二課本文法選擇",
      question: "My mom made me ______ my room before I could play video games.",
      options: [
        { label: "A", text: "clean" },
        { label: "B", text: "to clean" },
        { label: "C", text: "cleaning" },
        { label: "D", text: "cleaned" }
      ],
      answer: "A",
      explanation: "【國二下・使役動詞】make / have / let 為使役動詞，句型為「make + 受詞 + 原形動詞」，故選 (A) clean。"
    },
    {
      id: "g_gr11",
      kind: "grammar",
      level: "國二",
      category: "國二課本文法選擇",
      question: "I didn't go out ______ it was raining heavily outside.",
      options: [
        { label: "A", text: "so" },
        { label: "B", text: "because" },
        { label: "C", text: "but" },
        { label: "D", text: "or" }
      ],
      answer: "B",
      explanation: "【國二上・從屬連接詞】前句是結果（沒出門），後句是原因（外面下大雨），引導原因要用 (B) because。"
    },
    {
      id: "g_gr12",
      kind: "grammar",
      level: "國二",
      category: "國二課本文法選擇",
      question: "______ sports every day is good for your health.",
      options: [
        { label: "A", text: "Play" },
        { label: "B", text: "Plays" },
        { label: "C", text: "Playing" },
        { label: "D", text: "Played" }
      ],
      answer: "C",
      explanation: "【國二上・動名詞當主詞】動詞片語放在句首當主詞時，必須改成動名詞 (V-ing) 或不定詞 (To V)，故選 (C) Playing。"
    },
    {
      id: "g_gr13",
      kind: "grammar",
      level: "國二",
      category: "國二課本文法選擇",
      question: "This comic book is ______ than that one. Let's read it!",
      options: [
        { label: "A", text: "interesting" },
        { label: "B", text: "more interesting" },
        { label: "C", text: "most interesting" },
        { label: "D", text: "interestinger" }
      ],
      answer: "B",
      explanation: "【國二下・多音節比較級】看到 than 要用比較級；interesting 為多音節形容詞，比較級須在前面加 more，故選 (B)。"
    },
    {
      id: "g_gr14",
      kind: "grammar",
      level: "國二",
      category: "國二課本文法選擇",
      question: "I have two pens. One is blue, and ______ is red.",
      options: [
        { label: "A", text: "another" },
        { label: "B", text: "other" },
        { label: "C", text: "the other" },
        { label: "D", text: "others" }
      ],
      answer: "C",
      explanation: "【國二下・不定代名詞】總共「兩個」東西時，一個說 one，剩下的「另一個」特定對象要用 (C) the other。"
    },
    {
      id: "g_gr15",
      kind: "grammar",
      level: "國二",
      category: "國二課本文法選擇",
      question: "When I got home, my sister ______ a movie in the living room.",
      options: [
        { label: "A", text: "watches" },
        { label: "B", text: "is watching" },
        { label: "C", text: "was watching" },
        { label: "D", text: "will watch" }
      ],
      answer: "C",
      explanation: "【國二上・過去進行式】When 連接過去式 got home（到家時），當時正在進行的動作要用過去進行式 (C) was watching。"
    },
    {
      id: "g_gr16",
      kind: "grammar",
      level: "國二",
      category: "國二課本文法選擇",
      question: "My aunt gave a cute toy ______ me on my birthday.",
      options: [
        { label: "A", text: "to" },
        { label: "B", text: "for" },
        { label: "C", text: "of" },
        { label: "D", text: "at" }
      ],
      answer: "A",
      explanation: "【國二上・授與動詞】give + 物 + to + 人（把某物給某人），搭配介系詞 (A) to（buy/make 則搭配 for）。"
    },
    // 康軒國一 L3-L4 模擬考卷補充選擇題 (24題)
    {
      id: "g_ex1",
      kind: "grammar",
      level: "國一",
      category: "康軒國一 L3-L4 考卷",
      question: "Hey, ______ for the cars on the road. Don't look down at your cellphone all the time!",
      options: [
        { label: "A", text: "watch out" },
        { label: "B", text: "check out" },
        { label: "C", text: "stand up" },
        { label: "D", text: "sit down" }
      ],
      answer: "A",
      explanation: "【康軒國一 L3-L4 考卷】watch out for... 意為「小心、注意……」，提醒小心路上的來車，故選 (A)。"
    },
    {
      id: "g_ex2",
      kind: "grammar",
      level: "國一",
      category: "康軒國一 L3-L4 考卷",
      question: "Hey! You're too ______ here. Where are your parents?",
      options: [
        { label: "A", text: "quiet" },
        { label: "B", text: "late" },
        { label: "C", text: "noisy" },
        { label: "D", text: "special" }
      ],
      answer: "C",
      explanation: "【康軒國一 L3-L4 考卷】在公共場合太吵鬧才會提醒「你在這裡太吵了！你父母呢？」，故選 (C) noisy。"
    },
    {
      id: "g_ex3",
      kind: "grammar",
      level: "國一",
      category: "康軒國一 L3-L4 考卷",
      question: "Lisa's ______ is very beautiful. She is a great singer.",
      options: [
        { label: "A", text: "noise" },
        { label: "B", text: "voice" },
        { label: "C", text: "light" },
        { label: "D", text: "traffic" }
      ],
      answer: "B",
      explanation: "【康軒國一 L3-L4 考卷】形容歌手優美的「嗓音」要用 (B) voice（noise 是噪音）。"
    },
    {
      id: "g_ex4",
      kind: "grammar",
      level: "國一",
      category: "康軒國一 L3-L4 考卷",
      question: "Dora: Those sheep are cute. Ivy: ______ the kangaroos?",
      options: [
        { label: "A", text: "How" },
        { label: "B", text: "Who is" },
        { label: "C", text: "What about" },
        { label: "D", text: "How old" }
      ],
      answer: "C",
      explanation: "【康軒國一 L3-L4 考卷】What about + 名詞？表示「那……呢？」，故選 (C) What about。"
    },
    {
      id: "g_ex5",
      kind: "grammar",
      level: "國一",
      category: "康軒國一 L3-L4 考卷",
      question: "Cindy: This house is beautiful! Alice: Maybe, but it's not my ______.",
      options: [
        { label: "A", text: "style" },
        { label: "B", text: "idea" },
        { label: "C", text: "photo" },
        { label: "D", text: "world" }
      ],
      answer: "A",
      explanation: "【康軒國一 L3-L4 考卷】It's not my style. 意為「這不是我的風格」，故選 (A) style。"
    },
    {
      id: "g_ex6",
      kind: "grammar",
      level: "國一",
      category: "康軒國一 L3-L4 考卷",
      question: "Welcome to our house. ______ come in.",
      options: [
        { label: "A", text: "Please" },
        { label: "B", text: "Near" },
        { label: "C", text: "With" },
        { label: "D", text: "Around" }
      ],
      answer: "A",
      explanation: "【康軒國一 L3-L4 考卷】祈使句前加 Please 表示禮貌邀請「請進」，故選 (A) Please。"
    },
    {
      id: "g_ex7",
      kind: "grammar",
      level: "國一",
      category: "康軒國一 L3-L4 考卷",
      question: "I can't hear you. It's too ______ here.",
      options: [
        { label: "A", text: "quiet" },
        { label: "B", text: "smart" },
        { label: "C", text: "late" },
        { label: "D", text: "noisy" }
      ],
      answer: "D",
      explanation: "【康軒國一 L3-L4 考卷】聽不到對方說話是因為現場太「吵鬧」，故選 (D) noisy。"
    },
    {
      id: "g_ex8",
      kind: "grammar",
      level: "國一",
      category: "康軒國一 L3-L4 考卷",
      question: "Look at this ______. It is the Taj Mahal in India.",
      options: [
        { label: "A", text: "clerk" },
        { label: "B", text: "photo" },
        { label: "C", text: "son" },
        { label: "D", text: "family" }
      ],
      answer: "B",
      explanation: "【康軒國一 L3-L4 考卷】看這張「照片（photo）」，裡面是印度的泰姬瑪哈陵，故選 (B)。"
    },
    {
      id: "g_ex9",
      kind: "grammar",
      level: "國一",
      category: "康軒國一 L3-L4 考卷",
      question: "Lily is singing a ______.",
      options: [
        { label: "A", text: "game" },
        { label: "B", text: "song" },
        { label: "C", text: "zoo" },
        { label: "D", text: "dog" }
      ],
      answer: "B",
      explanation: "【康軒國一 L3-L4 考卷】sing a song 意為「唱一首歌」，故選 (B) song。"
    },
    {
      id: "g_ex10",
      kind: "grammar",
      level: "國一",
      category: "康軒國一 L3-L4 考卷",
      question: "Let's ______ a sofa for Grandma as her birthday gift.",
      options: [
        { label: "A", text: "wait" },
        { label: "B", text: "upload" },
        { label: "C", text: "get" },
        { label: "D", text: "play" }
      ],
      answer: "C",
      explanation: "【康軒國一 L3-L4 考卷】get + 物品 + for + 人 表示「為某人買／準備某物」，故選 (C) get。"
    },
    {
      id: "g_ex11",
      kind: "grammar",
      level: "國一",
      category: "康軒國一 L3-L4 考卷",
      question: "Watch out! A cat is ______ the car! The car is going to hit her.",
      options: [
        { label: "A", text: "on" },
        { label: "B", text: "near" },
        { label: "C", text: "over" },
        { label: "D", text: "in front of" }
      ],
      answer: "D",
      explanation: "【康軒國一 L3-L4 考卷】車子快要撞到貓，表示貓在車子的「前面（in front of）」，故選 (D)。"
    },
    {
      id: "g_ex12",
      kind: "grammar",
      level: "國一",
      category: "康軒國一 L3-L4 考卷",
      question: "Jessie: ______ is the brush? Tom: It's on the desk.",
      options: [
        { label: "A", text: "How" },
        { label: "B", text: "What" },
        { label: "C", text: "Who" },
        { label: "D", text: "Where" }
      ],
      answer: "D",
      explanation: "【康軒國一 L3-L4 考卷】答句是 on the desk（地點），詢問地點用疑問詞 (D) Where。"
    },
    {
      id: "g_ex13",
      kind: "grammar",
      level: "國一",
      category: "康軒國一 L3-L4 考卷",
      question: "The cat is ______ the table.",
      options: [
        { label: "A", text: "between" },
        { label: "B", text: "under" },
        { label: "C", text: "in front" },
        { label: "D", text: "in" }
      ],
      answer: "B",
      explanation: "【康軒國一 L3-L4 考卷】between 需要兩個對象（A and B），in front 少了 of，只有 (B) under（在桌子下面）正確。"
    },
    {
      id: "g_ex14",
      kind: "grammar",
      level: "國一",
      category: "康軒國一 L3-L4 考卷",
      question: "Lucas: What ______ Denny ______? Emma: He can cook.",
      options: [
        { label: "A", text: "can; doing" },
        { label: "B", text: "is; doing" },
        { label: "C", text: "can; do" },
        { label: "D", text: "can't; do" }
      ],
      answer: "C",
      explanation: "【康軒國一 L3-L4 考卷】答句是 He can cook.（他會煮飯），問句用「What can + 主詞 + do?」，can 後面接原形動詞 do，故選 (C)。"
    },
    {
      id: "g_ex15",
      kind: "grammar",
      level: "國一",
      category: "康軒國一 L3-L4 考卷",
      question: "My house is ______ here. It's not so far.",
      options: [
        { label: "A", text: "next to" },
        { label: "B", text: "near" },
        { label: "C", text: "in" },
        { label: "D", text: "on" }
      ],
      answer: "B",
      explanation: "【康軒國一 L3-L4 考卷】not so far（不太遠）表示「在附近」，here 是地方副詞不與 next to 連用，直接用 (B) near here。"
    },
    {
      id: "g_ex16",
      kind: "grammar",
      level: "國一",
      category: "康軒國一 L3-L4 考卷",
      question: "A: What ______ the boy do? B: He can swim.",
      options: [
        { label: "A", text: "can" },
        { label: "B", text: "can't" },
        { label: "C", text: "be" },
        { label: "D", text: "is" }
      ],
      answer: "A",
      explanation: "【康軒國一 L3-L4 考卷】答句用 can 回答能力（He can swim.），問句同樣使用情態助動詞 (A) can。"
    },
    {
      id: "g_ex17",
      kind: "grammar",
      level: "國一",
      category: "康軒國一 L3-L4 考卷",
      question: "The park is ______ front of Jerry's house.",
      options: [
        { label: "A", text: "at" },
        { label: "B", text: "in" },
        { label: "C", text: "on" },
        { label: "D", text: "to" }
      ],
      answer: "B",
      explanation: "【康軒國一 L3-L4 考卷】固定方位片語「in front of（在……前面）」，故選 (B) in。"
    },
    {
      id: "g_ex18",
      kind: "grammar",
      level: "國一",
      category: "康軒國一 L3-L4 考卷",
      question: "Where is ______ living room?",
      options: [
        { label: "A", text: "in the" },
        { label: "B", text: "the" },
        { label: "C", text: "in your" },
        { label: "D", text: "you" }
      ],
      answer: "B",
      explanation: "【康軒國一 L3-L4 考卷】詢問「客廳在哪裡？」主詞是 the living room，前面不需加介系詞 in，故選 (B) the。"
    },
    {
      id: "g_ex19",
      kind: "grammar",
      level: "國一",
      category: "康軒國一 L3-L4 考卷",
      question: "A: ______ in the classroom? B: We can't run or play baseball.",
      options: [
        { label: "A", text: "Can we run or play baseball" },
        { label: "B", text: "What can we do" },
        { label: "C", text: "Can't we run or play baseball" },
        { label: "D", text: "What can't we do" }
      ],
      answer: "D",
      explanation: "【康軒國一 L3-L4 考卷】答句沒有 Yes/No，而是直接回答「我們不能跑步或打棒球」，所以問句為 (D) What can't we do（我們不能做什麼）？"
    },
    {
      id: "g_ex20",
      kind: "grammar",
      level: "國一",
      category: "康軒國一 L3-L4 考卷",
      question: "Miller: What ______ at the party? Vicky: Sing, dance, or play games.",
      options: [
        { label: "A", text: "can the students do" },
        { label: "B", text: "the students can do" },
        { label: "C", text: "are the students doing" },
        { label: "D", text: "the students are doing" }
      ],
      answer: "A",
      explanation: "【康軒國一 L3-L4 考卷】疑問句助動詞要移到主詞前面（can the students do），且答句為原形動詞列舉活動，故選 (A)。"
    },
    {
      id: "g_ex21",
      kind: "grammar",
      level: "國一",
      category: "康軒國一 L3-L4 考卷",
      question: "Judy: ______ your sister make cakes? Billy: ______, she can't.",
      options: [
        { label: "A", text: "Is; No" },
        { label: "B", text: "Can; Yes" },
        { label: "C", text: "Can't; No" },
        { label: "D", text: "Can't; Yes" }
      ],
      answer: "C",
      explanation: "【康軒國一 L3-L4 考卷】答句後半是 she can't（否定），前半簡答必須搭配 No（前後一致），問句搭配 Can't，故選 (C) Can't; No。"
    },
    {
      id: "g_ex22",
      kind: "grammar",
      level: "國一",
      category: "康軒國一 L3-L4 考卷",
      question: "Don't look down at your smartphone ______. Watch out for oncoming cars.",
      options: [
        { label: "A", text: "all the time" },
        { label: "B", text: "in fact" },
        { label: "C", text: "around the world" },
        { label: "D", text: "no wonder" }
      ],
      answer: "A",
      explanation: "【康軒國一 L3-L4 考卷】all the time 意為「一直、總是」，提醒別一直低頭看手機，故選 (A)。"
    },
    {
      id: "g_ex23",
      kind: "grammar",
      level: "國一",
      category: "康軒國一 L3-L4 考卷",
      question: "This house is cheap, and it's ______ to a supermarket.",
      options: [
        { label: "A", text: "between" },
        { label: "B", text: "next" },
        { label: "C", text: "beside" },
        { label: "D", text: "behind" }
      ],
      answer: "B",
      explanation: "【康軒國一 L3-L4 考卷】後面有介系詞 to，固定方位片語為 next to（在……旁邊），故選 (B) next。"
    },
    {
      id: "g_ex24",
      kind: "grammar",
      level: "國一",
      category: "康軒國一 L3-L4 考卷",
      question: "Lily: ______ you go to the living room? Jack: No, I can't.",
      options: [
        { label: "A", text: "Are" },
        { label: "B", text: "Can not" },
        { label: "C", text: "Cannot" },
        { label: "D", text: "Can't" }
      ],
      answer: "D",
      explanation: "【康軒國一 L3-L4 考卷】否定疑問句開頭只能使用縮寫 (D) Can't（不可用 Can not 或 Cannot 放句首）。"
    },
    // 國三會考核心文法選擇題 (18題：完整涵蓋 6 大國三文法群組 G31–G36)
    {
      id: "g_g9_1",
      kind: "grammar",
      level: "國三",
      category: "國三會考文法・現在完成式 (G31)",
      question: "Kevin ______ in Taipei since he was ten years old.",
      options: [
        { label: "A", text: "lives" },
        { label: "B", text: "lived" },
        { label: "C", text: "has lived" },
        { label: "D", text: "will live" }
      ],
      answer: "C",
      explanation: "【國三・現在完成式】看到「since + 過去時間點／過去式子句」表示從過去持續到現在，主要子句須用現在完成式 (C) has lived；(B) lived 僅表過去單一事實，無法表達持續至今。"
    },
    {
      id: "g_g9_2",
      kind: "grammar",
      level: "國三",
      category: "國三會考文法・現在完成式 (G31)",
      question: "A: Where is Amy? B: She ______ to the library. She isn't here now.",
      options: [
        { label: "A", text: "has been" },
        { label: "B", text: "has gone" },
        { label: "C", text: "went" },
        { label: "D", text: "goes" }
      ],
      answer: "B",
      explanation: "【國三・has gone to vs. has been to】後句提示 She isn't here now（人現在不在這裡），表示「去了某地還沒回來」，要用 (B) has gone；(A) has been 表示「曾經去過（人已回來）」。"
    },
    {
      id: "g_g9_3",
      kind: "grammar",
      level: "國三",
      category: "國三會考文法・現在完成式 (G31)",
      question: "I haven't finished my science report ______, so I can't play video games now.",
      options: [
        { label: "A", text: "already" },
        { label: "B", text: "ever" },
        { label: "C", text: "just" },
        { label: "D", text: "yet" }
      ],
      answer: "D",
      explanation: "【國三・現在完成式副詞】否定句與疑問句句尾表示「尚未、還沒」要用 (D) yet；already 和 just 通常用於肯定句中。"
    },
    {
      id: "g_g9_4",
      kind: "grammar",
      level: "國三",
      category: "國三會考文法・被動語態 (G32)",
      question: "These delicious cookies ______ by my sister yesterday afternoon.",
      options: [
        { label: "A", text: "made" },
        { label: "B", text: "are made" },
        { label: "C", text: "were made" },
        { label: "D", text: "have made" }
      ],
      answer: "C",
      explanation: "【國三・過去被動語態】餅乾是被做的（by my sister），且時間是 yesterday afternoon（過去），複數主詞 cookies 搭配 (C) were made；(A) made 為主動語態，(B) are made 時態不符。"
    },
    {
      id: "g_g9_5",
      kind: "grammar",
      level: "國三",
      category: "國三會考文法・被動語態 (G32)",
      question: "A new library ______ in our town next year.",
      options: [
        { label: "A", text: "will build" },
        { label: "B", text: "will be built" },
        { label: "C", text: "is built" },
        { label: "D", text: "was built" }
      ],
      answer: "B",
      explanation: "【國三・未來被動語態】圖書館是「將被建造」，時間為 next year，結構為「will be + p.p.」，故選 (B) will be built；(A) 少了被動語態。"
    },
    {
      id: "g_g9_6",
      kind: "grammar",
      level: "國三",
      category: "國三會考文法・被動語態 (G32)",
      question: "The classroom must ______ clean after school every day.",
      options: [
        { label: "A", text: "keep" },
        { label: "B", text: "kept" },
        { label: "C", text: "be kept" },
        { label: "D", text: "keeping" }
      ],
      answer: "C",
      explanation: "【國三・含助動詞的被動語態】情態助動詞（must / can / should）的被動結構為「助動詞 + be + p.p.」，教室必須「被保持」乾淨，故選 (C) be kept。"
    },
    {
      id: "g_g9_7",
      kind: "grammar",
      level: "國三",
      category: "國三會考文法・關係子句 (G33)",
      question: "Do you know the girl ______ is talking with our English teacher?",
      options: [
        { label: "A", text: "who" },
        { label: "B", text: "which" },
        { label: "C", text: "whose" },
        { label: "D", text: "what" }
      ],
      answer: "A",
      explanation: "【國三・關係代名詞】先行詞 the girl 是「人」，且關係代名詞在子句中當主詞（is talking），故選 (A) who；(B) which 僅用於事物，(C) whose 後須接名詞。"
    },
    {
      id: "g_g9_8",
      kind: "grammar",
      level: "國三",
      category: "國三會考文法・關係子句 (G33)",
      question: "I bought a storybook ______ has many colorful pictures.",
      options: [
        { label: "A", text: "who" },
        { label: "B", text: "which" },
        { label: "C", text: "where" },
        { label: "D", text: "whose" }
      ],
      answer: "B",
      explanation: "【國三・關係代名詞】先行詞 a storybook 是「事物」，且後方直接接動詞 has（關代當主詞），故選 (B) which。"
    },
    {
      id: "g_g9_9",
      kind: "grammar",
      level: "國三",
      category: "國三會考文法・關係子句 (G33)",
      question: "This is the boy ______ father is a famous baseball coach.",
      options: [
        { label: "A", text: "who" },
        { label: "B", text: "which" },
        { label: "C", text: "whose" },
        { label: "D", text: "that" }
      ],
      answer: "C",
      explanation: "【國三・所有格關代 whose】空白後直接接名詞 father，表示「那個男孩的爸爸」，表所屬關係須用所有格關係代名詞 (C) whose。"
    },
    {
      id: "g_g9_10",
      kind: "grammar",
      level: "國三",
      category: "國三會考文法・條件與假設 (G34)",
      question: "If he ______ hard, he will pass the senior high school entrance exam.",
      options: [
        { label: "A", text: "study" },
        { label: "B", text: "studies" },
        { label: "C", text: "will study" },
        { label: "D", text: "studied" }
      ],
      answer: "B",
      explanation: "【國三・條件子句】If 引導條件副詞子句時，須用「現在簡單式代替未來式」，不可選 (C) will study；主詞 he 為第三人稱單數，故選 (B) studies。"
    },
    {
      id: "g_g9_11",
      kind: "grammar",
      level: "國三",
      category: "國三會考文法・條件與假設 (G34)",
      question: "If I ______ a bird, I would fly around the world.",
      options: [
        { label: "A", text: "am" },
        { label: "B", text: "was" },
        { label: "C", text: "were" },
        { label: "D", text: "will be" }
      ],
      answer: "C",
      explanation: "【國三・假設語氣基礎】與現在事實相反的假設句（人不可能變成鳥），If 子句的 be 動詞不論主詞為何一律用 (C) were，主要子句用 would + 原形動詞。"
    },
    {
      id: "g_g9_12",
      kind: "grammar",
      level: "國三",
      category: "國三會考文法・條件與假設 (G34)",
      question: "You won't catch the early train ______ you leave home right now.",
      options: [
        { label: "A", text: "unless" },
        { label: "B", text: "if" },
        { label: "C", text: "because" },
        { label: "D", text: "although" }
      ],
      answer: "A",
      explanation: "【國三・條件連接詞 unless】unless = if ... not（除非……否則不……）。句意為「除非你現在立刻出門，否則趕不上早班火車」，故選 (A) unless。"
    },
    {
      id: "g_g9_13",
      kind: "grammar",
      level: "國三",
      category: "國三會考文法・連接詞與複合句 (G35)",
      question: "______ Jenny was very tired, she still helped her brother with his math.",
      options: [
        { label: "A", text: "Because" },
        { label: "B", text: "Although" },
        { label: "C", text: "So" },
        { label: "D", text: "If" }
      ],
      answer: "B",
      explanation: "【國三・讓步連接詞】前後句語氣轉折（雖然很累，但仍然幫忙弟弟），故選 (B) Although；且注意英文中 Although 不可與 but 並用。"
    },
    {
      id: "g_g9_14",
      kind: "grammar",
      level: "國三",
      category: "國三會考文法・連接詞與複合句 (G35)",
      question: "______ Tom ______ his sister likes eating spicy food. They both prefer sweet snacks.",
      options: [
        { label: "A", text: "Both; and" },
        { label: "B", text: "Either; or" },
        { label: "C", text: "Neither; nor" },
        { label: "D", text: "Not only; but also" }
      ],
      answer: "C",
      explanation: "【國三・對等連接詞】後句說兩人都偏愛甜食，可見兩人「都不」愛吃辣，且動詞 likes 為單數（配合靠近的 his sister），故選 (C) Neither; nor（既不……也不……）。"
    },
    {
      id: "g_g9_15",
      kind: "grammar",
      level: "國三",
      category: "國三會考文法・連接詞與複合句 (G35)",
      question: "I waited at the bus stop ______ the last bus arrived.",
      options: [
        { label: "A", text: "until" },
        { label: "B", text: "although" },
        { label: "C", text: "unless" },
        { label: "D", text: "whether" }
      ],
      answer: "A",
      explanation: "【國三・時間連接詞 until】wait 搭配 until 表示「一直等到……為止」，句意為「我在公車站一直等到末班車抵達」，故選 (A) until。"
    },
    {
      id: "g_g9_16",
      kind: "grammar",
      level: "國三",
      category: "國三會考文法・間接問句 (G36)",
      question: "Could you tell me ______?",
      options: [
        { label: "A", text: "where is the MRT station" },
        { label: "B", text: "where the MRT station is" },
        { label: "C", text: "where does the MRT station" },
        { label: "D", text: "is where the MRT station" }
      ],
      answer: "B",
      explanation: "【國三・間接問句】名詞子句（間接問句）必須採用「直述句語序（疑問詞 + 主詞 + 動詞）」，不可倒裝成 (A)，故選 (B) where the MRT station is。"
    },
    {
      id: "g_g9_17",
      kind: "grammar",
      level: "國三",
      category: "國三會考文法・附加問句 (G36)",
      question: "Peter has never been to Tainan, ______?",
      options: [
        { label: "A", text: "has he" },
        { label: "B", text: "hasn't he" },
        { label: "C", text: "does he" },
        { label: "D", text: "didn't he" }
      ],
      answer: "A",
      explanation: "【國三・含否定副詞的附加問句】前句含有否定字 never，視為否定句，因此附加問句須採「前否後肯」，且助動詞延續 has，故選 (A) has he。"
    },
    {
      id: "g_g9_18",
      kind: "grammar",
      level: "國三",
      category: "國三會考文法・so...that / too...to (G36)",
      question: "The math problem was ______ difficult ______ almost nobody could solve it.",
      options: [
        { label: "A", text: "too; to" },
        { label: "B", text: "so; that" },
        { label: "C", text: "such; that" },
        { label: "D", text: "enough; to" }
      ],
      answer: "B",
      explanation: "【國三・so...that 句型】後面 almost nobody could solve it 是完整子句（排除接原形動詞的 too...to），且 difficult 是形容詞不是名詞片語（排除 such...that），故選 (B) so; that。"
    }
  ],

  // 單元 4 題庫：聽音拼寫 (10 個單字 + 8 個短句，共 18 題，全為國一～國二課本範圍)
  listening: [
    // 單字聽寫 (國一 5 / 國二 5)
    {
      id: "l1",
      level: "國一",
      kind: "單字聽寫",
      audioText: "music",
      answer: "music",
      accepted: ["music"],
      chinese: "音樂",
      phonetic: "/ˈmjuzɪk/",
      explanation: "【國一課本字】music (n.) 注意字尾是 c 不是 k（m-u-s-i-c），常搭配 listen to music。"
    },
    {
      id: "l2",
      level: "國一",
      kind: "單字聽寫",
      audioText: "tomorrow",
      answer: "tomorrow",
      accepted: ["tomorrow"],
      chinese: "明天",
      phonetic: "/təˈmɑro/",
      explanation: "【國一課本字】tomorrow (n./adv.) 記憶口訣：「一個 m、兩個 r」（to-mor-row）！"
    },
    {
      id: "l3",
      level: "國一",
      kind: "單字聽寫",
      audioText: "baseball",
      answer: "baseball",
      accepted: ["baseball"],
      chinese: "棒球",
      phonetic: "/ˈbesˌbɔl/",
      explanation: "【國一課本字】baseball (n.) 由 base（壘包）+ ball（球）組成，中間不空格。"
    },
    {
      id: "l4",
      level: "國一",
      kind: "單字聽寫",
      audioText: "student",
      answer: "student",
      accepted: ["student"],
      chinese: "學生",
      phonetic: "/ˈstudənt/",
      explanation: "【國一課本字】student (n.) 拆成 stu-dent 很好記。"
    },
    {
      id: "l5",
      level: "國一",
      kind: "單字聽寫",
      audioText: "evening",
      answer: "evening",
      accepted: ["evening"],
      chinese: "傍晚；晚上",
      phonetic: "/ˈivnɪŋ/",
      explanation: "【國一課本字】evening (n.) 口語唸兩音節，記得中間的 e 不要漏寫（eve-ning）。"
    },
    {
      id: "l6",
      level: "國二",
      kind: "單字聽寫",
      audioText: "popular",
      answer: "popular",
      accepted: ["popular"],
      chinese: "受歡迎的",
      phonetic: "/ˈpɑpjəlɚ/",
      explanation: "【國二課本字】popular (adj.) 注意字尾是 -lar（pop-u-lar）。"
    },
    {
      id: "l7",
      level: "國二",
      kind: "單字聽寫",
      audioText: "holiday",
      answer: "holiday",
      accepted: ["holiday"],
      chinese: "假日；節日",
      phonetic: "/ˈhɑləˌde/",
      explanation: "【國二課本字】holiday (n.) 拆成 ho-li-day，常說 on a holiday。"
    },
    {
      id: "l8",
      level: "國二",
      kind: "單字聽寫",
      audioText: "excited",
      answer: "excited",
      accepted: ["excited"],
      chinese: "感到興奮的",
      phonetic: "/ɪkˈsaɪtɪd/",
      explanation: "【國二課本字】excited (adj.) 形容人「感到興奮的」，拼法注意 ex-ci-ted。"
    },
    {
      id: "l9",
      level: "國二",
      kind: "單字聽寫",
      audioText: "delicious",
      answer: "delicious",
      accepted: ["delicious"],
      chinese: "美味的",
      phonetic: "/dɪˈlɪʃəs/",
      explanation: "【國二課本字】delicious (adj.) 意為「美味的」，拼法拆解：de-li-cious。"
    },
    {
      id: "l10",
      level: "國二",
      kind: "單字聽寫",
      audioText: "different",
      answer: "different",
      accepted: ["different"],
      chinese: "不同的",
      phonetic: "/ˈdɪfərənt/",
      explanation: "【國二課本字】different (adj.) 口語常唸成兩音節，記得中間的 e 不要漏寫（dif-fer-ent）。"
    },

    // 短句聽寫 (國一 4 / 國二 4)
    {
      id: "l11",
      level: "國一",
      kind: "短句聽寫",
      audioText: "How are you?",
      answer: "How are you?",
      accepted: ["how are you"],
      chinese: "你好嗎？",
      phonetic: "國一上常用問候句",
      explanation: "最常用的打招呼問句「How are you?」，疑問句句尾記得加問號。"
    },
    {
      id: "l12",
      level: "國一",
      kind: "短句聽寫",
      audioText: "Please open the door.",
      answer: "Please open the door.",
      accepted: ["please open the door"],
      chinese: "請打開門。",
      phonetic: "國一上祈使句",
      explanation: "禮貌祈使句「Please + 原形動詞」，表示請求或指示。"
    },
    {
      id: "l13",
      level: "國一",
      kind: "短句聽寫",
      audioText: "What time is it?",
      answer: "What time is it?",
      accepted: ["what time is it"],
      chinese: "現在幾點了？",
      phonetic: "國一下詢問時間",
      explanation: "詢問現在時間的標準句型「What time is it?」。"
    },
    {
      id: "l14",
      level: "國一",
      kind: "短句聽寫",
      audioText: "She is reading a book.",
      answer: "She is reading a book.",
      accepted: ["she is reading a book"],
      chinese: "她正在看書。",
      phonetic: "國一上現在進行式",
      explanation: "現在進行式「be 動詞 + V-ing」，表示現在正在進行的動作。"
    },
    {
      id: "l15",
      level: "國二",
      kind: "短句聽寫",
      audioText: "What did you do yesterday?",
      answer: "What did you do yesterday?",
      accepted: ["what did you do yesterday"],
      chinese: "你昨天做了什麼？",
      phonetic: "國二上過去式問句",
      explanation: "國二必考過去式問句！時間是 yesterday，助動詞用 did，後面的動詞 do 恢復原形。"
    },
    {
      id: "l16",
      level: "國二",
      kind: "短句聽寫",
      audioText: "How was your weekend?",
      answer: "How was your weekend?",
      accepted: ["how was your weekend"],
      chinese: "你週末過得如何？",
      phonetic: "國二上過去式問句",
      explanation: "詢問過去的週末要用過去式 be 動詞 was。"
    },
    {
      id: "l17",
      level: "國二",
      kind: "短句聽寫",
      audioText: "I want to visit Japan next year.",
      answer: "I want to visit Japan next year.",
      accepted: ["i want to visit japan next year"],
      chinese: "我明年想去日本旅遊。",
      phonetic: "國二上不定詞 to V",
      explanation: "want to 後接原形動詞 visit，國名 Japan 字首記得大寫。"
    },
    {
      id: "l18",
      level: "國二",
      kind: "短句聽寫",
      audioText: "Don't forget to bring your umbrella.",
      answer: "Don't forget to bring your umbrella.",
      accepted: ["don't forget to bring your umbrella", "do not forget to bring your umbrella"],
      chinese: "別忘了帶你的雨傘。",
      phonetic: "國二上不定詞片語",
      explanation: "否定祈使句 Don't forget to + 原形動詞，umbrella 注意有兩個 l。"
    },
    // 康軒國一 L3-L4 模擬考卷補充聽寫 (5單字 + 6造句翻譯句)
    {
      id: "l19",
      level: "國一",
      kind: "單字聽寫",
      audioText: "quiet",
      answer: "quiet",
      accepted: ["quiet"],
      chinese: "安靜的",
      phonetic: "/ˈkwaɪət/",
      explanation: "【康軒國一 L3-L4 考卷】quiet (adj.) 意為「安靜的」，拼法為 q-u-i-e-t。"
    },
    {
      id: "l20",
      level: "國一",
      kind: "單字聽寫",
      audioText: "noisy",
      answer: "noisy",
      accepted: ["noisy"],
      chinese: "吵鬧的",
      phonetic: "/ˈnɔɪzi/",
      explanation: "【康軒國一 L3-L4 考卷】noisy (adj.) 意為「吵鬧的」，由 noise 去 e 加 y。"
    },
    {
      id: "l21",
      level: "國一",
      kind: "單字聽寫",
      audioText: "voice",
      answer: "voice",
      accepted: ["voice"],
      chinese: "聲音；嗓音",
      phonetic: "/vɔɪs/",
      explanation: "【康軒國一 L3-L4 考卷】voice (n.) 指人聲或嗓音，拼法為 v-o-i-c-e。"
    },
    {
      id: "l22",
      level: "國一",
      kind: "單字聽寫",
      audioText: "style",
      answer: "style",
      accepted: ["style"],
      chinese: "風格",
      phonetic: "/staɪl/",
      explanation: "【康軒國一 L3-L4 考卷】style (n.) 意為「風格」，拼法為 s-t-y-l-e。"
    },
    {
      id: "l23",
      level: "國一",
      kind: "單字聽寫",
      audioText: "brush",
      answer: "brush",
      accepted: ["brush"],
      chinese: "刷子",
      phonetic: "/brʌʃ/",
      explanation: "【康軒國一 L3-L4 考卷】brush (n.) 意為「刷子」，拼法為 b-r-u-s-h。"
    },
    {
      id: "l24",
      level: "國一",
      kind: "短句聽寫",
      audioText: "The newspapers are on the table.",
      answer: "The newspapers are on the table.",
      accepted: ["the newspapers are on the table"],
      chinese: "報紙在桌子上。",
      phonetic: "康軒國一考卷造句題",
      explanation: "【康軒國一 L3-L4 考卷】主詞 The newspapers 為複數，搭配複數 be 動詞 are。"
    },
    {
      id: "l25",
      level: "國一",
      kind: "短句聽寫",
      audioText: "Where are the monkeys?",
      answer: "Where are the monkeys?",
      accepted: ["where are the monkeys"],
      chinese: "猴子們在哪裡？",
      phonetic: "康軒國一考卷畫線造原問句",
      explanation: "【康軒國一 L3-L4 考卷】針對地點（on the tree）造原問句要用 Where，主詞 the monkeys 為複數故用 are。"
    },
    {
      id: "l26",
      level: "國一",
      kind: "短句聽寫",
      audioText: "The trees are in the park.",
      answer: "The trees are in the park.",
      accepted: ["the trees are in the park"],
      chinese: "那些樹在公園裡。",
      phonetic: "康軒國一考卷造句題",
      explanation: "【康軒國一 L3-L4 考卷】主詞 The trees 為複數，搭配 be 動詞 are + 介系詞片語 in the park。"
    },
    {
      id: "l27",
      level: "國一",
      kind: "短句聽寫",
      audioText: "My cat Lucky is on the TV.",
      answer: "My cat Lucky is on the TV.",
      accepted: ["my cat lucky is on the tv"],
      chinese: "我的貓 Lucky 在電視機上。",
      phonetic: "康軒國一考卷翻譯題",
      explanation: "【康軒國一 L3-L4 考卷】人名或寵物名 Lucky 字首大寫，TV 兩個字母皆大寫。"
    },
    {
      id: "l28",
      level: "國一",
      kind: "短句聽寫",
      audioText: "Where is your sister?",
      answer: "Where is your sister?",
      accepted: ["where is your sister"],
      chinese: "你姐姐在哪裡？",
      phonetic: "康軒國一考卷翻譯題",
      explanation: "【康軒國一 L3-L4 考卷】詢問單數對象的位置用 Where is ...?。"
    },
    {
      id: "l29",
      level: "國一",
      kind: "短句聽寫",
      audioText: "It is under the table.",
      answer: "It is under the table.",
      accepted: ["it is under the table", "it's under the table"],
      chinese: "它在桌子下。",
      phonetic: "康軒國一考卷翻譯題",
      explanation: "【康軒國一 L3-L4 考卷】方位介系詞 under 表示「在……下面」。"
    },
    // 國三會考聽音拼寫 (5單字 + 5短句)
    {
      id: "l30",
      level: "國三",
      kind: "單字聽寫",
      audioText: "environment",
      answer: "environment",
      accepted: ["environment"],
      chinese: "環境",
      phonetic: "/ɪnˈvaɪrənmənt/",
      explanation: "【國三會考高頻字】environment (n.) 注意中間有一個不發音的 n（en-vi-ron-ment），切記別漏寫！"
    },
    {
      id: "l31",
      level: "國三",
      kind: "單字聽寫",
      audioText: "experience",
      answer: "experience",
      accepted: ["experience"],
      chinese: "經驗；體驗",
      phonetic: "/ɪkˈspɪriəns/",
      explanation: "【國三會考高頻字】experience (n./v.) 拆成 ex-pe-ri-ence，結尾是 -ence。"
    },
    {
      id: "l32",
      level: "國三",
      kind: "單字聽寫",
      audioText: "knowledge",
      answer: "knowledge",
      accepted: ["knowledge"],
      chinese: "知識",
      phonetic: "/ˈnɑlɪdʒ/",
      explanation: "【國三會考高頻字】knowledge (n.) 字首 k 不發音（know + ledge），不可數名詞。"
    },
    {
      id: "l33",
      level: "國三",
      kind: "單字聽寫",
      audioText: "volunteer",
      answer: "volunteer",
      accepted: ["volunteer"],
      chinese: "志工；自願",
      phonetic: "/ˌvɑlənˈtɪr/",
      explanation: "【國三加深常用字】volunteer (n./v.) 拆解為 vol-un-teer，字尾有兩個 e。"
    },
    {
      id: "l34",
      level: "國三",
      kind: "單字聽寫",
      audioText: "communicate",
      answer: "communicate",
      accepted: ["communicate"],
      chinese: "溝通；交流",
      phonetic: "/kəˈmjunəˌket/",
      explanation: "【國三加深常用字】communicate (v.) 注意有兩個 m（com-mu-ni-cate），常搭配 with。"
    },
    {
      id: "l35",
      level: "國三",
      kind: "短句聽寫",
      audioText: "Have you ever been to Kyoto?",
      answer: "Have you ever been to Kyoto?",
      accepted: ["have you ever been to kyoto"],
      chinese: "你曾經去過京都嗎？",
      phonetic: "國三現在完成式經驗問句",
      explanation: "【國三・現在完成式】Have you ever been to + 地點？詢問是否曾去過某地。"
    },
    {
      id: "l36",
      level: "國三",
      kind: "短句聽寫",
      audioText: "English is spoken all over the world.",
      answer: "English is spoken all over the world.",
      accepted: ["english is spoken all over the world"],
      chinese: "世界各地都在說英語。",
      phonetic: "國三現在被動語態",
      explanation: "【國三・被動語態】is spoken 為現在被動，all over the world 意為「遍及全世界」。"
    },
    {
      id: "l37",
      level: "國三",
      kind: "短句聽寫",
      audioText: "If it rains tomorrow, we will stay home.",
      answer: "If it rains tomorrow, we will stay home.",
      accepted: ["if it rains tomorrow we will stay home", "if it rains tomorrow, we will stay home"],
      chinese: "如果明天下雨，我們就待在家裡。",
      phonetic: "國三條件副詞子句",
      explanation: "【國三・條件子句】If 子句用現在式 rains 代替未來式，主要子句用 will stay。"
    },
    {
      id: "l38",
      level: "國三",
      kind: "短句聽寫",
      audioText: "Could you tell me where the station is?",
      answer: "Could you tell me where the station is?",
      accepted: ["could you tell me where the station is"],
      chinese: "請問你能告訴我車站在哪裡嗎？",
      phonetic: "國三間接問句",
      explanation: "【國三・間接問句】間接問句採直述語序「where + the station + is」，不可倒裝。"
    },
    {
      id: "l39",
      level: "國三",
      kind: "短句聽寫",
      audioText: "Although he was tired, he kept studying.",
      answer: "Although he was tired, he kept studying.",
      accepted: ["although he was tired he kept studying", "although he was tired, he kept studying"],
      chinese: "雖然他很累，但他仍然繼續讀書。",
      phonetic: "國三讓步連接詞",
      explanation: "【國三・Although + keep V-ing】Although 不與 but 連用，keep 後面接動名詞 studying。"
    }
  ],

  // 單元 5 題庫：AI 口說發音考驗 (共 16 題：國一 8 題 / 國二 8 題)
  speaking: [
    // 國一 (8)
    {
      id: "s1",
      level: "國一",
      sentence: "Can you help me, please?",
      chinese: "請問你可以幫我嗎？",
      focusTip: "發音重點：help 尾音 p 輕唸；please 母音拉長 /pliz/；疑問句句尾語調微微上揚。",
      explanation: "【國一課本句型】情態助動詞 can 的禮貌請求句，句尾語調輕輕上揚聽起來更親切。"
    },
    {
      id: "s2",
      level: "國一",
      sentence: "I go to school by bus.",
      chinese: "我搭公車去上學。",
      focusTip: "發音重點：school 唸 /skul/ 不要漏掉尾音 l；by bus 的 s 要唸清楚 /bʌs/。",
      explanation: "【國一課本句型】表達交通方式用「by + 交通工具（不加 a/the）」。"
    },
    {
      id: "s3",
      level: "國一",
      sentence: "I like to listen to music after school.",
      chinese: "我喜歡放學後聽音樂。",
      focusTip: "發音重點：listen 的 t 不發音 /ˈlɪsn/；music 重音在第一音節。",
      explanation: "【國一課本句型】注意 listen 中間的 t 是不發音的，唸起來更流暢道地！"
    },
    {
      id: "s4",
      level: "國一",
      sentence: "There are three apples on the table.",
      chinese: "桌子上有三顆蘋果。",
      focusTip: "發音重點：There 和 three 都要咬舌唸 th；apples 結尾的 s 唸 /z/。",
      explanation: "【國一上・存在句】練習 th 咬舌音的好句子，注意 three 不要唸成 tree 喔！"
    },
    {
      id: "s5",
      level: "國一",
      sentence: "My brother plays basketball every afternoon.",
      chinese: "我哥哥每天下午打籃球。",
      focusTip: "發音重點：plays 結尾 s 唸 /z/；basketball 重音在第一音節 bas-。",
      explanation: "【國一下・三單現在式】朗讀時別漏掉 plays 的字尾 /z/ 音。"
    },
    {
      id: "s6",
      level: "國一",
      sentence: "She usually eats breakfast at seven.",
      chinese: "她通常七點吃早餐。",
      focusTip: "發音重點：usually 唸 /ˈjuʒuəli/；eats 尾音 /ts/ 清楚；seven 的 v 輕咬下唇。",
      explanation: "【國一下・頻率副詞】usually 放在一般動詞 eats 前面，時間七點前用 at。"
    },
    {
      id: "s7",
      level: "國一",
      sentence: "Let's play baseball at the park today.",
      chinese: "我們今天一起去公園打棒球吧。",
      focusTip: "發音重點：Let's 尾音 /ts/；baseball 重音在 base-；park 捲舌 r 清楚。",
      explanation: "【國一上・祈使句】Let's + 原形動詞，用於邀約朋友一起活動！"
    },
    {
      id: "s8",
      level: "國一",
      sentence: "How much is this cute toy?",
      chinese: "這隻可愛的玩具多少錢？",
      focusTip: "發音重點：much 尾音 /tʃ/；cute 唸 /kjut/；Wh- 問句句尾語調自然下降。",
      explanation: "【國一下・問價錢】去逛寶可夢中心或日本商店時最實用的問價句！"
    },

    // 國二 (8)
    {
      id: "s9",
      level: "國二",
      sentence: "I visited my uncle in Taipei last weekend.",
      chinese: "我上週末去台北拜訪了我叔叔。",
      focusTip: "發音重點：visited 字尾 -ed 唸 /ɪd/（vi-si-ted 三音節）；last weekend 尾音清晰。",
      explanation: "【國二上・過去簡單式】動詞字尾是 t 或 d 加 -ed 時要唸出 /ɪd/。"
    },
    {
      id: "s10",
      level: "國二",
      sentence: "Summer is much hotter than spring in Taiwan.",
      chinese: "台灣的夏天比春天熱得多。",
      focusTip: "發音重點：much 語氣稍微加強；than 咬舌唸 /ðæn/；spring 注意 sp- 連音。",
      explanation: "【國二下・比較級】用 much 修飾比較級表示「……得多」。"
    },
    {
      id: "s11",
      level: "國二",
      sentence: "We are going to watch a baseball game tonight.",
      chinese: "我們今晚打算去看一場棒球比賽。",
      focusTip: "發音重點：watch 尾音 /tʃ/ 清楚；tonight 重音在第二音節。",
      explanation: "【國二下・未來式】be going to + 原形動詞，表達已經計畫好的活動。"
    },
    {
      id: "s12",
      level: "國二",
      sentence: "Reading English stories is fun and helpful.",
      chinese: "閱讀英文故事既有趣又有幫助。",
      focusTip: "發音重點：stories 複數字尾唸 /z/；helpful 重音在 help。",
      explanation: "【國二上・動名詞主詞】動名詞片語當主詞時視為單數，搭配動詞 is。"
    },
    {
      id: "s13",
      level: "國二",
      sentence: "Osaka is famous for its delicious street food.",
      chinese: "大阪以美味的街頭小吃聞名。",
      focusTip: "發音重點：famous 重音在 fa-；delicious 唸 /dɪˈlɪʃəs/；street 注意 str- 連音。",
      explanation: "【國二旅遊實用句】be famous for（以……聞名）是介紹城市特色必背片語！"
    },
    {
      id: "s14",
      level: "國二",
      sentence: "I was doing my homework when you called.",
      chinese: "你打電話來時，我正在寫作業。",
      focusTip: "發音重點：homework 重音在 home-；called 字尾 -ed 唸 /d/。",
      explanation: "【國二上・過去進行式＋when】描述過去某動作正在進行時，另一個動作突然發生。"
    },
    {
      id: "s15",
      level: "國二",
      sentence: "The deer in Nara Park bow politely for crackers.",
      chinese: "奈良公園的鹿會為了仙貝有禮貌地鞠躬。",
      focusTip: "發音重點：politely 重音在 -lite-；crackers 複數尾音 /z/。",
      explanation: "【國二下・情狀副詞】politely（有禮貌地）修飾動詞 bow（鞠躬）。"
    },
    {
      id: "s16",
      level: "國二",
      sentence: "Taking the Shinkansen to Kyoto is very fast.",
      chinese: "搭新幹線去京都非常快。",
      focusTip: "發音重點：Taking 重音在第一音節；very 的 v 咬下唇；fast 尾音 st 清楚。",
      explanation: "【國二上・動名詞當主詞】用 Taking... 當主詞介紹日本交通特色！"
    },
    // 康軒國一 L3-L4 模擬考卷補充口說句 (8題)
    {
      id: "s17",
      level: "國一",
      sentence: "Welcome to our house. Please come in.",
      chinese: "歡迎來到我們家，請進。",
      focusTip: "發音重點：Welcome 重音在 Wel-；Please 母音拉長 /pliz/；come in 可自然連音。",
      explanation: "【康軒國一 L3-L4 考卷】非常實用的接待客人禮貌用語！"
    },
    {
      id: "s18",
      level: "國一",
      sentence: "Watch out for the cars on the road.",
      chinese: "小心路上的車子。",
      focusTip: "發音重點：Watch 尾音 /tʃ/ 清楚；cars 複數尾音 /z/；road 母音唸 /o/。",
      explanation: "【康軒國一 L3-L4 考卷】片語 watch out for（小心……）是過馬路最常聽到的提醒句。"
    },
    {
      id: "s19",
      level: "國一",
      sentence: "Where is your sister? Is she in her room?",
      chinese: "你姐姐在哪裡？她在她的房間裡嗎？",
      focusTip: "發音重點：第一個 Wh- 問句語調下降，第二個 Yes/No 問句句尾 room 語調上揚。",
      explanation: "【康軒國一 L3-L4 考卷】同時練習兩種疑問句的自然語調變化！"
    },
    {
      id: "s20",
      level: "國一",
      sentence: "The park is in front of Jerry's house.",
      chinese: "公園在傑瑞家前面。",
      focusTip: "發音重點：front 母音唸 /ʌ/；front of 可自然連音；house 尾音 /s/ 清楚。",
      explanation: "【康軒國一 L3-L4 考卷】熟悉重要方位片語 in front of 的流暢朗讀。"
    },
    {
      id: "s21",
      level: "國一",
      sentence: "My cat Lucky is on the TV.",
      chinese: "我的貓 Lucky 在電視機上。",
      focusTip: "發音重點：cat 蝴蝶音 /æ/ 嘴巴張大；Lucky 重音在 Luck-；TV 兩字母清楚分開唸。",
      explanation: "【康軒國一 L3-L4 考卷】考卷翻譯原句，練習清楚唸出主詞與方位介系詞 on。"
    },
    {
      id: "s22",
      level: "國一",
      sentence: "I can't hear you. It's too noisy here.",
      chinese: "我聽不到你說話，這裡太吵了。",
      focusTip: "發音重點：can't 尾音 /t/ 輕點；hear 與 here 同音 /hɪr/；noisy 重音在第一音節。",
      explanation: "【康軒國一 L3-L4 考卷】練習分辨與自然唸出同音字 hear（聽見）與 here（這裡）。"
    },
    {
      id: "s23",
      level: "國一",
      sentence: "Mothers are the greatest people in the world.",
      chinese: "媽媽是世界上最偉大的人。",
      focusTip: "發音重點：Mothers 的 th 咬舌有聲 /ð/；greatest 重音在 great-；world 捲舌清楚。",
      explanation: "【康軒國一 L3-L4 考卷】溫暖感人的課本好句，注意 world 的捲舌與尾音 /ld/。"
    },
    {
      id: "s24",
      level: "國一",
      sentence: "The newspapers are on the table.",
      chinese: "報紙在桌子上。",
      focusTip: "發音重點：newspapers 重音在 news-，字尾 s 唸 /z/；table 尾音 l 輕頂上顎。",
      explanation: "【康軒國一 L3-L4 考卷】考卷造句原句，複數名詞 newspapers 搭配 are。"
    },
    // 國三會考核心口說句 (10題)
    {
      id: "s25",
      level: "國三",
      sentence: "I have lived in Taiwan since I was born.",
      chinese: "我從出生以來就一直住在台灣。",
      focusTip: "發音重點：lived 字尾 -ed 唸 /d/；since 尾音 /ns/ 清晰；born 捲舌清楚。",
      explanation: "【國三・現在完成式】since 引導過去時間點，表達從出生持續至今的狀態。"
    },
    {
      id: "s26",
      level: "國三",
      sentence: "Have you ever visited the night markets in Tainan?",
      chinese: "你曾經逛過台南的夜市嗎？",
      focusTip: "發音重點：visited 唸三音節 /ˈvɪzɪtɪd/；Yes/No 問句句尾 Tainan 語調微微上揚。",
      explanation: "【國三・現在完成式經驗】練習用 Have you ever + p.p. 詢問生活經驗。"
    },
    {
      id: "s27",
      level: "國三",
      sentence: "This bridge was built more than fifty years ago.",
      chinese: "這座橋是在五十多年前建造的。",
      focusTip: "發音重點：bridge 尾音 /dʒ/；built 尾音 t 輕點；fifty 重音在第一音節。",
      explanation: "【國三・過去被動語態】was built 表示過去被建造，more than 意為「超過」。"
    },
    {
      id: "s28",
      level: "國三",
      sentence: "The girl who won the prize is my classmate.",
      chinese: "贏得獎項的那個女孩是我的同學。",
      focusTip: "發音重點：won 唸 /wʌn/（與 one 同音）；prize 尾音 /z/ 振動聲帶。",
      explanation: "【國三・關係子句】who won the prize 修飾主詞 The girl，朗讀時可在 prize 後略作停頓。"
    },
    {
      id: "s29",
      level: "國三",
      sentence: "If it doesn't rain tomorrow, we will go hiking.",
      chinese: "如果明天不下雨，我們就去健行。",
      focusTip: "發音重點：doesn't 唸 /ˈdʌznt/；tomorrow 後稍微停頓再接主要子句。",
      explanation: "【國三・條件子句】If 條件句用現在式代替未來式，go hiking 表示「去健行」。"
    },
    {
      id: "s30",
      level: "國三",
      sentence: "Although the test was hard, I did my best.",
      chinese: "雖然這次考試很難，但我已經盡力了。",
      focusTip: "發音重點：Although 的 th 咬舌有聲 /ð/；best 尾音 st 清楚。",
      explanation: "【國三・讓步連接詞】do one's best 意為「盡全力」，會考作文與口說都超好用！"
    },
    {
      id: "s31",
      level: "國三",
      sentence: "Could you tell me how to get to the train station?",
      chinese: "請問你能告訴我怎麼去火車站嗎？",
      focusTip: "發音重點：Could you 可自然連音唸成 /ˈkʊdʒu/；禮貌問句語調輕揚。",
      explanation: "【國三・名詞片語】how to get to...（如何到達……）是出國問路必備句型！"
    },
    {
      id: "s32",
      level: "國三",
      sentence: "The coffee is too hot for me to drink right now.",
      chinese: "這杯咖啡對我來說太燙了，現在沒辦法喝。",
      focusTip: "發音重點：too 語氣稍微加重；hot 與 drink 尾音清晰收尾。",
      explanation: "【國三・too...to 句型】表達「太……而無法……」，口語中十分常見。"
    },
    {
      id: "s33",
      level: "國三",
      sentence: "I used to be afraid of speaking English in public.",
      chinese: "我以前很害怕在公開場合說英文。",
      focusTip: "發音重點：used to 連唸成 /ˈjustə/；afraid 重音在第二音節 -fraid。",
      explanation: "【國三・used to 句型】used to + V 表示過去曾經如此，be afraid of + V-ing 表示「害怕……」。"
    },
    {
      id: "s34",
      level: "國三",
      sentence: "Protecting the environment is everyone's responsibility.",
      chinese: "保護環境是每個人的責任。",
      focusTip: "發音重點：environment 重音在 -vi-；responsibility 重音在 -bil-，放慢唸清楚每個音節。",
      explanation: "【國三會考議題句】動名詞片語 Protecting the environment 當主詞，搭配單數動詞 is。"
    }
  ]
};
