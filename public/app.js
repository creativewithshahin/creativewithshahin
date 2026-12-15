// app.js
(function(){

// ---------- icon set (simple line icons, 24x24) ----------
const ICONS = {
  megaphone:'<path d="M3 11v2a2 2 0 002 2h1l3 5 1-1-1.5-4H12l7 3V6l-7 3H6a2 2 0 00-2 2z"/><path d="M15 7v10"/>',
  shield:'<path d="M12 3l7 3.5v5c0 4.5-3 8-7 9.5-4-1.5-7-5-7-9.5v-5L12 3z"/><path d="M9.5 12l1.8 1.8L15 10"/>',
  code:'<path d="M9 8l-4 4 4 4M15 8l4 4-4 4M13 6l-2 12"/>',
  search:'<circle cx="11" cy="11" r="7"/><path d="M21 21l-4.3-4.3"/>',
  film:'<rect x="3" y="5" width="18" height="14" rx="2"/><path d="M3 9h18M3 15h18M8 5v4M8 15v4M16 5v4M16 15v4"/>',
  palette:'<path d="M12 3a9 9 0 100 18c1.2 0 2-1 2-2 0-.6-.2-1-.5-1.4-.3-.4-.5-.8-.5-1.3 0-1 .8-1.8 1.8-1.8H17a4 4 0 004-4c0-4-4-7.5-9-7.5z"/><circle cx="7.5" cy="12" r="1"/><circle cx="9.5" cy="8" r="1"/><circle cx="14.5" cy="7.5" r="1"/>',
  play:'<circle cx="12" cy="12" r="9"/><path d="M10 8.5l6 3.5-6 3.5v-7z"/>',
  waves:'<path d="M2 12c2-3 4-3 6 0s4 3 6 0 4-3 6 0M2 18c2-3 4-3 6 0s4 3 6 0 4-3 6 0"/>',
  sparkles:'<path d="M12 2l1.8 5.2L19 9l-5.2 1.8L12 16l-1.8-5.2L5 9l5.2-1.8L12 2z"/><path d="M19 15l.9 2.6L22.5 18.5l-2.6.9L19 22l-.9-2.6-2.6-.9 2.6-.9L19 15z"/>',
  trend:'<path d="M3 17l6-6 4 4 8-8"/><path d="M15 7h6v6"/>',
  browser:'<rect x="3" y="4" width="18" height="16" rx="2"/><path d="M3 9h18"/><circle cx="6.3" cy="6.5" r=".6" fill="currentColor" stroke="none"/><circle cx="8.3" cy="6.5" r=".6" fill="currentColor" stroke="none"/>'
};

const svgIcon = (name) => `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round">${ICONS[name] || ICONS.sparkles}</svg>`;

// ---------- language handling ----------
const rtlLangs = ["ar"];
let currentLang = "bn";

function applyTranslations(lang){
  const dict = translations[lang];
  document.querySelectorAll("[data-i18n]").forEach(el=>{
    const key = el.getAttribute("data-i18n");
    if(dict[key] !== undefined){ el.textContent = dict[key]; }
  });
  document.documentElement.setAttribute("lang", lang);
  document.documentElement.setAttribute("data-lang", lang);
  document.documentElement.setAttribute("dir", rtlLangs.includes(lang) ? "rtl" : "ltr");
}

function renderDynamicContent(lang){
  const data = CONTENT[lang];

  // services
  const servicesGrid = document.getElementById("servicesGrid");
  servicesGrid.innerHTML = data.services.map(s => `
    <div class="service-card glass reveal in">
      <div class="service-icon">${svgIcon(s.icon)}</div>
      <h3>${s.title}</h3>
      <p>${s.desc}</p>
    </div>`).join("");

  // skills
  const skillsWrap = document.getElementById("skillsWrap");
  skillsWrap.innerHTML = data.skills.map(s => `
    <div class="skill-row reveal in">
      <div class="skill-top"><b>${s.name}</b><span>${s.level}%</span></div>
      <div class="skill-bar"><div class="skill-fill" data-level="${s.level}"></div></div>
    </div>`).join("");
  requestAnimationFrame(()=>{
    document.querySelectorAll(".skill-fill").forEach(el=>{
      el.style.width = el.getAttribute("data-level") + "%";
    });
  });

  // portfolio
  const portfolioGrid = document.getElementById("portfolioGrid");
  portfolioGrid.innerHTML = data.portfolio.map((p,idx) => `
    <div class="project-card glass reveal in">
      <div class="project-media pm-${(idx%3)+1}">${svgIcon(p.icon)}<span class="pm-tag">${p.tag}</span></div>
      <div class="project-body">
        <span class="project-tag">${p.tag}</span>
        <h3>${p.title}</h3>
        <p>${p.desc}</p>
      </div>
    </div>`).join("");

  // certificates
  const certGrid = document.getElementById("certGrid");
  if(certGrid) certGrid.innerHTML = data.certs.map(c => `
    <div class="cert-card glass reveal in">
      <div class="icon-badge"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6"><path d="M12 15l-5.5 3 1-6L3 8l6-.5L12 2l3 5.5 6 .5-4.5 4 1 6z"/></svg></div>
      <div><h3>${c.title}</h3><p>${c.desc}</p></div>
    </div>`).join("");

  // blog
  const blogGrid = document.getElementById("blogGrid");
  const soonLabel = translations[lang].blog_soon;
  if(blogGrid) blogGrid.innerHTML = data.blog.map(b => `
    <div class="blog-card glass reveal in">
      <span class="blog-soon">${soonLabel}</span>
      <h3>${b.title}</h3>
      <p>${b.desc}</p>
    </div>`).join("");
}

function setLanguage(lang){
  currentLang = lang;
  applyTranslations(lang);
  renderDynamicContent(lang);
  document.getElementById("langBtnLabel").textContent =
    {bn:"বাংলা", en:"English", hi:"हिन्दी", ar:"العربية", es:"Español"}[lang];
  document.querySelectorAll("#langMenu button").forEach(b=>{
    b.classList.toggle("active", b.getAttribute("data-lang") === lang);
  });
  localStorage && (()=>{ try{ /* no-op: browser storage not used per policy */ }catch(e){} })();
}

// ---------- language menu interactions ----------
const langSwitch = document.getElementById("langSwitch");
const langBtn = document.getElementById("langBtn");
langBtn.addEventListener("click", (e)=>{
  e.stopPropagation();
  const open = langSwitch.classList.toggle("open");
  langBtn.setAttribute("aria-expanded", open);
});
document.addEventListener("click", ()=> langSwitch.classList.remove("open"));
document.querySelectorAll("#langMenu button").forEach(btn=>{
  btn.addEventListener("click", (e)=>{
    e.stopPropagation();
    setLanguage(btn.getAttribute("data-lang"));
    langSwitch.classList.remove("open");
  });
});

// ---------- mobile drawer ----------
const menuToggle = document.getElementById("menuToggle");
const mobileDrawer = document.getElementById("mobileDrawer");
const closeDrawer = document.getElementById("closeDrawer");
menuToggle.addEventListener("click", ()=> mobileDrawer.classList.add("open"));
closeDrawer.addEventListener("click", ()=> mobileDrawer.classList.remove("open"));
mobileDrawer.querySelectorAll("a").forEach(a=> a.addEventListener("click", ()=> mobileDrawer.classList.remove("open")));

// ---------- reveal on scroll ----------
function initReveal(){
  const io = new IntersectionObserver((entries)=>{
    entries.forEach(entry=>{
      if(entry.isIntersecting){ entry.target.classList.add("in"); io.unobserve(entry.target); }
    });
  }, {threshold:0.15});
  document.querySelectorAll(".reveal").forEach(el=> io.observe(el));
}

// ---------- contact form (mailto fallback, no backend) ----------
document.getElementById("contactForm").addEventListener("submit", function(e){
  e.preventDefault();
  const form = e.target;
  const name = form.name.value.trim();
  const email = form.email.value.trim();
  const message = form.message.value.trim();
  const subject = encodeURIComponent("Website inquiry from " + name);
  const body = encodeURIComponent(`${message}\n\nFrom ${name} (${email})`);
  const toAddress = (typeof SETTINGS !== "undefined" && SETTINGS.contact.email) || "info.helloshahin@gmail.com";
  window.location.href = `mailto:${toAddress}?subject=${subject}&body=${body}`;
});

// ---------- footer year ----------
document.getElementById("year").textContent = new Date().getFullYear();

// ---------- hero network mesh canvas ----------
function initMesh(){
  const canvas = document.getElementById("mesh-canvas");
  const ctx = canvas.getContext("2d");
  const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  let w, h, nodes = [];
  const NODE_COUNT = window.innerWidth < 760 ? 26 : 55;
  const heroEl = document.querySelector(".hero");

  function resize(){
    w = canvas.width = window.innerWidth;
    h = canvas.height = heroEl.offsetHeight;
  }
  function makeNodes(){
    nodes = Array.from({length:NODE_COUNT}, ()=>({
      x: Math.random()*w, y: Math.random()*h,
      vx:(Math.random()-0.5)*0.25, vy:(Math.random()-0.5)*0.25,
      r: Math.random()*1.6+0.6
    }));
  }
  const colors = ["46,124,246","34,211,238","168,85,247"];

  function draw(){
    ctx.clearRect(0,0,w,h);
    for(let i=0;i<nodes.length;i++){
      const n = nodes[i];
      if(!reduceMotion){
        n.x += n.vx; n.y += n.vy;
        if(n.x<0||n.x>w) n.vx*=-1;
        if(n.y<0||n.y>h) n.vy*=-1;
      }
      for(let j=i+1;j<nodes.length;j++){
        const m = nodes[j];
        const dx=n.x-m.x, dy=n.y-m.y, dist=Math.sqrt(dx*dx+dy*dy);
        if(dist < 160){
          ctx.strokeStyle = `rgba(${colors[i%3]},${(1-dist/160)*0.35})`;
          ctx.lineWidth = 1;
          ctx.beginPath(); ctx.moveTo(n.x,n.y); ctx.lineTo(m.x,m.y); ctx.stroke();
        }
      }
    }
    for(const n of nodes){
      ctx.beginPath();
      ctx.fillStyle = `rgba(${colors[Math.floor(n.x)%3]},0.9)`;
      ctx.arc(n.x,n.y,n.r,0,Math.PI*2);
      ctx.fill();
    }
    if(!reduceMotion) requestAnimationFrame(draw);
  }

  resize(); makeNodes(); draw();
  window.addEventListener("resize", ()=>{ resize(); makeNodes(); });
}

// ---------- init ----------
// Wait for the backend's saved content/settings to load and merge before the
// first paint, so visitors see the admin's saved edits immediately rather than
// a flash of default content.
(async function boot(){
  await initSiteData();
  setLanguage("bn");
  initReveal();
  initMesh();
})();

})();
