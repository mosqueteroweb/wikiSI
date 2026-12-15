// Etiqueta «Paso N» / «F1» en los títulos y botón de fallo de la portada.
(function () {
  function etiquetar() {
    document.querySelectorAll(".md-typeset h2, .md-typeset h3").forEach(function (h) {
      if (h.querySelector(".rd-paso")) return;
      var t = h.firstChild;
      if (!t || t.nodeType !== 3) return;
      var m = t.textContent.match(/^(Paso \d+|F\d+|P\d+)\s·\s/);
      if (!m) return;
      var s = document.createElement("span");
      s.className = "rd-paso" + (/^F/.test(m[1]) ? " rd-paso--fallo" : "");
      s.textContent = m[1];
      t.textContent = t.textContent.slice(m[0].length);
      h.insertBefore(s, t);
    });
  }

  function fallo() {
    var fig = document.querySelector(".rd-disks");
    if (!fig) return;
    var btn = fig.querySelector('[data-accion="fallo"]');
    var st = fig.querySelector(".rd-disks__status");
    btn.addEventListener("click", function () {
      var roto = fig.dataset.estado !== "fallo";
      fig.dataset.estado = roto ? "fallo" : "sano";
      btn.setAttribute("aria-pressed", roto);
      btn.textContent = roto ? "Cambiar los discos averiados" : "Romper un disco de cada RAID";
      st.textContent = roto
        ? "Fallan los discos 2, 4 y 6: RAID 0 lo pierde todo; RAID 1 y RAID 5 siguen funcionando."
        : "Los tres conjuntos están sanos.";
    });
  }

  function abrirExplicacion() {
    if (location.hash === "#bloques") {
      var d = document.getElementById("explica-bloques");
      if (d) { d.open = true; d.scrollIntoView(); }
    }
  }

  function iniciar() { etiquetar(); fallo(); abrirExplicacion(); }
  if (window.document$) document$.subscribe(iniciar);
  else document.addEventListener("DOMContentLoaded", iniciar);
})();
