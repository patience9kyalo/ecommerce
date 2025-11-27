
const Cart = {
    items: JSON.parse(localStorage.getItem('shoppingCartItems')) || [],
    allProducts: [], 

    saveCart: function () {
        localStorage.setItem('shoppingCartItems', JSON.stringify(this.items));
    },

    setProducts: function (products) {
        this.allProducts = products;
    },

    addItem: function (productId) {
        const existingItem = this.items.find(item => item.productId == productId);
        if (existingItem) {
            existingItem.quantity += 1;
        } else {
            this.items.push({ productId: parseInt(productId), quantity: 1 });
        }
        this.saveCart();
    },

    removeItem: function (productId) {
        // Filter out the item with the matching productId
        this.items = this.items.filter(item => item.productId != productId);
        this.saveCart();
    },

    updateQuantity: function (productId, quantity) {
        const item = this.items.find(item => item.productId == productId);
        if (item) {
            item.quantity = parseInt(quantity);
            if (item.quantity <= 0) {
                this.removeItem(productId); // Remove if quantity drops to 0 or less
            } else {
                this.saveCart();
            }
        }
    },

    getTotalItems: function () {
        return this.items.reduce((total, item) => total + item.quantity, 0);
    },

    calculateTotal: function () {
        // Calculate total price using the stored product details
        const total = this.items.reduce((sum, cartItem) => {
            const product = this.allProducts.find(p => p.id === cartItem.productId);
            if (product) {
                return sum + (product.price * cartItem.quantity);
            }
            return sum;
        }, 0);
        return total.toFixed(2);
    },

    // Helper function to merge cart items with their full product details (name, price)
    getDetailedCartItems: function () {
        return this.items.map(cartItem => {
            const product = this.allProducts.find(p => p.id === cartItem.productId);
            return product ? { ...cartItem, ...product } : cartItem;
        });
    }
};

export default Cart;
