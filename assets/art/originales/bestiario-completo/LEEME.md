# Faro en la Tormenta · Bestiario completo

## Encargo para Claude Code

Prepara una vista previa desde una rama nueva basada en d94047d de Victordaz07/El-faro. El lote 01 ya está integrado. Este paquete sustituye las entregas anteriores para las 17 especies pendientes. No publiques en main ni toques Casa de Mareas. Si la base ha avanzado, revisa los cambios antes de aplicar el parche. Conserva el trabajo paralelo.

1. Descomprime el ZIP fuera del repositorio. Define B como la ruta absoluta del directorio que contiene este LEEME. En una copia limpia de la rama de prueba y desde su raíz ejecuta los comandos siguientes en Bash.

```bash
set -e
git apply --check "$B/bestiario.patch"
git apply "$B/bestiario.patch"
cp -R "$B/integracion/assets/." assets/
npm test
npm run build
npm run build:android
git status --short
```

2. El parche ajusta src/art.ts, src/render.ts, tests/anim.ts, vite.config.ts y dos meta.json. Los 34 WebP de integracion incluyen los 17 nados y las 17 hojas de acciones que faltaban. Añade las nuevas imágenes al preparar el commit. La carpeta modelos es el archivo maestro de los 21 GLB, no debe cargarse durante la partida. Evita incluir fuentes y modelos en el despliegue web.
3. Verifica la vista previa con la cámara del juego. En Bahía comprueba la anguila, el banco de sardinas y el inflado del pez globo. En Arrecife revisa las pinzas de la langosta. En Hielo observa el colmillo. En Volcán revisa el disparo del pez ígneo. En Abismo revisa el señuelo, en Naufragios el farol, y en Tormenta las alas. Verifica destellos, curación, ataques a distancia y disoluciones sincronizados con los eventos existentes. Prueba también la mini medusa, la estrella pequeña y el cangrejo de lava, que reutilizan modelos.
4. Mide FPS y memoria al repetir Infinito en lava y tormenta con un teléfono físico. Comprueba los cambios de calidad y el retorno al menú. Prueba la carga lenta de las acciones, sin cuadros invisibles. Confirma que siguen en dist privacidad.html y thumb.png y que el total no supera 512 archivos. Devuelve enlace de vista previa y resultados antes de fusionar.

## Contenido y validación

Los 21 modelos conservan mallas, esqueletos, materiales e Idle. Se renombraron los ataques originales existentes a Attack_Original. Cada GLB incluye Swim (1 s), Attack (0.80 s), Hit (0.30 s) y Death (1 s). En el caballito Attack representa la curación. El marinero tiene torso y una estela espectral sin rodillas articuladas. Su caída usa el torso y la estela. Los efectos luminosos y el desvanecimiento pertenecen al motor.

Los 17 modelos posteriores al piloto usan un renderizador de estudio propio. Puede haber diferencias de iluminación respecto al piloto. Para las nuevas hojas se usan 128 px, 16 direcciones de nado y 8 de acción. En cada dirección se muestrean 8 poses de nado y 10 de acción. El orden en segundos es Attack [0, .25, .45, .58], Hit [.075, .22], Death [.22, .48, .72, 1]. Las hojas comparten tamaño, escala y pivote por especie. Se elige la fila según la hoja activa y se libera la referencia a la caché de acciones al cambiar de partida. El consumo de las 17 hojas de acciones nuevas simultáneas sería 85 MiB en RGBA sin tintes ni copias de GPU. No es una medida de dispositivo.

Se verificó la importación de los 21 GLB en Blender 4.3.2, las duraciones, el cierre de cada ciclo y los cuadros no vacíos de las 42 hojas. Se aplicó el parche en una copia de los seis archivos y se comparó el resultado con los archivos compilados. Pasaron npm test, npm run build y npm run build:android. La salida web local tuvo 506 archivos. La compilación Android genera recursos web para Capacitor, no un APK firmado. No se han probado en móvil ni publicado estas modificaciones.

## Regeneración opcional

Las fuentes de los lotes 01 y 02 están en sus respectivas carpetas. El make.py de fuentes genera 03 y 04. Para regenerar, usa una carpeta de trabajo con faro/ apuntando al repositorio que contiene los modelos v3 originales y pilot/ como destino. Ejecuta los tres make.py en orden con Python, NumPy y SciPy. test.py valida los 21 GLB. Para volver a producir hojas crea sheets/nado y sheets/acciones, compila r.cpp mediante g++ -O3 -shared -fPIC r.cpp -o r.so y ejecuta python ruta/a/fuentes/bake.py estrella, cambiando el nombre para cada modelo. Requiere ImageMagick con convert. Las fuentes del visor usan Three.js 0.170.0. catalogo.csv describe las hojas y SHA256SUMS permite verificar la entrega.
