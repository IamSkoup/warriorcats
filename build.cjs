const fs = require("node:fs"),
  es = require("esbuild")
process.chdir(__dirname)
const source = (name) => fs.readFileSync("src/" + name, "utf8")
const assets = {}
for (const f of fs.readdirSync("assets").sort())
  assets[f] = fs.readFileSync("assets/" + f).toString("base64")
// These fragments share one lexical module. The bundled entry has no global game state.
const order = ["core", "models", "terrain", "sim", "interact", "interface", "game", "boot"]
const entry =
  "const credits=" +
  JSON.stringify(source("credits.txt")) +
  ";\n" +
  order.map((f) => source(f + ".js")).join("\n")
const bundle = es.buildSync({
  stdin: { contents: entry, resolveDir: process.cwd() + "/src" },
  bundle: true,
  minify: true,
  write: false,
  legalComments: "inline",
  target: "es2022",
  charset: "utf8",
}).outputFiles[0].text
const html = source("index.html")
  .replace("/*css*/", () => source("style.css"))
  .replace("/*assets*/", () => JSON.stringify(assets))
  .replace("/*bundle*/", () => bundle.replaceAll("</script", "<\\/script"))
fs.mkdirSync("dist", { recursive: true })
fs.writeFileSync("dist/Warrior Cats.html", html)
console.log("dist/Warrior Cats.html")
