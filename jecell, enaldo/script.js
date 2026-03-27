// Sample cake data
const cakes = [
    { 
        id: 1, 
        name: 'Chocolate Cake', 
        price: 500, 
        description: 'Rich chocolate flavor, 8-inch', 
        image: 'products/Chocolate Cake.jpg', 
        category: 'birthday' 
    },
    
    { 
        id: 2, 
        name: 'Mango Cake', 
        price: 450, 
        description: 'Fresh mango filling, 8-inch', 
        image: 'products/Mango Cake.png', 
        category: 'birthday' 
    },
    { 
        id: 3, 
        name: 'Black Forest Cake', 
        price: 600, 
        description: 'Classic black forest, 8-inch', 
        image: 'products/Black Forest Cake.jpeg', 
        category: 'anniversary' 
    },
    { 
        id: 4, 
        name: 'Ube Cake', 
        price: 550, 
        description: 'Purple yam flavor, 8-inch', 
        image: 'products/Ube Cake.jpg', 
        category: 'special' 
    },
    { 
        id: 5, 
        name: 'Red Velvet Cake', 
        price: 520, 
        description: 'Cream cheese frosting, 8-inch', 
        image: 'products/Red Velvet Cake.jpg', 
        category: 'wedding' 
    },
    { 
        id: 6, 
        name: 'Strawberry Cake', 
        price: 480, 
        description: 'Fresh strawberries, 8-inch', 
        image: 'products/Strawberry Cake.jpeg', 
        category: 'birthday' 
    },
    { 
        id: 7, 
        name: 'Vanilla Cake', 
        price: 400, 
        description: 'Classic vanilla, 8-inch', 
        image: 'products/Vanilla Cake.png', 
        category: 'anniversary'
    },
    { 
        id: 8, 
        name: 'Tiramisu Cake', 
        price: 650, 
        description: 'Coffee and mascarpone, 8-inch', 
        image: 'products/Tiramisu Cake.jpg', 
        category: 'special' 
    },
    { 
        id: 9, 
        name: 'Lemon Cake', 
        price: 430, 
        description: 'Tangy lemon flavor, 8-inch', 
        image: 'products/Lemon Cake.jpeg', 
        category: 'birthday' 
    },
    { 
        id: 10, 
        name: 'Wedding Cake', 
        price: 1500, 
        description: 'Elegant 3-tier wedding cake', 
        image: 'products/Wedding Cake.jpg', 
        category: 'wedding' 
    }
];

// Cart array - now {id, quantity}
let cart = JSON.parse(localStorage.getItem('cart')) || [];
// Migrate old cart format if necessary
cart = cart.map(item => typeof item === 'number' ? {id: item, quantity: 1} : item);

// DOM elements
const productGrid = document.getElementById('product-grid');
const filterButtons = document.querySelectorAll('.filter-btn');
const cartCount = document.getElementById('cart-count');
const cartLink = document.getElementById('cart-link');
const modal = document.getElementById('checkout-modal');
const closeBtn = document.querySelector('.close');
const checkoutForm = document.getElementById('checkout-form');
const orderSummary = document.getElementById('order-summary');
const totalPrice = document.getElementById('total-price');

// Initialize the page
function init() {
    displayProducts('all');
    updateCartCount();
    setupEventListeners();
}

// Display products based on filter
function displayProducts(filter) {
    productGrid.innerHTML = '';
    const filteredCakes = filter === 'all' ? cakes : cakes.filter(cake => cake.category === filter);
    
    filteredCakes.forEach(cake => {
        const productCard = document.createElement('div');
        productCard.className = 'product-card';
        productCard.innerHTML = `
            <img src="${cake.image}" alt="${cake.name}" class="product-image">
            <div class="product-info">
                <h3 class="product-name">${cake.name}</h3>
                <p class="product-price">₱${cake.price}</p>
                <p class="product-description">${cake.description}</p>
                <div class="quantity-controls">
                    <label>Qty: <input type="number" class="quantity-input" value="1" min="1" max="10"></label>
                    <button class="add-to-cart" data-id="${cake.id}">Add to Cart</button>
                </div>
            </div>
        `;
        productGrid.appendChild(productCard);
    });
}

