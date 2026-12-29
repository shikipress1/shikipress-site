// Shiki Press sign-up: free sign-ups go straight to Ghost (the members system).
// Ghost emails a confirmation link; clicking it makes the reader a free member.
// Change GHOST here (and the plan links in index.html) if the Ghost address changes.
(function () {
  var GHOST = "https://club.shikipress.com";
  var form = document.getElementById("signup-form");
  var msg = document.getElementById("signup-msg");
  if (!form) return;
  // Printed QR codes end in ?from=shop, so Ghost can show where a member came from. Only known places count.
  var from = new URLSearchParams(location.search).get("from");
  var labels = ["website"].concat(["shop"].indexOf(from) >= 0 ? [from] : []);
  function say(text, cls) { msg.textContent = text; msg.className = "fine " + (cls || ""); }
  form.addEventListener("submit", function (e) {
    e.preventDefault();
    var email = form.email.value.trim();
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) { say("Please enter a valid email address.", "err"); return; }
    var btn = form.querySelector("button");
    btn.disabled = true; btn.textContent = "Sending...";
    var api = GHOST + "/members/api/";
    fetch(api + "integrity-token/", { headers: { "app-pragma": "no-cache", "x-ghost-version": "5.90" } })
      .then(function (r) { if (!r.ok) throw new Error(r.status); return r.text(); })
      .then(function (token) {
        return fetch(api + "send-magic-link/", {
          method: "POST",
          headers: { "Content-Type": "application/json", "app-pragma": "no-cache", "x-ghost-version": "5.47" },
          body: JSON.stringify({ email: email, emailType: "signup", labels: labels, integrityToken: token })
        });
      })
      .then(function (r) {
        if (!r.ok) throw new Error(r.status);
        form.reset();
        say("Almost done! Check your inbox for a confirmation link from Shiki Press (look in Junk too).", "ok");
      })
      .catch(function () {
        say("Something went wrong. Please try again, or email hello@shikipress.com.", "err");
      })
      .then(function () { btn.disabled = false; btn.textContent = "Start free"; });
  });
})();
