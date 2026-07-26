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

function showToast(msg, isError){
  const t = document.getElementById("toast");
  t.textContent = msg || "Saved";
  t.style.background = isError ? "rgba(239,68,68,0.16)" : "rgba(16,185,129,0.16)";
  t.style.borderColor = isError ? "rgba(239,68,68,0.4)" : "rgba(16,185,129,0.4)";
  t.style.color = isError ? "#f87171" : "#34d399";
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
  {key:"hero_h1_grad", label:"Brand name (gradient text under the name)"},
  {key:"hero_tagline", label:"Tagline", textarea:true},
  {key:"hero_cta_contact", label:"\"Contact\" button text"},
  {key:"hero_cta_portfolio", label:"\"View work\" button text"},
  {key:"stat_services", label:"Stat label: Services"},
  {key:"stat_skills", label:"Stat label: Core Skills"},
  {key:"stat_location", label:"Stat label: Location"},
  {key:"scroll_hint", label:"Scroll hint text"}
];
function loadHero(lang){ renderKeyValueForm("heroFields", HERO_FIELDS, translations[lang]); }

// ---------------- ABOUT ----------------
const ABOUT_FIELDS = [
  {key:"about_eyebrow", label:"Eyebrow tag"},
  {key:"about_title", label:"Section title"},
  {key:"about_text", label:"Bio paragraph", textarea:true},
  {key:"mission_title", label:"Mission title"},
  {key:"mission_text", label:"Mission text", textarea:true},
  {key:"vision_title", label:"Vision title"},
  {key:"vision_text", label:"Vision text", textarea:true}
];
function loadAbout(lang){ renderKeyValueForm("aboutFields", ABOUT_FIELDS, translations[lang]); }

// ---------------- NAV ----------------
const NAV_FIELDS = [
  {key:"nav_home", label:"Home"},
  {key:"nav_about", label:"About"},
  {key:"nav_services", label:"Services"},
  {key:"nav_projects", label:"Projects"},
  {key:"nav_blog", label:"Blog"},
  {key:"nav_contact", label:"Contact"}
];
function loadNav(lang){ renderKeyValueForm("navFields", NAV_FIELDS, translations[lang]); }

// ---------------- GENERIC ARRAY EDITOR (Services / Skills / Projects / Certificates / Blog) ----------------
const ARRAY_SCHEMAS = {
  services: {panel:"services", containerId:"servicesFields", path:"services",
    fields:[
      {key:"icon", label:"Icon", select:ICON_OPTIONS},
      {key:"title", label:"Title"},
      {key:"desc", label:"Description", textarea:true}
    ],
    newItem:()=>({icon:"sparkles", title:"New Service", desc:""})
  },
  skills: {panel:"skills", containerId:"skillsFields", path:"skills",
    fields:[
      {key:"name", label:"Skill name"},
      {key:"level", label:"Proficiency % (0-100)", number:true}
    ],
    newItem:()=>({name:"New Skill", level:80})
  },
  projects: {panel:"projects", containerId:"projectsFields", path:"portfolio",
    fields:[
      {key:"icon", label:"Icon", select:ICON_OPTIONS},
      {key:"tag", label:"Tag / category"},
      {key:"title", label:"Title"},
      {key:"desc", label:"Description", textarea:true}
    ],
    newItem:()=>({icon:"trend", tag:"", title:"New Project", desc:""})
  },
  certificates: {panel:"certificates", containerId:"certificatesFields", path:"certs",
    fields:[
      {key:"title", label:"Title"},
      {key:"desc", label:"Description", textarea:true}
    ],
    newItem:()=>({title:"New Certificate", desc:""})
  },
  blog: {panel:"blog", containerId:"blogFields", path:"blog",
    fields:[
      {key:"title", label:"Title"},
      {key:"desc", label:"Description", textarea:true}
    ],
    newItem:()=>({title:"New Post", desc:""})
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

// ---------------- GALLERY IMAGES ----------------
function renderGalleryFields(){
  const container = document.getElementById("galleryFields");
  container.innerHTML = [0,1,2,3].map(i => `
    <div class="field">
      <label>Photo ${i+1}</label>
      <div class="img-upload">
        <div class="img-preview" id="galleryPreview${i}">${SETTINGS.galleryImages[i] ? `<img src="${SETTINGS.galleryImages[i]}">` : ""}</div>
        <input type="file" accept="image/*" data-gallery-idx="${i}">
        ${SETTINGS.galleryImages[i] ? `<button type="button" class="btn btn-ghost btn-sm" data-gallery-clear="${i}">Remove</button>` : ""}
      </div>
    </div>`).join("");

  container.querySelectorAll("[data-gallery-idx]").forEach(input=>{
    input.addEventListener("change", async (e)=>{
      const idx = parseInt(input.getAttribute("data-gallery-idx"), 10);
      const file = e.target.files[0];
      if(!file) return;
      try{
        const { url } = await apiUpload(file);
        SETTINGS.galleryImages[idx] = url;
        renderGalleryFields();
      }catch(err){
        if(err.message !== "Session expired") showToast("Upload failed: " + err.message, true);
      }
    });
  });
  container.querySelectorAll("[data-gallery-clear]").forEach(btn=>{
    btn.addEventListener("click", ()=>{
      const idx = parseInt(btn.getAttribute("data-gallery-clear"), 10);
      SETTINGS.galleryImages[idx] = null;
      renderGalleryFields();
    });
  });
}

// ---------------- SOCIAL ----------------
const SOCIAL_LABELS = {
  facebook:"Facebook", instagram:"Instagram", linkedin:"LinkedIn", youtube:"YouTube",
  tiktok:"TikTok", whatsapp:"WhatsApp", telegram:"Telegram", twitter:"X (Twitter)",
  github:"GitHub", email:"Email (mailto link)"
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
  renderColorFields();
}
const COLOR_LABELS = {primary:"Primary", secondary:"Secondary", accent:"Accent", success:"Success", warning:"Warning", danger:"Danger"};
function renderColorFields(){
  const container = document.getElementById("colorFields");
  container.innerHTML = Object.keys(COLOR_LABELS).map(key => `
    <div>
      <input type="color" data-color-field="${key}" value="${SETTINGS.colors[key]}">
      <div class="hint" style="text-align:center;">${COLOR_LABELS[key]}</div>
    </div>`).join("");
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

  renderGalleryFields();

  document.getElementById("c_email").value = SETTINGS.contact.email;
  document.getElementById("c_phone").value = SETTINGS.contact.phone;
  buildLangTabs("contact", (lang)=> renderKeyValueForm("contactFields", [{key:"contact_address_value", label:"Address text (translated per language)", textarea:true}], translations[lang]));
  renderKeyValueForm("contactFields", [{key:"contact_address_value", label:"Address text (translated per language)", textarea:true}], translations[activeLang.contact]);

  renderSocialFields();
  renderBrandingFields();

  document.getElementById("seo_title").value = SETTINGS.seo.title;
  document.getElementById("seo_desc").value = SETTINGS.seo.description;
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

document.querySelector('[data-save="gallery"]').addEventListener("click", async ()=>{
  store.settings.galleryImages = SETTINGS.galleryImages;
  await saveStore("Gallery images saved");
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
  document.querySelectorAll("[data-color-field]").forEach(el=>{
    SETTINGS.colors[el.getAttribute("data-color-field")] = el.value;
  });
  store.settings.logoText = SETTINGS.logoText;
  store.settings.logoImage = SETTINGS.logoImage;
  store.settings.favicon = SETTINGS.favicon;
  store.settings.colors = {...SETTINGS.colors};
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

})();
