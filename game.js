
const canvas = document.getElementById("gameCanvas");
const ctx = canvas.getContext("2d");

let hp = 200;
let coinsCollected = 0;
let level = 1;
let gameOver = false;

const player = {
    x: 450,
    y: 275,
    size: 32,
    speed: 4
};

const keys = new Set();

let coins = [];
let enemies = [];
let bullets = [];
const MAX_HP = 200;
let gamePaused = true;
let shieldUntil = 0;
let speedUntil = 0;

let powerUps = [];
let playerBullets = [];
let currentWeapon = null;
let weaponItems = [];
let shootCooldown = 0;
let meleeCooldown = 0;

const animalData = {
    pony: {
        name: "Pony",
        price: 0,
        speed: 4,
        emoji: "🏇"
    },
    horse: {
        name: "Horse",
        price: 500,
        speed: 6,
        emoji: "🐎"
    },
    wolf: {
        name: "Wolf",
        price: 1000,
        speed: 5,
        emoji: "🐺"
    },
    camel: {
        name: "Camel",
        price: 1500,
        speed: 4,
        emoji: "🐫"
    },
    elephant: {
        name: "Elephant",
        price: 2000,
        speed: 3,
        emoji: "🐘"
    }
};

let selectedAnimal = "pony";
let ownedAnimals = ["pony"];

const shop = document.getElementById("animalShop");

document.getElementById("shopToggle").addEventListener("click", () => {
    shop.style.display = "block";
    updateShop();
});

document.getElementById("closeShop").addEventListener("click", () => {
    shop.style.display = "none";
});

document.querySelectorAll(".animal-buy").forEach(button => {
    button.addEventListener("click", () => {
        const animal = button.dataset.animal;
        const details = animalData[animal];

        if (ownedAnimals.includes(animal)) {
            selectedAnimal = animal;
            document.getElementById("shopMessage").textContent =
                details.name + " selected!";
        } else if (coinsCollected >= details.price) {
            coinsCollected -= details.price;
            ownedAnimals.push(animal);
            selectedAnimal = animal;

            document.getElementById("coins").textContent = coinsCollected;

            document.getElementById("shopMessage").textContent =
                "Congratulations! You bought " + details.name + "!";
        } else {
            document.getElementById("shopMessage").textContent =
                "Not enough coins! Keep collecting coins.";
        }

        updateShop();
    });
});

function updateShop() {
    document.getElementById("shopCoins").textContent = coinsCollected;

    document.querySelectorAll(".animal-buy").forEach(button => {
        const animal = button.dataset.animal;
        const details = animalData[animal];

        if (selectedAnimal === animal) {
            button.textContent = details.name + " - SELECTED";
        } else if (ownedAnimals.includes(animal)) {
            button.textContent = details.name + " - SELECT";
        } else {
            button.textContent =
                details.name + " - " + details.price + " coins";
        }
    });
}

function randomPosition() {
    return {
        x: Math.random() * 800 + 50,
        y: Math.random() * 450 + 50
    };
}

function createCoin() {
    return { ...randomPosition(), size: 12 };
}

function createEnemy() {
    return {
        ...randomPosition(),
        size: 25,
        speed: 0.7 + level * 0.1,
        shootTimer: 0,
        hp: 60
    };
}
function createPowerUp() {
    const types = ["health", "shield", "speed"];

    const type = types[Math.floor(Math.random() * types.length)];

    const position = randomPosition();

    return {
        x: position.x,
        y: position.y,
        type: type
    };
}
function createWeapon(type) {
    const position = randomPosition();

    return {
        x: position.x,
        y: position.y,
        type: type
    };
}

// Place three weapons in the arena
weaponItems = [
    createWeapon("sword"),
    createWeapon("bow"),
    createWeapon("wand")
];
// Create three power-ups
for (let i = 0; i < 3; i++) {
    powerUps.push(createPowerUp());
}

// Create coins and enemies
for (let i = 0; i < 10; i++) {
    coins.push(createCoin());
}

for (let i = 0; i < 3; i++) {
    enemies.push(createEnemy());
}

// Keyboard controls
window.addEventListener("keydown", event => {
    const key = event.key.toLowerCase();

    if (["arrowup", "arrowdown", "arrowleft", "arrowright", " "].includes(key)) {
        event.preventDefault();
    }

    keys.add(key);
});

window.addEventListener("keyup", event => {
    keys.delete(event.key.toLowerCase());
});

