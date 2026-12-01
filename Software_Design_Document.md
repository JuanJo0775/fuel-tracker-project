> **Nota (2026-12-01):** este documento es la especificación inicial. Las decisiones posteriores están
> en `docs/README.md`, `docs/adr/` y `docs/superpowers/specs/`; si se contradicen, mandan esas. El
> repositorio se llama `fuel-tracker-project`.

# Software Design Document (SDD)
# Fuel Tracker

**Nombre del proyecto:** Fuel Tracker  
**Nombre del repositorio:** `fuel-tracker-project`  
**Tipo de aplicación:** Aplicación web personal para el control de gastos de combustible y seguimiento del kilometraje de un vehículo.  
**Estado:** Especificación inicial de diseño y desarrollo.  
**Idioma de la interfaz:** Español.  
**Moneda:** Peso colombiano (COP).

---

# 1. Introducción

## 1.1. Propósito del documento

Este documento define los requisitos funcionales y no funcionales, la arquitectura, las tecnologías, el modelo de datos, las decisiones de diseño, las reglas de negocio, los criterios de seguridad y la estrategia de pruebas para desarrollar Fuel Tracker.

Su propósito es servir como referencia técnica durante todo el ciclo de desarrollo, evitando decisiones improvisadas, inconsistencias arquitectónicas y funcionalidades innecesarias.

El documento debe orientar la implementación y permitir verificar que el resultado final cumpla con lo establecido.

## 1.2. Descripción general

Fuel Tracker es una aplicación web personal que permite registrar y consultar los gastos asociados al abastecimiento de combustible de un vehículo.

La aplicación debe permitir almacenar información histórica de los tanqueos, consultar su evolución y obtener indicadores relacionados con el dinero invertido y los kilómetros recorridos.

El usuario ya dispone de registros históricos que contienen principalmente:

- Fecha del tanqueo.
- Kilometraje acumulado del vehículo según el odómetro.
- Dinero pagado por el combustible.

Estos registros deben poder incorporarse a la aplicación sin perder su información original.

La aplicación debe permitir continuar agregando nuevos registros durante el tiempo, manteniendo un historial persistente y accesible desde diferentes dispositivos.

## 1.3. Objetivos

- Centralizar el historial de tanqueos.
- Registrar nuevos abastecimientos de combustible.
- Consultar gastos históricos y mensuales.
- Conocer la evolución del kilometraje.
- Calcular indicadores aproximados de gasto por kilómetro.
- Visualizar estadísticas mediante gráficos sencillos.
- Consultar la misma información desde celular y computador.
- Importar registros históricos y exportar respaldos.
- Mantener una implementación sencilla, segura, mantenible y extensible.

## 1.4. Alcance

La aplicación estará enfocada exclusivamente en el control personal de combustible.

No se pretende desarrollar un sistema de gestión de flotas, una plataforma comercial, un sistema contable ni una aplicación administrativa compleja.

El alcance inicial contempla un único usuario propietario, con posibilidad técnica de admitir más usuarios en el futuro sin tener que rediseñar completamente la persistencia.

---

# 2. Requisitos funcionales

## RF-01. Autenticación

La aplicación debe disponer de un mecanismo de autenticación para proteger el acceso a los registros.

Características:

- Inicio de sesión mediante correo electrónico y contraseña.
- Cierre de sesión.
- Persistencia de sesión utilizando los mecanismos oficiales de Supabase Auth.
- Recuperación de contraseña.
- Redirección adecuada cuando el usuario no está autenticado.
- Protección de las secciones privadas.
- No debe existir un formulario de registro público.
- No debe existir una interfaz de administración de usuarios.

La creación inicial de la cuenta se realizará manualmente desde el panel de Supabase. Si en el futuro se necesita otro usuario, se podrá provisionar de manera controlada desde el entorno administrativo.

No se debe desarrollar un sistema de autenticación propio.

## RF-02. Registro de tanqueos

Debe existir un formulario para registrar un nuevo abastecimiento.

Campos:

- Fecha del tanqueo.
- Kilometraje acumulado del odómetro.
- Valor pagado en COP.

Comportamiento:

- Validar que todos los campos obligatorios estén completos.
- Validar que el kilometraje sea un entero no negativo.
- Validar que el importe sea mayor que cero.
- Evitar envíos duplicados por doble clic.
- Mostrar estados de guardado, éxito y error.
- Permitir limpiar el formulario.
- Mostrar mensajes de validación comprensibles.
- Actualizar el historial y las estadísticas después de guardar correctamente.

La fecha debe permitir registrar también tanqueos anteriores, no solamente la fecha actual.

El sistema no debe modificar ni inventar información introducida por el usuario.

## RF-03. Dashboard o resumen general

La pantalla principal debe presentar una visión general del historial.

Indicadores históricos:

- Gasto total acumulado.
- Cantidad total de tanqueos.
- Kilometraje inicial registrado.
- Kilometraje actual registrado.
- Kilómetros recorridos según los intervalos válidos.
- Gasto promedio por tanqueo.
- Gasto promedio mensual.
- Promedio mensual de kilómetros recorridos.
- Gasto aproximado por kilómetro.

Indicadores del mes actual:

- Gasto del mes.
- Cantidad de tanqueos.
- Kilómetros recorridos.
- Gasto promedio por tanqueo.
- Gasto aproximado por kilómetro, cuando existan datos suficientes.

Los indicadores deben actualizarse automáticamente cuando se agreguen, editen o eliminen registros.

No deben mostrarse valores engañosos cuando no haya información suficiente para calcularlos.

## RF-04. Análisis mensual

Debe existir una sección para consultar el comportamiento de los gastos y recorridos por mes.

Información:

- Gasto mensual.
- Cantidad de tanqueos.
- Promedio de gasto por tanqueo.
- Kilómetros recorridos.
- Gasto aproximado por kilómetro.
- Promedio de kilómetros por día, cuando existan datos suficientes.
- Comparación con el mes anterior.

Debe existir un selector de mes y año para consultar períodos anteriores.

Las comparaciones deben mostrar variaciones absolutas y porcentuales cuando sean matemáticamente válidas.

No se deben comparar valores inexistentes como si fueran cero.

Los meses sin actividad no deben generar promedios artificiales ni mostrarse como meses en los que se recorrieron cero kilómetros.

