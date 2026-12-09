
// ======================================
// ORDER DETAILS PAGE
// GET /api/orders/:id
// ======================================

// Check whether the user is logged in
if (!isLoggedIn()) {
    window.location.href = 'login.html';
}

// Get the order ID from the page URL
const urlParams = new URLSearchParams(window.location.search);
const orderId = urlParams.get('id');

// Get page elements
const orderMessage = document.getElementById('orderMessage');
const orderDetails = document.getElementById('orderDetails');
const orderItems = document.getElementById('orderItems');

// Format amounts as Sri Lankan Rupees
function formatCurrency(amount) {
    const number = Number(amount) || 0;
    return 'Rs. ' + number.toFixed(2);
}

// Format the order date
function formatDate(dateValue) {
    if (!dateValue) {
        return 'Not available';
    }

    const date = new Date(dateValue);

    if (Number.isNaN(date.getTime())) {
        return String(dateValue);
    }

    return date.toLocaleString();
}

// Display an error message
function showError(message) {
    orderMessage.textContent = message;
    orderMessage.className = 'alert alert-danger';
    orderDetails.classList.add('d-none');
}

// Create a table cell safely using textContent
function createCell(value) {
    const cell = document.createElement('td');
    cell.textContent = value;
    return cell;
}

// Load order details from the backend
async function loadOrderDetails() {

    // Validate order ID
    if (!orderId || !/^[1-9]\d*$/.test(orderId)) {
        showError('Invalid order ID. Please open an order from My Orders.');
        return;
    }

    try {
        orderMessage.textContent = 'Loading order details...';
        orderMessage.className = 'alert alert-info';

        // Request order details from the backend
        const response = await apiRequest(`/orders/${orderId}`);

        if (response.success === false) {
            throw new Error(response.message || 'Unable to load order details.');
        }

        // Get the order object
        const order = response.order || response;

        if (!order || !order.id) {
            throw new Error('Order information was not found.');
        }

        // Display order information
        document.getElementById('orderId').textContent = order.id;

        document.getElementById('orderDate').textContent =
            formatDate(order.created_at);

        document.getElementById('orderStatus').textContent =
            order.status || 'Not available';

        document.getElementById('orderTotal').textContent =
            formatCurrency(order.total_amount);

        document.getElementById('shippingAddress').textContent =
            order.shipping_address || 'Not available';

        // Get ordered products
        const items = order.items || response.items || [];

        // Clear previous table rows
        orderItems.replaceChildren();

        if (items.length === 0) {
            const row = document.createElement('tr');
            const cell = document.createElement('td');

            cell.colSpan = 4;
            cell.className = 'text-center';
            cell.textContent = 'No products found for this order.';

            row.appendChild(cell);
            orderItems.appendChild(row);

        } else {

            items.forEach(item => {

                const row = document.createElement('tr');

                const productName =
                    item.product_name || 'Product';

                const price = Number(item.price) || 0;
                const quantity = Number(item.quantity) || 0;
                const subtotal = price * quantity;

                row.appendChild(createCell(productName));
                row.appendChild(createCell(formatCurrency(price)));
                row.appendChild(createCell(quantity));
                row.appendChild(createCell(formatCurrency(subtotal)));

                orderItems.appendChild(row);
            });
        }

        // Show the order details
        orderDetails.classList.remove('d-none');

        orderMessage.textContent = 'Order details loaded successfully.';
        orderMessage.className = 'alert alert-success';

    } catch (error) {
        console.error('Order details error:', error);

        showError(
            error.message || 'Something went wrong while loading the order.'
        );
    }
}

// Load the order when the page opens
if (isLoggedIn()) {
    loadOrderDetails();
}
