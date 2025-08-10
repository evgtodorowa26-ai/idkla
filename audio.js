class AudioManager {
    constructor() {
        this.audioContext = null;
        this.buffers = new Map();
        this.isInitialized = false;
    }

    init() {
        if (this.isInitialized) return;
        // AudioContext must be created after a user interaction
        const initAudio = () => {
            if (this.isInitialized) return;
            this.audioContext = new (window.AudioContext || window.webkitAudioContext)();
            this.isInitialized = true;
            document.removeEventListener('click', initAudio);
            document.removeEventListener('keydown', initAudio);
        };
        document.addEventListener('click', initAudio, { once: true });
        document.addEventListener('keydown', initAudio, { once: true });
    }

    async loadSound(name, url, loop = false) {
        if (!this.audioContext) {
            console.warn("AudioContext not initialized. Call init() first.");
            // Defer loading until initialized
            setTimeout(() => this.loadSound(name, url, loop), 100);
            return;
        }
        try {
            const response = await fetch(url);
            const arrayBuffer = await response.arrayBuffer();
            const audioBuffer = await this.audioContext.decodeAudioData(arrayBuffer);
            this.buffers.set(name, { buffer: audioBuffer, loop });
        } catch (error) {
            console.error(`Error loading sound ${name}:`, error);
        }
    }

    playSound(name) {
        if (!this.audioContext || !this.buffers.has(name)) {
            // console.warn(`Sound ${name} not found or audio not ready.`);
            return;
        }
        
        const source = this.audioContext.createBufferSource();
        const sound = this.buffers.get(name);
        source.buffer = sound.buffer;
        source.loop = sound.loop;
        source.connect(this.audioContext.destination);
        source.start(0);
    }
}

export const audioManager = new AudioManager();

