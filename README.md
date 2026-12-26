# LPK Construction website

A static website: plain HTML, CSS and JavaScript, with no framework, server or paid service. It runs free on GitHub Pages.

## 1. Check your details first

Open `site.config.json` and check `phone`, `whatsapp`, `email`, `address`, `social` and `packages`. They were copied from the earlier LPK Construction website. Every page, the contact form, the WhatsApp button and the Google business data read from this one file. Empty values show as "to be added".

| Field | Example |
| --- | --- |
| `phone`, `whatsapp` | `"98765 43210"` (India's +91 is added for you) |
| `address.street`, `address.postalCode` | `"12, Example Street, Vadavalli"`, `"641041"` |
| `openingHours` | `["Mo-Sa 09:30-18:30"]` |
| `mapUrl` | The share link of your Google Maps listing |
| `siteUrl` | Leave empty on GitHub Pages. Fill in only when you use your own domain, for example `"https://www.example.in/"` |
| `googleSiteVerification` | The code from Google Search Console (HTML tag method, only the `content` value) |
| `googleAnalyticsId` | `"G-XXXXXXXXXX"` |
| `contactPerson` | Name shown in the contact section |
| `popup` | The contact pop-up. `delaySeconds`: wait after the page opens. `guideDelaySeconds`: the longer wait on articles and the calculator. `repeatMinutes`: show again after this many minutes while the visitor stays (0 turns this off). `oncePerVisit`: true shows it only once. `headline`, `repeatHeadline`, `text` and `points`: the wording. Leave `startingPrice` empty to use the lowest package rate, or enter a number such as `"1800"`. To see it straight away, add `#offer` to the page address |
| `brands` | The scrolling strip of material brands. To show an official logo, save it in `assets/brands` named after the brand, for example `ultratech.png` or `tata-tiscon.png`. The list of file names is in `assets/brands/README.txt` |
| `calculator` | Material calculator. `perSqFt` holds the lowest and highest quantity for each square foot. `wallsPercent` is added to room areas for walls and stairs |
| `packages` | Rates, minimum areas and materials. The estimator uses these numbers |
| `projects` | The Designs section. `location` is optional: fill it in only for a real completed building |

## 2. Create the GitHub repository

1. Sign in at github.com and choose **New repository**.
2. Name it, for example, `lpk-construction`. Choose **Public** (needed for free Pages hosting). Don't add a README.
3. In a terminal, inside this folder:

```bash
git init -b main
git add .
git commit -m "LPK Construction website"
git remote add origin https://github.com/YOUR-USERNAME/lpk-construction.git
git push -u origin main
```

The social media images and reel are in a separate `promotion` folder of the download, not part of the website.

## 3. Publish on GitHub Pages

1. In the repository, open **Settings > Pages**.
2. Under **Build and deployment**, set **Source** to **GitHub Actions**.
3. Open the **Actions** tab, choose **Build and publish website**, and click **Run workflow**. (The first push may have failed because Pages was still off. That is normal.)
4. After about a minute the site is live at `https://YOUR-USERNAME.github.io/lpk-construction/`.

From then on, every change you push, including edits to `site.config.json` made on github.com, rebuilds and publishes the site. The build writes the correct canonical links and `sitemap.xml` for the live address.

**Replacing the earlier website:** if you publish into the existing `LPKConstruction` repository, delete its old files first, including `.github/workflows/static.yml`. Otherwise two publishing jobs run at the same time and the old one can overwrite the new site.

**Own domain:** add it in **Settings > Pages > Custom domain**, follow the DNS steps shown there, then set `siteUrl` in `site.config.json`.

## 4. Work on it locally

```bash
node tools/build.mjs      # rebuild pages after changing the config or text (Node 18 or newer)
python -m http.server     # then open http://localhost:8000
```

Don't edit the `.html` files directly: the build overwrites them.

| To change | Edit |
| --- | --- |
| Company details, areas, projects | `site.config.json` |
| Page text, services, questions, guides | `tools/content.mjs` |
| Page structure | `tools/build.mjs` |
| Colours, type, layout | `css/style.css`, `css/responsive.css`, `css/animations.css` |
| Building film: stage highlights and height | `js/scroll.js` (stage timing is `a` in `tools/content.mjs`) |

## 5. Replace sample images with real photos

Put two WebP versions of each photo in `assets/images`: `name-1600.webp` and `name-800.webp` (the number is the width in pixels). Then set `"image": "name"` for that project. When you have real completed buildings, add their location and change "Designs" back to "Projects" in `tools/build.mjs`.

## Media and credits

| Media | Source |
| --- | --- |
| Videos 1, 3 and 4 and all building images | 3D renders made for this site. They are visualisations, not photographs of completed work |
| Video 2, workers on a slab | [TR Studio on Pexels](https://www.pexels.com/video/construction-workers-on-building-site-aerial-view-38588318/), [Pexels licence](https://www.pexels.com/license/). Streamed from Pexels. To host it yourself, download the 720p file to `assets/videos/02-workers.mp4` and change the address in `tools/build.mjs` |
| Outfit and Roboto typefaces | Open licences, in `assets/fonts` |

If a video can't load, its still image stays in place. Visitors who ask their device for reduced motion get still images and no moving film.
