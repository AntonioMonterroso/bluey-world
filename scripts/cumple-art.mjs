import fs from "node:fs";
import path from "node:path";

const root = path.resolve(process.argv[2] ?? "design/mochito-cumple");
const out = path.resolve(process.argv[3] ?? "src/lib/cumple-kit-art.ts");
const skip = /^(02_regalos\/|04_mochito\/(mochito_con_|banda)|03_fiesta\/(confeti_0|camara|marco_foto|trofeo|serpentina|globo_[a-z]+_reventado))/;

const files = [];
for (const dir of fs.readdirSync(root).filter((d) => /^\d\d_/.test(d)).sort()) {
  for (const f of fs.readdirSync(path.join(root, dir)).filter((f) => f.endsWith(".svg")).sort()) {
    const key = `${dir}/${f.replace(/\.svg$/, "")}`;
    if (skip.test(key)) continue;
    files.push([key, clean(fs.readFileSync(path.join(root, dir, f), "utf8"), key)]);
  }
}

function clean(src, key) {
    const svg = src
      .replace(/<title>[\s\S]*?<\/title>/, "")
      .replace(/\s*xmlns="http:\/\/www\.w3\.org\/2000\/svg"(?=[^<]*<g)/g, (m, i) => (i < 10 ? m : ""))
      .replace(/>\s+</g, "><")
      .replace(/\s{2,}/g, " ")
      .replace(/(\d+\.\d{2})\d+/g, "$1")
      .trim();
    if (/<script|\son[a-z]+=|href="http|<image/i.test(svg)) throw new Error(`Contenido no permitido en ${key}`);
    return svg;
}

const r360 = path.resolve(process.argv[4] ?? "design/mochito-cumple-360");
const want360 = [
  /^01_regalos\/\d\d_[a-z]+\/[^/]+\/cerrada\.svg$/,
  /^01_regalos\/\d\d_[a-z]+\/00_frente\/abierta\.svg$/,
  /^02_fiesta\/pinata\/00_frente\/(entera|rotura_0\d)\.svg$/,
  /^02_fiesta\/trofeo\/00_frente\/trofeo\.svg$/,
  /^03_montones\/monton_00_frente\.svg$/,
];
const walk = (d) => fs.readdirSync(d, { withFileTypes: true }).flatMap((e) => (e.isDirectory() ? walk(path.join(d, e.name)) : [path.join(d, e.name)]));
if (fs.existsSync(r360)) {
  for (const full of walk(r360).sort()) {
    const rel = path.relative(r360, full).split(path.sep).join("/");
    if (!want360.some((re) => re.test(rel))) continue;
    files.push([`360/${rel.replace(/\.svg$/, "")}`, clean(fs.readFileSync(full, "utf8"), rel)]);
  }
}

const body = files.map(([k, v]) => `  ${JSON.stringify(k)}: ${JSON.stringify(v)},`).join("\n");
fs.writeFileSync(out, `// Generado por scripts/cumple-art.mjs a partir de design/mochito-cumple y design/mochito-cumple-360 (dibujos del cumpleaños de Mochito). No editar a mano.\nexport const CUMPLE_ART: Record<string, string> = {\n${body}\n};\n`);
console.log(`${files.length} dibujos → ${path.relative(process.cwd(), out)} (${Math.round(fs.statSync(out).size / 1024)} KB)`);
