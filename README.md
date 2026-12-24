# ShaHin RaHman (@creativewithshahin)

**Cyber Security · Digital Marketing & SEO · Facebook Ads · Cinematic Video Editing · Motion Graphics · App Development**

বাংলাদেশ থেকে AI, টেক আর ডিজিটাল মার্কেটিং নিয়ে কাজ করি। Facebook Page **Tech With ShaHin** আর **Projukti Shikhi**-তে নিয়মিত টেক টিপস, AI টুল আর ভিডিও এডিটিং শেখাই।

## 📚 Featured
- **Claude Playbook 2027 Bangla PDF** — শূন্য থেকে Claude শেখা, Prompt Engineering, স্কিল দিয়ে ইনকাম: https://github.com/creativewithshahin/claude-playbook-2027-bangla-pdf
- 📥 Download page: https://creativewithshahin.github.io/claude-playbook-2027-bangla-pdf/

## 🔗 Connect
- 🌐 Website: https://creativewithshahin.onrender.com
- 📘 Facebook: https://www.facebook.com/creativewithshahin · Tech With ShaHin · Projukti Shikhi
- 📸 Instagram: https://www.instagram.com/creativewithshahin/
- 💬 WhatsApp: 01343229827

#creativewithshahin #BYDShahin

---
# creativewithshahin — Backend CMS (free hosting edition)

This is the backend-powered version of the site. The look, layout, animations and
all UI stay exactly as before. What changed is where content lives: instead of the
browser's localStorage, everything the Admin Panel saves (text, images, colors,
social links, contact info) is stored in a small, free, cloud database
(MongoDB Atlas), so every visitor, on any device, sees the same content, and it
survives closing the browser, redeploys, and server restarts.

This version is specifically built so it can run on a genuinely free host like
Render's free web service tier, which gives you a free subdomain
(like `creativewithshahin.onrender.com`) and does not require a credit card.

## Why MongoDB, and not just a file on the server?

