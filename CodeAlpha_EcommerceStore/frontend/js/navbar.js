
 // ======================================
 // Shopora
 // DYNAMIC NAVIGATION BAR
 // ======================================

const navbar = document.querySelector('.navbar-nav');

if (navbar) {

    if (isLoggedIn()) {

        navbar.innerHTML = `
            <a class="nav-link" href="index.html">Home</a>
            <a class="nav-link" href="products.html">Products</a>
            <a class="nav-link" href="account.html">My Account</a>
            <a class="nav-link" href="cart.html">Cart</a>
            <a class="nav-link" href="orders.html">My Orders</a>
            <a class="nav-link" href="#" id="logoutLink">Logout</a>
        `;

    } else {

        navbar.innerHTML = `
            <a class="nav-link" href="index.html">Home</a>
            <a class="nav-link" href="products.html">Products</a>
            <a class="nav-link" href="login.html">Login</a>
            <a class="nav-link" href="register.html">Register</a>
        `;

    }

}


// Logout
document.addEventListener('click', function(event) {

    if (event.target.id === 'logoutLink') {

        event.preventDefault();

        removeToken();
        localStorage.removeItem('user');

        window.location.href = 'index.html';

    }

});

console.log('Navigation bar loaded successfully!');
