---
title: "RAIDs Webmin · 2. RAID 0"
ra: ["RA3"]
ce: ["RA3.e", "RA3.h"]
tipo: "ejercicio"
publicar: true
fuentes:
  - "https://webmin.com/docs/modules/linux-raid/"
  - "https://wiki.debian.org/SoftwareRAID"
ultima_revision: "2026-12-14"
---

# Linux con Webmin · 2. RAID 0

**RAID 0 (a franjas)** reparte los datos entre los dos discos: suma su capacidad (10 GB) y es más rápido, pero **no tiene redundancia**. Si falla un disco, se pierde todo.

| Dispositivo | Discos | Capacidad útil | Montaje |
| :--- | :--- | :---: | :--- |
| `/dev/md0` | A + C (5 GB cada uno) | 10 GB | `/mnt/raid0` |

En Webmin, cada RAID se hace en **tres pasos**: crear el RAID, darle formato y montarlo de forma permanente.

---

## Paso 1 · Crear el RAID 0

En **Hardware ▸ RAID de Linux**, elige **A franjas (RAID0)** y pulsa **Crear dispositivo de RAID de nivel**.

En el formulario:

- **Archivo de dispositivo**: Webmin propone `/dev/md0`.
- **¿Superbloque persistente?**: **Sí**. El superbloque se graba en cada disco y permite reconocer el RAID al arrancar.
- **Particiones en el RAID**: selecciona **SCSI dispositivo A** y, con **Ctrl** pulsado, **SCSI dispositivo C**.

Pulsa **Crear**.

![Formulario Crear Dispositivo de RAID: md0, RAID0, discos A y C seleccionados](../img/webmin/W05-02-raid0-form.png)

!!! info "Esas etiquetas `<span data-filesize…>` de la lista"
    Es un pequeño fallo visual del tema de Webmin en la lista de discos: el tamaño se muestra con su código HTML. No afecta: lo que cuenta es la letra y el tamaño (*5.11 GiB*).

El RAID aparece en la lista como **clean**, con 9,99 GiB útiles:

![md0 clean, A franjas (RAID0), 9.99 GiB, /dev/sda y /dev/sdc](../img/webmin/W05-03-raid0-creado.png)

!!! tip "Webmin ya lo hace persistente"
    Al crearlo, Webmin añade la línea `ARRAY /dev/md0 …` a `/etc/mdadm/mdadm.conf`. Por comandos había que hacerlo a mano con `mdadm --detail --scan`.

## Paso 2 · Darle formato (ext4)

Pulsa en **/dev/md0** para abrir su ficha. Está *Activo pero no montado*. En **Crear sistema de ficheros de tipo** elige **Nuevo nativo de Linux (ext4)**:

![Ficha de md0 y botón Crear sistema de ficheros](../img/webmin/W05-04-md0-detalle.png)

![Lista de tipos de sistema de ficheros con ext4](../img/webmin/W05-05-tipos-fs.png)

Pulsa **Crear sistema de ficheros de tipo**, deja las opciones por defecto y pulsa **Crear**:

![Opciones del nuevo sistema de archivos ext4 en /dev/md0](../img/webmin/W05-06-mkfs-form.png)

Webmin ejecuta `mkfs -t ext4` sobre `/dev/md0`:

![Ejecutando comando mkfs -t ext4 /dev/md0… comando completado](../img/webmin/W05-07-mkfs-ok.png)

## Paso 3 · Montarlo de forma permanente

Vuelve a la ficha de `/dev/md0` y baja hasta **Montar RAID en**. Escribe `/mnt/raid0` y pulsa el botón.

![Montar RAID en: /mnt/raid0](../img/webmin/W05-08-montar.png)

Se abre el formulario **Crear Montaje** del módulo *Sistemas de Archivo de Disco y Red*:

- **Montado como**: `/mnt/raid0` (Webmin crea la carpeta).
- **¿Salvar Montaje?**: **Salvar y montar como arranque**. Esto **escribe la línea en `/etc/fstab`**, que es lo que lo hace permanente.
- **¿Montar ahora?**: **Montar**.
- Dispositivo: **Dispositivo RAID 0**.

![Crear Montaje: /mnt/raid0, Salvar y montar como arranque, Dispositivo RAID 0](../img/webmin/W05-09-montar-form.png)

Más abajo, en las opciones avanzadas, marca **¿Continuar arrancando incluso si el montaje falla? → Sí**. Equivale a la opción `nofail`: si un día el RAID no arranca, el sistema sigue arrancando en vez de quedarse en modo de emergencia. Pulsa **Crear**.

![Continuar arrancando incluso si el montaje falla: Sí; botón Crear](../img/webmin/W05-10-montar-crear.png)

En la lista de sistemas de archivos aparece `/mnt/raid0`, **en uso: Sí** y **permanente: Sí**:

![Sistemas de archivos: /mnt/raid0 Dispositivo RAID 0, en uso y permanente](../img/webmin/W05-11-montado.png)

!!! question "¿Qué ha escrito Webmin en /etc/fstab?"
    La línea `/dev/md0  /mnt/raid0  ext4  nofail  0  0`. Es la misma idea que en el escenario por comandos, aunque Webmin usa el nombre `/dev/md0` en lugar del UUID.

---

Siguiente: [3 · RAID 1 y simulación de fallo](03-raid1.md)
