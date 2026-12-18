/* Synapse Slots site settings.
   Company details appear in the footer and on every legal page.
   UK law requires a limited company's website to show its registered name,
   registered number, the part of the UK it is registered in, and its
   registered office address. Fill in the empty values below. */
window.SYNAPSE_SITE = {
  version: "1.3.0",
  legalUpdated: "18 December 2026",
  company: {
    name: "Synapse Labs UK Ltd",
    number: "",          /* e.g. "12345678" — from Companies House */
    registeredIn: "",    /* "England and Wales", "Scotland" or "Northern Ireland" */
    office: "",          /* registered office address, one line */
    email: "",           /* contact email for privacy and general enquiries */
    vat: ""              /* VAT number, only if VAT registered */
  },
  governingLaw: "England and Wales"
};

/* Fills [data-site="company.name"] style placeholders on any page. */
(() => {
  const get = path => path.split(".").reduce((o, k) => (o ? o[k] : undefined), window.SYNAPSE_SITE);
  const fill = () => {
    document.querySelectorAll("[data-site]").forEach(el => {
      const value = get(el.dataset.site);
      if (value) {
        if (el.dataset.siteHref === "mailto") el.href = `mailto:${value}`;
        el.textContent = value;
        el.classList.remove("site-missing");
      } else {
        el.textContent = el.dataset.missing || "[to be added]";
        el.classList.add("site-missing");
      }
    });
    document.querySelectorAll("[data-site-optional]").forEach(el => {
      el.hidden = !get(el.dataset.siteOptional);
    });
  };
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", fill);
  else fill();
})();
