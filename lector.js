(() => {
  const dedications = {
    amistad: "Para todas esas veces que un café contigo acabó siendo lo mejor del día. Cuando lo leas, dime qué relato te guardas.",
    carino: "Vi este libro y pensé en ti. Ojalá encuentres entre estas páginas un momento tan bonito como los que comparto contigo.",
    gracias: "Me acuerdo de aquel día en que te quedaste un rato más conmigo. Este libro es una pequeña forma de darte las gracias."
  };
  const sources = ["instagram","linkedin","whatsapp","facebook","newsletter","tiktok"];
  const source = new URLSearchParams(location.search).get("utm_source")?.toLowerCase();
  const channel = sources.includes(source) ? source : (source ? "otros" : "directo");
  const endpoint = document.querySelector('meta[name="momentos-actividad"]')?.content;
  if (location.protocol === "https:" && location.hostname !== "htmlpreview.github.io" && !location.hostname.includes("githack")) {
    const referral = new URL(location.pathname, location.origin);
    referral.searchParams.set("utm_source","whatsapp");
    document.querySelector("#compartir").href = "https://wa.me/?text=" + encodeURIComponent("¿Conoces Momentos, de Lisette Durán Gadea? " + referral.href);
  }
  function count(event) {
    if (!endpoint) return;
    if (navigator.doNotTrack === "1" || navigator.globalPrivacyControl) return;
    const data = JSON.stringify({ channel, event });
    try {
      if (navigator.sendBeacon?.(endpoint, new Blob([data], {type:"application/json"}))) return;
      fetch(endpoint, {method:"POST", body:data, headers:{"Content-Type":"application/json"}, keepalive:true}).catch(() => {});
    } catch { /* Reading and purchase links also work offline from analytics. */ }
  }
  function countVisit() {
    if (document.visibilityState !== "visible") return;
    count("visita");
    document.removeEventListener("visibilitychange", countVisit);
  }
  document.addEventListener("visibilitychange", countVisit);
  countVisit();
  document.querySelectorAll("[data-buy]").forEach(link => {
    link.addEventListener("click", () => count("amazon_" + link.dataset.buy));
  });
  document.querySelectorAll("[data-sample]").forEach(link => link.addEventListener("click", () => count("muestra")));
  document.querySelector("#compartir").addEventListener("click", () => count("compartir"));
  const note = document.querySelector("#nota");
  const feedback = document.querySelector("#estado");
  const ideas = [...document.querySelectorAll("[data-choice]")];
  const copy = document.querySelector("#copiar");
  const drafts = new Map();
  let current = "amistad";
  note.addEventListener("input", () => {
    drafts.set(current, note.value);
    copy.disabled = !note.value.trim();
    feedback.textContent = "";
  });
  ideas.forEach(button => button.addEventListener("click", () => {
    current = button.dataset.choice;
    note.value = drafts.get(current) ?? dedications[current];
    for (const idea of ideas) idea.setAttribute("aria-pressed", String(idea === button));
    copy.disabled = !note.value.trim();
    feedback.textContent = "";
  }));
  copy.addEventListener("click", async () => {
    let copied = false;
    try {
      await navigator.clipboard.writeText(note.value);
      copied = true;
    } catch {
      note.focus();
      note.select();
      try { copied = document.execCommand("copy"); } catch { /* Keep the text selected. */ }
    }
    feedback.textContent = copied ? "Dedicatoria copiada." : "Texto seleccionado. Usa la opción Copiar.";
    if (copied) count("dedicatoria");
  });
})();
