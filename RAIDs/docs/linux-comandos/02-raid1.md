---
title: "RAIDs Linux · 2. RAID 1 con mdadm (y simulación de fallo)"
ra: ["RA3"]
ce: ["RA3.e", "RA3.h"]
tipo: "ejercicio"
publicar: true
fuentes:
  - "https://wiki.debian.org/SoftwareRAID"
  - "https://raid.wiki.kernel.org/index.php/A_guide_to_mdadm"
ultima_revision: "2026-12-14"
---

# Linux por comandos · 2. RAID 1

**RAID 1 (espejo)** escribe lo mismo en los dos discos. La capacidad útil es la de un solo disco (5 GB), pero si uno falla los datos siguen disponibles en el otro.

| Dispositivo RAID | Discos | Capacidad útil | Punto de montaje |
| :--- | :--- | :---: | :--- |
| `/dev/md1` | `/dev/sdd` + `/dev/sde` | 5 GB | `/mnt/raid1` |

---

## Paso 1 · Crear el RAID 1

```bash
sudo mdadm --create /dev/md1 --level=1 --raid-devices=2 /dev/sdd /dev/sde
```

A diferencia del RAID 0, `mdadm` hace **dos preguntas**. A las dos responde `y` y pulsa **Intro**:

1. *Do you want to enable write-intent bitmap?* El *bitmap* apunta qué zonas han cambiado, de modo que si un disco se desconecta un momento la resincronización es mucho más rápida.
2. *Continue creating array?* Avisa de que este RAID no sería apto para contener `/boot`. Aquí no importa: es un disco de datos.

![mdadm pregunta por el bitmap y por continuar; se responde y a ambas y el array md1 arranca](../img/linux/R1-01c-create-y.png)

## Paso 2 · Esperar a la sincronización inicial

Al crearse, el RAID 1 copia un disco sobre el otro para que sean idénticos. Míralo en `/proc/mdstat`:

```bash
cat /proc/mdstat
```

![/proc/mdstat muestra la barra de progreso del resync de md1](../img/linux/R1-02-mdstat-sync.png)

Con discos de 5 GB tarda unos segundos. Repite el comando hasta que desaparezca la línea `resync`:

![md1 sincronizado: [2/2] [UU]](../img/linux/R1-03-mdstat-ok.png)

**`[2/2] [UU]`** significa 2 discos esperados, 2 funcionando, y los dos *Up*.

!!! tip "Ver el progreso en directo"
    `watch -n1 cat /proc/mdstat` refresca la salida cada segundo. Sal con **Ctrl + C**.

```bash
sudo mdadm --detail /dev/md1
```

![mdadm --detail /dev/md1: raid1, 5 GB, clean, sdd y sde en active sync](../img/linux/R1-04-detail.png)

Puedes formatear y usar el RAID aunque esté sincronizando. Aquí esperamos solo para verlo con calma.

## Paso 3 · Formato, montaje y permisos

```bash
sudo mkfs.ext4 -L RAID1 /dev/md1
sudo mkdir -p /mnt/raid1
sudo mount /dev/md1 /mnt/raid1
sudo chown alumno: /mnt/raid1
df -h /mnt/raid1
```

![mkfs.ext4 da formato a /dev/md1](../img/linux/R1-05-mkfs.png)

![/dev/md1 de 4,9G montado en /mnt/raid1](../img/linux/R1-06-mount.png)

!!! note "Mensaje de `mount` sobre `fstab`"
    Si `mount` dice *fstab ha sido modificado, pero systemd sigue utilizando la versión antigua*, es solo un aviso: se quita con `sudo systemctl daemon-reload`.

## Paso 4 · Hacerlo persistente

Los mismos tres pasos que en el RAID 0, cambiando `md0` por `md1`:

```bash
sudo mdadm --detail --scan /dev/md1 | sudo tee -a /etc/mdadm/mdadm.conf
sudo update-initramfs -u
echo "UUID=$(sudo blkid -s UUID -o value /dev/md1)  /mnt/raid1  ext4  defaults,nofail  0  2" | sudo tee -a /etc/fstab
```

![Línea ARRAY /dev/md1 añadida a mdadm.conf](../img/linux/R1-07-mdadmconf.png)

![update-initramfs -u](../img/linux/R1-08-initramfs.png)

![Línea del RAID 1 añadida a /etc/fstab](../img/linux/R1-09-fstab.png)

