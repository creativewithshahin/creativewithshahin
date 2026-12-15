// server.js
// Backend for the creativewithshahin site: serves the static frontend and exposes
// a small REST API the admin panel uses to permanently save content, images and
// settings, so every visitor sees the same up to date content.
//
// Storage: MongoDB Atlas (a free, hosted database, see README.md). This means the
// app itself needs NO persistent disk, which is what makes it possible to run on
// completely free hosting like Render's free web service tier: the app's own
// filesystem can be wiped or restarted at any time without losing anything,
// because all real data lives in MongoDB instead.

require("dotenv").config();
const path = require("path");
const express = require("express");
const cors = require("cors");
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");
const multer = require("multer");
const { MongoClient } = require("mongodb");

const app = express();
const PORT = process.env.PORT || 3000;
const JWT_SECRET = process.env.JWT_SECRET || require("crypto").randomBytes(32).toString("hex");
if(!process.env.JWT_SECRET){
  console.warn("JWT_SECRET is not set; using a temporary random secret. Admin sessions will reset on restart. Set JWT_SECRET in your environment for stable sessions.");
}
const DEFAULT_ADMIN_PASSWORD = process.env.ADMIN_DEFAULT_PASSWORD;
const MONGODB_URI = process.env.MONGODB_URI;

if(!MONGODB_URI){
  console.error("MONGODB_URI is not set. Add it to your .env file (see README.md for how to get one for free from MongoDB Atlas).");
  process.exit(1);
}

const DEFAULT_SETTINGS = {
  logoText: "CS",
  logoImage: null,
  favicon: null,
  seo: {
    title: "creativewithshahin | Shahin Rahman",
    description: "Shahin Rahman. Digital Marketing, Cyber Security, Web Development, SEO, Design and AI Services from Phulbari, Dinajpur, Bangladesh."
  },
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

let db;

async function start(){
  const client = new MongoClient(MONGODB_URI);
  await client.connect();
  db = client.db("creativewithshahin");
  console.log("Connected to MongoDB Atlas.");

  // bootstrap the site-data document if this is the very first run
  const siteDataCol = db.collection("sitedata");
  const existing = await siteDataCol.findOne({ _id: "site" });
  if(!existing){
    await siteDataCol.insertOne({ _id: "site", translations: {}, content: {}, settings: DEFAULT_SETTINGS });
    console.log("Created the initial site-data document in MongoDB.");
  }

  // bootstrap the admin account if this is the very first run
  const authCol = db.collection("auth");
  const existingAuth = await authCol.findOne({ _id: "admin" });
  if(!existingAuth){
    if(!DEFAULT_ADMIN_PASSWORD){
      throw new Error("ADMIN_DEFAULT_PASSWORD is not set and no admin account exists yet. Set it in your environment for first-time setup, then log in and change it.");
    }
    await authCol.insertOne({ _id: "admin", passwordHash: bcrypt.hashSync(DEFAULT_ADMIN_PASSWORD, 10) });
    console.log("Created the admin account from ADMIN_DEFAULT_PASSWORD. Change it from the Security tab after logging in.");
  }

  app.listen(PORT, ()=>{
    console.log(`creativewithshahin server running at http://localhost:${PORT}`);
    console.log(`Admin panel: http://localhost:${PORT}/admin.html`);
  });
}

// ---------- middleware ----------
app.use(cors());
app.use(express.json({ limit: "10mb" })); // generous limit since images pass through as base64 in JSON-ish bodies
app.use(express.static(path.join(__dirname, "public")));

function requireAuth(req, res, next){
  const header = req.headers.authorization || "";
  const token = header.startsWith("Bearer ") ? header.slice(7) : null;
  if(!token) return res.status(401).json({ error: "Missing token, please log in again." });
  try{
    req.admin = jwt.verify(token, JWT_SECRET);
    next();
  }catch(e){
    return res.status(401).json({ error: "Your session expired, please log in again." });
  }
}

// ---------- auth ----------
app.post("/api/login", async (req, res)=>{
  const { password } = req.body || {};
  if(!password) return res.status(400).json({ error: "Password is required." });
  const auth = await db.collection("auth").findOne({ _id: "admin" });
  if(!auth || !bcrypt.compareSync(password, auth.passwordHash)){
    return res.status(401).json({ error: "Incorrect password." });
  }
  const token = jwt.sign({ role: "admin" }, JWT_SECRET, { expiresIn: "12h" });
  res.json({ token });
});

app.post("/api/change-password", requireAuth, async (req, res)=>{
  const { newPassword } = req.body || {};
  if(!newPassword || newPassword.length < 4){
    return res.status(400).json({ error: "Password must be at least 4 characters." });
  }
  await db.collection("auth").updateOne(
    { _id: "admin" },
    { $set: { passwordHash: bcrypt.hashSync(newPassword, 10) } }
  );
  res.json({ ok: true });
});

// ---------- site data (content, settings, translations) ----------
// Public: the live site needs this on every page load, with no login required.
app.get("/api/site-data", async (req, res)=>{
  const doc = await db.collection("sitedata").findOne({ _id: "site" });
  const { _id, ...data } = doc || { translations:{}, content:{}, settings:{} };
  res.json(data);
});

// Protected: only the logged-in admin can overwrite site data.
app.put("/api/site-data", requireAuth, async (req, res)=>{
  const incoming = req.body || {};
  const data = {
    translations: incoming.translations || {},
    content: incoming.content || {},
    settings: incoming.settings || {}
  };
  await db.collection("sitedata").updateOne(
    { _id: "site" },
    { $set: data },
    { upsert: true }
  );
  res.json({ ok: true });
});

// ---------- image uploads (logo, favicon, gallery photos) ----------
// Images are kept in memory just long enough to convert them to a data URL string,
// which is then stored directly inside the site-data document in MongoDB. There is
// no uploads folder and nothing is written to disk, so this works on hosts with no
// persistent disk at all.
const upload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 2 * 1024 * 1024 }, // 2MB, keeps documents small on the free 512MB database
  fileFilter: (req, file, cb)=>{
    if(/^image\//.test(file.mimetype)) cb(null, true);
    else cb(new Error("Only image files are allowed."));
  }
});

app.post("/api/upload", requireAuth, upload.single("image"), (req, res)=>{
  if(!req.file) return res.status(400).json({ error: "No image file was received." });
  const dataUrl = `data:${req.file.mimetype};base64,${req.file.buffer.toString("base64")}`;
  res.json({ url: dataUrl });
});

// ---------- error handler (e.g. multer file-type/size errors) ----------
app.use((err, req, res, next)=>{
  console.error(err);
  res.status(400).json({ error: err.message || "Something went wrong." });
});

// ---------- fallback: send index.html for the root ----------
app.get("/", (req, res)=>{
  res.sendFile(path.join(__dirname, "public", "index.html"));
});

start().catch(err=>{
  console.error("Could not start the server:", err.message);
  console.error("Double check MONGODB_URI in your .env file, and that your current IP is allowed in Atlas' Network Access settings.");
  process.exit(1);
});
