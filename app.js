// Game State Management
class RockPaperScissorsGame {
    constructor() {
        this.userScore = 0;
        this.aiScore = 0;
        this.roundsPlayed = 0;
        this.winStreak = 0;
        this.maxStreak = 0;
        this.gameHistory = [];
        this.isGameActive = false;
        this.matchWins = 0;
        this.matchLosses = 0;
        this.currentMatch = 1;
        this.roundsInCurrentMatch = 0;
        this.matchHistory = [];
        
        this.choices = ['rock', 'paper', 'scissors'];
        this.choiceIcons = {
            rock: 'fas fa-hand-rock',
            paper: 'fas fa-hand-paper',
            scissors: 'fas fa-hand-scissors'
        };
        
        this.winConditions = {
            rock: 'scissors',
            paper: 'rock',
            scissors: 'paper'
        };
        
        this.init();
    }
    
    init() {
        this.bindEvents();
        this.updateDisplay();
        this.loadGameState();
    }
    
    bindEvents() {
        // Choice buttons
        document.querySelectorAll('.choice-btn').forEach(btn => {
            btn.addEventListener('click', (e) => {
                const choice = e.currentTarget.dataset.choice;
                this.playRound(choice);
            });
        });
        
        // Reset button
        document.getElementById('resetBtn').addEventListener('click', () => {
            this.resetGame();
        });
        
        // Rules modal
        const rulesBtn = document.getElementById('rulesBtn');
        const rulesModal = document.getElementById('rulesModal');
        const closeRules = document.getElementById('closeRules');
        
        rulesBtn.addEventListener('click', () => {
            rulesModal.classList.add('show');
        });
        
        closeRules.addEventListener('click', () => {
            rulesModal.classList.remove('show');
        });
        
        // Close modal on outside click
        rulesModal.addEventListener('click', (e) => {
            if (e.target === rulesModal) {
                rulesModal.classList.remove('show');
            }
        });
        
        // Keyboard support
        document.addEventListener('keydown', (e) => {
            if (e.key === '1' || e.key === 'r') this.playRound('rock');
            if (e.key === '2' || e.key === 'p') this.playRound('paper');
            if (e.key === '3' || e.key === 's') this.playRound('scissors');
            if (e.key === 'Escape') rulesModal.classList.remove('show');
        });
    }
    
    playRound(userChoice) {
        if (this.isGameActive) return;
        
        this.isGameActive = true;
        this.roundsPlayed++;
        this.roundsInCurrentMatch++;
        
        // Disable choice buttons during animation
        this.disableChoiceButtons();
        
        // Show user choice immediately
        this.showChoice('playerChoice', userChoice);
        
        // Add selection animation
        this.animateChoiceSelection(userChoice);
        
        // Show loading indicator for AI
        this.showAILoading();
        
        // AI choice with very short delay
        setTimeout(() => {
            const aiChoice = this.getAIChoice();
            this.showChoice('aiChoice', aiChoice);
            
            // Determine result
            const result = this.determineWinner(userChoice, aiChoice);
            
            // Show result almost immediately after AI choice
            setTimeout(() => {
                this.showResult(result, userChoice, aiChoice);
                this.updateScores(result);
                this.checkMatchCompletion();
                this.updateDisplay();
                this.saveGameState();
                
                // Re-enable buttons very quickly
                setTimeout(() => {
                    this.enableChoiceButtons();
                    this.isGameActive = false;
                }, 500);
                
            }, 200);
            
        }, 400);
    }
    
    getAIChoice() {
        // Slightly weighted towards user's previous choices for more interesting gameplay
        const recentChoices = this.gameHistory.slice(-5).map(round => round.userChoice);
        const choiceCounts = this.choices.reduce((acc, choice) => {
            acc[choice] = recentChoices.filter(c => c === choice).length;
            return acc;
        }, {});
        
        // AI tries to counter user's most frequent recent choice
        const mostFrequent = Object.keys(choiceCounts).reduce((a, b) => 
            choiceCounts[a] > choiceCounts[b] ? a : b
        );
        const counterChoice = this.winConditions[mostFrequent];
        
        // 60% chance to counter, 40% random
        return Math.random() < 0.6 ? counterChoice : this.choices[Math.floor(Math.random() * 3)];
    }
    
