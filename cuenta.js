// 5 códigos previos asignados a dueños de discotecas (1 uso cada uno)
const CODIGOS_DUENO = [
  "MC-SONAR-01",
  "MC-KRONOS-02",
  "MC-BUNKER-03",
  "MC-TERRAZA-04",
  "MC-VIP-05"
];

function obtenerUsuarioActivo() {
  return leerDatos(CLAVE_SESION, null);
}

function esDueno() {
  let sesion = obtenerUsuarioActivo();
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

function exigirSesion(accionTexto) {
  let usuario = obtenerUsuarioActivo();

  if (usuario === null) {
    mostrarMensaje("Debes iniciar sesión para " + accionTexto);
    $(".btnMenu[data-seccion='seccionCuenta']").click();
    return false;
  }

  return true;
}

function exigirRolDueno(accionTexto) {
  if (!exigirSesion(accionTexto)) return false;

  if (!esDueno()) {
    mostrarMensaje("Solo dueños de discoteca registrados con código pueden " + accionTexto);
    return false;
  }

  return true;
}

$(document).ready(function () {
  function mostrarVistaLogin(idVista) {
    $(".vistaLogin").hide();
    $("#" + idVista).show();
    $("#codError").text("");
    $(".tabBtn").removeClass("activo");
    $('.tabBtn[data-vista="' + idVista + '"]').addClass("activo");

    if (idVista === "cajaCodigo") {
      $("#btnModoCodigo").text("Volver a iniciar sesión");
    } else {
      $("#btnModoCodigo").text("Ingresar por código");
    }
  }

  function prepararAvisosInvitado() {
    if ($("#avisoInvitadoMuro").length === 0) {
      $("#formResena").closest(".caja").before(
        '<div id="avisoInvitadoMuro" class="avisoInvitado oculto">' +
          'Inicia sesión para publicar una reseña en el muro. ' +
          '<button type="button" class="boton btnIrLoginRapido" style="margin-left:8px;">Ingresar</button>' +
        '</div>'
      );
    }

    if ($("#avisoInvitadoReservas").length === 0) {
      $("#seccionReservas .pestanas").before(
        '<div id="avisoInvitadoReservas" class="avisoInvitado oculto">' +
          'Inicia sesión para reservar una mesa o entrada. ' +
          '<button type="button" class="boton btnIrLoginRapido" style="margin-left:8px;">Ingresar</button>' +
        '</div>'
      );
    }
  }

  function actualizarPermisosVista() {
    let sesion = obtenerUsuarioActivo();
    let dueno = esDueno();

    prepararAvisosInvitado();

    // 1. Dejar comentario (Muro) y Reservas: ocultos para invitados, visibles con sesión
    if (sesion !== null) {
      $("#formResena").closest(".caja").show();
      $("#avisoInvitadoMuro").addClass("oculto");

      $("#seccionReservas .pestanas, #cajaConsumoMinimo").show();
      $("#formReservaMesa, #formReservaEntrada").css("display", "");
      $("#avisoInvitadoReservas").addClass("oculto");
    } else {
      $("#formResena").closest(".caja").hide();
      $("#avisoInvitadoMuro").removeClass("oculto");

      $("#seccionReservas .pestanas, #formReservaMesa, #formReservaEntrada, #cajaConsumoMinimo").hide();
      $("#avisoInvitadoReservas").removeClass("oculto");
    }

    // 2. Registrar evento y Panel del Local: SOLO para dueños registrados con código
    if (dueno) {
      $("#cajaPublicarEvento").show();
      $("#panelLocal").show();
      $("#accionesDueno").show();
    } else {
      $("#cajaPublicarEvento").hide();
      $("#panelLocal").hide();
      $("#accionesDueno").hide();
    }
  }

  function actualizarPerfil() {
    let sesion = obtenerUsuarioActivo();

    if (sesion !== null) {
      $("#perfilNombre").text(sesion.nombre);
      $("#perfilCorreo").text(sesion.correo);
      $("#tarjetaAcceso").hide();
      $("#cajaPerfil").show();

      if (esDueno()) {
        $("#perfilBadgeRol")
          .text("Dueño de discoteca")
          .removeClass("rolUsuario")
          .addClass("rolDueno");
      } else {
        $("#perfilBadgeRol")
          .text("Usuario")
          .removeClass("rolDueno")
          .addClass("rolUsuario");
      }

      cargarHistorialUsuario();
    } else {
      $("#tarjetaAcceso").show();
      $("#cajaPerfil").hide();
      mostrarVistaLogin("cajaLogin");
    }

    actualizarPermisosVista();
  }

  actualizarPerfil();

  // Pestañas Iniciar sesión / Crear cuenta
  $(".tabBtn").on("click", function () {
    mostrarVistaLogin($(this).data("vista"));
  });

  // Botón inferior "Ingresar por código"
  $("#btnModoCodigo").on("click", function () {
    if ($("#cajaCodigo").is(":visible")) {
      mostrarVistaLogin("cajaLogin");
    } else {
      mostrarVistaLogin("cajaCodigo");
    }
  });

  // Registro de dueño con uno de los 5 códigos previos
  $("#btnRegistrarCodigo").on("click", function () {
    let nombre = $("#codNombre").val().trim();
    let correo = $("#codCorreo").val().trim().toLowerCase();
    let clave = $("#codClave").val().trim();
    let codigo = $("#codAcceso").val().trim().toUpperCase();

    if (!nombre || !correo || !clave || !codigo) {
      $("#codError").text("Completa todos los campos.");
      return;
    }

    if (clave.length < 6) {
      $("#codError").text("La contraseña debe tener al menos 6 caracteres.");
      return;
    }

    if (CODIGOS_DUENO.indexOf(codigo) === -1) {
      $("#codError").text("Código inválido. No corresponde a un dueño autorizado.");
      return;
    }

    let usuarios = leerDatos(CLAVE_USUARIOS, []);

    for (let i = 0; i < usuarios.length; i++) {
      if (usuarios[i].correo === correo) {
        $("#codError").text("Ese correo ya está registrado.");
        return;
      }
      if (usuarios[i].codigoUsado === codigo) {
        $("#codError").text("Ese código ya fue utilizado por otra discoteca.");
        return;
      }
    }

    usuarios.push({
      nombre: nombre,
      correo: correo,
      clave: clave,
      rol: "dueno",
      codigoUsado: codigo
    });
    guardarDatos(CLAVE_USUARIOS, usuarios);

    // Iniciar sesión automáticamente como dueño
    guardarDatos(CLAVE_SESION, {
      nombre: nombre,
      correo: correo,
      rol: "dueno"
    });

    $("#infoUsuarioHeader").html(
      "Hola, " + nombre +
      ' <button type="button" id="btnCerrarSesion" class="boton">Cerrar sesión</button>'
    );

    $("#codNombre, #codCorreo, #codClave, #codAcceso").val("");
    $("#codError").text("");

    actualizarPerfil();
    mostrarMensaje("Registro de dueño exitoso. Ya puedes publicar eventos.");
  });

  // Accesos rápidos
  $("#btnIrPublicarEvento").on("click", function () {
    $(".btnMenu[data-seccion='seccionEventos']").click();
    $("#eventoTitulo").focus();
  });

  $("#btnIrPanelLocal").on("click", function () {
    $(".btnMenu[data-seccion='seccionReservas']").click();
    $("#inputCodigoVerificar").focus();
  });

  $(document).on("click", ".btnIrLoginRapido", function () {
    $(".btnMenu[data-seccion='seccionCuenta']").click();
  });

  // Actualizar vista al iniciar/cerrar sesión o cambiar de pestaña
  $("#btnIngresar").on("click", function () {
    setTimeout(actualizarPerfil, 100);
  });

  $(document).on("click", "#btnCerrarSesion", function () {
    setTimeout(actualizarPerfil, 100);
  });

  $(".btnMenu").on("click", function () {
    actualizarPermisosVista();
  });

  // --- DÍA 4: Historial Personal en Mi Cuenta ---
  function cargarHistorialUsuario() {
    let usuario = obtenerUsuarioActivo();
    if (usuario === null) return;

    // 1. Mis reservas
    let reservas = leerDatos(CLAVE_RESERVAS, []);
    let htmlReservas = "";

    for (let i = 0; i < reservas.length; i++) {
      let r = reservas[i];
      if (r.correo === usuario.correo || r.usuario === usuario.nombre) {
        let lugar = r.local || r.evento || r.espacio;
        let fecha = r.fecha || "Sin fecha";
        let estado = r.estado || "Confirmada";

        htmlReservas +=
          "<div class='tarjeta'>" +
            "<p><strong>Código:</strong> " + r.codigo + "</p>" +
            "<p><strong>Local:</strong> " + lugar + "</p>" +
            "<p><strong>Fecha:</strong> " + fecha + "</p>" +
            "<p><strong>Estado:</strong> " + estado + "</p>" +
          "</div>";
      }
    }

    if (htmlReservas === "") {
      htmlReservas = "<p>Aún no tienes reservas.</p>";
    }
    $("#historialReservas").html(htmlReservas);

    // 2. Mis reseñas publicadas
    let resenas = leerDatos(CLAVE_RESENAS, []);
    let htmlResenas = "";

    for (let i = 0; i < resenas.length; i++) {
      let r = resenas[i];
      if (r.correo === usuario.correo) {
        htmlResenas +=
          "<div class='tarjeta'>" +
            "<p><strong>Local:</strong> " + r.local + "</p>" +
            "<p><strong>Estrellas:</strong> " + r.calificacion + " / 5</p>" +
            "<p><strong>Comentario:</strong> " + r.comentario + "</p>" +
          "</div>";
      }
    }

    if (htmlResenas === "") {
      htmlResenas = "<p>Aún no publicaste reseñas.</p>";
    }
    $("#historialResenas").html(htmlResenas);
  }

  $(".btnMenu[data-seccion='seccionCuenta']").on("click", cargarHistorialUsuario);
});
