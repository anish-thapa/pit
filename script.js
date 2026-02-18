const canvas = document.getElementById("gameCanvas");
const ctx = canvas.getContext("2d");
const percentDisplay = document.getElementById("percent-display");
const overlay = document.getElementById("overlay");
const statusTitle = document.getElementById("status-title");
const deathMsg = document.getElementById("death-msg");
const diffSelect = document.getElementById("diff-select");
const statusTag = document.getElementById("status-tag");
const blood = document.getElementById("blood");

const GRID = 20; const TILES = 20;
canvas.width = 400; canvas.height = 400;

const CURSED_INSULTS = [
    "MUJI! YOU DIED AGAIN. ABSOLUTE DISGRACE.",
    "RADI KO CHORO! YOUR ANCESTORS ARE ASHAMED.",
    "THUKKA! PATHETIC BITCH. STAY OUT OF THE PIT.",
    "KHALASI SARRRKO GAMEPLAY! YOU PLAY LIKE AN INFANT.",
    "BORN A FAILURE, DIED A COWARD.",
    "GEDA JASTO GAMEPLAY! YOUR MOTHER SHOULD HAVE SWALLOWED YOU",
    "GUTLESS WORM. DON'T COME BACK.",
    "STOP WASTING MY TIME, YOU KHATE PIECE OF SH*T.",
    "YOU ARE A STAIN ON YOUR ENTIRE BLOODLINE.",
    "GEDA JASTO GAMEPLAY! YOUR MOTHER SHOULD HAVE SWALLOWED YOU"
];

let snake, food, dir, nextDir, score, loop, speed, targetPts, cheat = "";

function init() {
    document.body.classList.remove("win-active");
    snake = [{x: 10, y: 10}, {x: 9, y: 10}, {x: 8, y: 10}];
    dir = "RIGHT"; nextDir = "RIGHT"; score = 0;
    
    const opt = diffSelect.options[diffSelect.selectedIndex];
    speed = parseInt(opt.value);
    targetPts = parseInt(opt.getAttribute('data-pts'));
    
    updateUI(0);
    food = spawnFood();
    overlay.style.display = "none";
    blood.style.opacity = "0";
    statusTag.innerText = "STEADY";
    statusTag.style.color = "var(--neon)";
    
    if(loop) clearTimeout(loop);
    tick();
}

function updateUI(s) {
    const p = Math.floor((s / targetPts) * 100);
    percentDisplay.innerText = p + "%";
    if (p >= 100) win();
}

function spawnFood() {
    let f = { x: Math.floor(Math.random()*TILES), y: Math.floor(Math.random()*TILES) };
    if (snake.some(s => s.x === f.x && s.y === f.y)) return spawnFood();
    return f;
}

function tick() {
    ctx.fillStyle = "#000"; ctx.fillRect(0, 0, 400, 400);
    ctx.strokeStyle = "rgba(0, 242, 255, 0.1)";
    for(let i=0; i<=TILES; i++) {
        ctx.beginPath(); ctx.moveTo(i*GRID,0); ctx.lineTo(i*GRID,400); ctx.stroke();
        ctx.beginPath(); ctx.moveTo(0,i*GRID); ctx.lineTo(400,i*GRID); ctx.stroke();
    }

    dir = nextDir;
    let head = { ...snake[0] };
    if(dir === "UP") head.y--; if(dir === "DOWN") head.y++;
    if(dir === "LEFT") head.x--; if(dir === "RIGHT") head.x++;

    if(head.x<0 || head.x>=TILES || head.y<0 || head.y>=TILES || snake.some(s=>s.x===head.x && s.y===head.y)) return end();

    snake.unshift(head);
    if(head.x===food.x && head.y===food.y) {
        score++; updateUI(score); food = spawnFood();
        if(window.navigator.vibrate) window.navigator.vibrate(20);
    } else { snake.pop(); }

    ctx.fillStyle = "red"; ctx.shadowBlur = 10; ctx.shadowColor = "red";
    ctx.fillRect(food.x*GRID+4, food.y*GRID+4, 12, 12);
    ctx.shadowBlur = 0;
    
    snake.forEach((s, i) => {
        const isHead = i === 0;
        ctx.fillStyle = isHead ? "#fff" : `rgba(0, 242, 255, ${0.8 - i/snake.length})`;
        if(document.body.classList.contains("win-active")) ctx.fillStyle = isHead ? "#fff" : "var(--gold)";
        ctx.beginPath(); ctx.roundRect(s.x*GRID+1, s.y*GRID+1, 18, 18, 4); ctx.fill();
    });
    loop = setTimeout(tick, speed);
}

function win() {
    clearTimeout(loop);
    document.body.classList.add("win-active");
    statusTitle.innerText = "ASCENSION COMPLETE";
    deathMsg.innerText = "YOU TRANSCENDED YOUR PATHETIC BLOODLINE. DIVINITY ACHIEVED.";
    statusTag.innerText = "DIVINE";
    statusTag.style.color = "var(--gold)";
    overlay.style.display = "flex";
    ctx.fillStyle = "rgba(0,0,0,0.6)"; ctx.fillRect(0,0,400,400);
    for(let i=0; i<60; i++) {
        ctx.fillStyle = "var(--gold)"; ctx.fillRect(Math.random()*400, Math.random()*400, 3, 3);
    }
}

function end() {
    statusTitle.innerText = "LINEAGE SEVERED";
    statusTag.innerText = "FLATLINED";
    statusTag.style.color = "red";
    deathMsg.innerText = CURSED_INSULTS[Math.floor(Math.random()*CURSED_INSULTS.length)];
    overlay.style.display = "flex";
    blood.style.opacity = "1";
    document.querySelector('.stage-container').classList.add('shake');
    setTimeout(()=>document.querySelector('.stage-container').classList.remove('shake'), 400);
}

window.onkeydown = e => {
    const k = e.key.toLowerCase();
    cheat += k; if(cheat.slice(-3)==="ggg") win();
    const m = {'w':'UP','s':'DOWN','a':'LEFT','d':'RIGHT','arrowup':'UP','arrowdown':'DOWN','arrowleft':'LEFT','arrowright':'RIGHT'};
    if(m[k]) {
        const opp = {UP:'DOWN',DOWN:'UP',LEFT:'RIGHT',RIGHT:'LEFT'};
        if(m[k] !== opp[dir]) nextDir = m[k];
    }
};

document.querySelectorAll('.d-btn').forEach(b => {
    b.ontouchstart = e => { 
        e.preventDefault(); 
        const d = b.dataset.dir; 
        const opp = {UP:'DOWN',DOWN:'UP',LEFT:'RIGHT',RIGHT:'LEFT'}; 
        if(d !== opp[dir]) nextDir = d; 
    };
});

document.getElementById("start-btn").onclick = init;