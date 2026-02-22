const API_URL = 'https://quiz2-3-ylg6.onrender.com/api';
const TOKEN_KEY = 'quiz_auth_token';

function getParams() {
    return new URLSearchParams(window.location.search);
}

function getReturnUrl() {
    const params = getParams();
    const returnTo = params.get('returnTo') || 'index.html';
    const category = params.get('category');

    if (!category) {
        return returnTo;
    }

    const sep = returnTo.includes('?') ? '&' : '?';
    return `${returnTo}${sep}category=${encodeURIComponent(category)}`;
}

function setMessage(message, type = 'danger') {
    const node = document.getElementById('auth-message');
    if (!node) return;

    if (!message) {
        node.innerHTML = '';
        return;
    }

    node.innerHTML = `<div class="alert alert-${type} py-2 mb-0">${message}</div>`;
}

async function request(path, options = {}) {
    const response = await fetch(`${API_URL}${path}`, {
        headers: {
            'Content-Type': 'application/json',
            ...(options.headers || {})
        },
        ...options
    });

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
}

function activateModeTab() {
    const params = getParams();
    const mode = (params.get('mode') || 'login').toLowerCase();

    if (mode === 'register') {
        const registerTab = document.getElementById('register-tab');
        if (registerTab) {
            bootstrap.Tab.getOrCreateInstance(registerTab).show();
        }
    }
}

async function handleLogin(event) {
    event.preventDefault();
    setMessage('');

    const username = document.getElementById('login-username').value;
    const password = document.getElementById('login-password').value;

    try {
        const data = await request('/auth/login', {
            method: 'POST',
            body: JSON.stringify({ username, password })
        });

        localStorage.setItem(TOKEN_KEY, data.token);
        window.location.href = getReturnUrl();
    } catch (error) {
        setMessage(error.message);
    }
}

async function handleRegister(event) {
    event.preventDefault();
    setMessage('');

    const username = document.getElementById('register-username').value;
    const email = document.getElementById('register-email').value;
    const password = document.getElementById('register-password').value;

    try {
        const data = await request('/auth/register', {
            method: 'POST',
            body: JSON.stringify({ username, email, password })
        });

        localStorage.setItem(TOKEN_KEY, data.token);
        window.location.href = getReturnUrl();
    } catch (error) {
        setMessage(error.message);
    }
}

async function bootstrapAuthPage() {
    const token = localStorage.getItem(TOKEN_KEY);
    const backLink = document.getElementById('back-link');
    if (backLink) {
        backLink.href = getReturnUrl();
    }

    activateModeTab();

    if (!token) {
        return;
    }

    try {
        await request('/auth/me', {
            method: 'GET',
            headers: {
                Authorization: `Bearer ${token}`
            }
        });
        window.location.href = getReturnUrl();
    } catch (error) {
        localStorage.removeItem(TOKEN_KEY);
    }
}

document.addEventListener('DOMContentLoaded', async () => {
    document.getElementById('login-form').addEventListener('submit', handleLogin);
    document.getElementById('register-form').addEventListener('submit', handleRegister);
    await bootstrapAuthPage();
});
