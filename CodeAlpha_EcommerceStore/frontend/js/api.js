
// ==========================================
// CODEALPHA E-COMMERCE STORE
// API CONNECTION FILE
// ==========================================

// Backend API URL
const API_BASE_URL = '/api';


// ==========================================
// TOKEN MANAGEMENT
// ==========================================

// Save login token
function saveToken(token) {
    localStorage.setItem('token', token);
}

// Get login token
function getToken() {
    return localStorage.getItem('token');
}

// Remove login token
function removeToken() {
    localStorage.removeItem('token');
}


// ==========================================
// USER INFORMATION
// ==========================================

function saveUser(user) {
    localStorage.setItem('user', JSON.stringify(user));
}

function getUser() {
    const user = localStorage.getItem('user');

    return user ? JSON.parse(user) : null;
}


// ==========================================
// COMMON API REQUEST FUNCTION
// ==========================================

async function apiRequest(endpoint, method = 'GET', data = null) {

    try {

        const headers = {};

        // Add JWT authentication token
        const token = getToken();

        if (token) {
            headers['Authorization'] = `Bearer ${token}`;
        }

        // Add JSON content type
        if (data !== null) {
            headers['Content-Type'] = 'application/json';
        }

        // Send API request
        const response = await fetch(
            `${API_BASE_URL}${endpoint}`,
            {
                method: method,
                headers: headers,
                body: data !== null ? JSON.stringify(data) : null
            }
        );

        // Read response
        const result = await response.json();

        // Handle unsuccessful requests
        if (!response.ok) {

            if (response.status === 401) {

                console.warn('Authentication required or token expired.');

                // Clear expired login information
                removeToken();
                localStorage.removeItem('user');
            }

            throw new Error(
                result.message || 'Something went wrong!'
            );
        }

        return result;

    } catch (error) {

        console.error('API Error:', error);

        if (error instanceof TypeError) {
            throw new Error(
                'Unable to connect to the server. Please check that your backend is running.'
            );
        }

        throw error;
    }
}


// ==========================================
// PRODUCT API
// ==========================================

async function getProducts() {
    return await apiRequest('/products');
}


// ==========================================
// CATEGORY API
// ==========================================

async function getCategories() {
    return await apiRequest('/categories');
}


// ==========================================
// CART API
// ==========================================

// View cart
async function getCart() {
    return await apiRequest('/cart');
}

// Add product to cart
async function addToCart(productId, quantity = 1) {

    return await apiRequest(
        '/cart/add',
        'POST',
        {
            product_id: productId,
            quantity: quantity
        }
    );
}

// Update cart quantity
async function updateCartItem(cartItemId, quantity) {

    return await apiRequest(
        `/cart/update/${cartItemId}`,
        'PUT',
        {
            quantity: quantity
        }
    );
}

// Remove cart item
async function removeCartItem(cartItemId) {

    return await apiRequest(
        `/cart/remove/${cartItemId}`,
        'DELETE'
    );
}

// Clear cart
async function clearCart() {

    return await apiRequest(
        '/cart/clear',
        'DELETE'
    );
}


// ==========================================
// ORDER API
// ==========================================

// Place order
async function placeOrder(shippingAddress) {

    return await apiRequest(
        '/orders/place',
        'POST',
        {
            shipping_address: shippingAddress
        }
    );
}

// Get customer orders
async function getMyOrders() {
    return await apiRequest('/orders/my-orders');
}

// Get order details
async function getOrderDetails(orderId) {
    return await apiRequest(`/orders/${orderId}`);
}


// ==========================================
// AUTHENTICATION HELPER
// ==========================================

function isLoggedIn() {
    return !!getToken();
}


// ==========================================
// LOGOUT
// ==========================================

function logoutUser() {

    removeToken();

    localStorage.removeItem('user');

    window.location.href = 'login.html';
}


// ==========================================
// CONNECTION MESSAGE
// ==========================================

console.log('CodeAlpha API connection file loaded successfully!');
console.log('API Base URL:', API_BASE_URL);
