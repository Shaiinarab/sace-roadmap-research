"use strict";
const phases = [
    { id: "01", title: "مقاله‌خوانی و سواد منبع", deliverable: "یادداشت انتقادی + جدول منابع", status: "planned" },
    { id: "02", title: "سؤال و طراحی پژوهش", deliverable: "سؤال محدود + پروتکل", status: "planned" },
    { id: "03", title: "ساخت baseline و آزمایش", deliverable: "Notebook + نتایج قابل بازبینی", status: "planned" },
    { id: "04", title: "تحلیل، نگارش و ارائه", deliverable: "گزارش + ارائه علمی", status: "planned" }
];
const announce = (message) => {
    const region = document.querySelector("[data-live-region]");
    if (region)
        region.textContent = message;
};
document.addEventListener("DOMContentLoaded", () => {
    document.documentElement.dataset.appReady = "true";
    const progress = document.querySelector("[data-phase-count]");
    if (progress)
        progress.textContent = String(phases.length).padStart(2, "0");
    announce("پرتال پژوهش آماده است. برنامه شخصی‌سازی‌شده پس از ارزیابی اولیه تکمیل می‌شود.");
});