Prueba `fstab` y escribe un fichero:

```bash
sudo umount /mnt/raid1 && sudo systemctl daemon-reload && sudo mount -a && df -h /mnt/raid1
echo "Hola desde el RAID 1" > /mnt/raid1/prueba.txt
ls -l /mnt/raid1 && cat /mnt/raid1/prueba.txt
```

![mount -a vuelve a montar /dev/md1](../img/linux/R1-10-mounta.png)

![prueba.txt escrito y leído en /mnt/raid1](../img/linux/R1-11-prueba.png)

---

## Simulación de fallo y reconstrucción

Ahora comprobamos que el RAID 1 **sobrevive a la avería de un disco**. Vamos a:

1. Marcar `sde` como averiado.
2. Comprobar que los datos siguen ahí y que se puede escribir.
3. Quitar el disco «roto» y poner uno «nuevo».
4. Ver cómo el RAID se reconstruye solo.

### F1 · Marcar un disco como averiado

```bash
sudo mdadm /dev/md1 --fail /dev/sde
```

![mdadm --fail /dev/sde](../img/linux/R1-F1-fail.png)

```bash
cat /proc/mdstat
```

![md1 degradado: sde marcado con (F) y estado [2/1] [U_]](../img/linux/R1-F2-mdstat.png)

- `sde[1](F)`: la **F** indica *Faulty*, averiado.
- **`[2/1] [U_]`**: se esperan 2 discos, funciona 1. El guion bajo es el hueco del disco caído. El RAID está **degradado**.

### F2 · Los datos siguen accesibles

```bash
cat /mnt/raid1/prueba.txt
echo "Escrito con el RAID degradado" > /mnt/raid1/degradado.txt
ls /mnt/raid1
```

![Se lee prueba.txt y se escribe degradado.txt con un solo disco](../img/linux/R1-F3-datos.png)

Seguimos leyendo y escribiendo con normalidad con un solo disco. **Esa es la utilidad del RAID 1.**

```bash
sudo mdadm --detail /dev/md1 | tail -8
```

![mdadm --detail: un hueco removed y sde como faulty](../img/linux/R1-F4-detail.png)

### F3 · Retirar el disco averiado y poner uno nuevo

En un servidor real apagarías (o no, si admite *hot-swap*), cambiarías el disco físico y añadirías el nuevo. Aquí lo simulamos: sacamos `sde` del RAID y le borramos los metadatos para que parezca un disco recién comprado.

```bash
sudo mdadm /dev/md1 --remove /dev/sde
sudo mdadm --zero-superblock /dev/sde
```

![mdadm: hot removed /dev/sde from /dev/md1](../img/linux/R1-F5-remove.png)

### F4 · Añadir el disco y reconstruir

```bash
sudo mdadm /dev/md1 --add /dev/sde
cat /proc/mdstat
```

![Se añade sde y empieza la recovery con barra de progreso](../img/linux/R1-F6-add.png)

La línea `recovery` muestra cómo se copian los datos al disco nuevo. Cuando termina:

```bash
cat /proc/mdstat
cat /mnt/raid1/degradado.txt
```

![md1 vuelve a [2/2] [UU] y el fichero escrito en modo degradado sigue ahí](../img/linux/R1-F7-ok.png)

El RAID vuelve a estar en **`[UU]`** y el fichero que escribimos con un solo disco se ha copiado también al nuevo.

!!! tip "Fallo real desde VirtualBox"
    Para una prueba más realista: apaga la VM, en **Configuración ▸ Almacenamiento** quita uno de los discos del RAID 1 y arranca. Un RAID al que le falta un disco puede tardar unos segundos más en activarse durante el arranque. Cuando lo haga, `/proc/mdstat` mostrará `[U_]` y `/mnt/raid1` seguirá con tus ficheros. Gracias a `nofail`, aunque no llegara a montarse, el sistema arrancaría igualmente. Después añade un disco nuevo de 5 GB y usa `mdadm --add` como en el paso F4.

    Ojo: al quitar un disco, las letras de los siguientes se desplazan (`sdf` pasaría a ser `sde`, etc.). Comprueba los nombres con `lsblk` antes de usar `mdadm`.

---

**Anterior:** [← 1 · RAID 0](01-raid0.md) · **Siguiente:** [3 · RAID 5 →](03-raid5.md)
