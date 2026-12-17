"use strict";
const C = window.Calculators;
let lang = "ar";

const T = {
  ar: {
    title: "حاسبات الشبكات والتيار الخفيف",
    subtitle: "أدوات سريعة لمهندس الشبكات وELV: تخزين الكاميرات، ميزانية PoE، حساب الشبكات الفرعية، وزمن تشغيل UPS — من غير تسجيل ومن غير ما بياناتك تطلع من جهازك.",
    copy: "نسخ ملخص النتائج", print: "طباعة / حفظ PDF",
    cctvTitle: "📹 تخزين وباندويث الكاميرات CCTV", cameras: "عدد الكاميرات",
    bitrate: "Bitrate لكل كاميرا (Mbps)", days: "أيام التسجيل", hours: "ساعات التسجيل / يوم", motion: "نسبة الحركة %",
    cctvAssump: "الافتراضات: Bitrate ثابت لكل كاميرا، والتسجيل بنسبة الحركة المدخلة من اليوم. النتيجة بالجيجابايت العشري (GB) زي ما مصنّعين الهارد بيحسبوا، وضيف هامش أمان قبل شراء التخزين.",
    poeTitle: "🔌 ميزانية PoE للسويتش", devices: "عدد الأجهزة (كاميرات / أكسس بوينت)",
    watts: "استهلاك الجهاز الواحد (W)", safety: "هامش أمان %", budget: "ميزانية PoE للسويتش (W)",
    poeAssump: "الافتراضات: كل الأجهزة بتسحب نفس القدرة في نفس الوقت، والهامش بيغطي ذروة التشغيل وفقد الكابلات. راجع داتاشيت السويتش والأجهزة قبل التنفيذ.",
    subnetTitle: "🌐 حاسبة الشبكة الفرعية Subnet", cidr: "العنوان بصيغة CIDR",
    subnetAssump: "IPv4 فقط. في /31 و/32 كل العناوين قابلة للاستخدام (روابط نقطة لنقطة أو عنوان جهاز واحد).",
    upsTitle: "🔋 زمن تشغيل UPS تقديري", load: "الحمل (W)", ah: "سعة البطارية (Ah)",
    volt: "فولت البطارية (V)", eff: "كفاءة الإنفرتر %", dod: "عمق التفريغ المسموح %",
    upsAssump: "تقدير تقريبي: الزمن الفعلي بيقل مع عمر البطارية وحرارتها ومعدل التفريغ. اعتبر النتيجة سقفًا متفائلًا وخطط بهامش.",
    footer: "أداة تقدير هندسية — النتائج للاسترشاد في التصميم الأولي، والاعتماد النهائي على داتاشيت الأجهزة ومعاينة الموقع.",
    invalid: "راجع القيم المدخلة.", copied: "اتنسخ الملخص ✅", copyFail: "النسخ مش متاح في المتصفح ده.",
    totalStorage: "إجمالي التخزين", perDay: "في اليوم", totalBw: "إجمالي الباندويث",
    required: "القدرة المطلوبة مع الهامش", loadOnly: "الحمل بدون هامش", remaining: "المتبقي من الميزانية",
    utilization: "نسبة الاستخدام", fits: "✅ الميزانية تكفي", over: "⚠️ الميزانية لا تكفي",
    network: "عنوان الشبكة", broadcast: "Broadcast", netmask: "Subnet Mask", range: "نطاق العناوين القابلة للاستخدام",
    usable: "عدد العناوين القابلة للاستخدام", runtime: "زمن التشغيل التقديري", usableEnergy: "الطاقة القابلة للاستخدام",
    hoursUnit: "ساعة", minutesUnit: "دقيقة",
  },
  en: {
    title: "Network & ELV Calculators",
    subtitle: "Fast tools for network and ELV engineers: CCTV storage, PoE budget, IPv4 subnetting, and UPS runtime — no sign-up, and nothing leaves your device.",
    copy: "Copy results summary", print: "Print / Save PDF",
    cctvTitle: "📹 CCTV Storage & Bandwidth", cameras: "Number of cameras",
    bitrate: "Bitrate per camera (Mbps)", days: "Retention days", hours: "Recording hours / day", motion: "Motion ratio %",
    cctvAssump: "Assumptions: constant bitrate per camera, recording for the given motion ratio of the day. Decimal GB (as drive vendors count); add headroom before buying storage.",
    poeTitle: "🔌 Switch PoE Budget", devices: "Devices (cameras / APs)",
    watts: "Power per device (W)", safety: "Safety margin %", budget: "Switch PoE budget (W)",
    poeAssump: "Assumptions: all devices draw full power simultaneously; the margin covers peaks and cable loss. Always verify against switch and device datasheets.",
    subnetTitle: "🌐 IPv4 Subnet Calculator", cidr: "Address in CIDR notation",
    subnetAssump: "IPv4 only. On /31 and /32 every address is usable (point-to-point links or a single host).",
    upsTitle: "🔋 UPS Runtime Estimate", load: "Load (W)", ah: "Battery capacity (Ah)",
    volt: "Battery voltage (V)", eff: "Inverter efficiency %", dod: "Allowed depth of discharge %",
    upsAssump: "Rough estimate: real runtime drops with battery age, temperature, and discharge rate. Treat this as an optimistic ceiling and plan with margin.",
    footer: "Engineering estimation tool — results are for preliminary design; final decisions belong to device datasheets and site surveys.",
    invalid: "Please check the entered values.", copied: "Summary copied ✅", copyFail: "Copy is not available in this browser.",
    totalStorage: "Total storage", perDay: "Per day", totalBw: "Total bandwidth",
    required: "Required power incl. margin", loadOnly: "Load without margin", remaining: "Remaining budget",
    utilization: "Budget utilization", fits: "✅ Budget is sufficient", over: "⚠️ Budget is not sufficient",
    network: "Network address", broadcast: "Broadcast", netmask: "Subnet mask", range: "Usable address range",
    usable: "Usable host addresses", runtime: "Estimated runtime", usableEnergy: "Usable energy",
    hoursUnit: "h", minutesUnit: "min",
  },
};
const t = (k) => T[lang][k] || k;
const fmt = (n, d = 2) => Number(n).toLocaleString("en-US", { maximumFractionDigits: d, minimumFractionDigits: 0 });
const $ = (id) => document.getElementById(id);
const summaries = {};

