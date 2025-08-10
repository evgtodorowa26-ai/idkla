import { Player } from 'player';
import { Boss } from 'boss';
import { initUI, showDialogue, showActions, updateHP, hideDialogue } from 'ui';
import { audioManager } from 'audio';

const canvas = document.getElementById('game-canvas');
const ctx = canvas.getContext('2d');

const BATTLE_BOX_WIDTH = 200;
const BATTLE_BOX_HEIGHT = 150;
canvas.width = 640;
canvas.height = 360;

let player;
let boss;

let keys = {};
let gameState = 'START'; // START, PLAYER_TURN, BOSS_TURN, DIALOGUE, END

function setupBattleBox() {
    const boxX = (canvas.width - BATTLE_BOX_WIDTH) / 2;
    const boxY = 40; // canvas.height - BATTLE_BOX_HEIGHT - 170; // Moved up
    ctx.strokeStyle = 'white';
    ctx.lineWidth = 4;
    ctx.strokeRect(boxX, boxY, BATTLE_BOX_WIDTH, BATTLE_BOX_HEIGHT);
    return { x: boxX, y: boxY, width: BATTLE_BOX_WIDTH, height: BATTLE_BOX_HEIGHT };
}

function init() {
    audioManager.init();
    audioManager.loadSound('battle_music', 'battle_music.mp3', true);
    audioManager.loadSound('player_hit', 'player_hit.mp3');
    audioManager.loadSound('menu_select', 'menu_select.mp3');
    audioManager.loadSound('text_blip', 'text_blip.mp3');
    audioManager.loadSound('attack', 'attack_sound.mp3');

    const battleBox = setupBattleBox();
    player = new Player(canvas.width / 2, battleBox.y + battleBox.height - 30, battleBox);
    boss = new Boss();

    initUI(handlePlayerAction);

    window.addEventListener('keydown', e => keys[e.key.toLowerCase()] = true);
    window.addEventListener('keyup', e => keys[e.key.toLowerCase()] = false);
    
    setTimeout(() => {
        audioManager.playSound('battle_music');
        changeState('DIALOGUE');
    }, 500);
}

async function handlePlayerAction(action) {
    if (gameState !== 'PLAYER_TURN') return;
    audioManager.playSound('menu_select');
    let dialogue = `* You chose ${action}.`;
    if (action === "FIGHT") {
        dialogue = `* You attacked Milo Slides. It doesn't seem to have any effect.`;
    } else if (action === "ACT") {
        dialogue = `* You checked Milo Slides. ATK 10 DEF 99. A rather regal-looking slime.`;
    } else if (action === "ITEM") {
        if (player.items.length > 0) {
            const item = player.items[0]; // For now, just use the first item
            dialogue = item.description;
            await showDialogue(dialogue);
            await showDialogue(`* You used the ${item.name}. You are back to full HP!`);
            player.useItem(item.name);
            updateHP(player.hp, player.maxHp);
        } else {
            dialogue = `* You have no items.`;
        }
    } else if (action === "MERCY") {
        dialogue = `* You tried to spare Milo Slides, but it's not ready for that.`;
    }
    await showDialogue(dialogue);
    changeState('BOSS_TURN');
}

function changeState(newState) {
    gameState = newState;
    console.log(`New state: ${gameState}`);
    switch (gameState) {
        case 'DIALOGUE':
            runDialogueSequence();
            break;
        case 'PLAYER_TURN':
            showDialogue(`* It's your turn.`).then(() => {
                showActions();
            });
            break;
        case 'BOSS_TURN':
            hideDialogue();
            boss.startAttack(player);
            break;
    }
}

async function runDialogueSequence() {
    await showDialogue(boss.getDialogue());
    changeState('PLAYER_TURN');
}

function gameLoop() {
    ctx.clearRect(0, 0, canvas.width, canvas.height);

    if (gameState === 'BOSS_TURN' || gameState === 'PLAYER_TURN') {
        const battleBox = setupBattleBox();
        player.boundary = battleBox;
        player.update(keys);
        player.draw(ctx);
        
        if (gameState === 'BOSS_TURN') {
            boss.updateAttack(ctx, player);
            updateHP(player.hp, player.maxHp);
            if (boss.isAttackFinished()) {
                player.resetIFrames();
                changeState('DIALOGUE');
            }
            if (player.hp <= 0) {
                changeState('END');
                showDialogue("* You lost the battle...");
            }
        }
    }

    requestAnimationFrame(gameLoop);
}

init();
gameLoop();