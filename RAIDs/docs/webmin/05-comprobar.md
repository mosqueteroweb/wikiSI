---
title: "RAIDs Webmin · 5. Permisos, reinicio y comprobación"
ra: ["RA3"]
ce: ["RA3.e", "RA3.h"]
tipo: "ejercicio"
publicar: true
fuentes:
  - "https://webmin.com/docs/modules/file-manager/"
  - "https://wiki.debian.org/SoftwareRAID"
ultima_revision: "2026-12-14"
---

# Linux con Webmin · 5. Permisos, reinicio y comprobación

Los tres RAID están creados, formateados y en `/etc/fstab`. Queda permitir que el usuario escriba en ellos, asegurar el arranque y **reiniciar para comprobar** que todo sigue funcionando.

![Sistemas de archivos: /mnt/raid0, /mnt/raid1 y /mnt/raid5 en uso y permanentes](../img/webmin/W08-00-montajes.png)

---

## Paso 1 · Dar permisos al usuario alumno

Las carpetas `/mnt/raid*` son de `root`, así que `alumno` no puede escribir en ellas. Ábrelas en **Herramientas ▸ Administrador de archivos** y entra en `/mnt`:

![Administrador de archivos en /mnt con raid0, raid1 y raid5 de root:root](../img/webmin/W08-01-mnt.png)

Marca las tres carpetas y elige **Herramientas ▸ Cambiar propiedad**:

![Tres carpetas marcadas y menú Herramientas ▸ Cambiar propiedad](../img/webmin/W08-02-propiedad-menu.png)

Usuario **alumno**, grupo **alumno**, marca **Recursivo** y pulsa **Cambio**:

![Cambiar propiedad: alumno / alumno, recursivo](../img/webmin/W08-03-propiedad-form.png)

![Las tres carpetas ahora son de alumno:alumno](../img/webmin/W08-04-propiedad-ok.png)

## Paso 2 · Regenerar el initramfs

El *initramfs* es el mini sistema que monta los discos al arrancar, y lleva una copia de `mdadm.conf`. Si no se regenera, los RAID pueden arrancar con otro nombre (`/dev/md127`) y el `fstab` no los encontraría.

Abre **Herramientas ▸ Comandos de Consola**, escribe `update-initramfs -u` y pulsa **Ejecutar comando**. Es la única orden del escenario, y también se lanza desde Webmin.

![Comandos de Consola con update-initramfs -u](../img/webmin/W09-01-initramfs.png)

![update-initramfs: Generating /boot/initrd.img](../img/webmin/W09-02-initramfs-ok.png)

Estado antes de reiniciar, en **Hardware ▸ RAID de Linux**:

![md0, md1 y md2 clean](../img/webmin/W09-03-tres-raid.png)

## Paso 3 · Reiniciar desde Webmin

**Sistema ▸ Arranque y apagado**, abajo del todo: **Reiniciar Sistema**.

![Botón Reiniciar Sistema en Arranque y apagado](../img/webmin/W12-01-reiniciar.png)

![Confirmar el reinicio](../img/webmin/W12-02-confirmar.png)

---

## Paso 4 · Comprobar tras el reinicio

Vuelve a entrar en Webmin. Los tres RAID se han montado solos y están **clean**:

![Tras reiniciar: md0, md1 y md2 clean](../img/webmin/W13-01-raid-tras-reinicio.png)

!!! info "Las letras han cambiado y da igual"
    Fíjate en que ahora `md0` está formado por `/dev/sdb` y `/dev/sdc`, cuando antes eran `sda` y `sdc`. Por eso mdadm no reconoce los discos por su letra sino por el **superbloque** que lleva cada uno.

Y los tres puntos de montaje están **en uso**:

![Tras reiniciar: /mnt/raid0, raid1 y raid5 montados](../img/webmin/W13-02-montajes-tras-reinicio.png)

## Paso 5 · Prueba de escritura

En el **Administrador de archivos**, entra en `/mnt/raid5` y usa **Archivo ▸ Crear nuevo archivo**:

![Menú Archivo ▸ Crear nuevo archivo en /mnt/raid5](../img/webmin/W13-03-nuevo-archivo-menu.png)

![Nombre: despues-del-reinicio.txt](../img/webmin/W13-04-nombre.png)

Escribe un texto y guárdalo (icono del disquete):

![Editor de Webmin con el texto guardado](../img/webmin/W13-05-editor.png)

El archivo aparece junto a `prueba.txt`, creado antes del reinicio: el RAID **se lee y se escribe**.

![despues-del-reinicio.txt y prueba.txt en /mnt/raid5](../img/webmin/W13-06-archivo-creado.png)

!!! note "¿Por qué el archivo nuevo es de root?"
    Webmin trabaja como `root`, así que lo que crea con su Administrador de archivos es de `root`. Lo que copies desde el escritorio con tu usuario será de `alumno`, gracias al Paso 1.

---

## Paso 6 · El almacenamiento en uso

Tras copiar datos en los tres RAID, **Sistemas de Archivo de Disco y Red** muestra el porcentaje usado de cada uno:

![Usado: raid0 35 %, raid1 48 %, raid5 45 %](../img/webmin/W14-01-uso-webmin.png)

En el **Tablero** de Webmin, el espacio en disco local ya suma los RAID (43,76 GiB en total):

![Tablero: espacio en el disco local 38 %; 16,68 GiB usados de 43,76 GiB](../img/webmin/W14-02-tablero.png)

Y desde el escritorio, el explorador de archivos (Nemo) abre `/mnt/raid5` como una carpeta más, con su espacio libre:

![Nemo en /mnt/raid5: datos-4G.bin, despues-del-reinicio.txt, prueba.txt; espacio libre 5,7 GB](../img/webmin/W14-03-nemo-raid5.png)

---

## Resumen: qué hace Webmin en cada paso

| Acción en Webmin | Equivale a |
| :--- | :--- |
| Paquetes de Software ▸ mdadm | `apt install mdadm` |
| RAID de Linux ▸ Crear dispositivo | `mdadm --create` + línea `ARRAY` en `mdadm.conf` |
| Crear sistema de ficheros ext4 | `mkfs.ext4 /dev/mdX` |
| Montar RAID en ▸ Salvar y montar como arranque | `mount` + línea en `/etc/fstab` |
| Continuar arrancando aunque falle | opción `nofail` |
| Cambiar propiedad (recursivo) | `chown -R alumno:alumno` |
| Comandos de Consola ▸ `update-initramfs -u` | lo mismo |
| Borrar partición / Añadir partición | `mdadm --fail --remove` / `mdadm --add` |
