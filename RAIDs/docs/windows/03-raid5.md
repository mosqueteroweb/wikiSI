---
title: "RAIDs Windows · 3. RAID 5 (paridad) y simulación de fallo"
ra: ["RA3"]
ce: ["RA3.e", "RA3.h"]
tipo: "ejercicio"
publicar: true
fuentes:
  - "https://learn.microsoft.com/es-es/windows-server/storage/storage-spaces/overview"
  - "https://learn.microsoft.com/en-us/troubleshoot/windows-server/backup-and-storage/manage-disks-standalone-storage-spaces"
  - "https://learn.microsoft.com/en-us/previous-versions/windows/it-pro/windows-server-2012-r2-and-2012/dn782852(v=ws.11)"
ultima_revision: "2026-12-15"
---

# Windows 11 · 3. RAID 5 (paridad) y simulación de fallo

Un espacio de **Paridad** reparte los datos y la información de paridad entre todos los discos, como un **RAID 5**. Necesita al menos **3 discos** y aguanta que falle **uno**.

!!! tip "Cómo se reparten los datos y la paridad"
    El dibujo de la [portada](../index.md#bloques) explica qué son los bloques, las franjas y la paridad, y cómo se recupera un disco perdido.

| Grupo | Espacio | Discos | Letra | Tamaño del espacio |
| :--- | :--- | :--- | :---: | :---: |
| Grupo RAID5 | RAID5 | Disco 5 + 6 + 7 | G: | 8 GB (ocupa 12 GB con la paridad) |

---

## Paso 1 · Crear el grupo

Pulsa **Crear un nuevo grupo y espacios de almacenamiento**. Solo quedan los discos 5, 6 y 7: déjalos **los tres marcados** y pulsa **Crear grupo**.

![Discos 5, 6 y 7 marcados](../img/windows/P01-paridad-discos.png)

## Paso 2 · Nombre, resistencia y tamaño

Escribe el nombre **RAID5**, deja la letra **G:** y abre **Tipo de resistencia**:

![Lista Tipo de resistencia abierta](../img/windows/P03-paridad-resistencia.png)

Elige **Paridad**. La ayuda recuerda que necesita al menos tres unidades:

![Paridad elegida](../img/windows/P03b-paridad-elegida.png)

En **Tamaño (máximo)** escribe **8** GB. Con la paridad, el espacio gastará **12,0 GB** del grupo (un tercio se dedica a paridad):

![Tamaño 8 GB, incluyendo resistencia 12,0 GB](../img/windows/P04-paridad-tamano.png)

Pulsa **Crear espacio de almacenamiento**:

![RAID5 (G:) Paridad 8,00 GB en estado Aceptar](../img/windows/P05-paridad-creado.png)

Cambia el nombre del grupo a **Grupo RAID5** como en el [RAID 0](01-raid0.md#paso-4-cambiar-el-nombre-del-grupo).

---

## Simulación de fallo y reparación

Se hace igual que en el [RAID 1](02-raid1.md#simulacion-de-fallo-y-reparacion), con el **Disco 6** (puerto SATA 6).

### F1 · «Romper» el Disco 6

Con la VM apagada:

```bash
VBoxManage storageattach "$VM" --storagectl "SATA" --port 6 --medium none
```

### F2 · La unidad G: sigue funcionando

Al arrancar, el **Grupo RAID5** está en **Advertencia** y el espacio con **Resistencia reducida**, igual que le pasaba al RAID 1. La unidad **G:** se abre con todos sus ficheros:

![G: con datos-4G.bin, despues-del-reinicio y prueba tras el fallo](../img/windows/F04-g-sigue-funcionando.png)

### F3 · Agregar un disco nuevo

Apaga, conecta un disco vacío en el puerto 6 y arranca:

```bash
VBoxManage createmedium disk --filename "nuevo6.vdi" --size 5120
VBoxManage storageattach "$VM" --storagectl "SATA" --port 6 --type hdd --medium "nuevo6.vdi"
```

En **Espacios de almacenamiento**, con **Cambiar configuración** activado, pulsa **Agregar unidades** en el **Grupo RAID5**:

![Grupo RAID5: Agregar unidades](../img/windows/P06-raid5-agregar.png)

Marca el **Disco 6** y pulsa **Agregar unidades**:

![Agregar unidades: Disco 6](../img/windows/P07-raid5-agregar-disco.png)

### F4 · Reparar y quitar el disco perdido

Igual que en el RAID 1, Windows no repara solo ([por qué](02-raid1.md#f4-reparar-y-quitar-el-disco-perdido-con-powershell)). En **PowerShell como administrador**, los mismos pasos cambiando el nombre del grupo y del espacio: localizar el disco perdido, retirarlo, reparar, quitarlo y comprobar:

```powershell
$p = Get-PhysicalDisk -StoragePool (Get-StoragePool 'Grupo RAID5') | Where OperationalStatus -eq 'Lost Communication'
$p | Set-PhysicalDisk -Usage Retired
Repair-VirtualDisk -FriendlyName RAID5
Remove-PhysicalDisk -PhysicalDisks $p -StoragePoolFriendlyName 'Grupo RAID5' -Confirm:$false
Get-VirtualDisk | ft FriendlyName,ResiliencySettingName,OperationalStatus,HealthStatus -auto
```

Al final, los tres espacios están **OK** y **Healthy**:

![RAID5, RAID1 y RAID0 OK y Healthy](../img/windows/F10-ps-reparar-raid5.png)

En el Panel de control, los tres discos del **Grupo RAID5** están en **Aceptar**:

![Las tres unidades físicas del Grupo RAID5 en Aceptar](../img/windows/F12-raid5-reparado.png)

Siguiente: [4 · Datos, reinicio y comprobación](04-comprobar.md)
