// =====================================================================
// MOVIDA COCHA — EVENTOS Y RESERVAS (Brayan Mamani) — versión compacta
// HU-03, HU-06, HU-08, HU-09, HU-10
// =====================================================================
$(function () {

  const ESPACIOS = { Lounge: 300, "Mesa VIP": 200, "Mesa normal": 120, Barra: 80 };
  const DIAS = ["Domingo","Lunes","Martes","Miércoles","Jueves","Viernes","Sábado"];
  let filtro = { genero: "Todos", fecha: "Todas" };
  let flyerB64 = "";

  // --- SVGs ---
  const svg = inner => `<svg class="icono" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">${inner}</svg>`;
  const I_CAL = svg('<rect x="3" y="4" width="18" height="18" rx="2"/><line x1="16" y1="2" x2="16" y2="6"/><line x1="8" y1="2" x2="8" y2="6"/><line x1="3" y1="10" x2="21" y2="10"/>');
  const I_REL = svg('<circle cx="12" cy="12" r="9"/><polyline points="12 7 12 12 15 15"/>');
  const I_UBI = svg('<path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z"/><circle cx="12" cy="10" r="3"/>');
  const I_TIC = svg('<path d="M3 9a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2v2a2 2 0 0 0 0 4v2a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-2a2 2 0 0 0 0-4z"/>');

  const generoDe = e => e.genero || "Sin género";
  const titular = () => (leerDatos(CLAVE_SESION, null) || {}).nombre || "Invitado";

  // --- Código único MC-R-XXXX ---
  function codigo() {
    const lista = leerDatos(CLAVE_RESERVAS, []);
    let c;
    do {
      c = "MC-R-" + Array.from({length:4}, () =>
        "ABCDEFGHJKLMNPQRSTUVWXYZ0123456789"[Math.floor(Math.random()*34)]).join("");
    } while (lista.some(r => r.codigo === c));
    return c;
  }

  function fechaISO(e) {
    if (e.fechaISO) return e.fechaISO;
    const i = DIAS.indexOf((e.fecha || "").split(" ")[0]);
    const f = new Date();
    if (i < 0) return f.toISOString().slice(0,10);
    f.setDate(f.getDate() + (i - f.getDay() + 7) % 7);
    return f.toISOString().slice(0,10);
  }

  function guardarReserva(r) {
    const lista = leerDatos(CLAVE_RESERVAS, []);
    Object.assign(r, {
      id: Date.now(),
      codigo: codigo(),
      usuario: titular(),
      estado: "Confirmada",
      fechaRegistro: new Date().toLocaleString()
    });
    lista.unshift(r);
    guardarDatos(CLAVE_RESERVAS, lista);
    return r;
  }

  // --- Validación ---
  function validar(d) {
    const R = {
      nombre:   v => /^[A-Za-zÁÉÍÓÚáéíóúÑñÜü\s]{3,}$/.test((v||"").trim()) || "Nombre inválido.",
      correo:   v => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test((v||"").trim()) || "Correo inválido.",
      personas: v => (+v >= 2 && +v <= 20) || "Personas: 2 a 20.",
      req:      v => Boolean(v && String(v).trim()) || "Completa todos los campos."
    };
    for (const k in d) { const r = R[k](d[k]); if (r !== true) return r; }
    return true;
  }

  // --- Compresor de flyer a Base64 ---
  function comprimirFlyer(archivo, cb) {
    const fr = new FileReader();
    fr.onload = ev => {
      const img = new Image();
      img.onload = () => {
        const MAX = 800;
        let w = img.width, h = img.height;
        if (w > h && w > MAX) { h = Math.round(h*MAX/w); w = MAX; }
        else if (h >= w && h > MAX) { w = Math.round(w*MAX/h); h = MAX; }
        const cv = document.createElement("canvas");
        cv.width = w; cv.height = h;
        cv.getContext("2d").drawImage(img, 0, 0, w, h);
        cb(cv.toDataURL("image/jpeg", 0.7));
      };
      img.src = ev.target.result;
    };
    fr.readAsDataURL(archivo);
  }

  // --- Tarjeta de evento ---
  function tarjeta(e) {
    const flyer = e.flyer
      ? `<img src="${e.flyer}" alt="Flyer" style="width:100%;height:140px;object-fit:cover;border-radius:6px">`
      : `<div style="height:140px;border-radius:6px;background:linear-gradient(140deg,#ff2e88,#7c3aed,#150a25)"></div>`;
    return `<article class="tarjeta tarjetaEvento">
      <div class="cajaFlyer">${flyer}<span class="fechaFlyer">${e.fecha}</span></div>
      <div class="cuerpoEvento">
        <h3>${e.titulo}</h3>
        <p class="datoEvento">${I_UBI} ${e.local}${e.zona ? " · "+e.zona : ""}</p>
        <p class="datoEvento">${I_CAL} ${e.fecha} ${I_REL} ${e.hora||""} · ${generoDe(e)}</p>
        <p>Bs ${e.precio} · Organiza: ${e.autor || "Movida Cocha"}</p>
        <button type="button" class="boton btnReservarEvento"
          data-local="${e.local}" data-titulo="${e.titulo}">
          Reservar ${I_TIC}
        </button>
      </div>
    </article>`;
  }

  function mostrarEventosBase() {
    const hoy = new Date().toISOString().slice(0,10);
    const evs = leerDatos(CLAVE_EVENTOS, []).filter(e => {
      if (filtro.genero !== "Todos" && generoDe(e) !== filtro.genero) return false;
      if (filtro.fecha !== "Todas") {
        const d = Math.floor((new Date(fechaISO(e)) - new Date(hoy)) / 864e5);
        if (filtro.fecha === "hoy"    && d !== 0) return false;
        if (filtro.fecha === "semana" && (d < 0 || d > 7)) return false;
        if (filtro.fecha === "mes"    && (d < 0 || d > 30)) return false;
      }
      return true;
    });
    $("#listaEventos").html(evs.length ? evs.map(tarjeta).join("")
      : '<p class="vacio">No hay eventos con esos filtros.</p>');
    $("#contadorEventos").text("Eventos encontrados: " + evs.length);
  }

  function mostrarEventosInicio() {
    if (!$("#eventosInicio").length) return;
    const evs = leerDatos(CLAVE_EVENTOS, [])
      .slice().sort((a,b) => (b.creadoEn||0) - (a.creadoEn||0)).slice(0,4);
    $("#eventosInicio").html(evs.length ? evs.map(tarjeta).join("")
      : '<p class="vacio">Aún no hay eventos.</p>');
  }
  window.mostrarEventosBase = mostrarEventosBase;
  window.mostrarEventosInicio = mostrarEventosInicio;

  // --- Selects ---
  function llenarSelects() {
    const locales = leerDatos(CLAVE_LOCALES, []);
    const eventos = leerDatos(CLAVE_EVENTOS, []);
    const opt = a => '<option value="">Selecciona</option>' +
      a.map(x => `<option>${x}</option>`).join("");
    const oL = opt(locales.map(l => l.nombre));
    const oE = opt(eventos.map(e => e.titulo));
    $("#mesaLocal").html(oL);
    $("#eventoLocal").html(oL);
    $("#entradaEvento").html(oE);
  }

  // --- Reservas ---
  function mostrarReservas() {
    const rs = leerDatos(CLAVE_RESERVAS, []);
    $("#listaReservas").html(rs.length ? rs.map(r => {
      const det = r.tipo === "lounge"
        ? `Local: ${r.local} · ${r.fecha} ${r.hora||""} · ${r.personas} personas`
        : r.tipo === "consumo-minimo"
          ? `Espacio: ${r.espacio} · ${r.personas} personas · Consumo mín. Bs ${r.consumoMinimoTotal}`
          : `Evento: ${r.evento} · ${r.cantidad} entradas`;
      return `<div class="tarjeta reserva">
        <h3>${r.codigo}</h3>
        <p>${det}</p>
        <p>Titular: ${r.titular}</p>
        <p>Usuario: ${r.usuario}</p>
        <p>Estado: ${r.estado||"Confirmada"}</p>
        ${r.fechaRegistro ? `<p>Registrada: ${r.fechaRegistro}</p>` : ""}
        <button type="button" class="boton btnCancelar" data-id="${r.id}">Cancelar</button>
      </div>`;
    }).join("") : '<p class="vacio">Aún no tienes reservas.</p>');
  }

  // --- Modal comprobante ---
  function mostrarComprobante(r) {
    $("#compCodigo").text(r.codigo);
    let det = `<strong>Tipo:</strong> ${
      r.tipo==="lounge" ? "Lounge / Mesa"
      : r.tipo==="consumo-minimo" ? "Consumo mínimo" : "Entrada general"}<br>`;
    if (r.tipo==="lounge")
      det += `<strong>Local:</strong> ${r.local}<br><strong>Fecha:</strong> ${r.fecha} ${r.hora}<br><strong>Personas:</strong> ${r.personas}<br>`;
    else if (r.tipo==="entrada")
      det += `<strong>Evento:</strong> ${r.evento}<br><strong>Cantidad:</strong> ${r.cantidad}<br>`;
    else
      det += `<strong>Espacio:</strong> ${r.espacio}<br><strong>Personas:</strong> ${r.personas}<br><strong>Consumo mín.:</strong> Bs ${r.consumoMinimoTotal}<br>`;
    det += `<strong>Titular:</strong> ${r.titular}`;
    $("#compDetalle").html(det);
    $("#modalComprobante").fadeIn(200);
  }

  // --- Consumo mínimo ---
  function calcularConsumo() {
    const min = ESPACIOS[$("#consumoEspacio").val()] || 0;
    const per = parseInt($("#consumoPersonas").val(), 10) || 0;
    $("#consumoTotal").text("Consumo mínimo total: Bs " + min*per);
    return { min, per };
  }

  // --- Puente para Nestor ---
  window.abrirReservaParaLocal = function (nombreLocal) {
    $(".seccion").hide();
    $("#seccionReservas").fadeIn(200);
    $(".btnMenu").removeClass("activo");
    $("button[data-seccion='seccionReservas']").addClass("activo");
    $("#tabLounge").click();
    $("#mesaLocal").val(nombreLocal);
  };

  // --- Panel del Local (HU-08) ---
  function verificarCodigoPuerta() {
    const buscado = $("#inputCodigoVerificar").val().trim().toUpperCase();
    let reservas = leerDatos(CLAVE_RESERVAS, []);
    const idx = reservas.findIndex(r => (r.codigo||"").toUpperCase() === buscado);
    if (idx === -1) {
      $("#resultadoVerificacion").html('<span class="error">Código no encontrado.</span>');
      return;
    }
    reservas[idx].estado = "Verificada";
    guardarDatos(CLAVE_RESERVAS, reservas);
    const r = reservas[idx];
    $("#resultadoVerificacion").html(`<div class="tarjeta reserva">
      <h3>${r.codigo}</h3>
      <p>Titular: ${r.titular}</p>
      <p>Estado: <strong>Verificada</strong></p>
    </div>`);
    mostrarMensaje("Código verificado correctamente.");
    mostrarReservas();
  }

  // --- Delegación de eventos ---
  $(document)
    .on("click", ".chipGenero", function () {
      filtro.genero = $(this).data("genero");
      $(".chipGenero").removeClass("activo"); $(this).addClass("activo");
      mostrarEventosBase();
    })
    .on("change", "#filtroFechaEvento", function () {
      filtro.fecha = $(this).val(); mostrarEventosBase();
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
    .on("click", "#btnCerrarComprobante", () => $("#modalComprobante").fadeOut(200))
    .on("click", "#btnImprimirCodigo", () => window.print())
    .on("click", "#modalComprobante", function (e) {
      if (e.target === this) $(this).fadeOut(200);
    })
    .on("click", ".btnCancelar", function () {
      const id = $(this).data("id");
      let rs = leerDatos(CLAVE_RESERVAS, []);
      rs = rs.filter(r => r.id !== id);
      guardarDatos(CLAVE_RESERVAS, rs);
      mostrarMensaje("Reserva cancelada");
      mostrarReservas();
    })
    .on("click", ".btnReservarEvento", function () {
      const local = $(this).data("local");
      const titulo = $(this).data("titulo");
      $(".seccion").hide(); $("#seccionReservas").fadeIn(200);
      $(".btnMenu").removeClass("activo");
      $("button[data-seccion='seccionReservas']").addClass("activo");
      $("#tabEntrada").click();
      $("#entradaEvento").val(titulo);
      if (!$("#entradaEvento").val()) {
        $("#tabLounge").click(); $("#mesaLocal").val(local);
      }
    })
    .on("click", "#btnVerificarCodigo", verificarCodigoPuerta)
    .on("keypress", "#inputCodigoVerificar", function (e) {
      if (e.which === 13) { e.preventDefault(); verificarCodigoPuerta(); }
    })
    .on("click", "#btnImprimirLista", () => window.print())
    .on("change", "#eventoFlyer", function () {
      const archivo = this.files[0];
      if (!archivo) return;
      if (!archivo.type.startsWith("image/")) {
        $("#eventoError").text("El flyer debe ser una imagen.");
        return;
      }
      comprimirFlyer(archivo, base64 => {
        flyerB64 = base64;
        $("#vistaPreviaFlyer").attr("src", base64).show();
        $("#eventoError").text("");
      });
    });

  // --- Publicar evento (HU-09) ---
  $("#formPublicarEvento").on("submit", function (e) {
    e.preventDefault();
    $("#eventoError").text("");
    if (typeof exigirSesion === "function" && !exigirSesion("publicar un evento")) return;

    const titulo = $("#eventoTitulo").val().trim();
    const local = $("#eventoLocal").val();
    const fecha = $("#eventoFecha").val();
    const hora = $("#eventoHora").val();
    const genero = $("#eventoGenero").val();
    const precio = Number($("#eventoPrecio").val());
    const descripcion = $("#eventoDescripcion").val().trim();

    if (titulo.length < 4) return $("#eventoError").text("Título mínimo 4 letras.");
    if (!local || !fecha || !hora) return $("#eventoError").text("Completa local, fecha y hora.");
    if (isNaN(precio) || precio < 0) return $("#eventoError").text("Precio inválido.");
    if (!flyerB64) return $("#eventoError").text("El flyer es obligatorio.");

    const usuario = (typeof obtenerUsuarioActivo === "function") ? obtenerUsuarioActivo() : null;
    const nuevo = {
      id: Date.now(), titulo, local, zona: "",
      fecha: fecha + " " + hora, fechaISO: fecha, hora, genero,
      precio, descripcion, flyer: flyerB64,
      autor: usuario ? usuario.nombre : "Invitado",
      correoAutor: usuario ? usuario.correo : "",
      creadoEn: Date.now()
    };

    let evs = leerDatos(CLAVE_EVENTOS, []);
    evs.unshift(nuevo);
    guardarDatos(CLAVE_EVENTOS, evs);

    this.reset();
    flyerB64 = "";
    $("#vistaPreviaFlyer").hide().attr("src", "");
    llenarSelects();
    mostrarEventosBase();
    mostrarEventosInicio();
    mostrarMensaje("Evento publicado. Ya aparece en Inicio.");
  });

  // --- Submits de reserva ---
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
    const g = guardarReserva(r);
    mostrarMensaje("Reserva confirmada. Código: " + g.codigo);
    mostrarComprobante(g);
    this.reset(); mostrarReservas();
  });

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
    const g = guardarReserva(r);
    mostrarMensaje("Reserva confirmada. Código: " + g.codigo);
    mostrarComprobante(g);
    this.reset(); mostrarReservas();
  });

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
      espacio,
      consumoMinimoUnitario: min,
      consumoMinimoTotal: min * per
    };
    const g = guardarReserva(r);
    mostrarMensaje("Reserva " + g.codigo + " · Consumo mín. Bs " + r.consumoMinimoTotal);
    mostrarComprobante(g);
    this.reset(); calcularConsumo(); mostrarReservas();
  });

  // --- Inicio ---
  llenarSelects();
  mostrarEventosBase();
  mostrarEventosInicio();
  mostrarReservas();

});