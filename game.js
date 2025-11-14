// Memory Game Implementation
class MemoryGame {
    constructor() {
        this.cards = [];
        this.flippedCards = [];
        this.matchedPairs = 0;
        this.moves = 0;
        this.startTime = null;
        this.timer = null;
        this.gameActive = false;
        this.difficulty = 'easy';
        this.hintUsed = false;
        
        this.symbols = {
            easy: ['🌟', '🎨', '🎮', '💻', '🎵', '📚'],
            medium: ['🌟', '🎨', '🎮', '💻', '🎵', '📚', '🎯', '🎪'],
            hard: ['🌟', '🎨', '🎮', '💻', '🎵', '📚', '🎯', '🎪', '🚀', '🎭']
        };
        
        this.init();
    }

    init() {
        console.log('Initializing Memory Game...');
        
        // Wait for DOM to be fully loaded
        if (document.readyState === 'loading') {
            document.addEventListener('DOMContentLoaded', () => {
                this.setupGame();
            });
        } else {
            this.setupGame();
        }
    }

    setupGame() {
        try {
            this.setupDifficultyButtons();
            this.setupControlButtons();
            this.generateGame();
            console.log('Memory Game initialized successfully!');
        } catch (error) {
            console.error('Error initializing Memory Game:', error);
        }
    }

    setupDifficultyButtons() {
        const difficultyBtns = document.querySelectorAll('.difficulty-btn');
        if (difficultyBtns.length === 0) {
            console.error('Difficulty buttons not found');
            return;
        }

        difficultyBtns.forEach(btn => {
            btn.addEventListener('click', () => {
                // Remove active class from all buttons
                difficultyBtns.forEach(b => b.classList.remove('active'));
                // Add active class to clicked button
                btn.classList.add('active');
                
                this.difficulty = btn.dataset.difficulty;
                console.log('Difficulty changed to:', this.difficulty);
                this.generateGame();
            });
        });
    }

    setupControlButtons() {
        // New Game button
        const newGameBtn = document.getElementById('newGameBtn');
        if (newGameBtn) {
            newGameBtn.addEventListener('click', () => this.startNewGame());
        }

        // Pause button
        const pauseBtn = document.getElementById('pauseBtn');
        if (pauseBtn) {
            pauseBtn.addEventListener('click', () => this.pauseGame());
        }

        // Hint button
        const hintBtn = document.getElementById('hintBtn');
        if (hintBtn) {
            hintBtn.addEventListener('click', () => this.showHint());
        }

        // Play Again button
        const playAgainBtn = document.getElementById('playAgainBtn');
        if (playAgainBtn) {
            playAgainBtn.addEventListener('click', () => this.closeCelebration());
        }
    }

    startNewGame() {
        this.generateGame();
    }

    pauseGame() {
        if (this.gameActive) {
            this.gameActive = false;
            this.stopTimer();
        } else if (this.matchedPairs < this.cards.length / 2) {
            this.gameActive = true;
            this.startTimer();
        }
    }

    showHint() {
        if (this.hintUsed || !this.gameActive) return;
        
        this.hintUsed = true;
        
        // Find two unmatched cards with the same symbol
        const unmatchedCards = this.cards.filter(card => !card.isMatched);
        const symbolGroups = {};
        
        unmatchedCards.forEach(card => {
            if (!symbolGroups[card.symbol]) {
                symbolGroups[card.symbol] = [];
            }
            symbolGroups[card.symbol].push(card);
        });
        
        // Find a pair to hint
        for (const symbol in symbolGroups) {
            if (symbolGroups[symbol].length >= 2) {
                const [card1, card2] = symbolGroups[symbol];
                
                // Briefly show the cards
                setTimeout(() => {
                    document.querySelector(`[data-card-id="${card1.id}"]`).classList.add('flipped');
                    document.querySelector(`[data-card-id="${card2.id}"]`).classList.add('flipped');
                    
                    setTimeout(() => {
                        document.querySelector(`[data-card-id="${card1.id}"]`).classList.remove('flipped');
                        document.querySelector(`[data-card-id="${card2.id}"]`).classList.remove('flipped');
                    }, 2000);
                }, 100);
                break;
            }
        }
    }

