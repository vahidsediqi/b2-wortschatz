/*
  Builds B2-Wortschatz-Druck.html, a black-and-white list of every word with
  its Farsi meaning in a readable size, for printing.

    node tools/make-print.js out.html
    Chrome --headless --print-to-pdf=B2-Wortschatz-Druck.pdf file:///.../out.html
*/
const path = require("path");
global.window = {};
require(path.join(__dirname, "..", "words.js"));
const W = window.WORDS;
const key = (w) => w.replace(/^(der\/die|der|die|das) /, "").replace(/^\(sich\) |^sich /, "").replace(/^etwas /, "");
const sorted = (l) => [...l].sort((a, b) => key(a.w).localeCompare(key(b.w), "de"));
const esc = (s) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;");
const label = (i) => "<b>" + esc(i.w) + "</b>" +
  (i.pl ? ", <span class='nw'>" + esc(i.pl) + "</span>" : "") + (i.prep ? " " + esc(i.prep) : "") +
  (i.sep ? " <i>(" + esc(i.sep) + ")</i>" : "") + (i.bau ? "<br><i>" + esc(i.bau) + "</i>" : "");
const row = (i) => `<div class="r"><div class="de">${label(i)}</div><div class="fa" dir="rtl" lang="fa">${esc(i.fa)}</div></div>`;
const tabs = [["nomen", "Nomen"], ["verben", "Verben"], ["adjektive", "Adjektive"], ["andere", "Andere"], ["konnektoren", "Konnektoren"]];
const sec = ([t, title]) => `<h2>${title} (${W[t].length})</h2><div class="cols">` + sorted(W[t]).map(row).join("") + `</div>`;
const red = `<h2>Redewendungen (${W.redewendungen.length})</h2>` + W.redewendungen.map((i) =>
  `<div class="x">${row(i)}<ul>` +
  [i.bsp, i.bsp2, ...(i.mehr || [])].filter(Boolean).map((b) => "<li>" + esc(b).replace(/\*(.+?)\*/g, "<b>$1</b>") + "</li>").join("") +
  `</ul></div>`).join("");
const total = Object.values(W).flat().length;
require("fs").writeFileSync(process.argv[2], `<!doctype html><html lang="de"><head><meta charset="utf-8"><title>B2 Wortschatz</title><style>
@page{size:A4;margin:13mm 12mm 14mm;@bottom-center{content:counter(page) " / " counter(pages);font:9pt Arial}}
body{font:11pt/1.25 Arial,sans-serif;color:#000;margin:0}
h1{font-size:16pt;margin:0}
h2{font-size:14pt;margin:5mm 0 2mm;border-bottom:1.2pt solid #000;break-after:avoid}
.cols{columns:2;column-gap:7mm;column-rule:.5pt solid #000}
.r{display:flex;gap:3mm;padding:.9mm 0;border-bottom:.4pt solid #888;break-inside:avoid}
.de{flex:1 1 56%;min-width:0;overflow-wrap:anywhere;hyphens:auto}
.fa{flex:1 1 44%;min-width:0;font:11.5pt/1.35 "Geeza Pro",sans-serif;text-align:right}
.nw{white-space:nowrap}
i{font-size:10pt}
.x{break-inside:avoid;margin-bottom:3mm}.x .de{font-size:12pt}
ul{margin:1.5mm 0 0;padding-left:6mm}li{margin-bottom:.8mm}
</style></head><body><h1>B2 Wortschatz: ${total} Wörter, Deutsch – Farsi</h1>${red}${tabs.map(sec).join("")}</body></html>`);
console.log(total + " words");
