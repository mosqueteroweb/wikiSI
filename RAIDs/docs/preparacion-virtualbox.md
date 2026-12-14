---
title: "RAIDs · Preparar la VM y los 7 discos en VirtualBox"
ra: ["RA2", "RA3"]
ce: ["RA2.g", "RA3.e"]
tipo: "ejercicio"
publicar: true
fuentes:
  - "https://www.virtualbox.org/manual/topics/storage.html"
ultima_revision: "2026-12-14"
---

# Preparar la VM y los 7 discos en VirtualBox

Los tres escenarios empiezan igual: una VM con su sistema ya instalado y **7 discos virtuales vacíos** de 5 GB conectados a ella. Esta página explica cómo crearlos, tanto desde la interfaz gráfica de VirtualBox como con `VBoxManage`.

| Disco | Nombre del fichero | Tamaño | Lo usaremos para |
| :--- | :--- | :---: | :--- |
| 1 | `raid0-a.vdi` | 5 GB | RAID 0 |
| 2 | `raid0-b.vdi` | 5 GB | RAID 0 |
| 3 | `raid1-a.vdi` | 5 GB | RAID 1 |
| 4 | `raid1-b.vdi` | 5 GB | RAID 1 |
| 5 | `raid5-a.vdi` | 5 GB | RAID 5 |
| 6 | `raid5-b.vdi` | 5 GB | RAID 5 |
| 7 | `raid5-c.vdi` | 5 GB | RAID 5 |

!!! tip "Haz una instantánea antes de empezar"
    Con la VM apagada y recién instalada, crea una instantánea (**Máquina ▸ Tomar instantánea**) llamada `antes-de-RAID`. Si algo sale mal, vuelves a ella en segundos.

---

## Opción A · Desde la interfaz gráfica

1. Apaga la VM. Los discos se añaden con la máquina **apagada**, no suspendida.
2. Selecciona la VM y pulsa **Configuración ▸ Almacenamiento**.
3. Selecciona el controlador donde está el disco del sistema (**Controlador: SATA** en el aula) y pulsa el icono **Añadir disco duro** (el disco con el signo **+**).
4. En el **Selector de medios de disco duro**, pulsa **Crear**.
5. Elige **VDI (VirtualBox Disk Image)**, **Reservado dinámicamente**, ponle de nombre `raid0-a` y tamaño **5,00 GB**. Pulsa **Terminar**.
6. Con el disco nuevo seleccionado en la lista, pulsa **Seleccionar**. Ya aparece colgando del controlador.
7. Repite los pasos 3 a 6 para los otros seis discos (`raid0-b`, `raid1-a`, `raid1-b`, `raid5-a`, `raid5-b` y `raid5-c`).
8. Pulsa **Aceptar**. En la ficha de la VM verás los 8 discos (sistema + 7).

!!! warning "Discos del mismo tamaño"
    Todos los discos de un mismo RAID deben tener el **mismo tamaño**. Si uno es mayor, el RAID solo aprovecha el tamaño del más pequeño.

---

## Opción B · Con `VBoxManage` (más rápido)

Desde un terminal del anfitrión (MAX), con la VM apagada. Cambia `RAID-Debian` por el nombre de tu VM y `SATA` por el nombre de su controlador:

```bash
VM="RAID-Debian"
CARPETA="$HOME/VirtualBox VMs/$VM"
PUERTO=1
for d in raid0-a raid0-b raid1-a raid1-b raid5-a raid5-b raid5-c; do
  VBoxManage createmedium disk --filename "$CARPETA/$d.vdi" --size 5120 --format VDI
  VBoxManage storageattach "$VM" --storagectl "SATA" --port $PUERTO --device 0 \
    --type hdd --medium "$CARPETA/$d.vdi"
  PUERTO=$((PUERTO+1))
done
VBoxManage showvminfo "$VM" | grep -i vdi
```

Si tu controlador SATA tiene pocos puertos, amplíalo antes con `VBoxManage storagectl "$VM" --name SATA --portcount 10`.

---

## Siguiente paso

Arranca la VM y sigue la guía de tu escenario:

- [Escenario 1 · Linux por comandos](linux-comandos/00-preparar.md)
