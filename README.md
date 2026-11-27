# Roxton Group website

Static site built with [Astro](https://astro.build), hosted on Netlify, edited with [Pages CMS](https://pagescms.org).

## Run it locally

```bash
npm install
npm run dev        # http://localhost:4321
npm run build      # outputs the finished site to dist/
```

Needs Node 20 or later.

## Where things live

| What | Where |
| --- | --- |
| Projects (one file each) | `src/content/projects/*.md` |
| People | `src/content/people/*.md` |
| Insights articles | `src/content/insights/*.md` |
| Homepage text | `src/data/home.json` |
| Client logos | `src/data/clients.json` + `public/images/clients/` |
| Phone, email, address | `src/data/settings.json` |
| Service pages (CRC, PM) | `src/pages/cladding-remediation.astro`, `src/pages/project-management.astro` |
| Colours, type, components | `src/styles/global.css` |
| Images | `public/images/` |

### Projects

Each project has a `template`:

- `standard`: key facts, short write-up, progress panel, optional gallery.
- `case-study`: long-form page with a table of contents built from its `##` headings.

`featured: true` puts a project on the homepage. `order` controls position (lower first). `draft: true` hides it.

## Going live

1. Create a GitHub repo owned by Roxton (e.g. `roxton-group/website`) and push this folder.
2. In Netlify: **Add new site → Import from GitHub**, choose the repo. Build settings come from `netlify.toml`.
3. Enquiry form: in Netlify **Forms**, enable form detection, then add an email notification to the enquiries inbox.
4. Domain: add `roxton.group` and `www.roxton.group` in Netlify **Domain management**, then update DNS where the domain is registered. Netlify issues the SSL certificate automatically.
5. Before switching DNS, list the current Squarespace URLs and add redirects in `netlify.toml` for any that change.
6. Cancel the Squarespace plan once the new site is live and checked.

## Editing content (Pages CMS)

1. Go to https://app.pagescms.org and sign in with GitHub.
2. Open the Roxton repo. Projects, People, Insights, Homepage text, Client logos and Contact details appear as forms (configured in `.pages.yml`).
3. Save. That commits to GitHub and Netlify publishes in about a minute.

Add editors by giving their GitHub account access to the repo.

## Before launch

- Replace every `[bracketed placeholder]` (search the repo for `[`).
- Homepage headline is still lorem ipsum (`src/data/home.json`).
- Swap in high-resolution photos (current images are web copies from the old site).
- Get official one-colour client logos (SVG ideally) and written OK to show them.
- Supply the privacy notice and enquiries email.
- Self-host Poppins (optional, removes the Google Fonts request).
