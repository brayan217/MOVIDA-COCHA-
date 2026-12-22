// =====================================================================
// EVENTOS PUBLICADOS EN INICIO (archivo nuevo)
// Agrega automáticamente a "Esta semana en la movida" los eventos que
// se publican desde la sección Eventos (guardados en mc_eventos).
// No modifica hero.js ni eventos-reservas.js.
// =====================================================================

$(document).ready(function () {

  let meses = ["ene", "feb", "mar", "abr", "may", "jun",
               "jul", "ago", "sep", "oct", "nov", "dic"];

  // Evita que textos con < o > rompan la tarjeta
  function escaparTexto(texto) {
    return String(texto === undefined || texto === null ? "" : texto)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
  }

  // Arma una tarjeta igual a las de "Esta semana en la movida"
  function tarjetaEventoInicio(evento) {
    let iso = evento.fechaISO || "";
    if (!/^\d{4}-\d{2}-\d{2}$/.test(iso)) return "";

    let partes = iso.split("-");
    let dia = parseInt(partes[2], 10);
    let mes = meses[parseInt(partes[1], 10) - 1] || "";

    let hora = evento.hora || "";
    let lugar = evento.local || "Local";
    if (evento.zona) lugar += " · " + evento.zona;
    let genero = evento.genero || "Sin género";

    return '<a class="event-card event-card--dinamico" href="#" data-evento-ir="seccionEventos">' +
      '<div class="event-date"><b>' + dia + '</b><span>' + mes + '</span></div>' +
      '<div class="event-info">' +
        '<span class="event-venue"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" aria-hidden="true"><path d="M12 21s7-5.5 7-11a7 7 0 1 0-14 0c0 5.5 7 11 7 11z"></path><circle cx="12" cy="10" r="2.5"></circle></svg>' +
          escaparTexto(lugar) +
        '</span>' +
        '<span class="event-title">' + escaparTexto(evento.titulo) + '</span>' +
        '<div class="event-meta">' +
          '<span><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" aria-hidden="true"><circle cx="12" cy="12" r="9"></circle><path d="M12 7v5l3 2"></path></svg>' +
            escaparTexto(hora) +
          '</span>' +
          '<span>' + escaparTexto(genero) + '</span>' +
          (evento.autor ? '<span>Organiza: ' + escaparTexto(evento.autor) + '</span>' : '') +
        '</div>' +
      '</div>' +
      '<div class="event-side">' +
        '<span class="badge-soft badge-soft--hot">Publicado</span>' +
        '<span class="event-price">Bs ' + escaparTexto(evento.precio) + '</span>' +
      '</div>' +
    '</a>';
  }

  // Pinta los eventos publicados al inicio de la grilla
  function mostrarEventosPublicadosEnInicio() {
    let grilla = $("#seccionInicio .events-grid").first();
    if (grilla.length === 0) return;

    grilla.find(".event-card--dinamico").remove();

    let eventos = [];
    try {
      eventos = leerDatos(CLAVE_EVENTOS, []);
    } catch (e) {
      eventos = [];
    }
    if (!Array.isArray(eventos)) eventos = [];

    let tarjetas = "";
    for (let i = 0; i < eventos.length; i++) {
      tarjetas += tarjetaEventoInicio(eventos[i]);
    }

    if (tarjetas !== "") {
      grilla.prepend(tarjetas);
    }
  }

  // Al hacer clic en una tarjeta dinámica, ir a la sección Eventos
  $(document).on("click", ".event-card--dinamico", function (e) {
    e.preventDefault();
    $(".btnMenu[data-seccion='seccionEventos']").click();
  });

  // Aplicar al cargar la página y cada vez que se vuelve a Inicio
  mostrarEventosPublicadosEnInicio();

  $(".btnMenu[data-seccion='seccionInicio']").on("click", mostrarEventosPublicadosEnInicio);

  // Aplicar apenas se publica un evento nuevo
  $("#formPublicarEvento").on("submit", function () {
    setTimeout(mostrarEventosPublicadosEnInicio, 150);
  });

  // Aplicar si el evento cambia en otra pestaña
  window.addEventListener("storage", function (ev) {
    if (ev.key === CLAVE_EVENTOS) {
      mostrarEventosPublicadosEnInicio();
    }
  });

});
