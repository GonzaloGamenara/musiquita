/** Un jugador dentro de una partida. `readonly`: nadie lo modifica, se crea uno nuevo. */
export type Jugador = {
  readonly id: string;
  readonly nombre: string;
  readonly vidas: number;
  readonly aciertos: number;
  /** Suma de los tiempos de reacción de las respuestas correctas. Desempata. */
  readonly tiempoMs: number;
  /** Ronda en la que perdió la última vida, o null si sigue jugando. */
  readonly eliminadoEn: number | null;
};

export type Respuesta = { readonly opcion: number; readonly reaccionMs: number };

/** Respuestas de una ronda, por id de jugador. Quien no contestó no aparece. */
export type Respuestas = ReadonlyMap<string, Respuesta>;

export type Fase = 'sala' | 'escuchando' | 'revelando' | 'final';

/** Estado completo. Vive solo en el servidor: contiene la respuesta correcta. */
export type Estado = {
  readonly fase: Fase;
  readonly ronda: number;
  readonly jugadores: readonly Jugador[];
  readonly respuestas: Respuestas;
  readonly correcta: number | null;
  /** Ids. Más de uno solo si el empate es total. */
  readonly ganadores: readonly string[];
};

export type Evento =
  | { readonly tipo: 'entrar'; readonly id: string; readonly nombre: string }
  | { readonly tipo: 'salir'; readonly id: string }
  | { readonly tipo: 'empezarRonda'; readonly correcta: number }
  | { readonly tipo: 'responder'; readonly id: string; readonly opcion: number; readonly reaccionMs: number }
  | { readonly tipo: 'cerrarRonda' };
