
// ======================================
// Shopora
// USER ACCOUNT
// ======================================

// Check whether user is logged in
if (!isLoggedIn()) {

    window.location.href = 'login.html';

} else {

    loadAccount();
}


// Load user account information
async function loadAccount() {

    const messageBox = document.getElementById('accountMessage');

    try {

        // Get protected profile from backend
        const response = await apiRequest('/users/profile');

        // Get saved user information
        const savedUser = JSON.parse(
            localStorage.getItem('user') || '{}'
        );

        // Display account information
        document.getElementById('accountName').textContent =
            savedUser.name || 'Customer';

        document.getElementById('accountEmail').textContent =
            response.user.email || savedUser.email || '';

        document.getElementById('accountId').textContent =
            response.user.id || savedUser.id || '';

        messageBox.innerHTML = `
            <div class="alert alert-success">
                Your account is active!
            </div>
        `;

    } catch (error) {

        messageBox.innerHTML = `
            <div class="alert alert-danger">
                Your session has expired. Please login again.
            </div>
        `;

        removeToken();
        localStorage.removeItem('user');

        setTimeout(() => {
            window.location.href = 'login.html';
        }, 1500);

    }

}


// Logout functionality
document.getElementById('logoutButton').addEventListener('click', function() {

    // Remove saved login information
    removeToken();
    localStorage.removeItem('user');

    // Return to login page
    window.location.href = 'login.html';

});

console.log('Account page loaded successfully!');
