---
title: "RAIDs Linux · 1. RAID 0 con mdadm"
ra: ["RA3"]
ce: ["RA3.e"]
tipo: "ejercicio"
publicar: true
fuentes:
  - "https://wiki.debian.org/SoftwareRAID"
  - "https://raid.wiki.kernel.org/index.php/A_guide_to_mdadm"
ultima_revision: "2026-12-14"
---

# Linux por comandos · 1. RAID 0

**RAID 0 (bandas)** reparte los datos entre los dos discos: se suma su capacidad (5 + 5 = 10 GB) y se lee y escribe más rápido. **No tiene redundancia**: si falla cualquiera de los dos discos, se pierde todo el volumen.

| Dispositivo RAID | Discos | Capacidad útil | Punto de montaje |
| :--- | :--- | :---: | :--- |
| `/dev/md0` | `/dev/sdb` + `/dev/sdc` | 10 GB | `/mnt/raid0` |

Los pasos son los mismos para los tres niveles:

1. **Crear** el RAID con `mdadm --create`.
2. **Dar formato** al dispositivo `/dev/mdX` con un sistema de archivos.
3. **Montarlo** en una carpeta.
4. **Hacerlo persistente**: guardarlo en `mdadm.conf`, regenerar el *initramfs* y añadirlo a `/etc/fstab`.

---

## Paso 1 · Crear el RAID 0

```bash
sudo mdadm --create /dev/md0 --level=0 --raid-devices=2 /dev/sdb /dev/sdc
```

| Opción | Significado |
| :--- | :--- |
| `--create /dev/md0` | Crea un RAID nuevo que se llamará `/dev/md0` |
| `--level=0` | Nivel RAID 0 |
| `--raid-devices=2` | Número de discos del RAID |
| `/dev/sdb /dev/sdc` | Los discos que lo forman |

![mdadm crea el array /dev/md0](../img/linux/R0-01-create.png)

## Paso 2 · Comprobar su estado

El fichero `/proc/mdstat` resume todos los RAID activos:

```bash
cat /proc/mdstat
```

![/proc/mdstat muestra md0 activo como raid0 con sdb y sdc](../img/linux/R0-02-mdstat.png)

Para ver todos los detalles:

```bash
sudo mdadm --detail /dev/md0
```

![mdadm --detail: nivel raid0, 10 GB, estado clean y los dos discos activos](../img/linux/R0-03-detail.png)

Fíjate en **Raid Level: raid0**, **Array Size** (≈ 10 GB, la suma de los dos discos), **State: clean** y, al final, los dos discos en estado *active sync*.

## Paso 3 · Dar formato con ext4

El RAID se comporta como un disco nuevo: hay que crearle un sistema de archivos. Con `-L` le ponemos una etiqueta.

```bash
sudo mkfs.ext4 -L RAID0 /dev/md0
```

![mkfs.ext4 da formato a /dev/md0](../img/linux/R0-04-mkfs.png)

## Paso 4 · Montarlo y darle permisos a tu usuario

```bash
sudo mkdir -p /mnt/raid0
sudo mount /dev/md0 /mnt/raid0
sudo chown alumno: /mnt/raid0
df -h /mnt/raid0
```

Cambia `alumno` por tu usuario. El `chown` sirve para que puedas escribir en el RAID sin `sudo`.

![df -h muestra /dev/md0 de 9,8G montado en /mnt/raid0](../img/linux/R0-05-mount.png)

En la captura los cuatro comandos van en una línea, unidos con `&&` (cada uno se ejecuta solo si el anterior ha ido bien).

---

## Paso 5 · Hacerlo persistente (I): `mdadm.conf`

Ahora mismo el RAID funciona, pero tras reiniciar podría aparecer con otro nombre (por ejemplo `/dev/md127`) o no montarse. Para evitarlo, guardamos su definición en `/etc/mdadm/mdadm.conf`:

```bash
sudo mdadm --detail --scan /dev/md0 | sudo tee -a /etc/mdadm/mdadm.conf
```

![Se añade la línea ARRAY /dev/md0 con su UUID a mdadm.conf](../img/linux/R0-06-mdadmconf.png)

- `mdadm --detail --scan` escribe la línea `ARRAY …` que identifica el RAID por su UUID.
- `sudo tee -a` la **añade** (`-a`, *append*) al final del fichero con permisos de administrador. Un `>>` normal no funcionaría con `sudo`.