function values(formId) {
  const out = {};
  for (const el of $(formId).elements) if (el.name) out[el.name] = el.value;
  return out;
}
function render(id, html, summary) {
  $(id).innerHTML = html;
  summaries[id] = summary;
}
function renderError(id) {
  render(id, `<span class="error">${t("invalid")}</span>`, "");
}
const row = (label, value) => `<tr><td>${label}</td><td>${value}</td></tr>`;

function calcCctv() {
  try {
    const r = C.cctv(values("cctvForm"));
    render("cctvResult",
      `<div class="big">${fmt(r.totalTB)} TB</div><table>` +
      row(t("totalStorage"), `${fmt(r.totalGB)} GB (${fmt(r.totalTB)} TB)`) +
      row(t("perDay"), `${fmt(r.gbPerDay)} GB`) +
      row(t("totalBw"), `${fmt(r.totalMbps)} Mbps`) + `</table>`,
      `CCTV: ${fmt(r.totalTB)} TB total, ${fmt(r.gbPerDay)} GB/day, ${fmt(r.totalMbps)} Mbps`);
  } catch { renderError("cctvResult"); }
}
function calcPoe() {
  try {
    const r = C.poe(values("poeForm"));
    render("poeResult",
      `<div class="big">${fmt(r.requiredW, 1)} W</div><table>` +
      row(t("required"), `${fmt(r.requiredW, 1)} W`) +
      row(t("loadOnly"), `${fmt(r.loadW, 1)} W`) +
      row(t("remaining"), `${fmt(r.remainingW, 1)} W`) +
      row(t("utilization"), `${fmt(r.utilizationPercent, 1)}%`) + `</table>` +
      `<p class="${r.ok ? "ok" : "over"}">${r.ok ? t("fits") : t("over")}</p>`,
      `PoE: ${fmt(r.requiredW, 1)} W required, ${fmt(r.remainingW, 1)} W remaining (${r.ok ? "OK" : "OVER BUDGET"})`);
  } catch { renderError("poeResult"); }
}
function calcSubnet() {
  try {
    const r = C.subnet(values("subnetForm").cidrInput);
    render("subnetResult",
      `<div class="big" dir="ltr">${r.network}/${r.cidr}</div><table>` +
      row(t("network"), r.network) + row(t("broadcast"), r.broadcast) +
      row(t("netmask"), r.netmask) +
      row(t("range"), `${r.firstUsable} – ${r.lastUsable}`) +
      row(t("usable"), fmt(r.usableHosts, 0)) + `</table>`,
      `Subnet ${r.network}/${r.cidr}: range ${r.firstUsable}-${r.lastUsable}, ${fmt(r.usableHosts, 0)} usable hosts`);
  } catch { renderError("subnetResult"); }
}
function calcUps() {
  try {
    const r = C.ups(values("upsForm"));
    const h = Math.floor(r.hours), m = Math.round(r.minutes - h * 60);
    render("upsResult",
      `<div class="big">${h} ${t("hoursUnit")} ${m} ${t("minutesUnit")}</div><table>` +
      row(t("runtime"), `${fmt(r.hours)} ${t("hoursUnit")} (${fmt(r.minutes, 0)} ${t("minutesUnit")})`) +
      row(t("usableEnergy"), `${fmt(r.usableWh, 0)} Wh`) + `</table>`,
      `UPS: ~${fmt(r.hours)} h runtime (${fmt(r.usableWh, 0)} Wh usable)`);
  } catch { renderError("upsResult"); }
}
function calcAll() { calcCctv(); calcPoe(); calcSubnet(); calcUps(); }

for (const id of ["cctvForm", "poeForm", "subnetForm", "upsForm"])
  $(id).addEventListener("input", calcAll);

$("langToggle").addEventListener("click", () => {
  lang = lang === "ar" ? "en" : "ar";
  document.documentElement.lang = lang;
  document.documentElement.dir = lang === "ar" ? "rtl" : "ltr";
  $("langToggle").textContent = lang === "ar" ? "English" : "العربية";
  document.querySelectorAll("[data-i18n]").forEach((el) => { el.textContent = t(el.dataset.i18n); });
  calcAll();
});

$("copySummary").addEventListener("click", async () => {
  const text = "Network & ELV Toolkit\n" + Object.values(summaries).filter(Boolean).join("\n");
  try {
    await navigator.clipboard.writeText(text);
    $("copyStatus").textContent = t("copied");
  } catch {
    $("copyStatus").textContent = t("copyFail");
  }
  setTimeout(() => { $("copyStatus").textContent = ""; }, 3000);
});
$("printSummary").addEventListener("click", () => window.print());

calcAll();