Free web hosting (Render's free tier, for example) does not give your app a
persistent disk, anything your app writes to its own filesystem can vanish the
next time it restarts, which happens often on free tiers. MongoDB Atlas's free
tier is a separate, always-on database that isn't tied to your app's filesystem
at all, so it keeps your data safe no matter what your web host does. It's free
forever (512 MB), needs no credit card, and takes about five minutes to set up.

## Step 1: Create your free MongoDB Atlas database

1. Go to https://cloud.mongodb.com and sign up (email, or Google/GitHub)
2. Click **Build a Database**, choose the **Free (M0)** tier, pick any region
   close to you, and create the cluster (takes a minute or two)
3. When asked to create a database user, set a username and password, save
   these somewhere, you'll need them in a moment
4. Under **Network Access**, click **Add IP Address** and choose
   **Allow Access from Anywhere** (`0.0.0.0/0`). This is what lets your hosted
   server (Render, Railway, etc.) reach the database
5. Go to your cluster, click **Connect** → **Drivers**, and copy the connection
   string, it looks like:
   `mongodb+srv://<username>:<password>@cluster0.xxxxx.mongodb.net/?retryWrites=true&w=majority`
6. Replace `<username>` and `<password>` with the ones you created in step 3

Keep this connection string, you'll paste it into `MONGODB_URI` below.

## Step 2: Run it locally first (recommended before deploying)

```bash
npm install
cp .env.example .env
```

Open `.env` in Notepad and fill in:
- `MONGODB_URI` — the connection string from Step 1
- `JWT_SECRET` — any long random string
- `ADMIN_DEFAULT_PASSWORD` — your chosen first admin password

Then:
```bash
npm start
```

Open http://localhost:3000 (site) and http://localhost:3000/admin.html (admin).
If this works locally, deploying is just repeating the same environment
variables on your host.

## Step 3: Deploy for free on Render

1. Push this project to a GitHub repository (Render deploys from GitHub, GitLab,
   or a manual upload)
2. Go to https://render.com, sign up, click **New +** → **Web Service**
3. Connect your repository
4. Settings:
   - **Runtime**: Node
   - **Build Command**: `npm install`
   - **Start Command**: `npm start`
   - **Instance Type**: Free
5. Under **Environment Variables**, add the same three from your `.env`:
   `MONGODB_URI`, `JWT_SECRET`, `ADMIN_DEFAULT_PASSWORD`
6. Click **Create Web Service**. Render builds it and gives you a free URL like
   `https://creativewithshahin.onrender.com`

Your site is now live at that address, and the admin panel at
`https://creativewithshahin.onrender.com/admin.html`.

### The honest tradeoff of free hosting

Render's free tier puts your app to sleep after 15 minutes with no visitors.
The next visitor after that will wait roughly 30 to 60 seconds for the first
page to load while it wakes up, then it's fast again until it goes quiet for
another 15 minutes. This is completely normal for free hosting and is fine for
a portfolio site with modest traffic. If that wait ever bothers you, Render's
paid Starter tier (a few dollars a month) removes it entirely, nothing else
about this project would need to change.

Hosting pricing and free tier details change often, always check
Render's and MongoDB Atlas's own pricing pages for the current terms before
you commit.

## Using a subdomain or a custom domain

- The free `xxxxx.onrender.com` address works immediately with no setup, this
  satisfies "a free subdomain" on its own.
- If you later buy a domain (e.g. `creativewithshahin.com`) and want
  `www.creativewithshahin.com` or a subdomain like `app.creativewithshahin.com`
  to point at this Render service, Render's dashboard has a **Custom Domains**
  section under your service's Settings that walks you through the DNS records
  to add at your domain registrar.

## Project structure

```
server.js            the whole backend: API routes + serves the frontend
package.json
.env.example          copy to .env and fill in your own values
public/               the frontend, unchanged visually from before
  index.html
  admin.html
  translations.js     default text for all 5 languages (used as a fallback)
  content.js           default services/skills/projects/etc (also a fallback)
  site-data.js         fetches your saved content from the API and applies it
  app.js               the main site's behavior (animations, language switch, etc.)
  admin.js             the admin panel's behavior, talks to the API
```

## How the data flows

1. `translations.js` and `content.js` still hold the original default text, this
   is what visitors see if you never touch the admin panel, and what the site
   falls back to if the database is briefly unreachable.
2. MongoDB holds only what you've changed: any text you edited, images you
   uploaded (stored as the image data itself, no separate file storage needed),
   colors, social links, contact info.
3. On every page load, `site-data.js` calls `GET /api/site-data`, merges the
   saved edits on top of the defaults, and renders the page.
4. Saving in the Admin Panel calls `PUT /api/site-data` (with your login token),
   which updates the one document in MongoDB.

## API reference (for your own reference, not needed for normal use)

| Method | Path                   | Auth required | What it does |
|--------|------------------------|----------------|---------------|
| GET    | `/api/site-data`       | No             | Returns saved content and settings |
| PUT    | `/api/site-data`       | Yes            | Overwrites saved content and settings |
| POST   | `/api/login`           | No             | `{ password }` in, `{ token }` out |
| POST   | `/api/change-password` | Yes            | `{ newPassword }` |
| POST   | `/api/upload`          | Yes            | Multipart image upload, returns `{ url }` |

Auth uses a bearer token (`Authorization: Bearer <token>`) issued at login and
valid for 12 hours, after which the admin panel will ask you to sign in again.

## Honest limitations, so there are no surprises

- **This is a single-admin system.** One shared password, not individual user
  accounts with roles or permissions.
- **If you forget the admin password**, the simplest fix is to open your
  MongoDB Atlas cluster's collection browser, find the `auth` collection, and
  delete the one document in it, then restart the server, it will recreate a
  fresh account from `ADMIN_DEFAULT_PASSWORD` in your `.env` / host environment
  variables.
- **Images are capped at 2MB each** and stored directly in the database
  document (MongoDB's free tier is 512MB total, plenty for a logo, a favicon,
  and a handful of photos, but this is not built for hosting hundreds of large
  images). If you outgrow this, moving images to a dedicated free image host
  (like Cloudinary's free tier) is a reasonable next step.
- **Free hosting has a cold start.** Covered above, this is a tradeoff of not
  paying anything, not a bug.
- **Back up your content periodically** using the "Export JSON" button in the
  Security tab of the admin panel, it's a good habit regardless of where data
  lives.
