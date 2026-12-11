# VaneBridge Systems website: setup, testing and deployment

Static website (HTML, CSS, vanilla JavaScript). No build step, no server code, no secrets.
Company mailboxes (all @vanebridgesystems.tech): contact@ (general), info@ (general information), sales@ (new project enquiries), projects@ (existing projects), support@, billing@, business@ (partnerships) and hr@ (careers). Each is shown on the site where it fits; the footer uses contact@.
Company registration year shown on the site: **2022** (a fixed value, not the current year).

---

## 1. Enquiry form (Formspree)

The enquiry form posts to Formspree with `fetch` (AJAX). The endpoint is stored in **one place**:

```
js/site-config.js   ->   form.endpoint = "https://formspree.io/f/xyejegze"
                         (FORMSPREE_FORM_ID = xyejegze)
```

A Formspree form ID is a public identifier, not a secret, so it is safe in frontend code. No API keys, SMTP credentials or passwords are used anywhere on the site.

If the endpoint is missing, still contains a placeholder (`YOUR_ACTUAL_FORMSPREE_FORM_ID`), or is not a valid `https://formspree.io/f/<id>` URL, the form refuses to submit and shows the error message with the direct email address. It never shows a success message unless Formspree itself confirms the submission (HTTP success **and** `ok: true` in the JSON reply).

### 1.1 Create a Formspree account
1. Go to https://formspree.io and choose **Sign up**.
2. Sign up with `sales@vanebridgesystems.tech` (recommended) and confirm the address from the email Formspree sends.

### 1.2 Create the "VaneBridge Project Enquiries" form
(The form `xyejegze` already exists. Use these steps to check it or to create a replacement.)
1. In the dashboard choose **New Form**.
2. Name it **VaneBridge Project Enquiries**.
3. Set the notification/recipient email to `sales@vanebridgesystems.tech`.
4. Create it and copy the form endpoint, which looks like `https://formspree.io/f/xxxxxxxx`.

### 1.3 Configure and verify the notification email
1. Open the form in the Formspree dashboard, then its settings/notifications area.
2. Confirm the recipient is `sales@vanebridgesystems.tech`.
3. Formspree sends a verification email to a new recipient address. Open it and click the confirmation link. Until the address is verified, notifications may not be delivered.
4. Check the spam folder if the email does not arrive, and mark Formspree as "not spam".

### 1.4 Where the endpoint goes
Edit `js/site-config.js` only:

```js
form: { endpoint: "https://formspree.io/f/xyejegze" }
```

Nothing else needs changing. The page script (`js/main.js`) reads this value.

### 1.5 Spam protection
- **Honeypot:** the hidden `_gotcha` field is part of the form (Formspree's honeypot field name). Real visitors never see or fill it.
- **Formspree spam filtering** is applied by Formspree on submissions.
- Optional, in the Formspree dashboard: restrict allowed domains to `vanebridgesystems.tech`, and enable reCAPTCHA if Formspree offers it on your plan. Adding reCAPTCHA needs extra frontend code; ask before enabling it.

### 1.6 Test a real submission (must be done by you)
1. Open the live site (or run it locally, section 3) and go to **Discuss your project**.
2. Fill in every required field, tick the Privacy Policy box and press **Send enquiry**.
3. You should see the success message and the form should clear.
4. Check the Formspree dashboard **Submissions** tab: the enquiry should appear.
5. Check the inbox of `sales@vanebridgesystems.tech` (and spam) for the notification.
6. Reply to the notification and confirm the reply goes to the visitor's email.

### 1.7 Troubleshooting failed submissions
| Symptom | Likely cause and fix |
|---|---|
| Error message shown on every attempt | Endpoint wrong or form deleted. Check `js/site-config.js` against the dashboard. Open the browser console: a warning appears if the endpoint is not valid. |
| Error message, browser console shows a CORS error | Site is opened from `file://`. Serve it with a local web server (section 3). |
| Error message, network tab shows 403 or 422 | Domain restriction in Formspree does not include the site's domain, or a field was rejected (for example an invalid email). |
| Success message but no email | Recipient address not verified, or the email is in spam. Check the Formspree **Submissions** tab first: if the submission is there, the form works and the issue is email delivery or verification. |
| Nothing happens when submitting | JavaScript is blocked, or `js/site-config.js` or `js/main.js` failed to load (check the network tab). |
| Submissions blocked as spam | Review the spam folder in the Formspree dashboard. |
| Monthly submission limit reached | Check the plan limits in the Formspree dashboard. |

---

## 2. Project structure

```
index.html                         Home page (hero, 12 services, tech stack, remote-first, contact form)
services/<slug>/index.html         Six service pages
careers/index.html                 Careers
privacy-policy/index.html          Privacy Policy
terms/index.html                   Terms of Use
css/style.css                      Styles
js/site-config.js                  Editable config (Formspree endpoint, optional verified facts)
js/main.js                         Navigation, form validation and Formspree submission
sitemap.xml, robots.txt, llms.txt, llms-full.txt, CNAME
og-image.png, favicon.svg, logo.png, assets/
```

## 3. Local testing

```bash
cd vanebridge-site-phase3
python3 -m http.server 8080
# open http://localhost:8080/
```

The site uses root-relative paths (`/css/style.css`), so serve it from the project root as above. Do not open the files directly with `file://`.

Checklist: desktop, tablet and mobile widths; navigation and the Services submenu; every service link; `mailto:` links; form with empty fields, an invalid email, and a valid submission; keyboard-only use (Tab, Enter, Escape).

## 4. Deployment (static hosting)

The `CNAME` file (`vanebridgesystems.tech`) suggests GitHub Pages or a similar static host. The site needs no server software.

- **GitHub Pages / Netlify / Cloudflare Pages / any static host:** upload or push the contents of this folder as the site root, keeping `CNAME` for GitHub Pages. No build command; publish directory is the project root.
- After deploying, confirm https://vanebridgesystems.tech/ serves the new files (hard-refresh), then run the real submission test in section 1.6.
- Submit `https://vanebridgesystems.tech/sitemap.xml` in Google Search Console when convenient.

## 5. Items that still need your action
- Run the live Formspree test (1.6) and confirm the notification reaches the inbox. Live delivery is **PENDING** until you do.
- Verify the notification email in Formspree (1.3).
- Review the Privacy Policy and Terms with a qualified adviser if you need legal certainty.
- Check the Formspree privacy-policy wording against Formspree's current terms.
- Add real team members, credibility statements or a phone number only in `js/site-config.js`, and only if verified.