## RF-05. Historial

Debe existir una sección para consultar todos los tanqueos registrados.

Columnas:

- Fecha.
- Kilometraje.
- Valor pagado.
- Kilómetros recorridos desde el tanqueo anterior.
- Acciones.

Características:

- Orden cronológico.
- Filtro por año.
- Filtro por mes.
- Edición de registros.
- Eliminación con confirmación.
- Actualización automática de estadísticas después de modificar información.
- Presentación adecuada en pantallas pequeñas.

Cuando se modifique o elimine un registro histórico, se deben recalcular los intervalos de kilometraje y las estadísticas que dependan de él.

## RF-06. Gráficos

La aplicación debe disponer de gráficos sencillos que faciliten la interpretación de los datos.

Gráficos previstos:

1. **Gastos mensuales:** barras que representen el importe gastado en cada mes.
2. **Kilómetros recorridos por mes:** gráfico de barras o combinación de barras y líneas.
3. **Evolución del gasto:** gráfico de líneas que permita observar cambios a través del tiempo.

Requisitos:

- Etiquetas comprensibles.
- Tooltips con valores detallados.
- Formato monetario COP.
- Adaptación a dispositivos móviles.
- Tratamiento correcto de períodos sin datos.
- No mostrar distancias inventadas ni unir períodos de manera engañosa.

No se deben agregar gráficos que no aporten información relevante.

## RF-07. Importación de datos

La aplicación debe permitir importar registros históricos desde archivos CSV.

Columnas esperadas:

- Fecha.
- Kilometraje.
- Valor.

La importación debe contemplar:

- Selección de archivo.
- Lectura y validación de columnas.
- Posibilidad de asignar columnas cuando los encabezados sean diferentes.
- Vista previa de los registros.
- Validación de fechas, kilometrajes e importes.
- Detección de posibles duplicados.
- Identificación de registros aceptados y rechazados.
- Explicación de los errores encontrados.
- Confirmación antes de realizar la importación.

La importación debe evitar insertar registros duplicados accidentalmente.

Los registros rechazados no deben alterar los registros existentes.

La importación debe realizarse mediante una operación controlada y, en lo posible, atómica: no dejar una importación parcialmente aplicada sin informar claramente al usuario.

No se deben eliminar ni reemplazar registros existentes de manera automática.

## RF-08. Exportación

Debe ser posible exportar el historial en:

- CSV.
- JSON.

La exportación debe incluir los datos originales de cada tanqueo.

Los archivos deben utilizar nombres descriptivos y conservar formatos compatibles con hojas de cálculo.

La exportación debe ejecutarse desde el navegador utilizando los datos obtenidos de Supabase.

---

# 3. Requisitos no funcionales

## RNF-01. Persistencia

Los registros deben almacenarse en una base de datos centralizada.

No se deben utilizar mecanismos de almacenamiento local del navegador como fuente principal de información.

Los datos deben mantenerse disponibles después de:

- Cerrar el navegador.
- Cerrar sesión.
- Cambiar de dispositivo.
- Reinstalar o actualizar la aplicación.
- Realizar un nuevo despliegue en GitHub Pages.

## RNF-02. Accesibilidad y compatibilidad

La aplicación debe funcionar en:

- Navegadores modernos de escritorio.
- Navegadores móviles Android.
- Navegadores móviles iOS.

La interfaz debe ser responsive y priorizar la experiencia móvil.

## RNF-03. Rendimiento

- Evitar dependencias innecesarias.
- Evitar consultas repetitivas a Supabase.
- Evitar cálculos duplicados.
- Evitar renderizados innecesarios.
- Cargar los datos de forma eficiente.
- Mantener una interfaz fluida incluso cuando aumente el historial.

No se necesita una estrategia de optimización prematura ni una infraestructura compleja.

## RNF-04. Mantenibilidad

El código debe estar organizado por responsabilidades.

La interfaz, las reglas de negocio, el acceso a datos y las funciones de cálculo deben mantenerse separados.

Se deben utilizar nombres claros, funciones pequeñas y componentes reutilizables cuando exista una razón real para ello.

## RNF-05. Seguridad

- Aplicar Row Level Security (RLS) en Supabase.
- Validar los datos tanto en frontend como en base de datos.
- No exponer secretos administrativos.
- No almacenar contraseñas manualmente.
- No confiar exclusivamente en validaciones del navegador.
- No permitir acceso anónimo a los registros.
- Mantener protegidas las rutas y operaciones privadas.

## RNF-06. Usabilidad

La aplicación debe ser sencilla de utilizar.

No debe requerir configuraciones técnicas para registrar un tanqueo.

Las operaciones principales deben estar disponibles con pocos pasos.

Los mensajes de error deben explicar qué ocurrió y, cuando sea posible, cómo solucionarlo.

---

# 4. Arquitectura del sistema

## 4.1. Enfoque arquitectónico

Se utilizará una arquitectura frontend por capas y organizada por funcionalidades, con responsabilidades claramente delimitadas.

La arquitectura debe ser suficientemente estructurada para facilitar su mantenimiento, pero no debe incorporar complejidad propia de aplicaciones empresariales de gran escala.

Se propone una separación entre:

1. Presentación.
2. Aplicación y casos de uso.
3. Dominio y reglas de negocio.
4. Infraestructura y persistencia.

La aplicación no necesita un backend propio porque Supabase proporcionará los servicios de autenticación y persistencia.

## 4.2. Arquitectura general

```text
                    USUARIO
                       |
                       v
                APLICACIÓN WEB
                       |
                React + Vite
                       |
          ---------------------------
          |                         |
          v                         v
     PRESENTACIÓN             APLICACIÓN
     Componentes              Casos de uso
     Formularios              Coordinación
     Gráficos                  Validaciones
          |                         |
          ---------------------------
                       |
                       v
                    DOMINIO
             Reglas de negocio
             Cálculos estadísticos
             Validaciones
                       |
                       v
                INFRAESTRUCTURA
               Servicios de datos
               Cliente Supabase
                       |
                       v
              SUPABASE CLOUD
                Auth + PostgreSQL
```

GitHub Pages se utilizará exclusivamente para alojar los archivos estáticos compilados.

## 4.3. Responsabilidades de las capas

