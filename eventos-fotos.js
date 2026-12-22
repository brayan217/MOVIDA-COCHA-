// =====================================================================
// FOTOS DE EVENTOS (archivo nuevo)
// Pone la imagen de la carpeta imagenes a los eventos iniciales que
// no tienen flyer: "Tech House All Night" y "Noche de Rock en Vivo".
// No modifica eventos-reservas.js ni script.js.
// =====================================================================

$(document).ready(function () {

  let fotosEventos = {
    "Tech House All Night": "imagenes/tech house all night.png",
    "Noche de Rock en Vivo": "imagenes/rock.png"
  };

  let eventos = leerDatos(CLAVE_EVENTOS, []);
  let cambio = false;

  for (let i = 0; i < eventos.length; i++) {
    let titulo = eventos[i].titulo;
    if (fotosEventos[titulo] && !eventos[i].flyer) {
      eventos[i].flyer = fotosEventos[titulo];
      cambio = true;
    }
  }

  if (cambio) {
    guardarDatos(CLAVE_EVENTOS, eventos);
  }

  // Volver a dibujar las tarjetas para que aparezca la imagen
  if (typeof window.mostrarEventosBase === "function") {
    window.mostrarEventosBase();
  }
  if (typeof window.mostrarEventosInicio === "function") {
    window.mostrarEventosInicio();
  }

});
