/* =========================================================
   PORTAFOLIO DE HENRY FLORES - script.js
   Funciones de la guía (Tareas 7 y 9):
     addRecommendation()  y  showPopup(bool)
   Funciones extra de interfaz:
     red de partículas, texto que se escribe solo, menú activo,
     barra de progreso, contadores, barras de habilidad,
     filtros de proyectos, efecto 3D, tema claro/oscuro.
   ========================================================= */

/* ---------- Tarea 7 y 9: agregar recomendación ---------- */
function addRecommendation() {
  // Obtener el mensaje de la nueva recomendación
  let recommendation = document.getElementById("new_recommendation");
  let author = document.getElementById("recommender_name");
  let error = document.getElementById("error_msg");

  // Si el usuario escribió una recomendación, se agrega y se muestra la ventana emergente
  if (recommendation.value != null && recommendation.value.trim() != "") {
    console.log("Nueva recomendación agregada");
    // Tarea 9: mostrar la ventana emergente de confirmación
    showPopup(true);

    // Crear un nuevo elemento 'recommendation' con el mensaje del usuario.
    // Se usa createTextNode para que el texto no se interprete como HTML.
    var element = document.createElement("div");
    element.setAttribute("class", "recommendation new");

    var openQuote = document.createElement("span");
    openQuote.innerHTML = "&#8220;";
    var closeQuote = document.createElement("span");
    closeQuote.innerHTML = "&#8221;";

    element.appendChild(openQuote);
    element.appendChild(document.createTextNode(" " + recommendation.value.trim() + " "));
    element.appendChild(closeQuote);

    // Firma con iniciales (o "Anónimo" si no se escribió nombre)
    var name = author && author.value.trim() != "" ? author.value.trim() : "Anónimo";
    var signature = document.createElement("p");
    signature.setAttribute("class", "recommendation_author");
    var avatar = document.createElement("b");
    avatar.setAttribute("class", "avatar");
    avatar.textContent = getInitials(name);
    signature.appendChild(avatar);
    signature.appendChild(document.createTextNode(" " + name));
    element.appendChild(signature);

    // Agregar el elemento al final de la lista de recomendaciones
    document.getElementById("all_recommendations").appendChild(element);
    updateRecommendationCount();

    // Limpiar los campos del formulario
    recommendation.value = "";
    if (author) {
      author.value = "";
    }
    updateCharCount();
    error.classList.remove("show");
  } else {
    // Mensaje vacío: se marca el campo y no se muestra la ventana emergente
    recommendation.classList.remove("invalid");
    void recommendation.offsetWidth;            // reinicia la animación
    recommendation.classList.add("invalid");
    error.classList.add("show");
    recommendation.focus();
  }
}

function showPopup(bool) {
  if (bool) {
    document.getElementById('popup').style.visibility = 'visible'
    document.body.classList.add('modal_open')
  } else {
    document.getElementById('popup').style.visibility = 'hidden'
    document.body.classList.remove('modal_open')
  }
}

/* ---------- Funciones auxiliares del formulario ---------- */
function getInitials(name) {
  var words = name.split(/\s+/).filter(Boolean);
  var letters = words.slice(0, 2).map(function (w) { return w.charAt(0).toUpperCase(); });
  return letters.join("") || "?";
}

function updateRecommendationCount() {
  var total = document.querySelectorAll("#all_recommendations .recommendation").length;
  document.getElementById("rec_count").textContent = total;
}

function updateCharCount() {
  var area = document.getElementById("new_recommendation");
  document.getElementById("char_count").textContent = area.value.length + " / " + area.maxLength;
}

