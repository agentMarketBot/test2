class TimerApp {
    constructor() {
        this.totalSeconds = 0;
        this.currentSeconds = 0;
        this.isRunning = false;
        this.isPaused = false;
        this.interval = null;
        
        this.initializeElements();
        this.attachEventListeners();
        this.updateDisplay();
    }
    
    initializeElements() {
        this.minutesDisplay = document.getElementById('minutes');
        this.secondsDisplay = document.getElementById('seconds');
        this.minutesInput = document.getElementById('minutesInput');
        this.secondsInput = document.getElementById('secondsInput');
        this.startBtn = document.getElementById('startBtn');
        this.pauseBtn = document.getElementById('pauseBtn');
        this.resetBtn = document.getElementById('resetBtn');
        this.status = document.getElementById('status');
        this.timerDisplay = document.querySelector('.timer-display');
    }
    
    attachEventListeners() {
        this.startBtn.addEventListener('click', () => this.start());
        this.pauseBtn.addEventListener('click', () => this.pause());
        this.resetBtn.addEventListener('click', () => this.reset());
        
        this.minutesInput.addEventListener('input', () => this.updateTimerFromInputs());
        this.secondsInput.addEventListener('input', () => this.updateTimerFromInputs());
    }
    
    updateTimerFromInputs() {
        if (!this.isRunning) {
            const minutes = parseInt(this.minutesInput.value) || 0;
            const seconds = parseInt(this.secondsInput.value) || 0;
            
            if (seconds >= 60) {
                this.secondsInput.value = 59;
            }
            
            this.totalSeconds = (minutes * 60) + (parseInt(this.secondsInput.value) || 0);
            this.currentSeconds = this.totalSeconds;
            this.updateDisplay();
        }
    }
    
    start() {
        if (this.isPaused) {
            this.resume();
            return;
        }
        
        this.updateTimerFromInputs();
        
        if (this.totalSeconds <= 0) {
            this.showStatus('Please set a time greater than 0', 'error');
            return;
        }
        
        this.isRunning = true;
        this.isPaused = false;
        this.startBtn.disabled = true;
        this.pauseBtn.disabled = false;
        this.minutesInput.disabled = true;
        this.secondsInput.disabled = true;
        
        this.timerDisplay.classList.add('running');
        this.showStatus('Timer running...', 'running');
        
        this.interval = setInterval(() => {
            this.currentSeconds--;
            this.updateDisplay();
            
            if (this.currentSeconds <= 0) {
                this.finish();
            }
        }, 1000);
    }
    
    pause() {
        if (this.isRunning && !this.isPaused) {
            this.isPaused = true;
            clearInterval(this.interval);
            this.startBtn.disabled = false;
            this.pauseBtn.disabled = true;
            this.startBtn.textContent = 'Resume';
            this.timerDisplay.classList.remove('running');
            this.showStatus('Timer paused', 'paused');
        }
    }
    
    resume() {
        this.isPaused = false;
        this.startBtn.disabled = true;
        this.pauseBtn.disabled = false;
        this.startBtn.textContent = 'Start';
        this.timerDisplay.classList.add('running');
        this.showStatus('Timer running...', 'running');
        
        this.interval = setInterval(() => {
            this.currentSeconds--;
            this.updateDisplay();
            
            if (this.currentSeconds <= 0) {
                this.finish();
            }
        }, 1000);
    }
    
    reset() {
        this.isRunning = false;
        this.isPaused = false;
        clearInterval(this.interval);
        
        this.startBtn.disabled = false;
        this.pauseBtn.disabled = true;
        this.startBtn.textContent = 'Start';
        this.minutesInput.disabled = false;
        this.secondsInput.disabled = false;
        
        this.timerDisplay.classList.remove('running', 'finished');
        
        this.updateTimerFromInputs();
        this.showStatus('Ready to start', '');
    }
    
    finish() {
        this.isRunning = false;
        this.isPaused = false;
        clearInterval(this.interval);
        
        this.startBtn.disabled = false;
        this.pauseBtn.disabled = true;
        this.startBtn.textContent = 'Start';
        this.minutesInput.disabled = false;
        this.secondsInput.disabled = false;
        
        this.timerDisplay.classList.remove('running');
        this.timerDisplay.classList.add('finished');
        this.showStatus('Time\'s up!', 'finished');
        
        this.playNotificationSound();
        this.showNotification();
    }
    
    updateDisplay() {
        const minutes = Math.floor(this.currentSeconds / 60);
        const seconds = this.currentSeconds % 60;
        
        this.minutesDisplay.textContent = minutes.toString().padStart(2, '0');
        this.secondsDisplay.textContent = seconds.toString().padStart(2, '0');
        
        if (this.currentSeconds <= 10 && this.isRunning) {
            this.timerDisplay.style.color = '#dc3545';
        } else if (this.isRunning) {
            this.timerDisplay.style.color = '#667eea';
        }
    }
    
    showStatus(message, className) {
        this.status.textContent = message;
        this.status.className = `status ${className}`;
    }
    
    playNotificationSound() {
        try {
            const audioContext = new (window.AudioContext || window.webkitAudioContext)();
            const oscillator = audioContext.createOscillator();
            const gainNode = audioContext.createGain();
            
            oscillator.connect(gainNode);
            gainNode.connect(audioContext.destination);
            
            oscillator.frequency.setValueAtTime(800, audioContext.currentTime);
            oscillator.frequency.setValueAtTime(600, audioContext.currentTime + 0.1);
            oscillator.frequency.setValueAtTime(800, audioContext.currentTime + 0.2);
            
            gainNode.gain.setValueAtTime(0.3, audioContext.currentTime);
            gainNode.gain.exponentialRampToValueAtTime(0.01, audioContext.currentTime + 0.3);
            
            oscillator.start(audioContext.currentTime);
            oscillator.stop(audioContext.currentTime + 0.3);
        } catch (error) {
            console.log('Audio notification not supported');
        }
    }
    
    showNotification() {
        if ('Notification' in window) {
            if (Notification.permission === 'granted') {
                new Notification('Timer App', {
                    body: 'Time\'s up!',
                    icon: 'data:image/svg+xml,<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100"><circle cx="50" cy="50" r="45" fill="%23667eea"/><text x="50" y="60" text-anchor="middle" fill="white" font-size="40">⏰</text></svg>'
                });
            } else if (Notification.permission !== 'denied') {
                Notification.requestPermission().then(permission => {
                    if (permission === 'granted') {
                        new Notification('Timer App', {
                            body: 'Time\'s up!',
                            icon: 'data:image/svg+xml,<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100"><circle cx="50" cy="50" r="45" fill="%23667eea"/><text x="50" y="60" text-anchor="middle" fill="white" font-size="40">⏰</text></svg>'
                        });
                    }
                });
            }
        }
    }
}

document.addEventListener('DOMContentLoaded', () => {
    new TimerApp();
    
    if ('Notification' in window && Notification.permission === 'default') {
        setTimeout(() => {
            Notification.requestPermission();
        }, 2000);
    }
});