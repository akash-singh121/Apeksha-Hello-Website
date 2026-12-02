
/* ==========================================
   KRATI WEBSITE - COMPLETE ANIMATION ENGINE
========================================== */

const canvas = document.getElementById("starCanvas");
const ctx = canvas.getContext("2d");

let width, height;

let particles = [];
let shootingStars = [];
let lightOrbs = [];
let sparkles = [];

// ==========================================
// 1. MOUSE AND TOUCH TRACKING
// ==========================================

const mouse = {
    x: -1000,
    y: -1000
};

let targetX = window.innerWidth / 2;
let targetY = window.innerHeight / 2;

let currentX = targetX;
let currentY = targetY;

window.addEventListener("pointermove", (event) => {
    mouse.x = event.clientX;
    mouse.y = event.clientY;

    targetX = event.clientX;
    targetY = event.clientY;
});

window.addEventListener("pointerleave", () => {
    mouse.x = -1000;
    mouse.y = -1000;
});


// ==========================================
// 2. CANVAS SETUP
// ==========================================

function resizeCanvas() {

    width = window.innerWidth;
    height = window.innerHeight;

    const dpr = Math.min(
        window.devicePixelRatio || 1,
        2
    );

    canvas.width = width * dpr;
    canvas.height = height * dpr;

    canvas.style.width = width + "px";
    canvas.style.height = height + "px";

    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

    createParticles();
}


// ==========================================
// 3. FLOATING PARTICLES
// ==========================================

class Particle {

    constructor() {
        this.reset(true);
    }

    reset(initial = false) {

        this.x = Math.random() * width;

        this.y = initial
            ? Math.random() * height
            : height + 10;

        this.size = Math.random() * 1.8 + 0.3;

        this.speedX = (Math.random() - 0.5) * 0.35;
        this.speedY = Math.random() * 0.35 + 0.08;

        this.opacity = Math.random() * 0.65 + 0.15;

        this.phase = Math.random() * Math.PI * 2;
        this.twinkleSpeed = Math.random() * 0.025 + 0.008;
    }

    update() {

        this.phase += this.twinkleSpeed;

        this.x += this.speedX;
        this.y -= this.speedY;

        const dx = this.x - mouse.x;
        const dy = this.y - mouse.y;

        const distance = Math.hypot(dx, dy);

        if (distance < 130 && distance > 0) {

            const force = (130 - distance) / 130;

            this.x += (dx / distance) * force * 2;
            this.y += (dy / distance) * force * 2;
        }

        if (this.y < -10) {
            this.reset();
        }

        if (this.x < -10) this.x = width + 10;
        if (this.x > width + 10) this.x = -10;
    }

    draw() {

        const glow = this.opacity *
            (0.5 + 0.5 * Math.sin(this.phase));

        ctx.beginPath();

        ctx.arc(
            this.x,
            this.y,
            this.size,
            0,
            Math.PI * 2
        );

        ctx.fillStyle =
            `rgba(235, 218, 255, ${glow})`;

        ctx.shadowBlur = 12;
        ctx.shadowColor = "#c69aff";

        ctx.fill();

        ctx.shadowBlur = 0;
    }
}


// ==========================================
// 4. FLOATING MAGICAL LIGHT ORBS
// ==========================================

class LightOrb {

    constructor() {
        this.reset(true);
    }

    reset(initial = false) {

        this.x = Math.random() * width;

        this.y = initial
            ? Math.random() * height
            : height + 100;

        this.radius = Math.random() * 12 + 4;

        this.speedX = (Math.random() - 0.5) * 0.35;
        this.speedY = Math.random() * 0.25 + 0.08;

        this.phase = Math.random() * Math.PI * 2;
        this.pulseSpeed = Math.random() * 0.018 + 0.006;

        this.opacity = Math.random() * 0.25 + 0.12;

        this.color = Math.random() > 0.5
            ? "190, 140, 255"
            : "255, 160, 220";
    }

    update() {

        this.phase += this.pulseSpeed;

        this.x += this.speedX;
        this.y -= this.speedY;

        if (this.y < -100) this.reset();

        if (this.x < -100) this.x = width + 100;
        if (this.x > width + 100) this.x = -100;
    }

