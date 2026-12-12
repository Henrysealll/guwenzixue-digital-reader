"use strict";

const main = document.querySelector("#main");
const dialog = document.querySelector("#zoom");
const imageView = document.querySelector("#zoom-img");
const zoomFrame = document.querySelector("#zoom-frame");
const zoomViewport = document.querySelector("#zoom-viewport");
const zone = document.querySelector("#zone");
const book = new Map(BOOK_INDEX.map(section => [section.id,section]));
const groupTitles = new Map([[1,"前論節選"],[2,"甲骨文認讀"],[3,"金文認讀"],[8,"認讀依據節選"]]);
const cache = new Map();
const pending = new Map();
let searchData;
let token = 0;
let sectionActive = "";
let trigger;
let zoom = 1;
const esc = value => String(value ?? "").replace(/[&<>"']/g, char => ({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"})[char]);
const link = (id, mark = "") => "#" + id + (mark ? "/" + mark : "");
function saved() {
  try { return JSON.parse(localStorage.getItem("ancient-script-demo-position")); }
  catch { return null; }
}
function markPosition(id, fragment) {
  try { localStorage.setItem("ancient-script-demo-position",JSON.stringify({id,fragment})); }
  catch { /* Local storage is optional. */ }
}
function loadBookSection(id, html) { cache.set(id, html); }
function loadBookSearch(data) { searchData = data; }
function loadScript(src) {
  if (pending.has(src)) return pending.get(src);
  const loading = new Promise((resolve,reject) => {
    const script = document.createElement("script");
    script.src = src;
    script.onload = resolve;
    script.onerror = () => { pending.delete(src); script.remove(); reject(new Error(src)); };
    document.head.append(script);
  });
  pending.set(src,loading);
  return loading;
}

function tocLink(section, label, page, fragment = "", current = "") {
  return '<a href="' + link(section.id,fragment) + '"' + (current === section.id && !fragment ? ' aria-current="page"' : '') + '><span>' + esc(label) + '</span>' +
    (page ? '<span class="pages">' + page + ' 頁</span>' : '') + '</a>';
}

const bronzeGroups = [["展示篇章",[["p-720","頌壺"]]]];
function bronzeContents(section) {
  return '<details class="piece-index"><summary>篇目</summary>' + bronzeGroups.map(([group, items]) =>
    '<div><strong>' + group + '</strong><ul>' + items.map(([id, title]) =>
      '<li><a href="' + link(section.id,id) + '">' + title + '</a></li>').join('') + '</ul></div>'
  ).join('') + '</details>';
}
function entries(group, current, includeChapter = false) {
  return '<ul class="toc-list">' + BOOK_INDEX.filter(section => section.group === group && (includeChapter || section.kind !== "chapter")).map(section =>
    '<li>' + tocLink(section,section.title,section.page,"",current) +
    (section.id === "main-688" ? bronzeContents(section) : "") + '</li>'
  ).join("") + '</ul>';
}

function directory() {
  const last = saved();
  const section = last && book.get(last.id);
  main.innerHTML = '<section class="directory"><p class="demo-notice">參賽展示版　收錄兩篇認讀與必要節選，未公開教材全文。</p><header class="book-cover"><h1 class="catalog-title" lang="zh-CN">古文字学<span>教材数字阅读本</span></h1><p class="imprint">肖聖中 主編　<span>高等教育出版社 · 2023</span></p></header><div class="directory-tools"><form id="text-search" role="search">' +
    '<input id="search-field" type="search" placeholder="檢索展示節選" aria-label="檢索展示節選" required><button type="submit">檢索</button></form>' +
    (section ? '<a class="reading-link" href="' + link(section.id,last.fragment) + '">繼續閱讀 · ' + esc(section.title) + '</a>' : '') +
    '</div><nav class="study-links" aria-label="字形認讀"><strong>字形認讀</strong><a href="#main-275/study-6057">《合集》6057正</a><a href="#main-688/study-song">頌壺</a></nav><div id="matches" aria-live="polite"></div><div class="catalog-list" id="catalog" tabindex="-1" role="region" aria-label="章節目錄">' +
    '<div class="demo-outlines">' + CHAPTER_OUTLINE.map(title => '<p class="demo-outline">'+esc(title)+'<span>　教材原有篇章 · 完整內容未開放</span></p>').join('') + '</div><h2 class="demo-heading">可體驗內容</h2>' + Array.from(groupTitles, ([group,title]) => {
      const chapter = book.get("ch-" + group);
      return '<section class="catalog-group"><h2>' + (chapter ? '<a href="' + link(chapter.id) + '">' + esc(title) + '</a>' : esc(title)) + '</h2>' +
        entries(group) + '</section>';
    }).join("") + '</div></section>';
}

