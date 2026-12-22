// =====================================================================
// USUARIO DUEÑO DE PRUEBA (archivo nuevo)
// Agrega al usuario "mingo" como dueño si todavía no existe.
// No modifica script.js ni cuenta.js.
// =====================================================================

$(document).ready(function () {

  let usuarios = leerDatos(CLAVE_USUARIOS, []);
  let existe = false;

  for (let i = 0; i < usuarios.length; i++) {
    if (usuarios[i].correo === "mingo@demo.bo" || usuarios[i].nombre === "mingo") {
      existe = true;
      break;
    }
  }

  if (!existe) {
    usuarios.push({
      nombre: "mingo",
      correo: "mingo@demo.bo",
      clave: "123456",
      rol: "dueno"
    });
    guardarDatos(CLAVE_USUARIOS, usuarios);
  }

});
