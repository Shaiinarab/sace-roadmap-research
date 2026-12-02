(() => {
  "use strict";
  const KEY = "zand-researcher-planner-v1";
  const ids = ["zr-hours", "zr-level", "zr-sessions", "zr-duration"];
  const fields = ids.map(id => document.getElementById(id));
  const topics = [...document.querySelectorAll('input[name="zr-topic"]')];
  const status = document.getElementById("zr-save-status");
  if (fields.some(field => !field) || !status) return;
  const read = () => ({
    hours: fields[0].value,
    goal: fields[1].value,
    sessions: fields[2].value,
    duration: fields[3].value,
    topics: topics.filter(input => input.checked).map(input => input.value),
    savedAt: new Date().toISOString()
  });
  const apply = data => {
    const allowed = [["2","3","4","5","6","8"],["starter","paper","explore"],["1","2","3"],["60","90"]];
    fields.forEach((field, index) => {
      if (allowed[index].includes(String(data[ids[index].replace("zr-","") === "hours" ? "hours" : ids[index].replace("zr-","") === "level" ? "goal" : ids[index].replace("zr-","")], ""))) {
        field.value = String(data[ids[index].replace("zr-","") === "hours" ? "hours" : ids[index].replace("zr-","") === "level" ? "goal" : ids[index].replace("zr-","")]);
      }
    });
    const selected = new Set(Array.isArray(data.topics) ? data.topics : []);
    topics.forEach(input => input.checked = selected.has(input.value));
    fields.forEach(field => field.dispatchEvent(new Event("change", { bubbles: true })));
    topics[0]?.dispatchEvent(new Event("change", { bubbles: true }));
  };
  const save = () => {
    try {
      localStorage.setItem(KEY, JSON.stringify(read()));
      status.textContent = "تنظیمات روی همین دستگاه ذخیره شد.";
    } catch {
      status.textContent = "ذخیره‌سازی در دسترس نیست؛ از خروجی JSON استفاده کنید.";
    }
  };
  try {
    const saved = localStorage.getItem(KEY);
    if (saved) apply(JSON.parse(saved));
  } catch {
    status.textContent = "تنظیمات قبلی قابل خواندن نبود؛ مقادیر پیش‌فرض فعال‌اند.";
  }
  fields.forEach(field => field.addEventListener("change", save));
  topics.forEach(input => input.addEventListener("change", save));
  document.getElementById("zr-save")?.addEventListener("click", save);
  document.getElementById("zr-reset")?.addEventListener("click", () => {
    try { localStorage.removeItem(KEY); } catch {}
    fields[0].value = "3"; fields[1].value = "starter";
    fields[2].value = "2"; fields[3].value = "90";
    topics.forEach((input, index) => input.checked = index === 0);
    fields.forEach(field => field.dispatchEvent(new Event("change", { bubbles: true })));
    topics[0]?.dispatchEvent(new Event("change", { bubbles: true }));
    status.textContent = "تنظیمات به حالت اولیه برگشت.";
  });
  document.getElementById("zr-export")?.addEventListener("click", () => {
    const blob = new Blob([JSON.stringify(read(), null, 2)], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url; link.download = "zand-researcher-plan.json";
    document.body.append(link); link.click(); link.remove(); URL.revokeObjectURL(url);
    status.textContent = "فایل پشتیبان آماده شد.";
  });
})();