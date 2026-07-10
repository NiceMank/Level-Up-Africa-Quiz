// script.js
const startScreen = document.getElementById('start-screen');
const quizScreen = document.getElementById('quiz-screen');
const resultScreen = document.getElementById('result-screen');

const startBtn = document.getElementById('start-btn');
const restartBtn = document.getElementById('restart-btn');

const questionText = document.getElementById('question-text');
const optionsContainer = document.getElementById('options-container');
const questionCounter = document.getElementById('question-counter');
const scoreDisplay = document.getElementById('score-display');
const timeLeftDisplay = document.getElementById('time-left');
const progressBar = document.getElementById('progress-bar');
const feedbackMessage = document.getElementById('feedback-message');
const timerRing = document.getElementById('timer-ring');

const finalScoreDisplay = document.getElementById('final-score');
const resultMessage = document.getElementById('result-message');
const resultIcon = document.getElementById('result-icon');

let currentQuestionIndex = 0;
let score = 0;
let timePerQuestion = 15;
let timer;
let isAcceptingAnswers = false;

function init() {
    startBtn.addEventListener('click', startQuiz);
    restartBtn.addEventListener('click', resetQuiz);
}

function shuffleArray(array) {
    for (let i = array.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [array[i], array[j]] = [array[j], array[i]];
    }
    return array;
}

function startQuiz() {
    startScreen.classList.remove('active');
    setTimeout(() => {
        startScreen.classList.add('hidden');
        quizScreen.classList.remove('hidden');
        
        setTimeout(() => {
            quizScreen.classList.add('active');
            shuffleArray(questions);
            currentQuestionIndex = 0;
            score = 0;
            updateScore();
            loadQuestion();
        }, 50);
    }, 400);
}

function loadQuestion() {
    if (currentQuestionIndex >= questions.length) {
        endQuiz();
        return;
    }

    resetState();
    isAcceptingAnswers = true;

    const currentQuestion = questions[currentQuestionIndex];
    
    questionCounter.innerText = `Question ${currentQuestionIndex + 1}/${questions.length}`;
    questionText.innerHTML = currentQuestion.question;
    
    const progressPercent = ((currentQuestionIndex) / questions.length) * 100;
    progressBar.style.width = `${Math.max(5, progressPercent)}%`;

    const shuffledOptions = shuffleArray([...currentQuestion.options]);
    const labels = ['A', 'B', 'C', 'D'];

    shuffledOptions.forEach((option, index) => {
        const button = document.createElement('button');
        // Add Stitch generated glassmorphism button classes AND option-btn
        button.className = 'glass-button option-btn rounded-lg p-4 md:p-6 flex items-center justify-between group focus:outline-none min-h-[72px] text-left w-full relative z-10';
        
        button.innerHTML = `
            <div class="flex items-center gap-4 pointer-events-none">
                <div class="w-8 h-8 rounded-full bg-surface-bright text-on-surface-variant flex shrink-0 items-center justify-center font-headline font-bold border border-white/10 group-hover:border-primary/30 group-hover:text-primary transition-colors icon-circle">
                    ${labels[index]}
                </div>
                <span class="font-body text-base md:text-lg text-on-surface-variant group-hover:text-on-surface transition-colors option-text">${option}</span>
            </div>
            <span class="material-symbols-outlined text-primary opacity-0 group-hover:opacity-50 transition-opacity status-icon pointer-events-none">radio_button_unchecked</span>
        `;
        
        button.addEventListener('click', () => selectAnswer(button, option, currentQuestion.answer));
        optionsContainer.appendChild(button);
    });

    startTimer();
}

function resetState() {
    clearTimeout(timer);
    feedbackMessage.classList.add('hidden');
    feedbackMessage.classList.remove('opacity-100');
    feedbackMessage.className = 'hidden font-headline font-semibold text-lg opacity-0 transition-opacity duration-300';
    timeLeftDisplay.innerText = `${timePerQuestion}s`;
    timerRing.style.strokeDasharray = `100, 100`;
    timerRing.classList.remove('text-error');
    timerRing.classList.add('text-secondary-container');
    
    while (optionsContainer.firstChild) {
        optionsContainer.removeChild(optionsContainer.firstChild);
    }
}

function startTimer() {
    let timeLeft = timePerQuestion;
    timeLeftDisplay.innerText = `${timeLeft}s`;
    
    timer = setInterval(() => {
        timeLeft--;
        timeLeftDisplay.innerText = `${timeLeft}s`;
        
        const percentage = (timeLeft / timePerQuestion) * 100;
        timerRing.style.strokeDasharray = `${percentage}, 100`;
        
        if (timeLeft <= 5) {
            timeLeftDisplay.classList.add('text-error');
            timerRing.classList.remove('text-secondary-container');
            timerRing.classList.add('text-error');
        } else {
            timeLeftDisplay.classList.remove('text-error');
        }

        if (timeLeft <= 0) {
            clearInterval(timer);
            handleTimeOut();
        }
    }, 1000);
}

