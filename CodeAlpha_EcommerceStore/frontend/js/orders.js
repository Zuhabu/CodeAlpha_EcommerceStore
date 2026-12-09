
// ======================================
// Shopora
// MY ORDERS
// ======================================

const ordersList = document.getElementById('ordersList');
const ordersMessage = document.getElementById('ordersMessage');

// Check login
if (!isLoggedIn()) {
    window.location.href = 'login.html';
} else {
    loadOrders();
}

// Load customer orders
async function loadOrders() {

    try {

        ordersList.innerHTML = `
            <tr>
                <td colspan="6" class="text-center">
                    Loading orders...
                </td>
            </tr>
        `;

        const response = await apiRequest('/orders/my-orders');

        displayOrders(response.orders || []);

    } catch (error) {

        showOrdersMessage(error.message, 'danger');

        ordersList.innerHTML = `
            <tr>
                <td colspan="6" class="text-center">
                    Unable to load orders.
                </td>
            </tr>
        `;
    }
}

// Display orders
function displayOrders(orders) {

    ordersList.innerHTML = '';

    if (orders.length === 0) {

        ordersList.innerHTML = `
            <tr>
                <td colspan="6" class="text-center">
                    No orders found.
                    <br><br>
                    <a href="products.html" class="btn btn-primary">
                        Start Shopping
                    </a>
                </td>
            </tr>
        `;

        return;
    }

    orders.forEach(order => {

        const row = document.createElement('tr');

        // Order ID
        const idCell = document.createElement('td');
        idCell.textContent = '#' + order.id;

        // Amount
        const amountCell = document.createElement('td');
        amountCell.textContent =
            'Rs. ' + Number(order.total_amount).toFixed(2);

        // Status
        const statusCell = document.createElement('td');

        const badge = document.createElement('span');

        const statusClasses = {
            Pending: 'bg-warning text-dark',
            Processing: 'bg-info text-dark',
            Shipped: 'bg-primary',
            Delivered: 'bg-success',
            Cancelled: 'bg-danger'
        };

        badge.className =
            'badge ' + (statusClasses[order.status] || 'bg-secondary');

        badge.textContent = order.status;
        statusCell.appendChild(badge);

        // Shipping address
        const addressCell = document.createElement('td');
        addressCell.textContent = order.shipping_address || 'Not available';

        // Date
        const dateCell = document.createElement('td');

        const date = new Date(order.created_at);

        dateCell.textContent = isNaN(date.getTime())
            ? 'Not available'
            : date.toLocaleString();

        // View details
        const detailsCell = document.createElement('td');

        const detailsLink = document.createElement('a');

        detailsLink.href =
            `order-details.html?id=${encodeURIComponent(order.id)}`;

        detailsLink.className = 'btn btn-primary btn-sm';
        detailsLink.textContent = 'View Details';

        detailsCell.appendChild(detailsLink);

        row.append(
            idCell,
            amountCell,
            statusCell,
            addressCell,
            dateCell,
            detailsCell
        );

        ordersList.appendChild(row);
    });
}

// Display errors
function showOrdersMessage(message, type) {

    const alert = document.createElement('div');

    alert.className = `alert alert-${type}`;
    alert.textContent = message;

    ordersMessage.replaceChildren(alert);
}

console.log('My Orders page loaded successfully!');
