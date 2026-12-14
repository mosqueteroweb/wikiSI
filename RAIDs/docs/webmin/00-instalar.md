---
title: "RAIDs Webmin · 0. Instalar Webmin y entrar"
ra: ["RA3"]
ce: ["RA3.e", "RA3.h"]
tipo: "ejercicio"
publicar: true
fuentes:
  - "https://webmin.com/download/"
  - "https://wiki.debian.org/SoftwareRAID"
ultima_revision: "2026-12-14"
---

# Linux con Webmin · 0. Instalar Webmin y entrar

En este escenario **todo el trabajo con los RAID se hace desde Webmin**, una interfaz web de administración que corre en la propia máquina. Lo único que se hace en el terminal es instalar Webmin; a partir de ahí, todo se hace en el navegador.

!!! info "Máquina virtual de este escenario"
    | VM | Sistema | RAM | Discos |
    | :--- | :--- | :---: | :--- |
    | `RAID-Webmin` | Debian 13 Cinnamon | 4 GB | 20 GB de sistema + 7 discos de 5 GB |

    Prepárala igual que en [Preparar la VM y los 7 discos](../preparacion-virtualbox.md). Si clonas la VM del escenario Linux por comandos, hazlo **antes** de crear ningún RAID, con los 7 discos vacíos.

---

## Paso 1 · Descargar el script del repositorio oficial

Abre un terminal (**Ctrl+Alt+T**) y descarga el script que añade el repositorio de Webmin:

```bash
wget https://raw.githubusercontent.com/webmin/webmin/master/webmin-setup-repo.sh
```

![wget descarga webmin-setup-repo.sh](../img/webmin/W00-01-wget.png)

## Paso 2 · Añadir el repositorio

```bash
sudo sh webmin-setup-repo.sh
```

Pide la contraseña de `alumno` y pregunta *Setup Webmin stable repository? (y/N)*: responde `y`.

![El script instala la clave y el repositorio estable de Webmin](../img/webmin/W00-03-repo-ok.png)

## Paso 3 · Instalar Webmin

```bash
sudo apt install -y --install-recommends webmin
```

Instala Webmin y sus dependencias de Perl. Tarda un par de minutos.

![apt termina configurando webmin 2.680](../img/webmin/W00-04-install.png)

Comprueba que el servicio está en marcha y habilitado al arranque:

```bash
systemctl status webmin --no-pager | head -6
```

![webmin.service active (running)](../img/webmin/W00-05-status.png)

Desde aquí **ya no hace falta el terminal**.

---

## Paso 4 · Abrir Webmin en el navegador

Abre Firefox y ve a **https://localhost:10000**. Webmin usa un certificado *autofirmado*, así que Firefox avisa. Pulsa **Avanzado…**

![Aviso de seguridad de Firefox; botón Avanzado](../img/webmin/W01-01-cert.png)

…y abajo del todo, **Aceptar el riesgo y continuar** (*Continuar a localhost:10000*).

![Botón Continuar a localhost:10000 (arriesgado)](../img/webmin/W01-03-aceptar.png)

!!! note "¿Por qué es seguro aquí?"
    El aviso sale porque nadie de confianza ha firmado el certificado, no porque haya un ataque. Estamos conectando con nuestra propia máquina (`localhost`), así que podemos aceptarlo.

## Paso 5 · Iniciar sesión

Entra con el usuario **alumno** y su contraseña. Webmin deja entrar a los usuarios del grupo `sudo` con permisos de administrador.

![Formulario de login de Webmin relleno](../img/webmin/W01-05-login-relleno.png)

## Paso 6 · Poner Webmin en español

En el menú izquierdo, abre **Webmin ▸ Change Language and Theme**.

![Menú Webmin desplegado con Change Language and Theme](../img/webmin/W02-01-menu-webmin.png)

Marca **Personal choice** y elige **español** en la lista…

![Lista de idiomas con español seleccionado](../img/webmin/W02-03-espanol-lista.png)

…y pulsa **Make Changes**. Recarga la página (**F5**): los menús ya salen en español.

![Webmin en español: Cambiar Idioma y Tema](../img/webmin/W02-06-indice-es.png)

---

Siguiente: [1 · Instalar mdadm desde Webmin](01-mdadm.md)