// On-screen controls
document.querySelectorAll(".controls button").forEach(button => {
    const key = button.dataset.key.toLowerCase();

    button.addEventListener("pointerdown", event => {
        event.preventDefault();
        keys.add(key);
    });

    ["pointerup", "pointerleave", "pointercancel"].forEach(type => {
        button.addEventListener(type, () => keys.delete(key));
    });
});

function movePlayer() {
    const baseSpeed = animalData[selectedAnimal].speed;

const currentSpeed = Date.now() < speedUntil
    ? baseSpeed * 2
    : baseSpeed;

    if (keys.has("w") || keys.has("arrowup"))
        player.y -= currentSpeed;

    if (keys.has("s") || keys.has("arrowdown"))
        player.y += currentSpeed;

    if (keys.has("a") || keys.has("arrowleft"))
        player.x -= currentSpeed;

    if (keys.has("d") || keys.has("arrowright"))
        player.x += currentSpeed;

    player.x = Math.max(25, Math.min(875, player.x));
    player.y = Math.max(25, Math.min(525, player.y));
}

function drawBackground() {
    ctx.fillStyle = "#4d9a50";
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    ctx.strokeStyle = "rgba(255,255,255,0.08)";

    for (let x = 0; x < 900; x += 50) {
        for (let y = 0; y < 550; y += 50) {
            ctx.strokeRect(x, y, 50, 50);
        }
    }
}

function drawPlayer() {
    ctx.font = "42px Arial";
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillText(
    animalData[selectedAnimal].emoji,
    player.x,
    player.y
);
}

function drawCoins() {
    coins.forEach(coin => {
        ctx.font = "25px Arial";
        ctx.fillText("🪙", coin.x, coin.y);
    });
}

function drawPowerUps() {
    powerUps.forEach(item => {
        ctx.font = "30px Arial";
        ctx.textAlign = "center";

        if (item.type === "health") {
            ctx.fillText("❤️", item.x, item.y);
        }

        if (item.type === "shield") {
            ctx.fillText("🔵", item.x, item.y);
        }

        if (item.type === "speed") {
            ctx.fillText("🟢", item.x, item.y);
        }
    });
}

function drawWeaponPickups() {
    weaponItems.forEach(item => {
        ctx.font = "30px Arial";
        ctx.textAlign = "center";

        const icons = {
            sword: "⚔️",
            bow: "🏹",
            wand: "🪄"
        };

        ctx.fillText(icons[item.type], item.x, item.y);
    });
}

function updateWeaponStatus() {
    const status = document.getElementById("weaponStatus");

    if (!currentWeapon) {
        status.textContent = "Weapon: None | Uses: 0";
        return;
    }

    const names = {
        sword: "Sword",
        bow: "Bow and Arrow",
        wand: "Magic Wand"
    };

    status.textContent =
        "Weapon: " + names[currentWeapon.type] +
        " | Uses: " + currentWeapon.uses;
}

function collectWeapons() {
    for (let i = weaponItems.length - 1; i >= 0; i--) {
        const item = weaponItems[i];

        const distance = Math.hypot(
            player.x - item.x,
            player.y - item.y
        );

        if (distance < 40) {
            // Collecting a new weapon replaces the old one
            currentWeapon = {
                type: item.type,
                uses: 2
            };

            weaponItems.splice(i, 1);
            updateWeaponStatus();
        }
    }
}

function collectPowerUps() {
    powerUps.forEach((item, index) => {
        const distance = Math.hypot(
            player.x - item.x,
            player.y - item.y
        );

        if (distance < 35) {
            if (item.type === "health") {
                hp = MAX_HP;
                document.getElementById("hp").textContent = hp;
            }

            if (item.type === "shield") {
             shieldUntil = Date.now() +
    (selectedAnimal === "camel" ? 10000 : 5000);
            }

            if (item.type === "speed") {
                speedUntil = Date.now() +
    (selectedAnimal === "camel" ? 10000 : 5000);
            }

            // Replace collected item
            powerUps[index] = createPowerUp();
        }
    });
}

function collectCoins() {
    coins.forEach((coin, index) => {
        const dx = player.x - coin.x;
        const dy = player.y - coin.y;

        if (Math.hypot(dx, dy) < 35) {
            coinsCollected++;
            coins[index] = createCoin();

            level = Math.floor(coinsCollected / 10) + 1;

            document.getElementById("coins").textContent = coinsCollected;
            document.getElementById("level").textContent = level;
        }
    });
}