### Presentación

Responsable de:

- Mostrar la interfaz.
- Capturar las acciones del usuario.
- Mostrar formularios.
- Representar indicadores y gráficos.
- Mostrar estados de carga, error y éxito.
- Comunicar las acciones a los casos de uso.

Los componentes visuales no deben contener consultas SQL ni reglas de negocio.

### Aplicación

Responsable de coordinar las operaciones del sistema.

Ejemplos de casos de uso:

- Registrar tanqueo.
- Obtener historial.
- Editar tanqueo.
- Eliminar tanqueo.
- Obtener estadísticas.
- Importar registros.
- Exportar registros.

Los casos de uso deben coordinar las operaciones sin asumir responsabilidades visuales.

### Dominio

Contiene las reglas de negocio independientes de React y Supabase.

Responsable de:

- Calcular distancias.
- Calcular gastos.
- Obtener promedios.
- Validar consistencia de kilometrajes.
- Agrupar registros por período.
- Comparar meses.
- Determinar cuándo un indicador no puede calcularse.

Esta capa debe poder probarse sin conexión a internet ni dependencias de interfaz.

### Infraestructura

Responsable de:

- Configurar el cliente Supabase.
- Consultar registros.
- Insertar registros.
- Actualizar registros.
- Eliminar registros.
- Gestionar la comunicación con los servicios externos.

Las particularidades de Supabase deben permanecer aisladas de las reglas del dominio.

---

# 5. Tecnologías y herramientas

Se utilizarán tecnologías modernas, estables y adecuadas para una aplicación web estática.

## 5.1. Frontend

**React**

Biblioteca principal para construir la interfaz mediante componentes.

Se utilizarán componentes funcionales y Hooks.

**React DOM**

Integración de React con el navegador.

**Vite**

Herramienta de desarrollo y compilación.

Responsabilidades:

- Servidor local de desarrollo.
- Compilación de producción.
- Gestión de módulos.
- Procesamiento de JSX.
- Generación de archivos estáticos.

**JavaScript con JSX**

Lenguaje principal del frontend.

Se debe utilizar JavaScript moderno y mantener una estructura consistente. Se puede adoptar TypeScript si se justifica durante la implementación, pero no es obligatorio para el alcance inicial.

## 5.2. Estilos

**Tailwind CSS**

Se utilizará para construir una interfaz consistente y responsive sin mantener grandes cantidades de CSS manual.

Debe utilizarse de forma organizada, evitando clases repetitivas innecesarias.

Se pueden crear componentes reutilizables para patrones visuales comunes.

## 5.3. Iconografía

**Lucide React**

Biblioteca de iconos.

Utilizar iconos sencillos y coherentes con la interfaz.

No utilizar emojis como sustitutos de iconos de interfaz.

## 5.4. Gráficos

**Chart.js**

Biblioteca para representar los indicadores históricos y mensuales.

Se utilizará para los gráficos definidos en los requisitos funcionales.

No incorporar una segunda biblioteca de gráficos sin una necesidad concreta.

## 5.5. Persistencia y autenticación

**Supabase**

Servicios utilizados:

- PostgreSQL como base de datos.
- Supabase Auth para autenticación.
- Supabase JavaScript Client para comunicación desde React.
- Row Level Security para controlar el acceso a los registros.

No se desarrollará una API propia ni un servidor backend.

## 5.6. Pruebas

Se utilizarán:

- Vitest para pruebas unitarias.
- React Testing Library para pruebas de componentes.
- Playwright para pruebas end-to-end de los flujos principales, si su incorporación resulta conveniente para el alcance final.

Las pruebas deben centrarse en el comportamiento real de la aplicación.

## 5.7. Gestión de dependencias

Utilizar npm.

Se debe mantener:

- `package.json`.
- `package-lock.json`.

Instalar únicamente dependencias justificadas.

No utilizar React mediante CDN, Babel en el navegador ni versiones UMD como arquitectura de producción.

Las dependencias deben instalarse mediante npm y compilarse con Vite.

---

# 6. Organización del proyecto

Se propone una estructura organizada por funcionalidades y responsabilidades.

```text
fuel-tracker/
│
├── public/
│
├── src/
│   │
│   ├── app/
│   │   ├── App.jsx
│   │   ├── routes.jsx
│   │   └── providers/
│   │
│   ├── components/
│   │   ├── ui/
│   │   ├── layout/
│   │   └── feedback/
│   │
│   ├── features/
│   │   ├── auth/
│   │   │   ├── components/
│   │   │   ├── hooks/
│   │   │   └── services/
│   │   │
│   │   ├── dashboard/
│   │   │   ├── components/
│   │   │   └── hooks/
│   │   │
│   │   ├── tankings/
│   │   │   ├── components/
│   │   │   ├── hooks/
│   │   │   └── services/
│   │   │
│   │   ├── history/
│   │   │   └── components/
│   │   │
│   │   ├── analytics/
│   │   │   ├── components/
│   │   │   └── services/
│   │   │
│   │   └── import-export/
│   │       ├── components/
│   │       └── services/
│   │
│   ├── domain/
│   │   ├── tankings/
│   │   │   ├── calculations.js
│   │   │   ├── validations.js
│   │   │   └── statistics.js
│   │   └── shared/
│   │
│   ├── application/
│   │   └── tankings/
│   │       ├── createTanking.js
│   │       ├── updateTanking.js
│   │       ├── deleteTanking.js
│   │       ├── getTankings.js
│   │       └── getStatistics.js
│   │
│   ├── infrastructure/
│   │   └── supabase/
│   │       ├── client.js
│   │       ├── authRepository.js
│   │       └── tankingRepository.js
│   │
│   ├── lib/
│   │   ├── formatters/
│   │   └── utils/
│   │
│   ├── styles/
│   │
│   └── main.jsx
│
├── supabase/
│   └── migrations/
│
├── tests/
│   ├── unit/
│   ├── integration/
│   └── e2e/
│
├── .github/
│   └── workflows/
│       └── deploy.yml
│
├── .env.example
├── .gitignore
├── index.html
├── package.json
├── package-lock.json
├── vite.config.js
├── README.md
└── SDD.md
```

Esta estructura es una referencia inicial, no una obligación de crear archivos vacíos para cada carpeta.