    determineWinner(userChoice, aiChoice) {
        if (userChoice === aiChoice) {
            return 'tie';
        }
        
        if (this.winConditions[userChoice] === aiChoice) {
            return 'win';
        }
        
        return 'lose';
    }
    
    showAILoading() {
        const element = document.getElementById('aiChoice');
        element.innerHTML = '<i class="fas fa-spinner fa-spin"></i>';
        element.className = 'choice-display loading';
    }
    
    showChoice(elementId, choice) {
        const element = document.getElementById(elementId);
        const icon = this.choiceIcons[choice];
        
        // Clear any existing content and classes
        element.innerHTML = `<i class="${icon}"></i>`;
        element.className = `choice-display ${choice} selected`;
        
        // Force a reflow to ensure the change is visible
        element.offsetHeight;
        
        // Add bounce animation
        setTimeout(() => {
            element.classList.remove('selected');
        }, 300);
        
        // Add a subtle glow effect to make it more visible
        element.style.boxShadow = '0 0 20px rgba(102, 126, 234, 0.5)';
        setTimeout(() => {
            element.style.boxShadow = '0 8px 32px rgba(0,0,0,0.1)';
        }, 500);
    }
    
    showResult(result, userChoice, aiChoice) {
        const resultText = document.getElementById('resultText');
        const resultDetails = document.getElementById('resultDetails');
        
        let message, details, className;
        
        switch (result) {
            case 'win':
                message = '🎉 You Win!';
                details = `${this.capitalize(userChoice)} beats ${this.capitalize(aiChoice)}`;
                className = 'win';
                this.createConfetti();
                break;
            case 'lose':
                message = '😔 You Lose';
                details = `${this.capitalize(aiChoice)} beats ${this.capitalize(userChoice)}`;
                className = 'lose';
                break;
            case 'tie':
                message = '🤝 It\'s a Tie!';
                details = `Both chose ${this.capitalize(userChoice)}`;
                className = 'tie';
                break;
        }
        
        resultText.textContent = message;
        resultText.className = `result-text ${className}`;
        resultDetails.textContent = details;
        
        // Store game history
        this.gameHistory.push({
            userChoice,
            aiChoice,
            result,
            timestamp: new Date()
        });
    }
    
    updateScores(result) {
        if (result === 'win') {
            this.userScore++;
            this.winStreak++;
            this.maxStreak = Math.max(this.maxStreak, this.winStreak);
        } else if (result === 'lose') {
            this.aiScore++;
            this.winStreak = 0;
        }
        
        // Show win streak if applicable
        if (this.winStreak > 1) {
            this.showWinStreak();
        }
    }
    
    checkMatchCompletion() {
        // Check if someone has won 2 rounds in the current match
        if (this.userScore >= 2 || this.aiScore >= 2) {
            this.endMatch();
        }
    }
    
    endMatch() {
        const matchWinner = this.userScore > this.aiScore ? 'user' : 'ai';
        
        // Store match result
        this.matchHistory.push({
            matchNumber: this.currentMatch,
            userScore: this.userScore,
            aiScore: this.aiScore,
            winner: matchWinner,
            rounds: this.roundsInCurrentMatch,
            timestamp: new Date()
        });
        
        if (matchWinner === 'user') {
            this.matchWins++;
            this.showMatchResult('🎉 You Won the Match!', 'Congratulations! You won 2 rounds first!');
        } else {
            this.matchLosses++;
            this.showMatchResult('😔 AI Won the Match', 'Better luck next time!');
        }
        
        // Reset for next match
        this.currentMatch++;
        this.userScore = 0;
        this.aiScore = 0;
        this.roundsInCurrentMatch = 0;
        this.winStreak = 0;
        
        // Show match summary
        setTimeout(() => {
            this.showMatchSummary();
        }, 2000);
    }
    
