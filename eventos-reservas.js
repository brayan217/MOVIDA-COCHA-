// =====================================================================
// MOVIDA COCHA — EVENTOS Y RESERVAS (Brayan Mamani)
// HU-03, HU-06, HU-08, HU-10
// =====================================================================
$(function () {

  const ESPACIOS = { Lounge: 300, "Mesa VIP": 200, "Mesa normal": 120, Barra: 80 };
  const DIAS = ["Domingo","Lunes","Martes","Miércoles","Jueves","Viernes","Sábado"];
  let filtro = { genero: "todos", fecha: "todas" };

  const generoDe = e => e.genero || "Sin género";
  const titular = () => (leerDatos(CLAVE_SESION, null) || {}).nombre || "Invitado";

  // HU-06: Código único MC-R-XXXX (verifica que no exista en CLAVE_RESERVAS)
  function codigo() {
    const lista = leerDatos(CLAVE_RESERVAS, []);
    const chars = "ABCDEFGHJKLMNPQRSTUVWXYZ0123456789";
    let c, repetido = true;
    while (repetido) {
      c = "MC-R-" + Array.from({ length: 4 }, () => chars[Math.floor(Math.random() * chars.length)]).join("");
      repetido = lista.some(r => r.codigo === c);
    }
    return c;
  }

  const fechaISO = e => {
    if (e.fechaISO) return e.fechaISO;
    const i = DIAS.indexOf((e.fecha || "").split(" ")[0]);
    const f = new Date();
    if (i < 0) return f.toISOString().slice(0, 10);
    f.setDate(f.getDate() + (i - f.getDay() + 7) % 7);
    return f.toISOString().slice(0, 10);
  };

  // HU-06: Guardado persistente en CLAVE_RESERVAS
  function guardarReserva(r) {
    const lista = leerDatos(CLAVE_RESERVAS, []);
    r.id = Date.now();
    r.codigo = codigo();
    r.usuario = titular();
    r.estado = "Pendiente";
    r.fechaRegistro = new Date().toLocaleString();
    lista.push(r);
    guardarDatos(CLAVE_RESERVAS, lista);
    return r;
  }

  // --- Validación simple ---
  function validar(datos) {
    const reglas = {
      nombre:   v => /^[A-Za-zÁÉÍÓÚáéíóúÑñÜü\s]{3,}$/.test((v || "").trim()) || "Nombre inválido.",
      correo:   v => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test((v || "").trim()) || "Correo inválido.",
      personas: v => (+v >= 2 && +v <= 20) || "Personas: 2 a 20.",
      req:      v => Boolean(v && String(v).trim()) || "Completa todos los campos."
    };
    for (const k in datos) { const r = reglas[k](datos[k]); if (r !== true) return r; }
    return true;
  }

  // --- Eventos ---
  function mostrarEventos() {
    const hoy = new Date().toISOString().slice(0, 10);
    const evs = leerDatos(CLAVE_EVENTOS, []).filter(e => {
      if (filtro.genero !== "todos" && generoDe(e) !== filtro.genero) return false;
      const d = Math.floor((new Date(fechaISO(e)) - new Date(hoy)) / 864e5);
      return filtro.fecha === "todas" ||
        (filtro.fecha === "hoy" && d === 0) ||
        (filtro.fecha === "semana" && d >= 0 && d <= 7) ||
        (filtro.fecha === "mes" && d >= 0 && d <= 30);
    });
    $("#listaEventos").html(evs.length ? evs.map(e => `
      <div class="tarjeta"><h3>${e.titulo}</h3><p>Local: ${e.local}</p>
      <p>${e.fecha} · Bs ${e.precio}</p><p class="genero">Género: ${generoDe(e)}</p></div>`
    ).join("") : '<p class="vacio">No hay eventos con esos filtros.</p>');
    $("#contadorEventos").text("Eventos encontrados: " + evs.length);
  }

  // --- Selects y reservas ---
  function llenarSelects() {
    const opt = a => '<option value="">Selecciona</option>' + a.map(x => `<option>${x}</option>`).join("");
    $("#mesaLocal").html(opt(leerDatos(CLAVE_LOCALES, []).map(l => l.nombre)));
    $("#entradaEvento").html(opt(leerDatos(CLAVE_EVENTOS, []).map(e => e.titulo)));
  }

  function mostrarReservas() {
    const rs = leerDatos(CLAVE_RESERVAS, []);
    $("#listaReservas").html(rs.length ? rs.map(r => {
      const det = r.tipo === "lounge"
        ? `Local: ${r.local} · ${r.fecha} ${r.hora} · ${r.personas} personas`
        : r.tipo === "consumo-minimo"
          ? `Espacio: ${r.espacio} · ${r.personas} personas · Consumo mín. total Bs ${r.consumoMinimoTotal}`
          : `Evento: ${r.evento} · ${r.cantidad} entradas`;
      return `<div class="tarjeta reserva">
        <h3>${r.codigo}</h3>
        <p>${det}</p>
        <p>Titular: ${r.titular}</p>
        <p>Usuario: ${r.usuario}</p>
        <p>Estado: ${r.estado || "Pendiente"}</p>
        ${r.fechaRegistro ? `<p>Registrada: ${r.fechaRegistro}</p>` : ""}
        <button class="btnCancelar" data-id="${r.id}">Cancelar reserva</button>
      </div>`;
    }).join("") : '<p class="vacio">Aún no tienes reservas.</p>');
  }

  // --- HU-06: Modal comprobante ---
  function mostrarComprobante(reserva) {
    $("#comprobanteCodigo").text(reserva.codigo);

    let detalle = `<p><strong>Tipo:</strong> ${
      reserva.tipo === "lounge" ? "Lounge / Mesa"
      : reserva.tipo === "consumo-minimo" ? "Consumo mínimo"
      : "Entrada general"
    }</p>`;

    if (reserva.tipo === "lounge") {
      detalle += `<p><strong>Local:</strong> ${reserva.local}</p>
                  <p><strong>Fecha:</strong> ${reserva.fecha} ${reserva.hora}</p>
                  <p><strong>Personas:</strong> ${reserva.personas}</p>`;
    } else if (reserva.tipo === "entrada") {
      detalle += `<p><strong>Evento:</strong> ${reserva.evento}</p>
                  <p><strong>Cantidad:</strong> ${reserva.cantidad}</p>`;
    } else {
      detalle += `<p><strong>Espacio:</strong> ${reserva.espacio}</p>
                  <p><strong>Personas:</strong> ${reserva.personas}</p>
                  <p><strong>Consumo mínimo:</strong> Bs ${reserva.consumoMinimoTotal}</p>`;
    }

    detalle += `<p><strong>Titular:</strong> ${reserva.titular}</p>
                <p><strong>Usuario:</strong> ${reserva.usuario}</p>
                <p><strong>Estado:</strong> ${reserva.estado || "Pendiente"}</p>`;

    $("#comprobanteDetalle").html(detalle);
    $("#modalComprobante").fadeIn(200);
  }

  // --- Consumo mínimo ---
  function calcularConsumo() {
    const min = ESPACIOS[$("#consumoEspacio").val()] || 0;
    const per = parseInt($("#consumoPersonas").val(), 10) || 0;
    $("#consumoTotal").text("Consumo mínimo total: Bs " + min * per);
    return { min, per };
  }

  // ================= HU-08: PANEL DEL LOCAL =================

  function buscarReservaPorCodigo(codigoTexto) {
    const codigoBuscado = (codigoTexto || "").trim().toUpperCase();
    const reservas = leerDatos(CLAVE_RESERVAS, []);
    return {
      reservas,
      reserva: reservas.find(r => (r.codigo || "").toUpperCase() === codigoBuscado)
    };
  }

  function cambiarEstadoReserva(id, nuevoEstado) {
    let reservas = leerDatos(CLAVE_RESERVAS, []);
    reservas = reservas.map(r => r.id === id ? Object.assign({}, r, { estado: nuevoEstado }) : r);
    guardarDatos(CLAVE_RESERVAS, reservas);
  }

  function mostrarResultadoVerificacion() {
    const texto = $("#codigoVerificar").val();
    const { reserva } = buscarReservaPorCodigo(texto);

    if (!reserva) {
      $("#resultadoVerificacion").html(
        '<p class="error">Código no encontrado en la base de reservas.</p>'
      );
      return;
    }

    const estado = reserva.estado || "Pendiente";
    const detalle = `
      <p><strong>Código:</strong> ${reserva.codigo}</p>
      <p><strong>Tipo:</strong> ${reserva.tipo === "lounge" ? "Lounge / Mesa" : reserva.tipo === "consumo-minimo" ? "Consumo mínimo" : "Entrada general"}</p>
      <p><strong>Titular:</strong> ${reserva.titular}</p>
      <p><strong>Usuario:</strong> ${reserva.usuario}</p>
      <p><strong>Estado:</strong> ${estado}</p>
    `;

    if (estado === "Verificada") {
      $("#resultadoVerificacion").html(`
        <div class="tarjeta reserva">
          <h3>${reserva.codigo}</h3>
          ${detalle}
          <p class="error">Esta reserva ya fue verificada en puerta.</p>
        </div>
      `);
      return;
    }

    if (estado === "Cancelada") {
      $("#resultadoVerificacion").html(`
        <div class="tarjeta reserva">
          <h3>${reserva.codigo}</h3>
          ${detalle}
          <p class="error">Esta reserva fue cancelada.</p>
        </div>
      `);
      return;
    }

    $("#resultadoVerificacion").html(`
      <div class="tarjeta reserva">
        <h3>${reserva.codigo}</h3>
        ${detalle}
        <button type="button" class="boton btnVerificarReserva" data-id="${reserva.id}">Marcar como Verificada</button>
        <button type="button" class="boton boton-secundario btnCancelarReservaPanel" data-id="${reserva.id}">Cancelar reserva</button>
      </div>
    `);
  }

  // ================= EVENTOS UI, MODAL Y DELEGACIÓN =================
  $(document)
    .on("click", ".chip", function () {
      filtro.genero = $(this).data("genero");
      $(".chip").removeClass("activo"); $(this).addClass("activo");
      mostrarEventos();
    })
    .on("change", "#filtroFechaEvento", function () {
      filtro.fecha = $(this).val(); mostrarEventos();
    })
    .on("click", ".pestana", function () {
      const t = $(this).data("tipo");
      $(".pestana").removeClass("activo"); $(this).addClass("activo");
      $("#formReservaMesa").toggleClass("oculto", t !== "lounge");
      $("#formReservaEntrada").toggleClass("oculto", t !== "entrada");
    })
    .on("change input", "#consumoEspacio, #consumoPersonas", calcularConsumo)
    .on("input change", "#formReservaConsumo input, #formReservaConsumo select",
      () => $("#consumoError").addClass("oculto").text(""))

    // --- HU-06: Modal comprobante ---
    .on("click", "#btnCerrarComprobante", function () {
      $("#modalComprobante").fadeOut(150);
    })
    .on("click", "#btnImprimirComprobante", function () {
      window.print();
    })
    .on("click", "#modalComprobante", function (e) {
      if (e.target === this) $(this).fadeOut(150);
    })

    // --- HU-06: Cancelar reserva (delegación) ---
    .on("click", ".btnCancelar", function () {
      const id = $(this).data("id");
      let reservas = leerDatos(CLAVE_RESERVAS, []);
      reservas = reservas.filter(r => r.id !== id);
      guardarDatos(CLAVE_RESERVAS, reservas);
      mostrarMensaje("Reserva cancelada");
      mostrarReservas();
    })

    // --- HU-08: Panel del Local ---
    .on("click", "#btnVerificarCodigo", function () {
      mostrarResultadoVerificacion();
    })
    .on("keypress", "#codigoVerificar", function (e) {
      if (e.which === 13) {
        e.preventDefault();
        mostrarResultadoVerificacion();
      }
    })
    .on("click", ".btnVerificarReserva", function () {
      const id = $(this).data("id");
      cambiarEstadoReserva(id, "Verificada");
      mostrarMensaje("Reserva marcada como Verificada");
      mostrarResultadoVerificacion();
      mostrarReservas();
    })
    .on("click", ".btnCancelarReservaPanel", function () {
      const id = $(this).data("id");
      cambiarEstadoReserva(id, "Cancelada");
      mostrarMensaje("Reserva cancelada");
      mostrarResultadoVerificacion();
      mostrarReservas();
    })
    .on("click", "#btnImprimirLista", function () {
      const reservas = leerDatos(CLAVE_RESERVAS, []);
      const filas = reservas.map(r => `
        <tr>
          <td>${r.codigo}</td>
          <td>${r.tipo === "lounge" ? "Lounge / Mesa" : r.tipo === "consumo-minimo" ? "Consumo mínimo" : "Entrada general"}</td>
          <td>${r.titular}</td>
          <td>${r.usuario || "Invitado"}</td>
          <td>${r.estado || "Pendiente"}</td>
        </tr>
      `).join("");

      const ventana = window.open("", "_blank");
      ventana.document.write(`
        <html>
          <head>
            <title>Lista de Reservas — Movida Cocha</title>
            <style>
              body { font-family: Arial, sans-serif; padding: 20px; }
              h1 { font-size: 18px; }
              table { width: 100%; border-collapse: collapse; margin-top: 12px; }
              th, td { border: 1px solid #333; padding: 6px 8px; font-size: 13px; text-align: left; }
              th { background: #eee; }
            </style>
          </head>
          <body>
            <h1>Movida Cocha — Lista de Reservas</h1>
            <p>Generada el ${new Date().toLocaleString()}</p>
            <table>
              <thead>
                <tr>
                  <th>Código</th>
                  <th>Tipo</th>
                  <th>Titular</th>
                  <th>Usuario</th>
                  <th>Estado</th>
                </tr>
              </thead>
              <tbody>
                ${filas || '<tr><td colspan="5">No hay reservas registradas.</td></tr>'}
              </tbody>
            </table>
          </body>
        </html>
      `);
      ventana.document.close();
      ventana.print();
    });

  // --- Submit Lounge / Mesa ---
  $("#formReservaMesa").on("submit", function (e) {
    e.preventDefault();
    const r = {
      tipo: "lounge",
      local: $("#mesaLocal").val(),
      fecha: $("#mesaFecha").val(),
      hora: $("#mesaHora").val(),
      personas: $("#mesaPersonas").val(),
      titular: $("#mesaNombre").val()
    };
    const ok = validar({ req: r.local && r.fecha && r.hora && r.titular, personas: r.personas });
    if (ok !== true) return mostrarMensaje(ok);
    const guardada = guardarReserva(r);
    mostrarMensaje("Reserva creada: " + guardada.codigo);
    mostrarComprobante(guardada);
    this.reset();
    mostrarReservas();
  });

  // --- Submit Entrada general ---
  $("#formReservaEntrada").on("submit", function (e) {
    e.preventDefault();
    const r = {
      tipo: "entrada",
      evento: $("#entradaEvento").val(),
      cantidad: $("#entradaCantidad").val(),
      titular: $("#entradaNombre").val()
    };
    const ok = validar({ req: r.evento && r.cantidad && r.titular });
    if (ok !== true) return mostrarMensaje(ok);
    const guardada = guardarReserva(r);
    mostrarMensaje("Reserva creada: " + guardada.codigo);
    mostrarComprobante(guardada);
    this.reset();
    mostrarReservas();
  });

  // --- Submit HU-03 (consumo mínimo) ---
  $("#formReservaConsumo").on("submit", function (e) {
    e.preventDefault();
    $("#consumoError").addClass("oculto").text("");

    const nombre = $("#consumoNombre").val(), correo = $("#consumoCorreo").val();
    const personas = $("#consumoPersonas").val(), espacio = $("#consumoEspacio").val();
    const ok = validar({ nombre, correo, personas, req: espacio });
    if (ok !== true) return $("#consumoError").text(ok).removeClass("oculto");

    const { min, per } = calcularConsumo();
    const r = {
      tipo: "consumo-minimo",
      titular: nombre.trim(),
      correo: correo.trim(),
      personas: per,
      espacio: espacio,
      consumoMinimoUnitario: min,
      consumoMinimoTotal: min * per
    };
    const guardada = guardarReserva(r);
    mostrarMensaje("Reserva " + guardada.codigo + " · Consumo mín. Bs " + r.consumoMinimoTotal);
    mostrarComprobante(guardada);
    this.reset();
    calcularConsumo();
    mostrarReservas();
  });

  // --- Inicio ---
  llenarSelects();
  mostrarEventos();
  mostrarReservas();

});