/* ---------- Interfaz: se inicia cuando la página terminó de cargar ---------- */
document.addEventListener("DOMContentLoaded", function () {
  var reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  /* 1. Tema claro/oscuro guardado en el navegador */
  var root = document.documentElement;
  try {
    var saved = localStorage.getItem("tema");
    if (saved) root.setAttribute("data-theme", saved);
  } catch (e) { /* almacenamiento no disponible */ }
  document.getElementById("theme_toggle").addEventListener("click", function () {
    var next = root.getAttribute("data-theme") === "dark" ? "light" : "dark";
    root.setAttribute("data-theme", next);
    try { localStorage.setItem("tema", next); } catch (e) { }
  });

  /* 2. Menú para celulares */
  var menu = document.getElementById("menu");
  var menuToggle = document.getElementById("menu_toggle");
  menuToggle.addEventListener("click", function () {
    var open = menu.classList.toggle("open");
    menuToggle.setAttribute("aria-expanded", open);
  });
  menu.querySelectorAll("a").forEach(function (link) {
    link.addEventListener("click", function () { menu.classList.remove("open"); });
  });

  /* 3. Barra de navegación, barra de progreso y botón de inicio al desplazarse */
  var nav = document.getElementById("home");
  var progress = document.getElementById("progress");
  var homeButton = document.getElementById("iconbutton");
  function onScroll() {
    var y = window.scrollY;
    var max = document.documentElement.scrollHeight - window.innerHeight;
    progress.style.width = (max > 0 ? (y / max) * 100 : 0) + "%";
    nav.classList.toggle("scrolled", y > 20);
    homeButton.classList.toggle("visible", y > 400);
  }
  window.addEventListener("scroll", onScroll, { passive: true });
  onScroll();

  /* 4. Enlace activo según la sección visible */
  var links = document.querySelectorAll(".topmenu");
  var sectionObserver = new IntersectionObserver(function (entries) {
    entries.forEach(function (entry) {
      if (entry.isIntersecting) {
        links.forEach(function (l) {
          l.classList.toggle("active", l.getAttribute("href") === "#" + entry.target.id);
        });
      }
    });
  }, { rootMargin: "-45% 0px -50% 0px" });
  document.querySelectorAll("#about-me, #skills, #projects, #recommendations").forEach(function (s) {
    sectionObserver.observe(s);
  });

  /* 5. Aparición de elementos, barras de habilidad y contadores */
  var revealObserver = new IntersectionObserver(function (entries, obs) {
    entries.forEach(function (entry) {
      if (!entry.isIntersecting) return;
      var el = entry.target;
      el.classList.add("is-visible");
      el.querySelectorAll(".bar span").forEach(function (bar) {
        bar.style.width = bar.dataset.level + "%";
      });
      el.querySelectorAll(".stat_number").forEach(animateCounter);
      obs.unobserve(el);
    });
  }, { threshold: 0.15 });
  document.querySelectorAll(".reveal").forEach(function (el) { revealObserver.observe(el); });

  function animateCounter(el) {
    var target = parseInt(el.dataset.target, 10);
    var suffix = el.dataset.suffix || "";
    var start = null;
    var duration = reduceMotion ? 0 : 1400;
    function step(time) {
      if (start === null) start = time;
      var t = duration ? Math.min((time - start) / duration, 1) : 1;
      var eased = 1 - Math.pow(1 - t, 3);
      el.textContent = Math.round(target * eased) + suffix;
      if (t < 1) requestAnimationFrame(step);
    }
    requestAnimationFrame(step);
  }

  /* 6. Texto que se escribe solo */
  var roles = ["Desarrollador web", "Entusiasta de la IA y los datos", "Diseñador de redes", "Estudiante de Ingeniería de Sistemas"];
  var typed = document.getElementById("typed");
  var roleIndex = 0, charIndex = roles[0].length, deleting = true;
  function type() {
    var word = roles[roleIndex];
    typed.textContent = word.substring(0, charIndex);
    if (deleting) {
      charIndex--;
      if (charIndex < 0) { deleting = false; roleIndex = (roleIndex + 1) % roles.length; charIndex = 0; }
    } else {
      charIndex++;
      if (charIndex > roles[roleIndex].length) { deleting = true; setTimeout(type, 1800); return; }
    }
    setTimeout(type, deleting ? 40 : 85);
  }
  if (!reduceMotion) setTimeout(type, 2200);

  /* 7. Filtros de proyectos */
  var filterButtons = document.querySelectorAll(".filter");
  filterButtons.forEach(function (btn) {
    btn.addEventListener("click", function () {
      filterButtons.forEach(function (b) { b.classList.remove("active"); });
      btn.classList.add("active");
      var category = btn.dataset.filter;
      document.querySelectorAll(".project-card").forEach(function (card) {
        var show = category === "todos" || card.dataset.category === category;
        card.classList.toggle("hidden", !show);
      });
    });
  });

  /* 8. Efecto 3D al mover el cursor sobre las tarjetas */
  if (!reduceMotion) {
    document.querySelectorAll(".skill, .project-card").forEach(function (card) {
      card.addEventListener("mousemove", function (e) {
        var r = card.getBoundingClientRect();
        var x = (e.clientX - r.left) / r.width - 0.5;
        var y = (e.clientY - r.top) / r.height - 0.5;
        card.style.transform = "perspective(700px) rotateX(" + (-y * 8) + "deg) rotateY(" + (x * 8) + "deg) translateY(-4px)";
      });
      card.addEventListener("mouseleave", function () { card.style.transform = ""; });
    });
  }

  /* 9. Contador de caracteres, tecla Escape y clic fuera de la ventana */
  document.getElementById("new_recommendation").addEventListener("input", function () {
    updateCharCount();
    this.classList.remove("invalid");
    document.getElementById("error_msg").classList.remove("show");
  });
  document.addEventListener("keydown", function (e) { if (e.key === "Escape") showPopup(false); });
  document.getElementById("backdrop").addEventListener("click", function () { showPopup(false); });

  /* 10. Enlaces a #home: como la barra de navegación (#home) queda fija arriba,
         el navegador no se desplaza solo; se lleva la página al inicio con JavaScript */
  document.querySelectorAll('a[href="#home"]').forEach(function (link) {
    link.addEventListener("click", function (e) {
      e.preventDefault();
      window.scrollTo({ top: 0, behavior: reduceMotion ? "auto" : "smooth" });
    });
  });

  /* 11. Año actual en el pie de página */
  document.getElementById("year").textContent = new Date().getFullYear();

  /* 12. Fondo animado: red de partículas en el lienzo */
  var canvas = document.getElementById("network");
  var ctx = canvas.getContext("2d");
  var hero = document.getElementById("about-me");
  var points = [], mouse = { x: -9999, y: -9999 }, running = true;

  function resize() {
    var ratio = window.devicePixelRatio || 1;
    canvas.width = hero.offsetWidth * ratio;
    canvas.height = hero.offsetHeight * ratio;
    ctx.setTransform(ratio, 0, 0, ratio, 0, 0);
    var count = Math.min(90, Math.floor(hero.offsetWidth * hero.offsetHeight / 16000));
    points = [];
    for (var i = 0; i < count; i++) {
      points.push({
        x: Math.random() * hero.offsetWidth,
        y: Math.random() * hero.offsetHeight,
        vx: (Math.random() - 0.5) * 0.45,
        vy: (Math.random() - 0.5) * 0.45
      });
    }
  }

  function draw() {
    var w = hero.offsetWidth, h = hero.offsetHeight;
    ctx.clearRect(0, 0, w, h);
    var light = root.getAttribute("data-theme") === "light";
    var rgb = light ? "79, 70, 229" : "34, 211, 238";
    for (var i = 0; i < points.length; i++) {
      var p = points[i];
      if (!reduceMotion) { p.x += p.vx; p.y += p.vy; }
      if (p.x < 0 || p.x > w) p.vx *= -1;
      if (p.y < 0 || p.y > h) p.vy *= -1;
      // el cursor atrae suavemente a los puntos cercanos
      var dxm = mouse.x - p.x, dym = mouse.y - p.y, dm = Math.sqrt(dxm * dxm + dym * dym);
      if (dm < 160) { p.x += dxm * 0.004; p.y += dym * 0.004; }
      ctx.beginPath();
      ctx.arc(p.x, p.y, 1.8, 0, Math.PI * 2);
      ctx.fillStyle = "rgba(" + rgb + ", 0.8)";
      ctx.fill();
      for (var j = i + 1; j < points.length; j++) {
        var q = points[j], dx = p.x - q.x, dy = p.y - q.y, d = Math.sqrt(dx * dx + dy * dy);
        if (d < 130) {
          ctx.strokeStyle = "rgba(" + rgb + ", " + (0.22 * (1 - d / 130)) + ")";
          ctx.lineWidth = 1;
          ctx.beginPath(); ctx.moveTo(p.x, p.y); ctx.lineTo(q.x, q.y); ctx.stroke();
        }
      }
    }
    if (running) requestAnimationFrame(draw);
  }

  hero.addEventListener("mousemove", function (e) {
    var r = hero.getBoundingClientRect();
    mouse.x = e.clientX - r.left; mouse.y = e.clientY - r.top;
  });
  hero.addEventListener("mouseleave", function () { mouse.x = mouse.y = -9999; });
  // la animación se pausa cuando la portada no está en pantalla
  new IntersectionObserver(function (entries) {
    var visible = entries[0].isIntersecting;
    if (visible && !running) { running = true; requestAnimationFrame(draw); }
    running = visible;
  }).observe(hero);
  window.addEventListener("resize", resize);
  resize();
  requestAnimationFrame(draw);

  updateCharCount();
});