Se deben crear únicamente los módulos necesarios.

No se debe fragmentar una función pequeña en múltiples archivos sin justificación.

Si una responsabilidad puede mantenerse claramente organizada dentro de un módulo pequeño, no es necesario crear abstracciones adicionales.

---

# 7. Principios de diseño y calidad del código

Aunque Fuel Tracker sea un proyecto pequeño, debe construirse siguiendo buenas prácticas de ingeniería de software.

La simplicidad del alcance no debe justificar código desordenado, acoplamiento innecesario o ausencia de pruebas.

## 7.1. SOLID

Aplicar los principios SOLID de forma proporcional.

### S — Single Responsibility Principle

Cada módulo debe tener una responsabilidad principal.

Ejemplos:

- El formulario registra información y gestiona su interacción.
- El servicio de persistencia se comunica con Supabase.
- El módulo de cálculos obtiene estadísticas.
- El componente de gráficos representa los datos.

Evitar componentes que concentren consultas, cálculos, validaciones y presentación en un único archivo.

### O — Open/Closed Principle

Las funcionalidades deben poder extenderse sin modificar indiscriminadamente módulos existentes.

Por ejemplo, agregar un nuevo indicador no debería requerir reescribir todo el sistema de estadísticas.

No es necesario implementar sistemas complejos de extensibilidad para un conjunto pequeño de funcionalidades.

### L — Liskov Substitution Principle

Cuando existan abstracciones e implementaciones intercambiables, deben respetar los contratos definidos.

No crear jerarquías de clases innecesarias en una aplicación que puede resolverse mediante funciones y módulos.

### I — Interface Segregation Principle

Los módulos deben depender únicamente de las operaciones que necesitan.

No crear servicios gigantes que agrupen operaciones no relacionadas.

### D — Dependency Inversion Principle

Las reglas de negocio no deben depender directamente de Supabase ni de React.

Los casos de uso deben coordinar el dominio y la persistencia mediante responsabilidades bien delimitadas.

Cuando sea necesario sustituir la persistencia en pruebas, se deben poder proporcionar implementaciones controladas o dependencias simuladas sin modificar las reglas de negocio.

## 7.2. Otros principios

**DRY — Don't Repeat Yourself**

Evitar duplicar lógica de negocio, validaciones y formatos.

No confundir DRY con convertir cualquier fragmento repetido en una abstracción prematura.

**KISS — Keep It Simple**

Elegir la solución más sencilla que cumpla correctamente los requisitos.

**YAGNI — You Aren't Gonna Need It**

No implementar funcionalidades especulativas.

**Separation of Concerns**

Separar presentación, reglas de negocio, coordinación y persistencia.

**Composition over Inheritance**

Preferir composición de componentes y funciones antes que jerarquías innecesarias.

**Fail Fast**

Detectar datos inválidos y errores de configuración lo antes posible.

**Explicit over Implicit**

Evitar comportamientos ocultos, conversiones ambiguas y dependencias globales innecesarias.

## 7.3. Calidad del código

El código debe cumplir las siguientes condiciones:

- Nombres descriptivos y consistentes.
- Funciones pequeñas y enfocadas.
- Componentes con responsabilidades claras.
- Evitar lógica de negocio dentro del JSX.
- Evitar números mágicos y cadenas duplicadas.
- Evitar variables globales innecesarias.
- Manejar errores de manera explícita.
- Evitar bloques de código duplicados.
- Evitar archivos excesivamente grandes.
- Mantener importaciones organizadas.
- Evitar dependencias circulares.
- Evitar comentarios que simplemente repitan el código.
- Documentar decisiones no evidentes.
- No introducir abstracciones sin una necesidad real.

Se recomienda configurar ESLint y aplicar formato consistente con Prettier.

No utilizar `any` como escape habitual si se adopta TypeScript.

---

# 8. Patrones de diseño

Se deben utilizar patrones de diseño cuando resuelvan un problema concreto.

No se deben implementar patrones únicamente para demostrar su utilización.

Patrones apropiados para este proyecto:

## 8.1. Repository Pattern

Aislar las operaciones de persistencia.

Ejemplo:

`tankingRepository`

Responsabilidades:

- Obtener registros.
- Crear registros.
- Actualizar registros.
- Eliminar registros.

El resto de la aplicación no debe depender de detalles internos de las consultas a Supabase.

## 8.2. Service Layer

Agrupar operaciones de aplicación que representen casos de uso.

Ejemplos:

- `createTanking`
- `getTankings`
- `getStatistics`

Deben coordinar las validaciones y operaciones necesarias.

## 8.3. Adapter Pattern

Puede utilizarse para adaptar la respuesta de Supabase al modelo que utiliza el dominio.

Esto evita propagar estructuras específicas del proveedor por toda la aplicación.

## 8.4. Strategy Pattern

Puede resultar útil cuando existan distintas estrategias reales para importar formatos de CSV o interpretar encabezados.

No implementarlo si únicamente existe una estrategia sencilla.

## 8.5. Component Composition

Utilizar composición de componentes React para construir elementos reutilizables.

Por ejemplo:

- Tarjetas estadísticas.
- Formularios.
- Tablas.
- Mensajes de estado.
- Contenedores de gráficos.

No crear un sistema de componentes excesivamente genérico.

---

# 9. Modelo de dominio y reglas de negocio

## 9.1. Entidad Tanking

Representa un abastecimiento de combustible.

Atributos:

- `id`: identificador único.
- `userId`: propietario del registro.
- `date`: fecha del tanqueo.
- `odometer`: kilometraje acumulado.
- `amount`: importe pagado en COP.
- `createdAt`: fecha de creación.
- `updatedAt`: fecha de última actualización.

El dominio debe manejar los valores monetarios con precisión suficiente para evitar errores de punto flotante.

No utilizar operaciones monetarias acumulativas basadas ingenuamente en decimales binarios de JavaScript.

Se recomienda normalizar y redondear los valores monetarios según la precisión definida por el sistema y utilizar operaciones controladas.

## 9.2. Cálculo de distancia

Los registros deben ordenarse cronológicamente.

La distancia entre dos tanqueos consecutivos se obtiene mediante:

```text
distancia = odómetro_actual - odómetro_anterior
```

Ejemplo:

