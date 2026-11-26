import http from "node:http";
import path from "node:path";
import { readFile, mkdir } from "node:fs/promises";
import { fileURLToPath } from "node:url";
import { DatabaseSync } from "node:sqlite";

const root = path.dirname(fileURLToPath(import.meta.url));
const dataFolder = process.env.DATA_DIR || path.join(root, "data");
await mkdir(dataFolder, { recursive: true });
const db = new DatabaseSync(path.join(dataFolder, "momentos.sqlite"));
db.exec("PRAGMA journal_mode=WAL");
db.exec("CREATE TABLE IF NOT EXISTS actividad (fecha TEXT, canal TEXT, accion TEXT, total INTEGER NOT NULL DEFAULT 0, PRIMARY KEY(fecha,canal,accion))");
if (process.argv.includes("--resumen")) {
  console.table(db.prepare("SELECT fecha,canal,accion,total FROM actividad ORDER BY fecha DESC,canal,accion").all());
  db.close();
} else {
  const record = db.prepare("INSERT INTO actividad (fecha,canal,accion,total) VALUES(?,?,?,1) ON CONFLICT(fecha,canal,accion) DO UPDATE SET total=total+1");
  const dates = new Intl.DateTimeFormat("sv-SE",{timeZone:"Europe/Madrid",year:"numeric",month:"2-digit",day:"2-digit"});
  const channels = new Set(["directo","linkedin","instagram","facebook","whatsapp","newsletter","tiktok","otros"]);
  const events = new Set(["visita","amazon_cabecera","amazon_portada","amazon_regalo","muestra","dedicatoria","compartir"]);
  const files = new Map(Object.entries({"index.html":"text/html; charset=utf-8","estilo.css":"text/css; charset=utf-8","lector.js":"text/javascript; charset=utf-8","portada.jpg":"image/jpeg","compartir.jpg":"image/jpeg","grano.png":"image/png","icon.png":"image/png"}));
  const end = (res,status) => {res.writeHead(status,{"Cache-Control":"no-store"});res.end();};
  async function metric(req,res) {
    if (req.method !== "POST") return end(res,405);
    if ((req.headers["content-type"] || "").split(";")[0] !== "application/json") return end(res,415);
    const origin = req.headers.origin;
    if (!origin || req.headers["sec-fetch-site"] === "cross-site") return end(res,403);
    let length=0, body="";
    for await (const chunk of req) {
      length+=chunk.length;
      if(length>256) return end(res,413);
      body+=chunk.toString("utf8");
    }
    let payload;
    try {payload=JSON.parse(body);} catch {return end(res,400);}
    if (!channels.has(payload?.channel) || !events.has(payload?.event)) return end(res,400);
    record.run(dates.format(new Date()),payload.channel,payload.event);
    return end(res,204);
  }
  const server=http.createServer(async(req,res)=>{
    try {
      const requestPath=new URL(req.url,"http://localhost").pathname;
      if (requestPath==="/actividad") return await metric(req,res);
      if (!["GET","HEAD"].includes(req.method)) return end(res,405);
      const name=requestPath==="/" ? "index.html" : requestPath.slice(1);
      if (!files.has(name)) return end(res,404);
      let content=await readFile(path.join(root,name));
      if(name==="index.html") content=content.toString("utf8").replace('name="momentos-actividad" content=""','name="momentos-actividad" content="./actividad"');
      res.writeHead(200,{"Content-Type":files.get(name),"X-Content-Type-Options":"nosniff","Referrer-Policy":"strict-origin-when-cross-origin","Cache-Control":name==="index.html"?"no-cache":"public, max-age=600"});
      res.end(req.method==="HEAD"?undefined:content);
    } catch {if(!res.headersSent) end(res,500);else res.end();}
  });
  server.listen(Number(process.env.PORT)||3000,"0.0.0.0");
}
