"use strict";

(() => {
  const $ = (selector) => document.querySelector(selector);
  const sceneFrame = $("#sceneFrame");
  const sceneArt = $("#sceneArt");
  const portraitWrap = $("#portraitWrap");
  const speakerAvatar = $("#speakerAvatar");
  const speakerName = $("#speakerName");
  const speakerMood = $("#speakerMood");
  const statusTitle = $("#statusTitle");
  const statusDetail = $("#statusDetail");
  const practiceStatus = $("#practiceStatus");
  const micButton = $("#micButton");
  const micCaption = $("#micCaption");
  const startButton = $("#startButton");
  const textFallback = $("#textFallback");
  const offlineButton = $("#offlineButton");
  const retryButton = $("#retryButton");
  const textDialog = $("#textDialog");
  const textForm = $("#textForm");
  const textInput = $("#textInput");
  const subtitlePopover = $("#subtitlePopover");
  const subtitleEnglish = $("#subtitleEnglish");
  const subtitleChinese = $("#subtitleChinese");
  const peekButton = $("#peekButton");
  const soundToggle = $("#soundToggle");
  const toast = $("#toast");

  const scenes = {
    breakfast: {
      title: "A new day<br>at the table.",
      location: "SMITH FAMILY HOME",
      eyebrow: "MORNING · 7:18 AM",
      number: "01",
      intro: "A slow morning, a warm kitchen, and a family getting to know you.",
      hint: "A little conversation over breakfast.",
      art: breakfastArt,
      cast: ["mrs", "mr"],
      lines: [
        [
          line("mr", "The coffee smells extra good this morning.", "今天早上的咖啡闻起来格外香。", "smile"),
          line("mrs", "I made extra toast. Our guest had a long first day yesterday.", "我多烤了些吐司。我们的新家人昨天度过了漫长的一天。", "warm"),
          line("mrs", "How did you sleep? Was the room comfortable?", "你昨晚睡得怎么样？房间住得舒服吗？", "curious")
        ],
        [
          line("mr", "The morning news says it might rain later.", "早间新闻说，晚些时候可能会下雨。", "neutral"),
          line("mrs", "Then we should find your umbrella before school.", "那我们得在你上学前把雨伞找出来。", "smile"),
          line("mrs", "Did you sleep okay in your new room?", "你在新房间睡得还好吗？", "curious")
        ]
      ]
    },
    store: {
      title: "Your first<br>corner-store run.",
      location: "OAK STREET MARKET",
      eyebrow: "ON THE WAY · 7:42 AM",
      number: "02",
      intro: "The bell above the door jingles. The cashier looks up with a friendly smile.",
      hint: "A quick hello, then your order.",
      art: storeArt,
      cast: ["cashier"],
      lines: [
        [
          line("cashier", "Morning! A little chilly out there today, huh?", "早上好！今天外面有点冷，是吧？", "smile"),
          line("cashier", "We just made a fresh pot of coffee.", "我们刚煮好一壶新鲜咖啡。", "warm"),
          line("cashier", "What can I get started for you?", "想买点什么呢？", "curious")
        ],
        [
          line("cashier", "Hey there! Heading to school?", "你好呀！要去上学吗？", "smile"),
          line("cashier", "The blueberry muffins are still warm.", "蓝莓松饼还是热乎的。", "warm"),
          line("cashier", "Can I get you anything today?", "今天想买点什么？", "curious")
        ]
      ]
    },
    school: {
      title: "A passing<br>period hello.",
      location: "WESTRIDGE HIGH",
      eyebrow: "BETWEEN CLASSES · 10:16 AM",
      number: "03",
      intro: "Lockers slam down the hall. A classmate from English class spots you.",
      hint: "Keep it simple. A few words are enough.",
      art: schoolArt,
      cast: ["jake", "lily"],
      lines: [
        [
          line("jake", "Hey! You survived your first morning classes.", "嘿！你熬过了早上的第一节课。", "smile"),
          line("jake", "English class can feel like a lot at first.", "一开始英语课可能会让人觉得信息量很大。", "warm"),
          line("jake", "How's your day going so far?", "到现在为止，今天过得怎么样？", "curious")
        ],
        [
          line("lily", "My friend says we might have a quiz Friday.", "我朋友说我们周五可能有个小测验。", "surprised"),
          line("jake", "She says that every week.", "她每周都这么说。", "tease"),
          line("jake", "What class do you have next?", "你下一节是什么课？", "curious")
        ]
      ]
    },
    living: {
      title: "A soft landing<br>after school.",
      location: "SMITH FAMILY HOME",
      eyebrow: "AFTER SCHOOL · 4:35 PM",
      number: "04",
      intro: "The house smells like dinner. Jake pauses his game to make room on the couch.",
      hint: "Tell them one small thing about your day.",
      art: livingArt,
      cast: ["jake", "lily", "mr", "mrs"],
      lines: [
        [
          line("jake", "I saved you the good spot on the couch.", "我把沙发上最舒服的位置留给你了。", "smile"),
          line("lily", "He means the spot closest to the snacks.", "他的意思是离零食最近的位置。", "tease"),
          line("jake", "So, what was the best part of your day?", "那么，今天最开心的事是什么？", "curious")
        ],
        [
          line("mrs", "Dinner will be ready in about twenty minutes.", "晚饭大概二十分钟后就好。", "warm"),
          line("mr", "You look like you had a full day at school.", "你看起来在学校度过了充实的一天。", "smile"),
          line("mr", "Anything fun happen today?", "今天有什么有趣的事吗？", "curious")
        ]
      ]
    }
  };

  const people = {
    mr: { name: "Mr. Smith", mood: "Easygoing and warm", skin: "#bd8061", hair: "#4b342e", shirt: "#667a69", hairStyle: "short", pitch: 0.91, rate: 0.93, voiceIndex: 0 },
    mrs: { name: "Mrs. Smith", mood: "Warm and patient", skin: "#e1b18d", hair: "#5b4034", shirt: "#c78470", hairStyle: "bob", pitch: 1.08, rate: 0.86, voiceIndex: 1 },
    jake: { name: "Jake", mood: "Your laid-back host brother", skin: "#d49a75", hair: "#49352a", shirt: "#788ca0", hairStyle: "curly", pitch: 1.02, rate: 1, voiceIndex: 2 },
    lily: { name: "Lily", mood: "Curious and full of energy", skin: "#e8bb98", hair: "#614332", shirt: "#d78e9c", hairStyle: "long", pitch: 1.14, rate: 0.94, voiceIndex: 3 },
    cashier: { name: "Cashier", mood: "A friendly face from the neighborhood", skin: "#a96f54", hair: "#302d2a", shirt: "#477978", hairStyle: "short", pitch: 0.96, rate: 1, voiceIndex: 4 }
  };

  const defaultTranslations = new Map([
    ["I'm not sure I understood. Could you say that a little more slowly?", "我不太确定自己听懂了。你能稍微慢一点再说一遍吗？"],
    ["You can say, “I slept well.” Try telling me the whole sentence.", "你可以说：“我睡得很好。”试着把整句话说出来吧。"],
    ["A natural way to say that is, “I slept well.” How was the rest of your night?", "更自然的说法是：“I slept well（我睡得很好）。”你昨晚其他时间睡得怎么样？"],
    ["You can say, “I didn't sleep very well.” Want to try that?", "你可以说：“我睡得不太好。”想试着说说看吗？"],
    ["A natural way to say that is, “I didn't sleep very well.” Is there anything I can get you?", "更自然的说法是：“I didn't sleep very well（我睡得不太好）。”有什么我可以帮你拿的吗？"],
    ["You can say, “I'm still a little tired.” Try it with me.", "你可以说：“我还有一点累。”跟我一起试着说说吧。"],
    ["You can say, “Could I have a coffee, please?” That's a lovely way to order.", "你可以说：“请给我一杯咖啡好吗？”这是很礼貌的点单方式。"],
    ["You can say, “I had a good day.” What made it good?", "你可以说：“我今天过得不错。”是什么让今天变得不错呢？"],
    ["Nice! What else happened?", "说得好！后来还发生什么了？"],
    ["That sounds like a full day. What was one thing you enjoyed?", "听起来今天挺充实的。有什么让你觉得开心的事吗？"],
    ["Tell me a little more. I'm listening.", "再多告诉我一点吧。我在听呢。"],
    ["Try this: “I really like it.” We say “really like,” not “very like.”", "可以这样说：“I really like it（我真的很喜欢）。”英语里说“really like”，不说“very like”。"],
    ["We usually say, “I really like it.” Want to try that sentence?", "我们通常会说：“I really like it（我真的很喜欢）。”想试着说说这句话吗？"],
    ["You can say, “I'm excited about it.” How do you feel?", "你可以说：“我对此很期待。”你现在是什么感受？"]
  ]);

  const phrases = [
    { match: /睡得好|睡得不错|睡得很好/, en: "I slept well.", zh: "我睡得很好。" },
    { match: /睡不好|没睡好/, en: "I didn't sleep very well.", zh: "我睡得不太好。" },
    { match: /有点累|很累/, en: "I'm a little tired.", zh: "我有一点累。" },
    { match: /咖啡/, en: "Could I have a coffee, please?", zh: "请给我一杯咖啡好吗？" },
    { match: /早餐|吐司/, en: "I'd like some toast, please.", zh: "我想要一些吐司，谢谢。" },
    { match: /很好|不错/, en: "It was really good.", zh: "那真的很不错。" },
    { match: /不太懂|没听懂/, en: "I'm not sure I understood.", zh: "我不太确定自己听懂了。" }
  ];

  let selectedScene = "breakfast";
  let currentLine = null;
  let lastQuestion = null;
  let started = false;
  let soundEnabled = true;
  let recognition = null;
  let isRecognizing = false;
  let toastTimer = 0;
  let voiceList = [];
  let sessionNumber = 0;
  let replaySlowly = false;
  let dailySession = null;
  let offlineMode = false;
  let conversationHistory = [];
  let lastUserText = "";
  let pendingUserText = "";
  let isSending = false;
  let sequenceId = 0;
  let replyRequestId = 0;

  function line(speaker, en, zh, expression) {
    return { speaker, en, zh, expression };
  }

  function breakfastArt() {
    return `<svg viewBox="0 0 900 1100" preserveAspectRatio="xMidYMid slice" role="img" aria-label="温暖的寄宿家庭厨房插画">
      <defs>
        <linearGradient id="b-wall" x2="0" y2="1"><stop stop-color="#d8c8a9"/><stop offset="1" stop-color="#b9a789"/></linearGradient>
        <linearGradient id="b-window" x2="0" y2="1"><stop stop-color="#91b8bd"/><stop offset="1" stop-color="#d7d9bd"/></linearGradient>
        <linearGradient id="b-table" x2="0" y2="1"><stop stop-color="#9d7050"/><stop offset="1" stop-color="#694a38"/></linearGradient>
      </defs>
      <rect width="900" height="1100" fill="#9c8b73"/><rect width="900" height="775" fill="url(#b-wall)"/>
      <path d="M0 767h900v333H0z" fill="#8f775b"/><path d="M0 786h900" stroke="#dfc7a2" stroke-width="9" opacity=".5"/>
      <rect x="74" y="108" width="322" height="390" rx="7" fill="#785b46"/><rect x="91" y="126" width="288" height="352" fill="url(#b-window)"/>
      <path d="M235 126v352M91 303h288" stroke="#eee1c8" stroke-width="12"/>
      <circle cx="320" cy="198" r="44" fill="#ecd09b" opacity=".8"/><path d="M91 371q75-86 146-7t142-9v123H91z" fill="#8a9b79" opacity=".72"/>
      <path d="M61 105h350" stroke="#f0dfc3" stroke-width="15"/><path d="M67 499h337" stroke="#6b5140" stroke-width="12"/>
      <rect x="545" y="192" width="273" height="32" rx="4" fill="#72533d"/><rect x="563" y="222" width="17" height="199" fill="#765942"/><rect x="779" y="222" width="17" height="199" fill="#765942"/>
      <path d="M579 315h200" stroke="#d4b68e" stroke-width="8"/><path d="M598 282h45v30h-45z" fill="#a16f4d"/><path d="M660 269q22-23 42 0v44h-42z" fill="#7e8e70"/><circle cx="681" cy="263" r="15" fill="#819274"/>
      <rect x="0" y="555" width="900" height="62" fill="#9f7657"/><path d="M0 565h900" stroke="#c69872" stroke-width="7" opacity=".65"/>
      <rect x="0" y="635" width="900" height="130" fill="#d2bd9b" opacity=".45"/>
      <path d="M0 868Q447 827 900 871v229H0z" fill="url(#b-table)"/>
      <path d="M0 899q420-41 900 1" stroke="#bb8e6a" stroke-width="7" opacity=".55"/>
      <ellipse cx="451" cy="888" rx="231" ry="53" fill="#523b2e" opacity=".25"/>
      <ellipse cx="449" cy="852" rx="226" ry="54" fill="#ece3ce"/><ellipse cx="449" cy="846" rx="196" ry="38" fill="#faf4e5"/>
      <path d="M348 838q19-59 48-3 15-75 45-6 21-60 48 2 35-48 59 12" fill="#d6a56c"/>
      <circle cx="396" cy="843" r="11" fill="#6d8b57"/><circle cx="500" cy="844" r="10" fill="#a9684d"/>
      <path d="M632 820h92v59h-92z" fill="#d5d0c0"/><path d="M644 824h68v26h-68z" fill="#593e32"/><path d="M720 833q30-4 20 24-7 14-20 8" fill="none" stroke="#d5d0c0" stroke-width="10"/>
      <path d="M612 821h113" stroke="#f5eee0" stroke-width="6"/><path d="M201 816h61v10h-61z" fill="#bf7358"/><path d="M207 806h48v10h-48z" fill="#e2bb8b"/>
      <path d="M95 658v90m45-90v90" stroke="#b09a78" stroke-width="9"/><path d="M76 651h83" stroke="#b09a78" stroke-width="12"/>
      <circle cx="745" cy="504" r="75" fill="#d9c9a9" opacity=".8"/><path d="M708 511q39-28 75 0" fill="none" stroke="#738168" stroke-width="8"/><path d="M745 438v131" stroke="#8b8067" stroke-width="5"/>
      <path d="M36 578h827" stroke="#f2e5ce" stroke-width="4" opacity=".45"/>
    </svg>`;
  }

  function storeArt() {
    return `<svg viewBox="0 0 900 1100" preserveAspectRatio="xMidYMid slice" role="img" aria-label="街角便利店插画">
      <defs><linearGradient id="s-back" x2="0" y2="1"><stop stop-color="#e0cba5"/><stop offset="1" stop-color="#b79670"/></linearGradient><linearGradient id="s-glass" x2="0" y2="1"><stop stop-color="#a8c8c3"/><stop offset="1" stop-color="#e1d3ad"/></linearGradient></defs>
      <rect width="900" height="1100" fill="#9d8164"/><rect width="900" height="790" fill="url(#s-back)"/>
      <path d="M0 783h900v317H0z" fill="#837465"/><path d="M0 821h900v18H0z" fill="#d9c29d"/>
      <rect x="51" y="108" width="282" height="465" rx="9" fill="#51483e"/><rect x="65" y="122" width="254" height="435" fill="url(#s-glass)"/>
      <path d="M192 122v435" stroke="#f2e9d8" stroke-width="11"/><path d="M65 405q72-80 126-8t128-9v169H65z" fill="#9b9d76" opacity=".66"/>
      <path d="M65 501q79-39 254-8v64H65z" fill="#bd986d" opacity=".5"/>
      <rect x="30" y="76" width="330" height="48" rx="6" fill="#526f68"/><text x="195" y="108" fill="#f3ead9" text-anchor="middle" font-family="sans-serif" font-size="21" letter-spacing="5">OAK STREET</text>
      <rect x="391" y="166" width="456" height="410" rx="8" fill="#94704f"/><path d="M414 202h411v337H414z" fill="#e2d4b8"/>
      <path d="M414 307h411M414 416h411" stroke="#a27e5c" stroke-width="13"/>
      <g fill="#c98157"><rect x="439" y="231" width="42" height="62" rx="4"/><rect x="488" y="218" width="42" height="75" rx="4"/><rect x="541" y="239" width="42" height="54" rx="4"/><rect x="595" y="222" width="42" height="71" rx="4"/><rect x="652" y="233" width="42" height="60" rx="4"/><rect x="710" y="215" width="42" height="78" rx="4"/><rect x="766" y="234" width="40" height="59" rx="4"/></g>
      <g fill="#7c9b79"><rect x="440" y="332" width="53" height="67" rx="5"/><rect x="506" y="345" width="53" height="54" rx="5"/><rect x="572" y="325" width="53" height="74" rx="5"/><rect x="642" y="344" width="53" height="55" rx="5"/><rect x="713" y="328" width="53" height="71" rx="5"/></g>
      <g fill="#d7b85f"><rect x="439" y="444" width="43" height="77" rx="5"/><rect x="494" y="432" width="43" height="89" rx="5"/><rect x="551" y="449" width="43" height="72" rx="5"/><rect x="609" y="430" width="43" height="91" rx="5"/><rect x="669" y="448" width="43" height="73" rx="5"/><rect x="729" y="434" width="43" height="87" rx="5"/></g>
      <path d="M0 620h900" stroke="#f4e3c4" stroke-width="15"/><path d="M0 633h900" stroke="#7f5a43" stroke-width="23"/>
      <path d="M365 624h479v167H365z" fill="#806047"/><path d="M338 605h535v35H338z" fill="#c79b70"/>
      <rect x="550" y="642" width="136" height="117" fill="#bd8f68"/><path d="M573 642v117m89-117v117" stroke="#7d5d43" stroke-width="8"/>
      <rect x="90" y="678" width="217" height="104" rx="7" fill="#d9c5a1"/><path d="M112 690h170v18H112z" fill="#78928a"/><path d="M144 720h102v44H144z" fill="#e4d7bf"/>
      <path d="M0 877q453-32 900 0v223H0z" fill="#746250"/><path d="M0 909q455-28 900 0" stroke="#baa080" stroke-width="6"/>
      <ellipse cx="667" cy="873" rx="118" ry="31" fill="#523f31" opacity=".3"/><path d="M586 808h157v68H586z" fill="#eee7d9"/>
      <path d="M609 815h110v41H609z" fill="#d6cbb7"/><path d="M629 811q36-44 66 0" fill="#c48961"/>
      <path d="M629 788h43" stroke="#f0e2c8" stroke-width="5"/><path d="M644 773h14v19h-14z" fill="#704a34"/>
    </svg>`;
  }

  function schoolArt() {
    return `<svg viewBox="0 0 900 1100" preserveAspectRatio="xMidYMid slice" role="img" aria-label="美国高中走廊插画">
      <defs><linearGradient id="h-wall" x2="0" y2="1"><stop stop-color="#d8d1c2"/><stop offset="1" stop-color="#aaa89c"/></linearGradient><linearGradient id="h-floor" x2="0" y2="1"><stop stop-color="#a58a69"/><stop offset="1" stop-color="#604e43"/></linearGradient></defs>
      <rect width="900" height="1100" fill="url(#h-wall)"/><path d="M0 0h900v176H0z" fill="#d5d1c8"/>
      <path d="M0 174h900v22H0z" fill="#f2eadc"/><path d="M0 198h900v511H0z" fill="#c7c3b6"/>
      <path d="M0 709h900v391H0z" fill="url(#h-floor)"/><path d="M0 711h900" stroke="#e0d2b7" stroke-width="11"/>
      <path d="M40 232h390v444H40z" fill="#849394"/><path d="M57 249h356v405H57z" fill="#b5cbc3"/>
      <path d="M57 353h356M57 461h356M57 559h356" stroke="#7d8f8e" stroke-width="9"/><path d="M159 249v405m119-405v405" stroke="#7d8f8e" stroke-width="8"/>
      <path d="M57 249q81 53 131 0t108 0 117 0v80H57z" fill="#e2d8be" opacity=".56"/>
      <path d="M465 239h401v431H465z" fill="#8a5950"/><path d="M482 258h367v392H482z" fill="#b17a68"/>
      <g stroke="#754c45" stroke-width="6"><path d="M573 260v388M669 260v388M758 260v388"/><path d="M484 356h363M484 455h363M484 553h363"/></g>
      <g fill="#e2c7a4"><rect x="500" y="274" width="49" height="62" rx="8"/><rect x="598" y="274" width="48" height="62" rx="8"/><rect x="692" y="274" width="48" height="62" rx="8"/><rect x="787" y="274" width="47" height="62" rx="8"/></g>
      <g fill="#cead87"><rect x="500" y="370" width="49" height="65" rx="8"/><rect x="598" y="370" width="48" height="65" rx="8"/><rect x="692" y="370" width="48" height="65" rx="8"/><rect x="787" y="370" width="47" height="65" rx="8"/></g>
      <g fill="#ddc59e"><rect x="500" y="468" width="49" height="65" rx="8"/><rect x="598" y="468" width="48" height="65" rx="8"/><rect x="692" y="468" width="48" height="65" rx="8"/><rect x="787" y="468" width="47" height="65" rx="8"/></g>
      <rect x="559" y="88" width="259" height="89" rx="8" fill="#f1e8d5"/><path d="M583 112h211" stroke="#8f9a80" stroke-width="6"/><path d="M583 134h165" stroke="#b8aa91" stroke-width="5"/><text x="687" y="166" fill="#877967" text-anchor="middle" font-family="sans-serif" font-size="13" letter-spacing="4">WESTRIDGE HIGH</text>
      <path d="M0 785q430-120 900-38v26q-480-70-900 39z" fill="#d2bf9e" opacity=".55"/>
      <path d="M126 745v151m98-174v196m92-214v224" stroke="#594d42" stroke-width="7" opacity=".48"/>
      <path d="M612 750v153m99-167v182m94-188v195" stroke="#d6be9c" stroke-width="6" opacity=".45"/>
      <path d="M0 1031h900" stroke="#d8c8ad" stroke-width="6" opacity=".45"/>
    </svg>`;
  }

  function livingArt() {
    return `<svg viewBox="0 0 900 1100" preserveAspectRatio="xMidYMid slice" role="img" aria-label="温馨的寄宿家庭客厅插画">
      <defs><linearGradient id="l-wall" x2="0" y2="1"><stop stop-color="#bcae91"/><stop offset="1" stop-color="#94836c"/></linearGradient><linearGradient id="l-night" x2="0" y2="1"><stop stop-color="#5a7180"/><stop offset="1" stop-color="#bb9e7c"/></linearGradient></defs>
      <rect width="900" height="1100" fill="#8c7862"/><rect width="900" height="770" fill="url(#l-wall)"/>
      <path d="M0 772h900v328H0z" fill="#76624f"/><path d="M0 784h900" stroke="#d7c3a1" stroke-width="12"/>
      <rect x="73" y="110" width="286" height="309" rx="6" fill="#684d3e"/><rect x="88" y="125" width="256" height="279" fill="url(#l-night)"/>
      <path d="M88 288q45-89 95-9t72-11 89 8v128H88z" fill="#455b5d"/><circle cx="287" cy="184" r="24" fill="#e9c891" opacity=".82"/>
      <path d="M216 125v279M88 270h256" stroke="#e4d5ba" stroke-width="10"/><path d="M58 107h317" stroke="#e9dcc6" stroke-width="15"/>
      <rect x="504" y="125" width="292" height="197" rx="5" fill="#53473e"/><rect x="518" y="139" width="264" height="169" fill="#354447"/>
      <path d="M539 276q41-52 78-14t60-33 86 31v48H539z" fill="#617571"/><circle cx="726" cy="187" r="23" fill="#d8bb7e"/>
      <rect x="493" y="322" width="316" height="17" rx="7" fill="#73583f"/><path d="M519 341v72m270-72v72" stroke="#73583f" stroke-width="13"/>
      <path d="M700 374q31-56 57 0" fill="none" stroke="#ddc28f" stroke-width="9"/><path d="M729 361v54" stroke="#7d654a" stroke-width="7"/><path d="M686 413h89" stroke="#7d654a" stroke-width="9"/>
      <path d="M107 590h692v225H107z" fill="#56655c"/><path d="M84 553h733q32 0 32 31v135H52V584q0-31 32-31z" fill="#758477"/>
      <path d="M65 670h769v145H65z" fill="#65766b"/><path d="M116 711h242v82H116z" fill="#b1836b"/><path d="M394 711h244v82H394z" fill="#c6a579"/><path d="M671 711h103v82H671z" fill="#9d9278"/>
      <path d="M93 813v54m684-54v54" stroke="#4d4a3e" stroke-width="18"/>
      <path d="M330 846h269l51 92H276z" fill="#9a7656"/><path d="M304 937h370v17H304z" fill="#785c45"/>
      <rect x="389" y="796" width="153" height="94" rx="7" fill="#d7c9ab"/><rect x="401" y="808" width="129" height="68" rx="4" fill="#3c4847"/>
      <path d="M121 438v106" stroke="#534940" stroke-width="8"/><path d="M87 438h68" stroke="#dfc797" stroke-width="14"/><path d="M96 448 67 514m89-66 29 66" stroke="#dfc797" stroke-width="5"/>
      <path d="M50 548h182" stroke="#594c40" stroke-width="11"/>
      <ellipse cx="454" cy="992" rx="318" ry="50" fill="#483b31" opacity=".22"/><path d="M126 949q331-49 651 5" stroke="#c4a883" stroke-width="5" opacity=".35"/>
    </svg>`;
  }

  function portrait(personId, expression = "neutral", mini = false) {
    const person = people[personId];
    if (!person) return "";
    const hairExtra = {
      short: `<path d="M72 120q2-67 67-70 68 2 69 67l-10 30q-8-28-18-43-48 31-103 6l-7 31z" fill="${person.hair}"/>`,
      bob: `<path d="M63 122Q57 44 138 43q83 0 77 83v91l-29-12-9-81q-39 20-101 4l-3 91-25-10z" fill="${person.hair}"/><path d="M76 143q14 15 4 62" fill="none" stroke="#795544" stroke-width="8"/>`,
      curly: `<path d="M70 121q-8-68 58-73 75-7 83 63l-17 42-8-48q-49 20-101 4l-4 46-17-34z" fill="${person.hair}"/><g fill="${person.hair}"><circle cx="88" cy="67" r="17"/><circle cx="113" cy="52" r="18"/><circle cx="144" cy="49" r="19"/><circle cx="174" cy="61" r="17"/><circle cx="198" cy="82" r="15"/></g>`,
      long: `<path d="M66 128q-10-88 72-87 88 1 76 101l-12 177-31 29-8-184q-47 20-98 5l-4 164-29 5z" fill="${person.hair}"/><path d="M74 151q16 28 6 112m116-106q-12 62 3 114" fill="none" stroke="#795642" stroke-width="8"/>`
    }[person.hairStyle];
    const eyes = expression === "surprised"
      ? `<ellipse cx="111" cy="151" rx="5" ry="7" fill="#483630"/><ellipse cx="163" cy="151" rx="5" ry="7" fill="#483630"/>`
      : `<path d="M104 153q8-7 16 0m35 0q8-7 16 0" fill="none" stroke="#503c35" stroke-width="3.2" stroke-linecap="round"/><circle cx="112" cy="154" r="2.2" fill="#49352d"/><circle cx="164" cy="154" r="2.2" fill="#49352d"/>`;
    const brows = expression === "curious" || expression === "surprised"
      ? `<path d="m103 137 18-5m35 5 18-4" stroke="#50372e" stroke-width="3.5" stroke-linecap="round"/>`
      : "";
    let mouth = `<path class="mouth" d="M123 183q13 8 26 0" fill="none" stroke="#955e52" stroke-width="3" stroke-linecap="round"/>`;
    if (expression === "smile" || expression === "warm" || expression === "tease") mouth = `<path class="mouth" d="M119 179q17 19 34 0" fill="#fff5e9" stroke="#965f52" stroke-width="3" stroke-linecap="round"/>`;
    if (expression === "surprised") mouth = `<ellipse class="mouth" cx="138" cy="184" rx="5" ry="8" fill="#9a5d50"/>`;
    if (expression === "speaking") mouth = `<ellipse class="mouth" cx="138" cy="184" rx="10" ry="7" fill="#874f48"/>`;
    const torso = `<path d="M35 404q4-126 103-137 102 10 105 137v49H35z" fill="${person.shirt}"/><path d="M114 270q24 21 49 0l20 31-43 41-45-41z" fill="#f1ddc2" opacity=".9"/><path d="m137 342 2 111" stroke="rgba(255,255,255,.3)" stroke-width="3"/>`;
    const view = `<svg viewBox="0 0 276 460" role="img" aria-label="${person.name}的插画">
      <ellipse cx="139" cy="445" rx="97" ry="12" fill="#463a2e" opacity=".17"/>
      ${torso}
      <path d="M119 225h38v54q-20 20-38 0z" fill="${person.skin}"/>
      <ellipse cx="138" cy="151" rx="68" ry="81" fill="${person.skin}"/>
      ${hairExtra}
      <path d="M73 166q-15 0-13 18 2 16 17 14m121-32q16-1 14 17-2 16-17 15" fill="${person.skin}"/>
      ${brows}${eyes}
      <path d="M137 158q-3 15-6 23 5 5 11 1" fill="none" stroke="#a66d59" stroke-width="2.3" stroke-linecap="round"/>
      <ellipse cx="101" cy="173" rx="11" ry="6" fill="#d88f7a" opacity=".24"/><ellipse cx="174" cy="173" rx="11" ry="6" fill="#d88f7a" opacity=".24"/>
      ${mouth}
      <path d="M106 204q32 15 64 0" fill="none" stroke="#ae735f" stroke-width="1.5" opacity=".35"/>
      <path d="M42 402q-22 8-29 35m216-35q21 8 28 35" fill="none" stroke="${person.shirt}" stroke-width="18" stroke-linecap="round"/>
    </svg>`;
    if (mini) return view;
    return view;
  }

  function setStatus(title, detail, active = false) {
    statusTitle.textContent = title;
    statusDetail.textContent = detail;
    practiceStatus.classList.toggle("is-active", active);
  }

  function showToast(message) {
    toast.textContent = message;
    toast.classList.add("is-visible");
    window.clearTimeout(toastTimer);
    toastTimer = window.setTimeout(() => toast.classList.remove("is-visible"), 3200);
  }

  function formatDate() {
    const now = new Date();
    const options = { weekday: "short", month: "short", day: "numeric" };
    $("#datePill").textContent = now.toLocaleDateString("en-US", options).toUpperCase();
    $("#dayLabel").textContent = now.toLocaleDateString("en-US", { weekday: "long" }).toUpperCase() + " AT HOME";
  }

  function setSpeaker(personId, expression = "neutral") {
    const person = people[personId];
    speakerName.textContent = person.name;
    speakerMood.textContent = person.mood;
    speakerAvatar.innerHTML = portrait(personId, expression, true);
    portraitWrap.innerHTML = portrait(personId, expression);
  }

  function updateScene(sceneId, animateIntro = false) {
    if (started && sceneId !== selectedScene) {
      sequenceId += 1;
      replyRequestId += 1;
      isSending = false;
      conversationHistory = [];
      retryButton.hidden = true;
    }
    selectedScene = sceneId;
    const scene = scenes[sceneId];
    sceneFrame.className = "scene-frame scene-" + sceneId;
    sceneArt.innerHTML = scene.art();
    $("#sceneTitle").innerHTML = scene.title;
    $("#sceneLocation").textContent = scene.location;
    $("#sceneEyebrow").textContent = scene.eyebrow;
    $("#sceneNumber").textContent = scene.number;
    $("#sceneHint").textContent = scene.hint;
    const generatedScene = dailySession && dailySession.scenes[sceneId];
    $("#practiceIntro").textContent = generatedScene ? generatedScene.intro : scene.intro;
    document.querySelectorAll(".scene-choice").forEach((button) => {
      const active = button.dataset.scene === sceneId;
      button.classList.toggle("is-active", active);
      button.setAttribute("aria-pressed", String(active));
    });
    const first = scene.lines[0][0];
    setSpeaker(first.speaker, "neutral");
    currentLine = null;
    lastQuestion = scene.lines[0][scene.lines[0].length - 1];
    clearSubtitle();
    if (animateIntro && started) beginScene();
  }

  function clearSubtitle() {
    subtitlePopover.hidden = true;
    peekButton.setAttribute("aria-expanded", "false");
    peekButton.querySelector("span").textContent = "偷看字幕";
  }

  function setSubtitle(dialogue) {
    if (!dialogue) return;
    currentLine = dialogue;
    subtitleEnglish.textContent = dialogue.en;
    subtitleChinese.textContent = dialogue.zh;
    if (!subtitlePopover.hidden) {
      subtitleEnglish.textContent = dialogue.en;
      subtitleChinese.textContent = dialogue.zh;
    }
  }

  function speak(dialogue, options = {}) {
    if (!dialogue) return;
    setSubtitle(dialogue);
    const person = people[dialogue.speaker];
    setSpeaker(dialogue.speaker, options.expression || dialogue.expression || "speaking");
    portraitWrap.classList.add("is-speaking");
    portraitWrap.classList.remove("is-listening");
    setStatus(person.name + " is speaking", "Listen for the main idea. You can replay it.", true);
    if (!soundEnabled || !("speechSynthesis" in window)) {
      portraitWrap.classList.remove("is-speaking");
      setStatus("Your turn", "Take your time. Hold the button and speak.", false);
      micButton.disabled = !recognition;
      micCaption.textContent = recognition ? "按住说话" : "语音识别暂不可用";
      return;
    }
    window.speechSynthesis.cancel();
    const utterance = new SpeechSynthesisUtterance(dialogue.en);
    utterance.lang = "en-US";
    utterance.pitch = person.pitch;
    utterance.rate = (person.rate || 1) * (options.slow ? 0.78 : 1);
    if (voiceList.length) {
      const englishVoices = voiceList.filter((voice) => voice.lang.toLowerCase().startsWith("en-us"));
      const voices = englishVoices.length ? englishVoices : voiceList.filter((voice) => voice.lang.toLowerCase().startsWith("en"));
      if (voices.length) utterance.voice = voices[person.voiceIndex % voices.length];
    }
    utterance.onend = () => {
      portraitWrap.classList.remove("is-speaking");
      portraitWrap.classList.add("is-listening");
      setStatus("Your turn", "Take your time. Hold the button and speak.", false);
      micButton.disabled = !recognition;
      micCaption.textContent = recognition ? "按住说话" : "语音识别暂不可用";
    };
    utterance.onerror = (event) => {
      portraitWrap.classList.remove("is-speaking");
      if (event.error !== "canceled" && event.error !== "interrupted") {
        setStatus("语音播放出了点问题", "可以点重听，或检查手机的语音设置。", false);
        showToast("语音播放失败。请检查设备是否支持英文语音朗读。");
      }
    };
    window.speechSynthesis.speak(utterance);
  }

  function getLocalLinesForScene() {
    const choices = scenes[selectedScene].lines;
    const seed = new Date().getDate() + sessionNumber * 7 + selectedScene.length;
    return choices[seed % choices.length].slice();
  }

  function updateGeneratedDate(value) {
    const parsedDate = new Date(value + "T12:00:00");
    if (Number.isNaN(parsedDate.getTime())) return;
    $("#datePill").textContent = parsedDate.toLocaleDateString("en-US", {
      weekday: "short",
      month: "short",
      day: "numeric"
    }).toUpperCase();
  }

  async function requestApi(path, payload) {
    const controller = new AbortController();
    const timeout = window.setTimeout(() => controller.abort(), 55_000);
    try {
      const response = await fetch(path, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
        signal: controller.signal
      });
      let result;
      try {
        result = await response.json();
      } catch (error) {
        throw new Error("网页服务返回了无法读取的数据，请重启服务后重试。");
      }
      if (!response.ok) throw new Error(result.error || "请求失败，请重试。");
      return result;
    } catch (error) {
      if (error instanceof DOMException && error.name === "AbortError") {
        throw new Error("等待 AI 回复超时，请检查网络后重试。");
      }
      if (error instanceof TypeError) {
        throw new Error("连接不到本地网页服务。请在项目文件夹运行 node server.js，并从 http://localhost:8000 打开页面。");
      }
      throw error;
    } finally {
      window.clearTimeout(timeout);
    }
  }

  function validateDailySession(value) {
    if (!value || typeof value.date !== "string" || !value.scenes) {
      throw new Error("AI 返回的每日剧本格式不完整，请重新生成。");
    }
    for (const sceneId of Object.keys(scenes)) {
      const scene = value.scenes[sceneId];
      if (!scene || typeof scene.intro !== "string" || !Array.isArray(scene.lines) || scene.lines.length !== 3) {
        throw new Error("AI 没有生成完整的四段日常对话，请重新生成。");
      }
      for (const dialogue of scene.lines) {
        if (!dialogue || !people[dialogue.speaker] || typeof dialogue.en !== "string" || typeof dialogue.zh !== "string") {
          throw new Error("AI 生成的某句台词信息不完整，请重新生成。");
        }
      }
    }
  }

  function setStartButtonText(value) {
    startButton.querySelector("span").textContent = value;
  }

  async function beginDailySession() {
    startButton.disabled = true;
    window.speechSynthesis?.cancel();
    sequenceId += 1;
    replyRequestId += 1;
    isSending = false;
    micButton.disabled = true;
    offlineButton.hidden = true;
    retryButton.hidden = true;
    setStartButtonText("正在请 Smith 一家准备今天的故事…");
    setStatus("正在生成今天的随机剧本", "正在连接 DeepSeek，请稍候。", true);
    try {
      const session = await requestApi("/api/session", {});
      validateDailySession(session);
      dailySession = session;
      offlineMode = false;
      started = true;
      conversationHistory = [];
      updateGeneratedDate(session.date);
      setStartButtonText("再生成一份新的今日剧本");
      startButton.disabled = false;
      updateScene(selectedScene);
      beginScene();
    } catch (error) {
      started = false;
      startButton.disabled = false;
      setStartButtonText("重试连接 DeepSeek");
      offlineButton.hidden = false;
      setStatus("DeepSeek 暂时没有连上", error.message, false);
      showToast(error.message);
    }
  }

  function beginOfflineSession() {
    offlineMode = true;
    dailySession = null;
    started = true;
    conversationHistory = [];
    offlineButton.hidden = false;
    offlineButton.textContent = "切换到 DeepSeek 随机对话";
    retryButton.hidden = true;
    setStartButtonText("再练一遍本地示例");
    updateScene(selectedScene);
    beginScene();
  }

  function recordAssistantLine(dialogue) {
    const name = people[dialogue.speaker]?.name || "Host";
    conversationHistory.push({ role: "assistant", content: `${name}: ${dialogue.en}` });
    conversationHistory = conversationHistory.slice(-12);
  }

  function beginScene() {
    sequenceId += 1;
    replyRequestId += 1;
    isSending = false;
    const activeSequence = sequenceId;
    sessionNumber += 1;
    window.speechSynthesis?.cancel();
    const generatedScene = dailySession && dailySession.scenes[selectedScene];
    const lines = generatedScene ? generatedScene.lines : getLocalLinesForScene();
    lastQuestion = lines[lines.length - 1];
    setStatus(offlineMode ? "听听 Smith 一家聊两句" : "DeepSeek 为你生成了今天的新故事", "角色会先聊两句，然后自然地邀请你加入。", true);
    startButton.hidden = false;
    micButton.disabled = true;
    micCaption.textContent = "先听听他们怎么说";
    playSequence(lines, 0, activeSequence);
  }

  function playSequence(lines, index, activeSequence) {
    if (activeSequence !== sequenceId) return;
    if (index >= lines.length) {
      if (pendingUserText) {
        const text = pendingUserText;
        pendingUserText = "";
        window.setTimeout(() => handleUserText(text), 450);
      }
      return;
    }
    recordAssistantLine(lines[index]);
    speak(lines[index]);
    if (!soundEnabled || !("speechSynthesis" in window)) {
      if (index < lines.length - 1) {
        window.setTimeout(() => playSequence(lines, index + 1, activeSequence), 1600);
      }
      return;
    }
    const waitForSpeech = () => {
      if (window.speechSynthesis.speaking || window.speechSynthesis.pending) {
        window.setTimeout(waitForSpeech, 350);
        return;
      }
      if (activeSequence !== sequenceId) return;
      if (index < lines.length - 1) window.setTimeout(() => playSequence(lines, index + 1, activeSequence), 450);
    };
    window.setTimeout(waitForSpeech, 350);
  }

  function makeResponse(rawText) {
    const text = rawText.trim();
    const lower = text.toLowerCase();
    const speaker = lastQuestion?.speaker || "mrs";
    if (!text) return line(lastQuestion?.speaker || "mrs", "I didn't quite catch that. Want to try one more time?", "我刚才没太听清。要不要再试一次？", "warm");

    if (/\b(sorry|pardon|what did you say|say that again|repeat|slower|more slowly|too fast|slow down)\b/.test(lower)) {
      const simplePrompts = {
        breakfast: line(speaker, "I asked, “How did you sleep?” Did you rest okay?", "我刚才问：“你昨晚睡得怎么样？”休息得还好吗？", "warm"),
        store: line(speaker, "I asked, “What would you like?” You can say, “A coffee, please.”", "我刚才问：“你想要点什么？”你可以说：“请给我一杯咖啡。”", "warm"),
        school: line(speaker, "I asked, “How is your day going?” Is it good or hard?", "我刚才问：“你今天过得怎么样？”今天开心还是有点难？", "warm"),
        living: line(speaker, "I asked, “What was one good thing today?” Tell me one small thing.", "我刚才问：“今天有什么开心的事？”告诉我一件小事就好。", "warm")
      };
      return { ...(simplePrompts[selectedScene] || simplePrompts.breakfast), slow: true };
    }
    if (/\bhow do i say\b/.test(lower) || /怎么说|英文怎么说/.test(text)) {
      const knownPhrase = phrases.find((item) => item.match.test(text));
      if (knownPhrase) {
        return line("mrs", `You can say, “${knownPhrase.en}” Try saying it with me.`, `你可以说：“${knownPhrase.en}”（${knownPhrase.zh}）跟我一起试着说说吧。`, "warm");
      }
      return line("mrs", "Tell me the Chinese word or phrase, and I'll help you say it in simple English.", "告诉我那个中文词或短语，我会帮你用简单英语表达出来。", "warm");
    }
    if (/我睡得好|睡得不错/.test(text)) return line("mrs", "A natural way to say that is, “I slept well.” How was the rest of your night?", defaultTranslations.get("A natural way to say that is, “I slept well.” How was the rest of your night?"), "smile");
    if (/我睡不好|没睡好/.test(text)) return line("mrs", "A natural way to say that is, “I didn't sleep very well.” Is there anything I can get you?", defaultTranslations.get("A natural way to say that is, “I didn't sleep very well.” Is there anything I can get you?"), "warm");
    if (/\b(i very like|very like)\b/.test(lower)) {
      return line(speaker, "Try saying, “I really like it.” We usually say “really like,” not “very like.”", "可以试试说：“I really like it（我真的很喜欢）。”英语里说“really like”，不说“very like”。", "tease");
    }
    if (/\b(i like|i love|i had|i went|i am|i'm|yes|no|good|great|okay|ok|thanks|thank you|coffee|toast|school|game|class)\b/.test(lower) || /[\u4e00-\u9fff]/.test(text)) {
      const responses = [
        line(lastQuestion?.speaker || "mrs", "Nice! What else happened?", defaultTranslations.get("Nice! What else happened?"), "smile"),
        line(lastQuestion?.speaker || "jake", "That sounds like a full day. What was one thing you enjoyed?", defaultTranslations.get("That sounds like a full day. What was one thing you enjoyed?"), "warm"),
        line(lastQuestion?.speaker || "mrs", "Tell me a little more. I'm listening.", defaultTranslations.get("Tell me a little more. I'm listening."), "warm")
      ];
      return responses[sessionNumber % responses.length];
    }
    return line(lastQuestion?.speaker || "mrs", "That sounds interesting. Could you tell me a little more?", "听起来很有意思。你能再多告诉我一点吗？", "curious");
  }

  function isAskingForSlowerSpeech(text) {
    return /\b(slower|more slowly|too fast|slow down)\b/i.test(text);
  }

  function isAskingForRepetition(text) {
    return /\b(sorry|pardon|what did you say|say that again|repeat)\b/i.test(text);
  }

  async function handleUserText(text, retry = false) {
    if (!started) return;
    if (isSending) return;
    const activeReply = ++replyRequestId;
    portraitWrap.classList.remove("is-listening");
    isSending = true;
    micCaption.textContent = "正在整理你的回答…";
    micButton.disabled = true;
    lastUserText = text;
    if (!retry) {
      conversationHistory.push({ role: "user", content: text });
      conversationHistory = conversationHistory.slice(-12);
    }
    setStatus(offlineMode ? "我听到了" : "Smith 一家正在想怎么回应", "很好，试着再补充一小句也可以。", true);
    try {
      let response;
      if (offlineMode) {
        response = makeResponse(text);
      } else {
        const history = conversationHistory.slice(0, -1);
        response = await requestApi("/api/chat", {
          scene: selectedScene,
          character: lastQuestion?.speaker || "mrs",
          question: lastQuestion?.en || "",
          userText: text,
          history
        });
        if (activeReply !== replyRequestId) return;
        if (!response || !people[response.speaker] || typeof response.en !== "string" || typeof response.zh !== "string") {
          throw new Error("DeepSeek 返回的对话格式不完整，请重试。");
        }
      }
      if (activeReply !== replyRequestId) return;
      retryButton.hidden = true;
      recordAssistantLine(response);
      lastQuestion = response;
      isSending = false;
      replaySlowly = Boolean(response.slow) || isAskingForSlowerSpeech(text) || isAskingForRepetition(text);
      speak(response, { slow: replaySlowly, expression: response.expression });
    } catch (error) {
      if (activeReply !== replyRequestId) return;
      isSending = false;
      retryButton.hidden = false;
      micButton.disabled = !recognition;
      micCaption.textContent = recognition ? "按住说话" : "可以使用文字输入";
      setStatus("AI 暂时没有回复", error.message, false);
      showToast(error.message);
    }
  }

  function setupRecognition() {
    const Recognition = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (!Recognition) {
      textFallback.hidden = false;
      setStatus("当前浏览器不支持语音识别", "可换用 Chrome，或用下方文字输入练习。", false);
      micCaption.textContent = "语音识别暂不可用";
      return;
    }
    recognition = new Recognition();
    recognition.lang = "en-US";
    recognition.interimResults = false;
    recognition.maxAlternatives = 1;
    recognition.onstart = () => {
      isRecognizing = true;
      micButton.classList.add("is-recording");
      micButton.setAttribute("aria-label", "正在聆听，松开结束");
      micCaption.textContent = "正在聆听…松开结束";
      portraitWrap.classList.add("is-listening");
      setStatus("I'm listening", "Speak naturally. A short answer is perfect.", true);
    };
    recognition.onresult = (event) => {
      const result = event.results && event.results[0] && event.results[0][0];
      if (result && result.transcript) handleUserText(result.transcript);
    };
    recognition.onerror = (event) => {
      isRecognizing = false;
      micButton.classList.remove("is-recording");
      micButton.setAttribute("aria-label", "按住说话");
      if (event.error === "not-allowed" || event.error === "service-not-allowed") {
        setStatus("麦克风权限未开启", "请在浏览器设置中允许麦克风，再试一次。", false);
        showToast("需要允许麦克风权限才能进行语音练习。");
      } else if (event.error !== "no-speech" && event.error !== "aborted") {
        setStatus("语音识别暂时不可用", "检查网络和麦克风后，再试一次。", false);
        showToast("浏览器语音识别暂时不可用。");
      } else if (event.error === "no-speech") {
        setStatus("没有听到声音", "按住麦克风后再说一次。", false);
      }
    };
    recognition.onend = () => {
      isRecognizing = false;
      micButton.classList.remove("is-recording");
      micButton.setAttribute("aria-label", "按住说话");
      if (started && !isSending && !window.speechSynthesis.speaking) {
        micButton.disabled = false;
        micCaption.textContent = "按住说话";
      }
    };
  }

  function startListening(event) {
    if (event) event.preventDefault();
    if (!recognition || !started || isRecognizing) return;
    window.speechSynthesis?.cancel();
    portraitWrap.classList.remove("is-speaking");
    try {
      recognition.start();
    } catch (error) {
      if (!(error instanceof DOMException) || error.name !== "InvalidStateError") {
        setStatus("无法启动语音识别", "请检查浏览器是否允许麦克风访问。", false);
        showToast("无法启动麦克风。请检查权限后重试。");
      }
    }
  }

  function stopListening(event) {
    if (event) event.preventDefault();
    if (recognition && isRecognizing) recognition.stop();
  }

  function setSoundEnabled(enabled) {
    soundEnabled = enabled;
    soundToggle.classList.toggle("is-muted", !enabled);
    soundToggle.setAttribute("aria-label", enabled ? "关闭语音" : "开启语音");
    if (!enabled) window.speechSynthesis?.cancel();
    if (enabled && currentLine && started) speak(currentLine);
  }

  function initVoiceList() {
    if (!("speechSynthesis" in window)) {
      soundToggle.disabled = true;
      showToast("此设备不支持语音朗读，文字字幕仍可使用。");
      return;
    }
    voiceList = window.speechSynthesis.getVoices();
    window.speechSynthesis.onvoiceschanged = () => {
      voiceList = window.speechSynthesis.getVoices();
    };
  }

  function initialize() {
    formatDate();
    updateScene(selectedScene);
    setupRecognition();
    initVoiceList();
    document.querySelectorAll(".scene-choice").forEach((button) => {
      button.addEventListener("click", () => {
        const sceneId = button.dataset.scene;
        if (!sceneId || !scenes[sceneId]) return;
        if (started) window.speechSynthesis?.cancel();
        updateScene(sceneId, started);
      });
    });
    startButton.addEventListener("click", () => {
      if (offlineMode) {
        beginOfflineSession();
        return;
      }
      beginDailySession();
    });
    offlineButton.addEventListener("click", () => {
      if (offlineMode) beginDailySession();
      else beginOfflineSession();
    });
    retryButton.addEventListener("click", () => {
      if (lastUserText) handleUserText(lastUserText, true);
    });
    micButton.addEventListener("pointerdown", startListening);
    micButton.addEventListener("pointerup", stopListening);
    micButton.addEventListener("pointercancel", stopListening);
    micButton.addEventListener("lostpointercapture", stopListening);
    micButton.addEventListener("keydown", (event) => {
      if (event.code === "Space" || event.code === "Enter") startListening(event);
    });
    micButton.addEventListener("keyup", (event) => {
      if (event.code === "Space" || event.code === "Enter") stopListening(event);
    });
    micButton.addEventListener("contextmenu", (event) => event.preventDefault());
    $("#replayButton").addEventListener("click", () => {
      if (!currentLine) {
        showToast("开始练习后，这里可以重听刚才的话。");
        return;
      }
      speak(currentLine, { slow: replaySlowly });
    });
    peekButton.addEventListener("click", () => {
      const willOpen = subtitlePopover.hidden;
      if (!currentLine) {
        showToast("角色开口后，这里会显示刚才那句话的字幕。");
        return;
      }
      subtitlePopover.hidden = !willOpen;
      peekButton.setAttribute("aria-expanded", String(willOpen));
      peekButton.querySelector("span").textContent = willOpen ? "收起字幕" : "偷看字幕";
    });
    $("#closeSubtitle").addEventListener("click", clearSubtitle);
    soundToggle.addEventListener("click", () => setSoundEnabled(!soundEnabled));
    textFallback.addEventListener("click", () => {
      if (typeof textDialog.showModal === "function") textDialog.showModal();
      else textDialog.setAttribute("open", "");
      window.setTimeout(() => textInput.focus(), 50);
    });
    textForm.addEventListener("submit", (event) => {
      event.preventDefault();
      const text = textInput.value.trim();
      if (!text) return;
      if (!started) {
        pendingUserText = text;
        if (offlineMode) beginScene();
        else beginDailySession();
        textInput.value = "";
        textDialog.close();
        return;
      }
      handleUserText(text);
      textInput.value = "";
      textDialog.close();
    });
    fetch("/api/health")
      .then((response) => response.ok ? response.json() : null)
      .then((health) => {
        if (!health) return;
        if (health.ready) {
          setStatus("DeepSeek 已连接", `今天的剧本和角色对话由 ${health.model} 生成。`, false);
        } else {
          setStatus("等待配置 DeepSeek", "配置 API 密钥后，就能生成每日随机故事。", false);
          offlineButton.hidden = false;
        }
      })
      .catch(() => {
        setStatus("本地示例已准备好", "启动服务并配置 DeepSeek 后，可体验 AI 随机对话。", false);
        offlineButton.hidden = false;
      });
    if ("serviceWorker" in navigator && location.protocol.startsWith("http")) {
      navigator.serviceWorker.register("./service-worker.js").catch(() => {
        showToast("离线缓存暂不可用，但网页仍可正常练习。");
      });
    }
  }

  initialize();
})();
