// Miniaturas: texto grande com contorno, rosto grande, alto contraste
function bigText(lines, x, y, size, cols) { lines.forEach((l, i) => { ctx.font = `900 ${size}px "Inter Display",sans-serif`; ctx.textAlign = 'left'; ctx.textBaseline = 'middle'; ctx.lineJoin = 'round'; ctx.lineWidth = size / 4.5; ctx.strokeStyle = '#120c08'; ctx.strokeText(l, x, y + i * size * 1.02); ctx.fillStyle = cols[i % cols.length]; ctx.fillText(l, x, y + i * size * 1.02); }); }
window.THUMBS = [
  () => { // A: 133 DIAS
    CAM = { z: 1, cx: 960, cy: 540 }; envSunset(1, 640); for (let i = 0; i < 2; i++) sharkFin(1, 1050 + i * 640, 700, 1.1);
    raftCanopy(1, 1340, 860, 1.5, true); person(1, 1310, 800, 1.55, 'sit', Object.assign({ mood: 'scared', seed: 99 }, SKIRT)); front(1, 'sunset');
    bigText(['133', 'DIAS'], 70, 330, 260, ['#ffd34d', '#ffffff']);
  },
  () => { // B: ELES RIRAM
    CAM = { z: 1, cx: 960, cy: 540 }; envNight(1, 1700); submarine(1, 1350, 600, 0.95, 3, true); sea(1, 640, ['#18254a'], 12);
    ctx.save(); ctx.translate(560, 700); ctx.scale(1.9, 1.9); ctx.translate(-560, -700); swimmer(1, 560, 640, 0.9); ctx.restore(); front(1, 'night');
    bigText(['ELES', 'RIRAM'], 70, 190, 190, ['#ffffff', '#ff5a4a']);
  },
  () => { // C: DIA 1 → DIA 133
    CAM = { z: 1, cx: 960, cy: 540 }; ctx.save(); ctx.beginPath(); ctx.rect(0, 0, 960, 1080); ctx.clip(); envNight(1); smoke(1, 480, 450, 1); ship(1, 480, 700, 0.9, 0.12, true); explosion(1, 600, 680, 0.5); front(1, 'night'); ctx.restore();
    ctx.save(); ctx.beginPath(); ctx.rect(960, 0, 960, 1080); ctx.clip(); envHot(1); poonRaft(1, 1440, 900, 1.5, 'stand', Object.assign({ mood: 'focus' }, SKIRT), true); front(1, 'hot'); ctx.restore();
    ctx.strokeStyle = '#120c08'; ctx.lineWidth = 14; ctx.beginPath(); ctx.moveTo(960, 0); ctx.lineTo(960, 1080); ctx.stroke();
    bigText(['DIA 1'], 140, 150, 170, ['#ffffff']); bigText(['DIA 133'], 1060, 150, 170, ['#ffd34d']);
  },
];
