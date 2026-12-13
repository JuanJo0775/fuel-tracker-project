# Glossary

## Tanqueo
Un abastecimiento de combustible: fecha, odómetro y valor pagado. En código, `tanking`.
Avoid: recarga, carga, refuel.

## Odómetro
Kilometraje acumulado del vehículo al tanquear. En código, `odometer`.
Avoid: distancia (es otra cosa).

## Valor
Dinero pagado en un tanqueo, en COP. En código, `amount`.
Avoid: precio, costo.

## Intervalo
Tramo entre dos tanqueos consecutivos. Lo cierra el segundo, que determina su mes.
Es inválido si el odómetro disminuye; el que le sigue queda excluido.

## Distancia
Kilómetros de un intervalo válido.

## Por enviar
Tanqueo guardado en el dispositivo que aún no confirma el servidor. Se ve en el historial y no cuenta
en las cifras. Si el servidor lo rechaza, pasa a «requiere atención».
Avoid: pendiente de sincronizar, offline.

## Tramo excluido
Intervalo que no se cuenta porque sigue a uno inválido, hasta corregir el dato.

## Gasto por kilómetro
Valores de los tanqueos que cierran intervalos válidos, divididos entre sus kilómetros. Estimación.
Avoid: consumo, rendimiento.

## Vehículo
Carro o moto de la cuenta, con nombre y placa. Cada tanqueo es de uno. En código, `vehicle`.
Avoid: automóvil, auto.

## Archivado
Vehículo que ya no se usa: sale del selector y conserva su historial.
Avoid: eliminado, inactivo.
