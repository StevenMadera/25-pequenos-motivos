export async function exportLetter(text: string, reply = ""): Promise<Blob> {
  const canvas = document.createElement("canvas"); canvas.width = 1080;
  const lines = text.split("\n"); const height = Math.max(1400, 180 + (lines.length + reply.split("\n").length) * 43);
  canvas.height = height;
  const c = canvas.getContext("2d"); if (!c) throw new Error("canvas");
  c.fillStyle = "#f6ead9"; c.fillRect(0,0,1080,height);
  c.globalAlpha = .08; for (let i=0;i<height*2;i++) { c.fillStyle = i%2 ? "#9c795e" : "#fff"; c.fillRect(Math.random()*1080,Math.random()*height,1.5,1); } c.globalAlpha=1;
  c.fillStyle="#7a1f33"; c.font="italic 30px Georgia"; c.fillText("Bogotá · 10 de diciembre de 2026",100,105); c.fillText("Para: Paula",100,150);
  c.fillStyle="#34252a"; c.font="30px 'Courier New', monospace";
  let y=230; for(const line of lines){ c.fillText(line,100,y,880); y+=43; }
  if(reply){ y+=48; c.fillStyle="#315d78"; c.fillText("Tu respuesta:",100,y); y+=48; for(const line of reply.split("\n")){c.fillText(line,100,y,880);y+=43;} }
  c.save(); c.translate(800,height-180); c.rotate(-.08); c.strokeStyle="#7a1f33"; c.lineWidth=7; c.strokeRect(-190,-55,380,110); c.font="bold 30px Georgia"; c.fillStyle="#7a1f33"; c.textAlign="center"; c.fillText("ENTREGADA A PAULA",0,10); c.restore();
  return new Promise((resolve,reject)=>canvas.toBlob(blob=>blob?resolve(blob):reject(new Error("png")),"image/png"));
}
