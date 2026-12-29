/* SACE self-check engine. The result is a starting-point suggestion, not a validated assessment. */
(function () {
  var cfg = window.SACE_DIAG;
  var root = document.getElementById("sace-diag");
  if (!cfg || !root || !Array.isArray(cfg.stages)) return;

  var stages = cfg.stages;
  var items = [];
  stages.forEach(function (stage, stageIndex) {
    (stage.qs || []).forEach(function (question, questionIndex) {
      items.push({ stageIndex: stageIndex, questionIndex: questionIndex, stage: stage, question: question });
    });
  });

  var answers = {};
  var index = 0;
  var done = false;
  var unitLabel = cfg.unitLabel || "مرحله";

  function fa(value) {
    return String(value).replace(/\d/g, function (digit) {
      return "۰۱۲۳۴۵۶۷۸۹"[Number(digit)];
    });
  }

  function esc(value) {
    return String(value == null ? "" : value).replace(/[&<>"']/g, function (char) {
      return ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[char];
    });
  }

  function safeHref(value) {
    try {
      var url = new URL(value, window.location.origin);
      if (url.protocol !== "https:" && url.origin !== window.location.origin) return "#";
      return esc(url.href);
    } catch (error) {
      return "#";
    }
  }

  function renderIntro() {
    root.innerHTML =
      '<p class="sace-eyebrow">SACE SELF-CHECK · خودارزیابی کوتاه</p>' +
      '<h2>' + esc(cfg.title) + '</h2>' +
      '<p class="sace-sub">' + esc(cfg.intro) + '</p>' +
      '<p class="sace-note">این ابزار فقط یک نقطه شروع پیشنهادی می‌دهد؛ آزمون استاندارد، گواهی پژوهش یا اثبات تسلط نیست.</p>' +
      '<div class="sace-nav"><button type="button" class="sace-btn" id="sace-start">شروع خودارزیابی</button></div>';

    root.querySelector("#sace-start").addEventListener("click", function () {
      answers = {};
      index = 0;
      done = false;
      render();
    });
  }

  function render() {
    if (done || index >= items.length) return report();

    var item = items[index];
    var stage = item.stage;
    var question = item.question;
    var key = "q" + index;
    var selected = answers[key];
    var percent = Math.round((index / Math.max(items.length, 1)) * 100);
    var html =
      '<p class="sace-eyebrow">SELF-CHECK · ' + fa(index + 1) + ' / ' + fa(items.length) + '</p>' +
      '<h2>' + esc(cfg.title) + '</h2>' +
      '<p class="sace-sub">' + esc(cfg.intro) + '</p>' +
      '<div class="bar" role="progressbar" aria-valuemin="0" aria-valuemax="' + items.length + '" aria-valuenow="' + index + '" aria-label="پیشرفت خودارزیابی"><i style="width:' + percent + '%"></i></div>' +
      '<div class="sace-q">' +
      '<p class="stage">' + unitLabel + ' ' + esc(stage.num) + ' · ' + esc(stage.title) + '</p>' +
      '<h3 tabindex="-1">' + esc(question.q) + '</h3>' +
      '<div class="sace-opts" role="group" aria-label="گزینه‌های پاسخ">';

    question.opts.forEach(function (option, optionIndex) {
      var isSelected = selected === optionIndex;
      html += '<button type="button" class="sace-opt' + (isSelected ? ' sel' : '') + '" data-v="' + optionIndex + '" aria-pressed="' + String(isSelected) + '">' + esc(option) + '</button>';
    });

    var skipped = selected === -1;
    html += '<button type="button" class="sace-opt' + (skipped ? ' sel' : '') + '" data-v="-1" aria-pressed="' + String(skipped) + '">نمی‌دانم — رد شو</button>' +
      '</div></div><div class="sace-nav">' +
      '<button type="button" class="sace-btn" id="sace-next" ' + (selected === undefined ? "disabled" : "") + '>' +
      (index === items.length - 1 ? "دیدن نتیجه" : "ثبت و ادامه") + '</button>' +
      (index > 0 ? '<button type="button" class="sace-btn ghost" id="sace-prev">پرسش قبل</button>' : "") +
      '<span class="sace-count">' + unitLabel + ': ' + esc(stage.title) + ' · پاسخ‌ها فقط برای همین خودارزیابی استفاده می‌شوند.</span></div>';

    root.innerHTML = html;

    root.querySelectorAll("[data-v]").forEach(function (button) {
      button.addEventListener("click", function () {
        answers[key] = Number(button.dataset.v);
        root.querySelectorAll("[data-v]").forEach(function (option) {
          var active = option === button;
          option.classList.toggle("sel", active);
          option.setAttribute("aria-pressed", String(active));
        });
        root.querySelector("#sace-next").disabled = false;
      });
    });

    root.querySelector("#sace-next").addEventListener("click", function () {
      if (answers[key] === undefined) return;
      if (index === items.length - 1) {
        done = true;
        report();
      } else {
        index += 1;
        render();
      }
    });

    var previous = root.querySelector("#sace-prev");
    if (previous) {
      previous.addEventListener("click", function () {
        index -= 1;
        render();
      });
    }

    root.querySelector(".sace-q h3")?.focus();
  }

  function report() {
    var perStage = stages.map(function (stage, stageIndex) {
      var correct = 0;
      var skipped = 0;
      var total = stage.qs.length;

      stage.qs.forEach(function (question, questionIndex) {
        var itemIndex = items.findIndex(function (item) {
          return item.stageIndex === stageIndex && item.questionIndex === questionIndex;
        });
        var answer = answers["q" + itemIndex];
        if (answer === question.a) correct += 1;
        if (answer === -1) skipped += 1;
      });

      return {
        stage: stage,
        index: stageIndex,
        correct: correct,
        skipped: skipped,
        total: total,
        allCorrect: correct === total
      };
    });

    var placement = perStage.findIndex(function (stage) { return !stage.allCorrect; });
    if (placement === -1) placement = perStage.length;

    var correctTotal = perStage.reduce(function (sum, stage) { return sum + stage.correct; }, 0);
    var skippedTotal = perStage.reduce(function (sum, stage) { return sum + stage.skipped; }, 0);
    var reviewStages = perStage.filter(function (stage) { return !stage.allCorrect; });

    var verdict;
    var detail;
    if (placement === 0) {
      verdict = "پیشنهاد شروع: " + unitLabel + " ۱ — " + perStage[0].stage.title;
      detail = "برای شروع، روی مرحله پایه تمرکز کن و خروجی کوچک آن را بساز.";
    } else if (placement === perStage.length) {
      verdict = "پاسخ‌های ثبت‌شده در همه مراحل درست بود.";
      detail = "گام بعد، ساخت یک خروجی پژوهشی واقعی و بازبینی آن با استاد یا همتاست.";
    } else {
      verdict = "پیشنهاد شروع: " + unitLabel + " " + fa(placement + 1) + " — " + perStage[placement].stage.title;
      detail = "این پیشنهاد فقط از پاسخ‌های همین خودارزیابی کوتاه به دست آمده است؛ مراحل قبلی را نیز با خروجی واقعی تمرین کن.";
    }

    var reviewHtml = reviewStages.length
      ? '<ul class="sace-gaps">' + reviewStages.map(function (stage) {
          return '<li><b>' + unitLabel + ' ' + fa(stage.index + 1) + ' · ' + esc(stage.stage.title) + '</b>: ' +
            fa(stage.correct) + '/' + fa(stage.total) + ' پاسخ درست؛ ' + fa(stage.skipped) + ' ردشده</li>';
        }).join("") + '</ul>'
      : "<p>در این مجموعه پرسشی برای مرور مشخص نشد.</p>";

    var links = (Array.isArray(cfg.nextLinks) ? cfg.nextLinks : []).map(function (link) {
      return '<a class="sace-link" href="' + safeHref(link.href) + '" rel="noopener noreferrer"><b>' +
        esc(link.t) + '</b><span>' + esc(link.d) + '</span></a>';
    }).join("");

    root.innerHTML =
      '<p class="sace-eyebrow">SELF-CHECK · RESULT</p>' +
      '<h2>نقطه شروع پیشنهادی</h2>' +
      '<div class="sace-result"><h3 class="verdict">' + esc(verdict) + '</h3><p>' + esc(detail) + '</p>' +
      '<p class="sace-note">خلاصه: ' + fa(correctTotal) + ' از ' + fa(items.length) + ' پاسخ درست؛ ' + fa(skippedTotal) +
      ' پرسش ردشده. دو پرسش برای هر مرحله، نمونه‌ای بسیار کوچک است و تسلط پژوهشی را اثبات نمی‌کند.</p>' +
      '<ul class="sace-stages">' + perStage.map(function (stage) {
        return '<li><span>' + esc(stage.stage.num) + ' · ' + esc(stage.stage.title) + '</span><span class="' +
          (stage.allCorrect ? "ok" : "gap") + '">' + fa(stage.correct) + '/' + fa(stage.total) + ' درست' +
          (stage.allCorrect ? " · پاسخ‌های این بخش درست بود" : " · برای مرور مناسب است") + '</span></li>';
      }).join("") + '</ul>' +
      '<h3>مراحل پیشنهادی برای مرور</h3>' + reviewHtml +
      '<h3>مسیرهای مرتبط</h3><div class="sace-links">' + (links || "<p>از نقشه راه اصلی شروع کن.</p>") + '</div>' +
      '<div class="sace-nav"><button type="button" class="sace-btn ghost" id="sace-restart">شروع دوباره</button></div></div>';

    root.querySelector("#sace-restart").addEventListener("click", renderIntro);
  }

  renderIntro();
})();
