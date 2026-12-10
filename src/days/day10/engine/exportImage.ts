import { day10 } from "../day10.config";
function wrap(value: string, limit: number): string[] {
  const lines: string[] = [];
  for (const paragraph of value.split("\n")) {
    const words = paragraph.split(/\s+/).filter(Boolean);
    let line = "";
    for (const word of words) {
      if (!line) line = word;
      else if ((line + " " + word).length <= limit) line += " " + word;
      else { lines.push(line); line = word; }
    }
    lines.push(line);
  }
  return lines;
}
export async function exportLetter(text: string, reply = ""): Promise<Blob> {
  const canvas = document.createElement("canvas");
  canvas.width = 1080;
  const lines = wrap(text, 48);
  const replyLines = reply ? wrap(reply, 48) : [];
  const height = Math.max(1400, 280 + (lines.length + replyLines.length + 4) * 48 + 250);
  canvas.height = height;
  const c = canvas.getContext("2d");
  if (!c) throw new Error("canvas");
  c.fillStyle = "#f6ead9"; c.fillRect(0, 0, 1080, height);
  c.globalAlpha = .08;
  for (let i = 0; i < height * 2; i++) {
    c.fillStyle = i % 2 ? "#9c795e" : "#fff";
    c.fillRect(Math.random() * 1080, Math.random() * height, 1.5, 1);
  }
  c.globalAlpha = 1;
  c.fillStyle = "#7a1f33"; c.font = "italic 31px Georgia";
  c.fillText(day10.encabezado[0], 100, 110);
  c.fillText(day10.encabezado[1], 100, 158);
  c.strokeStyle = "#b99a78"; c.lineWidth = 1; c.beginPath(); c.moveTo(100, 190); c.lineTo(980, 190); c.stroke();
  let y = 255;
  c.font = "30px 'Courier New', monospace"; c.fillStyle = "#34252a";
  for (const line of lines) {
    if (line === "") { y += 22; continue; }
    if (line.toLowerCase().includes("estamos del mismo lado")) {
      const parts = line.split(/(estamos del mismo lado)/i);
      let x = 100;
      for (const part of parts) {
        c.fillStyle = /estamos del mismo lado/i.test(part) ? "#7a1f33" : "#34252a";
        c.fillText(part, x, y); x += c.measureText(part).width;
      }
    } else c.fillText(line, 100, y);
    y += 48;
  }
  if (reply) {
    y += 32; c.fillStyle = "#315d78"; c.font = "italic 30px Georgia"; c.fillText("Tu respuesta", 100, y); y += 54;
    c.font = "30px 'Courier New', monospace";
    for (const line of replyLines) { c.fillText(line, 100, y); y += 48; }
  }
  c.fillStyle = "#34252a"; c.font = "italic 42px Georgia"; c.textAlign = "right"; c.fillText(day10.firma, 970, y + 55); c.textAlign = "left";
  c.save(); c.translate(780, height - 155); c.rotate(-.055);
  c.strokeStyle = "#7a1f33"; c.lineWidth = 6; c.strokeRect(-190, -52, 380, 104);
  c.font = "bold 26px Georgia"; c.fillStyle = "#7a1f33"; c.textAlign = "center";
  c.fillText(day10.final.sello, 0, 7); c.restore();
  c.fillStyle = "#7a1f33"; c.font = "18px Georgia"; c.fillText(day10.final.lugar + " · " + day10.final.fecha, 100, height - 85);
  return new Promise((resolve, reject) => canvas.toBlob(blob => blob ? resolve(blob) : reject(new Error("png")), "image/png"));
}