| Fecha | Kilometraje | Distancia |
|---|---:|---:|
| 01/01/2026 | 20.000 | — |
| 10/01/2026 | 20.250 | 250 km |
| 20/01/2026 | 20.570 | 320 km |

El primer registro no tiene una distancia anterior conocida.

Si el kilometraje disminuye respecto al registro anterior, el intervalo debe marcarse como inconsistente y excluirse de los cálculos hasta que se corrijan los datos.

No asumir que el usuario cambió el odómetro ni modificar automáticamente el valor.

Cuando dos registros tengan la misma fecha, utilizar un criterio de orden estable y detectar posibles ambigüedades.

## 9.3. Gasto total

```text
gasto_total = suma de todos los importes
```

## 9.4. Gasto mensual

```text
gasto_mensual = suma de los importes
                de los tanqueos del mes
```

## 9.5. Promedio por tanqueo

```text
promedio_por_tanqueo = gasto_total / cantidad_de_tanqueos
```

No calcular si no existen registros.

## 9.6. Promedio mensual de gasto

Calcular utilizando únicamente los meses con actividad registrada.

No incluir meses futuros ni meses sin actividad como si representaran gasto cero.

## 9.7. Kilómetros mensuales

Los kilómetros de un intervalo se asignan al mes correspondiente a la fecha del tanqueo que cierra dicho intervalo.

Los intervalos inválidos se excluyen.

## 9.8. Gasto por kilómetro

```text
gasto_por_km = gasto_total / kilometros_validos
```

Este indicador representa un valor aproximado del gasto registrado por cada kilómetro recorrido.

No representa necesariamente el costo exacto de combustible consumido durante ese recorrido, porque los registros corresponden a importes de abastecimiento y no incluyen litros, nivel de combustible ni inventario del tanque.

Debe presentarse como una estimación.

## 9.9. Rendimiento de combustible

No calcular kilómetros por litro.

El sistema no dispone de información sobre litros abastecidos.

No inventar datos para obtener este indicador.

## 9.10. Comparaciones

Al comparar dos meses:

- Comprobar que ambos tengan información suficiente.
- Evitar divisiones entre cero.
- Mostrar variaciones absolutas.
- Mostrar variaciones porcentuales solamente cuando el valor base permita calcularlas.
- Diferenciar claramente ausencia de datos y valor cero.

## 9.11. Manejo de fechas

Las fechas de tanqueo representan fechas de calendario, no instantes temporales.

Se debe evitar que las conversiones entre UTC y la zona horaria local cambien el día registrado.

Utilizar un formato de fecha consistente, preferiblemente `YYYY-MM-DD` en persistencia.

En pantalla mostrar `DD/MM/AAAA`.

La agrupación mensual debe utilizar una zona horaria definida y consistente.

---

# 10. Diseño de base de datos

## 10.1. Motor

PostgreSQL administrado por Supabase.

## 10.2. Tabla principal: tankings

| Campo | Tipo | Descripción |
|---|---|---|
| id | UUID | Identificador principal |
| user_id | UUID | Propietario del registro |
| date | DATE | Fecha del tanqueo |
| odometer | BIGINT | Kilometraje acumulado |
| amount | NUMERIC(12,2) | Importe pagado |
| created_at | TIMESTAMPTZ | Fecha de creación |
| updated_at | TIMESTAMPTZ | Última actualización |

Restricciones:

- `id` como clave primaria.
- `user_id` obligatorio y relacionado con `auth.users`.
- `date` obligatorio.
- `odometer` no negativo.
- `amount` mayor que cero.
- Índice por `user_id` y fecha.
- Valor predeterminado para fechas de creación y actualización.

La tabla debe permitir registros con fechas históricas.

No establecer una restricción que obligue a que el kilometraje sea mayor que cualquier otro registro de la tabla, porque los registros pueden introducirse fuera de orden. La consistencia entre registros debe validarse en la lógica de dominio.

## 10.3. Seguridad RLS

Activar Row Level Security.

Las políticas deben permitir:

- Consultar únicamente registros cuyo `user_id` coincida con `auth.uid()`.
- Insertar registros cuyo `user_id` coincida con `auth.uid()`.
- Actualizar únicamente registros propios.
- Eliminar únicamente registros propios.

La política debe comprobar el propietario tanto en la fila existente como en la nueva fila cuando corresponda.

La seguridad debe aplicarse en PostgreSQL, no depender únicamente de ocultar botones o rutas en React.

La clave publicable de Supabase puede estar en el frontend. Nunca incluir la clave `service_role` en el navegador ni en el repositorio.

## 10.4. Migraciones

Mantener el esquema de base de datos en archivos SQL versionados dentro de:

```text
supabase/migrations/
```

Las migraciones deben permitir reproducir la estructura de la base de datos y sus políticas.

No depender exclusivamente de cambios manuales en el panel de Supabase sin documentarlos.

---

# 11. Autenticación y autorización

Supabase Auth será el único proveedor de autenticación.

Flujo:

1. El usuario abre la aplicación.
2. Se verifica la sesión.
3. Si existe una sesión válida, se accede al contenido privado.
4. Si no existe sesión, se presenta el inicio de sesión.
5. Supabase valida las credenciales.
6. Se consulta la información asociada al usuario autenticado.

La aplicación debe manejar correctamente:

- Sesión cargando.
- Sesión válida.
- Sesión inexistente.
- Error de autenticación.
- Sesión expirada.
- Cierre de sesión.
- Recuperación de contraseña.

No implementar almacenamiento manual de contraseñas, generación de tokens propios ni mecanismos criptográficos de autenticación.

La creación de la cuenta inicial se realizará desde el panel administrativo de Supabase, con registro público deshabilitado.

La contraseña no debe incluirse en archivos SQL, variables públicas, documentación versionada ni scripts del frontend.

---

# 12. Diseño de interfaz y experiencia de usuario

## 12.1. Estilo visual

La interfaz debe ser:

- Minimalista.
- Profesional.
- Clara.
- Moderna.
- Responsive.
- Fácil de utilizar.

Evitar una apariencia de dashboard administrativo genérico.

No sobrecargar la pantalla con tarjetas, colores, bordes, animaciones o gráficos innecesarios.

## 12.2. Navegación

La navegación principal debe contemplar tres secciones:

