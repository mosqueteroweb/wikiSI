---
title: "RAIDs Linux · 3. RAID 5 con mdadm (y simulación de fallo)"
ra: ["RA3"]
ce: ["RA3.e", "RA3.h"]
tipo: "ejercicio"
publicar: true
fuentes:
  - "https://wiki.debian.org/SoftwareRAID"
  - "https://raid.wiki.kernel.org/index.php/A_guide_to_mdadm"
ultima_revision: "2026-12-14"
---

# Linux por comandos · 3. RAID 5

**RAID 5 (bandas con paridad distribuida)** reparte los datos entre los discos y guarda además información de **paridad** con la que se puede reconstruir un disco perdido. Con 3 discos de 5 GB se aprovechan **10 GB** (la capacidad de N − 1 discos) y se aguanta la avería de **un** disco.

| Dispositivo RAID | Discos | Capacidad útil | Punto de montaje |
| :--- | :--- | :---: | :--- |
| `/dev/md5` | `/dev/sdf` + `/dev/sdg` + `/dev/sdh` | 10 GB | `/mnt/raid5` |

!!! tip "Cómo se reparten los datos y la paridad"
    El dibujo de la [portada](../index.md#bloques) explica qué son los bloques, las franjas y la paridad, y cómo se recupera un disco perdido.


---

## Paso 1 · Crear el RAID 5

```bash
sudo mdadm --create /dev/md5 --level=5 --raid-devices=3 /dev/sdf /dev/sdg /dev/sdh
```

`mdadm` pregunta si quieres activar el *write-intent bitmap*: responde `y`.

![mdadm crea /dev/md5 tras responder y a la pregunta del bitmap](../img/linux/R5-01b-create-y.png)

## Paso 2 · Construcción inicial de la paridad

```bash
cat /proc/mdstat
```

![md5 en construcción: [3/2] [UU_] y barra de recovery](../img/linux/R5-02-mdstat-sync.png)

Mientras calcula la paridad, `mdadm` trata el tercer disco como si se estuviera reconstruyendo: por eso verás `[UU_]` y la palabra `recovery`. Espera a que termine:

![md5 completo: [3/3] [UUU]](../img/linux/R5-03-mdstat-ok.png)

```bash
sudo mdadm --detail /dev/md5
```

![mdadm --detail /dev/md5: raid5, 10 GB útiles, 3 discos en active sync](../img/linux/R5-04-detail.png)

**Array Size** es ≈ 10 GB, mientras que **Used Dev Size** (lo que se usa de cada disco) es 5 GB. Los tres discos aparecen como *active sync*.

## Paso 3 · Formato, montaje y permisos

```bash
sudo mkfs.ext4 -L RAID5 /dev/md5
sudo mkdir -p /mnt/raid5
sudo mount /dev/md5 /mnt/raid5
sudo chown alumno: /mnt/raid5
df -h /mnt/raid5
```

![mkfs.ext4 da formato a /dev/md5](../img/linux/R5-05-mkfs.png)

![/dev/md5 de 9,8G montado en /mnt/raid5](../img/linux/R5-06-mount.png)

## Paso 4 · Hacerlo persistente

```bash
sudo mdadm --detail --scan /dev/md5 | sudo tee -a /etc/mdadm/mdadm.conf
sudo update-initramfs -u
echo "UUID=$(sudo blkid -s UUID -o value /dev/md5)  /mnt/raid5  ext4  defaults,nofail  0  2" | sudo tee -a /etc/fstab
```

![ARRAY /dev/md5 añadido a mdadm.conf](../img/linux/R5-07-mdadmconf.png)

![update-initramfs -u](../img/linux/R5-08-initramfs.png)

![Línea del RAID 5 añadida a /etc/fstab](../img/linux/R5-09-fstab.png)

```bash
sudo umount /mnt/raid5 && sudo systemctl daemon-reload && sudo mount -a && df -h /mnt/raid5
echo "Hola desde el RAID 5" > /mnt/raid5/prueba.txt
ls -l /mnt/raid5 && cat /mnt/raid5/prueba.txt
```

![mount -a vuelve a montar /dev/md5](../img/linux/R5-10-mounta.png)

![prueba.txt escrito y leído en /mnt/raid5](../img/linux/R5-11-prueba.png)

---

## Simulación de fallo y reconstrucción

Ahora «averiamos» el disco del medio, `sdg`.

### F1 · Marcar el disco como averiado

```bash
sudo mdadm /dev/md5 --fail /dev/sdg
cat /proc/mdstat
```

![mdadm --fail /dev/sdg](../img/linux/R5-F1-fail.png)

![md5 degradado: sdg con (F) y estado [3/2] [U_U]](../img/linux/R5-F2-mdstat.png)

**`[3/2] [U_U]`**: funcionan 2 de 3 discos y el hueco está en el centro, donde estaba `sdg`.

### F2 · Los datos siguen accesibles

Los bloques que estaban en `sdg` ya no existen, pero `mdadm` los **recalcula al vuelo** a partir de los otros dos discos y de la paridad.

```bash
cat /mnt/raid5/prueba.txt
echo "Escrito con el RAID 5 degradado" > /mnt/raid5/degradado.txt
ls /mnt/raid5
sudo mdadm --detail /dev/md5 | tail -9
```

![Lectura y escritura con el RAID 5 degradado](../img/linux/R5-F3-datos.png)

![mdadm --detail: hueco removed y sdg faulty](../img/linux/R5-F4-detail.png)

!!! danger "Un RAID 5 degradado ya no tiene protección"
    Mientras falte un disco, **cualquier otro fallo hace perder todo el volumen**. Por eso hay que sustituir el disco averiado cuanto antes.

### F3 · Sustituir el disco y reconstruir

```bash
sudo mdadm /dev/md5 --remove /dev/sdg
sudo mdadm --zero-superblock /dev/sdg
sudo mdadm /dev/md5 --add /dev/sdg
cat /proc/mdstat
```

![sdg retirado del RAID y con los metadatos borrados](../img/linux/R5-F5-remove.png)

![sdg añadido de nuevo y reconstrucción en curso](../img/linux/R5-F6-add.png)

Cuando termina la reconstrucción:

```bash
cat /proc/mdstat
cat /mnt/raid5/degradado.txt
```

![md5 vuelve a [3/3] [UUU] y el fichero escrito en modo degradado se conserva](../img/linux/R5-F7-ok.png)

---

**Anterior:** [← 2 · RAID 1](02-raid1.md) · **Siguiente:** [4 · Reiniciar y comprobar →](04-comprobacion.md)
