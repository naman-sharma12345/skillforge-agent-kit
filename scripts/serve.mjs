import { createServer } from "node:http";
import { readFile } from "node:fs/promises";
import path from "node:path";
const root = path.resolve(path.dirname(new URL(import.meta.url).pathname), "..");
const types = {".html":"text/html",".css":"text/css",".js":"text/javascript",".json":"application/json",".md":"text/markdown"};
createServer(async (req,res)=>{
  try{
    let p = decodeURIComponent(new URL(req.url,"http://x").pathname);
    if(p==="/") p="/index.html";
    const file = path.join(root,p);
    if(!file.startsWith(root)) throw new Error("bad path");
    const data = await readFile(file);
    res.writeHead(200,{"content-type":types[path.extname(file)]??"application/octet-stream"});
    res.end(data);
  }catch{ res.writeHead(404); res.end("not found"); }
}).listen(process.env.PORT||4173,()=>console.log(`Skillforge catalogue at http://localhost:${process.env.PORT||4173}`));
