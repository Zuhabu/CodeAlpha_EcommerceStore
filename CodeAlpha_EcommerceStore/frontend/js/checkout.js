
// ======================================
// Shopora
// CHECKOUT SYSTEM
// ======================================

const checkoutForm = document.getElementById('checkoutForm');

const checkoutItems = document.getElementById('checkoutItems');

const checkoutTotal = document.getElementById('checkoutTotal');

const checkoutMessage = document.getElementById('checkoutMessage');

const placeOrderButton = document.getElementById('placeOrderButton');


// Check login
if (!isLoggedIn()) {

    window.location.href = 'login.html';

} else {

    loadCheckout();

}


// ======================================
// LOAD CHECKOUT SUMMARY
// ======================================

async function loadCheckout() {

    try {

        const response = await apiRequest('/cart');

        const items = response.cart || [];

        checkoutItems.innerHTML = '';

        if (items.length === 0) {

            checkoutItems.textContent = 'Your cart is empty.';

            placeOrderButton.disabled = true;

            checkoutTotal.textContent = 'Rs. 0.00';

            return;
        }

        placeOrderButton.disabled = false;

        items.forEach(item => {

            const row = document.createElement('div');

            row.className = 'd-flex justify-content-between mb-3';

            const name = document.createElement('span');

            name.textContent =
                item.name + ' × ' + item.quantity;

            const price = document.createElement('strong');

            price.textContent =
                'Rs. ' + Number(item.subtotal).toFixed(2);

            row.appendChild(name);
            row.appendChild(price);

            checkoutItems.appendChild(row);

        });

        checkoutTotal.textContent =
            'Rs. ' + Number(response.cartTotal).toFixed(2);

    } catch (error) {

        checkoutItems.textContent = 'Could not load checkout details.';

        showCheckoutMessage(error.message, 'danger');

        placeOrderButton.disabled = true;

    }

}


// ======================================
// PLACE ORDER
// ======================================

checkoutForm.addEventListener('submit', async function(event) {

    event.preventDefault();

    const shippingAddress =
        document.getElementById('shippingAddress').value.trim();

    if (!shippingAddress) {

        showCheckoutMessage(
            'Please enter your shipping address.',
            'danger'
        );

        return;
    }

    if (shippingAddress.length > 1000) {

        showCheckoutMessage(
            'Shipping address is too long.',
            'danger'
        );

        return;
    }

    try {

        placeOrderButton.disabled = true;

        placeOrderButton.textContent = 'Processing Order...';

        const response = await apiRequest(
            '/orders/place',
            'POST',
            {
                shipping_address: shippingAddress
            }
        );

        if (!response.success || !response.orderId) {
            throw new Error('Order confirmation was not received.');
        }

        // Redirect to confirmation page
        window.location.href =
            'order-success.html?id=' + encodeURIComponent(response.orderId);

    } catch (error) {

        showCheckoutMessage(error.message, 'danger');

        placeOrderButton.disabled = false;

        placeOrderButton.textContent = 'Place Order';

        // Refresh cart in case stock or cart contents changed
        await loadCheckout();

    }

});


// ======================================
// DISPLAY MESSAGES
// ======================================

function showCheckoutMessage(message, type) {

    const alert = document.createElement('div');

    alert.className = 'alert alert-' + type;

    alert.textContent = message;

    checkoutMessage.replaceChildren(alert);

}

console.log('Checkout page loaded successfully!');
