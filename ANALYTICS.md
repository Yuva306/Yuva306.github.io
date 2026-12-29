# Analytics setup

Everything lives in one file, [`analytics.js`](analytics.js), included once in the `<head>` of every page:

| Page | Include |
|---|---|
| `index.html` (Home) | `<script async src="./analytics.js?v=12">` |
| `dive/index.html` | `<script async src="../analytics.js?v=12">` |
| `smart-seva/index.html` | `<script async src="../analytics.js?v=12">` |
| `config-manager/index.html` | `<script async src="../analytics.js?v=12">` |
| `milan/index.html` | `<script async src="../analytics.js?v=12">` |
| `uts/index.html` | `<script async src="../analytics.js?v=12">` |
| `sarathi/index.html` | `<script async src="../analytics.js?v=12">` |
| `bonk/index.html` | `<script async src="../analytics.js?v=12">` |

When you edit `analytics.js`, bump `?v=` on all eight pages so browsers drop the cached copy.

**Adding a new case study:** add its folder to `CASE_STUDIES` in `analytics.js`, include the script in its `<head>`, and give its sections an `id` (or `data-analytics-section="name"`).

## What it does

- **Google Analytics 4** (`G-YMM3BZM7MM`) loads only on `yuvagharat.in` / `www.yuvagharat.in`. Anywhere else (localhost, forks, previews) nothing is sent; events are printed to the console as `[analytics] …` and collected in `window.__analyticsLog`, so you can test locally without polluting your data.
- **Microsoft Clarity** loads once you paste your Project ID into `CLARITY_PROJECT_ID`. Until then it is skipped.
- **Privacy:** no names, emails or other visitor data are ever sent. Email clicks are reported as `contact_method: email`, never the address. Google Signals and ad personalisation are off; ad consent is denied by default.
- **Framer navigation:** Home ↔ Dive changes page without a reload. GA4 records those page views itself (enhanced measurement, history events); the script resets its own scroll/section tracking on each change.

GA4 records these on its own with no code needed: page views, sessions, engagement time, new vs returning users, country/region/city (from IP, approximate), device category, browser, OS, screen size, referrer, UTM campaigns, and outbound clicks.

### Custom events

| Event | When it fires | Parameters |
|---|---|---|
| `project_click` | A project card on Home is clicked | `project_slug`, `project_name`, `project_destination` (`case_study`/`behance`), `project_position` (1 = top card), `link_location` |
| `case_study_view` | A case-study page opens | `project_slug`, `project_name` |
| `case_study_section_view` | A case-study section scrolls into view (once each) | `project_slug`, `section_id` |
| `scroll_depth` | 25 / 50 / 75 / 100 % of any page reached | `percent_scrolled`, `project_slug` (case studies) |
| `cv_download` | Résumé link (Google Drive) clicked | `link_location`, `file_host` |
| `contact_click` | Any contact action | `contact_method` (`email`/`linkedin`/`connect_section`), `link_location` |
| `email_click` | Email link clicked | `link_location` |
| `linkedin_click` | LinkedIn link clicked | `link_location` |
| `external_link_click` | Any link to another site | `link_type` (`linkedin`, `behance_project`, `behance_profile`, `framer`, `other`), `link_domain`, `link_location` |

Every event also carries `page_path` and `page_type` (`home`/`case_study`).

`link_location` is the page area of the click: `header`, `work`, `about`, `connect`, `work_ex`, a case-study section id, and so on.

From other page scripts you can send your own events: `window.trackEvent("prototype_open", { project_slug: "smart-seva" })`.

In Clarity, the same key events show up as Clarity events, recordings are tagged with `project` and `page_type`, and sessions with a CV download or contact click are marked to always keep.

---

## One-time setup you need to do

### 1. Google Analytics 4 (about 10 minutes)

