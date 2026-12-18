// Loopback-only game preview. Expose only game files and static assets.
const http=require('node:http'),fs=require('node:fs'),path=require('node:path');
const root=path.resolve(__dirname,'..');
function serve(port=8753){
 const server=http.createServer((req,res)=>{
   let url;
   try{url=decodeURIComponent(new URL(req.url,'http://127.0.0.1').pathname)}catch{res.writeHead(400);return res.end()}
   if(url==='/')url='/index.html';
   const target=path.resolve(root,'.'+url),ext=path.extname(target).toLowerCase();
   const type={'.js':'text/javascript','.css':'text/css','.html':'text/html','.png':'image/png','.jpg':'image/jpeg','.webp':'image/webp','.svg':'image/svg+xml','.json':'application/json','.woff2':'font/woff2','.ttf':'font/ttf'}[ext];
   if(!type||!['GET','HEAD'].includes(req.method)||!target.startsWith(root+path.sep)||!/^(?:\/(?:index|Treinar-Pets|Treinar-Veu|Ver-Capitulos|Ver-Mapas|Ver-Chefes)\.html|\/(?:assets|src)\/[^\\:]+)$/.test(url)||url.split('/').some(s=>s.startsWith('.'))){res.writeHead(404);return res.end()}
   fs.stat(target,(err,stat)=>{
     if(err||!stat.isFile()){res.writeHead(404);return res.end()}
     res.writeHead(200,{'Content-Type':type,'Content-Length':stat.size,'Cache-Control':'no-store','X-Content-Type-Options':'nosniff'});
     if(req.method==='HEAD')return res.end();
     fs.createReadStream(target).on('error',()=>res.destroy()).pipe(res);
   });
 });
 return server.listen(port,'127.0.0.1',()=>console.log('Mago X Hordas — Reforged  http://127.0.0.1:'+server.address().port+'/'));
}
if(require.main===module)serve(Number(process.argv[2]||8753));
module.exports=serve;