!!! danger "Usa siempre `tee -a`"
    Sin la `-a`, `tee` **sobrescribe** el fichero entero y perderías lo que hubiera en él.

## Paso 6 · Hacerlo persistente (II): regenerar el initramfs

El *initramfs* es el sistema mínimo que arranca antes que el disco del sistema. Lleva una copia de `mdadm.conf`, así que hay que regenerarlo para que conozca el RAID nuevo:

```bash
sudo update-initramfs -u
```

![update-initramfs regenera el initrd](../img/linux/R0-07-initramfs.png)

## Paso 7 · Hacerlo persistente (III): `/etc/fstab`

`/etc/fstab` indica qué se monta al arrancar y dónde. Lo correcto es identificar el sistema de archivos por su **UUID**, que no cambia aunque cambie el nombre del dispositivo. Primero lo consultamos:

```bash
sudo blkid /dev/md0
```

![blkid muestra el UUID, la etiqueta RAID0 y el tipo ext4](../img/linux/R0-08-blkid.png)

Ahora añadimos la línea a `fstab`. Este comando la construye con el UUID automáticamente:

```bash
echo "UUID=$(sudo blkid -s UUID -o value /dev/md0)  /mnt/raid0  ext4  defaults,nofail  0  2" | sudo tee -a /etc/fstab
```

![La línea UUID=… /mnt/raid0 ext4 defaults,nofail 0 2 se añade a fstab](../img/linux/R0-09-fstab.png)

??? note "Alternativa: editar fstab a mano con nano"
    ```bash
    sudo nano /etc/fstab
    ```
    Añade al final una línea como esta, con **tu** UUID (el que te ha dado `blkid`):
    ```text
    UUID=908125b7-24d5-4702-ad0c-10a8a804da5a  /mnt/raid0  ext4  defaults,nofail  0  2
    ```
    Guarda con **Ctrl + O**, **Intro**, y sal con **Ctrl + X**.

| Campo | Valor | Significado |
| :--- | :--- | :--- |
| 1 | `UUID=…` | Qué se monta |
| 2 | `/mnt/raid0` | Dónde se monta |
| 3 | `ext4` | Tipo de sistema de archivos |
| 4 | `defaults,nofail` | Opciones. `nofail` hace que, si el RAID falla, el equipo **arranque igualmente** en vez de quedarse en modo de emergencia |
| 5 | `0` | Copia con `dump` (en desuso) |
| 6 | `2` | Orden de comprobación con `fsck` (2 = después de la raíz) |

Comprueba cómo ha quedado el fichero:

```bash
cat /etc/fstab
```

![La última línea de /etc/fstab es la del RAID 0](../img/linux/R0-10-catfstab.png)

## Paso 8 · Probar `fstab` sin reiniciar

Un error en `fstab` puede impedir que el sistema arranque bien. Por eso lo probamos antes: desmontamos y le pedimos al sistema que monte todo lo que diga `fstab`.

```bash
sudo umount /mnt/raid0
sudo systemctl daemon-reload
sudo mount -a
df -h /mnt/raid0
```

![Tras mount -a, /dev/md0 vuelve a estar montado en /mnt/raid0](../img/linux/R0-11-mounta.png)

Si `mount -a` no da ningún error y `df` muestra el RAID montado, `fstab` está bien.

## Paso 9 · Escribir y leer

```bash
echo "Hola desde el RAID 0" > /mnt/raid0/prueba.txt
ls -l /mnt/raid0
cat /mnt/raid0/prueba.txt
```

![Se crea prueba.txt en /mnt/raid0 y se lee su contenido](../img/linux/R0-12-prueba.png)

La carpeta `lost+found` la crea `mkfs.ext4`: es donde `fsck` deja los fragmentos que recupera.

!!! question "¿Por qué el RAID 0 no tiene simulación de fallo?"
    Porque no tiene redundancia: si «fallas» uno de sus discos, el RAID entero deja de funcionar y los datos se pierden. Ese es justamente el motivo por el que solo se usa para datos temporales o fáciles de regenerar.

---

**Anterior:** [← 0 · Preparar](00-preparar.md) · **Siguiente:** [2 · RAID 1 →](02-raid1.md)