function sidebar(section) {
  const open = matchMedia("(min-width:761px)").matches ? " open" : "";
  return '<details class="sidenav"' + open + '><summary class="mobile-toc">教材目錄</summary><div class="sidenav-items">' +
    Array.from(groupTitles,([group,title]) => '<details' + (group === section.group ? " open" : "") + '><summary>' + esc(title) + '</summary>' +
      entries(group,section.id,true) + '</details>').join("") + '</div></details>';
}

function chapterText(section) {
  return section.heading || esc(section.title);
}
function localAnchor(fragment) {
  if (!fragment) { window.scrollTo(0,0); return; }
  const node = document.getElementById(fragment);
  if (node) {
    if (node.matches("details.study")) node.open = true;
    node.scrollIntoView({block:"start"});
    if (node.classList.contains("book-table")) node.querySelector(".table-scroll")?.focus({preventScroll:true});
  }
}

async function render() {
  const request = ++token;
  const [id,fragment = ""] = location.hash.slice(1).split("/");
  if (id === "main") return;
  if (id.startsWith("fn-") || id.startsWith("ref-")) return;
  const section = book.get(id);
  if (!section) {
    sectionActive = "";
    directory();
    document.title = "古文字学教材数字阅读本";
    if (id === "catalog") {
      const catalog = document.getElementById("catalog");
      catalog.focus({preventScroll:true});
      catalog.scrollIntoView();
    } else window.scrollTo(0,0);
    return;
  }
  markPosition(id,fragment);
  if (sectionActive === id) { localAnchor(fragment); return; }
  const at = BOOK_INDEX.indexOf(section);
  main.innerHTML = '<div class="book-shell">' + sidebar(section) + '<article class="reader"><header class="reader-head">' + (section.kind !== "chapter" ? '<p class="chapter-sign">' + esc(groupTitles.get(section.group)) + '</p>' : '') + '<h1>' + chapterText(section) +
    '</h1><div class="source-actions">' + (section.page ? '<span>教材第 ' + section.page + ' 頁起</span>' : '') +
    '</div></header>' +
    (section.id === "main-688" ? bronzeContents(section) : section.subsections.length ? '<nav class="in-section" aria-label="本節定位">' + section.subsections.map(item => '<a href="' + link(id,item.id) + '">' + esc(item.title) + '</a>').join("") + '</nav>' : '') +
    '<div id="book-text" class="book-content" aria-live="off"><p>載入教材內容…</p></div><nav class="page-turn" aria-label="前後篇目">' +
    [BOOK_INDEX[at - 1],BOOK_INDEX[at + 1]].map((neighbor,i) => neighbor ? '<a href="' + link(neighbor.id) + '">' + (i ? "下一篇 " : "上一篇 ") + esc(neighbor.title) + '</a>' : '').join("") +
    '</nav></article></div>';
  try {
    if (!cache.has(id)) await loadScript(section.data);
    if (request !== token) return;
    if (!cache.has(id)) throw new Error(id);
    document.getElementById("book-text").innerHTML = cache.get(id);
    attachStudy(id);
    for (const img of main.querySelectorAll(".text-image")) {
      img.tabIndex = 0;
      img.setAttribute("role","button");
      img.setAttribute("aria-label","放大" + img.alt);
    }
    sectionActive = id;
    document.title = section.title + " · 古文字學";
    localAnchor(fragment);
  } catch {
    if (request !== token) return;
    sectionActive = "";
    document.getElementById("book-text").textContent = "這一節未能載入。請保留整個教材資料夾。";
  }
}

async function displaySearch(form) {
  const query = form.querySelector("input").value.trim();
  const panel = document.querySelector("#matches");
  if (!query || !panel) return;
  const normalized = query.replace(/\s+/g,"").normalize("NFKC").toLowerCase();
  function normalize(value) { return value.replace(/\s+/g,"").normalize("NFKC").toLowerCase(); }
  panel.textContent = "正在檢索…";
  try {
    if (!searchData) await loadScript("fulltext.js");
    if (!panel.isConnected || form.querySelector("input").value.trim() !== query) return;
    const results=[];
    for (const page of searchData) {
      const section=book.get(page.id);
      if (normalize(section.title).includes(normalized)) results.push([page.id,"",section.title,""]);
      for (const [anchor,text] of page.text) {
        const hit=normalize(text).indexOf(normalized);
        if (hit>=0) results.push([page.id,anchor,section.title,(hit>22?"…":"")+text.slice(Math.max(0,hit-22),hit+normalized.length+44)+(text.length>hit+normalized.length+44?"…":"")]);
      }
    }
    panel.innerHTML = results.length ? '<p>找到 ' + results.length + ' 處' + (results.length > 40 ? '，顯示前 40 處' : '') + '</p>' + results.slice(0,40).map(([id,anchor,title,excerpt]) =>
      '<a href="' + link(id,anchor) + '"><strong>' + esc(title) + '</strong>' + (excerpt ? '<span>' + esc(excerpt) + '</span>' : '') + '</a>'
    ).join("") : '<p>原文中找不到「' + esc(query) + '」。可以改用教材原有的字形再檢索。</p>';
  } catch { if (panel.isConnected) panel.textContent = "原文索引未能載入。"; }
}

