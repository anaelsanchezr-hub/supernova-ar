# Supernova AR

Experiencia de realidad aumentada en el navegador móvil. Usa la cámara del teléfono y tus manos para controlar figuras 3D hechas de partículas.

## Demo

**https://anaelsanchezr-hub.github.io/supernova-ar/**

Abre el link en tu móvil para la experiencia AR completa, o desde desktop para el modo showcase.

## Cómo usar

1. Abre el proyecto en tu móvil
2. Toca **"ACTIVAR CÁMARA Y AR"**
3. Apunta la cámara hacia tu mano

### Gestos

| Gesto | Acción |
|---|---|
| Pellizcar (pulgar + índice) | Escalar la figura |
| Mano abierta | Cambiar de forma |
| Mover la mano | Rotar la figura |

### Formas disponibles

- Esfera
- Corazón
- Saturno (con anillos)
- Galaxia (espiral de dos brazos)
- ADN (doble hélice)
- Constelación (Orión)

## Tecnologías

- [Three.js](https://threejs.org/) — renderizado 3D de partículas
- [MediaPipe Hands](https://mediapipe.dev/) — detección de manos en tiempo real

## Desarrollo local

```bash
# Python
python -m http.server 8080

# Node.js
npx serve .
```

Para probar en móvil desde la red local, usa la IP de tu máquina (ej. `http://192.168.x.x:8080`). Si la cámara no funciona, usa [ngrok](https://ngrok.com/) para obtener HTTPS.
