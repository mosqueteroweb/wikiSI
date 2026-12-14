---
title: "RAIDs Webmin · 3. RAID 1 y simulación de fallo"
ra: ["RA3"]
ce: ["RA3.e", "RA3.h"]
tipo: "ejercicio"
publicar: true
fuentes:
  - "https://webmin.com/docs/modules/linux-raid/"
  - "https://wiki.debian.org/SoftwareRAID"
ultima_revision: "2026-12-14"
---

# Linux con Webmin · 3. RAID 1 (y simulación de fallo)

**RAID 1 (espejo)** guarda lo mismo en los dos discos. Solo se aprovecha uno (5 GB), pero si uno falla los datos siguen en el otro.

| Dispositivo | Discos | Capacidad útil | Montaje |
| :--- | :--- | :---: | :--- |
| `/dev/md1` | D + E | 5 GB | `/mnt/raid1` |

---

## Paso 1 · Crear el RAID 1

En **RAID de Linux**, elige **Espejo (RAID1)** y pulsa **Crear dispositivo de RAID de nivel**.

![Lista de niveles con Espejo (RAID1)](../img/webmin/W06-01-raid1-nivel.png)

Webmin propone `/dev/md1` y ya **no muestra los discos A y C**, porque están en uso. Selecciona **D** y **E** (con **Ctrl**). Deja vacía la lista **Particiones de Reserva** (discos *spare*) y pulsa **Crear**.

![Crear RAID1: md1, discos D y E seleccionados](../img/webmin/W06-02-raid1-form.png)

El espejo empieza a **sincronizarse**: copia un disco sobre el otro. Se puede usar mientras tanto.

![md1 clean, resyncing (26%)](../img/webmin/W06-03-raid1-creado.png)

## Paso 2 · Formato ext4

Igual que en el RAID 0: abre **/dev/md1**, elige **Nuevo nativo de Linux (ext4)** y pulsa **Crear sistema de ficheros de tipo** y luego **Crear**.

![Ficha de md1](../img/webmin/W06-04-md1-detalle.png)

![Tipo ext4](../img/webmin/W06-05-tipos-fs.png)

![mkfs ext4 en /dev/md1 completado](../img/webmin/W06-07-mkfs-ok.png)

## Paso 3 · Montaje permanente en /mnt/raid1

**Montar RAID en** `/mnt/raid1` ▸ **Salvar y montar como arranque** ▸ **Continuar arrancando aunque falle: Sí** ▸ **Crear**.

![Montar RAID en /mnt/raid1](../img/webmin/W06-08-montar.png)

![Crear Montaje de /mnt/raid1 con Dispositivo RAID 1](../img/webmin/W06-09-montar-form.png)

![Continuar arrancando: Sí y botón Crear](../img/webmin/W06-10-montar-crear.png)

![/mnt/raid1 montado y permanente](../img/webmin/W06-11-montado.png)

---

## Simulación de fallo y reconstrucción

!!! warning "Antes de seguir"
    Haz primero la página de [permisos y la prueba de escritura](05-comprobar.md#paso-1-dar-permisos-al-usuario-alumno) si quieres comprobar que los datos sobreviven al fallo. En las capturas ya había un `prueba.txt` y una imagen en `/mnt/raid1`.

### F1 · Quitar un disco del espejo

Abre **/dev/md1**. En **Borrar partición** elige **SCSI dispositivo E** y pulsa el botón. Webmin marca el disco como fallido y lo saca del RAID (`mdadm --fail` + `--remove`).

![Borrar partición: SCSI dispositivo E](../img/webmin/W10-01-quitar-disco.png)

Confirma con **Sí, eliminarlo**:

![¿Está seguro de que desea eliminar /dev/sde de la matriz /dev/md1?](../img/webmin/W10-02-confirmar.png)

### F2 · El RAID sigue funcionando, degradado

El estado pasa a **clean, degraded** y solo queda `/dev/sdd`. Los archivos de `/mnt/raid1` **se siguen leyendo y escribiendo** con normalidad.

![md1 clean, degraded con un solo disco](../img/webmin/W10-03-degradado.png)

En la ficha se ve **1 discos han fallado**:

![Ficha de md1: Errores RAID 1 discos han fallado; solo SCSI dispositivo D](../img/webmin/W10-04-md1-degradado.png)

### F3 · Añadir el disco de reemplazo

En la vida real cambiarías el disco roto por uno nuevo. Aquí reutilizamos el E. En **Añadir partición** elige **SCSI dispositivo E**:

![Lista de Añadir partición: SCSI dispositivo E](../img/webmin/W10-05-anadir-lista.png)

!!! danger "Nunca añadas «SCSI dispositivo B partición 1»"
    Es una partición del **disco del sistema**. Si la metes en un RAID, el sistema puede dejar de arrancar.

Pulsa **Añadir partición**:

![Añadir partición con SCSI dispositivo E](../img/webmin/W10-06-anadir-E.png)

### F4 · Reconstrucción

El RAID copia los datos al disco nuevo (**recovering**) y, al terminar, vuelve a **clean** con los dos discos.

![md1 clean, degraded, recovering (30%)](../img/webmin/W10-07-reconstruyendo.png)

![md1 clean con /dev/sdd y /dev/sde](../img/webmin/W10-08-reparado.png)

---

Siguiente: [4 · RAID 5 y simulación de fallo](04-raid5.md)