    draw() {

        const pulse = 0.65 + 0.35 * Math.sin(this.phase);
        const alpha = this.opacity * pulse;

        const gradient = ctx.createRadialGradient(
            this.x, this.y, 0,
            this.x, this.y, this.radius * 3
        );

        gradient.addColorStop(
            0, `rgba(${this.color}, ${alpha})`
        );

        gradient.addColorStop(
            0.35, `rgba(${this.color}, ${alpha * 0.45})`
        );

        gradient.addColorStop(
            1, `rgba(${this.color}, 0)`
        );

        ctx.beginPath();

        ctx.arc(
            this.x,
            this.y,
            this.radius * 3,
            0,
            Math.PI * 2
        );

        ctx.fillStyle = gradient;
        ctx.fill();
    }
}


// ==========================================
// 5. MAGICAL SPARKLES
// ==========================================

class Sparkle {

    constructor(x, y) {

        this.x = x;
        this.y = y;

        const angle = Math.random() * Math.PI * 2;
        const speed = Math.random() * 6 + 2;

        this.speedX = Math.cos(angle) * speed;
        this.speedY = Math.sin(angle) * speed;

        this.size = Math.random() * 3 + 1.5;

        this.life = 1;

        this.rotation = Math.random() * Math.PI * 2;
        this.rotationSpeed = (Math.random() - 0.5) * 0.08;

        this.decay = Math.random() * 0.012 + 0.012;

        this.color = [
            "#ffffff",
            "#f5c8ff",
            "#d9a4ff",
            "#ffb9ed"
        ][Math.floor(Math.random() * 4)];
    }

    update() {

        this.x += this.speedX;
        this.y += this.speedY;

        this.speedX *= 0.975;
        this.speedY *= 0.975;

        this.rotation += this.rotationSpeed;

        this.life -= this.decay;
    }

    draw() {

        ctx.save();

        ctx.globalAlpha = Math.max(0, this.life);

        ctx.translate(this.x, this.y);
        ctx.rotate(this.rotation);

        ctx.shadowBlur = 22;
        ctx.shadowColor = this.color;

        ctx.fillStyle = this.color;

        // Four-point glowing star
        ctx.beginPath();

        ctx.moveTo(0, -this.size * 2.5);
        ctx.lineTo(this.size * 0.5, -this.size * 0.5);
        ctx.lineTo(this.size * 2.5, 0);
        ctx.lineTo(this.size * 0.5, this.size * 0.5);
        ctx.lineTo(0, this.size * 2.5);
        ctx.lineTo(-this.size * 0.5, this.size * 0.5);
        ctx.lineTo(-this.size * 2.5, 0);
        ctx.lineTo(-this.size * 0.5, -this.size * 0.5);

        ctx.closePath();
        ctx.fill();

        ctx.restore();
    }
}


// ==========================================
// 6. SPARKLE BURST INTERACTION
// ==========================================

function createSparkleBurst(x, y) {

    for (let i = 0; i < 45; i++) {
        sparkles.push(new Sparkle(x, y));
    }

    if (sparkles.length > 400) {
        sparkles.splice(0, sparkles.length - 400);
    }

    console.log("✨ Sparkle burst created!");
}

window.addEventListener("pointerdown", (event) => {

    createSparkleBurst(
        event.clientX,
        event.clientY
    );

});


// ==========================================
// 7. GENERATE PARTICLES AND ORBS
// ==========================================

function createParticles() {

    particles = [];

    const total = Math.min(
        220,
        Math.floor((width * height) / 4500)
    );

    for (let i = 0; i < total; i++) {
        particles.push(new Particle());
    }

    lightOrbs = [];

    const orbCount = Math.min(
        18,
        Math.floor((width * height) / 65000)
    );

    for (let i = 0; i < orbCount; i++) {
        lightOrbs.push(new LightOrb());
    }
}


// ==========================================
// 8. CONNECTED CONSTELLATIONS
// ==========================================

