
// ======================================
// Shopora
// USER LOGIN
// ======================================

const loginForm = document.getElementById('loginForm');

loginForm.addEventListener('submit', async function(event) {

    event.preventDefault();

    const email = document.getElementById('email').value.trim();
    const password = document.getElementById('password').value;

    const messageBox = document.getElementById('loginMessage');
    const loginButton = document.getElementById('loginButton');

    try {

        loginButton.disabled = true;
        loginButton.textContent = 'Logging in...';

        // Send login request to backend
        const response = await apiRequest(
            '/users/login',
            'POST',
            {
                email: email,
                password: password
            }
        );

        // Check response
        if (!response.token) {
            throw new Error('Login token was not received');
        }

        // Save JWT token
        saveToken(response.token);

        // Save user information
        localStorage.setItem(
            'user',
            JSON.stringify(response.user)
        );

        messageBox.innerHTML = `
            <div class="alert alert-success">
                Login successful! Redirecting...
            </div>
        `;

        // Redirect to homepage
        window.location.href = 'index.html';

    } catch (error) {

        messageBox.innerHTML = `
            <div class="alert alert-danger">
                ${escapeLoginText(error.message)}
            </div>
        `;

    } finally {

        loginButton.disabled = false;
        loginButton.textContent = 'Login';

    }

});


// Safely display error messages
function escapeLoginText(value) {

    const div = document.createElement('div');
    div.textContent = String(value);

    return div.innerHTML;
}

console.log('Login page loaded successfully!');