function handleTimeOut() {
    if (!isAcceptingAnswers) return;
    isAcceptingAnswers = false;

    const currentQuestion = questions[currentQuestionIndex];
    const buttons = document.querySelectorAll('.option-btn');
    
    buttons.forEach(btn => {
        btn.disabled = true;
        const optionText = btn.querySelector('.option-text').innerText;
        if (optionText === currentQuestion.answer) {
            markCorrect(btn);
        }
    });

    showFeedback(false, true);

    setTimeout(() => {
        currentQuestionIndex++;
        loadQuestion();
    }, 2000);
}

function selectAnswer(selectedBtn, selectedText, correctText) {
    if (!isAcceptingAnswers) return;
    isAcceptingAnswers = false;
    clearInterval(timer);

    const isCorrect = selectedText === correctText;
    
    if (isCorrect) {
        markCorrect(selectedBtn);
        score++;
        updateScore();
    } else {
        markWrong(selectedBtn);
    }

    const buttons = document.querySelectorAll('.option-btn');
    buttons.forEach(btn => {
        btn.disabled = true;
        const optionText = btn.querySelector('.option-text').innerText;
        if (optionText === correctText && !isCorrect) {
            markCorrect(btn);
        }
    });

    showFeedback(isCorrect, false);

    setTimeout(() => {
        currentQuestionIndex++;
        loadQuestion();
    }, 2000);
}

function markCorrect(btn) {
    btn.classList.add('correct');
    const iconCircle = btn.querySelector('.icon-circle');
    iconCircle.classList.remove('bg-surface-bright', 'text-on-surface-variant');
    iconCircle.classList.add('bg-primary/20', 'text-primary', 'border-primary/40');
    
    const optionText = btn.querySelector('.option-text');
    optionText.classList.remove('text-on-surface-variant');
    optionText.classList.add('text-on-surface');
    
    const statusIcon = btn.querySelector('.status-icon');
    statusIcon.innerText = 'check_circle';
    statusIcon.classList.remove('opacity-0', 'group-hover:opacity-50');
    statusIcon.classList.add('opacity-100', 'text-primary');
}

function markWrong(btn) {
    btn.classList.add('wrong');
    const iconCircle = btn.querySelector('.icon-circle');
    iconCircle.classList.remove('bg-surface-bright', 'text-on-surface-variant');
    iconCircle.classList.add('bg-error/20', 'text-error', 'border-error/40');
    
    const optionText = btn.querySelector('.option-text');
    optionText.classList.remove('text-on-surface-variant');
    optionText.classList.add('text-error');
    
    const statusIcon = btn.querySelector('.status-icon');
    statusIcon.innerText = 'cancel';
    statusIcon.classList.remove('opacity-0', 'text-primary');
    statusIcon.classList.add('opacity-100', 'text-error');
}

function updateScore() {
    scoreDisplay.innerText = `Score: ${score}`;
}

function showFeedback(isCorrect, isTimeout) {
    feedbackMessage.classList.remove('hidden');
    setTimeout(() => {
        feedbackMessage.classList.add('opacity-100');
    }, 10);
    
    if (isTimeout) {
        feedbackMessage.innerText = "Temps écoulé ! ⏳";
        feedbackMessage.classList.add('text-warning');
    } else if (isCorrect) {
        feedbackMessage.innerText = "Bonne réponse ! 🎉";
        feedbackMessage.classList.add('text-primary');
    } else {
        feedbackMessage.innerText = "Mauvaise réponse ! ❌";
        feedbackMessage.classList.add('text-error');
    }
}

function endQuiz() {
    progressBar.style.width = '100%';
    
    setTimeout(() => {
        quizScreen.classList.remove('active');
        setTimeout(() => {
            quizScreen.classList.add('hidden');
            resultScreen.classList.remove('hidden');
            
            setTimeout(() => {
                resultScreen.classList.add('active');
                
                finalScoreDisplay.innerText = score;
                const percentage = (score / questions.length) * 100;
                
                if (percentage === 100) {
                    resultIcon.innerText = '👑';
                    resultMessage.innerText = "Exceptionnel ! Vous êtes le Future Elon Musk Africain ! La tech n'a aucun secret pour vous.";
                } else if (percentage >= 75) {
                    resultIcon.innerText = '🔥';
                    resultMessage.innerText = "Excellent travail ! Vous avez un grand avenir dans l'écosystème tech.";
                } else if (percentage >= 50) {
                    resultIcon.innerText = '👍';
                    resultMessage.innerText = "Pas mal ! Vous avez de bonnes bases, encore un peu de curiosité et vous y serez.";
                } else {
                    resultIcon.innerText = '🌱';
                    resultMessage.innerText = "Il est temps de plonger dans l'actualité tech africaine ! L'apprentissage ne fait que commencer.";
                }
            }, 50);
        }, 400);
    }, 500);
}

function resetQuiz() {
    resultScreen.classList.remove('active');
    setTimeout(() => {
        resultScreen.classList.add('hidden');
        startScreen.classList.remove('hidden');
        setTimeout(() => {
            startScreen.classList.add('active');
        }, 50);
    }, 400);
}

init();
