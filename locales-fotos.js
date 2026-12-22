// =====================================================================
// FOTOS DE LOCALES (archivo nuevo)
// Pone la foto que le corresponde a cada tarjeta de local y completa
// la ventana "Ver local" con la foto completa y la información.
// No modifica script.js ni parche-busqueda.js.
// =====================================================================

$(document).ready(function () {

  // Foto que le corresponde a cada local (carpeta imagenes)
  let fotosLocales = {
    "Sónar Club": "imagenes/sonar club.png",
    "La Muela del Diablo": "imagenes/la muela del diablo.png",
    "Cielo Roto Rooftop": "imagenes/Cielo roto rooftop.png",
    "Karaoke Tanque": "imagenes/karaoke tanque.png"
  };

  // Poner la foto arriba de cada tarjeta de local
  function ponerFotosEnTarjetas() {
    // Buscar la foto guardada de cada local (foto subida por el dueño)
    let locales = leerDatos(CLAVE_LOCALES, []);
    let porNombre = {};
    for (let i = 0; i < locales.length; i++) {
      porNombre[locales[i].nombre] = locales[i];
    }

    $("#listaLocales .tarjeta.local").each(function () {
      let tarjeta = $(this);

      // Si la tarjeta ya tiene su foto, no se vuelve a poner
      if (tarjeta.find(".fotoLocal").length > 0) return;

      let nombre = tarjeta.find("h3").first().text().trim();
      let local = porNombre[nombre];
      let ruta = (local && local.foto) ? local.foto : fotosLocales[nombre];
      if (!ruta) return;

      tarjeta.addClass("conFoto");
      tarjeta.prepend(
        '<div class="fotoLocal">' +
          '<img src="' + ruta + '" alt="Foto de ' + nombre + '">' +
        '</div>'
      );
    });
  }

  // Aplicar al cargar y cuando los filtros vuelven a dibujar la lista
  ponerFotosEnTarjetas();

  let lista = document.getElementById("listaLocales");
  if (lista) {
    let observador = new MutationObserver(ponerFotosEnTarjetas);
    observador.observe(lista, { childList: true });
  }

  // Al hacer clic en "Ver local", completar la ventana con foto y datos
  $("#listaLocales").on("click", ".btnVerDetalle", function () {
    let idLocal = $(this).data("id");
    let locales = leerDatos(CLAVE_LOCALES, []);
    let local = null;

    for (let i = 0; i < locales.length; i++) {
      if (locales[i].id == idLocal) {
        local = locales[i];
        break;
      }
    }
    if (!local) return;

    // Crear una sola vez la foto y los datos extra dentro de la ventana
    if ($("#detalleFotoLocal").length === 0) {
      $(".modalCaja", "#modalDetalleLocal").prepend(
        '<img id="detalleFotoLocal" src="" alt="">'
      );
      $("#detalleOferta").after(
        '<p id="detalleDireccion"></p>' +
        '<p id="detalleCover"></p>' +
        '<p id="detalleHorario"></p>' +
        '<p id="detalleRating"></p>'
      );
    }

    let ruta = local.foto || fotosLocales[local.nombre] || "";
    $("#detalleFotoLocal")
      .attr("src", ruta)
      .attr("alt", local.nombre)
      .toggle(ruta !== "");

    $("#detalleDireccion").text("Dirección: " + (local.direccion || ""));
    $("#detalleCover").text("Cover: Bs " + local.cover);
    $("#detalleHorario").text("Horario: " + local.abre + ":00 a " + local.cierra + ":00");
    $("#detalleRating").text("Calificación: ★ " + local.rating);
  });

});
