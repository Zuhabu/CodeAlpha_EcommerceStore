
// ======================================
// Shopora
// USER REGISTRATION
// ======================================

const registerForm = document.getElementById('registerForm');

registerForm.addEventListener('submit', async function(event) {

    event.preventDefault();

    const name = document.getElementById('name').value.trim();
    const email = document.getElementById('email').value.trim();
    const password = document.getElementById('password').value;
    const confirmPassword = document.getElementById('confirmPassword').value;

    const messageBox = document.getElementById('registerMessage');
    const registerButton = document.getElementById('registerButton');

    // Check password
    if (password !== confirmPassword) {

        messageBox.innerHTML = `
            <div class="alert alert-danger">
                Passwords do not match!
            </div>
        `;

        return;
    }

    if (password.length < 8) {

        messageBox.innerHTML = `
            <div class="alert alert-danger">
                Password must contain at least 8 characters.
            </div>
        `;

        return;
    }

    try {

        registerButton.disabled = true;
        registerButton.textContent = 'Registering...';

        // Send registration request
        const response = await apiRequest(
            '/users/register',
            'POST',
            {
                name: name,
                email: email,
                password: password
            }
        );

        messageBox.innerHTML = `
            <div class="alert alert-success">
                ${escapeRegisterText(response.message)}
                <br>
                You can now login.
            </div>
        `;

        registerForm.reset();

    } catch (error) {

        messageBox.innerHTML = `
            <div class="alert alert-danger">
                ${escapeRegisterText(error.message)}
            </div>
        `;

    } finally {

        registerButton.disabled = false;
        registerButton.textContent = 'Register';

    }

});


// Safely display messages
function escapeRegisterText(value) {

    const div = document.createElement('div');
    div.textContent = String(value);

    return div.innerHTML;
}

console.log('Registration page loaded successfully!');