In [analytics.google.com](https://analytics.google.com) → **Admin** (gear icon):

1. **Data streams → your web stream**
   - Check the stream URL is `https://yuvagharat.in` and the Measurement ID is `G-YMM3BZM7MM`.
   - **Enhanced measurement**: keep it **on**. Open its settings and make sure **Page changes based on browser history events** is ticked (needed for Framer navigation). Outbound clicks, scrolls and file downloads can stay on.
   - **Configure tag settings → List unwanted referrals**: add `yuvagharat.in`.
2. **Data collection and modification → Data retention**: set event data retention to **14 months** (default is 2).
3. **Custom definitions → Create custom dimension** (scope **Event**) for each of these. Parameters you don't register still get collected, but you can't use them in reports:

   | Dimension name | Event parameter |
   |---|---|
   | Project slug | `project_slug` |
   | Project name | `project_name` |
   | Project destination | `project_destination` |
   | Link location | `link_location` |
   | Contact method | `contact_method` |
   | Link type | `link_type` |
   | Link domain | `link_domain` |
   | Section | `section_id` |
   | Page type | `page_type` |
   | Percent scrolled | `percent_scrolled` |

   Then **Custom metrics → Create**: *Project position* → `project_position` (Standard unit).
4. **Events → Key events**: once each event has fired at least once on the live site (up to 24 h later), mark **`cv_download`** and **`contact_click`** as key events. You can also mark `project_click`.
5. **Data filters**: there is an *Internal Traffic* filter in *Testing* state. To leave out your own visits: **Data streams → Configure tag settings → Define internal traffic** → add your home IP, then switch the filter to **Active**.

### 2. Microsoft Clarity (about 5 minutes)

1. Sign in at [clarity.microsoft.com](https://clarity.microsoft.com) → **New project** → name `Portfolio`, URL `https://yuvagharat.in`.
2. Skip the install step. Copy the **Project ID** from **Settings → Overview** (about 10 letters and digits).
3. Paste it in `analytics.js`:
   ```js
   CLARITY_PROJECT_ID: "your-id-here",
   ```
   then bump `?v=5` → `?v=6` on the four pages and push.
4. **Settings → Masking**: choose **Balanced** (masks input fields; the site has no forms) or **Strict** to mask all on-page text too.
5. **Settings → Setup → Google Analytics integration**: connect your GA4 property. Clarity recordings then link from GA, and Clarity can filter by GA segments.
6. Optional: **Settings → IP blocking** → add your own IP.

### 3. Google Search Console (recommended)

GA can't show the Google search terms people used to find you. Add `yuvagharat.in` at [search.google.com/search-console](https://search.google.com/search-console). A **Domain** property is verified with a DNS TXT record at your domain registrar. Then link it in GA: **Admin → Product links → Search Console links**.

### 4. Tag your own links (UTM)

Add campaign tags to links you share, so each one shows up as its own traffic source:

| Where | Link |
|---|---|
| LinkedIn profile/featured | `https://yuvagharat.in/?utm_source=linkedin&utm_medium=profile` |
| LinkedIn posts | `https://yuvagharat.in/?utm_source=linkedin&utm_medium=social&utm_campaign=<post-name>` |
| Résumé PDF | `https://yuvagharat.in/?utm_source=resume&utm_medium=pdf` |
| Behance profile | `https://yuvagharat.in/?utm_source=behance&utm_medium=profile` |
| Job applications | `https://yuvagharat.in/?utm_source=application&utm_medium=email&utm_campaign=<company>` |

The résumé link matters most. Recruiters often open your site from the PDF, and without the tag that shows up only as "(direct)".

---

## Deploying to GitHub Pages

No build step. Commit and push to `main`; GitHub Pages republishes within about a minute.

```bash
git add analytics.js ANALYTICS.md index.html dive/index.html smart-seva/index.html config-manager/index.html framerusercontent.com
git commit -m "Add GA4 + Clarity analytics and portfolio event tracking"
git push origin main
```

`CNAME`, `.nojekyll` and every asset path are unchanged, so the custom domain and Framer routing keep working.

## Testing checklist

Locally (`python3 -m http.server 8000`, open the browser console):

- [ ] Each of the 4 pages logs `[analytics] init debug (no data sent)` exactly once.
- [ ] Opening a case study logs `case_study_view` with the right `project_slug`.
- [ ] Scrolling a case study logs `case_study_section_view` for each section and `scroll_depth` at 25/50/75/100.
- [ ] Clicking each Home project card logs `project_click` (positions 1–5).
- [ ] Resume (header and Work section) logs `cv_download`.
- [ ] Email logs `email_click` + `contact_click`; LinkedIn logs `linkedin_click` + `contact_click`.
- [ ] Email buttons open your mail app (`mailto:`), not gmail.com.
- [ ] Animations, cursor, smooth scroll and mobile layout look as before.

On the live site, after deploying:

- [ ] Open `https://yuvagharat.in/?analytics_debug=1`, then GA → **Admin → DebugView**. You should see `page_view` and your clicks arrive within seconds.
- [ ] GA → **Reports → Realtime** shows you as an active user.
- [ ] DevTools → Network: one `gtag/js?id=G-YMM3BZM7MM` request and `collect?…` hits, and no second GA tag.
- [ ] After adding the Clarity ID: Clarity → **Recordings** shows your session within about 2 hours.

---

## Where to find each answer

**GA4** = analytics.google.com → Reports. **Clarity** = clarity.microsoft.com → your project.

| Question | Where |
|---|---|
| Total visitors, page views | GA4 → Reports → **Engagement → Pages and screens** (Views, Active users); Home → overview card |
| Returning visitors | GA4 → **Reports → Retention**; or Explore → add dimension **New / established** |
| Countries & cities | GA4 → **User → User attributes → Demographic details** → switch the table to Country / City |
| How people found you | GA4 → **Acquisition → Traffic acquisition** (Session source / medium); UTM campaigns via **Session campaign** |
| Referring sites | Same report, dimension **Session source**, filtered to medium = `referral` |
| Device, browser, OS | GA4 → **Tech → Tech details** (Device category / Browser / Operating system) |
| Engagement time | GA4 → **Engagement → Overview** (Average engagement time per active user) |
| Most popular projects | GA4 → **Engagement → Events → `project_click`** → Project slug; case-study reads via **`case_study_view`** |
| How far people read a case study | Explore → Free form: rows **Project slug**, columns **Percent scrolled**, values Event count, filtered to `scroll_depth`. For sections, the same with **Section** and `case_study_section_view` |
| CV downloads | GA4 → **Events → `cv_download`** (by Link location: header vs work section) |
| Contact interactions | GA4 → **Events → `contact_click`** by Contact method |
| Where visitors drop off | Clarity → **Heatmaps → Scroll** per page; GA4 → Pages and screens → Engagement time per page |
| What people click and ignore | Clarity → **Heatmaps → Click** (desktop/mobile toggle) |
| Watch real sessions | Clarity → **Recordings**, filter by *Custom tag `project`* or *Smart events* (CV download, contact click), or by *Rage clicks / Dead clicks* to find frustration |
| Overall behaviour | Clarity → **Dashboard** (scroll depth, dead/rage clicks, quick-backs) |

### A one-page portfolio dashboard in GA4

In GA4 → **Reports → Library → Create new report → Overview report**, add these cards, save it as *Portfolio* and add it to the left navigation:

1. Users & new users (Acquisition overview card)
2. Traffic acquisition by Session source / medium
3. Users by Country
4. Users by Device category
5. Event count for `project_click` by Project slug
6. Event count for `cv_download` and `contact_click`

For something to share or check on your phone, connect GA4 to [Looker Studio](https://lookerstudio.google.com) (free) with the "Google Analytics" connector and pin the same charts.

Reports fill in over 24–48 h; Realtime and DebugView are immediate. Custom dimensions only apply to data from when you create them, so register them right after deploying.
