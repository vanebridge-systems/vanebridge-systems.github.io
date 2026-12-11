/*
 * VaneBridge Systems: editable, verified company information.
 *
 * RULES
 *  - Only enter facts that are true and that you can substantiate.
 *  - Anything left empty is simply not shown on the website.
 *  - Keep personal experience separate from company history.
 *  - Do not add client names, project names or confidential details.
 *
 * credibility: each entry has a "type" and a "text".
 *   type "founder"    = the founder's own professional experience
 *   type "individual" = one named team member's own professional experience
 *   type "team"       = combined team experience (only if you can add it up accurately)
 *   type "company"    = the company's actual operating history (e.g. registration or trading start)
 *   Example: { type: "founder", text: "Founder: X years of professional .NET development experience (personal experience, before VaneBridge Systems)." }
 *
 * form.endpoint: the Formspree endpoint that receives project enquiries (public by design; it is not a secret).
 *   Format: https://formspree.io/f/<FORM_ID>. See SETUP.md. Replace it only if you create a new Formspree form.
 *
 * careers.openings: add real roles only, e.g. { title: "Role title", details: "One or two accurate sentences." }.
 *   Leave empty to show the \"no open positions\" message on /careers/.
 *
 * team: add real people only. Fields:
 *   name, designation, skills (list), experience (text), linkedin (full URL), photo (path to a real photo, optional)
 *   Example: { name: "Full Name", designation: "Real job title", skills: ["C#", "ASP.NET Core"],
 *              experience: "Short, accurate description.", linkedin: "https://www.linkedin.com/in/username/", photo: "" }
 */
window.VANEBRIDGE_CONFIG = {
  credibility: [
    // Company operating history: registration year confirmed by the company.
    { type: "company", text: "VaneBridge Systems was registered in 2022." }
  ],
  team: [],
  careers: { openings: [] },
  form: {
    // FORMSPREE_FORM_ID = xyejegze
    endpoint: "https://formspree.io/f/xyejegze"
  },
  contact: {
    // Add only if verified, e.g. "+44 20 0000 0000". Shown in the contact panel when set.
    phone: null
  }
};
