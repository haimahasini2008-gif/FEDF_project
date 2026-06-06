// --- 1. DATA & STATE ---
const products = [
    { id: 1, name: "Wireless Mouse", price: 25.00, category: "Peripherals" },
    { id: 2, name: "Mechanical Keyboard", price: 85.00, category: "Peripherals" },
    { id: 3, name: "HD Monitor", price: 199.00, category: "Peripherals" },
    { id: 4, name: "Bluetooth Headphones", price: 120.00, category: "Audio" },
    { id: 5, name: "Soundbar Speaker", price: 150.00, category: "Audio" },
    { id: 6, name: "External SSD 1TB", price: 110.00, category: "Storage" }
];

let cart = JSON.parse(localStorage.getItem('shoppingCart')) || [];
let orderHistory = JSON.parse(localStorage.getItem('orderHistory')) || [];
let currentDiscount = 0; // 0.10 for 10% off

// --- 2. VIEW ROUTING ---
function switchView(viewName) {
    // Hide all
    document.querySelectorAll('.view-section').forEach(el => el.classList.remove('active-view'));
    document.querySelectorAll('.view-section').forEach(el => el.classList.add('hidden-view'));
    document.querySelectorAll('.nav-btn').forEach(el => el.classList.remove('active'));
    
    // Show selected
    document.getElementById(`view-${viewName}`).classList.remove('hidden-view');
    document.getElementById(`view-${viewName}`).classList.add('active-view');
    document.getElementById(`nav-${viewName}`).classList.add('active');

    if(viewName === 'history') renderHistory();
    if(viewName === 'admin') renderAdmin();
}

// --- 3. SHOPPING LOGIC ---
function renderProducts(productsToDisplay = products) {
    const grid = document.getElementById('product-grid');
    grid.innerHTML = productsToDisplay.length === 0 ? '<p>No products found.</p>' : '';
    
    productsToDisplay.forEach(product => {
        grid.innerHTML += `
            <div class="product-card">
                <span style="font-size: 0.8rem; color:#888;">${product.category}</span>
                <h3 style="margin: 10px 0;">${product.name}</h3>
                <p style="font-weight: bold; font-size: 1.2rem;">$${product.price.toFixed(2)}</p>
                <button onclick="addToCart(${product.id})">Add to Cart</button>
            </div>`;
    });
}

function filterProducts() {
    const search = document.getElementById('search-input').value.toLowerCase();
    const cat = document.getElementById('category-select').value;
    const filtered = products.filter(p => 
        p.name.toLowerCase().includes(search) && (cat === 'all' || p.category === cat)
    );
    renderProducts(filtered);
}

function addToCart(id) {
    cart.push(products.find(p => p.id === id));
    saveCart();
    showToast("Item added to cart", "success");
}

function removeFromCart(index) {
    cart.splice(index, 1);
    saveCart();
}

function saveCart() {
    localStorage.setItem('shoppingCart', JSON.stringify(cart));
    updateCartUI();
}

function updateCartUI() {
    const container = document.getElementById('cart-items');
    container.innerHTML = '';
    let subtotal = cart.reduce((sum, item) => sum + item.price, 0);
    
    cart.forEach((item, i) => {
        container.innerHTML += `
            <div class="cart-item">
                <span>${item.name}</span>
                <span>$${item.price.toFixed(2)}</span>
                <button class="remove-btn" onclick="removeFromCart(${i})">X</button>
            </div>`;
    });

    let total = subtotal - (subtotal * currentDiscount);
    document.getElementById('cart-count').innerText = cart.length;
    document.getElementById('total-price').innerText = total.toFixed(2);
    document.getElementById('modal-total').innerText = total.toFixed(2);
}

// --- 4. CHECKOUT & MODAL MODULE ---
function openCheckoutModal() {
    if (cart.length === 0) return showToast("Cart is empty!", "error");
    document.getElementById('checkout-modal').classList.remove('hidden');
}

function closeCheckoutModal() {
    document.getElementById('checkout-modal').classList.add('hidden');
}

function applyCoupon() {
    const code = document.getElementById('coupon-code').value.toUpperCase();
    if (code === 'SAVE10') {
        currentDiscount = 0.10;
        document.getElementById('discount-display').style.display = 'block';
        updateCartUI();
        showToast("10% Discount Applied!", "success");
    } else {
        showToast("Invalid Coupon Code", "error");
    }
}

function processFinalCheckout() {
    const name = document.getElementById('ship-name').value;
    const email = document.getElementById('ship-email').value;
    const method = document.getElementById('payment-method').value;

    if (!name || !email) return showToast("Please fill in shipping details", "error");

    // Create Order Object (Email Mock, Order Summary, History)
    const newOrder = {
        id: "ORD-" + Math.floor(Math.random() * 10000),
        date: new Date().toLocaleDateString(),
        customer: name,
        email: email,
        items: cart.length,
        total: document.getElementById('total-price').innerText,
        method: method,
        status: "Processing"
    };

    // Save to History
    orderHistory.push(newOrder);
    localStorage.setItem('orderHistory', JSON.stringify(orderHistory));

    // Reset Cart
    cart = [];
    currentDiscount = 0;
    document.getElementById('discount-display').style.display = 'none';
    saveCart();
    
    closeCheckoutModal();
    showToast(`Order Confirmed! Email receipt sent to ${email}`, "success");
    
    // Clear form
    document.getElementById('ship-name').value = '';
    document.getElementById('ship-email').value = '';
    document.getElementById('ship-address').value = '';
}

// --- 5. HISTORY & ADMIN MODULES ---
function renderHistory() {
    const container = document.getElementById('history-container');
    if (orderHistory.length === 0) return container.innerHTML = '<p style="padding:1rem;">No orders yet.</p>';
    
    let tableHTML = `<table><tr><th>Order ID</th><th>Date</th><th>Items</th><th>Total</th><th>Status</th></tr>`;
    orderHistory.forEach(order => {
        tableHTML += `<tr><td>${order.id}</td><td>${order.date}</td><td>${order.items}</td><td>$${order.total}</td><td><span class="status-badge">${order.status}</span></td></tr>`;
    });
    container.innerHTML = tableHTML + '</table>';
}

function renderAdmin() {
    const container = document.getElementById('admin-container');
    if (orderHistory.length === 0) return container.innerHTML = '<p style="padding:1rem;">No orders in system.</p>';
    
    let tableHTML = `<table><tr><th>Order ID</th><th>Customer</th><th>Email</th><th>Total</th><th>Payment</th></tr>`;
    orderHistory.forEach(order => {
        tableHTML += `<tr><td>${order.id}</td><td>${order.customer}</td><td>${order.email}</td><td>$${order.total}</td><td style="text-transform: capitalize;">${order.method}</td></tr>`;
    });
    container.innerHTML = tableHTML + '</table>';
}

// --- 6. UTILS ---
function showToast(message, type) {
    const container = document.getElementById('toast-container');
    const toast = document.createElement('div');
    toast.className = `toast ${type}`;
    toast.innerText = message;
    container.appendChild(toast);
    setTimeout(() => toast.remove(), 3000);
}

// Initialize
renderProducts();
updateCartUI();