1. Resumen.
2. Registrar tanqueo.
3. Historial.

El acceso a análisis mensual y gráficos puede integrarse dentro del resumen, sin añadir demasiadas secciones.

## 12.3. Dashboard

Presentar primero los indicadores más relevantes.

Las tarjetas deben ser compactas y mantener jerarquía visual.

El gasto total, el gasto del mes y el kilometraje actual deben poder identificarse rápidamente.

## 12.4. Formulario

El formulario debe ser sencillo, con campos bien identificados y validaciones cercanas a cada campo.

En móvil, debe evitarse el desplazamiento horizontal.

## 12.5. Historial

En escritorio puede utilizarse una tabla.

En móvil se debe garantizar una lectura adecuada, utilizando tarjetas o una presentación adaptada cuando sea necesario.

## 12.6. Formatos

- Moneda: pesos colombianos (COP).
- Fechas visibles: DD/MM/AAAA.
- Distancias: kilómetros.
- Separadores numéricos legibles.
- Formatos consistentes en toda la aplicación.

## 12.7. Estados de interfaz

La aplicación debe representar explícitamente:

- Cargando.
- Datos disponibles.
- Sin registros.
- Error de conexión.
- Sesión no iniciada.
- Guardando.
- Guardado correctamente.
- Error al guardar.
- Importación en proceso.
- Importación finalizada.
- Exportación realizada.

No presentar datos parciales como información definitiva mientras se está cargando la información inicial.

---

# 13. Gestión de estado y comunicación con Supabase

La aplicación debe utilizar React Hooks para gestionar el estado de los componentes.

Se debe evitar incorporar una biblioteca global de estado sin que exista una necesidad real.

La información persistente debe provenir de Supabase.

No duplicar innecesariamente los datos en diferentes estados de React.

La comunicación con Supabase debe centralizarse en los módulos de infraestructura.

Los componentes no deben realizar consultas directas dispersas por toda la aplicación.

Después de una operación de escritura, la aplicación debe actualizar la información afectada de manera coherente.

Se deben manejar los errores de red y las respuestas inesperadas.

No asumir que una operación se completó correctamente hasta recibir confirmación del servicio.

La aplicación no necesita sincronización en tiempo real mediante suscripciones si una actualización controlada después de cada operación es suficiente.

---

# 14. Importación y exportación

## 14.1. Importación CSV

El proceso debe dividirse en etapas:

1. Selección del archivo.
2. Lectura.
3. Interpretación de encabezados.
4. Normalización de valores.
5. Validación.
6. Detección de duplicados.
7. Vista previa.
8. Confirmación.
9. Inserción.
10. Resumen del resultado.

Debe manejar formatos de fecha y separadores comunes, pero sin adivinar silenciosamente valores ambiguos.

Cuando un registro tenga una fecha o un importe que no pueda interpretarse correctamente, debe rechazarse con una explicación.

La detección de duplicados debe contemplar coincidencias de fecha, kilometraje e importe, sin asumir que dos registros con valores iguales necesariamente son duplicados en todos los casos.

La importación debe permitir al usuario revisar los posibles duplicados antes de decidir qué hacer.

## 14.2. Exportación

Generar archivos CSV y JSON a partir de los registros recuperados.

Los archivos deben contener los campos originales.

No exportar contraseñas, tokens ni información de autenticación.

---

# 15. Pruebas y estrategia TDD

Las pruebas forman parte del desarrollo, no son una tarea opcional que deba dejarse para el final.

Se utilizará un enfoque de pruebas proporcional al tamaño del proyecto.

## 15.1. TDD

Aplicar Test-Driven Development principalmente en las reglas de negocio y cálculos.

Seguir el ciclo:

1. **Red:** escribir una prueba que represente el comportamiento esperado y comprobar que falla.
2. **Green:** implementar la solución mínima para que pase.
3. **Refactor:** mejorar el código sin cambiar el comportamiento y manteniendo las pruebas exitosas.

No es obligatorio aplicar TDD de forma mecánica a cada elemento visual o archivo de configuración.

Sí debe utilizarse para las reglas de negocio críticas, especialmente los cálculos de kilometraje, gastos, períodos y validaciones.

## 15.2. Pruebas unitarias

Prioridad alta para:

- Cálculo de distancias.
- Orden cronológico.
- Detección de kilometrajes inconsistentes.
- Gasto total.
- Gasto mensual.
- Promedios.
- Gasto por kilómetro.
- Comparaciones entre meses.
- Validaciones de registros.
- Normalización de fechas.
- Tratamiento de períodos sin actividad.

Ejemplos de escenarios:

- Primer tanqueo sin distancia previa.
- Dos tanqueos consecutivos con kilometraje válido.
- Kilometraje inferior al registro anterior.
- Dos registros con la misma fecha.
- Historial vacío.
- Un solo registro.
- Mes sin actividad.
- Importe igual a cero.
- Kilometraje negativo.
- Fecha inválida.
- División entre cero.

## 15.3. Pruebas de componentes

Comprobar:

- Formulario de registro.
- Mensajes de validación.
- Estado de carga.
- Estado de error.
- Confirmación de eliminación.
- Visualización de historial.
- Filtros.
- Navegación.
- Presentación de estadísticas.

## 15.4. Pruebas de integración

Comprobar la interacción entre:

- Casos de uso y repositorios.
- Repositorios y Supabase.
- Autenticación y acceso a datos.
- Importación y persistencia.
- Edición y recálculo de estadísticas.

Utilizar mocks o un entorno de pruebas controlado cuando corresponda.

No depender de la base de datos de producción para ejecutar pruebas destructivas.

## 15.5. Pruebas de seguridad

Verificar que:

- Un usuario no pueda consultar registros de otro.
- No se puedan insertar registros asignados a otro usuario.
- No se puedan modificar registros ajenos.
- No se puedan eliminar registros ajenos.
- Las operaciones sin sesión válida sean rechazadas.
- RLS permanezca habilitado.

## 15.6. Pruebas end-to-end

Verificar los flujos principales:

1. Iniciar sesión.
2. Registrar un tanqueo.
3. Consultar el historial.
4. Editar un tanqueo.
5. Eliminar un tanqueo.
6. Consultar estadísticas.
7. Importar registros.
8. Exportar registros.
9. Cerrar sesión.
10. Iniciar sesión desde otro dispositivo y comprobar la persistencia.

