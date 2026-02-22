const API_URL = 'https://quiz2-3-ylg6.onrender.com/api';
const TOKEN_KEY = 'quiz_auth_token';
const QUIZ_ANALYTICS_KEY = 'quiz_user_analytics_v1';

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

function renderSummary(analytics) {
    const summaryRow = document.getElementById('summary-row');
    const totalAnswered = analytics.totalAnswered || 0;
    const totalCorrect = analytics.totalCorrect || 0;
    const totalIncorrect = analytics.totalIncorrect || 0;
    const accuracy = totalAnswered ? ((totalCorrect / totalAnswered) * 100).toFixed(1) : '0.0';

    summaryRow.innerHTML = `
        <div class="col-md-3">
            <div class="card stat-card"><div class="card-body"><div class="text-secondary">Answered</div><div class="h4 mb-0">${totalAnswered}</div></div></div>
        </div>
        <div class="col-md-3">
            <div class="card stat-card"><div class="card-body"><div class="text-secondary">Correct</div><div class="h4 mb-0 text-success">${totalCorrect}</div></div></div>
        </div>
        <div class="col-md-3">
            <div class="card stat-card"><div class="card-body"><div class="text-secondary">Incorrect</div><div class="h4 mb-0 text-danger">${totalIncorrect}</div></div></div>
        </div>
        <div class="col-md-3">
            <div class="card stat-card"><div class="card-body"><div class="text-secondary">Accuracy</div><div class="h4 mb-0">${accuracy}%</div></div></div>
        </div>
    `;
}

function renderSubjectWiseTable(analytics) {
    const subjects = analytics.subjects || {};
    const rows = Object.keys(subjects)
        .sort((a, b) => a.localeCompare(b))
        .map((subject) => {
            const item = subjects[subject];
            const answered = item.answered || 0;
            const correct = item.correct || 0;
            const incorrect = item.incorrect || 0;
            const accuracy = answered ? ((correct / answered) * 100).toFixed(1) : '0.0';
            return `
                <tr>
                    <td>${subject}</td>
                    <td>${answered}</td>
                    <td class="text-success fw-semibold">${correct}</td>
                    <td class="text-danger fw-semibold">${incorrect}</td>
                    <td>${accuracy}%</td>
                </tr>
            `;
        });

    const container = document.getElementById('subject-analytics');
    if (rows.length === 0) {
        container.innerHTML = '<p class="text-secondary mb-0">No quiz attempts yet. Start a quiz to see analytics.</p>';
        return;
    }

    container.innerHTML = `
        <table class="table table-striped align-middle mb-0">
            <thead>
                <tr>
                    <th>Subject</th>
                    <th>Answered</th>
                    <th>Correct</th>
                    <th>Incorrect</th>
                    <th>Accuracy</th>
                </tr>
            </thead>
            <tbody>${rows.join('')}</tbody>
        </table>
    `;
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

async function bootstrapProfile() {
    const token = localStorage.getItem(TOKEN_KEY);
    if (!token) {
        window.location.href = 'auth.html?mode=login&returnTo=profile.html';
        return;
    }

    try {
        const me = await request('/auth/me', { method: 'GET' }, true);
        const userId = String(me.user._id);
        const store = readAnalyticsStore();
        const analytics = store[userId] || {
            totalAnswered: 0,
            totalCorrect: 0,
            totalIncorrect: 0,
            subjects: {}
        };

        document.getElementById('user-badge').textContent = me.user.username;
        document.getElementById('user-meta').textContent = `${me.user.username} (${me.user.email})`;
        renderSummary(analytics);
        renderSubjectWiseTable(analytics);
    } catch (error) {
        localStorage.removeItem(TOKEN_KEY);
        window.location.href = 'auth.html?mode=login&returnTo=profile.html';
    }
}

document.addEventListener('DOMContentLoaded', async () => {
    document.getElementById('logout-btn').addEventListener('click', handleLogout);
    await bootstrapProfile();
});
