# Botón de ajustes (engranaje) — prompt para ChatGPT

Va en el menú principal, **al lado del botón «?»** (`boton-ayuda.webp`). Debe verse como su hermano: mismo
aro de bronce, mismo estilo pintado. Guardar como `assets/art/ui/boton-ajustes.webp` (128 px).
Si falta, el juego dibuja un engranaje por código.

## Prompt

> Ilustración de un **botón redondo para videojuego móvil**, estilo pintado estilizado (no fotorrealista), vista frontal, centrado,
> **sobre fondo transparente** (PNG con alfa, sin sombra proyectada ni marco cuadrado).
> Un **aro de bronce envejecido** con 4 remaches pequeños (arriba, abajo, izquierda y derecha) rodea un disco de **pergamino crema**
> (el mismo material y color del botón de ayuda «?»: crema cálido #f3dfb0 con borde ámbar). En el centro, un **engranaje de latón/bronce
> oscuro** de 8 dientes con un círculo hueco en medio, en relieve, con un brillo suave arriba a la izquierda y sombra abajo a la derecha.
> Iluminación cálida desde arriba a la izquierda, bordes limpios, sin texto, sin letras. Simétrico. Debe leerse bien a 48 px.
> Cuadrado de 1024×1024 px, el botón ocupa ~90 % del lienzo.

## Notas
- Pedirlo **con el mismo aro y tamaño** que el «?», para que queden como pareja.
- Sin fondo: si GPT lo entrega con fondo, pedir «fondo transparente real, PNG con canal alfa».
- Al integrarlo: quitar el halo de alfa < 48, recortar y pasar a WebP 128 px (como el resto del arte de `assets/art/ui/`).
