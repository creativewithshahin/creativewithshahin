// site-data.js
// Loads admin-editable settings and content overrides from the backend API and
// merges them onto the defaults defined in translations.js / content.js.
//
// This replaces the old localStorage-only version: content saved from the Admin
// Panel is now stored on the server (data/site-data.json), so every visitor, on
// any device, sees the same up to date content after you deploy the server.
//
// If the API cannot be reached (for example, this file was opened directly
// from disk without running the server), the site still renders using the
// defaults baked into translations.js and content.js.

const API_BASE = ""; // same-origin by default; set to a full URL if the API is hosted separately

const DEFAULT_SETTINGS = {
  logoText: "CS",
  logoImage: null,
  favicon: null,
  seo: { title: "creativewithshahin | Shahin Rahman", description: "Shahin Rahman. Digital Marketing, Cyber Security, Web Development, SEO, Design and AI Services from Phulbari, Dinajpur, Bangladesh." },
  contact: {
    email: "info.helloshahin@gmail.com",
    phone: "+880 1343 229827"
  },
  social: {
    facebook: "https://www.facebook.com/creativewithshahin",
    instagram: "https://www.instagram.com/creativewithshahin",
    linkedin: "https://www.linkedin.com/company/creativewithshahin",
    youtube: "https://www.youtube.com/@creativewithshahin",
    tiktok: "https://www.tiktok.com/@creativewithshahin",
    whatsapp: "https://wa.me/8801343229827",
    telegram: "https://t.me/creativewithshahin",
    twitter: "https://x.com/creativewithshahin",
    github: "https://github.com/shahinemdh",
    email: "mailto:info.helloshahin@gmail.com"
  },
  colors: {
    primary: "#2e7cf6",
    secondary: "#22d3ee",
    accent: "#a855f7",
    success: "#10b981",
    warning: "#f5a623",
    danger: "#ef4444"
  },
  galleryImages: [null, null, null, null]
};

function deepMerge(base, override){
  if(Array.isArray(base)){
    return Array.isArray(override) ? override : base;
  }
  if(typeof base === "object" && base !== null && typeof override === "object" && override !== null){
    const out = {...base};
    for(const key in override){
      out[key] = key in base ? deepMerge(base[key], override[key]) : override[key];
    }
    return out;
  }
  return override !== undefined ? override : base;
}

let SETTINGS = {...DEFAULT_SETTINGS};

async function fetchSiteData(){
  try{
    const res = await fetch(API_BASE + "/api/site-data");
    if(!res.ok) throw new Error("Server responded with " + res.status);
    return await res.json();
  }catch(e){
    console.warn("Could not reach the backend, showing default content instead.", e);
    return { translations: {}, content: {}, settings: {} };
  }
}

// Fetches the saved overrides, merges them onto the defaults, and applies
// settings (colors, logo, contact info, social links, gallery photos) to the
// page. Returns the raw overrides object too, which the admin panel uses to
// know exactly what has been customized versus what is still default.
async function initSiteData(){
  const overrides = await fetchSiteData();

  if(overrides.translations){
    for(const lang in overrides.translations){
      if(translations[lang]) translations[lang] = deepMerge(translations[lang], overrides.translations[lang]);
    }
  }
  if(overrides.content){
    for(const lang in overrides.content){
      if(CONTENT[lang]) CONTENT[lang] = deepMerge(CONTENT[lang], overrides.content[lang]);
    }
  }
  SETTINGS = deepMerge(DEFAULT_SETTINGS, overrides.settings || {});

  applySettingsToPage();
  return overrides;
}

function applySettingsToPage(){
  // colors
  const root = document.documentElement;
  Object.keys(SETTINGS.colors).forEach(key=>{
    root.style.setProperty("--" + key, SETTINGS.colors[key]);
  });

  // logo
  document.querySelectorAll("#logoMarkNav, #logoMarkFooter").forEach(el=>{
    if(SETTINGS.logoImage){
      el.innerHTML = `<img src="${SETTINGS.logoImage}" alt="logo" style="width:100%;height:100%;object-fit:cover;border-radius:inherit;">`;
    } else {
      el.textContent = SETTINGS.logoText;
    }
  });

  // favicon
  if(SETTINGS.favicon){
    let link = document.querySelector("link[rel='icon']");
    if(!link){
      link = document.createElement("link");
      link.rel = "icon";
      document.head.appendChild(link);
    }
    link.href = SETTINGS.favicon;
  }

  // SEO
  if(document.getElementById("pageTitle")) document.getElementById("pageTitle").textContent = SETTINGS.seo.title;
  if(document.getElementById("pageDesc")) document.getElementById("pageDesc").setAttribute("content", SETTINGS.seo.description);

  // contact
  if(document.getElementById("contactEmailValue")) document.getElementById("contactEmailValue").textContent = SETTINGS.contact.email;
  if(document.getElementById("contactPhoneValue")) document.getElementById("contactPhoneValue").textContent = SETTINGS.contact.phone;

  // social links (contact section + footer, and email mailto)
  document.querySelectorAll("[data-social]").forEach(el=>{
    const key = el.getAttribute("data-social");
    if(SETTINGS.social[key]){
      el.setAttribute("href", SETTINGS.social[key]);
    }
  });

  // hero gallery photos
  for(let i=1;i<=4;i++){
    const wrap = document.getElementById("heroPhoto" + i);
    if(!wrap) continue;
    const img = SETTINGS.galleryImages[i-1];
    if(img){
      wrap.innerHTML = `<img src="${img}" alt="Photo ${i}">`;
    }
  }
}