    closeCelebration() {
        const celebration = document.getElementById('celebration');
        if (celebration) {
            celebration.style.display = 'none';
        }
        this.startNewGame();
    }

    generateGame() {
        this.resetGame();
        this.createCards();
        this.renderCards();
        this.startTimer();
    }

    resetGame() {
        this.cards = [];
        this.flippedCards = [];
        this.matchedPairs = 0;
        this.moves = 0;
        this.gameActive = true;
        this.hintUsed = false;
        this.updateStats();
        this.stopTimer();
    }

    createCards() {
        const symbols = this.symbols[this.difficulty];
        const pairs = [...symbols, ...symbols];
        this.shuffleArray(pairs);

        this.cards = pairs.map((symbol, index) => ({
            id: index,
            symbol: symbol,
            isFlipped: false,
            isMatched: false
        }));
    }

    renderCards() {
        const gameBoard = document.getElementById('gameBoard');
        if (!gameBoard) {
            console.error('Game board element not found');
            return;
        }
        
        gameBoard.innerHTML = '';

        const gridSize = this.getGridSize();
        gameBoard.style.gridTemplateColumns = `repeat(${gridSize.cols}, 1fr)`;

        this.cards.forEach(card => {
            const cardElement = document.createElement('div');
            cardElement.className = 'card';
            cardElement.dataset.cardId = card.id;
            cardElement.addEventListener('click', () => this.flipCard(card.id));

            cardElement.innerHTML = `
                <div class="card-inner">
                    <div class="card-front">
                        <i class="fas fa-question"></i>
                    </div>
                    <div class="card-back">
                        ${card.symbol}
                    </div>
                </div>
            `;

            gameBoard.appendChild(cardElement);
        });
    }

    getGridSize() {
        const sizes = {
            easy: { rows: 3, cols: 3 },
            medium: { rows: 4, cols: 4 },
            hard: { rows: 4, cols: 5 }
        };
        return sizes[this.difficulty];
    }

    flipCard(cardId) {
        if (!this.gameActive) return;

        const card = this.cards.find(c => c.id === cardId);
        const cardElement = document.querySelector(`[data-card-id="${cardId}"]`);

        if (!card || card.isFlipped || card.isMatched) return;

        card.isFlipped = true;
        cardElement.classList.add('flipped');

        this.flippedCards.push(card);

        if (this.flippedCards.length === 2) {
            this.moves++;
            this.updateStats();
            this.checkMatch();
        }
    }

    checkMatch() {
        const [first, second] = this.flippedCards;
        
        if (first.symbol === second.symbol) {
            // Match found!
            setTimeout(() => {
                first.isMatched = true;
                second.isMatched = true;
                
                const firstElement = document.querySelector(`[data-card-id="${first.id}"]`);
                const secondElement = document.querySelector(`[data-card-id="${second.id}"]`);
                
                if (firstElement) firstElement.classList.add('matched');
                if (secondElement) secondElement.classList.add('matched');
                
                this.matchedPairs++;
                this.updateStats();
                this.flippedCards = [];
                
                // Play match sound
                this.playMatchSound();
                
                if (this.matchedPairs === this.cards.length / 2) {
                    this.gameComplete();
                }
            }, 500);
        } else {
            // No match
            setTimeout(() => {
                first.isFlipped = false;
                second.isFlipped = false;
                
                const firstElement = document.querySelector(`[data-card-id="${first.id}"]`);
                const secondElement = document.querySelector(`[data-card-id="${second.id}"]`);
                
                if (firstElement) {
                    firstElement.classList.add('mismatch');
                    setTimeout(() => {
                        firstElement.classList.remove('flipped', 'mismatch');
                    }, 500);
                }
                
                if (secondElement) {
                    secondElement.classList.add('mismatch');
                    setTimeout(() => {
                        secondElement.classList.remove('flipped', 'mismatch');
                    }, 500);
                }
                
                this.flippedCards = [];
            }, 1000);
        }
    }

