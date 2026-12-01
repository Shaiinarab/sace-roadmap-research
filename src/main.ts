type RoadmapPhase = { id: string; title: string; weeks: string; status: "planned" | "active" | "done" };
const phases: RoadmapPhase[] = [
  { id: "01", title: "مبانی پژوهش و سواد اطلاعاتی", weeks: "۱–۱۳", status: "planned" },
  { id: "02", title: "انتخاب موضوع و طراحی پژوهش", weeks: "۱۴–۲۶", status: "planned" },
  { id: "03", title: "اجرا، داده و تحلیل نتایج", weeks: "۲۷–۳۹", status: "planned" },
  { id: "04", title: "نگارش، ارائه و ارسال مقاله", weeks: "۴۰–۵۲", status: "planned" }
];

const announce = (message: string): void => {
  const region = document.querySelector<HTMLElement>("[data-live-region]");
  if (region) region.textContent = message;
};

document.addEventListener("DOMContentLoaded", () => {
  document.documentElement.dataset.appReady = "true";
  const progress = document.querySelector<HTMLElement>("[data-phase-count]");
  if (progress) progress.textContent = String(phases.length).padStart(2, "0");
  announce("پرتال پژوهش آماده است. برنامه شخصی‌سازی‌شده پس از ارزیابی اولیه تکمیل می‌شود.");
});
