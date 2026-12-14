---
title: "RAIDs Webmin · 1. Instalar mdadm y abrir RAID de Linux"
ra: ["RA3"]
ce: ["RA3.e", "RA3.h"]
tipo: "ejercicio"
publicar: true
fuentes:
  - "https://webmin.com/download/"
  - "https://wiki.debian.org/SoftwareRAID"
ultima_revision: "2026-12-14"
---

# Linux con Webmin · 1. Instalar mdadm y abrir el módulo RAID

Webmin no crea los RAID por sí mismo: usa la herramienta `mdadm` del sistema. Debian no la trae instalada, así que la instalamos **desde Webmin**.

---

## Paso 1 · Buscar el módulo RAID

Escribe **RAID** en el buscador del menú izquierdo y elige **RAID de Linux**.

![Buscador de Webmin con el resultado RAID de Linux](../img/webmin/W03-01-buscar-raid.png)

El módulo avisa de que falta `mdadm`:

![Ni las herramientas RAID ni los paquetes MDADM están instalados](../img/webmin/W03-02-modulo-sin-mdadm.png)

## Paso 2 · Instalar mdadm con «Paquetes de Software»

Ve a **Sistema ▸ Paquetes de Software** y abre la pestaña **Instalar un nuevo paquete**.

![Módulo Paquetes de Software, pestaña Instalar un nuevo paquete](../img/webmin/W03-04-paquetes.png)

Marca **Paquete desde APT**, escribe `mdadm` y pulsa **Instalar**.

![Paquete desde APT: mdadm; botón Instalar](../img/webmin/W03-06-apt-mdadm.png)

Confirma con **Instalar ahora**:

![Confirmación: instalar mdadm 4.4](../img/webmin/W03-07-confirmar.png)

Al terminar indica *Se instalaron correctamente 1 paquetes*. Fíjate en que el propio paquete crea `/etc/mdadm/mdadm.conf` y regenera el *initramfs*.

![Salida de la instalación: instalación completa](../img/webmin/W03-08-instalado.png)

## Paso 3 · Reajustar módulos

Para que Webmin coloque el módulo en su menú, pulsa **Reajusta módulos** (abajo del menú izquierdo).

![Actualizar módulos: comprobación de módulos utilizables](../img/webmin/W04-00-reajusta.png)

Ahora **RAID de Linux** aparece en **Hardware**, junto a **Particiones en Discos Locales**.

![Menú Hardware con Particiones en Discos Locales y RAID de Linux](../img/webmin/W04-02-menu-hardware.png)

## Paso 4 · Identificar los discos

Abre **Hardware ▸ Particiones en Discos Locales**. Webmin llama a los discos *SCSI dispositivo A, B, C…* (`/dev/sda`, `/dev/sdb`, …).

![Lista de discos: uno de 20 GB con 4 particiones y siete de 5 GB vacíos](../img/webmin/W04-05-discos.png)

!!! warning "Elige los discos por tamaño, no por letra"
    El disco del **sistema** es el de **20 GB con 4 particiones** (aquí el B). Los siete de **5 GB sin particiones** son los de datos. Las letras pueden cambiar entre arranques, sobre todo con controladoras VirtIO como la de las capturas (en el Mac). En el aula, con SATA, el sistema suele ser `sda`. No elijas nunca el disco del sistema ni sus particiones.

Reparto que usaremos:

| RAID | Nivel | Discos (Webmin) | Montaje |
| :--- | :--- | :--- | :--- |
| `/dev/md0` | RAID 0 | A + C | `/mnt/raid0` |
| `/dev/md1` | RAID 1 | D + E | `/mnt/raid1` |
| `/dev/md2` | RAID 5 | F + G + H | `/mnt/raid5` |

!!! note "md2 y no md5"
    Webmin numera los RAID por orden de creación, así que el RAID 5 se llama `/dev/md2`. El nombre no importa: lo que define el nivel es cómo se creó.

## Paso 5 · El módulo RAID de Linux

Abre **Hardware ▸ RAID de Linux**. Todavía no hay ningún RAID. Junto a **Crear dispositivo de RAID de nivel** se elige el nivel en la lista.

![Módulo RAID de Linux vacío, utilizando MDADM](../img/webmin/W04-03-raid-vacio.png)

Los niveles que nos interesan son **A franjas (RAID0)**, **Espejo (RAID1)** y **Redundante (RAID5)**:

![Lista de niveles con RAID0, RAID1 y RAID5 recuadrados](../img/webmin/W04-04-niveles.png)

---

Siguiente: [2 · RAID 0](02-raid0.md)