// Draw enemies
function drawEnemies() {
    enemies.forEach(enemy => {
        ctx.font = "34px Arial";
        ctx.fillText("👾", enemy.x, enemy.y);
    });
}

// Enemies follow the pony and shoot bullets
function updateEnemies() {
    enemies.forEach(enemy => {
        const dx = player.x - enemy.x;
        const dy = player.y - enemy.y;
        const distance = Math.hypot(dx, dy);

        if (distance > 0) {
            enemy.x += (dx / distance) * enemy.speed;
            enemy.y += (dy / distance) * enemy.speed;
        }

        enemy.shootTimer++;

        if (enemy.shootTimer > 100) {
            const angle = Math.atan2(dy, dx);

            bullets.push({
                x: enemy.x,
                y: enemy.y,
                vx: Math.cos(angle) * 3,
                vy: Math.sin(angle) * 3,
                size: 7
            });

            enemy.shootTimer = 0;
        }
    });
}


function updatePlayerAttacks() {
    const now = Date.now();
    if (
    currentWeapon &&
    currentWeapon.type === "sword" &&
    keys.has("e") &&
    now > meleeCooldown
    )
    if (
    currentWeapon &&
    (currentWeapon.type === "bow" ||
     currentWeapon.type === "wand") &&
    keys.has(" ") &&
    now > shootCooldown
)

    // SWORD: Press E for a close-range attack
 if (
    currentWeapon &&
    currentWeapon.type === "sword" &&
    keys.has("e") &&
    now > meleeCooldown
)  {
        let targetIndex = -1;
        let nearestDistance = 75;

        enemies.forEach((enemy, index) => {
            const distance = Math.hypot(
                player.x - enemy.x,
                player.y - enemy.y
            );

            if (distance < nearestDistance) {
                nearestDistance = distance;
                targetIndex = index;
            }
        });

        if (targetIndex !== -1) {
            enemies[targetIndex].hp -= 30;
            currentWeapon.uses--;
          meleeCooldown =
    now + (selectedAnimal === "wolf" ? 400 : 700);

            if (enemies[targetIndex].hp <= 0) {
                enemies.splice(targetIndex, 1);
                coinsCollected += 5;
                document.getElementById("coins").textContent =
                    coinsCollected;

                level = Math.floor(coinsCollected / 10) + 1;
                document.getElementById("level").textContent = level;
            }

            finishWeaponUse();
        }
    }

    // BOW AND WAND: Press SPACE to shoot
    if (
    currentWeapon &&
    (currentWeapon.type === "bow" ||
     currentWeapon.type === "wand") &&
    keys.has(" ") &&
    now > shootCooldown
      )    
  {
        let target = null;
        let nearestDistance = Infinity;

        enemies.forEach(enemy => {
            const distance = Math.hypot(
                player.x - enemy.x,
                player.y - enemy.y
            );

            if (distance < nearestDistance) {
                nearestDistance = distance;
                target = enemy;
            }
        });

        if (target) {
            const angle = Math.atan2(
                target.y - player.y,
                target.x - player.x
            );

            const isBow = currentWeapon.type === "bow";

            playerBullets.push({
                x: player.x,
                y: player.y,
                vx: Math.cos(angle) * (isBow ? 8 : 6),
                vy: Math.sin(angle) * (isBow ? 8 : 6),
                damage: isBow ? 20 : 25,
                weaponType: currentWeapon.type
            });

            shootCooldown = now + 500;
        }
    }

    // Move projectiles and check hits
    for (let i = playerBullets.length - 1; i >= 0; i--) {
        const bullet = playerBullets[i];

        bullet.x += bullet.vx;
        bullet.y += bullet.vy;

        if (
            bullet.x < 0 || bullet.x > canvas.width ||
            bullet.y < 0 || bullet.y > canvas.height
        ) {
            playerBullets.splice(i, 1);
            continue;
        }

        let hit = false;

        for (let j = enemies.length - 1; j >= 0; j--) {
            const enemy = enemies[j];

            if (Math.hypot(
                bullet.x - enemy.x,
                bullet.y - enemy.y
            ) < 28) {
                enemy.hp -= bullet.damage;
                playerBullets.splice(i, 1);
                hit = true;

                // A successful hit consumes one use
                if (
                    currentWeapon &&
                    currentWeapon.type === bullet.weaponType
                ) {
                    currentWeapon.uses--;
                    finishWeaponUse();
                }

                if (enemy.hp <= 0) {
                    enemies.splice(j, 1);
                    coinsCollected += 5;

                    document.getElementById("coins").textContent =
                        coinsCollected;

                    level = Math.floor(coinsCollected / 10) + 1;
                    document.getElementById("level").textContent = level;
                }

                break;
            }
        }

        if (hit) continue;
    }
}