    showMatchResult(title, message) {
        const resultText = document.getElementById('resultText');
        const resultDetails = document.getElementById('resultDetails');
        
        resultText.textContent = title;
        resultText.className = 'result-text match-result';
        resultDetails.textContent = message;
        
        // Create confetti for user wins
        if (title.includes('You Won')) {
            this.createConfetti();
        }
    }
    
    showMatchSummary() {
        const summary = `
            Match ${this.currentMatch - 1} Complete!
            Your Wins: ${this.matchWins}
            AI Wins: ${this.matchLosses}
            Ready for Match ${this.currentMatch}?
        `;
        
        if (confirm(summary + '\n\nClick OK to start the next match!')) {
            this.resetCurrentMatch();
        }
    }
    
    resetCurrentMatch() {
        // Reset display for new match
        document.getElementById('playerChoice').innerHTML = '<i class="fas fa-question"></i>';
        document.getElementById('aiChoice').innerHTML = '<i class="fas fa-question"></i>';
        document.getElementById('playerChoice').className = 'choice-display';
        document.getElementById('aiChoice').className = 'choice-display';
        
        document.getElementById('resultText').textContent = `Match ${this.currentMatch} - Choose your move!`;
        document.getElementById('resultText').className = 'result-text';
        document.getElementById('resultDetails').textContent = 'First to win 2 rounds wins the match!';
        
        document.getElementById('streakContainer').style.display = 'none';
        
        this.updateDisplay();
    }
    
    showWinStreak() {
        const streakContainer = document.getElementById('streakContainer');
        const streakCount = document.getElementById('streakCount');
        
        streakCount.textContent = this.winStreak;
        streakContainer.style.display = 'block';
        
        // Hide after 3 seconds
        setTimeout(() => {
            streakContainer.style.display = 'none';
        }, 3000);
    }
    
    updateDisplay() {
        document.getElementById('userScore').textContent = this.userScore;
        document.getElementById('aiScore').textContent = this.aiScore;
        document.getElementById('roundsPlayed').textContent = this.currentMatch;
        
        // Update the section title to show match info
        const sectionTitle = document.querySelector('.section-title');
        if (sectionTitle) {
            sectionTitle.textContent = `Match ${this.currentMatch} - First to 2 wins!`;
        }
    }
    
    animateChoiceSelection(choice) {
        const btn = document.querySelector(`[data-choice="${choice}"]`);
        btn.classList.add('selected');
        
        // Add ripple effect
        this.createRippleEffect(btn);
        
        setTimeout(() => {
            btn.classList.remove('selected');
        }, 150);
    }
    
    createRippleEffect(element) {
        const ripple = document.createElement('div');
        ripple.style.cssText = `
            position: absolute;
            border-radius: 50%;
            background: rgba(255,255,255,0.6);
            transform: scale(0);
            animation: ripple 0.3s linear;
            pointer-events: none;
        `;
        
        const rect = element.getBoundingClientRect();
        const size = Math.max(rect.width, rect.height);
        ripple.style.width = ripple.style.height = size + 'px';
        ripple.style.left = (rect.width / 2 - size / 2) + 'px';
        ripple.style.top = (rect.height / 2 - size / 2) + 'px';
        
        element.style.position = 'relative';
        element.style.overflow = 'hidden';
        element.appendChild(ripple);
        
        setTimeout(() => {
            ripple.remove();
        }, 300);
    }
    
    createConfetti() {
        const container = document.getElementById('confetti-container');
        const colors = ['#ffd700', '#ff6b6b', '#4ecdc4', '#45b7d1', '#96ceb4', '#feca57'];
        
        for (let i = 0; i < 50; i++) {
            const confetti = document.createElement('div');
            confetti.className = 'confetti';
            confetti.style.left = Math.random() * 100 + '%';
            confetti.style.backgroundColor = colors[Math.floor(Math.random() * colors.length)];
            confetti.style.animationDelay = Math.random() * 3 + 's';
            confetti.style.animationDuration = (Math.random() * 3 + 2) + 's';
            
            container.appendChild(confetti);
            
            setTimeout(() => {
                confetti.remove();
            }, 5000);
        }
    }
    
