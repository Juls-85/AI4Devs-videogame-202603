Uso de GEMINI

## PROMPT 1
Actúa como un desarrollador experto en frontend y videojuegos 2D. Necesito que me generes el código completo (HTML, CSS y JavaScript en archivos separados) de un videojuego inspirado en el clásico "Space Invaders". 

Quiero que construyas el juego de forma incremental siguiendo estrictamente estos 5 pasos:

PASO 1: DISEÑO INICIAL Y FONDO DE ESTRELLAS
- Crea un lienzo (Canvas) de juego de 600x400 píxeles con fondo negro.
- Implementa un fondo de estrellas en movimiento (un efecto "starfield" en parallax o estrellas que caigan verticalmente de forma continua) usando programación en el Canvas de JavaScript para darle profundidad espacial.
- Dibuja la nave del jugador (con un diseño chulo) en la parte inferior central.

PASO 2: MOVIMIENTO DEL JUGADOR Y SISTEMA DE DISPARO
- Añade controles de teclado: flechas Izquierda/Derecha o letras A/D para mover la nave suavemente dentro de los límites de la pantalla.
- Añade la tecla Espacio para disparar proyectiles hacia arriba.
- Limita la cadencia de tiro para que el jugador no pueda disparar infinitamente (añade un pequeño "cooldown").

PASO 3: ENEMIGOS (LOS INVASORES)
- Crea una cuadrícula de naves enemigas chulas (al menos 3 filas de 8 enemigos) que se muevan lateralmente, bajen un paso cada vez que toquen un borde de la pantalla y disparen hacia abajo de forma lineal (una nave cada 3 segundos).
- Implementa el sistema de colisiones (Caja contra Caja o Radio) para que los proyectiles del jugador destruyan a los enemigos.
- Añade un marcador de "Puntuación" (Score) en la pantalla.

PASO 4: SISTEMA DE RECOMPENSAS (CADA 5 ACIERTOS)
- Implementa un contador interno de aciertos consecutivos.
- Cada vez que el jugador destruya 5 enemigos, debe caer una recompensa (un "Power-Up" visualmente identificable, como un cuadrado parpadeante) desde la posición del enemigo derrotado.
- Si el jugador recoge la recompensa con su nave, activa una mejora temporal o permanente. Elige una de estas (que cambie en cada recogida y que mejore al coger varias):
  * Disparo doble o triple.
  * Mayor velocidad de movimiento.
  * Un escudo temporal.

PASO 5: SISTEMA DE 5 NIVELES DE BOSS (JEFES FINALES)
- Cuando el jugador limpie la pantalla de enemigos normales, avanzará al siguiente nivel. El juego tendrá un sistema de progresión de hasta 5 niveles.
- Al final de cada nivel, introduce un "Boss" (Jefe Final): una nave mucho más grande, con una barra de vida visible y un patrón de movimiento único.
- La dificultad debe escalar en cada uno los 5 niveles:
  * Nivel 1 Boss: Movimiento simple de izquierda a derecha, con algún disparo hacia abajo de forma lineal, poca vida.
  * Nivel 2 Boss: Más vida, dispara proyectiles hacia abajo de forma lineal.
  * Nivel 3 Boss: Movimiento errático o en zig-zag, dispara proyectiles dobles.
  * Nivel 4 Boss: Se mueve más rápido, dispara proyectiles dirigidos hacia la posición actual del jugador.
  * Nivel 5 Boss (Jefe Final): Gran cantidad de vida, dispara ráfagas en abanico y cambia de velocidad.
- Al derrotar al Boss del Nivel 5, muestra una pantalla de "¡Victoria Absoluta!". Si el jugador pierde sus vidas (dale al menos 3 vidas al jugador), muestra una pantalla de "Game Over" con opción de reiniciar.

REQUISITOS TÉCNICOS:
- Todo el diseño visual debe hacerse mediante el contexto 2D de Canvas (utilizando formas geométricas, colores llamativos estilo arcade/neón). No utilices imágenes externas para que el código sea 100% autocontenido.
- El código debe estar limpio, bien comentado y estructurado usando funciones claras (init, update, draw, loop de juego).


##PROMPT 2
Perfecto, solo que veo que las naves enemigas tienen que disparar más veces. Ahora tardan mucho por lo que mejor haz que disparen varias a la vez