function finishWeaponUse() {
    if (currentWeapon && currentWeapon.uses <= 0) {
        currentWeapon = null;
    }

    updateWeaponStatus();
}


// Draw player projectiles
function drawPlayerBullets() {
    playerBullets.forEach(bullet => {
        ctx.fillStyle = "#42eaff";
        ctx.beginPath();
        ctx.arc(bullet.x, bullet.y, 7, 0, Math.PI * 2);
        ctx.fill();
    });
}

// Display enemy health bars
function drawEnemyHealth() {
    enemies.forEach(enemy => {
        ctx.fillStyle = "black";
        ctx.fillRect(enemy.x - 18, enemy.y - 28, 36, 6);

        ctx.fillStyle = "#ff3333";
        ctx.fillRect(
            enemy.x - 18,
            enemy.y - 28,
            36 * Math.max(0, enemy.hp) / 60,
            6
        );
    });
}

// Draw and move enemy bullets
function updateBullets() {
    bullets.forEach((bullet, index) => {
        bullet.x += bullet.vx;
        bullet.y += bullet.vy;

        ctx.fillStyle = "red";
        ctx.beginPath();
        ctx.arc(bullet.x, bullet.y, bullet.size, 0, Math.PI * 2);
        ctx.fill();

        const distance = Math.hypot(
            player.x - bullet.x,
            player.y - bullet.y
        );

        if (distance < 25) {

    // Shield blocks the bullet
    if (Date.now() < shieldUntil) {
        bullets.splice(index, 1);
        return;
    }

    // Player takes damage
   let damage = 20 + (level - 1) * 10;

if (selectedAnimal === "elephant") {
    damage = Math.ceil(damage / 2);
}

hp = Math.max(0, hp - damage);

    bullets.splice(index, 1);

    document.getElementById("hp").textContent = hp;

    if (hp <= 0) {
        gameOver = true;
    }
}
else if (
            bullet.x < 0 || bullet.x > canvas.width ||
            bullet.y < 0 || bullet.y > canvas.height
        ) {
            bullets.splice(index, 1);
        }
    });
}

function drawGameOver() {
    ctx.fillStyle = "rgba(0,0,0,0.7)";
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    ctx.fillStyle = "white";
    ctx.font = "48px Arial";
    ctx.textAlign = "center";
    ctx.fillText("GAME OVER", 450, 260);

    ctx.font = "22px Arial";
    ctx.fillText("Refresh the page to play again", 450, 310);
}

const mainMenu = document.getElementById("mainMenu");

document.getElementById("storyButton").addEventListener("click", () => {
    mainMenu.style.display = "none";
    gamePaused = false;
});

document.getElementById("arenaButton").addEventListener("click", () => {
    document.getElementById("menuMessage").textContent =
        "Battle Arena multiplayer is coming in the next update!";
});

document.getElementById("menuShopButton").addEventListener("click", () => {
    mainMenu.style.display = "none";
    shop.style.display = "block";
    updateShop();
});

document.getElementById("settingsButton").addEventListener("click", () => {
    document.getElementById("settingsPanel").style.display = "block";
});

document.getElementById("closeSettings").addEventListener("click", () => {
    document.getElementById("settingsPanel").style.display = "none";
});

// Return to the main menu after closing the Animal Shop
document.getElementById("closeShop").addEventListener("click", () => {
    shop.style.display = "none";
    mainMenu.style.display = "block";
    gamePaused = true;
});

function gameLoop() {
    if (gamePaused) {
    requestAnimationFrame(gameLoop);
    return;
     }
    if (gameOver) {
        drawBackground();
        drawGameOver();
        return;
    }

    movePlayer();
    updateEnemies();

    // New player combat
    updatePlayerAttacks();

    drawBackground();
    drawCoins();
    drawPowerUps();
    drawEnemies();

    // New combat visuals
    drawEnemyHealth();
    drawPlayerBullets();

    drawPlayer();

    updateBullets();
    collectCoins();
    collectPowerUps();
    collectWeapons();
    requestAnimationFrame(gameLoop);
}

document.getElementById("hp").textContent = hp;
gameLoop();
