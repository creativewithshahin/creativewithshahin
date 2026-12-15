// admin.js
(function(){

const LANGS = [{code:"bn",label:"বাংলা"},{code:"en",label:"English"},{code:"hi",label:"हिन्दी"},{code:"ar",label:"العربية"},{code:"es",label:"Español"}];
const ICON_OPTIONS = ["megaphone","shield","code","search","film","palette","play","waves","sparkles","trend","browser"];

let authToken = sessionStorage.getItem("cws_admin_token") || null;
// `store` mirrors exactly what is saved on the server: { translations, content, settings }.
// Forms read/write the merged `translations` / `CONTENT` / `SETTINGS` globals (populated by
// site-data.js) for display, and on save we copy the relevant piece into `store` and PUT the
// whole thing to the server.
let store = { translations:{}, content:{}, settings:{} };
let dataLoaded = false;

function showToast(msg, isError){
  const t = document.getElementById("toast");
  t.textContent = msg || "Saved";
  t.style.background = isError ? "rgba(255,228,230,0.95)" : "rgba(209,250,229,0.95)";
  t.style.borderColor = isError ? "rgba(225,29,72,0.4)" : "rgba(5,150,105,0.4)";
  t.style.color = isError ? "#9f1239" : "#065f46";
  t.classList.add("show");
  setTimeout(()=> t.classList.remove("show"), 2600);
}

// ---------------- API HELPERS ----------------
async function apiGet(url){
  const res = await fetch(url);
  if(!res.ok) throw new Error((await safeJson(res)).error || "Request failed");
  return res.json();
}
async function apiSend(url, method, body){
  const res = await fetch(url, {
    method,
    headers:{ "Content-Type":"application/json", "Authorization":"Bearer "+authToken },
    body: body !== undefined ? JSON.stringify(body) : undefined
  });
  if(res.status === 401){
    forceReLogin();
    throw new Error("Session expired");
  }
  if(!res.ok) throw new Error((await safeJson(res)).error || "Request failed");
  return res.json();
}
async function apiUpload(file){
  const formData = new FormData();
  formData.append("image", file);
  const res = await fetch("/api/upload", {
    method:"POST",
    headers:{ "Authorization":"Bearer "+authToken },
    body: formData
  });
  if(res.status === 401){ forceReLogin(); throw new Error("Session expired"); }
  if(!res.ok) throw new Error((await safeJson(res)).error || "Upload failed");
  return res.json();
}
async function safeJson(res){ try{ return await res.json(); }catch(e){ return {}; } }

function forceReLogin(){
  sessionStorage.removeItem("cws_admin_token");
  authToken = null;
  document.getElementById("dashboard").style.display = "none";
  document.getElementById("loginScreen").style.display = "flex";
  showToast("Your session expired, please sign in again.", true);
}

async function saveStore(successMsg){
  try{
    if(!dataLoaded){
      const head = await fetch("/api/site-data", {method:"HEAD"});
      if(!head.ok) throw new Error("Server data could not be loaded, save cancelled to protect existing content.");
      dataLoaded = true;
    }
    await apiSend("/api/site-data", "PUT", store);
    showToast(successMsg || "Saved");
  }catch(e){
    if(e.message !== "Session expired") showToast("Could not save: " + e.message, true);
  }
}

// ---------------- LOGIN ----------------
const loginScreen = document.getElementById("loginScreen");
const dashboard = document.getElementById("dashboard");
const passwordInput = document.getElementById("passwordInput");
const loginBtn = document.getElementById("loginBtn");
const loginError = document.getElementById("loginError");

async function tryLogin(){
  loginError.style.display = "none";
  loginBtn.textContent = "Signing in...";
  try{
    const res = await fetch("/api/login", {
      method:"POST",
      headers:{ "Content-Type":"application/json" },
      body: JSON.stringify({ password: passwordInput.value })
    });
    const data = await res.json();
    if(!res.ok){ throw new Error(data.error || "Incorrect password."); }
    authToken = data.token;
    sessionStorage.setItem("cws_admin_token", authToken);
    await enterDashboard();
  }catch(e){
    loginError.textContent = e.message || "Could not sign in. Is the server running?";
    loginError.style.display = "block";
  }finally{
    loginBtn.textContent = "Sign In";
  }
}
loginBtn.addEventListener("click", tryLogin);
passwordInput.addEventListener("keydown", e=>{ if(e.key === "Enter") tryLogin(); });
document.getElementById("logoutBtn").addEventListener("click", ()=>{
  sessionStorage.removeItem("cws_admin_token");
  location.reload();
});

async function enterDashboard(){
  loginScreen.style.display = "none";
  dashboard.style.display = "block";

  const overrides = await initSiteData(); // merges saved content onto defaults, populates translations/CONTENT/SETTINGS
  store = {
    translations: overrides.translations || {},
    content: overrides.content || {},
    settings: overrides.settings || {}
  };

  dataLoaded = Object.keys(store.translations).length>0 || Object.keys(store.content).length>0 || Object.keys(store.settings).length>0;
  renderAllPanels();
}

// if we already have a token from earlier this session, skip straight to the dashboard
if(authToken){
  enterDashboard().catch(()=> forceReLogin());
}

// ---------------- SIDEBAR / TAB SWITCHING ----------------
document.querySelectorAll(".tab-btn[data-tab]").forEach(btn=>{
  btn.addEventListener("click", ()=>{
    document.querySelectorAll(".tab-btn[data-tab]").forEach(b=> b.classList.remove("active"));
    btn.classList.add("active");
    document.querySelectorAll(".panel").forEach(p=> p.classList.remove("active"));
    document.querySelector(`.panel[data-panel="${btn.getAttribute("data-tab")}"]`).classList.add("active");
    document.getElementById("sidebar").classList.remove("open");
  });
});
document.getElementById("sidebarToggle").addEventListener("click", ()=>{
  document.getElementById("sidebar").classList.toggle("open");
});

// ---------------- THEME (light liquid-glass default, dark optional) ----------------
const themeToggleAdmin = document.getElementById("themeToggleAdmin");
function applyAdminTheme(theme){
  document.documentElement.dataset.theme = theme;
  try{ localStorage.setItem("cws_admin_theme", theme); }catch(e){}
  if(themeToggleAdmin) themeToggleAdmin.innerHTML = theme === "dark" ? "&#9728;&nbsp; Light mode" : "&#9790;&nbsp; Dark mode";
}
applyAdminTheme(document.documentElement.dataset.theme === "dark" ? "dark" : "light");
if(themeToggleAdmin){
  themeToggleAdmin.addEventListener("click", ()=>{
    applyAdminTheme(document.documentElement.dataset.theme === "dark" ? "light" : "dark");
  });
}

// ---------------- LANGUAGE TABS ----------------
const activeLang = {};

function buildLangTabs(panelName, onSwitch){
  const el = document.querySelector(`[data-lang-tabs="${panelName}"]`);
  if(!el) return;
  activeLang[panelName] = activeLang[panelName] || "bn";
  el.innerHTML = LANGS.map(l => `<button type="button" class="lang-tab ${l.code===activeLang[panelName]?'active':''}" data-lang="${l.code}">${l.label}</button>`).join("");
  el.querySelectorAll(".lang-tab").forEach(btn=>{
    btn.addEventListener("click", ()=>{
      activeLang[panelName] = btn.getAttribute("data-lang");
      el.querySelectorAll(".lang-tab").forEach(b=> b.classList.remove("active"));
      btn.classList.add("active");
      onSwitch(activeLang[panelName]);
    });
  });
}

function escapeHtml(str){ return String(str).replace(/&/g,"&amp;").replace(/</g,"&lt;").replace(/>/g,"&gt;"); }
function escapeAttr(str){ return String(str).replace(/&/g,"&amp;").replace(/"/g,"&quot;"); }

// ---------------- GENERIC KEY-VALUE FORM (Hero / About / Nav / Contact-address) ----------------
function renderKeyValueForm(containerId, fields, dataObj){
  const container = document.getElementById(containerId);
  container.innerHTML = fields.map(f => `
    <div class="field">
      <label>${f.label}</label>
      ${f.textarea ? `<textarea data-key="${f.key}">${escapeHtml(dataObj[f.key]||"")}</textarea>` : `<input type="text" data-key="${f.key}" value="${escapeAttr(dataObj[f.key]||"")}">`}
    </div>`).join("");
}
function readKeyValueForm(containerId){
  const container = document.getElementById(containerId);
  const out = {};
  container.querySelectorAll("[data-key]").forEach(el=>{ out[el.getAttribute("data-key")] = el.value; });
  return out;
}

// ---------------- HERO ----------------
const HERO_FIELDS = [
  {key:"hero_eyebrow", label:"Eyebrow tag (small text above the name)"},
  {key:"hero_h1", label:"Full name (large heading)"},
  {key:"hero_tagline", label:"Tagline", textarea:true},
  {key:"hero_cta_contact", label:"\"Contact\" button text"},
  {key:"hero_cta_portfolio", label:"\"View work\" button text"},
  {key:"stat_services", label:"Stat label: Services"},
  {key:"stat_skills", label:"Stat label: Core Skills"},
  {key:"stat_location", label:"Location (About stat)"},
];
function loadHero(lang){ renderKeyValueForm("heroFields", HERO_FIELDS, translations[lang]); }

// ---------------- ABOUT ----------------
const ABOUT_FIELDS = [
  {key:"about_eyebrow", label:"Eyebrow tag"},
  {key:"about_title", label:"Section title"},
  {key:"about_text", label:"Bio paragraph", textarea:true},
];
function loadAbout(lang){ renderKeyValueForm("aboutFields", ABOUT_FIELDS, translations[lang]); }

// ---------------- NAV ----------------
const NAV_FIELDS = [
  {key:"nav_home", label:"Home"},
  {key:"nav_about", label:"About"},
  {key:"nav_services", label:"Services"},
  {key:"nav_projects", label:"Work"},
  {key:"nav_contact", label:"Contact"}
];
function loadNav(lang){ renderKeyValueForm("navFields", NAV_FIELDS, translations[lang]); }

// ---------------- GENERIC ARRAY EDITOR (Services / Skills / Selected Work) ----------------
const ARRAY_SCHEMAS = {
  services: {panel:"services", containerId:"servicesFields", path:"services",
    fields:[
      {key:"icon", label:"Icon", select:ICON_OPTIONS},
      {key:"title", label:"Title"},
      {key:"desc", label:"Description", textarea:true}
    ],
    newItem:()=>({icon:"sparkles", title:"New Service", desc:""})
  },
  projects: {panel:"projects", containerId:"projectsFields", path:"portfolio",
    fields:[
      {key:"tag", label:"Tag / category"},
      {key:"title", label:"Title"},
      {key:"desc", label:"Description", textarea:true},
      {key:"image", label:"Image URL"}
    ],
    newItem:()=>({tag:"", title:"New Project", desc:"", image:""})
  }
};

function renderArrayEditor(schemaKey, lang){
  const schema = ARRAY_SCHEMAS[schemaKey];
  const container = document.getElementById(schema.containerId);
  const items = CONTENT[lang][schema.path] || [];
  container.innerHTML = items.map((item, idx) => `
    <div class="item-card glass" data-idx="${idx}">
      <button type="button" class="remove-btn" data-remove="${idx}">&times;</button>
      ${schema.fields.map(f => {
        if(f.select){
          return `<div class="field"><label>${f.label}</label><select data-field="${f.key}">${f.select.map(opt=>`<option value="${opt}" ${item[f.key]===opt?'selected':''}>${opt}</option>`).join("")}</select></div>`;
        }
        if(f.number){
          return `<div class="field"><label>${f.label}</label><input type="number" min="0" max="100" data-field="${f.key}" value="${item[f.key]||0}"></div>`;
        }
        if(f.textarea){
          return `<div class="field"><label>${f.label}</label><textarea data-field="${f.key}">${escapeHtml(item[f.key]||"")}</textarea></div>`;
        }
        return `<div class="field"><label>${f.label}</label><input type="text" data-field="${f.key}" value="${escapeAttr(item[f.key]||"")}"></div>`;
      }).join("")}
    </div>`).join("") || `<p class="hint">No items yet, click "Add" below.</p>`;

  container.querySelectorAll("[data-remove]").forEach(btn=>{
    btn.addEventListener("click", ()=>{
      const idx = parseInt(btn.getAttribute("data-remove"), 10);
      CONTENT[lang][schema.path].splice(idx, 1);
      renderArrayEditor(schemaKey, lang);
    });
  });
}

function readArrayEditor(schemaKey){
  const schema = ARRAY_SCHEMAS[schemaKey];
  const container = document.getElementById(schema.containerId);
  const items = [];
  container.querySelectorAll(".item-card").forEach(card=>{
    const item = {};
    card.querySelectorAll("[data-field]").forEach(el=>{
      item[el.getAttribute("data-field")] = el.matches("[data-field='level']") ? parseInt(el.value,10)||0 : el.value;
    });
    items.push(item);
  });
  return items;
}

// ---------------- SOCIAL ----------------
const SOCIAL_LABELS = {
  facebook:"Facebook", instagram:"Instagram", linkedin:"LinkedIn", youtube:"YouTube",
  tiktok:"TikTok", whatsapp:"WhatsApp", telegram:"Telegram", twitter:"X (Twitter)",
  github:"GitHub"
};
function renderSocialFields(){
  const container = document.getElementById("socialFields");
  container.innerHTML = Object.keys(SOCIAL_LABELS).map(key => `
    <div class="field">
      <label>${SOCIAL_LABELS[key]}</label>
      <input type="text" data-social-field="${key}" value="${escapeAttr(SETTINGS.social[key]||"")}">
    </div>`).join("");
}

// ---------------- BRANDING ----------------
function renderBrandingFields(){
  document.getElementById("b_logoText").value = SETTINGS.logoText;
  document.getElementById("b_logoPreview").innerHTML = SETTINGS.logoImage ? `<img src="${SETTINGS.logoImage}">` : "";
  document.getElementById("b_faviconPreview").innerHTML = SETTINGS.favicon ? `<img src="${SETTINGS.favicon}">` : "";
}

document.getElementById("b_logoFile").addEventListener("change", async (e)=>{
  const file = e.target.files[0]; if(!file) return;
  try{
    const { url } = await apiUpload(file);
    SETTINGS.logoImage = url;
    document.getElementById("b_logoPreview").innerHTML = `<img src="${url}">`;
  }catch(err){
    if(err.message !== "Session expired") showToast("Upload failed: " + err.message, true);
  }
});
document.getElementById("b_faviconFile").addEventListener("change", async (e)=>{
  const file = e.target.files[0]; if(!file) return;
  try{
    const { url } = await apiUpload(file);
    SETTINGS.favicon = url;
    document.getElementById("b_faviconPreview").innerHTML = `<img src="${url}">`;
  }catch(err){
    if(err.message !== "Session expired") showToast("Upload failed: " + err.message, true);
  }
});

// ---------------- RENDER ALL PANELS (called once data has loaded) ----------------
function renderAllPanels(){
  buildLangTabs("hero", loadHero); loadHero(activeLang.hero);
  buildLangTabs("about", loadAbout); loadAbout(activeLang.about);
  buildLangTabs("nav", loadNav); loadNav(activeLang.nav);

  Object.keys(ARRAY_SCHEMAS).forEach(schemaKey=>{
    const schema = ARRAY_SCHEMAS[schemaKey];
    buildLangTabs(schema.panel, (lang)=> renderArrayEditor(schemaKey, lang));
    renderArrayEditor(schemaKey, activeLang[schema.panel]);
  });

  document.getElementById("c_email").value = SETTINGS.contact.email;
  document.getElementById("c_phone").value = SETTINGS.contact.phone;
  buildLangTabs("contact", (lang)=> renderKeyValueForm("contactFields", [{key:"contact_subtitle",label:"Contact heading"},{key:"contact_email_label",label:"Email label"},{key:"contact_phone_label",label:"Phone label"},{key:"contact_address_label",label:"Location label"},{key:"contact_address_value", label:"Location text", textarea:true},{key:"form_name",label:"Form: name placeholder"},{key:"form_email",label:"Form: email placeholder"},{key:"form_message",label:"Form: message placeholder"},{key:"form_submit",label:"Form: send button"},{key:"form_note",label:"Form note",textarea:true},{key:"footer_tagline",label:"Footer tagline"},{key:"footer_rights",label:"Footer rights text"}], translations[lang]));
  renderKeyValueForm("contactFields", [{key:"contact_subtitle",label:"Contact heading"},{key:"contact_email_label",label:"Email label"},{key:"contact_phone_label",label:"Phone label"},{key:"contact_address_label",label:"Location label"},{key:"contact_address_value", label:"Location text", textarea:true},{key:"form_name",label:"Form: name placeholder"},{key:"form_email",label:"Form: email placeholder"},{key:"form_message",label:"Form: message placeholder"},{key:"form_submit",label:"Form: send button"},{key:"form_note",label:"Form note",textarea:true},{key:"footer_tagline",label:"Footer tagline"},{key:"footer_rights",label:"Footer rights text"}], translations[activeLang.contact]);

  renderSocialFields();
  renderBrandingFields();

  document.getElementById("seo_title").value = SETTINGS.seo.title;
  document.getElementById("seo_desc").value = SETTINGS.seo.description;
  renderCustomPanels();
}

// ---------------- SAVE BUTTONS ----------------
document.querySelector('[data-save="hero"]').addEventListener("click", async ()=>{
  const lang = activeLang.hero;
  const data = readKeyValueForm("heroFields");
  translations[lang] = {...translations[lang], ...data};
  store.translations[lang] = {...(store.translations[lang]||{}), ...data};
  await saveStore("Hero section saved");
});

document.querySelector('[data-save="about"]').addEventListener("click", async ()=>{
  const lang = activeLang.about;
  const data = readKeyValueForm("aboutFields");
  translations[lang] = {...translations[lang], ...data};
  store.translations[lang] = {...(store.translations[lang]||{}), ...data};
  await saveStore("About section saved");
});

document.querySelector('[data-save="nav"]').addEventListener("click", async ()=>{
  const lang = activeLang.nav;
  const data = readKeyValueForm("navFields");
  translations[lang] = {...translations[lang], ...data};
  store.translations[lang] = {...(store.translations[lang]||{}), ...data};
  await saveStore("Navigation saved");
});

Object.keys(ARRAY_SCHEMAS).forEach(schemaKey=>{
  const schema = ARRAY_SCHEMAS[schemaKey];
  const addBtn = document.querySelector(`[data-add="${schema.panel}"]`);
  if(addBtn){
    addBtn.addEventListener("click", ()=>{
      const lang = activeLang[schema.panel];
      CONTENT[lang][schema.path].push(schema.newItem());
      renderArrayEditor(schemaKey, lang);
    });
  }
  document.querySelector(`[data-save="${schema.panel}"]`).addEventListener("click", async ()=>{
    const lang = activeLang[schema.panel];
    const items = readArrayEditor(schemaKey);
    CONTENT[lang][schema.path] = items;
    store.content[lang] = {...(store.content[lang]||{}), [schema.path]: items};
    await saveStore(schema.panel[0].toUpperCase()+schema.panel.slice(1)+" saved");
  });
});

document.querySelector('[data-save="contact"]').addEventListener("click", async ()=>{
  SETTINGS.contact.email = document.getElementById("c_email").value;
  SETTINGS.contact.phone = document.getElementById("c_phone").value;
  store.settings.contact = {...SETTINGS.contact};

  const lang = activeLang.contact;
  const data = readKeyValueForm("contactFields");
  translations[lang] = {...translations[lang], ...data};
  store.translations[lang] = {...(store.translations[lang]||{}), ...data};

  await saveStore("Contact info saved");
});

document.querySelector('[data-save="social"]').addEventListener("click", async ()=>{
  document.querySelectorAll("[data-social-field]").forEach(el=>{
    SETTINGS.social[el.getAttribute("data-social-field")] = el.value;
  });
  store.settings.social = {...SETTINGS.social};
  await saveStore("Social links saved");
});

document.querySelector('[data-save="branding"]').addEventListener("click", async ()=>{
  SETTINGS.logoText = document.getElementById("b_logoText").value || "CS";
  store.settings.logoText = SETTINGS.logoText;
  store.settings.logoImage = SETTINGS.logoImage;
  store.settings.favicon = SETTINGS.favicon;
  await saveStore("Branding saved");
});

document.querySelector('[data-save="seo"]').addEventListener("click", async ()=>{
  SETTINGS.seo.title = document.getElementById("seo_title").value;
  SETTINGS.seo.description = document.getElementById("seo_desc").value;
  store.settings.seo = {...SETTINGS.seo};
  await saveStore("SEO saved");
});

document.querySelector('[data-save="security"]').addEventListener("click", async ()=>{
  const newPass = document.getElementById("sec_password").value.trim();
  if(!newPass) return;
  try{
    await apiSend("/api/change-password", "POST", { newPassword: newPass });
    document.getElementById("sec_password").value = "";
    showToast("Password updated");
  }catch(e){
    if(e.message !== "Session expired") showToast("Could not update password: " + e.message, true);
  }
});

// ---------------- BACKUP: EXPORT / IMPORT / RESET ----------------
document.getElementById("exportBtn").addEventListener("click", ()=>{
  const blob = new Blob([JSON.stringify(store, null, 2)], {type:"application/json"});
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url; a.download = "creativewithshahin-site-data.json";
  a.click();
  URL.revokeObjectURL(url);
});

document.getElementById("importFile").addEventListener("change", (e)=>{
  const file = e.target.files[0]; if(!file) return;
  const reader = new FileReader();
  reader.onload = async ()=>{
    try{
      const imported = JSON.parse(reader.result);
      await apiSend("/api/site-data", "PUT", imported);
      showToast("Imported, reloading...");
      setTimeout(()=> location.reload(), 800);
    }catch(err){
      if(err.message !== "Session expired") showToast("Import failed: " + err.message, true);
    }
  };
  reader.readAsText(file);
});

document.getElementById("resetBtn").addEventListener("click", async ()=>{
  if(!confirm("This will erase all saved edits on the server and restore the original defaults. This cannot be undone. Continue?")) return;
  try{
    await apiSend("/api/site-data", "PUT", { translations:{}, content:{}, settings:{} });
    showToast("Reset done, reloading...");
    setTimeout(()=> location.reload(), 800);
  }catch(e){
    if(e.message !== "Session expired") showToast("Could not reset: " + e.message, true);
  }
});


// ---------------- CUSTOM: PROCESS / TESTIMONIALS / BLOG / PHOTOS & TOOLS ----------------
const CUSTOM_DEFAULTS={
 process:{en:[["Discover","Understanding your brand, audience and goals before anything is made."],["Strategy","Planning content, ads and design direction with clear targets."],["Create","Designing visuals and editing videos that stop the scroll."],["Launch","Publishing, boosting and setting up campaigns the right way."],["Grow","Checking results, improving what works and scaling up."]],
 bn:[["বোঝা","কাজ শুরুর আগে আপনার ব্র্যান্ড, অডিয়েন্স আর লক্ষ্য বুঝে নিই।"],["পরিকল্পনা","কনটেন্ট, বিজ্ঞাপন আর ডিজাইনের দিক ঠিক করি স্পষ্ট লক্ষ্য নিয়ে।"],["তৈরি","স্ক্রল থামিয়ে দেওয়ার মতো ভিজ্যুয়াল ডিজাইন আর ভিডিও এডিট করি।"],["প্রকাশ","সঠিকভাবে পোস্ট, বুস্ট আর ক্যাম্পেইন সেটআপ করি।"],["বৃদ্ধি","ফলাফল দেখে ভালোটা আরো ভালো করে স্কেল করি।"]]},
 quotes:{en:[["ShaHin RaHman understood our brand quickly. The designs and ads brought real customers, not just likes.","Client","E-commerce Brand","https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=200&q=80&auto=format&fit=crop"],["Fast delivery and premium quality. Our reels started getting far more reach after his edits.","Client","Content Creator","https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=200&q=80&auto=format&fit=crop"],["Clean design, honest communication and work delivered on time. Highly recommended.","Client","Small Business Owner","https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=200&q=80&auto=format&fit=crop"]],
 bn:[["ShaHin RaHman আমাদের ব্র্যান্ড দ্রুত বুঝে নিয়েছেন।","ক্লায়েন্ট","ই-কমার্স ব্র্যান্ড","https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=200&q=80&auto=format&fit=crop"],["দ্রুত ডেলিভারি আর প্রিমিয়াম কোয়ালিটি।","ক্লায়েন্ট","কনটেন্ট ক্রিয়েটর","https://images.unsplash.com/photo-1438761681033-6461ffad8d80?w=200&q=80&auto=format&fit=crop"],["পরিষ্কার ডিজাইন, সৎ যোগাযোগ আর সময়মতো কাজ।","ক্লায়েন্ট","ছোট ব্যবসার মালিক","https://images.unsplash.com/photo-1438761681033-6461ffad8d80?w=200&q=80&auto=format&fit=crop"]]},
 blog:[
  {tag:"Tech Tips",date:"2026-12-15",title:"Google storage full? Free up space without paying",title_bn:"Google storage ভরে গেছে? টাকা না দিয়ে জায়গা খালি করুন",desc:"Simple steps to clean Drive, Gmail and Photos.",desc_bn:"Drive, Gmail আর Photos পরিষ্কার করার সহজ উপায়।",image:"https://images.unsplash.com/photo-1551434678-e076c223a692?w=800&q=80&auto=format&fit=crop",link:"#"},
  {tag:"Facebook",date:"2026-12-14",title:"Check if someone is logged into your Facebook",title_bn:"Facebook-এ কেউ login করেছে কিনা দেখুন",desc:"See every logged-in device and log out unknown ones.",desc_bn:"সব logged-in device দেখুন, অচেনাগুলো logout করুন।",image:"https://images.unsplash.com/photo-1611926653458-09294b3142bf?w=800&q=80&auto=format&fit=crop",link:"#"},
  {tag:"AI Tools",date:"2026-12-13",title:"Copy text from any photo with Google Lens",title_bn:"ছবি থেকে লেখা copy করুন Google Lens দিয়ে",desc:"Turn photos into editable text in seconds.",desc_bn:"ছবির লেখা সেকেন্ডে editable text বানান।",image:"https://images.unsplash.com/photo-1677442136019-21780ecad995?w=800&q=80&auto=format&fit=crop",link:"#"}],
 tools:[["Premiere Pro","https://cdn.jsdelivr.net/gh/devicons/devicon/icons/premierepro/premierepro-original.svg"],["After Effects","https://cdn.jsdelivr.net/gh/devicons/devicon/icons/aftereffects/aftereffects-original.svg"],["Photoshop","https://cdn.jsdelivr.net/gh/devicons/devicon/icons/photoshop/photoshop-original.svg"],["Illustrator","https://cdn.jsdelivr.net/gh/devicons/devicon/icons/illustrator/illustrator-plain.svg"],["Figma","https://cdn.jsdelivr.net/gh/devicons/devicon/icons/figma/figma-original.svg"],["Meta Business","https://cdn.simpleicons.org/meta/1877F2"],["Google Ads","https://cdn.simpleicons.org/googleads/4285F4"],["Gemini AI","https://cdn.simpleicons.org/googlegemini/8E75B2"]].map(x=>({name:x[0],logo:x[1]})),
 workImages:["https://images.unsplash.com/photo-1460925895917-afdab827c52f?w=800&q=80&auto=format&fit=crop","https://images.unsplash.com/photo-1547658719-da2b51169166?w=800&q=80&auto=format&fit=crop","https://images.unsplash.com/photo-1563013544-824ae1b704d3?w=800&q=80&auto=format&fit=crop"],
 heroPhoto:""
};
function getCustom(){
  const d=JSON.parse(JSON.stringify(CUSTOM_DEFAULTS));
  if(!SETTINGS.custom){ SETTINGS.custom=d; return SETTINGS.custom; }
  const cu=SETTINGS.custom;
  cu.process=cu.process||{}; cu.quotes=cu.quotes||{};
  for(const k of ["en","bn"]){ if(!cu.process[k])cu.process[k]=d.process[k]; if(!cu.quotes[k])cu.quotes[k]=d.quotes[k]; }
  if(!Array.isArray(cu.blog))cu.blog=d.blog;
  if(!Array.isArray(cu.tools)||!cu.tools.length)cu.tools=d.tools;
  if(!Array.isArray(cu.workImages))cu.workImages=d.workImages;
  if(cu.heroPhoto===undefined)cu.heroPhoto="";
  return cu;
}
function persistCustom(){ store.settings.custom=getCustom(); }
function pairEditor(containerId, items, labels){
  const c=document.getElementById(containerId); if(!c) return;
  c.innerHTML=items.map((it,idx)=>`<div class="item-card glass" data-idx="${idx}"><button type="button" class="remove-btn" data-remove="${idx}">&times;</button>${labels.map((lab,i)=>`<div class="field"><label>${lab}</label>${i===0&&labels.length>2?`<textarea data-f="${i}">${escapeHtml(it[i]||"")}</textarea>`:`<input type="text" data-f="${i}" value="${escapeAttr(it[i]||"")}">`}</div>`).join("")}</div>`).join("");
  c.querySelectorAll("[data-remove]").forEach(b=>b.addEventListener("click",()=>{items.splice(+b.dataset.remove,1); pairEditor(containerId,items,labels);}));
}
function readPairs(containerId){ return [...document.querySelectorAll("#"+containerId+" .item-card")].map(card=>[...card.querySelectorAll("[data-f]")].sort((a,b)=>a.dataset.f-b.dataset.f).map(el=>el.value)); }
function objEditor(containerId, items, fields){
  const c=document.getElementById(containerId); if(!c) return;
  c.innerHTML=items.map((it,idx)=>`<div class="item-card glass" data-idx="${idx}"><button type="button" class="remove-btn" data-remove="${idx}">&times;</button>${fields.map(f=>`<div class="field"><label>${f.label}</label>${f.textarea?`<textarea data-f="${f.key}">${escapeHtml(it[f.key]||"")}</textarea>`:`<input type="text" data-f="${f.key}" value="${escapeAttr(it[f.key]||"")}">`}</div>`).join("")}</div>`).join("");
  c.querySelectorAll("[data-remove]").forEach(b=>b.addEventListener("click",()=>{items.splice(+b.dataset.remove,1); objEditor(containerId,items,fields);}));
}
function readObjs(containerId){ return [...document.querySelectorAll("#"+containerId+" .item-card")].map(card=>{const o={}; card.querySelectorAll("[data-f]").forEach(el=>o[el.dataset.f]=el.value); return o;}); }
const BLOG_FIELDS=[{key:"title",label:"Title (English)"},{key:"title_bn",label:"Title (Bangla)"},{key:"desc",label:"Description (English)",textarea:true},{key:"desc_bn",label:"Description (Bangla)",textarea:true},{key:"tag",label:"Tag"},{key:"date",label:"Date"},{key:"image",label:"Image URL"},{key:"link",label:"Link URL"}];
function renderCustomPanels(){
  const cu=getCustom();
  buildLangTabs("process",lang=>pairEditor("processFields",cu.process[lang]||(cu.process[lang]=JSON.parse(JSON.stringify(CUSTOM_DEFAULTS.process.en))),["Step title","Description"]));
  pairEditor("processFields",cu.process[activeLang.process]||cu.process.en,["Step title","Description"]);
  buildLangTabs("testimonials",lang=>pairEditor("testimonialFields",cu.quotes[lang]||(cu.quotes[lang]=JSON.parse(JSON.stringify(CUSTOM_DEFAULTS.quotes.en))),["Quote","Name","Role / Company","Photo URL"]));
  pairEditor("testimonialFields",cu.quotes[activeLang.testimonials]||cu.quotes.en,["Quote","Name","Role / Company","Photo URL"]);
  objEditor("blogFields",cu.blog,BLOG_FIELDS);
  document.getElementById("heroPhotoUrl").value=cu.heroPhoto||"";
  objEditor("toolFields",cu.tools,[{key:"name",label:"Tool name"},{key:"logo",label:"Logo URL"}]);
  loadHeadings(activeLang.headings||"bn");
}
document.querySelector('[data-save="process"]').addEventListener("click",async()=>{const cu=getCustom(); cu.process[activeLang.process||"bn"]=readPairs("processFields"); persistCustom(); await saveStore("Process saved");});
document.querySelector('[data-save="testimonials"]').addEventListener("click",async()=>{const cu=getCustom(); cu.quotes[activeLang.testimonials||"bn"]=readPairs("testimonialFields"); persistCustom(); await saveStore("Testimonials saved");});
document.querySelector('[data-add="testimonials"]').addEventListener("click",()=>{const cu=getCustom(),lang=activeLang.testimonials; cu.quotes[lang]=cu.quotes[lang]||JSON.parse(JSON.stringify(CUSTOM_DEFAULTS.quotes.en)); cu.quotes[lang].push(["","","",""]); pairEditor("testimonialFields",cu.quotes[lang],["Quote","Name","Role / Company","Photo URL"]);});
document.querySelector('[data-add="process"]').addEventListener("click",()=>{const cu=getCustom(),lang=activeLang.process; cu.process[lang]=cu.process[lang]||JSON.parse(JSON.stringify(CUSTOM_DEFAULTS.process.en)); cu.process[lang].push(["New step",""]); pairEditor("processFields",cu.process[lang],["Step title","Description"]);});
document.querySelector('[data-save="blog"]').addEventListener("click",async()=>{const cu=getCustom(); cu.blog=readObjs("blogFields"); persistCustom(); await saveStore("Blog saved");});
document.querySelector('[data-add="blog"]').addEventListener("click",()=>{const cu=getCustom(); cu.blog.unshift({tag:"Blog",date:new Date().toISOString().slice(0,10),title:"New post",title_bn:"",desc:"",desc_bn:"",image:"",link:"#"}); objEditor("blogFields",cu.blog,BLOG_FIELDS);});
document.querySelector('[data-add="tools"]').addEventListener("click",()=>{const cu=getCustom(); cu.tools.push({name:"New Tool",logo:""}); objEditor("toolFields",cu.tools,[{key:"name",label:"Tool name"},{key:"logo",label:"Logo URL"}]);});
const HEADING_FIELDS=[["process","Nav: Process"],["testimonials","Nav: Testimonials"],["blog","Nav: Blog"],["creatingFor","Hero: Creating for"],["whatIDo","Services eyebrow"],["servicesOffer","Services heading"],["toolsSkills","Technologies eyebrow"],["technologies","Technologies heading"],["featured","Work eyebrow"],["selectedWork","Work heading"],["viewAll","View all projects"],["myProcess","Process eyebrow"],["designProcess","Process heading"],["testimonialsEyebrow","Testimonials eyebrow"],["whatClientsSay","Testimonials heading"],["blogEyebrow","Blog eyebrow"],["latestBlog","Blog heading"],["readMore","Blog read more"],["letsConnect","Contact eyebrow"],["yourProject","Form: project placeholder"]];
const HEADING_DEFAULTS={en:{process:"Process",testimonials:"Testimonials",blog:"Blog",creatingFor:"Creating for",whatIDo:"WHAT I DO",servicesOffer:"Services I Offer",toolsSkills:"TOOLS & SKILLS",technologies:"Technologies I Use",featured:"FEATURED PROJECTS",selectedWork:"Selected Work",viewAll:"View All Projects",myProcess:"MY PROCESS",designProcess:"Design Process I Follow",testimonialsEyebrow:"TESTIMONIALS",whatClientsSay:"What Clients Say",blogEyebrow:"BLOG",latestBlog:"Latest Blog",readMore:"Read More",letsConnect:"LET'S CONNECT",yourProject:"Your Project"},bn:{process:"প্রসেস",testimonials:"মতামত",blog:"ব্লগ",creatingFor:"যাদের জন্য তৈরি করি",whatIDo:"আমি যা করি",servicesOffer:"আমার সার্ভিসসমূহ",toolsSkills:"টুলস ও দক্ষতা",technologies:"আমি যেসব টেকনোলজি ব্যবহার করি",featured:"নির্বাচিত প্রজেক্ট",selectedWork:"নির্বাচিত কাজ",viewAll:"সব প্রজেক্ট দেখুন",myProcess:"আমার প্রসেস",designProcess:"আমি যে প্রসেস অনুসরণ করি",testimonialsEyebrow:"মতামত",whatClientsSay:"ক্লায়েন্টরা যা বলেন",blogEyebrow:"ব্লগ",latestBlog:"সর্বশেষ ব্লগ",readMore:"আরো পড়ুন",letsConnect:"যোগাযোগ করুন",yourProject:"আপনার প্রজেক্ট"}};
function loadHeadings(lang){const cu=getCustom();cu.headings=cu.headings||{};const data={...(HEADING_DEFAULTS[lang]||HEADING_DEFAULTS.en),...(cu.headings[lang]||{})};renderKeyValueForm("headingFields",HEADING_FIELDS.map(x=>({key:x[0],label:x[1]})),data);}
buildLangTabs("headings",loadHeadings);loadHeadings(activeLang.headings);
document.querySelector('[data-save="headings"]').addEventListener("click",async()=>{const cu=getCustom();cu.headings=cu.headings||{};cu.headings[activeLang.headings]=readKeyValueForm("headingFields");persistCustom();await saveStore("Headings saved");});
document.querySelector('[data-save="tools"]').addEventListener("click",async()=>{const cu=getCustom();cu.tools=readObjs("toolFields");persistCustom();await saveStore("Technologies saved");});
document.querySelector('[data-save="photos"]').addEventListener("click",async()=>{const cu=getCustom(); cu.heroPhoto=document.getElementById("heroPhotoUrl").value.trim();  persistCustom(); await saveStore("Hero photo saved");});
document.getElementById("heroPhotoFile").addEventListener("change",async(e)=>{const f=e.target.files[0]; if(!f)return; try{const {url}=await apiUpload(f); document.getElementById("heroPhotoUrl").value=url; showToast("Photo uploaded, now Save");}catch(err){if(err.message!=="Session expired")showToast("Upload failed: "+err.message,true);}});


})();
