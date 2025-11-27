
import Cart from './cart.js';

// DOM Element Selectors
const searchInput = document.getElementById('search-input');
const categorySelect = document.getElementById('category-select');
const checkoutBtn = document.querySelector('.checkout-btn');
const productsContainer = document.getElementById('products-container');
const cartCount = document.getElementById('cart-count');
const cartSidebar = document.getElementById('cart-sidebar');
const closeSidebarBtn = document.querySelector('.close-btn');
const cartIcon = document.querySelector('.cart-icon');
const cartItemsContainer = document.getElementById('cart-items');
const cartTotalPrice = document.getElementById('cart-total-price');

let allProductsData = []; // Store fetched products globally

function filterProducts() {
    const searchTerm = searchInput.value.toLowerCase();
    const selectedCategory = categorySelect.value;

    const filteredProducts = allProductsData.filter(product => {
    
        const matchesSearch = product.name.toLowerCase().includes(searchTerm);

        
        const matchesCategory = selectedCategory === 'all' || product.category === selectedCategory;

        return matchesSearch && matchesCategory;
    });

    displayProducts(filteredProducts);
}

function openCartSidebar() {
    cartSidebar.style.display = 'block';
    renderCartItems();
}

function closeCartSidebar() {
    cartSidebar.style.display = 'none';
}

function updateCartCountUI() {
    cartCount.textContent = Cart.getTotalItems();
}

function renderCartItems() {
    cartItemsContainer.innerHTML = ''; // Clear existing items
    const detailedCartItems = Cart.getDetailedCartItems();

    if (detailedCartItems.length === 0) {
        cartItemsContainer.innerHTML = '<p>Your cart is empty.</p>';
    } else {
        detailedCartItems.forEach(item => {
            const itemDiv = document.createElement('div');
            itemDiv.classList.add('cart-item');
            itemDiv.innerHTML = `
                <span>${item.name} (${item.quantity} units)</span>
                <span>$${(item.price * item.quantity).toFixed(2)}</span>
                <button class="remove-item-btn" data-product-id="${item.productId}">Remove</button>
            `;
            cartItemsContainer.appendChild(itemDiv);
        });
    }

    cartTotalPrice.textContent = Cart.calculateTotal();
    attachCartItemListeners();
}

function attachCartItemListeners() {
    document.querySelectorAll('.remove-item-btn').forEach(button => {
        button.addEventListener('click', (event) => {
            const productId = event.target.dataset.productId;
            Cart.removeItem(productId);
            renderCartItems();
            updateCartCountUI();
        });
    });
}

function handleCheckout() {
    if (Cart.getTotalItems() === 0) {
        alert("Your cart is empty. Add items before checking out!");
        return;
    }

    const total = Cart.calculateTotal();
    alert(`Checkout complete! Total amount: $${total}. Thank you for shopping!`);

    // Clear the cart in localStorage and in the UI
    Cart.items = []; // Manually clear the array
    Cart.saveCart(); // Save the empty cart to localStorage
    updateCartCountUI();
    renderCartItems(); // Update the modal view
    closeCartSidebar();
}



async function fetchProducts() {
    try {
        const response = await fetch('./data.json');
        if (!response.ok) throw new Error('Network response was not ok');

        allProductsData = await response.json(); // Save products globally
        Cart.setProducts(allProductsData); // Provide products to the Cart module

        displayProducts(allProductsData);
    } catch (error) {
        console.error('Fetch error:', error);
    }
}

function displayProducts(products) {
    if (!productsContainer) return;
    productsContainer.innerHTML = ''; // Clear container

    products.forEach(product => {
        const productCard = document.createElement('div');
        productCard.classList.add('product-card');
        productCard.innerHTML = `
            <img src="${product.image}" alt="${product.name}">
            <h3>${product.name}</h3>
            <p><strong>$${product.price.toFixed(2)}</strong></p>
            <button class="add-to-cart-btn" data-product-id="${product.id}">
                Add to Cart
            </button>
        `;
        productsContainer.appendChild(productCard);
    });
    attachAddToCartListeners();
}

function attachAddToCartListeners() {
    document.querySelectorAll('.add-to-cart-btn').forEach(button => {
        button.addEventListener('click', (event) => {
            const productId = event.target.dataset.productId;
            Cart.addItem(productId);
            updateCartCountUI();
        });
    });
}

// --- Initialization & Event Handlers ---

document.addEventListener('DOMContentLoaded', () => {
    fetchProducts();
    updateCartCountUI();
});

// Modal Event Listeners
cartIcon.addEventListener('click', openCartSidebar);
closeSidebarBtn.addEventListener('click', closeCartSidebar);
// Close modal if user clicks outside of the content area
window.onclick = function (event) {
    if (event.target == cartSidebar) {
        closeCartSidebar();
    }
}

// Filter/Search Event Listeners
searchInput.addEventListener('input', filterProducts);
categorySelect.addEventListener('change', filterProducts);

// Checkout Button Listener
checkoutBtn.addEventListener('click', handleCheckout);

