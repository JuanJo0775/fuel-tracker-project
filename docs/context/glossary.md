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

## Gasto por kilómetro
Valores de los tanqueos que cierran intervalos válidos, divididos entre sus kilómetros. Estimación.
Avoid: consumo, rendimiento.
