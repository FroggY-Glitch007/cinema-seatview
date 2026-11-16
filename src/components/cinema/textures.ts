import * as THREE from "three";

/** Soft radial glow (white → transparent). Tinted by material colour. */
export function makeGlowTexture(stretchY = 1): THREE.CanvasTexture {
  const c = document.createElement("canvas");
  c.width = 128;
  c.height = Math.round(128 * stretchY);
  const ctx = c.getContext("2d")!;
  ctx.save();
  ctx.scale(1, stretchY);
  const g = ctx.createRadialGradient(64, 64, 0, 64, 64, 64);
  g.addColorStop(0, "rgba(255,255,255,1)");
  g.addColorStop(0.25, "rgba(255,255,255,0.55)");
  g.addColorStop(0.6, "rgba(255,255,255,0.12)");
  g.addColorStop(1, "rgba(255,255,255,0)");
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, 128, 128);
  ctx.restore();
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  return t;
}

/** Upward + downward wall wash typical of cinema sconces. */
export function makeSconceWashTexture(): THREE.CanvasTexture {
  const c = document.createElement("canvas");
  c.width = 128;
  c.height = 256;
  const ctx = c.getContext("2d")!;
  const g = ctx.createRadialGradient(64, 128, 4, 64, 128, 120);
  g.addColorStop(0, "rgba(255,255,255,0.95)");
  g.addColorStop(0.2, "rgba(255,255,255,0.45)");
  g.addColorStop(0.55, "rgba(255,255,255,0.12)");
  g.addColorStop(1, "rgba(255,255,255,0)");
  ctx.fillStyle = g;
  ctx.beginPath();
  // hourglass-ish wash: wide at top and bottom, narrow in middle
  ctx.moveTo(10, 0);
  ctx.lineTo(118, 0);
  ctx.lineTo(74, 128);
  ctx.lineTo(118, 256);
  ctx.lineTo(10, 256);
  ctx.lineTo(54, 128);
  ctx.closePath();
  ctx.filter = "blur(10px)";
  ctx.fill();
  ctx.filter = "none";
  const g2 = ctx.createRadialGradient(64, 128, 0, 64, 128, 40);
  g2.addColorStop(0, "rgba(255,255,255,0.9)");
  g2.addColorStop(1, "rgba(255,255,255,0)");
  ctx.fillStyle = g2;
  ctx.fillRect(0, 0, 128, 256);
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  return t;
}

export function makeSignTexture(text: string, fg: string, bg: string): THREE.CanvasTexture {
  const c = document.createElement("canvas");
  c.width = 256;
  c.height = 96;
  const ctx = c.getContext("2d")!;
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, 256, 96);
  ctx.fillStyle = fg;
  ctx.font = "bold 58px Arial, sans-serif";
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.fillText(text, 128, 52);
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  return t;
}

/** Subtle carpet pattern so floors don't read as flat plastic. */
export function makeCarpetTexture(): THREE.CanvasTexture {
  const c = document.createElement("canvas");
  c.width = 256;
  c.height = 256;
  const ctx = c.getContext("2d")!;
  ctx.fillStyle = "#2a0d10";
  ctx.fillRect(0, 0, 256, 256);
  for (let i = 0; i < 4000; i++) {
    const v = Math.random();
    ctx.fillStyle = v > 0.5 ? "rgba(70,20,24,0.5)" : "rgba(10,3,4,0.5)";
    ctx.fillRect(Math.random() * 256, Math.random() * 256, 2, 2);
  }
  ctx.strokeStyle = "rgba(150,100,50,0.18)";
  ctx.lineWidth = 2;
  for (let x = 0; x < 256; x += 64) {
    for (let y = 0; y < 256; y += 64) {
      ctx.beginPath();
      ctx.moveTo(x + 32, y + 8);
      ctx.lineTo(x + 56, y + 32);
      ctx.lineTo(x + 32, y + 56);
      ctx.lineTo(x + 8, y + 32);
      ctx.closePath();
      ctx.stroke();
    }
  }
  const t = new THREE.CanvasTexture(c);
  t.wrapS = t.wrapT = THREE.RepeatWrapping;
  t.colorSpace = THREE.SRGBColorSpace;
  return t;
}

/** Vertical fabric pleats for wall panels. */
export function makeFabricTexture(): THREE.CanvasTexture {
  const c = document.createElement("canvas");
  c.width = 256;
  c.height = 16;
  const ctx = c.getContext("2d")!;
  for (let x = 0; x < 256; x++) {
    const v = 0.5 + 0.5 * Math.sin((x / 256) * Math.PI * 16);
    const l = 14 + v * 14;
    ctx.fillStyle = `rgb(${l + 18},${l * 0.45},${l * 0.4})`;
    ctx.fillRect(x, 0, 1, 16);
  }
  const t = new THREE.CanvasTexture(c);
  t.wrapS = t.wrapT = THREE.RepeatWrapping;
  t.colorSpace = THREE.SRGBColorSpace;
  return t;
}
