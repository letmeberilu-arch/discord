const { createCanvas } = require('@napi-rs/canvas');
const os = require('os');

const W = 1000;
const H = 500;

function roundRect(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.lineTo(x + w - r, y);
  ctx.quadraticCurveTo(x + w, y, x + w, y + r);
  ctx.lineTo(x + w, y + h - r);
  ctx.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
  ctx.lineTo(x + r, y + h);
  ctx.quadraticCurveTo(x, y + h, x, y + h - r);
  ctx.lineTo(x, y + r);
  ctx.quadraticCurveTo(x, y, x + r, y);
  ctx.closePath();
}

function drawGlowLine(ctx, points, color, graphX, graphY, graphW, graphH) {
  if (points.length < 2) return;
  const xStep = graphW / (points.length - 1);

  // Outer glow
  ctx.save();
  ctx.shadowColor = color;
  ctx.shadowBlur = 18;
  ctx.strokeStyle = color;
  ctx.lineWidth = 3;
  ctx.lineJoin = 'round';
  ctx.lineCap = 'round';
  ctx.beginPath();
  points.forEach((v, i) => {
    const x = graphX + i * xStep;
    const y = graphY + graphH - (v / 100) * graphH;
    i === 0 ? ctx.moveTo(x, y) : ctx.lineTo(x, y);
  });
  ctx.stroke();
  ctx.restore();

  // Gradient fill
  const grad = ctx.createLinearGradient(0, graphY, 0, graphY + graphH);
  grad.addColorStop(0, color.replace('rgb', 'rgba').replace(')', ', 0.25)'));
  grad.addColorStop(1, color.replace('rgb', 'rgba').replace(')', ', 0.0)'));
  ctx.fillStyle = grad;
  ctx.beginPath();
  points.forEach((v, i) => {
    const x = graphX + i * xStep;
    const y = graphY + graphH - (v / 100) * graphH;
    i === 0 ? ctx.moveTo(x, y) : ctx.lineTo(x, y);
  });
  ctx.lineTo(graphX + (points.length - 1) * xStep, graphY + graphH);
  ctx.lineTo(graphX, graphY + graphH);
  ctx.closePath();
  ctx.fill();

  // Dot at last point
  const lx = graphX + (points.length - 1) * xStep;
  const ly = graphY + graphH - (points[points.length - 1] / 100) * graphH;
  ctx.save();
  ctx.shadowColor = color;
  ctx.shadowBlur = 20;
  ctx.fillStyle = '#ffffff';
  ctx.beginPath();
  ctx.arc(lx, ly, 5, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

function statusLabel(val, thresholds) {
  if (val < thresholds[0]) return { text: 'Healthy', color: '#3fb950' };
  if (val < thresholds[1]) return { text: 'Moderate', color: '#d29922' };
  return { text: 'Critical', color: '#f85149' };
}

function drawStatCard(ctx, x, y, w, h, label, value, unit, statusColor, barPercent) {
  // Card bg
  ctx.save();
  roundRect(ctx, x, y, w, h, 14);
  ctx.fillStyle = 'rgba(255,255,255,0.04)';
  ctx.fill();
  ctx.strokeStyle = 'rgba(255,255,255,0.08)';
  ctx.lineWidth = 1;
  ctx.stroke();

  // Label
  ctx.fillStyle = '#8b949e';
  ctx.font = 'bold 13px Sans';
  ctx.textAlign = 'left';
  ctx.fillText(label.toUpperCase(), x + 16, y + 26);

  // Value + Unit on same baseline
  ctx.fillStyle = '#ffffff';
  ctx.font = 'bold 28px Sans';
  ctx.textAlign = 'left';
  const valueStr = `${value}`;
  const valueWidth = ctx.measureText(valueStr).width;
  ctx.fillText(valueStr, x + 16, y + 62);

  // Unit sits right after value, vertically aligned to bottom of value
  ctx.fillStyle = '#8b949e';
  ctx.font = 'bold 14px Sans';
  ctx.fillText(unit, x + 16 + valueWidth + 5, y + 62);

  // Status dot + text
  ctx.fillStyle = statusColor;
  ctx.beginPath();
  ctx.arc(x + 16, y + 86, 5, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = statusColor;
  ctx.font = '13px Sans';
  ctx.fillText(statusLabel(barPercent, [50, 80]).text, x + 28, y + 90);

  // Mini bar
  const bw = w - 32;
  roundRect(ctx, x + 16, y + 102, bw, 6, 3);
  ctx.fillStyle = 'rgba(255,255,255,0.08)';
  ctx.fill();
  roundRect(ctx, x + 16, y + 102, Math.max(6, (barPercent / 100) * bw), 6, 3);
  ctx.fillStyle = statusColor;
  ctx.fill();

  ctx.restore();
}

function generateGraph(history, client) {
  const canvas = createCanvas(W, H);
  const ctx = canvas.getContext('2d');

  // === BACKGROUND ===
  const bg = ctx.createLinearGradient(0, 0, W, H);
  bg.addColorStop(0, '#0d1117');
  bg.addColorStop(0.6, '#0d1117');
  bg.addColorStop(1, '#161b22');
  ctx.fillStyle = bg;
  roundRect(ctx, 0, 0, W, H, 20);
  ctx.fill();

  // Subtle grid dots
  ctx.fillStyle = 'rgba(255,255,255,0.015)';
  for (let x = 20; x < W; x += 28) {
    for (let y = 20; y < H; y += 28) {
      ctx.beginPath();
      ctx.arc(x, y, 1, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  // === HEADER ===
  ctx.fillStyle = '#ffffff';
  ctx.font = 'bold 22px Sans';
  ctx.textAlign = 'left';
  ctx.fillText(`${client.user.username}`, 28, 42);

  ctx.fillStyle = '#3fb950';
  ctx.beginPath();
  ctx.arc(28 + ctx.measureText(`${client.user.username}`).width + 14, 36, 6, 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = '#8b949e';
  ctx.font = '14px Sans';
  ctx.fillText('Live Performance Dashboard', 28, 64);

  // Timestamp top right
  ctx.textAlign = 'right';
  ctx.fillStyle = '#484f58';
  ctx.font = '12px Sans';
  ctx.fillText(`Updated: ${new Date().toLocaleTimeString()}`, W - 28, 42);
  ctx.fillText(`${history.ping.length} data points`, W - 28, 62);

  // Divider
  const divGrad = ctx.createLinearGradient(28, 0, W - 28, 0);
  divGrad.addColorStop(0, 'rgba(88,101,242,0.8)');
  divGrad.addColorStop(0.5, 'rgba(88,101,242,0.3)');
  divGrad.addColorStop(1, 'rgba(88,101,242,0)');
  ctx.strokeStyle = divGrad;
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.moveTo(28, 76);
  ctx.lineTo(W - 28, 76);
  ctx.stroke();

  // === STAT CARDS ===
  const memUsed = parseFloat((process.memoryUsage().heapUsed / 1024 / 1024).toFixed(1));
  const memTotalMB = os.totalmem() / 1024 / 1024;
  const memPercent = Math.round((memUsed / memTotalMB) * 100);
  const ping = client.ws.ping;
  const pingPercent = Math.min(Math.round((ping / 500) * 100), 100);
  const cpuVal = history.cpu.length ? history.cpu[history.cpu.length - 1] : 0;

  const pingColor = ping < 100 ? '#3fb950' : ping < 200 ? '#d29922' : '#f85149';
  const cpuColor = cpuVal < 50 ? '#3fb950' : cpuVal < 80 ? '#d29922' : '#f85149';
  const memColor = memPercent < 60 ? '#3fb950' : memPercent < 80 ? '#d29922' : '#f85149';

  const cardY = 90;
  const cardH = 128;
  const cardW = 290;
  drawStatCard(ctx, 28,       cardY, cardW, cardH, '📡 Gateway Ping',  ping,    'ms',  pingColor, pingPercent);
  drawStatCard(ctx, 28 + 310, cardY, cardW, cardH, '🖥️ CPU Load',      cpuVal,  '%',   cpuColor,  cpuVal);
  drawStatCard(ctx, 28 + 620, cardY, cardW, cardH, '💾 Memory',        memUsed, 'MB',  memColor,  memPercent);

  // === GRAPH AREA ===
  const gx = 28, gy = 240, gw = W - 56, gh = 200;

  // Graph bg panel
  roundRect(ctx, gx, gy, gw, gh + 20, 14);
  ctx.fillStyle = 'rgba(255,255,255,0.02)';
  ctx.fill();
  ctx.strokeStyle = 'rgba(255,255,255,0.06)';
  ctx.lineWidth = 1;
  ctx.stroke();

  // Grid lines inside graph
  ctx.setLineDash([4, 6]);
  ctx.strokeStyle = 'rgba(255,255,255,0.05)';
  ctx.lineWidth = 1;
  for (let i = 1; i < 4; i++) {
    const y = gy + 10 + (gh / 4) * i;
    ctx.beginPath();
    ctx.moveTo(gx + 10, y);
    ctx.lineTo(gx + gw - 10, y);
    ctx.stroke();

    ctx.fillStyle = '#484f58';
    ctx.font = '11px Sans';
    ctx.textAlign = 'right';
    ctx.setLineDash([]);
    ctx.fillText(`${100 - i * 25}%`, gx + 46, y + 4);
    ctx.setLineDash([4, 6]);
  }
  ctx.setLineDash([]);

  // Draw lines
  const innerGx = gx + 50, innerGy = gy + 14, innerGw = gw - 60, innerGh = gh - 10;
  const maxPing = 500;
  const pingNorm = history.ping.map(p => Math.min((p / maxPing) * 100, 100));

  drawGlowLine(ctx, history.memory, 'rgb(88, 166, 255)',  innerGx, innerGy, innerGw, innerGh);
  drawGlowLine(ctx, history.cpu,    'rgb(248, 81, 73)',   innerGx, innerGy, innerGw, innerGh);
  drawGlowLine(ctx, pingNorm,       'rgb(63, 185, 80)',   innerGx, innerGy, innerGw, innerGh);

  // X axis timestamps
  if (history.timestamps.length > 1) {
    const step = Math.max(1, Math.floor(history.timestamps.length / 6));
    ctx.fillStyle = '#484f58';
    ctx.font = '11px Sans';
    ctx.textAlign = 'center';
    const xStep = innerGw / (history.timestamps.length - 1);
    for (let i = 0; i < history.timestamps.length; i += step) {
      const x = innerGx + i * xStep;
      const t = new Date(history.timestamps[i]);
      ctx.fillText(`${String(t.getHours()).padStart(2,'0')}:${String(t.getMinutes()).padStart(2,'0')}:${String(t.getSeconds()).padStart(2,'0')}`, x, gy + gh + 26);
    }
  }

  // === LEGEND ===
  const legends = [
    { label: 'Ping',   color: 'rgb(63, 185, 80)' },
    { label: 'CPU',    color: 'rgb(248, 81, 73)' },
    { label: 'Memory', color: 'rgb(88, 166, 255)' },
  ];
  let lx = gx + 56;
  const ly = gy + 14;
  for (const { label, color } of legends) {
    ctx.save();
    ctx.shadowColor = color;
    ctx.shadowBlur = 8;
    ctx.fillStyle = color;
    ctx.beginPath();
    ctx.arc(lx, ly, 5, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
    ctx.fillStyle = '#8b949e';
    ctx.font = '12px Sans';
    ctx.textAlign = 'left';
    ctx.fillText(label, lx + 10, ly + 4);
    lx += ctx.measureText(label).width + 36;
  }

  // === FOOTER ===
  ctx.fillStyle = '#30363d';
  ctx.fillRect(28, H - 36, W - 56, 1);
  ctx.fillStyle = '#484f58';
  ctx.font = '12px Sans';
  ctx.textAlign = 'left';
  ctx.fillText(`⚡ ${client.commands.size} commands  •  🌍 ${client.guilds.cache.size} servers  •  👥 ${client.guilds.cache.reduce((a, g) => a + g.memberCount, 0).toLocaleString()} members`, 28, H - 14);
  ctx.textAlign = 'right';
  ctx.fillText(`Node ${process.version}  •  discord.js v${require('discord.js').version}`, W - 28, H - 14);

  return canvas.toBuffer('image/png');
}

module.exports = { generateGraph };
