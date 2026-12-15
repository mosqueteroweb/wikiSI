---
title: "RAIDs · Guías paso a paso de RAID 0, 1 y 5"
ra: ["RA3"]
ce: ["RA3.e", "RA3.h"]
tipo: "indice"
publicar: true
fuentes:
  - "https://raid.wiki.kernel.org/index.php/A_guide_to_mdadm"
  - "https://wiki.debian.org/SoftwareRAID"
  - "https://learn.microsoft.com/es-es/windows-server/storage/storage-spaces/overview"
  - "https://webmin.com/docs/modules/linux-raid/"
ultima_revision: "2026-12-14"
---

# RAIDs · Guías paso a paso de RAID 0, 1 y 5

Tres escenarios, cada uno en **su propia máquina virtual de VirtualBox**, para crear los tres niveles RAID más usados y dejarlos **persistentes**: al reiniciar, los volúmenes vuelven a estar montados y se puede leer y escribir en ellos.

| Escenario | Sistema | Herramienta | Guías |
| :--- | :--- | :--- | :--- |
| **1 · Linux por comandos** | Debian 13 / Linux Mint | `mdadm`, `mkfs`, `/etc/fstab` | [Empezar](linux-comandos/00-preparar.md) |
| **2 · Linux con Webmin** | Debian 13 / Linux Mint | Webmin (navegador) | [Empezar](webmin/00-instalar.md) |
| **3 · Windows 11 gráfico** | Windows 11 | Espacios de almacenamiento | [Empezar](windows/00-preparar.md) |

Antes de cualquiera de ellos, prepara los discos: [Preparar la VM y los 7 discos en VirtualBox](preparacion-virtualbox.md).

---

## Los tres niveles en una tabla

![Comparativa visual de niveles RAID 0, 1, 5 y 10](assets/ra3-niveles-raid-0-1-5-10.svg)

| Nivel | Nombre | Discos en estas guías | Capacidad útil (discos de 5 GB) | ¿Aguanta que falle un disco? | En Windows se llama |
| :--- | :--- | :---: | :---: | :---: | :--- |
| **RAID 0** | Bandas (*striping*) | 2 | 10 GB | ❌ No: se pierde todo | Espacio **Simple** |
| **RAID 1** | Espejo (*mirroring*) | 2 | 5 GB | ✅ Sí, 1 de 2 | Espacio de **reflejo doble** |
| **RAID 5** | Bandas con paridad distribuida | 3 | 10 GB | ✅ Sí, 1 de 3 | Espacio de **paridad** |

!!! danger "Un RAID no es una copia de seguridad"
    RAID 1 y RAID 5 te protegen de la **avería de un disco**. Si borras un fichero, lo cifra un *ransomware* o se corrompe el sistema de archivos, el daño se copia al instante a todos los discos del conjunto. Las copias de seguridad siguen siendo obligatorias.

Repaso teórico completo: [RA3 · Discos, LVM y RAID](https://mosqueteroweb.github.io/wikiSI/conceptos/ra3-particiones-lvm-raid-administracion-discos/).

---

## Entorno y presupuesto de RAM

Solo se enciende **una VM a la vez**, así que el consumo queda muy por debajo del límite de 10–12 GB del aula.

| VM | SO invitado | RAM asignada | vCPUs | Discos virtuales | Adaptador de red |
| :--- | :--- | :--- | :---: | :--- | :--- |
| `RAID-Debian` | Debian 13 (Cinnamon) o Linux Mint | 4096 MB | 2 | 20 GB sistema + **7 × 5 GB** (VDI dinámicos) | NAT |
| `RAID-Webmin` | Debian 13 (Cinnamon) o Linux Mint | 4096 MB | 2 | 20 GB sistema + **7 × 5 GB** | NAT (Webmin se abre dentro de la VM en https://localhost:10000) |
| `RAID-Win11` | Windows 11 | 4096 MB | 2 | 64 GB sistema + **7 × 5 GB** | NAT |

Reparto de los 7 discos de datos en cada VM:

| Discos | Uso |
| :--- | :--- |
| Disco 1 y 2 | RAID 0 |
| Disco 3 y 4 | RAID 1 |
| Disco 5, 6 y 7 | RAID 5 |

!!! info "Sobre las capturas"
    Las capturas se han hecho con **VirtualBox 7.2** en un Mac con procesador ARM, usando **Debian 13 con escritorio Cinnamon** (el mismo escritorio de Linux Mint, que no existe para ARM) y **Windows 11 para ARM**. Las ventanas de VirtualBox, los comandos de Linux, Webmin y los Espacios de almacenamiento de Windows son **idénticos** a los del aula con MAX sobre x86. Donde haya alguna diferencia, la guía lo indica con un aviso.
