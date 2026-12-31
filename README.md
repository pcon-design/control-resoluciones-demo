# Control de Resoluciones · Sección Licencias

Sistema web para la **División Liquidación de Haberes / Sección Licencias** de la Policía de la Provincia de Córdoba. Lleva el control de las resoluciones de pago de licencias, desde que se cargan hasta que se pagan.

**[▶ Ver la demo navegable](https://TU-USUARIO.github.io/control-resoluciones-demo/)**

> La demo es una copia estática del sistema con **datos ficticios**: no tiene base de datos, se puede recorrer completa y los botones de guardar solo muestran un aviso. Ningún nombre, DNI, resolución ni expediente corresponde a personas o trámites reales.

![Resumen](capturas/02-resumen.jpg)

## Qué hace

- **Resumen** con las resoluciones pendientes, en curso, pagadas, judicializadas y canceladas, agrupadas por concepto (licencias, actualizaciones, intereses, bonificación por retiro). Muestra el neto y los intereses que se acumulan por la demora en pagar. Los fallecidos van en un bloque aparte, porque se pagan a los herederos.
- **Resoluciones**: alta y edición con el PDF escaneado, filtros por estado, año, situación del empleado, concepto y PDF, exportación a Excel e historial de cada cambio.
- **Intereses**: se calculan a la fecha y quedan fijos cuando se paga o cuando se firma el acuerdo. Las resoluciones que solo ordenan pagar intereses toman el monto como base (ya pagada) y pagan únicamente el interés.
- **Grupos de pago**: cuando hay fondos, se arma un grupo con los acuerdos firmados (expediente y R.J.P. propios) y se paga en cuotas, con o sin tope por persona. Cada grupo muestra sus cuotas pagadas y las que faltan. Al completar su total, cada resolución pasa sola a *Pagado*. Una resolución con acuerdo no se puede judicializar ni pasar a otro grupo.
- **Fallecidos**: pestaña propia, herederos, cuenta judicial y control de la documentación (declaratoria, DNI, partidas, constancia). El pago queda bloqueado hasta que esté completa.
- **Cálculos imprimibles** de licencias, actualización de licencias y bonificación por retiro, en una hoja A4.
- **Resumen impreso** para elevar: pendientes sin acuerdo, grupos con el detalle de cada cuota (pagada o pendiente) y fallecidos aparte.

## Capturas

| | |
|---|---|
| ![Listado de resoluciones](capturas/03-resoluciones.jpg) | ![Ficha de una resolución](capturas/04-ficha.jpg) |
| ![Grupo de pago](capturas/05-grupo.jpg) | ![Sucesión](capturas/06-sucesion.jpg) |
| ![Cálculo de licencias](capturas/07-calculo.jpg) | ![Resumen impreso](capturas/08-resumen-impreso.jpg) |
| ![Fallecidos](capturas/09-fallecidos.jpg) | |

## Tecnología

- PHP 8.2 sin framework (PDO, transacciones, CSRF, roles de usuario)
- MySQL / MariaDB, con una vista para los intereses y migraciones que se pueden repetir sin romper nada
- Bootstrap 5 y JavaScript sin librerías
- Excel (.xlsx) generado en PHP puro, sin extensiones
- Funciona en una red local con Laragon

## Cómo está hecha la demo

Se cargaron datos ficticios en el sistema real y se grabó cada pantalla como HTML. Un script chico (`assets/js/demo.js`) se encarga de:

- navegar entre las páginas grabadas, incluidos los filtros (de a uno) y la búsqueda por texto;
- responder la búsqueda de empleados por DNI;
- mostrar un aviso en lugar de guardar.

Los montos e intereses están calculados al 31/12/2026.

---
Desarrollado por Chino.
