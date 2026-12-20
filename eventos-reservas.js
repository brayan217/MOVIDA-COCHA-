$(function () {

  const ESPACIOS = { Lounge: 300, "Mesa VIP": 200, "Mesa normal": 120, Barra: 80 };
  const DIAS = ["Domingo","Lunes","Martes","Miércoles","Jueves","Viernes","Sábado"];
  let filtro = { genero: "todos", fecha: "todas" };

  const generoDe = e => e.genero || "Sin género";
  const titular = () => (leerDatos(CLAVE_SESION, null) || {}).nombre || "Invitado";
  const codigo = () => "MC-R-" + Array.from({length:4}, () => "ABCDEFGHJKLMNPQRSTUVWXYZ0123456789"[Math.floor(Math.random()*34)]).join("");

  const fechaISO = e => {
    if (e.fechaISO) return e.fechaISO;
    const i = DIAS.indexOf((e.fecha || "").split(" ")[0]);
    const f = new Date();
    if (i < 0) return f.toISOString().slice(0,10);
    f.setDate(f.getDate() + (i - f.getDay() + 7) % 7);
    return f.toISOString().slice(0,10);
  };

  function guardarReserva(r) {
    const lista = leerDatos(CLAVE_RESERVAS, []);
    r.id = lista.length + 1; r.codigo = codigo(); r.usuario = titular();
    lista.push(r); guardarDatos(CLAVE_RESERVAS, lista);
    return r;
  }

  // --- Validación simple ---
  function validar(datos) {
    const reglas = {
      nombre:   v => /^[A-Za-zÁÉÍÓÚáéíóúÑñÜü\s]{3,}$/.test((v||"").trim()) || "Nombre inválido.",
      correo:   v => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test((v||"").trim()) || "Correo inválido.",
      personas: v => (+v >= 2 && +v <= 20) || "Personas: 2 a 20.",
      req:      v => (v && String(v).trim()) || "Completa todos los campos."
    };
    for (const k in datos) { const r = reglas[k](datos[k]); if (r !== true) return r; }
    return true;
  }

  // --- Eventos ---
  function mostrarEventos() {
    const hoy = new Date().toISOString().slice(0,10);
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
      return `<div class="tarjeta reserva"><h3>${r.codigo}</h3><p>${det}</p><p>Titular: ${r.titular}</p></div>`;
    }).join("") : '<p class="vacio">Aún no tienes reservas.</p>');
  }

  // --- Consumo mínimo ---
  function calcularConsumo() {
    const min = ESPACIOS[$("#consumoEspacio").val()] || 0;
    const per = parseInt($("#consumoPersonas").val(), 10) || 0;
    $("#consumoTotal").text("Consumo mínimo total: Bs " + min * per);
    return { min, per };
  }

  // --- Eventos UI ---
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
      () => $("#consumoError").addClass("oculto").text(""));

  // --- Submit Lounge / Mesa ---
  $("#formReservaMesa").on("submit", function (e) {
    e.preventDefault();
    const r = { tipo:"lounge", local:$("#mesaLocal").val(), fecha:$("#mesaFecha").val(),
                hora:$("#mesaHora").val(), personas:$("#mesaPersonas").val(), titular:$("#mesaNombre").val() };
    const ok = validar({ req: r.local && r.fecha && r.hora && r.titular, personas: r.personas });
    if (ok !== true) return mostrarMensaje(ok);
    mostrarMensaje("Reserva creada: " + guardarReserva(r).codigo);
    this.reset(); mostrarReservas();
  });

  // --- Submit Entrada general ---
  $("#formReservaEntrada").on("submit", function (e) {
    e.preventDefault();
    const r = { tipo:"entrada", evento:$("#entradaEvento").val(),
                cantidad:$("#entradaCantidad").val(), titular:$("#entradaNombre").val() };
    const ok = validar({ req: r.evento && r.cantidad && r.titular });
    if (ok !== true) return mostrarMensaje(ok);
    mostrarMensaje("Reserva creada: " + guardarReserva(r).codigo);
    this.reset(); mostrarReservas();
  });

  // --- Submit HU-03 (consumo mínimo) ---
  $("#formReservaConsumo").on("submit", function (e) {
    e.preventDefault();
    const nombre = $("#consumoNombre").val(), correo = $("#consumoCorreo").val();
    const personas = $("#consumoPersonas").val(), espacio = $("#consumoEspacio").val();
    const ok = validar({ nombre, correo, personas, req: espacio });
    if (ok !== true) return $("#consumoError").text(ok).removeClass("oculto");

    const { min, per } = calcularConsumo();
    const r = { tipo:"consumo-minimo", titular:nombre.trim(), correo:correo.trim(),
                personas:per, espacio, consumoMinimoUnitario:min, consumoMinimoTotal:min * per };
    mostrarMensaje("Reserva " + guardarReserva(r).codigo + " · Consumo mín. Bs " + r.consumoMinimoTotal);
    this.reset(); calcularConsumo(); mostrarReservas();
  });

  // --- Inicio ---
  llenarSelects(); mostrarEventos(); mostrarReservas();
});