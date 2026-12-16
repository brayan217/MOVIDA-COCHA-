// =====================================================================
// MOVIDA COCHA — MÓDULO EVENTOS Y RESERVAS
// Responsable: Brayan Mamani (Espacio de Trabajo 3)
// Depende de: script.js (leerDatos, guardarDatos, mostrarMensaje, CLAVEs)
// =====================================================================

$(document).ready(function () {

  // --- Estado de filtros de eventos ---
  let generoSeleccionado = "todos";
  let fechaSeleccionada = "todas";

  // Devuelve el género del evento o "Sin género" si no tiene
  function generoDeEvento(evento) {
    return evento.genero || "Sin género";
  }

  // Convierte "Viernes 23:00" a una fecha ISO aproximada (YYYY-MM-DD)
  // Si el evento ya tiene fechaISO, la usa directamente.
  function fechaISODeEvento(evento) {
    if (evento.fechaISO) return evento.fechaISO;

    let dias = ["Domingo","Lunes","Martes","Miércoles","Jueves","Viernes","Sábado"];
    let partes = (evento.fecha || "").split(" ");
    let indice = dias.indexOf(partes[0]);
    let hoy = new Date();
    if (indice === -1) return hoy.toISOString().slice(0, 10);

    let diferencia = (indice - hoy.getDay() + 7) % 7;
    let fecha = new Date(hoy);
    fecha.setDate(hoy.getDate() + diferencia);
    return fecha.toISOString().slice(0, 10);
  }

  // Aplica filtros de género y fecha sobre mc_eventos
  function eventosFiltrados() {
    let eventos = leerDatos(CLAVE_EVENTOS, []);
    let hoyISO = new Date().toISOString().slice(0, 10);

    return eventos.filter(function (evento) {
      if (generoSeleccionado !== "todos" && generoDeEvento(evento) !== generoSeleccionado) {
        return false;
      }

      if (fechaSeleccionada !== "todas") {
        let fechaEvento = new Date(fechaISODeEvento(evento));
        let diferenciaDias = Math.floor((fechaEvento - new Date(hoyISO)) / (1000 * 60 * 60 * 24));

        if (fechaSeleccionada === "hoy" && diferenciaDias !== 0) return false;
        if (fechaSeleccionada === "semana" && (diferenciaDias < 0 || diferenciaDias > 7)) return false;
        if (fechaSeleccionada === "mes" && (diferenciaDias < 0 || diferenciaDias > 30)) return false;
      }
      return true;
    });
  }

  // Dibuja los eventos filtrados en #listaEventos
  function mostrarEventosBase() {
    let eventos = eventosFiltrados();
    $("#listaEventos").empty();

    if (eventos.length === 0) {
      $("#listaEventos").append('<p class="vacio">No hay eventos con esos filtros.</p>');
    } else {
      for (let i = 0; i < eventos.length; i++) {
        let evento = eventos[i];
        let tarjeta = `
          <div class="tarjeta">
            <h3>${evento.titulo}</h3>
            <p>Local: ${evento.local}</p>
            <p>${evento.fecha} · Bs ${evento.precio}</p>
            <p class="genero">Género: ${generoDeEvento(evento)}</p>
          </div>
        `;
        $("#listaEventos").append(tarjeta);
      }
    }

    $("#contadorEventos").text("Eventos encontrados: " + eventos.length);
  }

  // Chips de género
  $("#chipsGenero").on("click", ".chip", function () {
    generoSeleccionado = $(this).data("genero");
    $("#chipsGenero .chip").removeClass("activo");
    $(this).addClass("activo");
    mostrarEventosBase();
  });

  // Filtro de fecha
  $("#filtroFechaEvento").on("change", function () {
    fechaSeleccionada = $(this).val();
    mostrarEventosBase();
  });

  mostrarEventosBase();


  // ------------------- RESERVAS (HU-03) -------------------

  // Llena los selects de locales y eventos
  function llenarSelectsReserva() {
    let locales = leerDatos(CLAVE_LOCALES, []);
    $("#mesaLocal").empty().append('<option value="">Selecciona un local</option>');
    for (let i = 0; i < locales.length; i++) {
      $("#mesaLocal").append(`<option value="${locales[i].nombre}">${locales[i].nombre}</option>`);
    }

    let eventos = leerDatos(CLAVE_EVENTOS, []);
    $("#entradaEvento").empty().append('<option value="">Selecciona un evento</option>');
    for (let i = 0; i < eventos.length; i++) {
      $("#entradaEvento").append(`<option value="${eventos[i].titulo}">${eventos[i].titulo}</option>`);
    }
  }

  // Genera un código único tipo MC-R-XXXX
  function generarCodigoReserva() {
    let caracteres = "ABCDEFGHJKLMNPQRSTUVWXYZ0123456789";
    let codigo = "MC-R-";
    for (let i = 0; i < 4; i++) {
      codigo += caracteres.charAt(Math.floor(Math.random() * caracteres.length));
    }
    return codigo;
  }

  // Devuelve el nombre del usuario logueado o "Invitado"
  function nombreTitularSesion() {
    let sesion = leerDatos(CLAVE_SESION, null);
    return sesion !== null ? sesion.nombre : "Invitado";
  }

  // Guarda una reserva nueva en mc_reservas
  function guardarReserva(reserva) {
    let reservas = leerDatos(CLAVE_RESERVAS, []);
    reserva.id = reservas.length + 1;
    reserva.codigo = generarCodigoReserva();
    reserva.usuario = nombreTitularSesion();
    reservas.push(reserva);
    guardarDatos(CLAVE_RESERVAS, reservas);
    return reserva;
  }

  // Dibuja las reservas en #listaReservas
  function mostrarReservas() {
    let reservas = leerDatos(CLAVE_RESERVAS, []);
    $("#listaReservas").empty();

    if (reservas.length === 0) {
      $("#listaReservas").append('<p class="vacio">Aún no tienes reservas.</p>');
      return;
    }

    for (let i = 0; i < reservas.length; i++) {
      let r = reservas[i];
      let detalle = r.tipo === "lounge"
        ? `Local: ${r.local} · ${r.fecha} ${r.hora} · ${r.personas} personas`
        : `Evento: ${r.evento} · ${r.cantidad} entradas`;

      let tarjeta = `
        <div class="tarjeta reserva">
          <h3>${r.codigo}</h3>
          <p>Tipo: ${r.tipo === "lounge" ? "Lounge / Mesa" : "Entrada general"}</p>
          <p>${detalle}</p>
          <p>Titular: ${r.titular}</p>
          <p>Usuario: ${r.usuario}</p>
        </div>
      `;
      $("#listaReservas").append(tarjeta);
    }
  }

  // Pestañas Lounge/Mesa vs Entrada general
  $(".pestana").on("click", function () {
    let tipo = $(this).data("tipo");
    $(".pestana").removeClass("activo");
    $(this).addClass("activo");

    if (tipo === "lounge") {
      $("#formReservaMesa").removeClass("oculto");
      $("#formReservaEntrada").addClass("oculto");
    } else {
      $("#formReservaMesa").addClass("oculto");
      $("#formReservaEntrada").removeClass("oculto");
    }
  });

  // Envío formulario Lounge/Mesa
  $("#formReservaMesa").on("submit", function (e) {
    e.preventDefault();

    let reserva = {
      tipo: "lounge",
      local: $("#mesaLocal").val(),
      fecha: $("#mesaFecha").val(),
      hora: $("#mesaHora").val(),
      personas: $("#mesaPersonas").val(),
      titular: $("#mesaNombre").val()
    };

    if (!reserva.local || !reserva.fecha || !reserva.hora || !reserva.personas || !reserva.titular) {
      mostrarMensaje("Completa todos los campos");
      return;
    }

    let guardada = guardarReserva(reserva);
    mostrarMensaje("Reserva creada: " + guardada.codigo);
    this.reset();
    mostrarReservas();
  });

  // Envío formulario Entrada general
  $("#formReservaEntrada").on("submit", function (e) {
    e.preventDefault();

    let reserva = {
      tipo: "entrada",
      evento: $("#entradaEvento").val(),
      cantidad: $("#entradaCantidad").val(),
      titular: $("#entradaNombre").val()
    };

    if (!reserva.evento || !reserva.cantidad || !reserva.titular) {
      mostrarMensaje("Completa todos los campos");
      return;
    }

    let guardada = guardarReserva(reserva);
    mostrarMensaje("Reserva creada: " + guardada.codigo);
    this.reset();
    mostrarReservas();
  });

  llenarSelectsReserva();
  mostrarReservas();

    // ================= HU-03: VALIDACIÓN Y CONSUMO MÍNIMO =================

  function nombreValido(nombre) {
    return /^[A-Za-zÁÉÍÓÚáéíóúÑñÜü\s]{3,}$/.test((nombre || "").trim());
  }

  function correoValido(correo) {
    return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test((correo || "").trim());
  }

  function personasValidas(personas) {
    let n = parseInt(personas, 10);
    return !isNaN(n) && n >= 2 && n <= 20;
  }

  function minimoDeEspacio(espacio) {
    let opcion = $("#consumoEspacio option[value='" + espacio + "']");
    let minimo = opcion.data("minimo");
    return minimo ? parseInt(minimo, 10) : 0;
  }

  function mostrarErrorConsumo(texto) {
    if (texto) {
      $("#consumoError").text(texto).removeClass("oculto");
    } else {
      $("#consumoError").text("").addClass("oculto");
    }
  }

  // Calcula consumo mínimo total = mínimo del espacio × personas
  function calcularConsumoTotal() {
    let espacio  = $("#consumoEspacio").val();
    let personas = parseInt($("#consumoPersonas").val(), 10) || 0;
    let minimo   = minimoDeEspacio(espacio);
    return minimo * personas;
  }

  // Actualiza el texto cada vez que cambia espacio o personas
  $("#consumoEspacio, #consumoPersonas").on("change input", function () {
    let total = calcularConsumoTotal();
    $("#consumoTotal").text("Consumo mínimo total: Bs " + total);
  });

  // Limpia error al corregir
  $("#formReservaConsumo").on("input change", "input, select", function () {
    mostrarErrorConsumo("");
  });

  // Envío del formulario HU-03
  $("#formReservaConsumo").on("submit", function (e) {
    e.preventDefault();
    mostrarErrorConsumo("");

    let nombre   = $("#consumoNombre").val();
    let correo   = $("#consumoCorreo").val();
    let personas = $("#consumoPersonas").val();
    let espacio  = $("#consumoEspacio").val();

    if (!nombreValido(nombre)) {
      mostrarErrorConsumo("Ingresa un nombre válido (mínimo 3 letras, solo letras y espacios).");
      return;
    }
    if (!correoValido(correo)) {
      mostrarErrorConsumo("Ingresa un correo válido (ejemplo: nombre@correo.com).");
      return;
    }
    if (!personasValidas(personas)) {
      mostrarErrorConsumo("El número de personas debe estar entre 2 y 20.");
      return;
    }
    if (!espacio) {
      mostrarErrorConsumo("Selecciona un espacio.");
      return;
    }

    let minimo = minimoDeEspacio(espacio);
    let total  = minimo * parseInt(personas, 10);

    let reserva = {
      tipo: "consumo-minimo",
      titular: nombre.trim(),
      correo: correo.trim(),
      personas: parseInt(personas, 10),
      espacio: espacio,
      consumoMinimoUnitario: minimo,
      consumoMinimoTotal: total
    };

    let guardada = guardarReserva(reserva);
    mostrarMensaje("Reserva " + guardada.codigo + " · Consumo mín. total Bs " + total);
    this.reset();
    $("#consumoTotal").text("Consumo mínimo total: Bs 0");
    mostrarReservas();
  });

});