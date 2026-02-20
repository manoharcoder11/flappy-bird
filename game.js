const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
const W = canvas.width, H = canvas.height;
const overlay = document.getElementById('overlay');

let pipes = [];
let frame = 0;
let score = 0;
let best = 0;
let running = false;

const bird = {
  x: 90,
  y: H/2,
  r: 14,
  vel: 0,
  gravity: 0.45,
  jumpPower: -8,
  update() {
    this.vel += this.gravity;
    this.y += this.vel;
    if (this.y + this.r > H) { this.y = H - this.r; this.vel = 0; }
    if (this.y - this.r < 0) { this.y = this.r; this.vel = 0; }
  },
  flap() { this.vel = this.jumpPower; }
};

class Pipe {
  constructor(x, gapY, gapH){ this.x = x; this.w = 60; this.gapY = gapY; this.gapH = gapH; this.passed = false; }
  update(){ this.x -= PIPE_SPEED; }
  offscreen(){ return this.x + this.w < 0; }
  draw(){ ctx.fillStyle = '#2e8b57'; ctx.fillRect(this.x,0,this.w,this.gapY); ctx.fillRect(this.x,this.gapY+this.gapH,this.w,H-(this.gapY+this.gapH)); }
}

function spawnPipe(){ const gapH = 150; const margin = 60; const gapY = margin + Math.random()*(H - margin*2 - gapH); pipes.push(new Pipe(W+40, gapY, gapH)); }

// gameplay tuning
// gameplay tuning
const PIPE_SPEED = 1.4;
const GAP_HEIGHT = 190; // larger gap for easier play
const SPAWN_INTERVAL = 130; // frames between pipes

function spawnPipe(){ const gapH = GAP_HEIGHT; const margin = 60; const gapY = margin + Math.random()*(H - margin*2 - gapH); pipes.push(new Pipe(W+40, gapY, gapH)); }

function reset(){ pipes = []; frame = 0; score = 0; bird.y = H/2; bird.vel = 0; running = false; }

function checkCollision(pipe){ const bx = bird.x, by = bird.y, r = bird.r;
  // Circle-rectangle collision (approx)
  const insideX = bx + r > pipe.x && bx - r < pipe.x + pipe.w;
  if (!insideX) return false;
  if (by - r < pipe.gapY) return true;
  if (by + r > pipe.gapY + pipe.gapH) return true;
  return false;
}

function update(){
  if (!running) return;
  frame++;
  if (frame % SPAWN_INTERVAL === 0) spawnPipe();
  bird.update();
  for (let p of pipes){ p.update(); if (!p.passed && p.x + p.w < bird.x){ score++; p.passed = true; best = Math.max(best, score); } }
  // remove offscreen
  pipes = pipes.filter(p => !p.offscreen());
  // collisions
  for (let p of pipes){ if (checkCollision(p)) { running = false; } }
  if (bird.y + bird.r >= H) running = false;
}

function draw(){
  // background
  ctx.clearRect(0,0,W,H);
  // ground
  ctx.fillStyle = '#ded895';
  ctx.fillRect(0,H-48,W,48);
  // pipes
  for (let p of pipes) p.draw();
  // bird
  ctx.save();
  ctx.fillStyle = '#ffdd00';
  ctx.beginPath();
  ctx.arc(bird.x, bird.y, bird.r, 0, Math.PI*2);
  ctx.fill();
  ctx.fillStyle = '#000'; ctx.fillRect(bird.x+6,bird.y-4,8,6); // beak/eye-ish
  ctx.restore();
  // score
  ctx.fillStyle = '#fff'; ctx.font = 'bold 36px Arial'; ctx.textAlign='center'; ctx.fillText(score, W/2, 64);
  // best
  ctx.font = '14px Arial'; ctx.fillText('Best: '+best, W/2, 90);
  if (!running){ ctx.fillStyle='rgba(0,0,0,0.5)'; ctx.fillRect(40,120,W-80,120); ctx.fillStyle='#fff'; ctx.font='20px Arial'; ctx.fillText('Press Space / Click to flap', W/2, 160); ctx.fillText('Press Enter to start/restart', W/2, 200); }
}

function loop(){ update(); draw(); }

// sync overlay visibility and animate
function mainLoop(){ if (overlay) overlay.style.display = running ? 'none' : 'block'; loop(); requestAnimationFrame(mainLoop); }

// input
window.addEventListener('keydown', (e)=>{
  if (e.code === 'Space'){
    if (!running){ reset(); running = true; spawnPipe(); }
    bird.flap();
  }
  if (e.code === 'Enter'){
    if (!running){ reset(); running = true; spawnPipe(); }
  }
});

// clicking the canvas or overlay should start and flap
canvas.addEventListener('click', ()=>{ if (!running){ reset(); running = true; spawnPipe(); } bird.flap(); });
if (overlay){ overlay.addEventListener('click', ()=>{ if (!running){ reset(); running = true; spawnPipe(); } bird.flap(); }); }

// Start loop
mainLoop();

// Expose simple controls for button
document.getElementById('startBtn').addEventListener('click', ()=>{ if (!running){ reset(); running = true; spawnPipe(); } });