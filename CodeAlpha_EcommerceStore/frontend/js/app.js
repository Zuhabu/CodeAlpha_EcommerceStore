
// ==========================================
// CodeAlpha E-Commerce Store
// APPLICATION JAVASCRIPT
// ==========================================

let allProducts = [];

// Product image URLs
const productImages = {
    'Smart Watch': 'https://images.unsplash.com/photo-1523275335684-37898b6baf30?w=600',
    'Casual T-Shirt': 'https://images.unsplash.com/photo-1521572163474-6864f9cf17ab?w=600',
    'Running Shoes': 'https://images.unsplash.com/photo-1542291026-7eec264c27ff?w=600',
    'Wrist Watch': 'https://images.unsplash.com/photo-1524805444758-089113d48a6d?w=600',
    'Wireless Mouse': 'https://images.unsplash.com/photo-1527814050087-3793815479db?w=600'
};

// ==========================================
// LOAD PRODUCTS FROM BACKEND
// ==========================================

async function loadProducts() {
    const container = document.getElementById('productsContainer');

    if (!container) return;

    try {
        container.innerHTML = `
            <div class="col-12 text-center">
                <div class="spinner-border text-primary"></div>
                <p>Loading products...</p>
            </div>
        `;

        const response = await getProducts();

        allProducts = Array.isArray(response)
            ? response
            : response.products || response.data || [];

        if (allProducts.length === 0) {
            container.innerHTML = `
                <div class="col-12 text-center">
                    <h5>No products available.</h5>
                </div>
            `;
            return;
        }

        displayProducts(allProducts);

    } catch (error) {
        console.error('Products loading error:', error);

        container.innerHTML = `
            <div class="col-12 text-center text-danger">
                <h5>Unable to load products.</h5>
                <p>${escapeHTML(error.message)}</p>
                <button class="btn btn-primary" onclick="loadProducts()">
                    Try Again
                </button>
            </div>
        `;
    }
}

// ==========================================
// DISPLAY PRODUCTS
// ==========================================

function displayProducts(products) {
    const container = document.getElementById('productsContainer');

    if (!container) return;

    container.innerHTML = '';

    if (!products || products.length === 0) {
        container.innerHTML = `
            <div class="col-12 text-center">
                <h5>No products found.</h5>
            </div>
        `;
        return;
    }

    products.forEach(product => {
        const column = document.createElement('div');
        column.className = 'col-lg-4 col-md-6 col-sm-6 mb-4';

        const card = document.createElement('div');
        card.className = 'product-card h-100';

        // Product image
        const image = document.createElement('img');

        image.src = productImages[product.name] ||
            'https://placehold.co/600x400?text=Product';

        image.alt = product.name || 'Product';

        image.onerror = function () {
            this.onerror = null;
            this.src = 'https://placehold.co/600x400?text=No+Image';
        };

        // Card body
        const body = document.createElement('div');
        body.className = 'card-body';

        // Product name
        const name = document.createElement('h5');
        name.textContent = product.name || 'Unnamed Product';

        // Product description
        const description = document.createElement('p');
        description.textContent =
            product.description || 'No description available.';

        // Product price
        const price = document.createElement('p');
        price.className = 'product-price';

        price.textContent = 'Rs. ' +
            Number(product.price || 0).toLocaleString('en-LK', {
                minimumFractionDigits: 2,
                maximumFractionDigits: 2
            });

        // Product stock
        const stock = document.createElement('p');
        const stockQuantity = Number(product.stock || 0);

        stock.textContent = stockQuantity > 0
            ? 'In Stock: ' + stockQuantity
            : 'Out of Stock';

        stock.className = stockQuantity > 0
            ? 'text-success'
            : 'text-danger';

        // Add to Cart button
        const button = document.createElement('button');

        button.className = 'btn btn-primary w-100';
        button.textContent = 'Add to Cart';
        button.disabled = stockQuantity <= 0;

        button.addEventListener('click', function () {
            addProductToCart(product.id, button);
        });

        // Add elements to card
        body.appendChild(name);
        body.appendChild(description);
        body.appendChild(price);
        body.appendChild(stock);
        body.appendChild(button);

        card.appendChild(image);
        card.appendChild(body);

        column.appendChild(card);
        container.appendChild(column);
    });
}

// ==========================================
// SEARCH PRODUCTS
// ==========================================

const searchInput = document.getElementById('searchInput');

if (searchInput) {
    searchInput.addEventListener('input', function () {
        const searchText = this.value.toLowerCase().trim();

        const filteredProducts = allProducts.filter(product => {
            const name = (product.name || '').toLowerCase();
            const description =
                (product.description || '').toLowerCase();

            return name.includes(searchText) ||
                description.includes(searchText);
        });

        displayProducts(filteredProducts);
    });
}

// ==========================================
// ADD PRODUCT TO CART
// ==========================================

async function addProductToCart(productId, button) {
    if (!isLoggedIn()) {
        alert('Please login before adding products to your cart.');
        window.location.href = 'login.html';
        return;
    }

    try {
        if (button) {
            button.disabled = true;
            button.textContent = 'Adding...';
        }

        const response = await addToCart(productId, 1);

        alert(response.message || 'Product added to cart successfully!');

    } catch (error) {
        alert(error.message || 'Unable to add product to cart.');

    } finally {
        if (button) {
            button.disabled = false;
            button.textContent = 'Add to Cart';
        }
    }
}

// ==========================================
// SAFE HTML HELPER
// ==========================================

function escapeHTML(value) {
    return String(value).replace(/[&<>"']/g, character => {
        const entities = {
            '&': '&amp;',
            '<': '&lt;',
            '>': '&gt;',
            '"': '&quot;',
            "'": '&#039;'
        };

        return entities[character];
    });
}

// ==========================================
// START APPLICATION
// ==========================================

console.log('Shopora application loaded successfully!');

loadProducts();
