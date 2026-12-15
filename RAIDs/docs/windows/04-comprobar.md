---
title: "RAIDs Windows · 4. Datos, reinicio y comprobación"
ra: ["RA3"]
ce: ["RA3.e", "RA3.h"]
tipo: "ejercicio"
publicar: true
fuentes:
  - "https://learn.microsoft.com/es-es/windows-server/storage/storage-spaces/overview"
ultima_revision: "2026-12-15"
---

# Windows 11 · 4. Datos, reinicio y comprobación

Los tres espacios ya tienen letra y NTFS. Ahora escribimos datos, vemos el espacio usado y **reiniciamos** para comprobar que todo vuelve solo.

---

## Paso 1 · Escribir datos en los tres espacios

Abre el **Explorador** (**Win + E**) y entra en **Este equipo**. Aparecen las tres unidades nuevas, casi vacías:

![Este equipo: RAID0 (E:), RAID1 (F:) y RAID5 (G:) recién creadas](../img/windows/T02-este-equipo.png)

Abre **PowerShell** (no hace falta que sea de administrador) y escribe un fichero de texto en cada unidad. Después léelo:

```powershell
Set-Content E:/prueba.txt 'Escrito en RAID0 antes de reiniciar'
Set-Content F:/prueba.txt 'Escrito en RAID1 antes de reiniciar'
Set-Content G:/prueba.txt 'Escrito en RAID5 antes de reiniciar'
Get-Content E:/prueba.txt, F:/prueba.txt, G:/prueba.txt
```

![Las tres líneas leídas de E:, F: y G:](../img/windows/T03-powershell-prueba.png)

Para que se note el espacio ocupado, crea un fichero grande en cada una con `fsutil` (3 GB, 2 GB y 4 GB):

```powershell
fsutil file createnew E:/datos-3G.bin 3221225472
fsutil file createnew F:/datos-2G.bin 2147483648
fsutil file createnew G:/datos-4G.bin 4294967296
```

![fsutil crea los tres ficheros](../img/windows/T04-powershell-datos.png)

## Paso 2 · El almacenamiento en uso

En **Este equipo** (pulsa el botón de actualizar) las barras ya muestran el espacio ocupado:

![E: 4,84 GB libres de 7,87; F: 1,85 de 3,87; G: 3,84 de 7,87](../img/windows/T05-este-equipo-uso.png)

| Unidad | Tamaño | Ocupado | Gasto real en el grupo |
| :--- | :---: | :---: | :--- |
| RAID0 (E:) | 7,87 GB | 3 GB | 3 GB (sin copia) |
| RAID1 (F:) | 3,87 GB | 2 GB | **4 GB** (dos copias) |
| RAID5 (G:) | 7,87 GB | 4 GB | **6 GB** (4 + 2 de paridad) |

La columna de la derecha se ve en **Espacios de almacenamiento**: por ejemplo, el **Grupo RAID1** indica *Usando 7,00 GB de 8,74 GB*.

## Paso 3 · Reiniciar

Reinicia Windows (**Inicio ▸ Iniciar/apagar ▸ Reiniciar**, o `shutdown /r /t 0`) e inicia sesión.

## Paso 4 · Comprobar que siguen montados

Sin hacer nada más, **Este equipo** vuelve a mostrar **E:**, **F:** y **G:** con los mismos datos:

![Tras reiniciar: E:, F: y G: con el mismo espacio ocupado](../img/windows/R01-tras-reinicio.png)

Y dentro de **G:** siguen los ficheros:

![G: tras reiniciar: datos-4G.bin y prueba](../img/windows/R02-g-tras-reinicio.png)

## Paso 5 · Escribir después del reinicio

Comprueba que también se puede **escribir**. En **G:** pulsa **Nuevo ▸ Documento de texto**:

![Menú Nuevo: Documento de texto](../img/windows/R03-nuevo-menu.png)

Llámalo `despues-del-reinicio`, ábrelo y escribe una frase:

![Bloc de notas con el texto escrito](../img/windows/R05-bloc.png)

Guárdalo con **Archivo ▸ Guardar** (**Ctrl + G** en Windows en español):

![Archivo ▸ Guardar](../img/windows/R05b-guardar.png)

El fichero queda en **G:** con su tamaño (1 KB):

![despues-del-reinicio en G: con 1 KB](../img/windows/R06-archivo-creado.png)

## Paso 6 · Estado final

Después de la [simulación de fallos y la reparación](02-raid1.md#simulacion-de-fallo-y-reparacion), las tres unidades siguen igual, con sus datos:

![Este equipo al final: E:, F: y G: con sus datos](../img/windows/F14-este-equipo-final.png)

---

## Equivalencias con Linux

| En Linux (mdadm) | En Windows (Espacios de almacenamiento) |
| :--- | :--- |
| Discos que forman el RAID | Grupo de almacenamiento |
| `/dev/md0`, `/dev/md1`, `/dev/md2` | Espacio de almacenamiento (disco virtual) |
| RAID 0 / RAID 1 / RAID 5 | Simple / Reflejo doble / Paridad |
| `mkfs.ext4` + punto de montaje | NTFS + letra de unidad (se elige al crear el espacio) |
| `/etc/fstab` y `mdadm.conf` | Nada: la configuración se guarda en los discos |
| `cat /proc/mdstat` | Panel **Espacios de almacenamiento** o `Get-VirtualDisk` |
| `mdadm --fail` / `--remove` / `--add` | Agregar unidades + `Set-PhysicalDisk -Usage Retired`, `Repair-VirtualDisk`, `Remove-PhysicalDisk` |

[Volver al inicio](../index.md)
