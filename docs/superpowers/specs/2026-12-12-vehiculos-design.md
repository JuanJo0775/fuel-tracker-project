# Varios vehículos

Aprobado el 2026-12-12. Nivel: riesgoso (cambia la base de producción).

## Intención

Llevar carro y moto (o varios) en la misma cuenta, cada uno con sus cifras, y archivar los que se
vendieron o ya no se usan sin perder su historial.

No es objetivo: comparar o sumar vehículos, compartirlos entre usuarios, ni avisar vencimientos.

## Enfoques

1. **Tabla `vehicles` y `tankings.vehicle_id` (elegido).** El historial se filtra por vehículo antes
   de calcular; las reglas del dominio no cambian.
2. Guardar nombre y placa en cada tanqueo: sin tabla nueva, pero no permite archivar ni renombrar sin
   reescribir registros.

## Datos

`vehicles`: tipo (`carro` o `moto`), nombre (1 a 40), placa, marca, modelo, año,
fecha de archivo y fechas de creación y cambio. Seguridad por filas igual que `tankings`.

- El formulario exige tipo, nombre y placa. Marca, modelo y año son opcionales.
- La placa se guarda en mayúsculas, sin espacios ni guiones (5 a 7 letras y números) y no se repite
  dentro de una cuenta. La base la admite vacía solo para el vehículo creado por la migración.
- Cada tanqueo pertenece a un vehículo de la misma cuenta (clave compuesta). No se puede borrar un
  vehículo con tanqueos.

## Migración y versiones viejas

- Cada cuenta con tanqueos recibe el vehículo «Mi vehículo» (carro, sin placa) con todos sus
  registros. Se completa desde Ajustes.
- Una app sin actualizar, o un envío que estaba en cola, no manda vehículo: un disparador asigna el
  más antiguo de la cuenta y lo crea si no hay ninguno. Con esa app vieja los vehículos se ven
  mezclados hasta actualizar.
- Primero se migra la base (compatible con la app publicada) y después se publica la app.
- Reversa: quitar disparador, columna y tabla; los tanqueos quedan como hoy.

## Comportamiento

- Sin vehículos: pantalla para agregar el primero.
- Uno activo: se entra directo, sin selector.
- Dos o más activos: sin elección previa se muestra «¿Qué vehículo?»; después se recuerda el último
  en ese dispositivo y se cambia desde la cabecera. Sin límite de cantidad.
- Registrar, historial, resumen, gráficas, avisos de kilometraje, importar y exportar usan solo el
  vehículo elegido. Registrar muestra siempre a cuál va.
- Al editar un tanqueo, con dos o más vehículos, se puede pasar a otro (corrige equivocaciones).
- Ajustes → Vehículos: agregar, editar, archivar, reactivar y eliminar (solo sin tanqueos).
- Un archivado no aparece en el selector. Desde Vehículos se abre su historial y resumen; no se le
  puede registrar ni importar hasta reactivarlo. Si no queda ninguno activo, se ofrece agregar o
  reactivar.
- Sin conexión: se registra contra la lista guardada en el dispositivo. Crear, editar, archivar y
  eliminar vehículos requiere conexión.
- El CSV exportado mantiene `Fecha;Kilometraje;Valor`; el nombre del archivo lleva la placa. El JSON
  agrega los datos del vehículo.
- Se importa CSV o JSON: el que exporta la app (con o sin datos de vehículo) o una lista de objetos
  con `fecha`, `kilometraje` y `valor`. Pasa por la misma revisión y entra al vehículo elegido; los
  datos del vehículo que traiga el archivo se ignoran.

## Constraints

Sin dependencias nuevas. Interfaz en español. Ningún dato real en el repositorio. La suite actual
sigue en verde.
