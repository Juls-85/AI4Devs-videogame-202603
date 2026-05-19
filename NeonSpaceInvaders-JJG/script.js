const canvas = document.getElementById('gameCanvas');
const ctx = canvas.getContext('2d');

// Configuración global del juego
const GAME_WIDTH = canvas.width;
const GAME_HEIGHT = canvas.height;

// Controles
const keys = { ArrowLeft: false, ArrowRight: false, a: false, d: false, ' ': false, Enter: false };

window.addEventListener('keydown', (e) => {
    if (keys.hasOwnProperty(e.key) || e.key === ' ') keys[e.key] = true;
});
window.addEventListener('keyup', (e) => {
    if (keys.hasOwnProperty(e.key) || e.key === ' ') keys[e.key] = false;
});

// ==========================================
// PASO 1: DISEÑO INICIAL Y FONDO DE ESTRELLAS
// ==========================================
class Starfield {
    constructor() {
        this.stars = [];
        for (let i = 0; i < 100; i++) {
            this.stars.push({
                x: Math.random() * GAME_WIDTH,
                y: Math.random() * GAME_HEIGHT,
                size: Math.random() * 2,
                speed: Math.random() * 1.5 + 0.5
            });
        }
    }
    update() {
        this.stars.forEach(star => {
            star.y += star.speed;
            if (star.y > GAME_HEIGHT) {
                star.y = 0;
                star.x = Math.random() * GAME_WIDTH;
            }
        });
    }
    draw(ctx) {
        ctx.fillStyle = '#fff';
        this.stars.forEach(star => {
            ctx.globalAlpha = star.size / 2;
            ctx.beginPath();
            ctx.arc(star.x, star.y, star.size, 0, Math.PI * 2);
            ctx.fill();
        });
        ctx.globalAlpha = 1;
    }
}

// ==========================================
// PASO 2: MOVIMIENTO DEL JUGADOR Y DISPARO
// ==========================================
class Player {
    constructor() {
        this.reset();
    }
    reset() {
        this.width = 30;
        this.height = 40;
        this.x = GAME_WIDTH / 2 - this.width / 2;
        this.y = GAME_HEIGHT - this.height - 10;
        this.baseSpeed = 4;
        this.speed = this.baseSpeed;
        this.cooldown = 200; // ms entre disparos
        this.lastShot = 0;
        this.weaponLevel = 1; // 1: Simple, 2: Doble, 3: Triple
        this.shieldActive = false;
        this.shieldTimer = 0;
    }
    update(currentTime) {
        // Movimiento lateral
        if ((keys.ArrowLeft || keys.a) && this.x > 0) this.x -= this.speed;
        if ((keys.ArrowRight || keys.d) && this.x < GAME_WIDTH - this.width) this.x += this.speed;
        
        // Disparo
        if (keys[' '] && currentTime - this.lastShot > this.cooldown) {
            this.shoot();
            this.lastShot = currentTime;
        }

        // Gestión del escudo temporal
        if (this.shieldActive && currentTime > this.shieldTimer) {
            this.shieldActive = false;
        }
    }
    shoot() {
        const cx = this.x + this.width / 2;
        if (this.weaponLevel === 1) {
            bullets.push(new Bullet(cx - 2, this.y, 0, -7, false, '#0ff'));
        } else if (this.weaponLevel === 2) {
            bullets.push(new Bullet(cx - 10, this.y, 0, -7, false, '#0ff'));
            bullets.push(new Bullet(cx + 6, this.y, 0, -7, false, '#0ff'));
        } else {
            bullets.push(new Bullet(cx - 15, this.y, -1, -7, false, '#0ff'));
            bullets.push(new Bullet(cx - 2, this.y, 0, -7, false, '#0ff'));
            bullets.push(new Bullet(cx + 11, this.y, 1, -7, false, '#0ff'));
        }
    }
    draw(ctx) {
        // Escudo
        if (this.shieldActive) {
            ctx.strokeStyle = '#00ff00';
            ctx.beginPath();
            ctx.arc(this.x + this.width/2, this.y + this.height/2, 35, 0, Math.PI * 2);
            ctx.stroke();
        }
        // Nave (Diseño chulo en Canvas)
        ctx.fillStyle = '#0ff';
        ctx.beginPath();
        ctx.moveTo(this.x + this.width / 2, this.y); // Punta
        ctx.lineTo(this.x + this.width, this.y + this.height); // Ala derecha
        ctx.lineTo(this.x + this.width / 2, this.y + this.height - 10); // Motor
        ctx.lineTo(this.x, this.y + this.height); // Ala izq
        ctx.closePath();
        ctx.fill();
        
        // Brillo del motor
        ctx.fillStyle = '#f0f';
        ctx.beginPath();
        ctx.arc(this.x + this.width/2, this.y + this.height, 4, 0, Math.PI*2);
        ctx.fill();
    }
}

