// =====================================================================
// HERO DE INICIO (rediseño) — archivo aparte
// No modifica script.js ni eventos-reservas.js.
// Usa los IDs y handlers que ya existen en script.js (Nestor Maraza).
// =====================================================================

$(document).ready(function () {

  // Reloj del badge "en vivo" del hero (misma hora que #relojHeader)
  function actualizarRelojInicio() {
    let ahora = new Date();
    let horas = ahora.getHours();
    let minutos = ahora.getMinutes();
    if (horas < 10) horas = "0" + horas;
    if (minutos < 10) minutos = "0" + minutos;
    $("#relojInicio").text(horas + ":" + minutos);
  }
  actualizarRelojInicio();
  setInterval(actualizarRelojInicio, 30000);

  // Estadísticas del hero y local mejor valorado (desde localStorage)
  function pintarHero() {
    let locales = [];
    let eventos = [];
    let reservas = [];
    try {
      locales = leerDatos("mc_locales", []);
      eventos = leerDatos("mc_eventos", []);
      reservas = leerDatos("mc_reservas", []);
    } catch (e) {
      locales = [];
      eventos = [];
      reservas = [];
    }
    if (!Array.isArray(locales)) locales = [];
    if (!Array.isArray(eventos)) eventos = [];
    if (!Array.isArray(reservas)) reservas = [];

    $("#statLocales").text(locales.length);
    $("#statEventos").text(eventos.length);
    $("#statReservas").text(reservas.length);

    if (locales.length > 0) {
      let mejor = locales[0];
      for (let i = 1; i < locales.length; i++) {
        if ((Number(locales[i].rating) || 0) > (Number(mejor.rating) || 0)) {
          mejor = locales[i];
        }
      }
      let nombre = String(mejor.nombre || "Local");
      let partes = nombre.split(" ");
      let iniciales = "";
      if (partes[0]) iniciales += partes[0].charAt(0);
      if (partes[1]) iniciales += partes[1].charAt(0);
      iniciales = iniciales.toUpperCase() || "MC";

      $("#heroIniciales").text(iniciales);
      $("#heroLocalNombre").text(nombre);
      $("#heroLocalRating").text("★ " + (Number(mejor.rating) || 0).toFixed(1) + " · " + (mejor.zona || "Cochabamba"));
    }
  }
  pintarHero();
  window.pintarHero = pintarHero;

  // Al volver a Inicio, refrescar las estadísticas
  $(".btnMenu[data-seccion='seccionInicio']").on("click", pintarHero);

  // Buscar desde el hero usando los filtros reales de la sección Locales
  function buscarDesdeHero() {
    let texto = $("#buscarRapido").val().trim();
    let zona = $("#heroZona").val() || "Todas";
    let tipo = $("#heroTipo").val() || "Todos";

    $("#buscarLocal").val(texto);
    $("#filtroZona").val(zona);

    // El chip dispara el handler de Nestor: actualiza tipoSeleccionado y filtra
    let chip = $(".chipTipo[data-tipo='" + tipo + "']");
    if (chip.length > 0) {
      chip.trigger("click");
    } else {
      $(".chipTipo[data-tipo='Todos']").trigger("click");
    }

    $(".seccion").hide();
    $("#seccionLocales").fadeIn(200);
    $(".btnMenu").removeClass("activo");
    $("button[data-seccion='seccionLocales']").addClass("activo");
  }

  // Enviar con botón o con Enter
  $("#heroForm").on("submit", function (e) {
    e.preventDefault();
    buscarDesdeHero();
  });

  // Botones de tendencias (zona o tipo)
  $(".hero-tag").on("click", function () {
    let zona = $(this).data("zona");
    let tipo = $(this).data("tipo");
    $("#heroZona").val(zona ? zona : "Todas");
    $("#heroTipo").val(tipo ? tipo : "Todos");
    buscarDesdeHero();
  });

  // Tarjetas de tipos de locales (sección debajo del hero)
  $(".type-card").on("click", function () {
    let tipo = $(this).data("tipo") || "Todos";
    let chip = $(".chipTipo[data-tipo='" + tipo + "']");
    if (chip.length > 0) {
      chip.trigger("click");
    } else {
      $(".chipTipo[data-tipo='Todos']").trigger("click");
    }

    $(".seccion").hide();
    $("#seccionLocales").fadeIn(200);
    $(".btnMenu").removeClass("activo");
    $("button[data-seccion='seccionLocales']").addClass("activo");
  });

  // Navegación de enlaces internos del inicio (ej. "Ver toda la agenda")
  $("[data-ir-seccion]").on("click", function (e) {
    e.preventDefault();
    let idSeccion = $(this).data("ir-seccion");
    $(".seccion").hide();
    $("#" + idSeccion).fadeIn(200);
    $(".btnMenu").removeClass("activo");
    $("button[data-seccion='" + idSeccion + "']").addClass("activo");
  });

});