// Update cart count in navbar
function updateCartCount() {
    const totalItems = cart.reduce((sum, item) => sum + item.quantity, 0);
    cartCount.textContent = totalItems;
}

// Add item to cart
function addToCart(cakeId, quantity) {
    const cake = cakes.find(c => c.id == cakeId);
    if (cake) {
        const existingItem = cart.find(item => item.id == cakeId);
        if (existingItem) {
            existingItem.quantity += quantity;
        } else {
            cart.push({id: cakeId, quantity: quantity});
        }
        localStorage.setItem('cart', JSON.stringify(cart));
        updateCartCount();
        alert(`${quantity} ${cake.name}(s) added to cart!`);
    }
}

// Remove item from cart
function removeFromCart(index) {
    cart.splice(index, 1);
    localStorage.setItem('cart', JSON.stringify(cart));
    updateCartCount();
    updateOrderSummary();
}

// Setup event listeners
function setupEventListeners() {
    // Filter buttons
    filterButtons.forEach(button => {
        button.addEventListener('click', () => {
            filterButtons.forEach(btn => btn.classList.remove('active'));
            button.classList.add('active');
            displayProducts(button.dataset.filter);
        });
    });

    // Add to cart buttons
    productGrid.addEventListener('click', (e) => {
        if (e.target.classList.contains('add-to-cart')) {
            const cakeId = e.target.dataset.id;
            const quantityInput = e.target.previousElementSibling.querySelector('.quantity-input');
            const quantity = parseInt(quantityInput.value) || 1;
            addToCart(cakeId, quantity);
        }
    });

    // Cart link to open checkout
    cartLink.addEventListener('click', (e) => {
        e.preventDefault();
        if (cart.length === 0) {
            alert('Your cart is empty!');
            return;
        }
        openCheckout();
    });

    // Close modal
    closeBtn.addEventListener('click', () => {
        modal.style.display = 'none';
    });

    // Click outside modal to close
    window.addEventListener('click', (e) => {
        if (e.target === modal) {
            modal.style.display = 'none';
        }
    });

    // Checkout form submit
    checkoutForm.addEventListener('submit', (e) => {
        e.preventDefault();
        placeOrder();
    });
}

// Open checkout modal
function openCheckout() {
    updateOrderSummary();
    modal.style.display = 'block';
}

// Update order summary in checkout
function updateOrderSummary() {
    orderSummary.innerHTML = '';
    let total = 0;
    cart.forEach((item, index) => {
        const cake = cakes.find(c => c.id == item.id);
        if (cake) {
            const subtotal = cake.price * item.quantity;
            const itemDiv = document.createElement('div');
            itemDiv.className = 'order-item';
            itemDiv.innerHTML = `
                <p>${cake.name} x ${item.quantity} - ₱${subtotal}</p>
                <button class="remove-btn" data-index="${index}">Remove</button>
            `;
            orderSummary.appendChild(itemDiv);
            total += subtotal;
        }
    });
    totalPrice.textContent = total;
}

// Handle remove button clicks
orderSummary.addEventListener('click', (e) => {
    if (e.target.classList.contains('remove-btn')) {
        const index = e.target.dataset.index;
        removeFromCart(index);
    }
});

// Place order
function placeOrder() {
    // In a real app, this would send data to server
    alert('Order placed successfully! Thank you for your order.');
    cart = [];
    localStorage.removeItem('cart');
    updateCartCount();
    modal.style.display = 'none';
    // Reset form
    checkoutForm.reset();
}

// Hamburger menu for mobile (basic implementation)
const hamburger = document.querySelector('.hamburger');
const navList = document.querySelector('.nav-list');

hamburger.addEventListener('click', () => {
    navList.classList.toggle('active');
});

// Initialize when DOM is loaded
document.addEventListener('DOMContentLoaded', init);