class Bullet {
    constructor(x, y, vx, vy, isEnemy, color) {
        this.x = x; this.y = y; this.vx = vx; this.vy = vy;
        this.width = 4; this.height = 10;
        this.isEnemy = isEnemy; this.color = color;
        this.markedForDeletion = false;
    }
    update() {
        this.x += this.vx; this.y += this.vy;
        if (this.y < 0 || this.y > GAME_HEIGHT || this.x < 0 || this.x > GAME_WIDTH) this.markedForDeletion = true;
    }
    draw(ctx) {
        ctx.fillStyle = this.color;
        ctx.shadowBlur = 10;
        ctx.shadowColor = this.color;
        ctx.fillRect(this.x, this.y, this.width, this.height);
        ctx.shadowBlur = 0; // Reset
    }
}

// ==========================================
// PASO 3: ENEMIGOS (INVASORES) Y CUADRÍCULA
// ==========================================
class Enemy {
    constructor(x, y) {
        this.x = x; this.y = y;
        this.width = 24; this.height = 20;
        this.markedForDeletion = false;
    }
    draw(ctx) {
        ctx.fillStyle = '#f00';
        ctx.beginPath();
        ctx.moveTo(this.x + this.width/2, this.y + this.height);
        ctx.lineTo(this.x, this.y);
        ctx.lineTo(this.x + this.width, this.y);
        ctx.closePath();
        ctx.fill();
    }
}

// ==========================================
// PASO 4: RECOMPENSAS (POWER-UPS)
// ==========================================
class PowerUp {
    constructor(x, y) {
        this.x = x; this.y = y;
        this.width = 15; this.height = 15;
        this.markedForDeletion = false;
        const types = ['WEAPON', 'SPEED', 'SHIELD'];
        this.type = types[Math.floor(Math.random() * types.length)];
        this.colors = { 'WEAPON': '#f0f', 'SPEED': '#ff0', 'SHIELD': '#0f0' };
        this.blink = 0;
    }
    update() {
        this.y += 2; // Cae hacia abajo
        if (this.y > GAME_HEIGHT) this.markedForDeletion = true;
        this.blink++;
    }
    draw(ctx) {
        if (this.blink % 10 < 5) {
            ctx.fillStyle = this.colors[this.type];
            ctx.fillRect(this.x, this.y, this.width, this.height);
            ctx.fillStyle = '#000';
            ctx.font = '10px Courier';
            ctx.fillText(this.type[0], this.x + 3, this.y + 11);
        }
    }
}

