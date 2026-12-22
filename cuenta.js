function obtenerUsuarioActivo() {
  return leerDatos(CLAVE_SESION, null);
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

$(document).ready(function () {
  function actualizarPerfil() {
    let sesion = obtenerUsuarioActivo();

    if (sesion !== null) {
      $("#perfilNombre").text(sesion.nombre);
      $("#perfilCorreo").text(sesion.correo);
      $("#cajaLogin").hide();
      $("#cajaRegistrar").hide();
      $("#cajaPerfil").show();
      cargarHistorialUsuario();
    } else {
      $("#cajaLogin").show();
      $("#cajaRegistrar").show();
      $("#cajaPerfil").hide();
    }
  }

  actualizarPerfil();

  $("#btnIngresar").on("click", function () {
    setTimeout(actualizarPerfil, 100);
  });

  $(document).on("click", "#btnCerrarSesion", function () {
    setTimeout(actualizarPerfil, 100);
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
