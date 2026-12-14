---
title: "RAIDs Linux · 4. Reiniciar y comprobar la persistencia"
ra: ["RA3"]
ce: ["RA3.e", "RA3.h"]
tipo: "ejercicio"
publicar: true
fuentes:
  - "https://wiki.debian.org/SoftwareRAID"
ultima_revision: "2026-12-14"
---

# Linux por comandos · 4. Reiniciar y comprobar

La prueba de fuego: reiniciar la máquina y comprobar que los tres RAID **vuelven solos**, con el mismo nombre, montados en su carpeta y con permiso de lectura y escritura.

## Paso 1 · Revisar la configuración antes de reiniciar

```bash
grep ARRAY /etc/mdadm/mdadm.conf
grep raid /etc/fstab
```

![Tres líneas ARRAY en mdadm.conf y tres líneas UUID en fstab](../img/linux/Z-01-conf.png)

Debe haber **tres líneas `ARRAY`** (md0, md1 y md5) y **tres líneas en `fstab`** (`/mnt/raid0`, `/mnt/raid1` y `/mnt/raid5`).

## Paso 2 · Reiniciar

```bash
sudo reboot
```

## Paso 3 · Comprobar los RAID tras el arranque

Abre de nuevo un terminal:

```bash
cat /proc/mdstat
```

![Tras reiniciar: md1 [UU], md5 [UUU] y md0 activos](../img/linux/Z-04-mdstat.png)

Los tres RAID están activos, completos y **con el mismo nombre** que les dimos (`md0`, `md1`, `md5`). Si no hubiéramos guardado `mdadm.conf` y regenerado el *initramfs*, lo normal sería verlos como `md127`, `md126`…

## Paso 4 · Comprobar que están montados

```bash
lsblk -o NAME,SIZE,TYPE,MOUNTPOINTS /dev/sd[b-h]
df -h /mnt/raid0 /mnt/raid1 /mnt/raid5
```

![lsblk muestra cada disco con su RAID y su punto de montaje; df muestra los tres volúmenes](../img/linux/Z-05-df.png)

`lsblk` dibuja la relación: cada disco (`sdb`…`sdh`) pertenece a un RAID (`md0`, `md1`, `md5`) y cada RAID está montado en su carpeta. Con `df` se ve el tamaño útil de cada nivel: **10 GB** el RAID 0, **5 GB** el RAID 1 y **10 GB** el RAID 5, todos con discos de 5 GB.

## Paso 5 · Leer y escribir tras el reinicio

```bash
for r in raid0 raid1 raid5; do date > /mnt/$r/tras-reiniciar.txt; done
ls -l /mnt/raid0 /mnt/raid1 /mnt/raid5
```

![Cada RAID conserva sus ficheros anteriores y tiene el nuevo tras-reiniciar.txt](../img/linux/Z-06-escritura.png)

Están los ficheros de antes (`prueba.txt` y `degradado.txt`) y el nuevo `tras-reiniciar.txt`, escrito sin `sudo` gracias al `chown` que hicimos al montar.

## Paso 6 · Almacenamiento en uso

Llenamos parte de cada RAID con ficheros grandes para ver el espacio ocupado:

```bash
dd if=/dev/zero of=/mnt/raid5/relleno.bin bs=1M count=3000 status=none
dd if=/dev/zero of=/mnt/raid0/relleno.bin bs=1M count=2000 status=none
dd if=/dev/zero of=/mnt/raid1/relleno.bin bs=1M count=1500 status=none
df -h /mnt/raid0 /mnt/raid1 /mnt/raid5
```

![df -h: el RAID 0 al 22 %, el RAID 1 al 33 % y el RAID 5 al 32 %](../img/linux/Z-07-usado.png)

Lo mismo en el entorno gráfico. En el **gestor de archivos** (Nemo) abre `/mnt/raid5`: la barra inferior muestra el espacio libre del RAID.

![Nemo mostrando el contenido de /mnt/raid5 y su espacio libre](../img/linux/Z-08-nemo.png)

Y en la aplicación **Discos** (`gnome-disks`) aparecen los tres conjuntos RAID en la lista de la izquierda. Al seleccionar uno se ve su tamaño, el porcentaje ocupado y dónde está montado:

![Discos: conjuntos RAID-5, RAID-1 y RAID-0; el RAID-5 al 31,9 % montado en /mnt/raid5](../img/linux/Z-09-discos-raid5.png)

---

## Resumen de comandos

```bash
# Instalar
sudo apt install mdadm

# Crear (cambia nivel, número y discos)
sudo mdadm --create /dev/md0 --level=0 --raid-devices=2 /dev/sdb /dev/sdc
sudo mdadm --create /dev/md1 --level=1 --raid-devices=2 /dev/sdd /dev/sde
sudo mdadm --create /dev/md5 --level=5 --raid-devices=3 /dev/sdf /dev/sdg /dev/sdh

# Estado
cat /proc/mdstat
sudo mdadm --detail /dev/mdX

# Formato y montaje
sudo mkfs.ext4 -L ETIQUETA /dev/mdX
sudo mkdir -p /mnt/raidX && sudo mount /dev/mdX /mnt/raidX

# Persistencia
sudo mdadm --detail --scan /dev/mdX | sudo tee -a /etc/mdadm/mdadm.conf
sudo update-initramfs -u
echo "UUID=$(sudo blkid -s UUID -o value /dev/mdX)  /mnt/raidX  ext4  defaults,nofail  0  2" | sudo tee -a /etc/fstab
sudo systemctl daemon-reload && sudo mount -a

# Fallo y sustitución
sudo mdadm /dev/mdX --fail /dev/sdY
sudo mdadm /dev/mdX --remove /dev/sdY
sudo mdadm /dev/mdX --add /dev/sdZ
```

---

**Anterior:** [← 3 · RAID 5](03-raid5.md) · **Volver al índice:** [RAIDs](../index.md)
