// =====================================================================
// PARCHE DE BÚSQUEDA DE LOCALES (archivo nuevo)
// No modifica script.js ni eventos-reservas.js.
// Restaura el filtro por texto y el botón "Ver local" cuando script.js
// vuelve a dibujar la lista de locales.
// =====================================================================

$(document).ready(function () {

  let aplicando = false;

  function aplicarBusqueda() {
    if (aplicando) return;

    let tarjetas = $("#listaLocales .tarjeta.local");
    if (tarjetas.length === 0) return;

    aplicando = true;

    try {
      let texto = ($("#buscarLocal").val() || "").trim().toLowerCase();
      let locales = leerDatos(CLAVE_LOCALES, []);
      let porNombre = {};

      for (let i = 0; i < locales.length; i++) {
        porNombre[locales[i].nombre] = locales[i];
      }

      let visibles = 0;

      tarjetas.each(function () {
        let tarjeta = $(this);
        let nombre = tarjeta.find("h3").first().text();
        let local = porNombre[nombre];

        // script.js quita el botón "Ver local" al filtrar; se vuelve a agregar
        if (local && tarjeta.find(".btnVerDetalle").length === 0) {
          tarjeta.append(
            '<button type="button" class="boton btnVerDetalle" data-id="' +
              local.id +
              '">Ver local</button>'
          );
        }

        let coincide = true;
        if (texto !== "") {
          let buscable = local
            ? (local.nombre + " " + local.tipo + " " + local.zona).toLowerCase()
            : tarjeta.text().toLowerCase();
          coincide = buscable.indexOf(texto) !== -1;
        }

        tarjeta.toggle(coincide);
        if (coincide) visibles++;
      });

      $("#contadorLocales").text("Locales encontrados: " + visibles);
      $("#sinLocales").toggle(visibles === 0);

    } finally {
      setTimeout(function () { aplicando = false; }, 0);
    }
  }

  // Aplicar cuando se escribe en el buscador de locales
  $(document).on("input keyup", "#buscarLocal", aplicarBusqueda);

  // Reaplicar cuando script.js redibuja la lista (chips, zona, orden, hero)
  let lista = document.getElementById("listaLocales");
  if (lista) {
    let observador = new MutationObserver(aplicarBusqueda);
    observador.observe(lista, { childList: true });
  }

  // Primera aplicación al cargar
  aplicarBusqueda();

});
