---
title: "RAIDs Windows · 2. RAID 1 (reflejo doble) y simulación de fallo"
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

# Windows 11 · 2. RAID 1 (reflejo doble) y simulación de fallo

Un espacio de **Reflejo doble** guarda **dos copias** de cada dato en discos distintos, como un **RAID 1**. Si falla un disco, los datos siguen en el otro.

| Grupo | Espacio | Discos | Letra | Tamaño del espacio |
| :--- | :--- | :--- | :---: | :---: |
| Grupo RAID1 | RAID1 | Disco 3 + Disco 4 | F: | 4 GB (ocupa 8 GB con la copia) |

---

## Paso 1 · Crear el grupo

En **Espacios de almacenamiento** pulsa otra vez **Crear un nuevo grupo y espacios de almacenamiento**. Los discos 1 y 2 ya no salen. **Deja marcados solo el Disco 3 y el Disco 4** y pulsa **Crear grupo**.

![Disco 3 y Disco 4 marcados](../img/windows/M01-reflejo-discos.png)

## Paso 2 · Nombre, resistencia y tamaño

Ahora la resistencia que propone, **Reflejo doble**, es la que queremos. Escribe el nombre **RAID1** y deja la letra **F:**:

![Nombre RAID1, letra F: y Reflejo doble](../img/windows/M03-reflejo-nombre.png)

En **Tamaño (máximo)** escribe **4** GB. Fíjate en la línea **Incluyendo resistencia: 8,00 GB**: como hay dos copias, el espacio gasta el doble en el grupo.

![Tamaño 4 GB, incluyendo resistencia 8,00 GB](../img/windows/M04-reflejo-tamano.png)

Pulsa **Crear espacio de almacenamiento**. El nuevo grupo aparece abajo, todavía con el nombre **Grupo de almacenamiento**:

![El nuevo grupo, aún con el nombre por defecto](../img/windows/M05-reflejo-creado.png)