## 15.7. Calidad antes de integrar cambios

Antes de considerar terminada una funcionalidad:

- Ejecutar pruebas relacionadas.
- Ejecutar el conjunto de pruebas.
- Ejecutar ESLint.
- Ejecutar el proceso de compilación.
- Corregir errores y advertencias relevantes.

No dejar pruebas fallidas conocidas sin documentar.

---

# 16. Despliegue e infraestructura

## 16.1. Hosting

**GitHub Pages**

La aplicación se desplegará como sitio estático.

No requiere un servidor Node.js en producción.

## 16.2. Compilación

Vite debe generar los archivos de producción en:

```text
dist/
```

## 16.3. Base path

Configurar correctamente `base` en `vite.config.js`.

Para un repositorio publicado en:

```text
https://USUARIO.github.io/fuel-tracker-project/
```

la base debe ser:

```text
/fuel-tracker-project/
```

No asumir que la aplicación se ejecutará en la raíz del dominio.

## 16.4. Automatización

Utilizar GitHub Actions para:

1. Descargar el repositorio.
2. Configurar Node.js.
3. Instalar dependencias mediante `npm ci`.
4. Ejecutar pruebas.
5. Ejecutar la compilación.
6. Publicar `dist` en GitHub Pages.

No desplegar si las pruebas o la compilación fallan.

## 16.5. Variables de entorno

Crear un archivo `.env.example` con las variables necesarias.

Ejemplo:

```env
VITE_SUPABASE_URL=
VITE_SUPABASE_ANON_KEY=
```

Se debe utilizar la clave publicable vigente de Supabase.

Nunca incluir secretos administrativos ni `service_role`.

Las variables `VITE_*` se incorporan al bundle del navegador y, por tanto, no son secretas.

Configurar los valores de producción en el entorno de compilación de GitHub Actions o en el mecanismo de configuración elegido.

## 16.6. Configuración de autenticación

Configurar en Supabase las URL permitidas para:

- Sitio publicado.
- Redirección de recuperación de contraseña.
- Entorno local de desarrollo.

Comprobar que las redirecciones funcionen bajo la ruta del repositorio de GitHub Pages.

---

# 17. Configuración inicial de Supabase

La puesta en marcha debe contemplar:

1. Crear el proyecto en Supabase.
2. Crear la tabla `tankings`.
3. Crear las relaciones y restricciones.
4. Habilitar RLS.
5. Crear las políticas de seguridad.
6. Configurar autenticación por correo y contraseña.
7. Deshabilitar el registro público.
8. Crear manualmente la cuenta inicial desde el panel administrativo.
9. Configurar las URL permitidas.
10. Obtener la URL y clave publicable.
11. Configurar las variables de entorno de desarrollo y producción.
12. Verificar que las operaciones estén protegidas.

La creación de usuarios debe realizarse desde un entorno administrativo seguro. No incluir una clave de administración ni un procedimiento de creación de usuarios privilegiados en el frontend.

---

# 18. Manejo de errores

La aplicación debe manejar los errores de forma consistente.

Categorías:

- Error de autenticación.
- Error de conexión.
- Error de lectura.
- Error de escritura.
- Error de validación.
- Error de importación.
- Error de exportación.
- Error de configuración.

Los errores técnicos deben poder diagnosticarse mediante mensajes apropiados en consola durante desarrollo, sin exponer información sensible al usuario.

Los mensajes de interfaz deben ser claros y no mostrar trazas, claves, tokens ni detalles internos innecesarios.

No utilizar bloques `catch` vacíos.

No ocultar errores de persistencia mostrando mensajes de éxito.

---

# 19. Rendimiento y optimización

La aplicación debe priorizar una implementación eficiente y sencilla.

Recomendaciones:

- Consultar únicamente los campos necesarios.
- Evitar consultas repetidas para los mismos datos.
- Calcular estadísticas a partir de una fuente coherente.
- Memorizar cálculos derivados solo cuando sea necesario.
- Evitar estados redundantes.
- Evitar dependencias pesadas sin justificación.
- Evitar renderizados innecesarios.
- Mantener gráficos con una cantidad razonable de datos.

Para el volumen esperado de una aplicación personal, no se necesita inicialmente una arquitectura de microservicios, cachés distribuidas, colas, procesos en segundo plano ni una base de datos adicional.

---

# 20. Alcance excluido

No implementar en la primera versión:

- Gestión de varios vehículos.
- Gestión de flotas.
- Roles y permisos complejos.
- Registro público de usuarios.
- Aplicación móvil nativa.
- Backend propio.
- API REST propia.
- Microservicios.
- Notificaciones push.
- Geolocalización.
- Seguimiento GPS.
- Integración con estaciones de servicio.
- Cálculo de kilómetros por litro.
- Predicciones de consumo.
- Presupuestos y alertas avanzadas.
- Suscripciones en tiempo real sin necesidad.
- Panel administrativo.
- Funciones de inteligencia artificial.

Estas funcionalidades podrían evaluarse en el futuro si existe una necesidad real.

---

# 21. Criterios de aceptación

La aplicación se considerará funcionalmente terminada cuando cumpla los siguientes criterios:

## Autenticación

- El usuario puede iniciar sesión.
- La sesión se mantiene correctamente.
- El usuario puede cerrar sesión.
- La aplicación protege la información privada.
- No existe registro público.

## Registro

- Se pueden crear tanqueos válidos.
- Se rechazan valores inválidos.
- Se muestra confirmación de guardado.
- No se producen duplicados por doble envío.

## Historial

- Se muestran los registros almacenados.
- Se pueden filtrar.
- Se pueden editar.
- Se pueden eliminar.
- Se recalculan las estadísticas al modificar datos.

## Estadísticas

- Los indicadores corresponden a los registros reales.
- Los cálculos están probados.
- Los intervalos inválidos no generan distancias incorrectas.
- No se muestran promedios engañosos.
- Los gráficos reflejan los datos almacenados.

## Persistencia

- Los registros sobreviven al cierre del navegador.
- Los registros permanecen después de un nuevo despliegue.
- La información se comparte entre dispositivos mediante Supabase.

## Importación y exportación

