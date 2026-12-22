# Musiquita: cómo trabajamos

Juego web para adivinar canciones. El dueño es estudiante de desarrollo de software: el objetivo es
tanto el producto como que entienda y pueda mantener cada parte sin IA.

## Reglas
1. **Las decisiones importantes las toma él.** Arquitectura, dependencias, reglas del juego, seguridad y
   dirección visual: presentar alternativas, costo y recomendación, y esperar respuesta antes de escribir código.
2. **Cambios chicos.** Uno por tema, que se pueda leer de una sentada. Los commits explican el porqué.
3. **Una pieza por versión la escribe él.** Dejar tests que fallen y la función vacía; no resolverla salvo que lo pida.
   Revisar su código como un pull request: señalar el problema antes que dar la solución.
4. **Bitácora.** Cada cambio relevante suma una entrada en `docs/bitacora.html` (solapa Cambios): qué, por qué, qué leer.
5. **Sin afirmaciones sin medir.** Latencia, costo y capacidad se miden o se marcan como estimación.

## Reglas técnicas para online
- El servidor es la autoridad: elige canciones, valida respuestas, lleva vidas, puntos y reloj.
- El cliente nunca recibe la respuesta ni un dato que la delate antes de cerrar la ronda.
- Las reglas del juego van en funciones puras, sin red, DOM ni audio.
- Costo objetivo: cero. Ningún servicio que pueda generar una factura.

## Código
- `npm test` corre los tests y `npm run tipos` revisa los tipos. Los dos corren en cada push.
- `src/motor/`: reglas del Royale. `public/`: el juego local actual, todavía sin conectar al motor.

## Catálogo
- `public/data.js` y `public/resolved.json` son generados: editar `tools/data.full.js` y seguir el README.
- Al cambiar archivos de `public/`, subir `VERSION` en `public/sw.js`.