function drawConstellations() {

    const maxDistance = 105;
    const maxConnections = 2;

    const connections = new Array(particles.length).fill(0);

    for (let i = 0; i < particles.length; i++) {

        for (let j = i + 1; j < particles.length; j++) {

            if (
                connections[i] >= maxConnections ||
                connections[j] >= maxConnections
            ) {
                continue;
            }

            const p1 = particles[i];
            const p2 = particles[j];

            const dx = p1.x - p2.x;
            const dy = p1.y - p2.y;

            const distance = Math.hypot(dx, dy);

            if (distance < maxDistance) {

                const opacity =
                    (1 - distance / maxDistance) * 0.15;

                ctx.beginPath();

                ctx.moveTo(p1.x, p1.y);
                ctx.lineTo(p2.x, p2.y);

                ctx.strokeStyle =
                    `rgba(210, 185, 255, ${opacity})`;

                ctx.lineWidth = 0.55;

                ctx.stroke();

                connections[i]++;
                connections[j]++;
            }
        }
    }
}


// ==========================================
// 9. SHOOTING STARS
// ==========================================

class ShootingStar {

    constructor() {

        this.x = Math.random() * width;
        this.y = Math.random() * height * 0.5;

        this.length = Math.random() * 100 + 70;
        this.speed = Math.random() * 6 + 5;

        this.opacity = 1;
        this.active = true;
    }

    update() {

        this.x += this.speed;
        this.y += this.speed * 0.45;

        this.opacity -= 0.012;

        if (
            this.opacity <= 0 ||
            this.x > width + 150
        ) {
            this.active = false;
        }
    }

    draw() {

        const gradient = ctx.createLinearGradient(
            this.x,
            this.y,
            this.x - this.length,
            this.y - this.length * 0.45
        );

        gradient.addColorStop(
            0,
            "rgba(255,255,255,0)"
        );

        gradient.addColorStop(
            1,
            `rgba(225,195,255,${this.opacity})`
        );

        ctx.beginPath();

        ctx.moveTo(
            this.x - this.length,
            this.y - this.length * 0.45
        );

        ctx.lineTo(this.x, this.y);

        ctx.strokeStyle = gradient;
        ctx.lineWidth = 2;
        ctx.stroke();
    }
}


// ==========================================
// 10. MAIN ANIMATION LOOP
// ==========================================

function animate() {

    ctx.clearRect(0, 0, width, height);

    // Floating stars
    particles.forEach(particle => {
        particle.update();
        particle.draw();
    });

    // Constellations
    drawConstellations();

    // Floating magical orbs
    lightOrbs.forEach(orb => {
        orb.update();
        orb.draw();
    });

    // Shooting stars
    if (
        Math.random() < 0.008 &&
        shootingStars.length < 2
    ) {
        shootingStars.push(new ShootingStar());
    }

    shootingStars.forEach(star => {
        star.update();
        star.draw();
    });

    shootingStars = shootingStars.filter(
        star => star.active
    );

    // IMPORTANT: Sparkles must be updated
    // inside this continuously running loop.

    for (let i = sparkles.length - 1; i >= 0; i--) {

        const sparkle = sparkles[i];

        sparkle.update();
        sparkle.draw();

        if (sparkle.life <= 0) {
            sparkles.splice(i, 1);
        }
    }

    requestAnimationFrame(animate);
}


// ==========================================
// 11. MAGICAL CURSOR LIGHT
// ==========================================

function animateMagicLight() {

    currentX += (targetX - currentX) * 0.065;
    currentY += (targetY - currentY) * 0.065;

    document.documentElement.style.setProperty(
        "--mouse-x",
        currentX + "px"
    );

    document.documentElement.style.setProperty(
        "--mouse-y",
        currentY + "px"
    );

    requestAnimationFrame(animateMagicLight);
}


// ==========================================
// 12. WINDOW RESIZE
// ==========================================

window.addEventListener("resize", () => {
    resizeCanvas();
});


// ==========================================
// 13. START EVERYTHING
// ==========================================

resizeCanvas();

animate();

animateMagicLight();

console.log("✨ Krati's magical universe is running!");
