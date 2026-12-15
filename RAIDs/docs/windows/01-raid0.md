---
title: "RAIDs Windows · 1. RAID 0 (espacio simple)"
ra: ["RA3"]
ce: ["RA3.e", "RA3.h"]
tipo: "ejercicio"
publicar: true
fuentes:
  - "https://learn.microsoft.com/es-es/windows-server/storage/storage-spaces/overview"
ultima_revision: "2026-12-15"
---

# Windows 11 · 1. RAID 0 (espacio simple)

Un espacio **Simple (sin resistencia)** reparte los datos entre los discos del grupo, como un **RAID 0**: más capacidad y velocidad, pero **si falla un disco se pierde todo**.

| Grupo | Espacio | Discos | Letra | Tamaño del espacio |
| :--- | :--- | :--- | :---: | :---: |
| Grupo RAID0 | RAID0 | Disco 1 + Disco 2 | E: | 8 GB |

---

## Paso 1 · Elegir los discos del grupo

En la lista de [la página anterior](00-preparar.md#paso-3-abrir-espacios-de-almacenamiento), **desmarca todos los discos menos el Disco 1 y el Disco 2** (baja con la barra de desplazamiento para verlos todos) y pulsa **Crear grupo**.

![Solo el Disco 1 marcado en esta parte de la lista, y Crear grupo](../img/windows/S01b-simple-discos.png)

## Paso 2 · Nombre, letra y tipo de resistencia

Windows crea el grupo y abre el formulario del espacio. Por defecto propone **Reflejo doble**:

![Formulario del espacio con Reflejo doble por defecto](../img/windows/S02-simple-espacio.png)

Escribe el nombre **RAID0**, deja la letra **E:** y **NTFS**, y abre la lista **Tipo de resistencia**:

![Lista Tipo de resistencia abierta: Simple, Reflejo doble, Reflejo triple, Paridad](../img/windows/S03-simple-resistencia.png)

Elige **Simple (sin resistencia)**. El texto de ayuda cambia y avisa de que **no protege de errores**:

![Nombre RAID0 y Simple (sin resistencia)](../img/windows/S03b-simple-elegido.png)

!!! tip "Cuidado con la rueda del ratón"
    Si la lista sigue seleccionada y giras la rueda para bajar por la página, cambias el tipo de resistencia sin darte cuenta. Pulsa fuera de la lista o usa la barra de desplazamiento.

## Paso 3 · Tamaño y crear

Baja hasta **Tamaño**. Windows deja el campo **Tamaño (máximo)** en **0** y no deja crear el espacio hasta que escribes uno. Escribe **8** GB y pulsa **Crear espacio de almacenamiento**.

![Tamaño 8 GB y botón Crear espacio de almacenamiento](../img/windows/S04-simple-tamano.png)

!!! info "Aprovisionamiento fino"
    El grupo tiene 8,74 GB, pero el espacio **no ocupa nada hasta que se escriben datos**: Windows reserva los bloques a medida que se usan. Por eso un espacio puede ser incluso **mayor** que el grupo (el texto de ayuda lo explica), y cuando se va llenando avisa de **Poca capacidad; agregar unidades**.

Al terminar, el espacio **RAID0 (E:)** aparece como **Simple (sin resistencia)**, de 8,00 GB y con estado **Aceptar** (así traduce Windows el estado *OK*):

![RAID0 (E:) Simple 8,00 GB en estado Aceptar](../img/windows/S05-simple-creado.png)

## Paso 4 · Cambiar el nombre del grupo

El grupo se llama **Grupo de almacenamiento**. Para no confundirlo con los siguientes, pulsa **Cambiar el nombre del grupo**, escribe **Grupo RAID0** y pulsa **Cambiar el nombre del grupo**:

![Nuevo nombre: Grupo RAID0](../img/windows/S06-renombrar.png)

![Grupo RAID0 con el espacio RAID0 (E:)](../img/windows/S07-grupo-raid0.png)

Ya tienes la unidad **E:** formateada en NTFS y lista para usar desde el Explorador.

Siguiente: [2 · RAID 1 (reflejo doble) y fallo](02-raid1.md)
