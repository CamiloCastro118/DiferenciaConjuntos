// Logica para parseo de conjuntos, calculo de A - B y render en canvas
const canvas = document.getElementById('venn');
const ctx = canvas.getContext('2d');

const xA = 240, yA = 180, r = 120;
const xB = 380, yB = 180;

const txtA = document.getElementById('setA');
const txtB = document.getElementById('setB');
const btnShow = document.getElementById('btnShow');
const btnClear = document.getElementById('btnClear');
const resultDiv = document.getElementById('result');

function parseSet(text){
  if(!text) return [];
  return Array.from(new Set(text.split(',').map(s=>s.trim()).filter(s=>s!=="")));
}

function drawBase(){
  ctx.clearRect(0,0,canvas.width,canvas.height);

  // Circulo A (fondo ligero)
  ctx.beginPath();
  ctx.arc(xA,yA,r,0,2*Math.PI);
  ctx.fillStyle = 'rgba(96,165,250,0.25)';
  ctx.fill();
  ctx.strokeStyle = '#2563eb';
  ctx.lineWidth = 2;
  ctx.stroke();
  ctx.closePath();

  // Circulo B (fondo ligero)
  ctx.beginPath();
  ctx.arc(xB,yB,r,0,2*Math.PI);
  ctx.fillStyle = 'rgba(251,191,36,0.25)';
  ctx.fill();
  ctx.strokeStyle = '#f59e0b';
  ctx.lineWidth = 2;
  ctx.stroke();
  ctx.closePath();

  // Etiquetas
  ctx.fillStyle = '#1f2937';
  ctx.font = '700 16px Poppins, sans-serif';
  ctx.fillText('A', xA - 70, yA - 70);
  ctx.fillText('B', xB + 40, yB - 70);
}

function showDifference(setA, setB, aOnly = [], inter = [], bOnly = []){
  drawBase();

  // Dibujar A solidamente
  ctx.save();
  ctx.beginPath();
  ctx.arc(xA,yA,r,0,2*Math.PI);
  ctx.fillStyle = 'rgba(96,165,250,0.85)';
  ctx.fill();
  ctx.closePath();

  //  borrar la interseccion con B y asi quedar solo A - B
  ctx.globalCompositeOperation = 'destination-out';
  ctx.beginPath();
  ctx.arc(xB,yB,r,0,2*Math.PI);
  ctx.fillStyle = 'rgba(255,255,255,1)';
  ctx.fill();
  ctx.closePath();

  // Restaurar composicion para futuras operaciones
  ctx.restore();
  ctx.globalCompositeOperation = 'source-over';

  // Dibujar etiquetas de elementos en cada zona (A solo, interseccion, B solo)
  ctx.save();
  ctx.font = '600 14px Poppins, sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';

  const drawList = (list, x, baseY)=>{
    const spacing = 20;
    for(let i=0;i<list.length;i++){
      const y = baseY + (i - (list.length-1)/2) * spacing;
      const text = String(list[i]);
      const metrics = ctx.measureText(text);
      const w = metrics.width + 12;
      const h = 20;
  // fondo claro para legibilidad
      ctx.fillStyle = 'rgba(255,255,255,0.95)';
      roundRect(ctx, x - w/2, y - h/2, w, h, 6, true, false);
      // texto
      ctx.fillStyle = '#111827';
      ctx.fillText(text, x, y + 1);
    }
  };

  // posiciones aproximadas dentro de cada zona
  const xA_only = xA - r*0.45;
  const xInter = (xA + xB) / 2;
  const xB_only = xB + r*0.45;
  drawList(aOnly, xA_only, yA);
  drawList(inter, xInter, yA);
  drawList(bOnly, xB_only, yB);
  ctx.restore();

  // Anadir leyenda sobre el canvas
  ctx.font = '600 14px Poppins, sans-serif';
  ctx.fillStyle = '#000';
  ctx.fillText('A - B (solo A)', canvas.width/2 - 60, canvas.height - 14);
}


function roundRect(ctx, x, y, width, height, radius, fill, stroke) {
  if (typeof stroke === 'undefined') {
    stroke = true;
  }
  if (typeof radius === 'undefined') {
    radius = 5;
  }
  if (typeof radius === 'number') {
    radius = {tl: radius, tr: radius, br: radius, bl: radius};
  } else {
    var defaultRadius = {tl: 0, tr: 0, br: 0, bl: 0};
    for (var side in defaultRadius) {
      radius[side] = radius[side] || defaultRadius[side];
    }
  }
  ctx.beginPath();
  ctx.moveTo(x + radius.tl, y);
  ctx.lineTo(x + width - radius.tr, y);
  ctx.quadraticCurveTo(x + width, y, x + width, y + radius.tr);
  ctx.lineTo(x + width, y + height - radius.br);
  ctx.quadraticCurveTo(x + width, y + height, x + width - radius.br, y + height);
  ctx.lineTo(x + radius.bl, y + height);
  ctx.quadraticCurveTo(x, y + height, x, y + height - radius.bl);
  ctx.lineTo(x, y + radius.tl);
  ctx.quadraticCurveTo(x, y, x + radius.tl, y);
  ctx.closePath();
  if (fill) {
    ctx.fill();
  }
  if (stroke) {
    ctx.stroke();
  }
}

function updateResultText(aOnly, inter, bOnly){
  // Mostrar A - B, A ∩ B y B - A en texto
  const parts = [];
  if(aOnly.length === 0) parts.push('<strong>A - B:</strong> (vacio)');
  else parts.push('<strong>A - B:</strong> ' + aOnly.join(', '));

  if(inter.length === 0) parts.push('<strong>A ∩ B:</strong> (vacio)');
  else parts.push('<strong>A ∩ B:</strong> ' + inter.join(', '));

  if(bOnly.length === 0) parts.push('<strong>B - A:</strong> (vacio)');
  else parts.push('<strong>B - A:</strong> ' + bOnly.join(', '));

  resultDiv.innerHTML = parts.join('<br>');
}

btnShow.addEventListener('click', ()=>{
  const A = parseSet(txtA.value);
  const B = parseSet(txtB.value);
  const aOnly = A.filter(x=>!B.includes(x));
  const inter = A.filter(x=>B.includes(x));
  const bOnly = B.filter(x=>!A.includes(x));
  showDifference(A,B,aOnly,inter,bOnly);
  updateResultText(aOnly, inter, bOnly);
});

btnClear.addEventListener('click', ()=>{
  txtA.value = '';
  txtB.value = '';
  resultDiv.textContent = '';
  drawBase();
});

// Dibujar base inicialmente
drawBase();

// Enlazar el boton grande "A-B" y el boton 