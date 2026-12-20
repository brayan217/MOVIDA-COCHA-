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
      $("#cajaPerfil").show();
    } else {
      $("#cajaLogin").show();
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

});