// ==========================================
// PASO 5: SISTEMA DE 5 NIVELES Y BOSSES
// ==========================================
class Boss {
    constructor(level) {
        this.level = level;
        this.width = 80; this.height = 60;
        this.x = GAME_WIDTH / 2 - this.width / 2;
        this.y = 30;
        this.maxHp = 50 * level; 
        this.hp = this.maxHp;
        this.speed = 2 + (level * 0.5);
        this.direction = 1;
        this.lastShot = 0;
        this.markedForDeletion = false;
        this.timer = 0;
    }
    update(currentTime, player) {
        this.timer++;
        
        // Patrones de Movimiento según nivel
        if (this.level === 1 || this.level === 2) {
            this.x += this.speed * this.direction;
            if (this.x <= 0 || this.x + this.width >= GAME_WIDTH) this.direction *= -1;
        } else if (this.level === 3) {
            this.x += this.speed * this.direction;
            this.y = 30 + Math.sin(this.timer * 0.05) * 20; // Zig-Zag vertical
            if (this.x <= 0 || this.x + this.width >= GAME_WIDTH) this.direction *= -1;
        } else if (this.level === 4) {
            this.x += this.speed * 1.5 * this.direction;
            if (this.x <= 0 || this.x + this.width >= GAME_WIDTH) this.direction *= -1;
        } else if (this.level === 5) {
            // Cambios erráticos de velocidad
            let currentSpeed = this.speed + Math.sin(this.timer * 0.1) * 3;
            this.x += currentSpeed * this.direction;
            if (this.x <= 0 || this.x + this.width >= GAME_WIDTH) this.direction *= -1;
        }

        // Patrones de Disparo según nivel
        let fireRate = Math.max(1500 - (this.level * 200), 500); 
        if (currentTime - this.lastShot > fireRate) {
            let cx = this.x + this.width/2;
            let by = this.y + this.height;
            
            if (this.level <= 2) {
                bullets.push(new Bullet(cx, by, 0, 5, true, '#f00'));
            } else if (this.level === 3) {
                bullets.push(new Bullet(cx - 20, by, 0, 5, true, '#f00'));
                bullets.push(new Bullet(cx + 20, by, 0, 5, true, '#f00'));
            } else if (this.level === 4) {
                // Disparo dirigido al jugador
                let angle = Math.atan2(player.y - by, (player.x + player.width/2) - cx);
                let vx = Math.cos(angle) * 5;
                let vy = Math.sin(angle) * 5;
                bullets.push(new Bullet(cx, by, vx, vy, true, '#f00'));
            } else if (this.level === 5) {
                // Abanico
                for(let i = -2; i <= 2; i++) {
                    bullets.push(new Bullet(cx, by, i * 1.5, 5, true, '#ff0'));
                }
            }
            this.lastShot = currentTime;
        }
    }
    draw(ctx) {
        // Dibujo del Boss (hexágono grande)
        ctx.fillStyle = this.level === 5 ? '#ff0' : '#800080';
        ctx.beginPath();
        ctx.moveTo(this.x + this.width/2, this.y);
        ctx.lineTo(this.x + this.width, this.y + this.height/3);
        ctx.lineTo(this.x + this.width, this.y + this.height);
        ctx.lineTo(this.x, this.y + this.height);
        ctx.lineTo(this.x, this.y + this.height/3);
        ctx.closePath();
        ctx.fill();

        // Barra de Vida
        ctx.fillStyle = 'red';
        ctx.fillRect(this.x, this.y - 15, this.width, 5);
        ctx.fillStyle = '#0f0';
        ctx.fillRect(this.x, this.y - 15, this.width * (this.hp / this.maxHp), 5);
    }
}

// ==========================================
// ESTADO Y LÓGICA CENTRAL DEL JUEGO
// ==========================================
let starfield = new Starfield();
let player = new Player();
let enemies = [];
let bullets = [];
let powerUps = [];
let activeBoss = null;

let gameState = 'START'; // START, PLAYING, BOSS, GAMEOVER, VICTORY
let score = 0;
let lives = 3;
let currentLevel = 1;
let consecutiveHits = 0;
let enemyDirection = 1;
let enemySpeed = 1;
let lastEnemyShot = 0;

function spawnEnemies() {
    enemies = [];
    let rows = 3; let cols = 8;
    let startX = 50; let startY = 50;
    for (let r = 0; r < rows; r++) {
        for (let c = 0; c < cols; c++) {
            enemies.push(new Enemy(startX + c * 40, startY + r * 35));
        }
    }
    enemySpeed = 1 + (currentLevel * 0.2); // Escala velocidad
}

function handleEnemyGridMovement() {
    let hitEdge = false;
    enemies.forEach(e => {
        e.x += enemySpeed * enemyDirection;
        if (e.x <= 0 || e.x + e.width >= GAME_WIDTH) hitEdge = true;
    });

    if (hitEdge) {
        enemyDirection *= -1;
        enemies.forEach(e => {
            e.x += enemySpeed * enemyDirection * 2; // Corrige para no quedarse atascado
            e.y += 20; // Bajan un paso
        });
    }
}

