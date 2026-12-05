import fs from "node:fs";
import path from "node:path";

const root = path.resolve(process.argv[2] ?? "design/mochito-amigos");
const out = path.resolve(process.argv[3] ?? "src/lib/amigos-art.ts");
const WHO = ["lila", "tomas", "pepa"];
const MOVES = ["saludar", "saltar", "celebrar"];

function check(svg, where) {
  if (/<script|\son[a-z]+=|href=|<image|base64/i.test(svg)) throw new Error(`Contenido no permitido en ${where}`);
  return svg;
}
function transforms(svg) {
  const t = {};
  for (const m of svg.matchAll(/<g id="([a-z_]+)"([^>]*)>/g)) {
    const tr = /\stransform="([^"]*)"/.exec(m[2]);
    if (tr) t[m[1]] = tr[1].trim().replace(/(\d+\.\d{2})\d+/g, "$1").replace(/\.0+(?=\D|$)/g, "");
  }
  return t;
}

const data = {};
for (const who of WHO) {
  const src = check(fs.readFileSync(path.join(root, who, "00_rig_editable.svg"), "utf8"), who);
  const inner = src
    .replace(/^[\s\S]*?<svg[^>]*>/, "")
    .replace(/<\/svg>\s*$/, "")
    .replace(/<title>[\s\S]*?<\/title>/g, "")
    .replace(/\sdata-pivot="[^"]*"/g, "")
    .replace(/<g id="([a-z_]+)"/g, '<g data-p="$1"')
    .replace(/>\s+</g, "><")
    .replace(/(\d+\.\d{2})\d+/g, "$1")
    .trim();
  const moves = {};
  for (const mv of MOVES) {
    const dir = path.join(root, who, mv);
    moves[mv] = fs.readdirSync(dir).filter((f) => /^frame_\d+\.svg$/.test(f)).sort().map((f) => transforms(check(fs.readFileSync(path.join(dir, f), "utf8"), `${who}/${mv}/${f}`)));
  }
  data[who] = { base: inner, rest: transforms(src), moves };
}

fs.writeFileSync(out, `// Generado por scripts/amigos-art.mjs a partir de design/mochito-amigos (Lila, Tomás y Pepa). No editar a mano.\nexport type AmigoId = ${WHO.map((w) => JSON.stringify(w)).join(" | ")};\nexport type AmigoMove = ${MOVES.map((w) => JSON.stringify(w)).join(" | ")};\nexport const AMIGOS_ART: Record<AmigoId, { base: string; rest: Record<string, string>; moves: Record<AmigoMove, Record<string, string>[]> }> = ${JSON.stringify(data)};\n`);
console.log(`${WHO.length} amigos → ${path.relative(process.cwd(), out)} (${Math.round(fs.statSync(out).size / 1024)} KB)`);
