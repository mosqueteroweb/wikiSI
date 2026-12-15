---
title: "RAIDs Webmin · 4. RAID 5 y simulación de fallo"
ra: ["RA3"]
ce: ["RA3.e", "RA3.h"]
tipo: "ejercicio"
publicar: true
fuentes:
  - "https://webmin.com/docs/modules/linux-raid/"
  - "https://wiki.debian.org/SoftwareRAID"
ultima_revision: "2026-12-14"
---

# Linux con Webmin · 4. RAID 5 (y simulación de fallo)

**RAID 5** reparte datos y **paridad** entre tres o más discos. Con 3 discos de 5 GB quedan **10 GB útiles** y aguanta el fallo de **un** disco cualquiera.

!!! tip "Cómo se reparten los datos y la paridad"
    El dibujo de la [portada](../index.md#bloques) explica qué son los bloques, las franjas y la paridad, y cómo se recupera un disco perdido.

| Dispositivo | Discos | Capacidad útil | Montaje |
| :--- | :--- | :---: | :--- |
| `/dev/md2` | F + G + H | 10 GB | `/mnt/raid5` |

---

## Paso 1 · Crear el RAID 5

Elige **Redundante (RAID5)** y pulsa **Crear dispositivo de RAID de nivel**.

![Lista de niveles con Redundante (RAID5)](../img/webmin/W07-01-raid5-nivel.png)

Webmin propone `/dev/md2`. Deja **Algoritmo de paridad** y **Tamaño del pedazo** (el tamaño de cada bloque) por defecto, selecciona **F**, **G** y **H** (clic en F y **Mayús**+clic en H) y pulsa **Crear**.

![Crear RAID5: md2, discos F, G y H](../img/webmin/W07-02-raid5-form.png)

Al principio sale **degraded, recovering**: es normal, el RAID 5 está calculando la paridad inicial.

![md2 clean, degraded, recovering (30%) al crearse](../img/webmin/W07-03-raid5-creado.png)

## Paso 2 · Formato ext4

![Ficha de md2](../img/webmin/W07-04-md2-detalle.png)

![Tipo ext4](../img/webmin/W07-05-tipos-fs.png)

![mkfs ext4 en /dev/md2 completado](../img/webmin/W07-07-mkfs-ok.png)

## Paso 3 · Montaje permanente en /mnt/raid5

![Montar RAID en /mnt/raid5](../img/webmin/W07-08-montar.png)

![Crear Montaje con Dispositivo RAID 2](../img/webmin/W07-09-montar-form.png)

![Continuar arrancando: Sí y Crear](../img/webmin/W07-10-montar-crear.png)

![/mnt/raid5 montado y permanente](../img/webmin/W07-11-montado.png)

---

## Simulación de fallo y reconstrucción

### F1 · Quitar el disco G

En la ficha de **/dev/md2**, **Borrar partición ▸ SCSI dispositivo G** y confirma con **Sí, eliminarlo**.

![Borrar partición: SCSI dispositivo G](../img/webmin/W11-01-quitar-G.png)

![Confirmar la eliminación de /dev/sdg de /dev/md2](../img/webmin/W11-02-confirmar.png)

### F2 · Funciona con dos discos

El RAID queda **clean, degraded**. Con la paridad, los datos de `/mnt/raid5` siguen accesibles con solo dos discos. Si fallara **otro** disco ahora, se perdería todo.

![md2 clean, degraded con /dev/sdf y /dev/sdh](../img/webmin/W11-03-degradado.png)

![Ficha de md2: 1 discos han fallado; quedan F y H](../img/webmin/W11-04-md2-degradado.png)

### F3 · Añadir el disco de reemplazo

**Añadir partición ▸ SCSI dispositivo G** ▸ **Añadir partición**.

![Lista de Añadir partición con SCSI dispositivo G](../img/webmin/W11-05-anadir-lista.png)

![Añadir partición: SCSI dispositivo G](../img/webmin/W11-06-anadir-G.png)

### F4 · Reconstrucción

La paridad se recalcula sobre el disco nuevo y el RAID vuelve a **clean** con tres discos.

![md2 recovering (30%)](../img/webmin/W11-07-reconstruyendo.png)

![md2 clean con sdf, sdg y sdh](../img/webmin/W11-08-reparado.png)

---

Siguiente: [5 · Permisos, reinicio y comprobación](05-comprobar.md)
