class QuizPage {
    constructor() {
        this.questions = [];
        this.currentQuestionIndex = 0;
        this.score = 0;
        this.category = '';
        this.user = null;
        this.apiUrl = 'https://quiz2-3-ylg6.onrender.com/api';
        this.feedbackTimeout = null;
    }

    async loadQuestions(category) {
        const url = `${this.apiUrl}/questions/category/${encodeURIComponent(category)}`;
        const response = await fetch(url);
        if (!response.ok) {
            throw new Error(`Request failed: ${response.status} ${response.statusText}`);
        }

        this.questions = await response.json();
        if (!Array.isArray(this.questions) || this.questions.length === 0) {
            throw new Error(`No questions found for ${category}. Ask admin to add questions.`);
        }
    }

    showMessage(message, type = 'warning') {
        const quizContainer = document.getElementById('quiz-container');
        quizContainer.innerHTML = `<div class="alert alert-${type} mb-0">${message}</div>`;
    }

    renderQuestion() {
        const question = this.questions[this.currentQuestionIndex];
        const quizContainer = document.getElementById('quiz-container');

        let html = `
            <div id="answer-flash"></div>
            <h2 class="h5">Question ${this.currentQuestionIndex + 1} of ${this.questions.length}</h2>
            <p class="mb-3">${question.question}</p>
            <div class="options">
        `;

        question.options.forEach((option, index) => {
            html += `<div class="option" data-index="${index}">${option}</div>`;
        });

        html += `
            </div>
            <div class="mt-3 fw-semibold">Score: ${this.score}</div>
        `;

        quizContainer.innerHTML = html;
        quizContainer.querySelectorAll('.option').forEach((optionNode) => {
            optionNode.addEventListener('click', () => this.checkAnswer(parseInt(optionNode.dataset.index, 10)));
        });
    }

    showFlashMessage(message, type) {
        const flashNode = document.getElementById('answer-flash');
        if (!flashNode) return;
        flashNode.innerHTML = `<div class="alert alert-${type} py-2">${message}</div>`;
    }

    checkAnswer(selectedIndex) {
        const question = this.questions[this.currentQuestionIndex];
        const optionNodes = document.querySelectorAll('.option');
        optionNodes.forEach((node) => {
            node.style.pointerEvents = 'none';
        });

        const isCorrect = selectedIndex === question.correct;
        let flashMessage;
        let flashType;

        if (isCorrect) {
            this.score++;
            flashMessage = 'Correct answer.';
            flashType = 'success';
        } else {
            flashMessage = `Wrong answer. Correct: ${question.options[question.correct]}`;
            flashType = 'danger';
        }

        recordAnswerAnalytics(this.user, this.category, isCorrect);
        this.showFlashMessage(flashMessage, flashType);

        clearTimeout(this.feedbackTimeout);
        this.feedbackTimeout = setTimeout(() => {
            this.currentQuestionIndex++;
            if (this.currentQuestionIndex < this.questions.length) {
                this.renderQuestion();
            } else {
                this.showResults();
            }
        }, 900);
    }

    showResults() {
        const quizContainer = document.getElementById('quiz-container');
        quizContainer.innerHTML = `
            <div class="text-center">
                <h2 class="h4">Quiz Complete!</h2>
                <p>Your final score: ${this.score} out of ${this.questions.length}</p>
                <p>Percentage: ${(this.score / this.questions.length * 100).toFixed(1)}%</p>
                <a class="btn btn-primary" href="index.html">Choose Another Subject</a>
            </div>
        `;
    }
}

const API_URL = 'https://quiz2-3-ylg6.onrender.com/api';
const TOKEN_KEY = 'quiz_auth_token';
const QUIZ_ANALYTICS_KEY = 'quiz_user_analytics_v1';
const quizPage = new QuizPage();

