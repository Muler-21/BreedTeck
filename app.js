/* BreedTeck user interface. Uses GEN from engine.js. */
(() => {
"use strict";
const $ = s => document.querySelector(s), $$ = s => [...document.querySelectorAll(s)];
const esc = s => String(s ?? "").replace(/[&<>"']/g, c => ({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
const fmt = (x, d = 2) => (x == null || !isFinite(x)) ? "–" : Number(x).toLocaleString("en-US", {minimumFractionDigits:d, maximumFractionDigits:d});
const fmtP = p => p == null || !isFinite(p) ? "–" : p < 0.001 ? "<0.001" : p.toFixed(3);
const stars = p => p == null || !isFinite(p) ? "" : p < 0.001 ? "***" : p < 0.01 ? "**" : p < 0.05 ? "*" : "ns";
const store = { get:k => { try { return localStorage.getItem("breedteck:"+k); } catch(e){ return null; } }, set:(k,v) => { try { localStorage.setItem("breedteck:"+k, v); } catch(e){} } };

/* ================= i18n (farmer mode and navigation) ================= */
const T = {
 en: {},
 am: {
  tagline:"ለእንስሳትና ለሰብል ነፃ የዘር ማሻሻያ ሞዴሎች፤ ከአርሶ አደሩ ጥያቄ እስከ ተመራማሪው ትንተና። ሁሉም በስልክዎ ወይም በኮምፒውተርዎ ውስጥ ይሠራል፤ መረጃዎ የትም አይላክም።",
  farmerMode:"አርሶ አደርና ኤክስቴንሽን", researchMode:"ተመራማሪ",
  tabGain:"📈 ምን ያህል በፍጥነት ይሻሻላል?", tabCross:"🐄 የዲቃላ ማዳቀል ዕቅድ", tabInb:"🧬 የዘመድ ማዳቀል ፍተሻ",
  gainTitle:"እንስሳቶቼ ወይም ሰብሌ በምርጫ ምን ያህል በፍጥነት ይሻሻላሉ?",
  gainIntro:"ምርጦቹን እንስሳት ወይም ተክሎች ብቻ ለዘር ያቆዩ። ይህ ማስሊያ የአርቢውን ቀመር (breeder's equation) በመጠቀም አማካዩ በየዓመቱ ምን ያህል እንደሚሻሻል ይገምታል።",
  species:"የእንስሳ ዓይነት ወይም ሰብል", traitName:"ባሕርይ (የሚሻሻለው)", avg:"አሁን ያለው አማካይ",
  sd:"የተለመደው ልዩነት (standard deviation)", sdHelp:"በጣም ደካማውና በጣም ምርጡ መካከል ያለው ልዩነት አንድ ስድስተኛ ገደማ።",
  h2:"የዘር ውርስ መጠን (h²)", h2Help:"ዝቅተኛ ≈0.05–0.10 (መራባት፣ በሕይወት መቆየት) · መካከለኛ ≈0.2–0.4 (ወተት፣ ዕድገት፣ ምርት) · ከፍተኛ ≈0.4–0.6 (የሰውነት መጠን፣ ሥጋ)።",
  pMale:"ለዘር የሚቆዩ ወንዶች (%)", pFemale:"ለዘር የሚቆዩ ሴቶች (%)", pPlants:"ለዘር የሚመረጡ ተክሎች ወይም መስመሮች (%)",
  genInt:"የትውልድ ክፍተት (ዓመት)", genIntHelp:"ልጆቻቸው ሲወለዱ የወላጆች አማካይ ዕድሜ።", cycle:"የአንድ የምርጫ ዙር ርዝመት (ዓመት፤ ከማዳቀል እስከ የተመረጡትን ለወላጅነት መጠቀም)",
  years:"ወደፊት የሚታዩ ዓመታት",
  crossTitle:"የዲቃላ ማዳቀል ዕቅድ", crossIntro:"ሁለት ዝርያዎችን ማዳቀል የሁለቱን አማካይ አፈጻጸም ያጣምራል፤ በተጨማሪም የዲቃላ ብርታት (heterosis) ይጨምራል። ለሚፈልጉት ባሕርይ በአካባቢዎ ያለውን አማካይ ያስገቡ።",
  breedA:"ዝርያ ሀ (ለምሳሌ የአገር ውስጥ)", meanA:"የዝርያ ሀ አማካይ", breedB:"ዝርያ ለ (ለምሳሌ የውጭ)", meanB:"የዝርያ ለ አማካይ",
  het:"የዲቃላ ብርታት (ከወላጆች አማካይ %)", hetHelp:"ብዙውን ጊዜ ለመራባትና ለመትረፍ ከወተትና ዕድገት የበለጠ ነው። ካለ የአካባቢ ጥናት ውጤት ይጠቀሙ።",
  sireComp:"አባት (ኮርማ / አውራ)", damComp:"እናት",
  matingTitle:"ይህ ማዳቀል ደህና ነው?", matingIntro:"ዘመዳሞችን ማዳቀል ልጆቹን የዘመድ ውርስ ያደርጋቸዋል፤ ደካማ፣ ታማሚ ወይም የሚሞቱ ልጆች ይበዛሉ፣ ምርትም ይቀንሳል።",
  relation:"አባትና እናት ምን ዝምድና አላቸው?",
  neTitle:"ስንት የዘር እንስሳት ያስፈልጉኛል?", neIntro:"የዘር ወንዶች ጥቂት ከሆኑ የዘመድ ውርስ በየትውልዱ ይጨምራል። FAO ቢያንስ 50 ውጤታማ የመንጋ መጠን (በየትውልዱ ከ1% ያነሰ አዲስ የዘመድ ውርስ) ይመክራል።",
  nMale:"የሚጠቀሙባቸው የዘር ወንዶች ብዛት", nFemale:"የዘር ሴቶች ብዛት"
 }
};
let LANG = store.get("lang") === "am" ? "am" : "en";
const EN = {}; $$("[data-i]").forEach(e => EN[e.dataset.i] = e.innerHTML);
const t = k => (LANG === "am" && T.am[k]) || EN[k] || k;
function applyLang(){
  document.documentElement.lang = LANG === "am" ? "am" : "en";
  $$("[data-i]").forEach(e => { e.innerHTML = t(e.dataset.i); });
  $$(".lang button").forEach(b => b.setAttribute("aria-pressed", b.dataset.lang === LANG));
  fillFarmerSelects();
  const sp = SPECIES.find(x => x.k === $("#g-species").value); if (sp && [sp.tEn, sp.tAm].includes($("#g-trait").value)) $("#g-trait").value = L(sp.tEn, sp.tAm);
  renderGain(); renderCross(); renderInb(); renderNe();
}
$$(".lang button").forEach(b => b.onclick = () => { LANG = b.dataset.lang; store.set("lang", LANG); applyLang(); });
const L = (en, am) => LANG === "am" ? am : en;

/* ================= navigation ================= */
function showMode(m){ $$(".modes button").forEach(b => b.setAttribute("aria-selected", b.dataset.mode === m)); $("#farmer").classList.toggle("hidden", m !== "farmer"); $("#research").classList.toggle("hidden", m !== "research"); store.set("mode", m); }
$$(".modes button").forEach(b => b.onclick = () => showMode(b.dataset.mode));
function subtabs(sectionSel, cls, prefix){
  const btns = $$(`${sectionSel} .subtabs button`);
  const show = k => { btns.forEach(b => b.setAttribute("aria-selected", b.dataset.sub === k)); $$(`.${cls}`).forEach(d => d.classList.toggle("hidden", d.id !== prefix + k)); store.set(prefix, k); };
  btns.forEach(b => b.onclick = () => show(b.dataset.sub)); const saved = store.get(prefix); if (saved && $("#"+prefix+saved)) show(saved);
}
subtabs("#farmer", "fsub", "f-"); subtabs("#research", "rsub", "r-");
const busy = (on, msg) => { const b = $("#busy"); b.textContent = msg || "Working…"; b.classList.toggle("hidden", !on); };
const tick = () => new Promise(r => setTimeout(r, 30));

/* ================= figures: canvas → PNG / PDF ================= */
const FC = { ink:"#1d2a22", muted:"#5d6b62", grid:"#e3e8e1", brand:"#1f5f3f", a:"#1f5f3f", b:"#c9952a", c:"#2a78d6", d:"#b3372e", e:"#7b4fa6", f:"#3b9c7a", g:"#d98c1f", h:"#5d6b62" };
const PAL = ["#1f5f3f","#c9952a","#2a78d6","#b3372e","#7b4fa6","#3b9c7a","#d98c1f","#5d6b62","#0f8aa0","#a0522d","#6b8e23","#c2185b"];
const FONT = "system-ui,-apple-system,'Segoe UI',Roboto,'Noto Sans Ethiopic','Nyala',Arial,sans-serif";
function niceStep(x){ if (!(x > 0)) return 1; const p = Math.pow(10, Math.floor(Math.log10(x))), f = x/p; return (f<=1?1:f<=2?2:f<=5?5:10)*p; }
function axisRange(lo, hi, n = 5){ if (lo === hi){ lo -= 1; hi += 1; } const step = niceStep((hi-lo)/n); return { lo: Math.floor(lo/step)*step, hi: Math.ceil(hi/step)*step, step }; }
const tickLabel = (v, step) => { const d = step >= 1 ? 0 : Math.min(4, Math.ceil(-Math.log10(step))); return Number(v.toFixed(d)).toLocaleString("en-US", {maximumFractionDigits:d}); };
function frame(ctx, W, H, title, sub){
  ctx.fillStyle = "#fff"; ctx.fillRect(0,0,W,H);
  ctx.fillStyle = FC.ink; ctx.font = `700 34px ${FONT}`; ctx.textAlign = "left"; ctx.textBaseline = "alphabetic"; ctx.fillText(title, 40, 58);
  if (sub){ ctx.fillStyle = FC.muted; ctx.font = `400 21px ${FONT}`; ctx.fillText(sub, 40, 92); }
  ctx.fillStyle = "#8a948d"; ctx.font = `400 16px ${FONT}`; ctx.fillText("BreedTeck · muler-21.github.io/BreedTeck · " + new Date().toLocaleDateString("en-GB", {day:"numeric", month:"short", year:"numeric"}), 40, H-22);
}
function axes(ctx, box, xr, yr, xlab, ylab, opts = {}){
  const {x0, x1, y0, y1} = box; ctx.font = `400 18px ${FONT}`; ctx.fillStyle = FC.muted; ctx.strokeStyle = FC.grid; ctx.lineWidth = 1.5;
  for (let v = yr.lo; v <= yr.hi + 1e-9; v += yr.step){ const y = y1 - (v-yr.lo)/(yr.hi-yr.lo)*(y1-y0); ctx.beginPath(); ctx.moveTo(x0,y); ctx.lineTo(x1,y); ctx.stroke(); ctx.textAlign = "right"; ctx.textBaseline = "middle"; ctx.fillText(tickLabel(v, yr.step), x0-10, y); }
  if (xr) for (let v = xr.lo; v <= xr.hi + 1e-9; v += xr.step){ const x = x0 + (v-xr.lo)/(xr.hi-xr.lo)*(x1-x0); if (opts.xgrid){ ctx.beginPath(); ctx.moveTo(x,y0); ctx.lineTo(x,y1); ctx.stroke(); } ctx.textAlign = "center"; ctx.textBaseline = "top"; ctx.fillText(tickLabel(v, xr.step), x, y1+10); }
  ctx.strokeStyle = FC.ink; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(x0,y0); ctx.lineTo(x0,y1); ctx.lineTo(x1,y1); ctx.stroke();
  ctx.fillStyle = FC.ink; ctx.font = `600 20px ${FONT}`; ctx.textAlign = "center"; ctx.textBaseline = "alphabetic";
  if (xlab) ctx.fillText(xlab, (x0+x1)/2, y1+62);
  if (ylab){ ctx.save(); ctx.translate(x0-78, (y0+y1)/2); ctx.rotate(-Math.PI/2); ctx.fillText(ylab, 0, 0); ctx.restore(); }
  return { X: v => x0 + (v-(xr?xr.lo:0))/((xr?xr.hi:1)-(xr?xr.lo:0))*(x1-x0), Y: v => y1 - (v-yr.lo)/(yr.hi-yr.lo)*(y1-y0) };
}
function legend(ctx, items, x, y){ ctx.font = `500 19px ${FONT}`; ctx.textBaseline = "middle"; ctx.textAlign = "left"; let cx = x;
  for (const it of items){ ctx.fillStyle = it.c; if (it.shape === "tri"){ ctx.beginPath(); ctx.moveTo(cx+9,y-9); ctx.lineTo(cx+18,y+8); ctx.lineTo(cx,y+8); ctx.fill(); } else ctx.fillRect(cx, y-9, 18, 18); ctx.fillStyle = FC.ink; ctx.fillText(it.label, cx+26, y+1); cx += 40 + ctx.measureText(it.label).width; } }
function b64bytes(d){ const s = atob(d.split(",")[1]); const u = new Uint8Array(s.length); for (let i=0;i<s.length;i++) u[i] = s.charCodeAt(i); return u; }
function pdfFromJpeg(bytes, w, h, title){
  const enc = new TextEncoder(), parts = [], offs = []; let len = 0; const push = x => { const b = typeof x === "string" ? enc.encode(x) : x; parts.push(b); len += b.length; };
  const obj = (n, body) => { offs[n] = len; push(`${n} 0 obj\n`); body(); push("\nendobj\n"); };
  const PW = 842, PH = 595, M = 24, s = Math.min((PW-2*M)/w, (PH-2*M)/h), dw = w*s, dh = h*s, x = (PW-dw)/2, y = (PH-dh)/2;
  const cs = `q ${dw.toFixed(2)} 0 0 ${dh.toFixed(2)} ${x.toFixed(2)} ${y.toFixed(2)} cm /Im0 Do Q`;
  push("%PDF-1.4\n");
  obj(1, () => push("<< /Type /Catalog /Pages 2 0 R >>"));
  obj(2, () => push("<< /Type /Pages /Kids [4 0 R] /Count 1 >>"));
  obj(3, () => push(`<< /Producer (BreedTeck) /Title (${String(title).replace(/[()\\]/g,"").replace(/[^\x20-\x7E]/g,"")}) >>`));
  obj(4, () => push(`<< /Type /Page /Parent 2 0 R /MediaBox [0 0 ${PW} ${PH}] /Resources << /XObject << /Im0 6 0 R >> >> /Contents 5 0 R >>`));
  obj(5, () => push(`<< /Length ${cs.length} >>\nstream\n${cs}\nendstream`));
  obj(6, () => { push(`<< /Type /XObject /Subtype /Image /Width ${w} /Height ${h} /ColorSpace /DeviceRGB /BitsPerComponent 8 /Filter /DCTDecode /Length ${bytes.length} >>\nstream\n`); push(bytes); push("\nendstream"); });
  const xref = len; push(`xref\n0 7\n0000000000 65535 f \n` + [1,2,3,4,5,6].map(k => String(offs[k]).padStart(10,"0") + " 00000 n \n").join(""));
  push(`trailer\n<< /Size 7 /Root 1 0 R /Info 3 0 R >>\nstartxref\n${xref}\n%%EOF`);
  return new Blob(parts, {type:"application/pdf"});
}
function saveBlob(name, blob){ const a = document.createElement("a"); a.href = URL.createObjectURL(blob); a.download = name; document.body.appendChild(a); a.click(); setTimeout(() => { URL.revokeObjectURL(a.href); a.remove(); }, 800); }
const slug = s => String(s).toLowerCase().normalize("NFKD").replace(/[^\w]+/g, "-").replace(/^-|-$/g, "").slice(0, 60) || "figure";
/* figure(title, draw(ctx, W, H)) -> element with preview + PNG/JPG/PDF buttons; drawn at 1600×1000 logical px, exported ×2 */
function figure(title, draw, {W = 1600, H = 1000, sub = ""} = {}){
  const render = scale => { const c = document.createElement("canvas"); c.width = W*scale; c.height = H*scale; const ctx = c.getContext("2d"); ctx.scale(scale, scale); frame(ctx, W, H, title, sub); draw(ctx, W, H); return c; };
  const el = document.createElement("div"); el.className = "figwrap";
  const img = new Image(); img.alt = title; img.src = render(0.75).toDataURL("image/png"); el.appendChild(img);
  const bar = document.createElement("div"); bar.className = "figbtns";
  bar.innerHTML = `<button class="btn small ghost" data-f="png">⬇ PNG</button><button class="btn small ghost" data-f="jpg">⬇ JPG</button><button class="btn small ghost" data-f="pdf">⬇ PDF</button><span class="muted small" style="align-self:center">${W*2} × ${H*2} px, white background</span>`;
  bar.onclick = e => { const f = e.target.dataset?.f; if (!f) return; const c = render(2), name = "breedteck_" + slug(title);
    if (f === "png") c.toBlob(b => saveBlob(name+".png", b), "image/png");
    else if (f === "jpg") c.toBlob(b => saveBlob(name+".jpg", b), "image/jpeg", 0.95);
    else saveBlob(name+".pdf", pdfFromJpeg(b64bytes(c.toDataURL("image/jpeg", 0.95)), c.width, c.height, title)); };
  el.appendChild(bar); return el;
}

/* ================= tables and CSV ================= */
function toCSV(cols, rows){ const q = v => { const s = v == null ? "" : String(v); return /[",\n;]/.test(s) ? `"${s.replace(/"/g,'""')}"` : s; };
  return "﻿" + [cols.map(c => q(c.h)).join(","), ...rows.map(r => cols.map(c => q(c.csv ? c.csv(r) : r[c.k])).join(","))].join("\n"); }
function table(cols, rows, {csvName, max} = {}){
  const wrap = document.createElement("div");
  const shown = max ? rows.slice(0, max) : rows;
  wrap.innerHTML = `<div class="tw"><table><thead><tr>${cols.map(c => `<th class="${c.n?"n":""}" title="${esc(c.tip||"")}">${c.h}</th>`).join("")}</tr></thead><tbody>${
    shown.map(r => `<tr>${cols.map(c => `<td class="${c.n?"n":""}">${c.html ? c.html(r) : esc(c.f ? c.f(r[c.k], r) : r[c.k])}</td>`).join("")}</tr>`).join("")}</tbody></table></div>`;
  if (csvName || (max && rows.length > max)){
    const bar = document.createElement("div"); bar.className = "row";
    if (max && rows.length > max) bar.innerHTML += `<span class="muted small">Showing ${max} of ${rows.length.toLocaleString()} rows. The download has all of them.</span>`;
    if (csvName){ const b = document.createElement("button"); b.className = "btn small ghost"; b.textContent = "⬇ CSV"; b.onclick = () => saveBlob(csvName, new Blob([toCSV(cols.map(c => ({h: c.csvH || c.h.replace(/<[^>]+>/g,""), k:c.k, csv:c.csv || (c.f ? (r => c.f(r[c.k], r)) : null)})), rows)], {type:"text/csv;charset=utf-8"})); bar.appendChild(b); }
    wrap.appendChild(bar);
  }
  return wrap;
}
const panel = (html) => { const d = document.createElement("div"); d.className = "panel"; d.innerHTML = html; return d; };
const errorBox = (out, e) => { out.innerHTML = ""; out.appendChild(panel(`<div class="err"><b>Could not analyse the data.</b> ${esc(e.message || e)}</div>`)); console.error(e); };

/* ================= CSV parsing and column choice ================= */
const FILES = {};
function parseCSV(text){
  text = String(text || "").replace(/^﻿/, "").trim(); if (!text) throw new Error("No data");
  const first = text.split(/\r?\n/, 1)[0]; const delim = ["\t", ";", ","].map(d => [d, first.split(d).length]).sort((a,b) => b[1]-a[1])[0][0];
  const rows = []; let row = [], cur = "", q = false;
  for (let i = 0; i < text.length; i++){ const ch = text[i];
    if (q){ if (ch === '"'){ if (text[i+1] === '"'){ cur += '"'; i++; } else q = false; } else cur += ch; }
    else if (ch === '"') q = true; else if (ch === delim){ row.push(cur); cur = ""; } else if (ch === "\n" || ch === "\r"){ if (ch === "\r" && text[i+1] === "\n") i++; row.push(cur); rows.push(row); row = []; cur = ""; } else cur += ch; }
  row.push(cur); rows.push(row);
  const header = rows.shift().map(h => h.trim()); const data = rows.filter(r => r.some(v => v.trim() !== "")).map(r => Object.fromEntries(header.map((h,k) => [h, (r[k] ?? "").trim()])));
  return { header, rows: data };
}
const num = v => { if (v == null) return NaN; const s = String(v).trim().replace(",", "."); if (s === "" || /^(na|nan|\.|-|missing)$/i.test(s)) return NaN; return Number(s); };
function textOf(id){ return FILES[id] ?? $("#"+id).value; }
function setText(id, text, name){ if (text.length > 1.5e6){ FILES[id] = text; $("#"+id).value = ""; $("#"+id).placeholder = `Loaded ${name || "file"} (${(text.length/1e6).toFixed(1)} MB, ${text.split("\n").length.toLocaleString()} lines). Too large to show here, but it will be analysed.`; }
  else { delete FILES[id]; $("#"+id).value = text; } $("#"+id).dispatchEvent(new Event("input")); }
$$(".drop").forEach(d => { const id = d.dataset.for, inp = d.querySelector("input[type=file]");
  const read = f => f.text().then(tx => setText(id, tx, f.name));
  inp.onchange = () => inp.files[0] && read(inp.files[0]);
  d.addEventListener("dragover", e => { e.preventDefault(); d.classList.add("on"); }); d.addEventListener("dragleave", () => d.classList.remove("on"));
  d.addEventListener("drop", e => { e.preventDefault(); d.classList.remove("on"); const f = e.dataTransfer.files[0]; if (f) read(f); }); });
$$("textarea").forEach(ta => ta.addEventListener("input", e => { if (e.isTrusted) delete FILES[ta.id]; }));
function fillCols(sel, header, guess, {blank = false, multiple = false, pick = []} = {}){
  const el = $(sel); const prev = multiple ? [...el.selectedOptions].map(o => o.value) : el.value;
  el.innerHTML = (blank ? `<option value="">— none —</option>` : "") + header.map(h => `<option>${esc(h)}</option>`).join("");
  if (multiple){ const want = prev.filter(v => header.includes(v)); (want.length ? want : pick).forEach(v => { const o = [...el.options].find(o => o.value === v); if (o) o.selected = true; }); return; }
  if (header.includes(prev)) el.value = prev; else { const g = header.find(h => guess.test(h)); el.value = g ?? (blank ? "" : header[0]); }
}
const RX = { gen:/^(gen|genotype|entry|variety|line|cultivar|accession|treatment|trt|g)$/i, rep:/^(rep|replication|block|blk|r)$/i, env:/^(env|environment|location|loc|site|year|season|e)$/i,
  id:/^(id|animal|animal_id|ind|individual|tag|calf|name)$/i, sire:/^(sire|father|s|sire_id)$/i, dam:/^(dam|mother|d|dam_id)$/i, grp:/^(group|breed|pop|population|cluster)$/i };

/* ================= seeded random numbers for example data ================= */
function rng(seed){ let s = seed >>> 0; const u = () => { s = (s + 0x6D2B79F5) >>> 0; let z = s; z = Math.imul(z ^ (z >>> 15), z | 1); z ^= z + Math.imul(z ^ (z >>> 7), z | 61); return ((z ^ (z >>> 14)) >>> 0) / 4294967296; };
  const n = () => { let a = 0; while (!a) a = u(); return Math.sqrt(-2*Math.log(a)) * Math.cos(2*Math.PI*u()); }; return { u, n }; }

/* =====================================================================
   FARMER MODE
   ===================================================================== */
const SPECIES = [
 {k:"dairy", en:"Dairy cattle", am:"የወተት ከብት", tEn:"Milk yield (litres per lactation)", tAm:"የወተት ምርት (ሊትር በአንድ የማለቢያ ጊዜ)", mean:1500, sd:450, h2:0.25, pm:5, pf:80, L:5.5},
 {k:"beef", en:"Beef or draught cattle", am:"የሥጋ ወይም የሥራ ከብት", tEn:"Yearling weight (kg)", tAm:"የአንድ ዓመት ክብደት (ኪ.ግ)", mean:180, sd:25, h2:0.30, pm:5, pf:80, L:5},
 {k:"sheep", en:"Sheep", am:"በግ", tEn:"Six-month weight (kg)", tAm:"የስድስት ወር ክብደት (ኪ.ግ)", mean:20, sd:3, h2:0.25, pm:5, pf:80, L:3.5},
 {k:"goat", en:"Goats", am:"ፍየል", tEn:"Six-month weight (kg)", tAm:"የስድስት ወር ክብደት (ኪ.ግ)", mean:15, sd:2.5, h2:0.25, pm:5, pf:80, L:3.5},
 {k:"chicken", en:"Chickens", am:"ዶሮ", tEn:"Eggs per hen per year", tAm:"በዓመት የአንድ ዶሮ እንቁላል ብዛት", mean:120, sd:25, h2:0.25, pm:10, pf:50, L:1},
 {k:"crop", en:"Crop (seed-propagated)", am:"ሰብል (በዘር የሚራባ)", tEn:"Grain yield (t/ha)", tAm:"የእህል ምርት (ቶን በሄክታር)", mean:3, sd:0.4, h2:0.40, pm:10, pf:10, L:5, plant:true}
];
function fillFarmerSelects(){
  const sp = $("#g-species"), cur = sp.value || store.get("species") || "dairy";
  sp.innerHTML = SPECIES.map(s => `<option value="${s.k}">${esc(L(s.en, s.am))}</option>`).join(""); sp.value = cur;
  const a = $("#c-a").value || "A", b = $("#c-b").value || "B";
  const opts = [[0,`100% ${a}`],[0.25,`25% ${b} · 75% ${a}`],[0.5,`50% ${b} · 50% ${a} (F1)`],[0.625,`62.5% ${b}`],[0.75,`75% ${b} · 25% ${a}`],[0.875,`87.5% ${b}`],[1,`100% ${b}`]];
  for (const id of ["#c-s","#c-d"]){ const el = $(id), v = el.value || (id === "#c-s" ? "1" : "0"); el.innerHTML = opts.map(([f,l]) => `<option value="${f}">${esc(l)}</option>`).join(""); el.value = v; }
  const rel = $("#i-rel"), rv = rel.value || "unrelated";
  rel.innerHTML = [["unrelated","Not related","ዝምድና የላቸውም"],["firstCousins","First cousins (share grandparents)","የአጎት/የአክስት ልጆች (አያት ይጋራሉ)"],["halfSibs","Half brother and sister (same father or mother)","ግማሽ ወንድምና እህት (አንድ አባት ወይም እናት)"],["uncleNiece","Uncle and niece / aunt and nephew","አጎትና የወንድም ልጅ"],["fullSibs","Full brother and sister","ሙሉ ወንድምና እህት"],["parentOffspring","Father and daughter / mother and son","አባትና ሴት ልጁ / እናትና ወንድ ልጇ"]]
    .map(([k,en,am]) => `<option value="${k}">${esc(L(en,am))}</option>`).join(""); rel.value = rv;
}
function applySpecies(k){ const s = SPECIES.find(x => x.k === k) || SPECIES[0];
  $("#g-trait").value = L(s.tEn, s.tAm); $("#g-mean").value = s.mean; $("#g-sd").value = s.sd; $("#g-h2").value = s.h2; $("#g-pm").value = s.pm; $("#g-pf").value = s.pf; $("#g-L").value = s.L; store.set("species", k); }
$("#g-species").addEventListener("change", e => { applySpecies(e.target.value); renderGain(); });
function renderGain(){
  const s = SPECIES.find(x => x.k === $("#g-species").value) || SPECIES[0], plant = !!s.plant;
  $("#g-h2v").textContent = (+$("#g-h2").value).toFixed(2);
  $("#g-pf").closest("label").classList.toggle("hidden", plant);
  $("#g-pm-l").textContent = plant ? t("pPlants") : t("pMale");
  $("#g-L").previousElementSibling.textContent = plant ? (LANG === "am" ? t("cycle") : "Breeding cycle length (years from crossing to using the selected lines as parents)") : t("genInt");
  const o = { mean:+$("#g-mean").value, sd:+$("#g-sd").value, h2:+$("#g-h2").value, pMale:+$("#g-pm").value/100, pFemale:(plant ? +$("#g-pm").value : +$("#g-pf").value)/100, Lmale:+$("#g-L").value, years:Math.max(1, Math.round(+$("#g-years").value || 10)) };
  const out = $("#g-out"); out.innerHTML = "";
  if (!(o.sd > 0 && o.h2 > 0 && o.pMale > 0 && o.pMale <= 1 && o.pFemale > 0 && o.pFemale <= 1 && o.Lmale > 0)){ out.innerHTML = `<div class="warnbox">${L("Please fill in all values (percentages between 0.1 and 100).","እባክዎ ሁሉንም ቁጥሮች ያስገቡ (መቶኛ ከ0.1 እስከ 100)።")}</div>`; return; }
  const r = GEN.selectionResponse(o), trait = $("#g-trait").value, d = Math.abs(r.perYear) < 1 ? 2 : 1;
  out.innerHTML = `<div class="cards">
     <div class="card"><div class="l">${L("Gain per year","በዓመት የሚገኝ ጭማሪ")}</div><div class="big">+${fmt(r.perYear, d+1)}</div><div class="l">${fmt(r.pctPerYear,2)}% ${L("of the average","ከአማካዩ")}</div></div>
     <div class="card"><div class="l">${L(`After ${o.years} years`, `ከ${o.years} ዓመት በኋላ`)}</div><div class="big">${fmt(r.newMean, d)}</div><div class="l">${L("from","ከ")} ${fmt(o.mean, d)} (+${fmt(r.total, d)})</div></div>
     <div class="card"><div class="l">${L("Selection intensity","የምርጫ ጥንካሬ")}</div><div class="big" style="font-size:1.5rem">${fmt(r.im,2)}${plant?"":" / "+fmt(r.iF,2)}</div><div class="l">${plant?L("selected plants","የተመረጡ ተክሎች"):L("males / females","ወንድ / ሴት")}</div></div>
   </div>
   <div class="say">${L(
     `If you keep the best ${fmt(o.pMale*100,1)}% of ${plant?"plants or lines":"males"}${plant?"":` and the best ${fmt(o.pFemale*100,0)}% of females`} as parents, <b>${esc(trait)}</b> is expected to rise by about <b>${fmt(r.perYear, d+1)} per year</b>, from ${fmt(o.mean, d)} to about <b>${fmt(r.newMean, d)}</b> in ${o.years} years. The gain adds up every generation and is permanent, because it is in the genes.`,
     `ምርጦቹን ${fmt(o.pMale*100,1)}% ${plant?"ተክሎች ወይም መስመሮች":"ወንዶች"}${plant?"":` እና ምርጦቹን ${fmt(o.pFemale*100,0)}% ሴቶች`} ለዘር ብቻ ካቆዩ፣ <b>${esc(trait)}</b> በዓመት በግምት <b>${fmt(r.perYear, d+1)}</b> ይጨምራል፤ በ${o.years} ዓመት ከ${fmt(o.mean, d)} ወደ <b>${fmt(r.newMean, d)}</b> ገደማ ይደርሳል። ጭማሪው በዘር ውስጥ ስለሆነ በየትውልዱ ይደመራል፣ ቋሚም ነው።`)}</div>
   <p class="muted small">${L("Biggest levers: choose fewer, better males (the male side usually gives most of the progress), keep accurate records, and use young parents so generations turn over faster. Good feeding and health care add on top of genetic gain.",
     "ትልቁ መፍትሔ፦ ጥቂትና ምርጥ ወንዶችን ይምረጡ (አብዛኛው ዕድገት ከወንዱ ወገን ይመጣል)፣ ትክክለኛ መዝገብ ይያዙ፣ ትውልድ በፍጥነት እንዲተካ ወጣት ወላጆችን ይጠቀሙ። ጥሩ መኖና የጤና እንክብካቤ በዘር ዕድገት ላይ ተጨማሪ ይሆናል።")}</p>`;
  const tr = r.trajectory; out.appendChild(figure(L(`Expected improvement: ${trait}`, `የሚጠበቅ ዕድገት፦ ${trait}`), (ctx, W, H) => {
    const box = {x0:150, x1:W-60, y0:150, y1:H-140}; const yr = axisRange(Math.min(...tr.map(p=>p.mean)), Math.max(...tr.map(p=>p.mean))); const xr = axisRange(0, o.years, Math.min(10, o.years));
    const A = axes(ctx, box, xr, yr, L("Years from now","ከአሁን ጀምሮ ዓመታት"), trait);
    ctx.strokeStyle = FC.brand; ctx.lineWidth = 6; ctx.beginPath(); tr.forEach((p,i) => i ? ctx.lineTo(A.X(p.year), A.Y(p.mean)) : ctx.moveTo(A.X(p.year), A.Y(p.mean))); ctx.stroke();
    ctx.fillStyle = FC.brand; for (const p of tr){ ctx.beginPath(); ctx.arc(A.X(p.year), A.Y(p.mean), 7, 0, 7); ctx.fill(); }
    ctx.font = `700 24px ${FONT}`; ctx.textAlign = "right"; ctx.textBaseline = "bottom"; ctx.fillText(fmt(r.newMean, d), A.X(o.years), A.Y(r.newMean) - 14);
  }, {sub: L(`h² = ${o.h2}, ${fmt(o.pMale*100,1)}% ${plant?"selected":"of males"}${plant?"":`, ${fmt(o.pFemale*100,0)}% of females`}, generation interval ${o.Lmale} years`, `h² = ${o.h2}፣ የትውልድ ክፍተት ${o.Lmale} ዓመት`)}));
}
["#g-trait","#g-mean","#g-sd","#g-h2","#g-pm","#g-pf","#g-L","#g-years"].forEach(id => $(id).addEventListener("input", renderGain));

function renderCross(){
  const A = $("#c-a").value || "A", B = $("#c-b").value || "B", mA = +$("#c-ma").value, mB = +$("#c-mb").value, h = +$("#c-h").value;
  const sB = +$("#c-s").value, dB = +$("#c-d").value;
  const comp = f => ({[A]:1-f, [B]:f}), means = {[A]:mA, [B]:mB};
  const r = GEN.crossPerformance(comp(sB), comp(dB), means, h, true);
  const pB = r.comp[B] || 0, out = $("#c-out");
  const sys = [
    [L(`${A} × ${A} (pure ${A})`, `${A} × ${A}`), comp(0), comp(0)], [L(`${B} × ${A} (F1)`, `${B} × ${A} (F1)`), comp(1), comp(0)],
    [L(`${B} × F1 (75% ${B})`, `${B} × F1 (75% ${B})`), comp(1), comp(0.5)], [L(`${A} × F1 (25% ${B})`, `${A} × F1 (25% ${B})`), comp(0), comp(0.5)],
    [L("F1 × F1 (F2)", "F1 × F1 (F2)"), comp(0.5), comp(0.5)], [L(`${B} × ${B} (pure ${B})`, `${B} × ${B}`), comp(1), comp(1)] ].map(([name, s, d]) => ({name, ...GEN.crossPerformance(s, d, means, h, true)}));
  const add = mA*0.5 + mB*0.5;
  sys.push({name:L("Two-breed rotation (long-term)","ሁለት ዝርያ በፈረቃ (በረጅም ጊዜ)"), comp:{[A]:0.5,[B]:0.5}, H:GEN.ROTATION_H(2), predicted: add + GEN.ROTATION_H(2)*add*h/100});
  sys.push({name:L("Synthetic 50:50 (mated among themselves)","50:50 ድብልቅ ዝርያ (እርስ በርስ)"), comp:{[A]:0.5,[B]:0.5}, H:GEN.COMPOSITE_H(2), predicted: add + GEN.COMPOSITE_H(2)*add*h/100});
  out.innerHTML = `<div class="cards">
     <div class="card"><div class="l">${L("Offspring breed share","የልጆቹ የዝርያ ድርሻ")}</div><div class="big" style="font-size:1.5rem">${fmt(pB*100,1)}% ${esc(B)}</div><div class="l">${fmt((1-pB)*100,1)}% ${esc(A)}</div></div>
     <div class="card"><div class="l">${L("Hybrid vigour kept","የቀረው የዲቃላ ብርታት")}</div><div class="big">${fmt(r.H*100,0)}%</div><div class="l">${L("of full F1 heterosis","ከሙሉ F1 ብርታት")}</div></div>
     <div class="card"><div class="l">${L("Expected performance","የሚጠበቅ አፈጻጸም")}</div><div class="big">${fmt(r.predicted,0)}</div><div class="l">${fmt(r.additive,0)} ${L("from breeds","ከዝርያዎች")} + ${fmt(r.heterosisEffect,0)} ${L("from heterosis","ከዲቃላ ብርታት")}</div></div>
   </div>
   <div class="say">${L(`Offspring will be about <b>${fmt(pB*100,1)}% ${esc(B)}</b>, keep <b>${fmt(r.H*100,0)}%</b> of the possible hybrid vigour and are expected to give about <b>${fmt(r.predicted,0)}</b>.`,
     `ልጆቹ በግምት <b>${fmt(pB*100,1)}% ${esc(B)}</b> ይሆናሉ፣ ከሚቻለው የዲቃላ ብርታት <b>${fmt(r.H*100,0)}%</b> ይይዛሉ፣ በአማካይ <b>${fmt(r.predicted,0)}</b> ገደማ ይሰጣሉ ተብሎ ይጠበቃል።`)}</div>
   ${pB > 0.5 ? `<div class="warnbox">${L(`More than half ${esc(B)} blood usually needs better feed, housing and disease control. Where these are limited, a 50% or lower share often performs best.`, `ከግማሽ በላይ የ${esc(B)} ደም ያላቸው እንስሳት የተሻለ መኖ፣ መጠለያና የበሽታ ቁጥጥር ይፈልጋሉ። እነዚህ ውስን ከሆኑ 50% ወይም ከዚያ ያነሰ ድርሻ ብዙውን ጊዜ የተሻለ ውጤት ይሰጣል።`)}</div>` : ""}
   <h3>${L("Compare common mating systems","የተለመዱ የማዳቀል ዘዴዎች ንጽጽር")}</h3>`;
  out.appendChild(table([{h:L("System","ዘዴ"), k:"name"}, {h:`% ${esc(B)}`, k:"pB", n:1, html:r => fmt(100*(r.comp[B]||0),1)}, {h:L("Hybrid vigour kept","የቀረ ብርታት"), k:"H", n:1, html:r => fmt(100*r.H,0)+"%"}, {h:L("Expected performance","የሚጠበቅ አፈጻጸም"), k:"predicted", n:1, html:r => `<b>${fmt(r.predicted,0)}</b>`}], sys));
  out.appendChild(figure(L("Expected performance of mating systems","የማዳቀል ዘዴዎች የሚጠበቅ አፈጻጸም"), (ctx, W, H) => {
    const box = {x0:520, x1:W-140, y0:140, y1:H-110}, n = sys.length, mx = Math.max(...sys.map(s=>s.predicted))*1.08, xr = axisRange(0, mx, 5);
    ctx.font = `400 18px ${FONT}`; ctx.fillStyle = FC.muted; ctx.textAlign = "center"; ctx.textBaseline = "top";
    for (let v = 0; v <= xr.hi+1e-9; v += xr.step){ const x = box.x0 + v/xr.hi*(box.x1-box.x0); ctx.strokeStyle = FC.grid; ctx.lineWidth = 1.5; ctx.beginPath(); ctx.moveTo(x, box.y0-6); ctx.lineTo(x, box.y1); ctx.stroke(); ctx.fillText(tickLabel(v, xr.step), x, box.y1+8); }
    const bh = (box.y1-box.y0)/n;
    sys.forEach((s,i) => { const y = box.y0 + i*bh + bh*0.18, h_ = bh*0.64, wA = (s.predicted - (s.heterosisEffect ?? s.predicted - (mA*(s.comp[A]||0)+mB*(s.comp[B]||0))))/xr.hi*(box.x1-box.x0), wT = s.predicted/xr.hi*(box.x1-box.x0);
      ctx.fillStyle = FC.brand; ctx.fillRect(box.x0, y, wA, h_); ctx.fillStyle = FC.b; ctx.fillRect(box.x0+wA, y, wT-wA, h_);
      ctx.fillStyle = FC.ink; ctx.font = `500 20px ${FONT}`; ctx.textAlign = "right"; ctx.textBaseline = "middle"; ctx.fillText(s.name.length > 40 ? s.name.slice(0,39)+"…" : s.name, box.x0-14, y+h_/2);
      ctx.textAlign = "left"; ctx.font = `700 20px ${FONT}`; ctx.fillText(fmt(s.predicted,0), box.x0+wT+10, y+h_/2); });
    legend(ctx, [{label:L("From breed averages","ከዝርያ አማካይ"), c:FC.brand}, {label:L("From hybrid vigour","ከዲቃላ ብርታት"), c:FC.b}], 40, 116);
  }, {sub: `${A} = ${fmt(mA,0)}, ${B} = ${fmt(mB,0)}, ${L("heterosis","ዲቃላ ብርታት")} ${fmt(h,1)}%`}));
}
["#c-a","#c-b"].forEach(id => $(id).addEventListener("input", () => { fillFarmerSelects(); renderCross(); }));
["#c-ma","#c-mb","#c-h","#c-s","#c-d"].forEach(id => $(id).addEventListener("input", renderCross));

function renderInb(){
  const k = $("#i-rel").value || "unrelated", F = GEN.MATING_F[k] || 0, out = $("#i-out");
  const level = F >= 0.125 ? "l" : F >= 0.0625 ? "m" : "h";
  const msg = { h: L("Safe. No inbreeding expected from this mating.", "ደህና ነው። ከዚህ ማዳቀል የዘመድ ውርስ አይጠበቅም።"),
    m: L("Moderate risk. Acceptable now and then, but avoid making it a habit.", "መካከለኛ አደጋ። አልፎ አልፎ ቢሆን ይቻላል፣ ልማድ ግን አያድርጉት።"),
    l: L("High risk. Avoid this mating: use a male from another herd or village, or artificial insemination.", "ከፍተኛ አደጋ። ይህን ማዳቀል ያስወግዱ፤ ከሌላ መንጋ ወይም መንደር የመጣ ወንድ ወይም ሰው ሠራሽ ማዳቀል ይጠቀሙ።") }[level];
  out.innerHTML = `<div class="cards"><div class="card"><div class="l">${L("Inbreeding of the offspring","የልጁ የዘመድ ውርስ")}</div><div class="big">${fmt(F*100,2)}%</div><div class="l"><span class="pill ${level}">${{h:L("low","ዝቅተኛ"),m:L("moderate","መካከለኛ"),l:L("high","ከፍተኛ")}[level]}</span></div></div></div><div class="say">${msg}</div>
   <p class="muted small">${L("As a rule of thumb, each 1% of inbreeding lowers production and survival a little; full-sib or parent–offspring matings (25%) often cause clear losses.", "በአጠቃላይ እያንዳንዱ 1% የዘመድ ውርስ ምርትንና መትረፍን በትንሹ ይቀንሳል፤ የሙሉ ወንድም-እህት ወይም የወላጅ-ልጅ ማዳቀል (25%) ግልጽ ጉዳት ያመጣል።")}</p>`;
}
$("#i-rel").addEventListener("change", renderInb);
function renderNe(){
  const nm = Math.max(1, +$("#i-nm").value || 1), nf = Math.max(1, +$("#i-nf").value || 1), r = GEN.effectiveSize(nm, nf), out = $("#i-ne");
  const needM = nf > 12.5 ? Math.ceil(50*nf/(4*nf-50)) : null; const ok = r.Ne >= 50;
  const gen10 = r.genToF(0.10);
  out.innerHTML = `<div class="cards">
    <div class="card"><div class="l">${L("Effective population size (Ne)","ውጤታማ የመንጋ መጠን (Ne)")}</div><div class="big">${fmt(r.Ne,1)}</div><div class="l"><span class="pill ${ok?"h":r.Ne>=25?"m":"l"}">${ok?L("good","ጥሩ"):L("too small","በጣም ትንሽ")}</span></div></div>
    <div class="card"><div class="l">${L("New inbreeding per generation","በየትውልዱ አዲስ የዘመድ ውርስ")}</div><div class="big">${fmt(r.dF*100,2)}%</div></div>
    <div class="card"><div class="l">${L("Inbreeding after 10 generations","ከ10 ትውልድ በኋላ")}</div><div class="big">${fmt(r.F10*100,1)}%</div></div></div>
   <div class="say">${ok ? L(`With ${nm} breeding males and ${nf} females, inbreeding stays low (under 1% per generation).`, `በ${nm} የዘር ወንዶችና በ${nf} ሴቶች የዘመድ ውርስ ዝቅተኛ ሆኖ ይቆያል (በየትውልዱ ከ1% በታች)።`)
     : L(`With ${nm} breeding male${nm>1?"s":""}, inbreeding reaches 10% in about ${Math.max(1, Math.round(gen10))} generation${Math.max(1, Math.round(gen10)) === 1 ? "" : "s"}. ${needM ? `To keep it under 1% per generation with ${nf} females, use at least <b>${needM} males</b>, or exchange males with other herds or villages regularly.` : "Use more breeding males or exchange males with other herds."}`,
         `በ${nm} የዘር ወንድ የዘመድ ውርስ በ${fmt(gen10,0)} ትውልድ ገደማ 10% ይደርሳል። ${needM ? `ከ${nf} ሴቶች ጋር በየትውልዱ ከ1% በታች ለማቆየት ቢያንስ <b>${needM} ወንዶች</b> ይጠቀሙ፣ ወይም ከሌሎች መንጋዎችና መንደሮች ጋር ወንዶችን በየጊዜው ይለዋወጡ።` : "ተጨማሪ የዘር ወንዶችን ይጠቀሙ ወይም ከሌሎች መንጋዎች ጋር ይለዋወጡ።"}`)}</div>
   <p class="muted small">${L("Also replace or swap a breeding male before his daughters are old enough to be mated, so he does not mate his own daughters.", "እንዲሁም የዘር ወንዱን ሴት ልጆቹ ለማዳቀል ከመድረሳቸው በፊት ይቀይሩ ወይም ይለዋወጡ፤ ከራሱ ሴት ልጆች ጋር እንዳይዳቀል።")}</p>`;
}
["#i-nm","#i-nf"].forEach(id => $(id).addEventListener("input", renderNe));

/* =====================================================================
   RESEARCH MODE
   ===================================================================== */
const cls = (v, lo, hi) => v < lo ? `<span class="pill l">low</span>` : v <= hi ? `<span class="pill m">moderate</span>` : `<span class="pill h">high</span>`;

/* ---------- 1. Field trial (RCBD) ---------- */
let TRIAL = null;
function trialColumns(){ try { const {header} = parseCSV(textOf("t-csv")); fillCols("#t-gen", header, RX.gen); fillCols("#t-rep", header, RX.rep); } catch(e){} }
$("#t-csv").addEventListener("input", trialColumns);
$("#t-ex").onclick = () => {
  const R = rng(11), traits = ["grain_yield_t_ha","plant_height_cm","days_to_heading","thousand_kernel_wt_g","spikes_per_m2"], gens = Array.from({length:14}, (_,i) => `DW-${String(i+1).padStart(2,"0")}`);
  const g = gens.map(() => { const a = R.n(), b = R.n(), c = R.n(); return [0.45*a+0.15*c, 6*b+3*a, 2.5*R.n()-0.8*a, 3*c+1.2*a, 35*a-20*c]; });
  const base = [3.6, 92, 68, 42, 330], err = [0.25, 3.5, 1.4, 1.6, 28], lines = ["genotype,rep," + traits.join(",")];
  for (const [i,ge] of gens.entries()) for (let r = 1; r <= 3; r++){ const blk = [0.1,-0.05,-0.05][r-1]; lines.push([ge, r, ...traits.map((_,k) => (base[k] + g[i][k] + blk*base[k]*0.1 + err[k]*R.n()).toFixed(k===0?2:1))].join(",")); }
  setText("t-csv", lines.join("\n")); };
$("#t-run").onclick = () => { const out = $("#t-out"); try {
  const {header, rows} = parseCSV(textOf("t-csv")); const gc = $("#t-gen").value, rc = $("#t-rep").value;
  const traits = header.filter(h => h !== gc && h !== rc && rows.some(r => isFinite(num(r[h]))) && rows.filter(r => isFinite(num(r[h]))).length >= rows.length*0.5);
  if (!traits.length) throw new Error("No numeric trait columns found");
  const data = rows.map(r => ({gen:r[gc], rep:r[rc], values:Object.fromEntries(traits.map(t_ => [t_, num(r[t_])]))}));
  const basis = $("#t-basis").value, sel = $("#t-sel").value;
  const ok = [], bad = []; const A = {};
  for (const tr of traits){ try { A[tr] = GEN.rcbdAnova(data, tr); ok.push(tr); } catch(e){ bad.push(e.message); } }
  if (!ok.length) throw new Error(bad[0]);
  TRIAL = {data, traits: ok, A, basis, sel}; renderTrial(bad);
 } catch(e){ errorBox(out, e); } };
function renderTrial(bad){
  const {data, traits, A, basis, sel} = TRIAL, out = $("#t-out"); out.innerHTML = "";
  const a0 = A[traits[0]], P = traits.map(tr => GEN.geneticParameters(A[tr], {basis, sel}));
  const p1 = panel(`<h2>Analysis of variance</h2><p class="muted small">${a0.g} genotypes × ${a0.r} replications, randomised complete block design. Mean squares; * p &lt; 0.05, ** p &lt; 0.01, *** p &lt; 0.001, ns not significant.</p>${bad.length ? `<div class="warnbox">Skipped: ${bad.map(esc).join("; ")}</div>` : ""}`);
  p1.appendChild(table([{h:"Trait", k:"trait"}, {h:`Replication (df ${a0.df.rep})`, k:"r", n:1, html:x => `${fmt(x.MS.rep,3)} <span class="sig">${stars(x.p.rep)}</span>`, csv:x => x.MS.rep},
    {h:`Genotype (df ${a0.df.gen})`, k:"g", n:1, html:x => `${fmt(x.MS.gen,3)} <span class="sig">${stars(x.p.gen)}</span>`, csv:x => x.MS.gen}, {h:"p (genotype)", k:"pg", n:1, html:x => fmtP(x.p.gen), csv:x => x.p.gen},
    {h:`Error (df ${a0.df.err})`, k:"e", n:1, html:x => fmt(x.MS.err,3), csv:x => x.MS.err}, {h:"Mean", k:"GM", n:1, html:x => fmt(x.GM,2), csv:x => x.GM}, {h:"CV (%)", k:"CV", n:1, html:x => fmt(x.CV,2), csv:x => x.CV}, {h:"LSD (5%)", k:"LSD5", n:1, html:x => fmt(x.LSD5,3), csv:x => x.LSD5}],
    traits.map(tr => A[tr]), {csvName:"anova_rcbd.csv"}));
  out.appendChild(p1);
  const p2 = panel(`<h2>Genetic variability, heritability and genetic advance</h2><p class="muted small">Variance components from expected mean squares (σ²g = (MSg − MSe)/r; σ²e = MSe), ${basis === "plot" ? "plot basis σ²p = σ²g + σ²e" : "entry-mean basis σ²p = σ²g + σ²e/r"}. GA = k·σp·H² with k = ${GEN.K_SEL[sel]} (${sel}% selected). Classes: GCV/PCV low &lt;10, moderate 10–20, high &gt;20% (Sivasubramanian &amp; Menon 1973); H² low &lt;30, moderate 30–60, high &gt;60% (Robinson et al. 1949; Johnson et al. 1955); GAM low &lt;10, moderate 10–20, high &gt;20% (Johnson et al. 1955).</p>`);
  p2.appendChild(table([{h:"Trait", k:"trait"}, {h:"Mean", k:"mean", n:1, f:v => fmt(v,2)}, {h:"Range", k:"range", html:x => `${fmt(x.range[0],2)}–${fmt(x.range[1],2)}`, csv:x => `${x.range[0]}-${x.range[1]}`},
    {h:"σ²g", k:"vg", n:1, html:x => fmt(x.vg,3) + (x.negativeVg ? " †" : ""), csv:x => x.vg}, {h:"σ²e", k:"ve", n:1, f:v => fmt(v,3)}, {h:"σ²p", k:"vp", n:1, f:v => fmt(v,3)},
    {h:"GCV (%)", k:"GCV", n:1, html:x => `${fmt(x.GCV,2)} ${cls(x.GCV,10,20)}`, csv:x => x.GCV}, {h:"PCV (%)", k:"PCV", n:1, html:x => `${fmt(x.PCV,2)} ${cls(x.PCV,10,20)}`, csv:x => x.PCV},
    {h:"H² (%)", k:"H2", n:1, html:x => `${fmt(100*x.H2,1)} ${cls(100*x.H2,30,60)}`, csv:x => 100*x.H2}, {h:"GA", k:"GA", n:1, f:v => fmt(v,3)}, {h:"GAM (%)", k:"GAM", n:1, html:x => `${fmt(x.GAM,2)} ${cls(x.GAM,10,20)}`, csv:x => x.GAM}], P, {csvName:"genetic_parameters.csv"}));
  if (P.some(x => x.negativeVg)) p2.insertAdjacentHTML("beforeend", `<p class="muted small">† Genotype mean square was smaller than the error mean square, so σ²g was set to 0.</p>`);
  p2.appendChild(figure("Genotypic and phenotypic coefficients of variation", (ctx, W, H) => {
    const box = {x0:150, x1:W-60, y0:160, y1:H-170}, n = P.length, mx = Math.max(...P.map(x => Math.max(x.PCV, x.GCV, 100*x.H2/5))), yr = axisRange(0, mx*1.1);
    axes(ctx, box, null, yr, "", "Coefficient of variation (%)");
    const bw = (box.x1-box.x0)/n, w = Math.min(70, bw*0.32);
    P.forEach((x,i) => { const cx = box.x0 + bw*i + bw/2, Y = v => box.y1 - v/yr.hi*(box.y1-box.y0);
      [[x.GCV, FC.brand, -w], [x.PCV, FC.b, 0]].forEach(([v,c,dx]) => { ctx.fillStyle = c; ctx.fillRect(cx+dx, Y(v), w, box.y1-Y(v)); ctx.fillStyle = FC.ink; ctx.font = `600 17px ${FONT}`; ctx.textAlign = "center"; ctx.textBaseline = "bottom"; ctx.fillText(fmt(v,1), cx+dx+w/2, Y(v)-4); });
      ctx.font = `500 18px ${FONT}`; ctx.textBaseline = "top"; ctx.fillText(x.trait.length > 22 ? x.trait.slice(0,21)+"…" : x.trait, cx, box.y1+12); ctx.fillStyle = FC.muted; ctx.fillText(`H² ${fmt(100*x.H2,0)}%`, cx, box.y1+38); });
    legend(ctx, [{label:"GCV", c:FC.brand}, {label:"PCV", c:FC.b}], 40, 128);
  }, {sub:`${a0.g} genotypes, ${a0.r} replications, ${basis === "plot" ? "plot" : "entry-mean"} basis`}));
  out.appendChild(p2);
  // genotype means
  const gens = a0.gens, means = gens.map((g_, i) => ({gen:g_, ...Object.fromEntries(traits.map(tr => [tr, A[tr].gMeans[A[tr].gens.indexOf(g_)]]))}));
  const p3 = panel(`<h2>Genotype means</h2><p class="muted small">Sorted by ${esc(traits[0])}. Differences larger than the LSD (5%) are significant.</p>`);
  p3.appendChild(table([{h:"Genotype", k:"gen"}, ...traits.map(tr => ({h:esc(tr), k:tr, n:1, f:v => fmt(v,2)}))], [...means].sort((x,y) => y[traits[0]]-x[traits[0]]), {csvName:"genotype_means.csv"}));
  p3.insertAdjacentHTML("beforeend", `<p class="small muted">Grand mean: ${traits.map(tr => `${esc(tr)} ${fmt(A[tr].GM,2)}`).join(" · ")}<br>LSD (5%): ${traits.map(tr => `${esc(tr)} ${fmt(A[tr].LSD5,3)}`).join(" · ")}</p>`);
  out.appendChild(p3);
  if (traits.length >= 2){
    let C; try { C = GEN.traitCorrelations(data, traits, {basis}); } catch(e){ C = null; }
    if (C){
      const p4 = panel(`<h2>Trait associations</h2><p class="muted small">Upper triangle: genotypic correlation (r<sub>g</sub>); lower triangle: phenotypic correlation (r<sub>p</sub>, significance from t with ${C.nGen-2} df). From analysis of covariance (Johnson et al. 1955).</p>`);
      const rows = traits.map((x,i) => ({trait:x, ...Object.fromEntries(traits.map((y,j) => [y, i===j ? "1" : i<j ? fmt(C.rg[x+"|"+y],3) : `${fmt(C.rp[x+"|"+y],3)}${stars(C.pRp[x+"|"+y])==="ns"?"":stars(C.pRp[x+"|"+y])}`]))}));
      p4.appendChild(table([{h:"", k:"trait"}, ...traits.map(y => ({h:esc(y), k:y, n:1}))], rows, {csvName:"correlations_rg_upper_rp_lower.csv"}));
      const pathDiv = document.createElement("div"); pathDiv.innerHTML = `<h3>Path coefficient analysis (genotypic)</h3><div class="row"><label class="f">Dependent trait<select id="t-dep">${traits.map(x => `<option>${esc(x)}</option>`).join("")}</select></label><label class="f">Correlations<select id="t-pbasis"><option value="g">Genotypic</option><option value="p">Phenotypic</option></select></label></div><div id="t-path"></div>`;
      p4.appendChild(pathDiv);
      const drawPath = () => { const dep = $("#t-dep").value, R = $("#t-pbasis").value === "g" ? C.rg : C.rp, box = $("#t-path"); box.innerHTML = "";
        try { const pa = GEN.pathAnalysis(R, traits, dep);
          const rows2 = pa.traits.map((x,i) => ({trait:x, ...Object.fromEntries(pa.traits.map((y,j) => [y, pa.indirect[i][j]])), total:pa.total[i]}));
          box.appendChild(table([{h:"Trait", k:"trait"}, ...pa.traits.map((y,j) => ({h:`via ${esc(y)}`, k:y, n:1, html:r => { const v = r[y]; return r.trait === y ? `<b>${fmt(v,3)}</b>` : fmt(v,3); }, csv:r => r[y]})), {h:`r with ${esc(dep)}`, k:"total", n:1, f:v => fmt(v,3)}], rows2, {csvName:`path_${slug(dep)}.csv`}));
          box.insertAdjacentHTML("beforeend", `<p class="muted small">Bold diagonal = direct effects; other cells = indirect effects through the column trait (Dewey &amp; Lu 1959). Residual effect = ${fmt(pa.residual,3)} (R² = ${fmt(pa.R2,3)}).</p>`); }
        catch(e){ box.innerHTML = `<div class="warnbox">Path analysis is not possible here: ${esc(e.message)} (often because a genotypic variance is zero or traits are almost perfectly correlated).</div>`; } };
      out.appendChild(p4); $("#t-dep").onchange = drawPath; $("#t-pbasis").onchange = drawPath; drawPath();
      // selection index
      const p5 = panel(`<h2>Selection index (Smith–Hazel)</h2><p class="muted small">Weights are the relative economic value of one unit of each trait (use negative values for traits you want lower, e.g. days to heading). Uses the genotypic and phenotypic (co)variances above.</p>
        <div class="row">${traits.map((x,i) => `<label class="f">${esc(x)}<input type="number" step="any" data-w="${esc(x)}" value="${i===0?1:0}" style="width:120px"></label>`).join("")}<button class="btn" id="t-idx">Calculate index</button></div><div id="t-idxout"></div>`);
      out.appendChild(p5);
      $("#t-idx").onclick = () => { const box = $("#t-idxout"); box.innerHTML = "";
        try { const w = traits.map(x => +p5.querySelector(`[data-w="${CSS.escape(x)}"]`).value || 0);
          const Pm = traits.map(x => traits.map(y => C.covP[x+"|"+y])), Gm = traits.map(x => traits.map(y => C.covG[x+"|"+y]));
          const si = GEN.selectionIndex(Pm, Gm, w);
          const ranked = means.map(m => ({gen:m.gen, I: si.b.reduce((s,b,k) => s + b*(m[traits[k]] - A[traits[k]].GM), 0), ...m})).sort((a,b) => b.I-a.I).map((r,k) => ({...r, rank:k+1}));
          box.innerHTML = `<p>I = ${si.b.map((b,k) => `${k ? (b < 0 ? " − " : " + ") : (b < 0 ? "−" : "")}${fmt(Math.abs(b),4)}·${esc(traits[k])}`).join("")}<br><span class="muted small">Correlation of the index with the breeding objective: ${fmt(si.accuracy,3)}. Expected genetic gain per unit of selection intensity: ${traits.map((x,k) => `${esc(x)} ${fmt(si.gainPerUnitI[k],3)}`).join(" · ")}.</span></p>`;
          box.appendChild(table([{h:"Rank", k:"rank", n:1}, {h:"Genotype", k:"gen"}, {h:"Index", k:"I", n:1, f:v => fmt(v,3)}, ...traits.map(x => ({h:esc(x), k:x, n:1, f:v => fmt(v,2)}))], ranked, {csvName:"selection_index.csv"})); }
        catch(e){ box.innerHTML = `<div class="warnbox">${esc(e.message)}: the phenotypic (co)variance matrix is not positive definite; remove a trait that is almost a copy of another.</div>`; } };
    }
  }
}

/* ---------- 2. Multi-environment trials ---------- */
function metColumns(){ try { const {header} = parseCSV(textOf("m-csv")); fillCols("#m-gen", header, RX.gen); fillCols("#m-env", header, RX.env); fillCols("#m-rep", header, RX.rep, {blank:true});
  const used = [$("#m-gen").value, $("#m-env").value, $("#m-rep").value]; const el = $("#m-y"), prev = el.value; el.innerHTML = header.filter(h => !used.includes(h)).map(h => `<option>${esc(h)}</option>`).join(""); if ([...el.options].some(o => o.value === prev)) el.value = prev; } catch(e){} }
$("#m-csv").addEventListener("input", metColumns); ["#m-gen","#m-env","#m-rep"].forEach(id => $(id).addEventListener("change", metColumns));
$("#m-ex").onclick = () => {
  const R = rng(5), G = 10, E = 6, gens = Array.from({length:G}, (_,i) => `V${i+1}`), envs = ["Site-A 2024","Site-B 2024","Site-C 2024","Site-A 2025","Site-B 2025","Site-C 2025"];
  const gm = gens.map(() => 0.35*R.n()), em = envs.map(() => 0.9*R.n()), u = gens.map(() => R.n()), v = envs.map(() => R.n()), w2 = gens.map(() => R.n()), z = envs.map(() => R.n()), lines = ["genotype,environment,rep,grain_yield_t_ha"];
  gens.forEach((g,i) => envs.forEach((e,j) => { for (let r = 1; r <= 3; r++) lines.push([g, e, r, (3.4 + gm[i] + em[j] + 0.28*u[i]*v[j] + 0.12*w2[i]*z[j] + 0.18*R.n()).toFixed(2)].join(",")); }));
  setText("m-csv", lines.join("\n")); };
$("#m-run").onclick = () => { const out = $("#m-out"); try {
  const {rows} = parseCSV(textOf("m-csv")); const gc = $("#m-gen").value, ec = $("#m-env").value, rc = $("#m-rep").value, yc = $("#m-y").value;
  if (!yc) throw new Error("Choose the trait column");
  const data = rows.map(r => ({gen:r[gc], env:r[ec], rep: rc ? r[rc] : undefined, y:num(r[yc])})).filter(d => d.gen && d.env);
  const M = GEN.metAnalysis(data); renderMet(M, yc);
 } catch(e){ errorBox(out, e); } };
function renderMet(M, trait){
  const out = $("#m-out"); out.innerHTML = "";
  const best = [...M.stability].sort((a,b) => a.rank_YSI - b.rank_YSI)[0], top = [...M.stability].sort((a,b) => b.mean-a.mean)[0];
  out.appendChild(panel(`<h2>Summary</h2><div class="cards"><div class="card"><div class="l">Genotypes × environments</div><div class="big">${M.G} × ${M.E}</div><div class="l">${M.r ? `${M.r} replications` : "means only"}</div></div>
    <div class="card"><div class="l">Highest mean</div><div class="big" style="font-size:1.4rem">${esc(top.gen)}</div><div class="l">${fmt(top.mean,2)} (grand mean ${fmt(M.GM,2)})</div></div>
    <div class="card"><div class="l">Best yield stability index (YSI)</div><div class="big" style="font-size:1.4rem">${esc(best.gen)}</div><div class="l">mean rank ${best.rank_mean} + ASV rank ${best.rank_ASV}</div></div>
    <div class="card"><div class="l">G×E explained by IPCA1 + IPCA2</div><div class="big">${fmt((M.ammi[0]?.pct||0)+(M.ammi[1]?.pct||0),1)}%</div></div></div>`));
  if (M.anova){
    const p = panel(`<h2>Combined analysis of variance with AMMI</h2><p class="muted small">Environment tested against replications within environments; other terms against the pooled error. The G×E sum of squares is partitioned into interaction principal component axes (IPCA; Gollob's degrees of freedom).</p>`);
    const rows = [...M.anova.slice(0,4), ...M.ammi.filter(a => a.df > 0).map(a => ({source:`  ${a.axis}`, df:a.df, SS:a.SS, MS:a.MS, F:a.F, p:a.p, pctSS:null, pctGE:a.pct})), ...M.anova.slice(4)];
    p.appendChild(table([{h:"Source", k:"source", html:r => r.source.startsWith("  ") ? `&nbsp;&nbsp;&nbsp;${esc(r.source.trim())}` : esc(r.source)}, {h:"df", k:"df", n:1}, {h:"SS", k:"SS", n:1, f:v => fmt(v,3)}, {h:"MS", k:"MS", n:1, f:v => fmt(v,3)}, {h:"F", k:"F", n:1, f:v => fmt(v,2)}, {h:"p", k:"p", n:1, html:r => r.p == null ? "–" : `${fmtP(r.p)} <span class="sig">${stars(r.p)}</span>`, csv:r => r.p},
      {h:"% of total SS", k:"pctSS", n:1, f:v => v == null ? "" : fmt(v,1)}, {h:"% of G×E SS", k:"pctGE", n:1, f:v => v == null ? "" : fmt(v,1)}], rows, {csvName:"combined_anova_ammi.csv"}));
    out.appendChild(p);
  } else out.appendChild(panel(`<div class="warnbox">No replication column with equal replications, so the combined ANOVA and the S²d test are not computed. Stability statistics use the genotype × environment means.</div>`));
  const ps = panel(`<h2>Stability statistics</h2><p class="muted small">b and S²d: Eberhart &amp; Russell (1966); b = 1 means average response, b &gt; 1 responsive to good environments, b &lt; 1 better adapted to poor ones; small S²d means predictable. W²: Wricke's ecovalence (share of the G×E sum of squares). ASV: AMMI stability value (Purchase et al. 2000). YSI = rank of mean + rank of ASV (Farshadfar 2008); the lowest YSI combines high yield and stability.</p>`);
  ps.appendChild(table([{h:"Genotype", k:"gen"}, {h:"Mean", k:"mean", n:1, f:v => fmt(v,2)}, {h:"Rank", k:"rank_mean", n:1}, {h:"b", k:"b", n:1, html:r => `${fmt(r.b,3)}${r.pB1 < 0.05 ? ` <span class="sig">${stars(r.pB1)}</span>` : ""}`, csv:r => r.b, tip:"Stars: b differs from 1"},
    {h:"S²d", k:"S2d", n:1, html:r => `${fmt(r.S2d,4)}${r.pS2d != null && r.pS2d < 0.05 ? ` <span class="sig">${stars(r.pS2d)}</span>` : ""}`, csv:r => r.S2d}, {h:"R²", k:"R2", n:1, f:v => fmt(v,3)},
    {h:"W²", k:"W", n:1, f:v => fmt(v,3)}, {h:"W² %", k:"Wpct", n:1, f:v => fmt(v,1)}, {h:"IPCA1", k:"ipca1", n:1, f:v => fmt(v,3)}, {h:"IPCA2", k:"ipca2", n:1, f:v => fmt(v,3)},
    {h:"ASV", k:"ASV", n:1, f:v => fmt(v,3)}, {h:"ASV rank", k:"rank_ASV", n:1}, {h:"YSI", k:"YSI", n:1, html:r => `<b>${r.YSI}</b>`, csv:r => r.YSI}, {h:"YSI rank", k:"rank_YSI", n:1}],
    [...M.stability].sort((a,b) => a.rank_YSI - b.rank_YSI || b.mean - a.mean), {csvName:"stability.csv"}));
  out.appendChild(ps);
  const pm = panel(`<h2>Genotype × environment means</h2>`);
  const mrows = M.gens.map((g,i) => ({gen:g, ...Object.fromEntries(M.envs.map((e,j) => [e, M.Y[i][j]])), mean:M.gMeans[i]}));
  mrows.push({gen:"Environment mean", ...Object.fromEntries(M.envs.map((e,j) => [e, M.eMeans[j]])), mean:M.GM});
  mrows.push({gen:"Environment index", ...Object.fromEntries(M.envs.map((e,j) => [e, M.envTable[j].index])), mean:0});
  pm.appendChild(table([{h:"Genotype", k:"gen"}, ...M.envs.map(e => ({h:esc(e), k:e, n:1, f:v => fmt(v,2)})), {h:"Mean", k:"mean", n:1, f:v => fmt(v,2)}], mrows, {csvName:"gxe_means.csv"}));
  pm.insertAdjacentHTML("beforeend", `<p class="small muted">Winner per environment: ${M.envTable.map(e => `${esc(e.env)} → <b>${esc(e.best)}</b>`).join(" · ")}</p>`);
  out.appendChild(pm);
  const pf = panel(`<h2>Biplots</h2>`);
  pf.appendChild(figure(`GGE biplot: which won where (${trait})`, (ctx, W, H) => drawGGE(ctx, W, H, M.gge), {W:1600, H:1150, sub:`Environment-centred data, symmetric scaling. PC1 ${fmt(M.gge.pc1,1)}%, PC2 ${fmt(M.gge.pc2,1)}% (total ${fmt(M.gge.pc1+M.gge.pc2,1)}%)`}));
  pf.appendChild(figure(`AMMI1 biplot (${trait})`, (ctx, W, H) => drawAMMI1(ctx, W, H, M), {W:1600, H:1050, sub:`Mean against IPCA1 (${fmt(M.ammi[0].pct,1)}% of G×E). Points near the horizontal line are stable.`}));
  out.appendChild(pf);
}
function drawGGE(ctx, W, H, g){
  const pts = [...g.gen, ...g.env], m = Math.max(...pts.map(p => Math.max(Math.abs(p.x), Math.abs(p.y)))) * 1.15;
  const box = {x0:170, x1:W-80, y0:150, y1:H-130}, side = Math.min(box.x1-box.x0, box.y1-box.y0); box.x0 = (W - side)/2 + 40; box.x1 = box.x0 + side; box.y1 = box.y0 + side;
  const r = axisRange(-m, m, 6); const A = axes(ctx, box, r, r, `PC1 (${fmt(g.pc1,1)}%)`, `PC2 (${fmt(g.pc2,1)}%)`, {xgrid:true});
  ctx.strokeStyle = "#9aa"; ctx.setLineDash([6,6]); ctx.beginPath(); ctx.moveTo(A.X(0), box.y0); ctx.lineTo(A.X(0), box.y1); ctx.moveTo(box.x0, A.Y(0)); ctx.lineTo(box.x1, A.Y(0)); ctx.stroke(); ctx.setLineDash([]);
  const hull = GEN.convexHull(g.gen);
  if (hull.length >= 3){ ctx.strokeStyle = FC.brand; ctx.lineWidth = 2.5; ctx.beginPath(); hull.forEach((p,i) => i ? ctx.lineTo(A.X(p.x), A.Y(p.y)) : ctx.moveTo(A.X(p.x), A.Y(p.y))); ctx.closePath(); ctx.stroke();
    // perpendicular rays from origin to each side of the polygon (extended to the frame)
    ctx.save(); ctx.beginPath(); ctx.rect(box.x0, box.y0, box.x1-box.x0, box.y1-box.y0); ctx.clip(); ctx.strokeStyle = "#7a8a80"; ctx.setLineDash([10,6]); ctx.lineWidth = 2;
    for (let i = 0; i < hull.length; i++){ const p = hull[i], q = hull[(i+1)%hull.length], dx = q.x-p.x, dy = q.y-p.y, tt = -(p.x*dx + p.y*dy)/(dx*dx+dy*dy), fx = p.x+tt*dx, fy = p.y+tt*dy, L_ = Math.hypot(fx,fy) || 1;
      ctx.beginPath(); ctx.moveTo(A.X(0), A.Y(0)); ctx.lineTo(A.X(fx/L_*m*3), A.Y(fy/L_*m*3)); ctx.stroke(); }
    ctx.restore(); ctx.setLineDash([]); }
  ctx.font = `600 19px ${FONT}`; ctx.textBaseline = "middle";
  for (const p of g.env){ ctx.strokeStyle = FC.d; ctx.lineWidth = 1.5; ctx.beginPath(); ctx.moveTo(A.X(0), A.Y(0)); ctx.lineTo(A.X(p.x), A.Y(p.y)); ctx.stroke();
    ctx.fillStyle = FC.d; ctx.beginPath(); ctx.moveTo(A.X(p.x), A.Y(p.y)-10); ctx.lineTo(A.X(p.x)+9, A.Y(p.y)+7); ctx.lineTo(A.X(p.x)-9, A.Y(p.y)+7); ctx.fill(); ctx.textAlign = p.x >= 0 ? "left" : "right"; ctx.fillText(p.env, A.X(p.x) + (p.x>=0?12:-12), A.Y(p.y)); }
  const onHull = new Set(hull.map(p => p.gen));
  for (const p of g.gen){ ctx.fillStyle = FC.brand; ctx.beginPath(); ctx.arc(A.X(p.x), A.Y(p.y), onHull.has(p.gen) ? 9 : 7, 0, 7); ctx.fill(); ctx.fillStyle = FC.ink; ctx.font = `${onHull.has(p.gen)?700:500} 19px ${FONT}`; ctx.textAlign = "left"; ctx.fillText(p.gen, A.X(p.x)+11, A.Y(p.y)-12); }
  legend(ctx, [{label:"Genotype (vertex genotypes in bold win in their sector)", c:FC.brand}, {label:"Environment", c:FC.d, shape:"tri"}], 40, 128);
}
function drawAMMI1(ctx, W, H, M){
  const gx = M.stability.map(s => ({lab:s.gen, x:s.mean, y:s.ipca1})), ex = M.envTable.map(e => ({lab:e.env, x:e.mean, y:e.ipca1}));
  const all = [...gx, ...ex], xr = axisRange(Math.min(...all.map(p=>p.x)), Math.max(...all.map(p=>p.x)), 6), ym = Math.max(...all.map(p => Math.abs(p.y)))*1.15, yr = axisRange(-ym, ym, 6);
  const box = {x0:170, x1:W-80, y0:150, y1:H-130}; const A = axes(ctx, box, xr, yr, "Mean", "IPCA1 score", {xgrid:true});
  ctx.strokeStyle = "#9aa"; ctx.setLineDash([6,6]); ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(A.X(M.GM), box.y0); ctx.lineTo(A.X(M.GM), box.y1); ctx.moveTo(box.x0, A.Y(0)); ctx.lineTo(box.x1, A.Y(0)); ctx.stroke(); ctx.setLineDash([]);
  ctx.font = `600 19px ${FONT}`; ctx.textBaseline = "middle";
  for (const p of ex){ ctx.fillStyle = FC.d; ctx.beginPath(); ctx.moveTo(A.X(p.x), A.Y(p.y)-10); ctx.lineTo(A.X(p.x)+9, A.Y(p.y)+7); ctx.lineTo(A.X(p.x)-9, A.Y(p.y)+7); ctx.fill(); ctx.textAlign = "left"; ctx.fillText(p.lab, A.X(p.x)+12, A.Y(p.y)); }
  for (const p of gx){ ctx.fillStyle = FC.brand; ctx.beginPath(); ctx.arc(A.X(p.x), A.Y(p.y), 8, 0, 7); ctx.fill(); ctx.fillStyle = FC.ink; ctx.font = `600 19px ${FONT}`; ctx.textAlign = "left"; ctx.fillText(p.lab, A.X(p.x)+11, A.Y(p.y)-12); }
  ctx.fillStyle = FC.muted; ctx.font = `500 17px ${FONT}`; ctx.textAlign = "right"; ctx.fillText(`grand mean ${fmt(M.GM,2)}`, A.X(M.GM)-8, box.y0+14);
  legend(ctx, [{label:"Genotype", c:FC.brand}, {label:"Environment", c:FC.d, shape:"tri"}], 40, 128);
}

/* ---------- 3. Animal model BLUP ---------- */
function blupColumns(){ try { const {header} = parseCSV(textOf("b-rec")); fillCols("#b-id", header, RX.id);
  const id = $("#b-id").value, rest = header.filter(h => h !== id), recRows = parseCSV(textOf("b-rec")).rows;
  const numeric = rest.filter(h => recRows.filter(r => isFinite(num(r[h]))).length >= recRows.length*0.6 && new Set(recRows.map(r => r[h])).size > 10);
  const elY = $("#b-y"), prevY = elY.value; elY.innerHTML = rest.map(h => `<option>${esc(h)}</option>`).join(""); elY.value = rest.includes(prevY) ? prevY : (numeric[numeric.length-1] || rest[0]);
  fillCols("#b-fix", rest.filter(h => h !== elY.value), null, {multiple:true, pick: rest.filter(h => h !== elY.value && !numeric.includes(h))}); } catch(e){} }
$("#b-rec").addEventListener("input", blupColumns); $("#b-id").addEventListener("change", blupColumns);
$("#b-y").addEventListener("change", () => { const header = [...$("#b-y").options].map(o => o.value); fillCols("#b-fix", header.filter(h => h !== $("#b-y").value), null, {multiple:true}); });
$("#b-ex").onclick = () => {
  const R = rng(21), h2 = 0.3, vP = 144, vA = h2*vP, vE = vP - vA, ped = ["animal,sire,dam"], rec = ["animal,sex,herd_year,weaning_weight_kg"], bv = {};
  const sires = Array.from({length:6}, (_,i) => `S${i+1}`), dams = Array.from({length:40}, (_,i) => `D${i+1}`);
  for (const a of [...sires, ...dams]){ ped.push(`${a},0,0`); bv[a] = Math.sqrt(vA)*R.n(); }
  let k = 0; let curM = [...sires], curF = [...dams];
  for (let gen = 1; gen <= 3; gen++){ const newM = [], newF = [];
    for (let i = 0; i < 70; i++){ const s = curM[Math.floor(R.u()*curM.length)], d = curF[Math.floor(R.u()*curF.length)], id = `A${++k}`, sex = R.u() < 0.5 ? "M" : "F";
      bv[id] = 0.5*(bv[s]+bv[d]) + Math.sqrt(vA/2)*R.n(); ped.push(`${id},${s},${d}`);
      const hy = `H${1+Math.floor(R.u()*3)}-${2021+gen}`, y = 95 + (sex === "M" ? 6 : 0) + ({H1:0,H2:-4,H3:3})[hy.slice(0,2)] + bv[id] + Math.sqrt(vE)*R.n();
      if (R.u() < 0.92) rec.push(`${id},${sex},${hy},${y.toFixed(1)}`); (sex === "M" ? newM : newF).push(id); }
    curM = newM.slice(0, 8); curF = [...newF, ...curF].slice(0, 45); }
  setText("b-ped", ped.join("\n")); setText("b-rec", rec.join("\n")); $("#b-h2").value = 0.3; };
function readPedigree(){ const {header, rows} = parseCSV(textOf("b-ped")); const ic = header.find(h => RX.id.test(h)) || header[0], sc = header.find(h => RX.sire.test(h)) || header[1], dc = header.find(h => RX.dam.test(h)) || header[2];
  if (!sc || !dc) throw new Error("The pedigree needs three columns: animal, sire, dam"); return rows.map(r => ({id:r[ic], sire:r[sc], dam:r[dc]})); }
async function runWorkerOrLocal(fn, args){ // heavy jobs in a Web Worker when the page is served over http(s)
  if (location.protocol.startsWith("http") && window.Worker){ try {
    const src = `importScripts(${JSON.stringify(new URL("engine.js", location.href).href)}); onmessage = e => { try { postMessage({ok:GEN[e.data.fn](e.data.args)}); } catch(err){ postMessage({err:err.message}); } };`;
    const w = new Worker(URL.createObjectURL(new Blob([src], {type:"text/javascript"})));
    return await new Promise((res, rej) => { w.onmessage = e => { w.terminate(); e.data.err ? rej(new Error(e.data.err)) : res(e.data.ok); }; w.onerror = e => { w.terminate(); rej(new Error(e.message || "worker failed")); }; w.postMessage({fn, args}); });
  } catch(e){ if (!/worker failed|importScripts|NetworkError|SecurityError/i.test(e.message)) throw e; } }
  await tick(); return GEN[fn](args);
}
$("#b-inb").onclick = async () => { const out = $("#b-out"); try { busy(true, "Calculating inbreeding…"); const ped = GEN.preparePedigree(readPedigree()); const {F} = GEN.inbreeding(ped);
  renderInbreeding(ped, F); } catch(e){ errorBox(out, e); } finally { busy(false); } };
function renderInbreeding(ped, F){
  const out = $("#b-out"); out.innerHTML = ""; const rows = ped.ids.map((id,i) => ({id, sire: ped.sire[i+1] ? ped.ids[ped.sire[i+1]-1] : "", dam: ped.dam[i+1] ? ped.ids[ped.dam[i+1]-1] : "", gen:ped.gen[i], F:F[i]}));
  const inb = rows.filter(r => r.F > 0), mF = F.reduce((s,x)=>s+x,0)/F.length;
  const byGen = new Map(); rows.forEach(r => { const a = byGen.get(r.gen) || []; a.push(r.F); byGen.set(r.gen, a); });
  const p = panel(`<h2>Pedigree inbreeding</h2><div class="cards"><div class="card"><div class="l">Animals</div><div class="big">${rows.length.toLocaleString()}</div></div><div class="card"><div class="l">Inbred animals</div><div class="big">${inb.length.toLocaleString()}</div><div class="l">${fmt(100*inb.length/rows.length,1)}%</div></div><div class="card"><div class="l">Mean F (all / inbred)</div><div class="big" style="font-size:1.5rem">${fmt(100*mF,2)}% / ${inb.length ? fmt(100*inb.reduce((s,r)=>s+r.F,0)/inb.length,2) : "0"}%</div></div><div class="card"><div class="l">Highest F</div><div class="big">${fmt(100*Math.max(...F),2)}%</div></div></div>
    <p class="muted small">Inbreeding coefficients by the Meuwissen &amp; Luo (1992) algorithm. Generation = number of known ancestral generations.</p>`);
  p.appendChild(table([{h:"Generation", k:"g", n:1}, {h:"Animals", k:"n", n:1}, {h:"Mean F (%)", k:"m", n:1, f:v => fmt(v,3)}, {h:"Inbred (%)", k:"pi", n:1, f:v => fmt(v,1)}], [...byGen].sort((a,b)=>a[0]-b[0]).map(([g,a]) => ({g, n:a.length, m:100*a.reduce((s,x)=>s+x,0)/a.length, pi:100*a.filter(x=>x>0).length/a.length})), {csvName:"inbreeding_by_generation.csv"}));
  p.appendChild(table([{h:"Animal", k:"id"}, {h:"Sire", k:"sire"}, {h:"Dam", k:"dam"}, {h:"Generation", k:"gen", n:1}, {h:"F (%)", k:"F", n:1, f:v => fmt(100*v,3)}], [...rows].sort((a,b)=>b.F-a.F), {csvName:"inbreeding.csv", max:200}));
  out.appendChild(p);
}
$("#b-run").onclick = async () => { const out = $("#b-out"); try {
  busy(true, "Solving the mixed-model equations…"); await tick();
  const pedigree = readPedigree(), {rows} = parseCSV(textOf("b-rec")), id = $("#b-id").value, y = $("#b-y").value, fx = [...$("#b-fix").selectedOptions].map(o => o.value).filter(f => f !== y && f !== id), h2 = +$("#b-h2").value;
  if (!(h2 > 0 && h2 < 1)) throw new Error("Heritability must be between 0 and 1");
  const records = rows.map(r => ({id:r[id], y:num(r[y]), fixed:Object.fromEntries(fx.map(f => [f, r[f]]))})).filter(r => r.id && isFinite(r.y));
  if (records.length < 5) throw new Error("Fewer than 5 usable records");
  const res = await runWorkerOrLocal("animalModel", {records, pedigree, h2});
  renderBLUP(res, y, h2, fx);
 } catch(e){ errorBox(out, e); } finally { busy(false); } };
function renderBLUP(res, trait, h2, fx){
  const out = $("#b-out"); out.innerHTML = ""; const A = res.animals, rel = A[0].reliability != null;
  const p = panel(`<h2>Estimated breeding values: ${esc(trait)}</h2><div class="cards">
    <div class="card"><div class="l">Animals in pedigree</div><div class="big">${res.nAnimals.toLocaleString()}</div></div><div class="card"><div class="l">Records used</div><div class="big">${res.nRecords.toLocaleString()}</div></div>
    <div class="card"><div class="l">Inbred animals · mean F</div><div class="big" style="font-size:1.5rem">${res.nInbred} · ${fmt(100*res.meanF,2)}%</div></div><div class="card"><div class="l">Model</div><div class="big" style="font-size:1.2rem">h² = ${h2}, α = ${fmt(res.alpha,3)}</div><div class="l">${res.iterations} PCG iterations</div></div></div>
    <p class="muted small">y = Xb + Za + e with var(a) = Aσ²a, var(e) = Iσ²e and α = σ²e/σ²a = (1 − h²)/h². Fixed effects: ${fx.length ? fx.map(esc).join(", ") : "overall mean"}. ${rel ? "Reliability = 1 − PEV/((1 + F)σ²a), from the inverse of the coefficient matrix." : "Reliabilities are computed exactly for systems up to 700 equations; this one is larger."} EBVs are deviations from the base (unknown-parent) population.</p>`);
  const top = [...A].sort((a,b) => b.ebv - a.ebv);
  p.appendChild(table([{h:"Rank", k:"rank", n:1}, {h:"Animal", k:"id"}, {h:"Sire", k:"sire"}, {h:"Dam", k:"dam"}, {h:"Records", k:"records", n:1}, {h:"F (%)", k:"F", n:1, f:v => fmt(100*v,2)}, {h:"EBV", k:"ebv", n:1, html:r => `<b>${fmt(r.ebv,3)}</b>`, csv:r => r.ebv}, ...(rel ? [{h:"Reliability", k:"reliability", n:1, f:v => fmt(v,3)}, {h:"Accuracy", k:"accuracy", n:1, f:v => fmt(v,3)}] : [])],
    top.map((r,k) => ({...r, rank:k+1})), {csvName:`ebv_${slug(trait)}.csv`, max:100}));
  out.appendChild(p);
  const pf = panel(`<h3>Fixed-effect solutions</h3>`);
  pf.appendChild(table([{h:"Factor", k:"factor"}, {h:"Level", k:"level"}, {h:"Estimate", k:"estimate", n:1, html:r => fmt(r.estimate,3) + (r.absorbed ? " (set to 0)" : ""), csv:r => r.estimate}], res.fixed, {csvName:"fixed_effects.csv"}));
  out.appendChild(pf);
  const byGen = new Map(); A.forEach(a => { const v = byGen.get(a.generation) || []; v.push(a.ebv); byGen.set(a.generation, v); });
  const trend = [...byGen].sort((a,b)=>a[0]-b[0]).map(([g,v]) => ({g, m:v.reduce((s,x)=>s+x,0)/v.length, n:v.length}));
  const pg = panel(`<h2>Figures</h2>`);
  pg.appendChild(figure(`Distribution of breeding values: ${trait}`, (ctx, W, H) => histogram(ctx, W, H, A.map(a => a.ebv), "Estimated breeding value", "Animals"), {sub:`${A.length.toLocaleString()} animals, h² = ${h2}`}));
  if (trend.length > 1) pg.appendChild(figure(`Genetic trend by pedigree generation: ${trait}`, (ctx, W, H) => {
    const box = {x0:170, x1:W-80, y0:150, y1:H-150}, xr = axisRange(Math.min(...trend.map(t=>t.g)), Math.max(...trend.map(t=>t.g)), Math.max(1, trend.length-1)), yr = axisRange(Math.min(0, ...trend.map(t=>t.m)), Math.max(0, ...trend.map(t=>t.m)));
    const Ax = axes(ctx, box, {...xr, step:1}, yr, "Pedigree generation (0 = founders)", "Mean EBV");
    ctx.strokeStyle = FC.brand; ctx.lineWidth = 6; ctx.beginPath(); trend.forEach((p,i) => i ? ctx.lineTo(Ax.X(p.g), Ax.Y(p.m)) : ctx.moveTo(Ax.X(p.g), Ax.Y(p.m))); ctx.stroke();
    trend.forEach(p => { ctx.fillStyle = FC.brand; ctx.beginPath(); ctx.arc(Ax.X(p.g), Ax.Y(p.m), 8, 0, 7); ctx.fill(); ctx.fillStyle = FC.ink; ctx.font = `600 18px ${FONT}`; ctx.textAlign = "center"; ctx.textBaseline = "bottom"; ctx.fillText(`${fmt(p.m,2)} (n=${p.n})`, Ax.X(p.g), Ax.Y(p.m)-14); });
  }, {sub:"Mean EBV of animals grouped by known pedigree depth"}));
  out.appendChild(pg);
}
function histogram(ctx, W, H, vals, xlab, ylab){
  const lo = Math.min(...vals), hi = Math.max(...vals), nb = Math.min(30, Math.max(8, Math.round(Math.sqrt(vals.length)))), w = (hi-lo)/nb || 1, cnt = new Array(nb).fill(0);
  vals.forEach(v => cnt[Math.min(nb-1, Math.floor((v-lo)/w))]++);
  const box = {x0:170, x1:W-80, y0:150, y1:H-150}, xr = axisRange(lo, hi, 6), yr = axisRange(0, Math.max(...cnt)*1.1, 5); const A = axes(ctx, box, xr, yr, xlab, ylab);
  cnt.forEach((c,i) => { const xa = A.X(lo+i*w), xb = A.X(lo+(i+1)*w); ctx.fillStyle = FC.brand; ctx.fillRect(xa+1, A.Y(c), xb-xa-2, box.y1-A.Y(c)); });
}

/* ---------- 4. Genomics ---------- */
function genoColumns(){ try { const {header, rows} = parseCSV(textOf("n-phen")); const id = header.find(h => RX.id.test(h)) || header[0], rest = header.filter(h => h !== id);
  const numeric = rest.filter(h => rows.filter(r => isFinite(num(r[h]))).length >= rows.length*0.5);
  $("#n-y").innerHTML = `<option value="">— none —</option>` + numeric.map(h => `<option>${esc(h)}</option>`).join(""); $("#n-y").value = numeric[0] || "";
  fillCols("#n-grp", rest.filter(h => !numeric.includes(h)), RX.grp, {blank:true}); } catch(e){ $("#n-y").innerHTML = `<option value="">— none —</option>`; $("#n-grp").innerHTML = `<option value="">— none —</option>`; } }
$("#n-phen").addEventListener("input", genoColumns);
$("#n-ex").onclick = () => {
  const R = rng(33), m = 1500, breeds = ["Boran","Horro","Fogera"], n = 40, base = Array.from({length:m}, () => 0.1 + 0.8*R.u());
  const pb = breeds.map(() => base.map(p => Math.min(0.98, Math.max(0.02, p + 0.18*R.n())))), qtl = Array.from({length:m}, (_,k) => k % 25 === 0 ? 0.9*R.n() : 0);
  const G = ["id," + Array.from({length:m}, (_,k) => "snp" + (k+1)).join(",")], P = ["id,breed,body_weight_kg"];
  breeds.forEach((b, bi) => { for (let i = 0; i < n; i++){ const id = `${b.slice(0,2).toUpperCase()}${i+1}`; const g = pb[bi].map(p => (R.u()<p) + (R.u()<p)); let gv = 0; g.forEach((x,k) => gv += qtl[k]*x);
    if (R.u() < 0.01) g[Math.floor(R.u()*m)] = NaN; G.push(id + "," + g.map(x => isFinite(x) ? x : "NA").join(","));
    if (R.u() < 0.8) P.push(`${id},${b},${(250 + [20,-10,0][bi] + 4*gv + 14*R.n()).toFixed(1)}`); else P.push(`${id},${b},`); } });
  setText("n-geno", G.join("\n"), "example genotypes"); setText("n-phen", P.join("\n")); };
function readGenotypes(){
  const text = textOf("n-geno").replace(/^﻿/, ""); const lines = text.split(/\r?\n/).filter(l => l.trim()); if (lines.length < 3) throw new Error("Need at least 3 genotyped individuals");
  const delim = ["\t", ";", ","].map(d => [d, lines[0].split(d).length]).sort((a,b) => b[1]-a[1])[0][0]; const header = lines[0].split(delim);
  const out = []; for (let i = 1; i < lines.length; i++){ const f = lines[i].split(delim); const g = new Array(header.length-1); for (let k = 1; k < header.length; k++){ const v = f[k]; g[k-1] = v === undefined || v === "" || /^na$/i.test(v) || v === "." || v === "-9" ? NaN : +v; } out.push({id:f[0].trim(), g}); }
  const bad = out.find(a => a.g.some(v => isFinite(v) && v !== 0 && v !== 1 && v !== 2)); if (bad) throw new Error(`Genotypes must be coded 0, 1 or 2 (found other values for ${bad.id})`);
  return { geno: out, nSnp: header.length-1 };
}
$("#n-run").onclick = async () => { const out = $("#n-out"); try {
  busy(true, "Reading genotypes…"); await tick(); const {geno} = readGenotypes();
  if (geno.length > 3000) throw new Error("More than 3,000 individuals is too many for a browser; use BLUPF90 or a similar program");
  busy(true, `Building the genomic relationship matrix for ${geno.length} individuals…`);
  const grm = await runWorkerOrLocal("grmJob", {geno, mafMin:+$("#n-maf").value, callMin:+$("#n-call").value});
  busy(true, "Principal components…"); await tick(); const pc = GEN.pca(grm.G, 3);
  let phen = null, groups = {}, trait = $("#n-y").value, gb = null;
  try { const P = parseCSV(textOf("n-phen")); const idc = P.header.find(h => RX.id.test(h)) || P.header[0], gc = $("#n-grp").value; phen = P.rows; if (gc) P.rows.forEach(r => groups[r[idc]] = r[gc]);
    if (trait){ busy(true, "Genomic BLUP…"); await tick(); const recs = P.rows.map(r => ({id:r[idc], y:num(r[trait]), fixed:{}})).filter(r => isFinite(r.y)); if (recs.length >= 5) gb = GEN.gblup({records:recs, grm, h2:+$("#n-h2").value}); } } catch(e){ if (trait && phen) throw e; }
  renderGeno(grm, pc, groups, gb, trait);
 } catch(e){ errorBox(out, e); } finally { busy(false); } };
function renderGeno(grm, pc, groups, gb, trait){
  const out = $("#n-out"); out.innerHTML = ""; const n = grm.ids.length;
  const pairs = []; for (let i = 0; i < n; i++) for (let j = 0; j < i; j++) pairs.push({a:grm.ids[i], b:grm.ids[j], g:grm.G[i][j]}); pairs.sort((x,y) => y.g - x.g);
  const dup = pairs.filter(p => p.g > 0.9).length;
  const p = panel(`<h2>Genomic relationships</h2><div class="cards"><div class="card"><div class="l">Individuals</div><div class="big">${n.toLocaleString()}</div></div><div class="card"><div class="l">SNPs used / supplied</div><div class="big" style="font-size:1.5rem">${grm.nSnp.toLocaleString()} / ${grm.nSnpRaw.toLocaleString()}</div></div>
    <div class="card"><div class="l">Mean diagonal of G (1 + F)</div><div class="big">${fmt(grm.meanDiag,3)}</div></div><div class="card"><div class="l">Mean relationship</div><div class="big">${fmt(grm.meanOff,4)}</div></div></div>
    <p class="muted small">VanRaden (2008) method 1: G = ZZ′ / 2Σp(1 − p), with SNPs removed when the minor allele frequency is below ${$("#n-maf").value} or the call rate below ${$("#n-call").value}; missing genotypes set to the mean.${dup ? ` <b>${dup} pair(s) have G &gt; 0.9: possible duplicate samples or identical twins.</b>` : ""}</p><h3>Most closely related pairs</h3>`);
  p.appendChild(table([{h:"Individual 1", k:"a"}, {h:"Individual 2", k:"b"}, {h:"Genomic relationship", k:"g", n:1, f:v => fmt(v,4)}], pairs.slice(0, 500), {csvName:"genomic_relationships_top_pairs.csv", max:15}));
  if (n <= 1500){ const b = document.createElement("button"); b.className = "btn small ghost"; b.textContent = "⬇ Full G matrix (CSV)"; b.onclick = () => saveBlob("G_matrix.csv", new Blob(["﻿" + ["id," + grm.ids.join(","), ...grm.G.map((r,i) => grm.ids[i] + "," + Array.from(r, v => v.toFixed(5)).join(","))].join("\n")], {type:"text/csv"})); p.appendChild(b); }
  out.appendChild(p);
  const grpNames = [...new Set(grm.ids.map(id => groups[id] || "all"))];
  const pp = panel(`<h2>Population structure (PCA of G)</h2><p class="muted small">PC1 ${fmt(pc.pctVar[0],1)}%, PC2 ${fmt(pc.pctVar[1],1)}%, PC3 ${fmt(pc.pctVar[2],1)}% of the variation in the centred genomic relationship matrix.</p>`);
  pp.appendChild(figure("Population structure: principal components of the genomic relationship matrix", (ctx, W, H) => {
    const xs = pc.vectors[0], ys = pc.vectors[1], xr = axisRange(Math.min(...xs), Math.max(...xs), 6), yr = axisRange(Math.min(...ys), Math.max(...ys), 6);
    const box = {x0:190, x1:W-80, y0:160, y1:H-140}; const A = axes(ctx, box, xr, yr, `PC1 (${fmt(pc.pctVar[0],1)}%)`, `PC2 (${fmt(pc.pctVar[1],1)}%)`, {xgrid:true});
    grm.ids.forEach((id,i) => { ctx.fillStyle = PAL[grpNames.indexOf(groups[id] || "all") % PAL.length]; ctx.globalAlpha = 0.85; ctx.beginPath(); ctx.arc(A.X(xs[i]), A.Y(ys[i]), 8, 0, 7); ctx.fill(); ctx.globalAlpha = 1; });
    if (grpNames.length > 1) legend(ctx, grpNames.map((g,k) => ({label:g, c:PAL[k % PAL.length]})), 40, 128);
  }, {sub:`${n} individuals, ${grm.nSnp.toLocaleString()} SNPs`}));
  pp.appendChild(table([{h:"Individual", k:"id"}, {h:"Group", k:"grp"}, {h:"PC1", k:"pc1", n:1, f:v => fmt(v,5)}, {h:"PC2", k:"pc2", n:1, f:v => fmt(v,5)}, {h:"PC3", k:"pc3", n:1, f:v => fmt(v,5)}],
    grm.ids.map((id,i) => ({id, grp:groups[id] || "", pc1:pc.vectors[0][i], pc2:pc.vectors[1][i], pc3:pc.vectors[2]?.[i]})), {csvName:"pca_scores.csv", max:10}));
  out.appendChild(pp);
  if (gb){
    const pg = panel(`<h2>Genomic breeding values (GBLUP): ${esc(trait)}</h2><p class="muted small">${gb.nRecords} phenotyped individuals; h² = ${$("#n-h2").value}; G blended with 1% identity for invertibility. Unphenotyped individuals get predictions through their genomic relationships. Reliability = 1 − PEV/(G<sub>ii</sub>σ²g).</p>`);
    pg.appendChild(table([{h:"Rank", k:"rank", n:1}, {h:"Individual", k:"id"}, {h:"Group", k:"grp"}, {h:"Phenotyped", k:"phenotyped", f:v => v ? "yes" : "no"}, {h:"GEBV", k:"gebv", n:1, html:r => `<b>${fmt(r.gebv,3)}</b>`, csv:r => r.gebv}, {h:"Reliability", k:"reliability", n:1, f:v => fmt(v,3)}],
      [...gb.animals].sort((a,b) => b.gebv - a.gebv).map((a,k) => ({...a, rank:k+1, grp:groups[a.id] || ""})), {csvName:`gebv_${slug(trait)}.csv`, max:50}));
    pg.appendChild(figure(`Distribution of genomic breeding values: ${trait}`, (ctx, W, H) => histogram(ctx, W, H, gb.animals.map(a => a.gebv), "GEBV", "Individuals"), {sub:`${gb.animals.length} genotyped individuals`}));
    out.appendChild(pg);
  }
}

/* ---------- methods ---------- */
$("#methods").innerHTML = `<h2>Methods and references</h2>
<h3>Farmer mode</h3><ul>
<li><b>Response to selection</b>: ΔG per year = (i<sub>m</sub>r<sub>m</sub> + i<sub>f</sub>r<sub>f</sub>)σ<sub>A</sub> / (L<sub>m</sub> + L<sub>f</sub>) with accuracy r = √h² for selection on own performance and selection intensity i from the proportion kept (truncation selection) (Rendel &amp; Robertson 1950; Falconer &amp; Mackay 1996). For crops both "sexes" are the selected lines and L is the cycle length.</li>
<li><b>Crossbreeding</b>: offspring breed composition is the average of the parents; heterozygosity (the share of F1 heterosis expressed) is 1 − Σ s<sub>i</sub>d<sub>i</sub> (Dickerson 1969). Rotations: equilibrium heterosis (2ⁿ − 2)/(2ⁿ − 1); composites 1 − 1/n.</li>
<li><b>Inbreeding</b>: offspring inbreeding = half the additive relationship of the parents; effective population size Ne = 4N<sub>m</sub>N<sub>f</sub>/(N<sub>m</sub> + N<sub>f</sub>), ΔF = 1/(2Ne). FAO recommends Ne ≥ 50 (ΔF ≤ 1%) for breeding programmes (FAO 2010).</li></ul>
<h3>Researcher mode</h3><ul>
<li><b>RCBD genetic parameters</b>: variance components from expected mean squares; GCV, PCV, broad-sense heritability and genetic advance (Burton &amp; DeVane 1953; Johnson, Robinson &amp; Comstock 1955); class limits from Sivasubramanian &amp; Menon (1973) and Robinson et al. (1949). Genotypic and phenotypic correlations from analysis of covariance; path analysis (Dewey &amp; Lu 1959); selection index (Smith 1936; Hazel 1943).</li>
<li><b>Multi-environment trials</b>: combined ANOVA; joint regression (Finlay &amp; Wilkinson 1963; Eberhart &amp; Russell 1966); ecovalence (Wricke 1962); AMMI with Gollob's df (Gauch 1992); AMMI stability value (Purchase, Hatting &amp; van Deventer 2000); yield stability index (Farshadfar 2008); GGE biplot and which-won-where (Yan et al. 2000; Yan &amp; Kang 2003).</li>
<li><b>Animal model BLUP</b>: Henderson's mixed-model equations (Henderson 1975) with A⁻¹ by Henderson's rules including inbreeding (Henderson 1976; Quaas 1976); inbreeding by Meuwissen &amp; Luo (1992); solved by preconditioned conjugate gradients. Validated against Mrode (2014), Example 3.1.</li>
<li><b>Genomics</b>: genomic relationship matrix, VanRaden (2008) method 1; PCA of the centred G; GBLUP (VanRaden 2008; Habier et al. 2007).</li></ul>
<p class="small muted">All results were checked against independent NumPy/SciPy calculations of the same formulas. Data you enter stay in your browser and are not sent anywhere.</p>`;

/* ================= start ================= */
fillFarmerSelects(); if (!store.get("species")) applySpecies("dairy"); else applySpecies(store.get("species"));
applyLang();
showMode(store.get("mode") === "research" ? "research" : "farmer");
})();
