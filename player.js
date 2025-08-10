import { audioManager } from 'audio';

export class Player {
    constructor(x, y, boundary) {
        this.x = x;
        this.y = y;
        this.speed = 3;
        this.size = 16;
        this.image = new Image();
        this.image.src = 'Undertale_red_soul.svg.png';
        this.boundary = boundary;
        this.maxHp = 20;
        this.hp = this.maxHp;
        this.invulnerable = false;
        this.iFrames = 60; // 1 second of invulnerability
        this.iFrameTimer = 0;
        this.items = [{ name: 'Jazzy Juice', description: '* You found a very very yummy blue glowing drink. The McDonalds said there was no jazzy juice, but here it is.' }];
    }

    update(keys) {
        if (keys['arrowleft'] || keys['a']) this.x -= this.speed;
        if (keys['arrowright'] || keys['d']) this.x += this.speed;
        if (keys['arrowup'] || keys['w']) this.y -= this.speed;
        if (keys['arrowdown'] || keys['s']) this.y += this.speed;

        // Clamp position to within the boundary
        this.x = Math.max(this.boundary.x + this.size / 2, Math.min(this.x, this.boundary.x + this.boundary.width - this.size / 2));
        this.y = Math.max(this.boundary.y + this.size / 2, Math.min(this.y, this.boundary.y + this.boundary.height - this.size / 2));
    
        if (this.invulnerable) {
            this.iFrameTimer--;
            if (this.iFrameTimer <= 0) {
                this.invulnerable = false;
            }
        }
    }

    draw(ctx) {
        if (this.invulnerable && Math.floor(this.iFrameTimer / 5) % 2 === 0) {
            // Flicker when invulnerable
            return;
        }
        ctx.drawImage(this.image, this.x - this.size / 2, this.y - this.size / 2, this.size, this.size);
    }

    takeDamage(amount) {
        if (!this.invulnerable) {
            this.hp -= amount;
            this.invulnerable = true;
            this.iFrameTimer = this.iFrames;
            audioManager.playSound('player_hit');
            if (this.hp < 0) this.hp = 0;
        }
    }
    
    useItem(itemName) {
        const itemIndex = this.items.findIndex(item => item.name === itemName);
        if (itemIndex > -1) {
            const item = this.items[itemIndex];
            if (item.name === 'Jazzy Juice') {
                this.hp = this.maxHp;
            }
            this.items.splice(itemIndex, 1);
            return true;
        }
        return false;
    }

    resetIFrames() {
        this.invulnerable = false;
        this.iFrameTimer = 0;
    }
}