function request(path, options = {}, withAuth = false) {
    const headers = {
        'Content-Type': 'application/json',
        ...(options.headers || {})
    };

    if (withAuth) {
        const token = localStorage.getItem(TOKEN_KEY);
        if (token) {
            headers.Authorization = `Bearer ${token}`;
        }
    }

    return fetch(`${API_URL}${path}`, { ...options, headers }).then(async (response) => {
        let data = null;
        try {
            data = await response.json();
        } catch (error) {
            data = null;
        }

        if (!response.ok) {
            throw new Error((data && data.error) || `Request failed with ${response.status}`);
        }
        return data;
    });
}

function redirectToAuth(category) {
    const params = new URLSearchParams({
        mode: 'login',
        returnTo: 'questions.html',
        category
    });
    window.location.href = `auth.html?${params.toString()}`;
}

function getCategoryFromUrl() {
    const params = new URLSearchParams(window.location.search);
    return params.get('category');
}

function readAnalyticsStore() {
    const rawData = localStorage.getItem(QUIZ_ANALYTICS_KEY);
    if (!rawData) return {};

    try {
        const parsed = JSON.parse(rawData);
        return parsed && typeof parsed === 'object' ? parsed : {};
    } catch (error) {
        return {};
    }
}

function writeAnalyticsStore(store) {
    localStorage.setItem(QUIZ_ANALYTICS_KEY, JSON.stringify(store));
}

function getOrCreateUserAnalytics(store, user) {
    const userId = String(user._id);
    if (!store[userId]) {
        store[userId] = {
            userId,
            username: user.username,
            totalAnswered: 0,
            totalCorrect: 0,
            totalIncorrect: 0,
            subjects: {},
            lastUpdated: new Date().toISOString()
        };
    }

    const analytics = store[userId];
    analytics.username = user.username;
    if (!analytics.subjects || typeof analytics.subjects !== 'object') {
        analytics.subjects = {};
    }

    return analytics;
}

function recordAnswerAnalytics(user, category, isCorrect) {
    if (!user || !user._id || !category) {
        return;
    }

    const store = readAnalyticsStore();
    const analytics = getOrCreateUserAnalytics(store, user);
    if (!analytics.subjects[category]) {
        analytics.subjects[category] = {
            answered: 0,
            correct: 0,
            incorrect: 0
        };
    }

    analytics.totalAnswered += 1;
    analytics.subjects[category].answered += 1;
    if (isCorrect) {
        analytics.totalCorrect += 1;
        analytics.subjects[category].correct += 1;
    } else {
        analytics.totalIncorrect += 1;
        analytics.subjects[category].incorrect += 1;
    }

    analytics.lastUpdated = new Date().toISOString();
    writeAnalyticsStore(store);
}

async function handleLogout() {
    try {
        await request('/auth/logout', { method: 'POST' }, true);
    } catch (error) {
        console.error('Logout failed:', error.message);
    } finally {
        localStorage.removeItem(TOKEN_KEY);
        window.location.href = 'index.html';
    }
}

async function bootstrapPage() {
    const category = getCategoryFromUrl();
    if (!category) {
        window.location.href = 'index.html';
        return;
    }

    const token = localStorage.getItem(TOKEN_KEY);
    if (!token) {
        redirectToAuth(category);
        return;
    }

    try {
        const me = await request('/auth/me', { method: 'GET' }, true);
        quizPage.user = me.user;
        quizPage.category = category;
        document.getElementById('user-badge').textContent = me.user.username;
        document.getElementById('quiz-title').textContent = `${category} Quiz`;
        document.getElementById('category-badge').textContent = category;

        await quizPage.loadQuestions(category);
        quizPage.renderQuestion();
    } catch (error) {
        if (error.message.toLowerCase().includes('unauthorized')) {
            localStorage.removeItem(TOKEN_KEY);
            redirectToAuth(category);
            return;
        }
        quizPage.showMessage(error.message);
    }
}

document.addEventListener('DOMContentLoaded', async () => {
    document.getElementById('logout-btn').addEventListener('click', handleLogout);
    await bootstrapPage();
});