- Se pueden importar archivos CSV.
- Se validan los registros antes de insertarlos.
- Se identifican posibles duplicados.
- Se pueden exportar CSV y JSON.

## Calidad técnica

- La estructura mantiene responsabilidades separadas.
- La lógica de negocio no depende de React ni Supabase.
- Las pruebas unitarias principales pasan.
- Las pruebas de integración relevantes pasan.
- ESLint no presenta errores.
- La compilación de producción funciona.
- GitHub Pages publica correctamente la aplicación.
- Las políticas RLS protegen los datos.

---

# 22. Plan de implementación

Se recomienda desarrollar por etapas para mantener control sobre la calidad.

## Fase 1. Preparación

- Crear repositorio `fuel-tracker`.
- Inicializar React y Vite.
- Configurar Tailwind CSS.
- Instalar las dependencias necesarias.
- Configurar ESLint y Prettier.
- Preparar estructura inicial.
- Configurar Vitest.
- Preparar documentación.

**Resultado:** proyecto base organizado y compilable.

## Fase 2. Persistencia y seguridad

- Crear proyecto Supabase.
- Crear migración de base de datos.
- Configurar tabla.
- Configurar restricciones.
- Habilitar RLS.
- Crear políticas.
- Configurar Supabase Auth.
- Crear usuario inicial.
- Configurar cliente Supabase.

**Resultado:** persistencia y autenticación funcionando de manera segura.

## Fase 3. Dominio y cálculos

- Definir modelo de tanqueo.
- Implementar validaciones.
- Implementar cálculo de distancias.
- Implementar estadísticas.
- Implementar agrupación mensual.
- Implementar comparaciones.
- Escribir pruebas mediante TDD.

**Resultado:** reglas de negocio verificadas independientemente de la interfaz.

## Fase 4. Funcionalidades principales

- Implementar inicio de sesión.
- Implementar formulario de registro.
- Implementar historial.
- Implementar edición.
- Implementar eliminación.
- Integrar casos de uso con persistencia.

**Resultado:** operaciones principales completas.

## Fase 5. Dashboard y visualización

- Implementar indicadores.
- Implementar análisis mensual.
- Implementar gráficos.
- Integrar filtros.
- Adaptar interfaz a dispositivos móviles.

**Resultado:** aplicación visualmente funcional.

## Fase 6. Importación y exportación

- Implementar lectura CSV.
- Implementar validación.
- Implementar detección de duplicados.
- Implementar vista previa.
- Implementar confirmación de importación.
- Implementar exportación CSV y JSON.

**Resultado:** migración y respaldo de registros.

## Fase 7. Verificación

- Ejecutar pruebas unitarias.
- Ejecutar pruebas de componentes.
- Ejecutar pruebas de integración.
- Verificar RLS.
- Ejecutar pruebas de flujos completos.
- Revisar responsive.
- Revisar errores de consola.
- Verificar compilación.

**Resultado:** aplicación validada antes de producción.

## Fase 8. Despliegue

- Configurar GitHub Actions.
- Configurar GitHub Pages.
- Configurar variables de entorno.
- Configurar redirecciones de Supabase.
- Desplegar.
- Verificar inicio de sesión y persistencia desde otro dispositivo.

**Resultado:** aplicación publicada y operativa.

---

# 23. Documentación y mantenimiento

El repositorio debe incluir un README que explique:

- Propósito del proyecto.
- Tecnologías utilizadas.
- Requisitos previos.
- Instalación.
- Ejecución local.
- Variables de entorno.
- Configuración de Supabase.
- Ejecución de migraciones.
- Pruebas.
- Compilación.
- Despliegue en GitHub Pages.

El SDD debe mantenerse como referencia de arquitectura y decisiones técnicas.

Las modificaciones importantes de arquitectura, seguridad o modelo de datos deben documentarse.

No es necesario documentar cada función obvia ni mantener documentación redundante.

---

# 24. Directrices obligatorias para la implementación

Las siguientes directrices deben respetarse durante todo el desarrollo:

1. No improvisar la arquitectura a medida que se agregan funcionalidades.
2. Respetar las responsabilidades definidas en este documento.
3. Mantener separada la lógica de negocio de la interfaz y la persistencia.
4. Aplicar SOLID y otros principios de diseño con criterio, sin sobreingeniería.
5. Utilizar patrones de diseño cuando resuelvan problemas reales.
6. Aplicar TDD en las reglas de negocio y cálculos críticos.
7. No escribir lógica compleja directamente dentro de los componentes React.
8. No duplicar reglas de negocio en diferentes módulos.
9. No incorporar dependencias sin una justificación concreta.
10. No crear abstracciones innecesarias.
11. No omitir validaciones de datos.
12. No confiar exclusivamente en la validación del frontend.
13. No omitir las políticas RLS.
14. No exponer claves administrativas ni secretos.
15. No utilizar almacenamiento local como fuente principal de persistencia.
16. No inventar información ni asumir valores que no estén disponibles.
17. No implementar funcionalidades fuera del alcance sin una justificación.
18. Mantener pruebas automatizadas para los comportamientos importantes.
19. Verificar que cada funcionalidad esté integrada correctamente antes de continuar.
20. Mantener el código legible, consistente y fácil de mantener.

**La prioridad es construir una aplicación pequeña, pero correctamente diseñada y desarrollada.**

No se busca crear una arquitectura empresarial innecesariamente compleja. Se busca que cada decisión técnica tenga una razón, que las responsabilidades estén bien definidas, que los datos estén protegidos y que el proyecto pueda evolucionar sin tener que reescribirlo por completo.

---

# 25. Resultado esperado

Al finalizar, Fuel Tracker debe ser una aplicación web personal que permita:

- Iniciar sesión de forma segura.
- Registrar tanqueos.
- Consultar y modificar el historial.
- Importar registros históricos.
- Exportar respaldos.
- Consultar gastos y kilometraje.
- Analizar la evolución mensual.
- Visualizar gráficos sencillos.
- Acceder a la misma información desde diferentes dispositivos.

La aplicación debe estar alojada en GitHub Pages, utilizar Supabase como servicio centralizado de autenticación y persistencia, y contar con un código fuente organizado, probado y mantenible.

**Principio rector del proyecto: simplicidad funcional, solidez técnica y calidad de ingeniería.**