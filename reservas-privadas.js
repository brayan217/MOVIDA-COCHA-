// =====================================================================
// RESERVAS PRIVADAS (archivo nuevo)
// Corrige que cualquiera (incluso sin sesión) vea todas las reservas.
// Reglas:
//  - Sin sesión: no se ve la lista de reservas.
//  - Usuario: solo ve las reservas que hizo él mismo.
//  - Dueño: ve sus propias reservas y las reservas de entrada a los
//    eventos que él publicó (para saber qué usuarios reservaron).
// No modifica eventos-reservas.js ni cuenta.js.
// =====================================================================

$(document).ready(function () {

  // Revisa si la sesión activa es de dueño
  function sesionEsDueno(sesion) {
    if (sesion === null) return false;
    if (sesion.rol === "dueno") return true;

    let usuarios = leerDatos(CLAVE_USUARIOS, []);
    for (let i = 0; i < usuarios.length; i++) {
      if (usuarios[i].correo === sesion.correo && usuarios[i].rol === "dueno") {
        return true;
      }
    }
    return false;
  }

  // Títulos de los eventos que publicó el dueño
  function titulosDeEventosDelDueno(sesion) {
    let eventos = leerDatos(CLAVE_EVENTOS, []);
    let titulos = [];

    for (let i = 0; i < eventos.length; i++) {
      let evento = eventos[i];
      if ((sesion.correo && evento.correoAutor === sesion.correo) ||
          (sesion.nombre && evento.autor === sesion.nombre)) {
        titulos.push(evento.titulo);
      }
    }

    return titulos;
  }

  // Decide si el usuario actual puede ver una reserva
  function puedeVerReserva(reserva, sesion, titulosEventos) {
    if (sesion === null) return false;

    // Reservas hechas por el propio usuario
    if (reserva.usuario === sesion.nombre) return true;
    if (reserva.correoUsuario && reserva.correoUsuario === sesion.correo) return true;

    // Reservas de entrada a eventos publicados por el dueño
    if (reserva.evento && titulosEventos.indexOf(reserva.evento) !== -1) return true;

    return false;
  }

  function filtrarReservas() {
    let lista = $("#listaReservas");
    if (lista.length === 0) return;

    let titulo = $("#listaReservas").prev("h3");
    if (titulo.length > 0 && titulo.attr("id") === undefined) {
      titulo.attr("id", "tituloMisReservas");
    }

    // Mensajes nuevos (se crean una sola vez)
    if ($("#avisoReservasInvitado").length === 0) {
      lista.after(
        '<p id="reservasSinResultados" class="vacio oculto"></p>' +
        '<div id="avisoReservasInvitado" class="avisoInvitado oculto">' +
          'Inicia sesión para ver tus reservas. ' +
          '<button type="button" class="boton btnIrLoginRapido" style="margin-left:8px;">Ingresar</button>' +
        '</div>'
      );
    }

    let sinResultados = $("#reservasSinResultados");
    let aviso = $("#avisoReservasInvitado");
    let sesion = leerDatos(CLAVE_SESION, null);

    // Invitado: no ve ninguna reserva
    if (sesion === null) {
      titulo.hide();
      lista.hide();
      sinResultados.hide();
      aviso.removeClass("oculto");
      return;
    }

    // Con sesión: solo sus reservas (y las de sus eventos si es dueño)
    aviso.addClass("oculto");
    titulo.show();
    lista.show();

    let titulosEventos = [];
    if (sesionEsDueno(sesion)) {
      titulosEventos = titulosDeEventosDelDueno(sesion);
    }

    let reservas = leerDatos(CLAVE_RESERVAS, []);
    let porId = {};
    for (let i = 0; i < reservas.length; i++) {
      porId[String(reservas[i].id)] = reservas[i];
    }

    let visibles = 0;

    lista.find(".tarjeta.reserva").each(function () {
      let tarjeta = $(this);
      let id = String(tarjeta.find(".btnCancelar").data("id"));
      let reserva = porId[id];

      if (reserva && puedeVerReserva(reserva, sesion, titulosEventos)) {
        tarjeta.show();
        visibles++;
      } else {
        tarjeta.hide();
      }
    });

    // Si hay reservas en el sistema pero ninguna es visible para este usuario
    let mensajeVacio = lista.children("p.vacio");
    if (visibles === 0 && mensajeVacio.length === 0) {
      sinResultados
        .text(sesionEsDueno(sesion)
          ? "No hay reservas para tus eventos ni reservas tuyas."
          : "Aún no tienes reservas.")
        .removeClass("oculto");
    } else {
      sinResultados.addClass("oculto");
    }
  }

  // Aplicar al cargar la página
  filtrarReservas();

  // Aplicar cada vez que eventos-reservas.js vuelve a dibujar la lista
  let lista = document.getElementById("listaReservas");
  if (lista) {
    let observador = new MutationObserver(filtrarReservas);
    observador.observe(lista, { childList: true });
  }

  // Aplicar al cambiar de sección y al iniciar/cerrar sesión
  $(document).on("click", ".btnMenu", function () {
    filtrarReservas();
  });

  $(document).on("click", "#btnIngresar", function () {
    setTimeout(filtrarReservas, 150);
  });

  $(document).on("click", "#btnCerrarSesion", function () {
    setTimeout(filtrarReservas, 150);
  });

});
