/*
 * Free "Walk an American Camino" guide sign-up card, shared by the CaminoLife
 * sites (caminolife.app, caminocoachdave.com). Drop
 *   <div data-camino-guide data-source="caminocoachdave.com"></div>
 *   <script src="/assets/guide-signup.js" defer></script>
 * anywhere on a page. The card posts to the american-camino-guide-signup edge
 * function, which adds the person to the MailerLite group
 * "CaminoLife - American Camino Guide"; that group's automation emails the PDF
 * and Dave's 15-minute call link. The card never shows success unless the
 * endpoint confirms it.
 */
(function () {
  var ENDPOINT = "https://rjovgilbrgacmynnpgsh.supabase.co/functions/v1/american-camino-guide-signup";
  var CALL_URL = "https://calendly.com/leadershiftnow/new-meeting";
  var COVER = "https://caminolife.app/guides/walk-an-american-camino-cover.jpg";
  var EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

  var css =
    ".acg{box-sizing:border-box;max-width:880px;margin:0 auto;padding:28px;border-radius:16px;background:#fdfaf5;color:#22302b;border:1px solid #e6dfd2;box-shadow:0 10px 30px rgba(20,20,40,.08);font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,Helvetica,Arial,sans-serif;text-align:left}" +
    ".acg *{box-sizing:border-box}" +
    ":where(.acg) h2,:where(.acg) p,:where(.acg) a,:where(.acg) input,:where(.acg) button{max-width:none;letter-spacing:normal;text-transform:none;text-shadow:none}" +
    ".acg-grid{display:flex;gap:28px;align-items:center}" +
    ".acg-cover{flex:0 0 170px;width:170px;border-radius:6px;box-shadow:0 6px 18px rgba(0,0,0,.18);display:block}" +
    ".acg-body{flex:1;min-width:0}" +
    ".acg-eyebrow{font-size:12px;letter-spacing:.12em;text-transform:uppercase;font-weight:700;color:#a8692a;margin:0 0 6px}" +
    ".acg-h{font-family:Georgia,'Times New Roman',serif;font-size:28px;line-height:1.2;color:#2f5d50;margin:0 0 8px;font-weight:700}" +
    ".acg-p{font-size:16px;line-height:1.55;margin:0 0 16px;color:#36433e}" +
    ".acg-row{display:flex;gap:10px;flex-wrap:wrap}" +
    ".acg-in{flex:1 1 180px;min-width:0;height:48px;padding:0 14px;font-size:16px;border:1px solid #cfc7b8;border-radius:10px;background:#fff;color:#22302b}" +
    ".acg-in:focus{outline:2px solid #2f5d50;outline-offset:1px}" +
    ".acg-btn{height:48px;padding:0 22px;font-size:16px;font-weight:700;border:0;border-radius:10px;background:#2f5d50;color:#fff;cursor:pointer;white-space:nowrap}" +
    ".acg-btn[disabled]{opacity:.6;cursor:default}" +
    ".acg-small{font-size:13px;color:#6f7874;margin:10px 0 0}" +
    ".acg-err{font-size:14px;color:#a33a2a;margin:10px 0 0}" +
    ".acg-ok{font-size:17px;line-height:1.5;color:#2f5d50;font-weight:600;margin:0 0 10px}" +
    ".acg-call{display:inline-block;margin-top:14px;font-size:15px;color:#2f5d50;font-weight:700;text-decoration:underline}" +
    ".acg-hp{position:absolute!important;left:-9999px!important;width:1px;height:1px;overflow:hidden}" +
    "@media (max-width:640px){.acg{padding:22px}.acg-grid{flex-direction:column;align-items:flex-start;gap:18px}.acg-cover{width:120px;flex-basis:auto}.acg-h{font-size:24px}.acg-btn{width:100%}}";

  function el(tag, attrs, text) {
    var n = document.createElement(tag);
    for (var k in attrs) n.setAttribute(k, attrs[k]);
    if (text) n.textContent = text;
    return n;
  }

  function build(host) {
    if (host.getAttribute("data-acg-ready")) return;
    host.setAttribute("data-acg-ready", "1");
    var source = host.getAttribute("data-source") || location.hostname;
    var coverSrc = host.getAttribute("data-cover") || COVER;

    var card = el("div", { class: "acg", id: "american-camino-guide" });
    var grid = el("div", { class: "acg-grid" });
    var cover = el("img", { class: "acg-cover", src: coverSrc, alt: "Cover of the free guide Walk an American Camino", loading: "lazy", width: "170", height: "220" });
    var body = el("div", { class: "acg-body" });
    body.appendChild(el("p", { class: "acg-eyebrow" }, "Free pilgrim guide"));
    body.appendChild(el("h2", { class: "acg-h" }, "Walk an American Camino"));
    body.appendChild(el("p", { class: "acg-p" }, "Five walking pilgrimages here in the U.S., from the Wisconsin Way to the High Road to Chimayó, with stages, seasons, credentials and a training ladder for each. Free, straight to your inbox."));

    var form = el("form", { novalidate: "novalidate" });
    var row = el("div", { class: "acg-row" });
    var name = el("input", { class: "acg-in", type: "text", name: "firstName", placeholder: "First name", "aria-label": "First name", autocomplete: "given-name" });
    var email = el("input", { class: "acg-in", type: "email", name: "email", placeholder: "you@example.com", "aria-label": "Email address", autocomplete: "email", required: "required" });
    var hp = el("input", { class: "acg-hp", type: "text", name: "company", tabindex: "-1", autocomplete: "off", "aria-hidden": "true" });
    var btn = el("button", { class: "acg-btn", type: "submit" }, "Send me the guide");
    row.appendChild(name); row.appendChild(email); row.appendChild(btn);
    form.appendChild(row); form.appendChild(hp);
    var err = el("p", { class: "acg-err", role: "alert" }); err.style.display = "none";
    form.appendChild(err);
    form.appendChild(el("p", { class: "acg-small" }, "No spam. You can unsubscribe anytime."));
    body.appendChild(form);

    var call = el("a", { class: "acg-call", href: CALL_URL, target: "_blank", rel: "noopener" }, "Rather talk first? Book a free 15-minute call with Dave →");
    body.appendChild(call);

    grid.appendChild(cover); grid.appendChild(body); card.appendChild(grid);
    host.appendChild(card);

    form.addEventListener("submit", function (e) {
      e.preventDefault();
      err.style.display = "none";
      var addr = (email.value || "").trim();
      if (!EMAIL_RE.test(addr)) {
        err.textContent = "Please enter a valid email address.";
        err.style.display = "block";
        email.focus();
        return;
      }
      btn.disabled = true; btn.textContent = "Sending…";
      fetch(ENDPOINT, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ firstName: name.value.trim(), email: addr, source: source, company: hp.value }),
      })
        .then(function (r) { return r.json().then(function (d) { return { ok: r.ok, d: d }; }); })
        .then(function (res) {
          if (!res.ok || !res.d || res.d.ok !== true) throw new Error("failed");
          form.parentNode.removeChild(form);
          var ok = el("p", { class: "acg-ok", role: "status" }, "It's on its way. Check your inbox for the guide from Camino Coach Dave.");
          body.insertBefore(ok, call);
          call.textContent = "While you wait, book a free 15-minute call with Dave →";
        })
        .catch(function () {
          btn.disabled = false; btn.textContent = "Send me the guide";
          err.textContent = "That didn't go through. Please check your email and try again.";
          err.style.display = "block";
        });
    });
  }

  function init() {
    if (!document.getElementById("acg-style")) {
      var s = el("style", { id: "acg-style" }); s.textContent = css; document.head.appendChild(s);
    }
    var hosts = document.querySelectorAll("[data-camino-guide]");
    for (var i = 0; i < hosts.length; i++) build(hosts[i]);
  }
  // Single-page apps call this again after they render the placeholder.
  window.CaminoGuideInit = init;
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", init);
  else init();
})();
