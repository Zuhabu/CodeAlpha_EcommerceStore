
// ==========================================
// Shopora - ADMIN LOGIN
// ==========================================

const adminLoginForm = document.getElementById('adminLoginForm');
const adminLoginMessage = document.getElementById('adminLoginMessage');
const adminLoginButton = document.getElementById('adminLoginButton');

adminLoginForm.addEventListener('submit', async function(event) {
    event.preventDefault();

    const email = document.getElementById('email').value.trim();
    const password = document.getElementById('password').value;

    try {
        adminLoginButton.disabled = true;
        adminLoginButton.textContent = 'Checking...';

        const response = await apiRequest('/users/login', 'POST', {
            email: email,
            password: password
        });

        // Check successful login and admin role
        if (!response.success || !response.token) {
            throw new Error(response.message || 'Login failed.');
        }

        if (!response.user || response.user.role !== 'admin') {
            throw new Error('Access denied. Admin account required.');
        }

        // Save login information
        saveToken(response.token);

        localStorage.setItem('user', JSON.stringify(response.user));

        adminLoginMessage.innerHTML = `
            <div class="alert alert-success">
                Admin login successful! Redirecting...
            </div>
        `;

        // IMPORTANT: Use the correct dashboard filename
        window.location.href = 'admin-dashboard.html';

    } catch (error) {
        adminLoginMessage.innerHTML = `
            <div class="alert alert-danger">
                ${escapeAdminMessage(error.message)}
            </div>
        `;

        adminLoginButton.disabled = false;
        adminLoginButton.textContent = 'Admin Login';
    }
});

function escapeAdminMessage(message) {
    const div = document.createElement('div');
    div.textContent = String(message);
    return div.innerHTML;
}

console.log('Admin login page loaded successfully!');