function checkCollisions(currentTime) {
    // AABB Collision helper
    const rectIntersect = (r1, r2) => {
        return !(r2.x > r1.x + r1.width || r2.x + r2.width < r1.x || r2.y > r1.y + r1.height || r2.y + r2.height < r1.y);
    };

    bullets.forEach(b => {
        if (!b.isEnemy) {
            // Bala jugador vs Enemigos normales
            if (gameState === 'PLAYING') {
                enemies.forEach(e => {
                    if (!e.markedForDeletion && !b.markedForDeletion && rectIntersect(b, e)) {
                        e.markedForDeletion = true;
                        b.markedForDeletion = true;
                        score += 10;
                        consecutiveHits++;
                        
                        // Sistema de recompensas (Cada 5 aciertos)
                        if (consecutiveHits >= 5) {
                            powerUps.push(new PowerUp(e.x, e.y));
                            consecutiveHits = 0;
                        }
                    }
                });
            }
            // Bala jugador vs Boss
            if (gameState === 'BOSS' && activeBoss && !b.markedForDeletion) {
                if (rectIntersect(b, activeBoss)) {
                    b.markedForDeletion = true;
                    activeBoss.hp -= 10;
                    score += 20;
                    if (activeBoss.hp <= 0) {
                        activeBoss.markedForDeletion = true;
                        bullets = []; // Limpiar balas
                    }
                }
            }
        } else {
            // Bala enemiga vs Jugador
            if (!b.markedForDeletion && rectIntersect(b, player)) {
                b.markedForDeletion = true;
                if (!player.shieldActive) hitPlayer();
            }
        }
    });

    // PowerUp vs Jugador
    powerUps.forEach(p => {
        if (!p.markedForDeletion && rectIntersect(p, player)) {
            p.markedForDeletion = true;
            applyPowerUp(p.type, currentTime);
        }
    });

    // Enemigo vs Jugador (Game Over instantáneo o pierde vida)
    enemies.forEach(e => {
        if (rectIntersect(e, player) || e.y + e.height >= GAME_HEIGHT) {
            hitPlayer(true);
        }
    });
}

function applyPowerUp(type, currentTime) {
    if (type === 'WEAPON' && player.weaponLevel < 3) player.weaponLevel++;
    if (type === 'SPEED') player.speed = player.baseSpeed + 2;
    if (type === 'SHIELD') {
        player.shieldActive = true;
        player.shieldTimer = currentTime + 5000; // Escudo por 5 segundos
    }
}

function hitPlayer(instantKill = false) {
    lives--;
    consecutiveHits = 0;
    player.reset();
    bullets = []; // Limpiar pantalla de balas para dar respiro
    if (lives <= 0 || instantKill) {
        gameState = 'GAMEOVER';
    }
}

function resetGame() {
    score = 0;
    lives = 3;
    currentLevel = 1;
    consecutiveHits = 0;
    player.reset();
    bullets = [];
    powerUps = [];
    activeBoss = null;
    spawnEnemies();
    gameState = 'PLAYING';
}

function drawUI() {
    ctx.fillStyle = '#fff';
    ctx.font = '16px Courier';
    ctx.fillText(`Puntos: ${score}`, 10, 20);
    ctx.fillText(`Vidas: ${lives}`, GAME_WIDTH - 90, 20);
    ctx.fillText(`Nivel: ${currentLevel}`, GAME_WIDTH / 2 - 40, 20);
}

