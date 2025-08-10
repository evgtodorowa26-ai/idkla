class Projectile {
    constructor(x, y, vx, vy) {
        this.x = x;
        this.y = y;
        this.vx = vx;
        this.vy = vy;
        this.size = 10;
        this.damage = 2;
    }

    update() {
        this.x += this.vx;
        this.y += this.vy;
    }

    draw(ctx) {
        ctx.fillStyle = 'white';
        ctx.fillRect(this.x - this.size / 2, this.y - this.size / 2, this.size, this.size);
    }

    collidesWith(player) {
        const dx = this.x - player.x;
        const dy = this.y - player.y;
        const distance = Math.sqrt(dx * dx + dy * dy);
        return distance < (this.size / 2 + player.size / 2);
    }
}

class BaseAttack {
    constructor(battleBox) {
        this.battleBox = battleBox;
        this.projectiles = [];
        this.duration = 300; // 5 seconds at 60fps
        this.timer = 0;
    }

    update(player) {
        this.timer++;
        this.projectiles.forEach(p => {
            p.update();
            if (p.collidesWith(player)) {
                player.takeDamage(p.damage);
            }
        });
        // Remove projectiles outside the canvas for performance
        this.projectiles = this.projectiles.filter(p => p.x > -50 && p.x < 690 && p.y > -50 && p.y < 530);
    }

    draw(ctx) {
        this.projectiles.forEach(p => p.draw(ctx));
    }

    isFinished() {
        return this.timer >= this.duration && this.projectiles.length === 0;
    }
}

export class RingAttack extends BaseAttack {
    constructor(battleBox) {
        super(battleBox);
        this.duration = 180; // 3 seconds
        this.spawnRate = 30;
    }

    update(player) {
        super.update(player);
        if (this.timer < 120 && this.timer % this.spawnRate === 0) {
            const centerX = this.battleBox.x + this.battleBox.width / 2;
            const centerY = this.battleBox.y + this.battleBox.height / 2;
            const numProjectiles = 8;
            const speed = 2;
            for (let i = 0; i < numProjectiles; i++) {
                const angle = (i / numProjectiles) * Math.PI * 2;
                const vx = Math.cos(angle) * speed;
                const vy = Math.sin(angle) * speed;
                this.projectiles.push(new Projectile(centerX, centerY, vx, vy));
            }
        }
    }
}

export class RainAttack extends BaseAttack {
    constructor(battleBox) {
        super(battleBox);
        this.spawnRate = 10;
    }
    
    update(player) {
        super.update(player);
        if (this.timer < this.duration - 60 && this.timer % this.spawnRate === 0) {
            const x = this.battleBox.x + Math.random() * this.battleBox.width;
            const y = this.battleBox.y - 20;
            this.projectiles.push(new Projectile(x, y, 0, 3));
        }
    }
}

export class BounceAttack extends BaseAttack {
    constructor(battleBox) {
        super(battleBox);
        this.duration = 400; // longer attack
        const startX = this.battleBox.x + 20;
        const startY = this.battleBox.y + 20;
        const speed = 2.5;
        const angle = Math.random() * Math.PI / 2 + Math.PI / 4; // 45-135 deg
        const projectile = new Projectile(startX, startY, Math.cos(angle) * speed, Math.sin(angle) * speed);
        
        // Custom update for bouncing
        projectile.update = () => {
            projectile.x += projectile.vx;
            projectile.y += projectile.vy;
            if (projectile.x <= this.battleBox.x || projectile.x >= this.battleBox.x + this.battleBox.width) {
                projectile.vx *= -1;
            }
            if (projectile.y <= this.battleBox.y || projectile.y >= this.battleBox.y + this.battleBox.height) {
                projectile.vy *= -1;
            }
        };
        this.projectiles.push(projectile);
    }
}

