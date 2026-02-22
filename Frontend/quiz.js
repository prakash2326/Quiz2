const API_URL = 'https://quiz2-3-ylg6.onrender.com/api';
const TOKEN_KEY = 'quiz_auth_token';
let isLoggedIn = false;

function setCategoryMessage(message, type = 'info') {
    const node = document.getElementById('category-message');
    if (!node) return;

    if (!message) {
        node.innerHTML = '';
        return;
    }

    node.innerHTML = `<div class="alert alert-${type} py-2 mb-0">${message}</div>`;
}

function setCategoryActiveButton(category) {
    document.querySelectorAll('.category-btn').forEach((btn) => {
        const isActive = btn.dataset.category === category;
        btn.classList.toggle('active', isActive);
    });
}

function setAuthUI(loggedIn, user = null) {
    const logoutBtn = document.getElementById('logout-btn');
    const userBadge = document.getElementById('user-badge');
    const navGuestActions = document.getElementById('nav-guest-actions');
    const navUserActions = document.getElementById('nav-user-actions');

    isLoggedIn = loggedIn;

    if (logoutBtn) {
        logoutBtn.classList.toggle('d-none', !loggedIn);
    }

    if (navGuestActions) {
        navGuestActions.classList.toggle('d-none', loggedIn);
    }

    if (navUserActions) {
        navUserActions.classList.toggle('d-none', !loggedIn);
    }

    if (loggedIn && user) {
        userBadge.textContent = user.username;
    } else {
        userBadge.textContent = '';
    }

}

async function request(path, options = {}, withAuth = false) {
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

    const response = await fetch(`${API_URL}${path}`, {
        ...options,
        headers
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

function buildAuthRedirectUrl(mode, category = '', returnTo = 'index.html') {
    const params = new URLSearchParams({
        mode,
        returnTo
    });

    if (category) {
        params.set('category', category);
    }

    return `auth.html?${params.toString()}`;
}

async function bootstrapAuth() {
    const token = localStorage.getItem(TOKEN_KEY);
    if (!token) {
        setAuthUI(false);
        return;
    }

    try {
        const data = await request('/auth/me', { method: 'GET' }, true);
        setAuthUI(true, data.user);
    } catch (error) {
        localStorage.removeItem(TOKEN_KEY);
        setAuthUI(false);
    }
}

async function handleLogout() {
    try {
        await request('/auth/logout', { method: 'POST' }, true);
    } catch (error) {
        console.error('Logout failed:', error.message);
    } finally {
        localStorage.removeItem(TOKEN_KEY);
        setCategoryActiveButton(null);
        setCategoryMessage('');
        setAuthUI(false);
    }
}

async function handleCategoryClick(category) {
    setCategoryActiveButton(category);

    if (!isLoggedIn) {
        window.location.href = buildAuthRedirectUrl('login', category, 'questions.html');
        return;
    }

    window.location.href = `questions.html?category=${encodeURIComponent(category)}`;
}

document.addEventListener('DOMContentLoaded', async () => {
    const logoutBtn = document.getElementById('logout-btn');
    if (logoutBtn) {
        logoutBtn.addEventListener('click', handleLogout);
    }

    document.querySelectorAll('.category-btn').forEach((card) => {
        card.addEventListener('click', () => handleCategoryClick(card.dataset.category));
        card.addEventListener('keydown', (event) => {
            if (event.key === 'Enter' || event.key === ' ') {
                event.preventDefault();
                handleCategoryClick(card.dataset.category);
            }
        });
    });

    const loginLink = document.getElementById('navbar-login-btn');
    const registerLink = document.getElementById('navbar-register-btn');
    if (loginLink) {
        loginLink.href = buildAuthRedirectUrl('login', '', 'index.html');
    }
    if (registerLink) {
        registerLink.href = buildAuthRedirectUrl('register', '', 'index.html');
    }

    setCategoryMessage('Choose a subject to continue.', 'secondary');
    await bootstrapAuth();
});
