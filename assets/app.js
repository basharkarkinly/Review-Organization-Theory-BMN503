/* ============================================================
   BMN503 — نظرية المنظمة — محرك المنصة التفاعلي
   مبني على أساس محرك BMN401، معدّل ليكون:
   - بلا نظام قفل/فتح أو نسبة نجاح: كل الفصول متاحة دومًا
   - فيه زر "إعادة تعيين/المحاولة" واضح بكل تمرين
   - فيه سايدبار ثابت يتولّد تلقائيًا بكل صفحة
   - فيه مكوّن جديد لعرض "الحالة العملية" كسؤال قرار قصير
   تصميم: Bashar Karkinly لقناة Support Channel
   ============================================================ */

/* ---------- تعريف الفصول (تستخدم بالسايدبار والصفحة الرئيسية) ---------- */
const CHAPTERS = [
  {num:1,  key:"ch1",  title:"مقدمة في نظرية المنظمة"},
  {num:2,  key:"ch2",  title:"المداخل الأساسية في دراسة نظرية المنظمة"},
  {num:3,  key:"ch3",  title:"فاعلية المنظمة وأبعاد الهيكل التنظيمي"},
  {num:4,  key:"ch4",  title:"استراتيجية المنظمة"},
  {num:5,  key:"ch5",  title:"بيئة المنظمة وأصحاب المصالح"},
  {num:6,  key:"ch6",  title:"التكنولوجيا"},
  {num:7,  key:"ch7",  title:"حجم المنظمة والصراع على السلطة والنفوذ"},
  {num:8,  key:"ch8",  title:"آليات التنسيق والأجزاء الأساسية في المنظمة"},
  {num:9,  key:"ch9",  title:"تصميم الهيكل التنظيمي"},
  {num:10, key:"ch10", title:"تصميم المنظمة"},
];

