# Diseño visual

Fecha: 2026-11-30. Estado: aprobado por el usuario el 2026-11-30.

## Estilo

- **Odómetro** para escribir el kilometraje: rodillos claros u oscuros según el modo, con la unidad en
  el color elegido.
- **Recorrido** en el historial: un punto por tanqueo y un tramo con sus km. Línea discontinua si
  está por enviar; punteada y en color de alerta si es inválido o excluido, con su explicación.
- Navegación inferior: Resumen, Registrar (botón **+** central elevado) e Historial.
- Tipografía Barlow Semi Condensed, servida con la app para que funcione sin conexión.
- Iconos de Lucide (`lucide-react`). Sin emojis.

## Marca

Monograma «FT»: la F con trazo del color del texto y la T en el color elegido, cuyo pie termina en un
punto de recorrido, junto a «Fuel Tracker». Se usa en el acceso, en la navegación lateral y como icono
instalado (oscuro y azul). La aguja del medidor es un icono normal de la interfaz (kilometraje).

## Icono según el color

El icono de la pestaña sigue el color. El instalado toma el color elegido al instalar y se cambia
reinstalando (decisión del usuario).

## Personalización

- Color principal: azul (inicial), turquesa, verde, violeta, magenta o rojo. Sin amarillo.
- Modo: automático (inicial, sigue el del teléfono), claro u oscuro.
- Las alertas usan rojo; con el color rojo, lila.
- Contraste de texto de al menos 4,5:1 en las doce combinaciones.
- Se cambia en «Ajustes» (icono de engranaje), junto con instalar y cerrar sesión, y se aplica al
  instante.
- Se guarda en el dispositivo (`localStorage`): es una preferencia, no un dato (SDD RNF-01).

## Web en computador

Desde 900 px de ancho la navegación pasa a un lateral, el contenido se centra con un ancho cómodo
y el historial deja sus acciones y filtros a la vista. Se usa igual con teclado y ratón. No es la
vista del celular estirada.

## Accesibilidad y uso

Zonas táctiles de al menos 44 px, foco visible, el odómetro es un campo numérico real con etiqueta,
y se respeta la reducción de movimiento.

## Dependencias

`lucide-react` y la fuente mediante `@fontsource/barlow-semi-condensed`.

## Referencia

Maquetas desechables, fuera del repositorio.
