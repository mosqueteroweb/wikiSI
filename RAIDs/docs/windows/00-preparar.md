---
title: "RAIDs Windows · 0. Preparar los discos y abrir Espacios de almacenamiento"
ra: ["RA3"]
ce: ["RA3.e", "RA3.h"]
tipo: "ejercicio"
publicar: true
fuentes:
  - "https://learn.microsoft.com/es-es/windows-server/storage/storage-spaces/overview"
ultima_revision: "2026-12-15"
---

# Windows 11 · 0. Preparar los discos y abrir Espacios de almacenamiento

En Windows los RAID se hacen con **Espacios de almacenamiento** (*Storage Spaces*), una herramienta gráfica del Panel de control. Funciona en dos niveles:

| Concepto | Qué es | Equivale en Linux a |
| :--- | :--- | :--- |
| **Grupo de almacenamiento** (*pool*) | Conjunto de discos físicos | Los discos que entran en el RAID |
| **Espacio de almacenamiento** | Disco virtual creado dentro del grupo, con su tipo de resistencia, letra y NTFS | El dispositivo `/dev/mdX` ya formateado y montado |

En estas guías se crea **un grupo por cada RAID**, para que se vea claro qué discos lleva cada uno:

| Grupo | Espacio | Letra | Resistencia | Equivale a | Discos de Windows |
| :--- | :--- | :---: | :--- | :--- | :--- |
| Grupo RAID0 | RAID0 | **E:** | Simple (sin resistencia) | RAID 0 | Disco 1 y 2 |
| Grupo RAID1 | RAID1 | **F:** | Reflejo doble | RAID 1 | Disco 3 y 4 |
| Grupo RAID5 | RAID5 | **G:** | Paridad | RAID 5 | Disco 5, 6 y 7 |

!!! info "Los espacios montan solos"
    A diferencia de Linux, aquí no hay `fstab`: Windows guarda la configuración **en los propios discos** y al arrancar vuelve a montar cada espacio con su letra. Lo comprobamos en la [última página](04-comprobar.md).

---

## Paso 1 · La VM con los 7 discos

Crea la VM de Windows 11 (4 GB de RAM, 2 CPU, EFI y TPM) con su disco de sistema de 64 GB y añade los **7 discos de 5 GB** como en [Preparar la VM y los 7 discos](../preparacion-virtualbox.md). Instala Windows con una **cuenta local** y, si quieres que la pantalla se adapte a la ventana, las **Guest Additions**.

!!! tip "Número de disco = puerto SATA"
    Si conectas el disco de sistema al puerto 0 y los de datos a los puertos 1 a 7, Windows los llama **Disco 1** a **Disco 7**. Así es fácil saber cuál es cuál cuando simulemos un fallo.

## Paso 2 · Ver los discos en Administración de discos (opcional)

No hace falta para crear los espacios, pero sirve para comprobar que Windows ve los 7 discos. Pulsa **Win + R**, escribe `diskmgmt.msc` y pulsa **Aceptar**.

![Ejecutar: diskmgmt.msc](../img/windows/X01-ejecutar-diskmgmt.png)

Windows pregunta si quieres **inicializar** los discos nuevos. Deja marcados todos, elige **GPT** y pulsa **Aceptar**.

![Inicializar disco: discos 1 a 7 marcados y GPT](../img/windows/X02-diskmgmt.png)

Los discos 1 a 7 aparecen como **No asignado**, de unos 4,98 GB. **No crees volúmenes aquí**: los discos tienen que llegar vacíos a Espacios de almacenamiento.

![Administración de discos: discos 1, 2 y 3 en línea y sin asignar](../img/windows/X03-discos-gpt.png)

## Paso 3 · Abrir Espacios de almacenamiento

Pulsa **Win + R**, escribe `control` y pulsa **Aceptar** para abrir el Panel de control clásico.

![Ejecutar: control](../img/windows/X04-ejecutar-control.png)

Entra en **Sistema y seguridad**:

![Panel de control: Sistema y seguridad](../img/windows/X05-panel.png)

Y después en **Espacios de almacenamiento**:

![Sistema y seguridad: Espacios de almacenamiento](../img/windows/X06-sistema-seguridad.png)

!!! tip "Atajo"
    Desde **Win + R** también se abre directamente con `control /name Microsoft.StorageSpaces`.

Todavía no hay ningún grupo. Pulsa **Crear un nuevo grupo y espacios de almacenamiento** (el escudo indica que pedirá permisos de administrador):

![Espacios de almacenamiento vacío: Crear un nuevo grupo y espacios de almacenamiento](../img/windows/X07-espacios.png)

En el aviso del **Control de cuentas de usuario** pulsa **Sí**:

![Control de cuentas de usuario: Sí](../img/windows/X08-uac.png)

Aparece la lista de **unidades no formateadas**. Windows marca **todas** por defecto y las ordena al azar (fíjate en el número de disco de la derecha, no en la posición):

![Seleccionar unidades: todas marcadas por defecto](../img/windows/X09-seleccionar-unidades.png)

!!! warning "Desmarca antes de crear"
    Si pulsas **Crear grupo** sin tocar nada, los 7 discos acaban en un único grupo. En cada página desmarcaremos todos menos los del RAID que toca.

Siguiente: [1 · RAID 0 (espacio simple)](01-raid0.md)
