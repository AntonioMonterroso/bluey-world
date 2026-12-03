"use client";

import { useEffect } from "react";

/** Deja dicho a qué pantalla va Mochito (un juego o el vestidor) para que se abra directo ahí. */
export const MOCHITO_GOTO = "bw-mochito-goto";
export type MochitoGoto = "vestir" | "juego:mochito" | "juego:pelota" | "juego:escondidas" | "juego:simon" | "juego:carrera" | "juego:cocinam" | "juego:memoriam" | "juego:hueso" | "juego:ritmo" | "juego:burbujas" | "juego:loteria" | "juego:rompecabezas" | "juego:lluvia" | "juego:laberinto" | "juego:pintar" | "juego:pesca" | "juego:frisbee" | "juego:diferencias" | "juego:sopa" | "juego:numeros" | "juego:sombras" | "juego:latas" | "juego:bolos" | "juego:tren" | "juego:tambor" | "juego:gato" | "juego:ahorcado" | "juego:golf" | "juego:torre" | "juego:cuatro" | "juego:sumas" | "juego:escaleras" | "juego:piedra" | "juego:topos" | "juego:domino" | "juego:damas" | "juego:huesos" | "juego:sudoku" | "juego:cajitas" | "juego:barquitos" | "juego:gusanito" | "juego:voltea" | "juego:colores" | "juego:tubos" | "juego:dibujo" | "juego:semillas" | "juego:deslizar" | "juego:luces" | "juego:saltafichas" | "juego:palitos" | "juego:unecolores" | "juego:mayormenor" | "juego:discos" | "juego:cajas" | "juego:charcos" | "juego:pelotas" | "juego:puentes" | "juego:juntatres" | "juego:rayo" | "juego:magico" | "juego:caballo" | "juego:bloques" | "juego:inunda" | "juego:sumadiez" | "juego:quesigue" | "juego:figura" | "juego:hora" | "juego:puntos" | "juego:flechas" | "juego:espejo" | "juego:balanza" | "juego:rio" | "juego:nova" | "juego:letras" | "juego:hielo" | "juego:mapa" | "juego:cuenta" | "juego:programa" | "juego:quecambio" | "juego:rimas" | "juego:fracciones" | "juego:paga" | "juego:opuestos" | "juego:calendario" | "juego:silabas" | "juego:crucigrama" | "juego:oracion" | "juego:mide" | "juego:encadena" | "juego:grafica" | "juego:grupos" | "juego:restas" | "juego:brujula" | "juego:adivinanzas";
export const goTo = (where: MochitoGoto) => { try { sessionStorage.setItem(MOCHITO_GOTO, where); } catch {} };

/** ¿Venimos del rincón de Mochito al vestidor? */
export function cameFromMochito(where: "vestir") {
  try { return sessionStorage.getItem(MOCHITO_GOTO) === where; } catch { return false; }
}

/** Si venimos del rincón de Mochito a jugar, cuál de sus juegos abrir. */
const MOCHITO_GAMES = ["mochito", "pelota", "escondidas", "simon", "carrera", "cocinam", "memoriam", "hueso", "ritmo", "burbujas", "loteria", "rompecabezas", "lluvia", "laberinto", "pintar", "pesca", "frisbee", "diferencias", "sopa", "numeros", "sombras", "latas", "bolos", "tren", "tambor", "gato", "ahorcado", "golf", "torre", "cuatro", "sumas", "escaleras", "piedra", "topos", "domino", "damas", "huesos", "sudoku", "cajitas", "barquitos", "gusanito", "voltea", "colores", "tubos", "dibujo", "semillas", "deslizar", "luces", "saltafichas", "palitos", "unecolores", "mayormenor", "discos", "cajas", "charcos", "pelotas", "puentes", "juntatres", "rayo", "magico", "caballo", "bloques", "inunda", "sumadiez", "quesigue", "figura", "hora", "puntos", "flechas", "espejo", "balanza", "rio", "nova", "letras", "hielo", "mapa", "cuenta", "programa", "quecambio", "rimas", "fracciones", "paga", "opuestos", "calendario", "silabas", "crucigrama", "oracion", "mide", "encadena", "grafica", "grupos", "restas", "brujula", "adivinanzas"] as const;
export function mochitoGameGoto(): (typeof MOCHITO_GAMES)[number] | null {
  try {
    const v = sessionStorage.getItem(MOCHITO_GOTO)?.replace("juego:", "");
    return (MOCHITO_GAMES as readonly string[]).includes(v ?? "") ? (v as (typeof MOCHITO_GAMES)[number]) : null;
  } catch { return null; }
}

/** Ya se usó el aviso: la próxima vez que entres a esa pantalla abre normal. */
export function useClearMochitoGoto() {
  useEffect(() => { try { sessionStorage.removeItem(MOCHITO_GOTO); } catch {} }, []);
}