function getCaption(image) {
  const p = image.closest("p");
  const following = p?.nextElementSibling;
  if (following?.classList.contains("caption")) return following.textContent.trim();
  const cell = image.closest("td,th");
  return (cell?.textContent || image.alt).trim().slice(0,90) || image.alt;
}
function updateZoom(value) {
  zoom=Math.min(5,Math.max(1,value));
  const fitWidth = imageView.naturalHeight ? Math.min(zoomViewport.clientWidth, Math.floor(innerHeight*.66)*imageView.naturalWidth/imageView.naturalHeight) : zoomViewport.clientWidth;
  zoomFrame.style.width=Math.floor(fitWidth*zoom)+"px";
  if (!zone.hidden && zoom>1) zoomViewport.scrollTo(
    zoomFrame.clientWidth*(parseFloat(zone.style.left)+parseFloat(zone.style.width)/2)/100-zoomViewport.clientWidth/2,
    zoomFrame.clientHeight*(parseFloat(zone.style.top)+parseFloat(zone.style.height)/2)/100-zoomViewport.clientHeight/2
  );
}
function openImage(img, from, opening = false) {
  trigger=from;
  const title = opening ? "大盂鼎銘文 · 冊命開篇" : getCaption(img);
  document.querySelector("#zoom-title").textContent = title;
  document.querySelector("#zoom-caption").textContent = opening ? "隹九月，王才宗周，令盂。" : "";

  imageView.src = img.getAttribute("src");
  imageView.alt = title;
  zone.hidden = !opening;
  dialog.classList.toggle("parallel-reading", opening);
  if (opening) Object.assign(zone.style,{left:"89.7%",top:"2.6%",width:"5.8%",height:"53%"});
  dialog.showModal();
  zoomViewport.scrollTo(0,0);
  updateZoom(1);
  imageView.decode().then(() => { if (dialog.open) updateZoom(zoom); }).catch(() => {});
}
function selectColumn(button) {
  const group=button.closest(".compare");
  const current=button.dataset.col;
  group.querySelectorAll(".compare-tools button").forEach(option => option.setAttribute("aria-pressed",String(option===button)));
  group.querySelectorAll("td[data-col],th[data-col]").forEach(cell => cell.classList.toggle("emphasized",cell.dataset.col===current));
  const cell=group.querySelector('th.emphasized');
  if (cell) group.querySelector(".table-scroll").scrollLeft=cell.offsetLeft-cell.offsetParent.offsetLeft;
}
main.addEventListener("submit", event => {
  if (event.target.id==="text-search") { event.preventDefault(); displaySearch(event.target); }
});
main.addEventListener("click", event => {
  const image=event.target.closest(".text-image");
  if (image) { openImage(image,image); return; }
  const opening=event.target.closest("[data-opening]");
  if (opening) {
    const img=document.getElementById(opening.dataset.opening)?.querySelector("img");
    if (img) openImage(img,opening,true);
    return;
  }
  const column=event.target.closest(".compare-tools button");
  if (column) selectColumn(column);
});
main.addEventListener("keydown",event => {
  if (event.target.matches(".text-image") && (event.key==="Enter"||event.key===" ")) {
    event.preventDefault();
    openImage(event.target,event.target);
  }
});
dialog.addEventListener("close",() => {
  if (trigger?.isConnected) trigger.focus({preventScroll:true});
});
document.querySelector("#larger").addEventListener("click",() => updateZoom(zoom+.5));
document.querySelector("#smaller").addEventListener("click",() => updateZoom(zoom-.5));
document.querySelector("#fit").addEventListener("click",() => { updateZoom(1); zoomViewport.scrollTo(0,0); });
window.addEventListener("resize",() => { if (dialog.open) updateZoom(zoom); });
document.querySelector(".skip").addEventListener("click",event => { event.preventDefault(); main.focus(); });
window.addEventListener("hashchange",render);
render();

