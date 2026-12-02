/**
 * views/layout.js
 * -----------------------------------------------------------------
 * The shared page "shell" for every page the server generates.
 * It uses the same header, footer, CSS and main.js as the front-end
 * pages, so server pages look exactly like the rest of the website.
 *
 * Views are plain JavaScript functions that return an HTML string
 * (template literals), so no extra template-engine package is needed.
 *
 * <base href="/"> makes relative links such as "css/styles.css" and the
 * menu links built by main.js work from nested URLs like /bookings/SL-12345.
 */

const escapeHtml = require("../utils/escapeHtml");

/**
 * @param {object} options
 * @param {string} options.title   text for the <title> and page banner
 * @param {string} options.subtitle text under the banner heading
 * @param {string} options.content  the page's main HTML (already escaped)
 */
function layout({ title, subtitle = "", content }) {
  return `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <base href="/">
  <title>${escapeHtml(title)} | UH Sugar Land Student Center</title>
  <link rel="preconnect" href="https://fonts.googleapis.com">
  <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
  <link href="https://fonts.googleapis.com/css2?family=Montserrat:wght@600;700;800&family=Open+Sans:wght@400;600;700&display=swap" rel="stylesheet">
  <link rel="stylesheet" href="css/styles.css">
</head>
<body>
  <a class="skip-link" href="#main">Skip to main content</a>

  <div class="top-bar">
    <div class="container">
      <span class="top-bar-address">14000 University Blvd, Sugar Land, TX 77479</span>
      <span id="open-status" class="open-status" role="status">Checking hours…</span>
    </div>
  </div>

  <header class="site-header">
    <div class="container header-inner">
      <a class="brand" href="index.html" aria-label="UH Sugar Land Student Center home">
        <span class="brand-mark" aria-hidden="true">UH</span>
        <span class="brand-text">Sugar Land <strong>Student Center</strong></span>
      </a>
      <button class="nav-toggle" type="button" aria-expanded="false" aria-controls="site-nav" aria-label="Open menu">
        <span class="nav-toggle-bar"></span>
      </button>
      <nav id="site-nav" class="site-nav" aria-label="Main navigation"></nav>
    </div>
  </header>

  <main id="main">
    <section class="page-banner">
      <div class="container">
        <h1>${escapeHtml(title)}</h1>
        ${subtitle ? `<p>${escapeHtml(subtitle)}</p>` : ""}
      </div>
    </section>

    <section class="section section--gray">
      <div class="container" style="max-width:820px">
${content}
      </div>
    </section>
  </main>

  <footer class="site-footer">
    <div class="container footer-grid">
      <div>
        <h2>Our Mission</h2>
        <p>The UH Sugar Land Student Center gives every Coog a place to connect, study, relax and get involved — bringing campus resources, student life and community together under one roof.</p>
        <p>14000 University Blvd<br>Sugar Land, TX 77479</p>
      </div>
      <div>
        <h2>Quick Links</h2>
        <ul class="footer-links" id="footer-links"></ul>
      </div>
      <div>
        <h2>Center Hours</h2>
        <ul class="footer-hours" id="footer-hours"></ul>
      </div>
    </div>
    <div class="footer-bottom">
      <div class="container">
        <span>&copy; <span id="footer-year">2026</span> UH Sugar Land Student Center (concept site)</span>
        <span>Student project for CIS 2336 — not an official University of Houston website.</span>
      </div>
    </div>
  </footer>

  <script src="js/main.js"></script>
</body>
</html>`;
}

module.exports = layout;
