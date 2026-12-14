---
title: "RAIDs Linux · 0. Preparar el sistema e instalar mdadm"
ra: ["RA3"]
ce: ["RA3.e", "RA3.h"]
tipo: "ejercicio"
publicar: true
fuentes:
  - "https://wiki.debian.org/SoftwareRAID"
  - "https://raid.wiki.kernel.org/index.php/A_guide_to_mdadm"
ultima_revision: "2026-12-14"
---

# Linux por comandos · 0. Preparar el sistema

**Escenario 1 de 3.** En esta guía creamos los tres RAID **solo con comandos** en un terminal de Linux, con la herramienta `mdadm`. Al final, los tres volúmenes se montan solos al arrancar y se puede leer y escribir en ellos.

| Paso | Página |
| :---: | :--- |
| 0 | **Preparar el sistema** (esta página) |
| 1 | [RAID 0 con `sdb` y `sdc`](01-raid0.md) |
| 2 | [RAID 1 con `sdd` y `sde` + fallo y reconstrucción](02-raid1.md) |
| 3 | [RAID 5 con `sdf`, `sdg` y `sdh` + fallo y reconstrucción](03-raid5.md) |
| 4 | [Reiniciar y comprobar que todo sigue ahí](04-comprobacion.md) |

## Requisitos

| VM | SO invitado | RAM asignada | vCPUs | Discos virtuales | Adaptador de red |
| :--- | :--- | :--- | :---: | :--- | :--- |
| `RAID-Debian` | Debian 13 (Cinnamon) o Linux Mint | 4096 MB | 2 | 20 GB sistema + **7 × 5 GB** | NAT (necesita Internet para `apt`) |

- La VM tiene ya los **7 discos de 5 GB** conectados: [Preparar la VM y los 7 discos](../preparacion-virtualbox.md).
- Un usuario con permiso de `sudo`. En las capturas es `alumno`.

!!! note "Debian o Linux Mint"
    Las capturas son de **Debian 13 con escritorio Cinnamon**. En **Linux Mint** (y en Ubuntu o MAX) los comandos y las salidas son los mismos: Mint está basado en Ubuntu, que a su vez está basado en Debian, y usa el mismo terminal y las mismas rutas (`/etc/mdadm/mdadm.conf`, `/etc/fstab`).

---

## Paso 1 · Abrir un terminal e identificar los discos

Abre un terminal (**Ctrl + Alt + T**) y lista los dispositivos de bloque:

```bash
lsblk
```

![lsblk muestra sda con el sistema y los discos vacíos sdb a sdh de 5 GB](../img/linux/L00-01-lsblk.png)

- `sda` es el disco del sistema: tiene particiones y está montado en `/` y `/boot/efi`.
- De `sdb` a `sdh` son los **7 discos vacíos** de 5 GB, sin particiones ni punto de montaje.

!!! warning "Comprueba los nombres en tu equipo"
    Normalmente el disco del sistema es `sda` y los nuevos van de `sdb` a `sdh`, pero depende del orden en que los conectaste en VirtualBox. **Si usas un disco equivocado, borras sus datos.** Fíjate siempre en el tamaño (5G) y en que no tengan particiones.

## Paso 2 · Actualizar la lista de paquetes

```bash
sudo apt update
```

Te pedirá la contraseña de tu usuario. Mientras la escribes no se ve nada en pantalla: es normal.

![apt update pide la contraseña de sudo y actualiza los repositorios](../img/linux/L00-02b-update.png)

## Paso 3 · Instalar mdadm

`mdadm` es la herramienta estándar de Linux para crear y administrar RAID por software.

```bash
sudo apt install -y mdadm
```

![Instalación del paquete mdadm](../img/linux/L00-03-install.png)

Al instalarse genera un `/etc/mdadm/mdadm.conf` inicial y regenera el *initramfs*. Más adelante volveremos a los dos.

## Paso 4 · Comprobar que los discos están limpios

Antes de crear un RAID conviene confirmar que ningún disco pertenece ya a otro:

```bash
sudo mdadm --examine /dev/sd[b-h]
```

`/dev/sd[b-h]` es un patrón del *shell*: equivale a escribir `/dev/sdb /dev/sdc … /dev/sdh`.

![mdadm --examine: No md superblock detected en los siete discos](../img/linux/L00-04-examine.png)

*No md superblock detected* significa que el disco no tiene metadatos de RAID. Podemos usarlo.

!!! tip "¿Y si un disco tuviera restos de un RAID anterior?"
    Bórralos con `sudo mdadm --zero-superblock /dev/sdX`, siempre que **estés seguro** de que ese disco no tiene nada que quieras conservar.

---

**Siguiente:** [1 · RAID 0 →](01-raid0.md)