    disableChoiceButtons() {
        document.querySelectorAll('.choice-btn').forEach(btn => {
            btn.style.pointerEvents = 'none';
            btn.style.opacity = '0.6';
        });
    }
    
    enableChoiceButtons() {
        document.querySelectorAll('.choice-btn').forEach(btn => {
            btn.style.pointerEvents = 'auto';
            btn.style.opacity = '1';
        });
    }
    
    resetGame() {
        if (confirm('Are you sure you want to reset the game? This will clear all scores, matches, and history.')) {
            this.userScore = 0;
            this.aiScore = 0;
            this.roundsPlayed = 0;
            this.winStreak = 0;
            this.gameHistory = [];
            this.matchWins = 0;
            this.matchLosses = 0;
            this.currentMatch = 1;
            this.roundsInCurrentMatch = 0;
            this.matchHistory = [];
            
            // Reset display
            document.getElementById('playerChoice').innerHTML = '<i class="fas fa-question"></i>';
            document.getElementById('aiChoice').innerHTML = '<i class="fas fa-question"></i>';
            document.getElementById('playerChoice').className = 'choice-display';
            document.getElementById('aiChoice').className = 'choice-display';
            
            document.getElementById('resultText').textContent = 'Match 1 - Choose your move to start!';
            document.getElementById('resultText').className = 'result-text';
            document.getElementById('resultDetails').textContent = 'First to win 2 rounds wins the match!';
            
            document.getElementById('streakContainer').style.display = 'none';
            
            this.updateDisplay();
            this.saveGameState();
        }
    }
    
    saveGameState() {
        const gameState = {
            userScore: this.userScore,
            aiScore: this.aiScore,
            roundsPlayed: this.roundsPlayed,
            maxStreak: this.maxStreak,
            gameHistory: this.gameHistory.slice(-10), // Keep only last 10 games
            matchWins: this.matchWins,
            matchLosses: this.matchLosses,
            currentMatch: this.currentMatch,
            roundsInCurrentMatch: this.roundsInCurrentMatch,
            matchHistory: this.matchHistory.slice(-5) // Keep only last 5 matches
        };
        
        localStorage.setItem('rockPaperScissorsGame', JSON.stringify(gameState));
    }
    
    loadGameState() {
        const saved = localStorage.getItem('rockPaperScissorsGame');
        if (saved) {
            try {
                const gameState = JSON.parse(saved);
                this.userScore = gameState.userScore || 0;
                this.aiScore = gameState.aiScore || 0;
                this.roundsPlayed = gameState.roundsPlayed || 0;
                this.maxStreak = gameState.maxStreak || 0;
                this.gameHistory = gameState.gameHistory || [];
                this.matchWins = gameState.matchWins || 0;
                this.matchLosses = gameState.matchLosses || 0;
                this.currentMatch = gameState.currentMatch || 1;
                this.roundsInCurrentMatch = gameState.roundsInCurrentMatch || 0;
                this.matchHistory = gameState.matchHistory || [];
                this.updateDisplay();
            } catch (e) {
                console.log('Could not load saved game state');
            }
        }
    }
    
    capitalize(str) {
        return str.charAt(0).toUpperCase() + str.slice(1);
    }
}

// Add CSS for ripple animation
const style = document.createElement('style');
style.textContent = `
    @keyframes ripple {
        to {
            transform: scale(4);
            opacity: 0;
        }
    }
`;
document.head.appendChild(style);

// Initialize the game when DOM is loaded
document.addEventListener('DOMContentLoaded', () => {
    new RockPaperScissorsGame();
});

// Add some fun console messages
console.log(`
🎮 Rock Paper Scissors Game Loaded!
🎯 Use keyboard shortcuts: 1/R for Rock, 2/P for Paper, 3/S for Scissors
🏆 Try to beat the AI and build your win streak!
`);
