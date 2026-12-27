/* ぬちぐすいデータラボ トップページの動き */
(function(){
  const L = window.TOP_LANG || {};

  /* 見出しの文字を1字ずつ順番に出す */
  let d = 0.55;
  document.querySelectorAll(".hero-title .row>span").forEach(s => {
    s.style.animationDelay = d.toFixed(2) + "s";
    d += 0.09;
  });

  /* 流れる帯：アイコンと言葉 */
  const ic = {
    leaf:  '<svg viewBox="0 0 24 24" fill="none" stroke="#3f8f5a" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M5 19c0-9 6-14 15-14 0 9-5 15-14 15"/><path d="M5 19l8-8"/></svg>',
    fruit: '<svg viewBox="0 0 24 24" fill="none" stroke="#f2b632" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="14" r="7"/><path d="M12 7c0-2 1-3.5 3-4"/></svg>',
    heart: '<svg viewBox="0 0 24 24" fill="none" stroke="#d9483b" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 20s-7-4.3-9.3-8.8A5.2 5.2 0 0 1 12 6a5.2 5.2 0 0 1 9.3 5.2C19 15.7 12 20 12 20z"/></svg>',
    data:  '<svg viewBox="0 0 24 24" fill="none" stroke="#0b4f6c" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M3 3v18h18"/><path d="M7 15l4-4 3 3 5-6"/></svg>',
    wave:  '<svg viewBox="0 0 24 24" fill="none" stroke="#0b4f6c" stroke-width="2" stroke-linecap="round"><path d="M2 10c3-3 5 3 8 0s5 3 8 0 3-1 4-1M2 16c3-3 5 3 8 0s5 3 8 0 3-1 4-1"/></svg>'
  };
  const words = ["NUCHIGUSUI", "DATA", "YUIMARU", "OKINAWA", "FASTING"];
  const order = ["leaf", "data", "fruit", "heart", "wave"];
  function fillBand(id){
    const el = document.getElementById(id);
    if (!el) return;
    let one = "";
    for (let i = 0; i < 2; i++) {
      words.forEach((w, k) => { one += `<span>${ic[order[k]]}${w}</span>`; });
    }
    el.innerHTML = one + one; /* 2回並べて、切れ目なくループさせる */
  }
  fillBand("band1"); fillBand("band2");

  /* 流れる写真 */
  const photos = ["photos/fruit-guava.jpg", "flower-guava.jpg", "photos/yushi-tofu.jpg", "photos/fruit-kinkan.jpg",
                  "flower-kinkan.jpg", "photos/goyomi-harahachibu.jpg", "photos/goyomi-sanshin.jpg"];
  const pt = document.getElementById("photoTrack");
  if (pt) {
    const html = photos.map(p => `<img src="${p}" alt="" loading="lazy">`).join("");
    pt.innerHTML = html + html;
  }

  /* スクロールで浮かび上がる */
  const io = "IntersectionObserver" in window ? new IntersectionObserver(es => es.forEach(e => {
    if (e.isIntersecting) { e.target.classList.add("is-in"); io.unobserve(e.target); }
  }), {rootMargin: "0px 0px -8% 0px"}) : null;
  const watch = f => io ? io.observe(f) : f.classList.add("is-in");
  document.querySelectorAll(".fade").forEach(watch);

  /* ヘッダーとページトップ */
  const hd = document.getElementById("hd"), pg = document.querySelector(".pagetop");
  const onScroll = () => {
    const y = scrollY;
    hd.classList.toggle("is-scrolled", y > 80);
    if (pg) pg.classList.toggle("is-show", y > 600);
  };
  addEventListener("scroll", onScroll, {passive: true}); onScroll();

  /* スマホのメニュー */
  const btn = document.getElementById("menuBtn"), menu = document.getElementById("menu");
  const setMenu = open => {
    btn.setAttribute("aria-expanded", open);
    btn.setAttribute("aria-label", open ? L.menuClose : L.menuOpen);
    menu.classList.toggle("is-open", open);
  };
  btn.addEventListener("click", () => setMenu(btn.getAttribute("aria-expanded") !== "true"));
  menu.querySelectorAll("a").forEach(a => a.addEventListener("click", () => setMenu(false)));

  /* noteの記事：GitHubが3時間ごとに notes.json を更新します（最新3件） */
  (async function(){
    const box = document.getElementById("noteList");
    if (!box) return;
    const esc = t => String(t).replace(/[&<>"']/g, c => ({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
    let items = [];
    try {
      const res = await fetch("notes.json", {cache: "no-cache"});
      if (res.ok) items = await res.json();
    } catch (e) {}
    if (!items.length) { box.outerHTML = `<p class="note-empty">${L.noteEmpty || ""}</p>`; return; }
    box.innerHTML = items.slice(0, 3).map(n => `
      <a class="note-card fade" href="${esc(n.url)}" target="_blank" rel="noopener">
        ${n.thumbnail ? `<img src="${esc(n.thumbnail)}" alt="" loading="lazy">` : ""}
        <div class="body"><div class="date">${esc(n.date)}</div><h3>${esc(n.title)}</h3></div>
      </a>`).join("");
    box.querySelectorAll(".fade").forEach((c, i) => {
      c.style.transitionDelay = (i * 0.12) + "s";
      watch(c);
    });
  })();

  /* お知らせ：日時をすぎたら消す */
  document.querySelectorAll(".news[data-until]").forEach(n => { n.hidden = Date.now() > Date.parse(n.dataset.until); });

  /* Instagram：insta.json の投稿・リールを横スライドで見せる（空なら非表示のまま） */
  (async function(){
    const sec = document.getElementById("instagram");
    if (!sec) return;
    let data = {};
    try {
      const res = await fetch("insta.json", {cache: "no-cache"});
      if (res.ok) data = await res.json();
    } catch (e) {}
    /* 投稿のURLだけを取り出す（共有用の ?igsh=… などは外す）。thumb は表紙の絵。video があれば、押したときに大きく開いて流す */
    const posts = (data.posts || []).map(p => {
      const o = typeof p === "string" ? {url: p} : (p || {});
      const m = String(o.url).match(/instagram\.com\/(?:[\w.]+\/)?(?:p|reels?|tv)\/([\w-]+)/);
      return m && Object.assign({}, o, {url: `https://www.instagram.com/p/${m[1]}/`});
    }).filter(Boolean);
    if (!posts.length) return;

    const track = document.getElementById("instaTrack");
    const esc = t => String(t || "").replace(/[&<>"']/g, c => ({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
    const en = document.documentElement.lang === "en";
    const open = L.instaOpen || "Instagram";
    track.innerHTML = posts.map((p, i) => {
      const title = esc(en && p.title_en || p.title);
      const pic = p.thumb ? `<img src="${esc(p.thumb)}" alt="" width="640" height="480" loading="lazy">` : "";
      const text = `<b>${title || open}</b>`;
      return p.video
        ? `<button type="button" class="insta-item" data-i="${i}"><span class="insta-pic insta-play">${pic}</span>${text}</button>`
        : `<a class="insta-item" href="${p.url}" target="_blank" rel="noopener"><span class="insta-pic">${pic}</span>${text}</a>`;
    }).join("");
    /* 表紙を押すと、動画を大きく開く。閉じると止まる */
    const box = document.createElement("dialog");
    box.className = "insta-box";
    box.innerHTML = `<button type="button" class="insta-close" aria-label="${en ? "Close" : "閉じる"}">×</button><video controls playsinline></video><p><b></b><a target="_blank" rel="noopener">${open}</a></p>`;
    document.body.appendChild(box);
    const video = box.querySelector("video");
    track.addEventListener("click", e => {
      const b = e.target.closest("[data-i]");
      if (!b) return;
      const p = posts[b.dataset.i], title = en && p.title_en || p.title || "";
      video.src = p.video; video.setAttribute("aria-label", title);
      box.querySelector("b").textContent = title; box.querySelector("a").href = p.url;
      box.showModal(); video.play().catch(() => {});
    });
    box.addEventListener("click", e => { if (e.target === box || e.target.closest(".insta-close")) box.close(); });
    box.addEventListener("close", () => { video.pause(); video.removeAttribute("src"); video.load(); });
    const more = document.getElementById("instaMore");
    if (/^[\w.]+$/.test(data.account || "")) more.href = `https://www.instagram.com/${data.account}/`;
    else more.hidden = true, more.style.display = "none";
    sec.hidden = false;

    const prev = document.getElementById("instaPrev"), next = document.getElementById("instaNext");
    const update = () => {
      const max = track.scrollWidth - track.clientWidth;
      prev.parentElement.hidden = max < 4;
      prev.disabled = track.scrollLeft < 4;
      next.disabled = track.scrollLeft > max - 4;
    };
    const move = dir => track.scrollBy({left: dir * (track.firstElementChild.offsetWidth + 18),
      behavior: matchMedia("(prefers-reduced-motion:reduce)").matches ? "auto" : "smooth"});
    prev.addEventListener("click", () => move(-1));
    next.addEventListener("click", () => move(1));
    track.addEventListener("scroll", update, {passive: true});
    addEventListener("resize", update); update();
  })();
})();
