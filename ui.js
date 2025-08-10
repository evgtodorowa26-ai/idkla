import { audioManager } from 'audio';

const dialogueTextEl = document.getElementById('dialogue-text');
const dialogueTextContainer = document.getElementById('dialogue-text-container');
const actionButtonsContainer = document.getElementById('action-buttons');
const hpText = document.getElementById('player-hp');
const zPromptEl = document.getElementById('z-prompt');

let onActionSelect;

// --- Dialogue state for 'z' key handling ---
let isTyping = false;
let currentText = '';
let dialogueResolver = null;
let typingTimeout = null;
let postTypingTimeout = null;

function handleZPress() {
    if (!isTyping || !dialogueResolver) return;

    if (typingTimeout) {
        // Finish typing instantly
        clearTimeout(typingTimeout);
        typingTimeout = null;
        dialogueTextEl.textContent = currentText;
        
        // Show Z prompt and wait for next Z press
        zPromptEl.style.display = 'block';
        if (postTypingTimeout) clearTimeout(postTypingTimeout);

    } else {
        // Text is fully displayed, resolve the promise
        zPromptEl.style.display = 'none';
        isTyping = false;
        if(postTypingTimeout) clearTimeout(postTypingTimeout);
        dialogueResolver();
        dialogueResolver = null;
    }
}

document.addEventListener('keydown', (e) => {
    if (e.key.toLowerCase() === 'z') {
        handleZPress();
    }
});
// --- End of dialogue state ---

export function initUI(actionCallback) {
    onActionSelect = actionCallback;
    const actionButtons = document.querySelectorAll('.action-btn');
    actionButtons.forEach(btn => {
        btn.addEventListener('click', () => {
            onActionSelect(btn.dataset.action);
        });
    });
}

export function showDialogue(text) {
    return new Promise(resolve => {
        actionButtonsContainer.style.display = 'none';
        dialogueTextContainer.style.display = 'block';
        dialogueTextEl.textContent = '';
        zPromptEl.style.display = 'none';

        isTyping = true;
        currentText = text;
        dialogueResolver = resolve;
        
        let i = 0;
        
        function type() {
            if (i < text.length) {
                dialogueTextEl.textContent += text.charAt(i);
                if (text.charAt(i) !== ' ') {
                   audioManager.playSound('text_blip');
                }
                i++;
                typingTimeout = setTimeout(type, 30);
            } else {
                typingTimeout = null;
                isTyping = false;
                // Wait a bit after text finishes, then resolve
                postTypingTimeout = setTimeout(() => {
                    if (dialogueResolver) {
                        dialogueResolver();
                        dialogueResolver = null;
                    }
                }, 500); 
            }
        }
        type();
    });
}

export function hideDialogue() {
    actionButtonsContainer.style.display = 'none';
    dialogueTextContainer.style.display = 'none';
}

export function showActions() {
    dialogueTextContainer.style.display = 'none';
    actionButtonsContainer.style.display = 'grid';
}

export function updateHP(hp, maxHp) {
    hpText.textContent = `HP ${hp} / ${maxHp}`;
}