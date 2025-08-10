import { RingAttack, RainAttack, BounceAttack } from 'attacks';
import { audioManager } from 'audio';

export class Boss {
    constructor() {
        this.dialogue = [
            "* Greetings. I am Milo Slides.",
            "* You've stumbled into my domain.",
            "* Let's see if you can dance."
        ];
        this.dialogueIndex = 0;
        this.attackPatterns = [];
        this.currentAttack = null;
        this.attackIndex = 0;
    }

    getDialogue() {
        const message = this.dialogue[this.dialogueIndex];
        this.dialogueIndex = (this.dialogueIndex + 1) % this.dialogue.length;
        if (this.dialogueIndex === 0) { // After cycling through, use a generic line
            this.dialogue.splice(0, this.dialogue.length, "* The air crackles with regal energy.");
        }
        return message;
    }

    startAttack(player) {
        const battleBox = player.boundary;
        // Cycle through attacks
        const attackType = this.attackIndex % 3;
        
        switch(attackType) {
            case 0:
                this.currentAttack = new RingAttack(battleBox);
                break;
            case 1:
                this.currentAttack = new RainAttack(battleBox);
                break;
            case 2:
                this.currentAttack = new BounceAttack(battleBox);
                break;
        }
        
        this.attackIndex++;
        audioManager.playSound('attack');
    }

    updateAttack(ctx, player) {
        if (this.currentAttack) {
            this.currentAttack.update(player);
            this.currentAttack.draw(ctx);
        }
    }

    isAttackFinished() {
        return this.currentAttack && this.currentAttack.isFinished();
    }
}