/* ---------- أدوات مساعدة ---------- */
function shuffle(arr){
  const a = arr.slice();
  for(let i = a.length - 1; i > 0; i--){
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

function normalizeArabic(str){
  return (str || "")
    .toString().trim().toLowerCase()
    .replace(/[\u064B-\u0652]/g, "")
    .replace(/[إأآا]/g, "ا")
    .replace(/ى/g, "ي")
    .replace(/ة/g, "ه")
    .replace(/\s+/g, " ");
}

function fillAnswerMatches(userAnswer, acceptable){
  const u = normalizeArabic(userAnswer);
  if(!u) return false;
  return acceptable.some(acc => {
    const a = normalizeArabic(acc);
    return u === a || u.includes(a) || a.includes(u);
  });
}

/* ============================================================
   السايدبار — يتولّد تلقائيًا بكل صفحة عبر عنصر <div id="app-sidebar">
   ونحدد الفصل الفعّال عبر data-active بالـ body
   ============================================================ */
function renderSidebar(){
  const mount = document.getElementById("app-sidebar");
  if(!mount) return;
  const active = document.body.getAttribute("data-active") || "";
  const base = mount.getAttribute("data-base") || ""; // "" لو داخل pages/، "pages/" لو بال index

  const items = CHAPTERS.map(ch => `
    <a href="${base}pages/chapter-${ch.num}-lesson.html" class="side-link ${active===ch.key ? "active" : ""}">
      <span class="side-num">${ch.num}</span><span class="side-title">${ch.title}</span>
    </a>`).join("");

  mount.innerHTML = `
    <div class="side-inner">
      <div class="side-inner-head">
        <div class="side-group-label" style="margin:0;">فصول المقرر</div>
        <button class="side-close-btn" id="sidebar-close" aria-label="إغلاق القائمة">✕</button>
      </div>
      ${items}
      <div class="side-sep"></div>
      <a href="${base}pages/final-exam.html" class="side-link ${active==="finalexam" ? "active" : ""}">
        <span class="side-num">📝</span><span class="side-title">الامتحان الشامل + أسئلة جديدة</span>
      </a>
      <a href="${base}pages/quick-reference.html" class="side-link ${active==="quickref" ? "active" : ""}">
        <span class="side-num">⚡</span><span class="side-title">دراسة سريعة + لعبة المفكرين</span>
      </a>
      <a href="${base}pages/sitemap.html" class="side-link ${active==="sitemap" ? "active" : ""}">
        <span class="side-num">🗺️</span><span class="side-title">خريطة الموقع</span>
      </a>
      <a href="${base}index.html" class="side-link ${active==="home" ? "active" : ""}">
        <span class="side-num">🏠</span><span class="side-title">الصفحة الرئيسية</span>
      </a>
      <div class="side-disclaimer">
        ⚠️ هاي منصة <b>مراجعة وتدريب</b> فقط، ومو بديل عن دراسة الملخص والمقرر الأصلي كاملاً.
      </div>
    </div>
  `;

  // خلفية داكنة تظهر خلف القائمة على الموبايل وتسكرها عند الضغط عليها
  let backdrop = document.getElementById("sidebar-backdrop");
  if(!backdrop){
    backdrop = document.createElement("div");
    backdrop.id = "sidebar-backdrop";
    backdrop.className = "sidebar-backdrop";
    document.body.appendChild(backdrop);
  }

  function openSidebar(){
    mount.classList.add("open");
    backdrop.classList.add("open");
    document.body.style.overflow = "hidden";
  }
  function closeSidebar(){
    mount.classList.remove("open");
    backdrop.classList.remove("open");
    document.body.style.overflow = "";
  }

  const toggle = document.getElementById("sidebar-toggle");
  if(toggle) toggle.addEventListener("click", () => {
    mount.classList.contains("open") ? closeSidebar() : openSidebar();
  });

  const closeBtn = document.getElementById("sidebar-close");
  if(closeBtn) closeBtn.addEventListener("click", closeSidebar);

  backdrop.addEventListener("click", closeSidebar);

  // إغلاق تلقائي عند الضغط على أي رابط بالقائمة (على الموبايل)
  mount.querySelectorAll(".side-link").forEach(link => {
    link.addEventListener("click", () => { if(window.innerWidth <= 900) closeSidebar(); });
  });

  // لو المستخدم كبّر الشاشة فوق حد الموبايل، نتأكد القائمة ما ضلت "مفتوحة" بحالة غريبة
  window.addEventListener("resize", () => {
    if(window.innerWidth > 900) closeSidebar();
  });
}

/* ============================================================
   محرك الأسئلة (تدريب حر دائمًا — بلا قفل، بلا نسبة نجاح)
   ============================================================ */
function renderQuiz(containerId, pool, opts){
  opts = opts || {};
  const container = document.getElementById(containerId);
  let questions = shuffle(pool);
  let answered = 0;
  let correctCount = 0;

  container.innerHTML = "";

  const metaBar = document.createElement("div");
  metaBar.className = "quiz-meta";
  metaBar.innerHTML = `
    <span>جاوبت على <b id="qz-answered">0</b> من <b>${questions.length}</b></span>
    <div class="progress-bar-track"><div class="progress-bar-fill" id="qz-bar"></div></div>
    <button class="btn btn-ghost btn-reset" id="qz-reset">🔄 إعادة تعيين وجرّب من جديد</button>
  `;
  container.appendChild(metaBar);

  const summaryBar = document.createElement("div");
  summaryBar.className = "quiz-summary";
  summaryBar.style.display = "none";
  container.appendChild(summaryBar);

  const list = document.createElement("div");
  container.appendChild(list);

  function build(){
    list.innerHTML = "";
    answered = 0; correctCount = 0;
    summaryBar.style.display = "none";
    document.getElementById("qz-answered").textContent = "0";
    document.getElementById("qz-bar").style.width = "0%";
    questions.forEach((q, idx) => {
      list.appendChild(buildQuestionCard(q, idx, onAnswered));
    });
  }

  function onAnswered(isCorrect){
    answered += 1;
    if(isCorrect) correctCount += 1;
    document.getElementById("qz-answered").textContent = answered;
    document.getElementById("qz-bar").style.width = (answered / questions.length * 100) + "%";
    if(answered === questions.length){
      const pct = Math.round((correctCount/questions.length)*100);
      summaryBar.style.display = "block";
      summaryBar.innerHTML = `
        <b>خلصت هالمجموعة!</b> جاوبت صح على ${correctCount} من ${questions.length} (${pct}%).
        هاي بس أداة مراجعة ذاتية — جرّب ترجع تقرا النقاط يلي غلطت فيها من الدرس، وأعد المحاولة قد ما بدك. 🔄
      `;
    }
  }

  document.getElementById("qz-reset").addEventListener("click", () => {
    questions = shuffle(pool);
    build();
  });

  build();
}

function buildQuestionCard(q, idx, onAnswered){
  const card = document.createElement("div");
  card.className = "question-card";

  const tagMap = {mcq:"اختيار من متعدد", tf:"صح / خطأ", fill:"إكمال الفراغ", match2:"ربط سريع"};
  const tagLabel = tagMap[q.type] || "سؤال";
  const tagClass = q.type || "mcq";

  card.innerHTML = `
    <span class="q-tag ${tagClass}">${tagLabel} · سؤال ${idx + 1}</span>
    <p class="q-text">${q.question}</p>
  `;

  const feedback = document.createElement("div");
  feedback.className = "feedback";

  if(q.type === "mcq"){
    const list = document.createElement("div");
    list.className = "opt-list";
    const shuffledOptions = shuffle(q.options.map((opt,i)=>({opt, isCorrect: i===q.answerIndex})));
    shuffledOptions.forEach((o) => {
      const el = document.createElement("label");
      el.className = "opt";
      el.innerHTML = `<input type="radio" name="q-${idx}-${Math.random()}"> <span>${o.opt}</span>`;
      el.addEventListener("click", () => {
        if(el.classList.contains("locked-answer")) return;
        Array.from(list.children).forEach(c => c.classList.add("locked-answer"));
        el.classList.add("selected", o.isCorrect ? "correct" : "wrong");
        if(!o.isCorrect){
          const correctEl = Array.from(list.children).find((c,i2)=> shuffledOptions[i2].isCorrect);
          if(correctEl) correctEl.classList.add("correct");
        }
        showFeedback(feedback, o.isCorrect, q.explanation, q.ref);
        onAnswered(o.isCorrect);
      });
      list.appendChild(el);
    });
    card.appendChild(list);
  }

  if(q.type === "tf"){
    const list = document.createElement("div");
    list.className = "opt-list";
    ["صح", "خطأ"].forEach((label, i) => {
      const boolVal = i === 0;
      const el = document.createElement("label");
      el.className = "opt";
      el.innerHTML = `<input type="radio" name="tf-${idx}-${Math.random()}"> <span>${label}</span>`;
      el.addEventListener("click", () => {
        if(el.classList.contains("locked-answer")) return;
        Array.from(list.children).forEach(c => c.classList.add("locked-answer"));
        const isCorrect = boolVal === q.answer;
        el.classList.add("selected", isCorrect ? "correct" : "wrong");
        const correctIdx = q.answer ? 0 : 1;
        list.children[correctIdx].classList.add("correct");
        showFeedback(feedback, isCorrect, q.explanation, q.ref);
        onAnswered(isCorrect);
      });
      list.appendChild(el);
    });
    card.appendChild(list);
  }

  if(q.type === "fill"){
    const input = document.createElement("input");
    input.type = "text";
    input.className = "fill-input";
    input.placeholder = "اكتب إجابتك هون...";
    const btn = document.createElement("button");
    btn.className = "check-btn";
    btn.textContent = "تحقق من إجابتي";
    btn.addEventListener("click", () => {
      if(btn.disabled) return;
      const isCorrect = fillAnswerMatches(input.value, q.acceptable);
      input.classList.add(isCorrect ? "correct" : "wrong");
      input.disabled = true;
      btn.disabled = true;
      showFeedback(feedback, isCorrect, q.explanation, q.ref, isCorrect ? null : q.acceptable[0]);
      onAnswered(isCorrect);
    });
    card.appendChild(input);
    card.appendChild(btn);
  }

  card.appendChild(feedback);
  return card;
}

function showFeedback(el, isCorrect, explanation, ref, correctHint){
  el.classList.add("show", isCorrect ? "ok" : "no");
  const icon = isCorrect ? "✓" : "✕";
  const lead = isCorrect ? "صحيح!" : "مو هيك بالضبط.";
  const hint = correctHint ? ` الإجابة المتوقعة: «${correctHint}».` : "";
  const refLink = (ref && ref.url)
    ? `<a class="review-link" href="${ref.url}">📍 راجع الموضوع: ${ref.label || "افتح الصفحة"}</a>`
    : "";
  el.innerHTML = `<span>${icon}</span><span class="fb-body"><b>${lead}</b> ${explanation || ""}${hint}${refLink}</span>`;
}

/* ---------- لعبة المطابقة (وصل) ---------- */
function renderMatchGame(containerId, pairs){
  const container = document.getElementById(containerId);
  buildMatchRound(container, containerId, pairs);
}

function buildMatchRound(container, containerId, pairs){
  const left = shuffle(pairs.map((p,i)=>({...p, id:i})));
  const right = shuffle(pairs.map((p,i)=>({...p, id:i})));
  let selectedLeft = null, selectedRight = null, matchedCount = 0;

  container.innerHTML = `
    <div class="match-wrap">
      <div class="match-col"><h4>${pairs.leftLabel || "الاسم"}</h4><div id="${containerId}-left"></div></div>
      <div class="match-col"><h4>${pairs.rightLabel || "الفكرة"}</h4><div id="${containerId}-right"></div></div>
    </div>
    <div class="match-status" id="${containerId}-status">0 من ${pairs.length} تطابقات صحيحة</div>
  `;
  const leftEl = document.getElementById(`${containerId}-left`);
  const rightEl = document.getElementById(`${containerId}-right`);
  const statusEl = document.getElementById(`${containerId}-status`);

  left.forEach(item => {
    const el = document.createElement("div");
    el.className = "match-item";
    el.textContent = item.left;
    el.addEventListener("click", () => {
      if(el.classList.contains("matched")) return;
      if(el.classList.contains("wrong")){ clearWrongs(); return; }
      if(el.classList.contains("selected")){ el.classList.remove("selected"); selectedLeft = null; return; }
      clearWrongs();
      Array.from(leftEl.children).forEach(c => c.classList.remove("selected"));
      el.classList.add("selected");
      selectedLeft = { id: item.id, el };
      tryMatch();
    });
    leftEl.appendChild(el);
  });

  right.forEach(item => {
    const el = document.createElement("div");
    el.className = "match-item";
    el.textContent = item.right;
    el.addEventListener("click", () => {
      if(el.classList.contains("matched")) return;
      if(el.classList.contains("wrong")){ clearWrongs(); return; }
      if(el.classList.contains("selected")){ el.classList.remove("selected"); selectedRight = null; return; }
      clearWrongs();
      Array.from(rightEl.children).forEach(c => c.classList.remove("selected"));
      el.classList.add("selected");
      selectedRight = { id: item.id, el };
      tryMatch();
    });
    rightEl.appendChild(el);
  });

  function clearWrongs(){
    Array.from(leftEl.children).forEach(c => c.classList.remove("wrong", "shake"));
    Array.from(rightEl.children).forEach(c => c.classList.remove("wrong", "shake"));
  }

  function tryMatch(){
    if(!selectedLeft || !selectedRight) return;
    if(selectedLeft.id === selectedRight.id){
      selectedLeft.el.classList.remove("selected");
      selectedRight.el.classList.remove("selected");
      selectedLeft.el.classList.add("matched");
      selectedRight.el.classList.add("matched");
      matchedCount++;
      [selectedLeft.el, selectedRight.el].forEach(e => {
        const num = document.createElement("span");
        num.className = "match-number";
        num.textContent = matchedCount;
        e.appendChild(num);
      });
      statusEl.textContent = `${matchedCount} من ${pairs.length} تطابقات صحيحة`;
      if(matchedCount === pairs.length){
        statusEl.innerHTML = `🎉 خلصت كل التطابقات صح! (${pairs.length}/${pairs.length})
          <br><button class="btn btn-teal replay-btn" style="margin-top:12px;">🔄 العب من جديد</button>`;
        statusEl.querySelector(".replay-btn").addEventListener("click", () => {
          buildMatchRound(container, containerId, pairs);
        });
        launchConfetti();
      }
    } else {
      selectedLeft.el.classList.remove("selected");
      selectedRight.el.classList.remove("selected");
      selectedLeft.el.classList.add("wrong", "shake");
      selectedRight.el.classList.add("wrong", "shake");
    }
    selectedLeft = null; selectedRight = null;
  }
}

/* ---------- Flashcards ---------- */
function renderFlashcards(containerId, cards){
  const container = document.getElementById(containerId);
  container.innerHTML = `<div class="flash-grid">${cards.map((c,i) => `
    <div class="flash-card" id="${containerId}-c${i}">
      <div class="flash-inner">
        <div class="flash-face flash-front">${c.front}</div>
        <div class="flash-face flash-back">${c.back}</div>
      </div>
    </div>
  `).join("")}</div>`;
  cards.forEach((c,i) => {
    document.getElementById(`${containerId}-c${i}`).addEventListener("click", function(){
      this.classList.toggle("flipped");
    });
  });
}

/* ---------- الحالة العملية: سيناريو قصير + سؤال قرار ---------- */
function renderCaseStudy(containerId, caseObj){
  const container = document.getElementById(containerId);
  container.innerHTML = `
    <div class="case-card">
      <span class="case-tag">📌 حالة عملية</span>
      <h4>${caseObj.title}</h4>
      <p class="case-scenario">${caseObj.scenario}</p>
      <p class="case-question"><b>${caseObj.question}</b></p>
      <div class="opt-list" id="${containerId}-opts"></div>
      <div class="feedback" id="${containerId}-fb"></div>
    </div>
  `;
  const optsEl = document.getElementById(`${containerId}-opts`);
  const fb = document.getElementById(`${containerId}-fb`);
  const shuffledOptions = shuffle(caseObj.options.map((opt,i)=>({opt, isCorrect: i===caseObj.answerIndex})));
  shuffledOptions.forEach((o) => {
    const el = document.createElement("label");
    el.className = "opt";
    el.innerHTML = `<input type="radio" name="${containerId}-case"> <span>${o.opt}</span>`;
    el.addEventListener("click", () => {
      if(el.classList.contains("locked-answer")) return;
      Array.from(optsEl.children).forEach(c => c.classList.add("locked-answer"));
      el.classList.add("selected", o.isCorrect ? "correct" : "wrong");
      if(!o.isCorrect){
        const correctEl = Array.from(optsEl.children).find((c,i2)=> shuffledOptions[i2].isCorrect);
        if(correctEl) correctEl.classList.add("correct");
      }
      showFeedback(fb, o.isCorrect, caseObj.explanation, null);
    });
    optsEl.appendChild(el);
  });
  const resetBtn = document.createElement("button");
  resetBtn.className = "btn btn-ghost btn-reset";
  resetBtn.style.marginTop = "14px";
  resetBtn.textContent = "🔄 جرّب الحالة من جديد";
  resetBtn.addEventListener("click", () => renderCaseStudy(containerId, caseObj));
  container.querySelector(".case-card").appendChild(resetBtn);
}

/* ---------- كونفيتي بسيط للاحتفال ---------- */
function launchConfetti(){
  const colors = ["#1FB6A8", "#FF9F1C", "#EF476F", "#12B886"];
  for(let i = 0; i < 40; i++){
    const piece = document.createElement("div");
    piece.className = "confetti-piece";
    const size = 6 + Math.random() * 6;
    piece.style.width = size + "px";
    piece.style.height = (size * 0.4) + "px";
    piece.style.left = Math.random() * 100 + "vw";
    piece.style.background = colors[Math.floor(Math.random() * colors.length)];
    piece.style.animationDuration = (2.2 + Math.random() * 1.6) + "s";
    document.body.appendChild(piece);
    setTimeout(() => piece.remove(), 4000);
  }
}

/* ---------- بطاقات الفصول بالصفحة الرئيسية (كلها متاحة دومًا) ---------- */
function renderChapterGrid(gridId, chapters){
  const grid = document.getElementById(gridId);
  grid.innerHTML = chapters.map(ch => `
    <div class="chapter-card active" onclick="location.href='${ch.href}'">
      <span class="num">الفصل ${ch.num}</span>
      <h3>${ch.title}</h3>
      <div class="meta"><span class="stamp open">متاح دائمًا</span></div>
    </div>
  `).join("");
}

document.addEventListener("DOMContentLoaded", renderSidebar);

/* ===== Support Channel: التعليقات ===== */
(function () {
  var COURSE_ID = "BMN503";                              // ← غيّره لكل مقرر
  var HUB = "https://basharkarkinly.github.io/BSCM_Hub/";
  var m = location.pathname.match(/chapter-(\d+)-lesson\.html$/);
  if (!m) return;
  function mount() {
    var host = document.createElement("div");
    host.style.cssText = "margin:28px 0";
    var next = document.querySelector(".next-actions");
    var content = document.querySelector(".wrap.content");
    if (next && next.parentNode) next.parentNode.insertBefore(host, next);
    else if (content) content.appendChild(host);
    else return;
    var s = document.createElement("script");
    s.src = HUB + "assets/comments.js";
    s.onload = function () { SCComments.mount(host, { course_id: COURSE_ID, chapter_id: m[1], lazy: true }); };
    document.head.appendChild(s);
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", mount); else mount();
})();