Cámbiale el nombre a **Grupo RAID1** igual que en el [RAID 0](01-raid0.md#paso-4-cambiar-el-nombre-del-grupo).

---

## Simulación de fallo y reparación

!!! note "Antes de empezar"
    Haz primero la [prueba de escritura](04-comprobar.md#paso-1-escribir-datos-en-los-tres-espacios) para tener datos en **F:** y comprobar que sobreviven. En las capturas, a la vez que el Disco 3 del RAID 1 se desconectó también el **Disco 6** del RAID 5, que se repara en la [página siguiente](03-raid5.md#simulacion-de-fallo-y-reparacion).

### F1 · «Romper» un disco

Apaga Windows y, en el Mac o PC anfitrión, **desconecta el disco del puerto SATA 3** (el Disco 3 de Windows):

```bash
VBoxManage storageattach "$VM" --storagectl "SATA" --port 3 --medium none
```

También se puede hacer en **Configuración ▸ Almacenamiento** de VirtualBox: selecciona el disco del puerto 3 y pulsa **Eliminar el adjunto**. El fichero `.vdi` no se borra.

### F2 · Windows avisa, pero los datos siguen ahí

Arranca la VM y abre **Espacios de almacenamiento**. El **Grupo RAID1** está en **Advertencia**:

![Grupo RAID1 en Advertencia](../img/windows/F01-advertencia.png)

Al desplegarlo, el espacio RAID1 indica **Resistencia reducida; compruebe la sección Unidades físicas**, y el disco que falta sale con **Advertencia**:

![RAID1 (F:) con resistencia reducida y un disco en Advertencia](../img/windows/F02-raid1-degradado.png)

Aun así, la unidad **F:** se abre y sus ficheros siguen disponibles:

![F: con datos-2G.bin y prueba.txt tras el fallo](../img/windows/F03-f-sigue-funcionando.png)

### F3 · Conectar un disco nuevo

Apaga otra vez la VM y conecta un **disco nuevo vacío** de 5 GB en el mismo puerto:

```bash
VBoxManage createmedium disk --filename "nuevo3.vdi" --size 5120
VBoxManage storageattach "$VM" --storagectl "SATA" --port 3 --type hdd --medium "nuevo3.vdi"
```

Arranca, abre **Espacios de almacenamiento** y pulsa **Cambiar configuración** (arriba a la derecha) para activar las tareas de administrador. Después, en el **Grupo RAID1**, pulsa **Agregar unidades**. Marca solo el disco nuevo (**Disco 3**) y pulsa **Agregar unidades**:

![Agregar unidades: Disco 3 marcado, Disco 6 desmarcado](../img/windows/F05-agregar-unidad.png)

??? tip "También desde Configuración"
    En **Configuración ▸ Sistema ▸ Almacenamiento ▸ Configuración avanzada de almacenamiento ▸ Espacios de almacenamiento**, abre el **Grupo RAID1**. El disco perdido aparece como **Advertencia, Falta**. Pulsa **Agregar un disco**:

    ![Grupo RAID1 en Configuración: disco con Advertencia, Falta y botón Agregar un disco](../img/windows/G04-discos-falta.png)

    Marca el disco nuevo y pulsa **Agregar** (Windows pide confirmar dos veces con **Sí**):

    ![Agregar discos al grupo: Disco 3 marcado](../img/windows/G05-agregar-disco.png)

    El resultado es el mismo que con el Panel de control: el disco entra en el grupo, pero el espacio no se repara hasta el paso siguiente.

### F4 · Reparar y quitar el disco perdido con PowerShell

Con el disco nuevo en el grupo, el espacio **sigue en Resistencia reducida**: Windows no reconstruye el espejo por sí solo. Hay que decirle que el disco perdido ya no va a volver (**retirarlo**), reparar el espacio y quitar el disco del grupo. Esos tres pasos se hacen con **PowerShell como administrador**: pulsa **Win + R**, escribe `powershell` y pulsa **Ctrl + Mayús + Enter**.

!!! info "¿Por qué no hay un botón para esto?"
    Cada grupo tiene la opción `RetireMissingPhysicalDisks`, que por defecto vale **Auto**. Con ese valor, un disco que desaparece solo se marca como perdido (*Lost Communication*) y la reparación no empieza. Ni el Panel de control ni **Configuración ▸ Sistema ▸ Almacenamiento ▸ Espacios de almacenamiento** permiten retirar o quitar un disco que ya no está conectado (solo ofrecen **Preparar para quitar** para discos que siguen conectados), y **Optimizar el uso de la unidad** no lo repara. Microsoft documenta este procedimiento con PowerShell: [reemplazar discos en Espacios de almacenamiento](https://learn.microsoft.com/en-us/troubleshoot/windows-server/backup-and-storage/manage-disks-standalone-storage-spaces).

Primero mira el estado. Hay dos discos en **Lost Communication** (el 3 y el 6 que desconectamos) y los espacios RAID1 y RAID5 están **Degraded**:

```powershell
Get-PhysicalDisk | Sort DeviceId | ft DeviceId,SerialNumber,OperationalStatus,HealthStatus,Usage,Size -auto
Get-VirtualDisk | ft FriendlyName,ResiliencySettingName,OperationalStatus,HealthStatus -auto
```

![PowerShell: dos discos Lost Communication y RAID1/RAID5 Degraded](../img/windows/F06-powershell-estado.png)

Guarda en `$p` el disco perdido del **Grupo RAID1**:

```powershell
$p = Get-PhysicalDisk -StoragePool (Get-StoragePool 'Grupo RAID1') | Where OperationalStatus -eq 'Lost Communication'
```

![Discos del Grupo RAID1: uno en Lost Communication](../img/windows/F07-ps-discos-raid1.png)

Márcalo como **retirado** y repara el espacio. Windows copia los datos del disco sano al nuevo. `Repair-VirtualDisk` espera hasta que termina (con 4 GB tarda menos de un minuto; con discos grandes, horas):

```powershell
$p | Set-PhysicalDisk -Usage Retired
Repair-VirtualDisk -FriendlyName RAID1
Get-VirtualDisk RAID1 | ft FriendlyName,OperationalStatus,HealthStatus -auto
```

![RAID1 OK y Healthy tras la reparación](../img/windows/F08-ps-reparar-raid1.png)

En el Panel de control, el disco viejo pasa a **Listo para quitar**:

![El disco perdido aparece como Listo para quitar](../img/windows/F09-listo-para-quitar.png)

Quítalo del grupo (en el Panel de control no aparece ningún enlace **Quitar** para él):

```powershell
Remove-PhysicalDisk -PhysicalDisks $p -StoragePoolFriendlyName 'Grupo RAID1' -Confirm:$false
```

El **Grupo RAID1** vuelve a tener dos discos en **Aceptar**. El espacio ya no habla de resistencia reducida. El aviso que queda, **Poca capacidad**, solo significa que el grupo está lleno en más de un 70 % por el fichero de prueba de 2 GB (con su copia):

![RAID1 sin resistencia reducida; solo aviso de poca capacidad](../img/windows/F13-raid1-reparado.png)

Siguiente: [3 · RAID 5 (paridad) y fallo](03-raid5.md)
