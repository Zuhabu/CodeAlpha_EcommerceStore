
 // ======================================
 // Shopora
 // SHOPPING CART
 // ======================================

const cartItems = document.getElementById('cartItems');
const cartTotal = document.getElementById('cartTotal');
const cartMessage = document.getElementById('cartMessage');


// ======================================
// CHECK LOGIN
// ======================================

if (!isLoggedIn()) {

    window.location.href = 'login.html';

} else {

    loadCart();

}


// ======================================
// LOAD CART
// ======================================

async function loadCart() {

    try {

        cartItems.innerHTML = `
            <tr>
                <td colspan="5" class="text-center">
                    Loading cart...
                </td>
            </tr>
        `;

        const response = await apiRequest('/cart');

        displayCart(response.cart || []);

        cartTotal.textContent =
            'Rs. ' + Number(response.cartTotal || 0).toFixed(2);

    } catch (error) {

        showCartMessage(error.message, 'danger');

        cartItems.innerHTML = `
            <tr>
                <td colspan="5" class="text-center">
                    Unable to load cart.
                </td>
            </tr>
        `;

    }

}


// ======================================
// DISPLAY CART
// ======================================

function displayCart(items) {

    cartItems.innerHTML = '';

    const checkoutButton =
        document.getElementById('checkoutButton');

    const clearButton =
        document.getElementById('clearCartButton');

    if (items.length === 0) {

        cartItems.innerHTML = `
            <tr>
                <td colspan="5" class="text-center">
                    Your shopping cart is empty.
                    <br><br>
                    <a href="products.html"
                       class="btn btn-primary">
                        Shop Now
                    </a>
                </td>
            </tr>
        `;

        checkoutButton.disabled = true;
        clearButton.disabled = true;

        return;
    }

    checkoutButton.disabled = false;
    clearButton.disabled = false;

    items.forEach(item => {

        const row = document.createElement('tr');

        // Product name
        const productCell = document.createElement('td');
        productCell.textContent = item.name;

        // Product price
        const priceCell = document.createElement('td');
        priceCell.textContent =
            'Rs. ' + Number(item.price).toFixed(2);

        // Quantity
        const quantityCell = document.createElement('td');

        const quantityInput = document.createElement('input');

        quantityInput.type = 'number';
        quantityInput.min = '1';
        quantityInput.max = '999999';
        quantityInput.value = item.quantity;
        quantityInput.className = 'form-control';
        quantityInput.style.width = '90px';

        quantityInput.addEventListener('change', async function() {

            const quantity = Number(this.value);

            if (!Number.isInteger(quantity) || quantity <= 0) {

                showCartMessage(
                    'Please enter a valid quantity.',
                    'danger'
                );

                await loadCart();
                return;
            }

            try {

                await apiRequest(
                    '/cart/update/' + item.cart_item_id,
                    'PUT',
                    { quantity: quantity }
                );

                showCartMessage(
                    'Cart quantity updated successfully!',
                    'success'
                );

                await loadCart();

            } catch (error) {

                showCartMessage(error.message, 'danger');

                await loadCart();

            }

        });

        quantityCell.appendChild(quantityInput);

        // Subtotal
        const subtotalCell = document.createElement('td');

        subtotalCell.textContent =
            'Rs. ' + Number(item.subtotal).toFixed(2);

        // Remove button
        const actionCell = document.createElement('td');

        const removeButton = document.createElement('button');

        removeButton.className = 'btn btn-danger btn-sm';
        removeButton.textContent = 'Remove';

        removeButton.addEventListener('click', function() {

            removeCartItem(item.cart_item_id);

        });

        actionCell.appendChild(removeButton);

        // Add cells to row
        row.appendChild(productCell);
        row.appendChild(priceCell);
        row.appendChild(quantityCell);
        row.appendChild(subtotalCell);
        row.appendChild(actionCell);

        cartItems.appendChild(row);

    });

}


// ======================================
// REMOVE CART ITEM
// ======================================

async function removeCartItem(id) {

    if (!confirm('Are you sure you want to remove this product?')) {
        return;
    }

    try {

        const response = await apiRequest(
            '/cart/remove/' + id,
            'DELETE'
        );

        showCartMessage(response.message, 'success');

        await loadCart();

    } catch (error) {

        showCartMessage(error.message, 'danger');

    }

}


// ======================================
// CLEAR ENTIRE CART
// ======================================

document.getElementById('clearCartButton')
.addEventListener('click', async function() {

    if (!confirm('Are you sure you want to clear your cart?')) {
        return;
    }

    try {

        const response = await apiRequest(
            '/cart/clear',
            'DELETE'
        );

        showCartMessage(response.message, 'success');

        await loadCart();

    } catch (error) {

        showCartMessage(error.message, 'danger');

    }

});


// ======================================
// CART MESSAGE
// ======================================

function showCartMessage(message, type) {

    const alert = document.createElement('div');

    alert.className = 'alert alert-' + type;
    alert.textContent = message;

    cartMessage.replaceChildren(alert);

}


// ======================================
// CHECKOUT BUTTON
// ======================================

document.getElementById('checkoutButton')
.addEventListener('click', function() {

    window.location.href = 'checkout.html';

});


// ======================================
// FINISHED
// ======================================

console.log('Shopping cart loaded successfully!');
