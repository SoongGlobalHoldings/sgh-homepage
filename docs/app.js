(() => {
  const $ = (s) => document.querySelector(s);
  const panel = $("#panel");
  let language = "ko";
  let newsPage = 0;
  let panelTrigger = null;
  const serviceName = (key) => SGH.services[key] ?? SGH.copy[language].panes[key][0];

  function renderNews(rebuild = false) {
    const {news, pagerLabel} = SGH.copy[language];
    newsPage = Math.min(newsPage, news.length - 1);
    $("#headlines").replaceChildren(...news[newsPage].map(text => {
      const li = document.createElement("li");
      li.textContent = text;
      return li;
    }));
    const pager = $("#news-pager");
    pager.setAttribute("aria-label", pagerLabel);
    if (rebuild) {
      pager.replaceChildren(...news.map((_, i) => {
        const button = document.createElement("button");
        button.type = "button";
        button.setAttribute("aria-label", pagerLabel + " " + (i + 1));
        button.addEventListener("click", () => { newsPage = i; renderNews(); });
        return button;
      }));
    }
    [...pager.children].forEach((button, i) => button.setAttribute("aria-pressed", String(i === newsPage)));
  }

  function renderLanguage(next) {
    language = next;
    document.documentElement.lang = next;
    const copy = SGH.copy[next];
    $(".skip").textContent = copy.skip;
    for (const [selector, label] of [
      [".gnb","navLabel"],[".index-button","menuLabel"],[".language","languageLabel"],
      ["#panel-close","closeLabel"],[".business-arrow","businessLabel"],[".ticker","newsLabel"]
    ]) $(selector).setAttribute("aria-label", copy[label]);
    document.querySelectorAll("[data-label]").forEach(node => {
      node.textContent = node.dataset.label === "brand" ? SGH.brand : copy[node.dataset.label];
    });
    document.querySelectorAll("[data-service]").forEach(node => node.textContent = serviceName(node.dataset.service));
    document.querySelectorAll("[data-lang]").forEach(node => node.setAttribute("aria-pressed", String(node.dataset.lang === next)));
    document.querySelectorAll("[data-asset]").forEach(img => {
      const asset = SGH.assets[img.dataset.asset];
      if (img.getAttribute("src") !== asset.src) img.src = asset.src;
      img.alt = asset.alt?.[next] ?? "";
      const guide = img.parentElement.querySelector("figcaption");
      if (guide) guide.hidden = !asset.guide;
    });
    renderNews(true);
  }

  function showPane(key, trigger) {
    const [, body, links = []] = SGH.copy[language].panes[key];
    if (!panel.open) panelTrigger = trigger;
    $("#panel-title").textContent = serviceName(key);
    const detail = $("#panel-body");
    detail.textContent = body;
    detail.hidden = !body;
    const list = $("#panel-links");
    list.hidden = !links.length;
    list.replaceChildren(...links.map(link => {
      const li = document.createElement("li");
      const button = document.createElement("button");
      button.type = "button";
      button.textContent = serviceName(link);
      button.addEventListener("click", () => {
        if (link === "news") {
          panel.close();
          panelTrigger = null;
          focusSection("news");
        } else showPane(link, trigger);
      });
      li.append(button);
      return li;
    }));
    if (!panel.open) panel.showModal();
    $("#panel-close").focus();
  }

  function focusSection(name) {
    const section = document.getElementById(name);
    section.focus({preventScroll:true});
    section.scrollIntoView({block:"nearest"});
  }
  document.querySelectorAll("[data-open]").forEach(node => node.addEventListener("click", event => {
    event.preventDefault();
    showPane(node.dataset.open, node);
  }));
  document.querySelectorAll("[data-focus]").forEach(node => node.addEventListener("click", event => {
    event.preventDefault();
    focusSection(node.dataset.focus);
  }));
  document.querySelectorAll("[data-lang]").forEach(node => node.addEventListener("click", () => renderLanguage(node.dataset.lang)));
  $("#panel-close").addEventListener("click", () => panel.close());
  panel.addEventListener("close", () => { panelTrigger?.focus(); panelTrigger = null; });
  renderLanguage(language);
})();

// Use the same scroll interval as the orbital controller; stop at its endpoint.
(() => {
 const track=document.getElementById('motion-track'),stage=track.querySelector('.plate');
 const reduced=matchMedia('(prefers-reduced-motion: reduce)');let frame=0;
 function update(){frame=0;const style=getComputedStyle(stage),travel=parseFloat(track.style.getPropertyValue('--orbital-travel'))||1;
 const p=track.dataset.orbitalPin&&!reduced.matches?Math.max(0,Math.min(1,-track.getBoundingClientRect().top/travel)):0;
 const start=parseFloat(style.getPropertyValue('--hq-blur-start')),end=parseFloat(style.getPropertyValue('--hq-blur-end'));
 stage.style.setProperty('--hq-blur',`${start+(end-start)*p}px`);
 stage.style.setProperty('--hq-shift',`${-stage.clientHeight*.12*p}px`);
 }
 function queue(){if(!frame)frame=requestAnimationFrame(update)}
 addEventListener('scroll',queue,{passive:true});addEventListener('resize',queue,{passive:true});reduced.addEventListener('change',queue);
 new MutationObserver(queue).observe(track,{attributes:true,attributeFilter:['data-orbital-pin','style']});new ResizeObserver(queue).observe(stage);queue();
})();

// Independent, seamless brand marquees at 35 CSS pixels/sec.
(() => {
 const lanes=document.querySelectorAll('.affiliate-domestic,.affiliate-global');
 const reduced=matchMedia('(prefers-reduced-motion: reduce)');
 function update(row){const track=row.querySelector('.affiliate-track'),set=track.firstElementChild;track.style.setProperty('--affiliate-duration',`${set.getBoundingClientRect().width/35}s`);}
 for(const row of lanes){
  const btn=row.querySelector('.affiliate-pause'); const set=row.querySelector('.affiliate-set');
  const sync=()=>{const paused=row.hasAttribute('data-paused');const en=document.documentElement.lang==='en';btn.setAttribute('aria-pressed',String(paused));btn.setAttribute('aria-label',en?(paused?'Resume logo animation':'Pause logo animation'):(paused?'로고 이동 재생':'로고 이동 일시정지'));btn.firstElementChild.textContent=paused?'▶':'Ⅱ';};
  btn.addEventListener('click',()=>{row.toggleAttribute('data-paused');sync();});
  new ResizeObserver(()=>update(row)).observe(set);new MutationObserver(sync).observe(document.documentElement,{attributes:true,attributeFilter:['lang']});
  reduced.addEventListener('change',()=>update(row));sync();update(row);
 }
})();