    shuffleArray(array) {
        for (let i = array.length - 1; i > 0; i--) {
            const j = Math.floor(Math.random() * (i + 1));
            [array[i], array[j]] = [array[j], array[i]];
        }
    }

    playMatchSound() {
        const gameSound = document.getElementById('gameSoundAudio');
        if (gameSound) {
            gameSound.currentTime = 0; // Reset to beginning
            gameSound.play().catch(error => {
                console.log('Audio play failed:', error);
            });
        }
    }

    startTimer() {
        this.startTime = Date.now();
        this.timer = setInterval(() => {
            this.updateTimer();
        }, 1000);
        this.updateTimer(); // Update immediately
    }

    stopTimer() {
        if (this.timer) {
            clearInterval(this.timer);
            this.timer = null;
        }
    }

    updateTimer() {
        if (!this.startTime) return;
        
        const elapsed = Math.floor((Date.now() - this.startTime) / 1000);
        const minutes = Math.floor(elapsed / 60);
        const seconds = elapsed % 60;
        
        const timerEl = document.getElementById('timer');
        if (timerEl) {
            timerEl.textContent = 
                `${minutes.toString().padStart(2, '0')}:${seconds.toString().padStart(2, '0')}`;
        }
    }

    updateStats() {
        const movesEl = document.getElementById('moves');
        const matchesEl = document.getElementById('matches');
        const accuracyEl = document.getElementById('accuracy');
        
        if (movesEl) movesEl.textContent = this.moves;
        if (matchesEl) matchesEl.textContent = this.matchedPairs;
        
        const accuracy = this.moves > 0 ? Math.round((this.matchedPairs / this.moves) * 100) : 0;
        if (accuracyEl) accuracyEl.textContent = `${accuracy}%`;
    }

    gameComplete() {
        this.gameActive = false;
        this.stopTimer();
        this.showCelebration();
    }

    showCelebration() {
        const celebration = document.getElementById('celebration');
        const finalStats = document.getElementById('finalStats');
        
        const elapsed = Math.floor((Date.now() - this.startTime) / 1000);
        const minutes = Math.floor(elapsed / 60);
        const seconds = elapsed % 60;
        
        finalStats.innerHTML = `
            <div style="margin-bottom: 1rem;">
                <strong>Final Stats:</strong><br>
                Time: ${minutes}:${seconds.toString().padStart(2, '0')}<br>
                Moves: ${this.moves}<br>
                Accuracy: ${Math.round((this.matchedPairs / this.moves) * 100)}%
            </div>
        `;
        
        if (celebration) {
            celebration.style.display = 'flex';
            this.createConfetti();
        }
    }

    createConfetti() {
        for (let i = 0; i < 50; i++) {
            const confetti = document.createElement('div');
            confetti.className = 'confetti';
            confetti.style.left = Math.random() * 100 + '%';
            confetti.style.backgroundColor = ['#ff6b9f', '#ffd54a', '#ffb3d2', '#f6ad55'][Math.floor(Math.random() * 4)];
            confetti.style.animationDelay = Math.random() * 3 + 's';
            confetti.style.animationDuration = (Math.random() * 3 + 2) + 's';
            document.body.appendChild(confetti);

            setTimeout(() => {
                if (confetti.parentNode) {
                    confetti.remove();
                }
            }, 5000);
        }
    }
}

// Initialize the game when the script loads
let gameInstance = null;

// Initialize the game
function initializeGame() {
    if (!gameInstance) {
        gameInstance = new MemoryGame();
        // Make instance globally available for debugging
        window.memoryGame = gameInstance;
    }
}

// Initialize immediately if DOM is ready, otherwise wait
if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', initializeGame);
} else {
    initializeGame();
}