function update(currentTime) {
    starfield.update();

    if (gameState === 'PLAYING' || gameState === 'BOSS') {
        player.update(currentTime);
        bullets.forEach(b => b.update());
        powerUps.forEach(p => p.update());
        
        if (gameState === 'PLAYING') {
            handleEnemyGridMovement();
            
            // =============================================================
            // NUEVO SISTEMA: DISPARO ENEMIGO EN RÁFAGAS MÚLTIPLES SIMULTÁNEAS
            // =============================================================
            if (currentTime - lastEnemyShot > 1500 && enemies.length > 0) {
                // El número de tiradores aumenta con el nivel (Nivel 1: dispara de 2 en 2, Nivel 4+: hasta 4 a la vez)
                let numShooters = Math.min(2 + Math.floor(currentLevel / 2), enemies.length);
                
                // Hacemos una copia para extraer enemigos únicos y evitar que uno dispare doble en la misma ráfaga
                let availableEnemies = [...enemies];
                
                for (let i = 0; i < numShooters; i++) {
                    if (availableEnemies.length === 0) break;
                    
                    let randomIndex = Math.floor(Math.random() * availableEnemies.length);
                    // Sacamos al enemigo elegido de la lista disponible
                    let shooter = availableEnemies.splice(randomIndex, 1)[0];
                    
                    // Añadimos proyectil vertical hacia abajo
                    bullets.push(new Bullet(
                        shooter.x + shooter.width / 2, 
                        shooter.y + shooter.height, 
                        0, 
                        3 + (currentLevel * 0.3), // Las balas caen ligeramente más rápido en niveles avanzados
                        true, 
                        '#f00'
                    ));
                }
                lastEnemyShot = currentTime;
            }
            
            // Transición a Boss
            if (enemies.length === 0) {
                gameState = 'BOSS';
                activeBoss = new Boss(currentLevel);
                bullets = []; // Limpiar para el boss
            }
        }

        if (gameState === 'BOSS') {
            activeBoss.update(currentTime, player);
            if (activeBoss.markedForDeletion) {
                currentLevel++;
                if (currentLevel > 5) {
                    gameState = 'VICTORY';
                } else {
                    gameState = 'PLAYING';
                    activeBoss = null;
                    spawnEnemies();
                }
            }
        }

        checkCollisions(currentTime);

        // Limpieza de arrays
        bullets = bullets.filter(b => !b.markedForDeletion);
        enemies = enemies.filter(e => !e.markedForDeletion);
        powerUps = powerUps.filter(p => !p.markedForDeletion);
    }
}

function draw() {
    ctx.clearRect(0, 0, GAME_WIDTH, GAME_HEIGHT);
    starfield.draw(ctx);

    if (gameState === 'START') {
        ctx.fillStyle = '#0ff';
        ctx.font = '30px Courier';
        ctx.textAlign = 'center';
        ctx.fillText('NEON SPACE DEFENDER', GAME_WIDTH/2, GAME_HEIGHT/2 - 20);
        ctx.font = '16px Courier';
        ctx.fillText('Pulsa ENTER para empezar', GAME_WIDTH/2, GAME_HEIGHT/2 + 20);
        ctx.textAlign = 'left';
        if (keys.Enter) resetGame();
    } else if (gameState === 'PLAYING' || gameState === 'BOSS') {
        player.draw(ctx);
        bullets.forEach(b => b.draw(ctx));
        powerUps.forEach(p => p.draw(ctx));
        
        if (gameState === 'PLAYING') enemies.forEach(e => e.draw(ctx));
        if (gameState === 'BOSS' && activeBoss) activeBoss.draw(ctx);
        
        drawUI();
    } else if (gameState === 'GAMEOVER') {
        ctx.fillStyle = '#f00';
        ctx.font = '40px Courier';
        ctx.textAlign = 'center';
        ctx.fillText('GAME OVER', GAME_WIDTH/2, GAME_HEIGHT/2 - 20);
        ctx.font = '16px Courier';
        ctx.fillStyle = '#fff';
        ctx.fillText('Pulsa ENTER para reiniciar', GAME_WIDTH/2, GAME_HEIGHT/2 + 30);
        ctx.textAlign = 'left';
        if (keys.Enter) resetGame();
    } else if (gameState === 'VICTORY') {
        ctx.fillStyle = '#0f0';
        ctx.font = '35px Courier';
        ctx.textAlign = 'center';
        ctx.fillText('¡VICTORIA ABSOLUTA!', GAME_WIDTH/2, GAME_HEIGHT/2 - 20);
        ctx.font = '16px Courier';
        ctx.fillStyle = '#fff';
        ctx.fillText(`Puntuación final: ${score}`, GAME_WIDTH/2, GAME_HEIGHT/2 + 20);
        ctx.fillText('Pulsa ENTER para jugar de nuevo', GAME_WIDTH/2, GAME_HEIGHT/2 + 50);
        ctx.textAlign = 'left';
        if (keys.Enter) resetGame();
    }
}

// Bucle principal del juego
function gameLoop(currentTime) {
    update(currentTime);
    draw();
    requestAnimationFrame(gameLoop);
}

// Iniciar el bucle
requestAnimationFrame(gameLoop);