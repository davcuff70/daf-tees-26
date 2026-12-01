// ===============================
// SHOPPING CART
// ===============================

// Load the cart from localStorage, or start with an empty array
let cart = JSON.parse(localStorage.getItem("cart")) || [];

// ===============================
// INITIALISE
// ===============================

document.addEventListener("DOMContentLoaded", () => {
    updateCartCount();

    // Only display the cart if the container exists on this page
    if (document.getElementById("cart-items")) {
        displayCart();
    }

    // Open basket
    const cartIcon = document.querySelector(".cart-icon");
    if (cartIcon) {
        cartIcon.addEventListener("click", openCart);
    }

    // Close basket
    const closeBtn = document.getElementById("close-cart");
    if (closeBtn) {
        closeBtn.addEventListener("click", closeCart);
    }
});

// ===============================
// SAVE CART
// ===============================

function saveCart() {
    localStorage.setItem("cart", JSON.stringify(cart));
}

// ===============================
// RENDER CART
// ===============================

function renderCart() {
    updateCartCount();
    displayCart();
}
// ===============================
// UPDATE BAG NUMBER
// ===============================

function updateCartCount() {

    const badge = document.getElementById("cart-count");

    if (badge) {
        badge.textContent = getItemCount();
    }

}


// ===============================
// ADD PRODUCT
// ===============================

function addToCart(product) {
    const existing = cart.find(item =>
        item.id === product.id &&
        item.size === product.size
    );
    if (existing) {
        existing.quantity++;
    } else {
        product.quantity = 1;
        cart.push(product);
    }
    saveCart();
    renderCart();
    openCart();
    const message = document.getElementById("cart-message");
    if (message) {
        message.textContent = "✓ Added to your bag";
    }
}
// ===============================
// DISPLAY CART
// ===============================
function displayCart() {

    const cartItems = document.getElementById("cart-items");
    if (!cartItems) return;
    cartItems.innerHTML = "";
    cart.forEach(item => {
        cartItems.innerHTML += `
        <div class="cart-item">
            <img src="${item.image}" width="80">
            <div>
                <h4>${item.name}</h4>
                <p>
                ${item.size ? `Size: ${item.size}` : ""}
                </p>
                <div class="quantity-controls">
                    <button onclick="decreaseQuantity(${item.id}, '${item.size}')">
                        -
                    </button>
                    <span>
                        ${item.quantity}
                    </span>
                    <button onclick="increaseQuantity(${item.id}, '${item.size}')">
                        +
                    </button>
                </div>
                <p>
                £${item.price} each
                </p>
                <p>
                Total:
                £${(item.price * item.quantity).toFixed(2)}
                </p>
                <button onclick="removeFromCart(${item.id}, '${item.size}')">
                    Remove
                </button>
            </div>
        </div>
        `;
    });
    const totalElement = document.getElementById("cart-total");
    if (totalElement) {
        totalElement.textContent =
        getCartTotal().toFixed(2);
    }
}

// ===============================
// OPEN/CLOSE CART
// ===============================

function openCart() {
    const sidebar = document.querySelector("#cart-sidebar");
    const overlay = document.querySelector("#cart-overlay");
    sidebar?.classList.add("open");
    overlay?.classList.add("show");
}

function closeCart() {
    const sidebar = document.querySelector("#cart-sidebar");
    const overlay = document.querySelector("#cart-overlay");
    sidebar?.classList.remove("open");
    overlay?.classList.remove("show");
}

// ===============================
// UTILITIES
// ===============================

function getItemCount() {
    return cart.reduce((total, item) => total + item.quantity, 0);
}

function getCartTotal() {
    return cart.reduce((total, item) => {
        return total + (item.price * item.quantity);
    }, 0);
}




// ===============================
// QUANTITY CONTROLS
// ===============================

function increaseQuantity(id, size) {
    const item = cart.find(item =>
        item.id === id &&
        item.size === size
    );
    if(item){
        item.quantity++;
        saveCart();
        renderCart();
    }
}

function decreaseQuantity(id, size) {
    const item = cart.find(item =>
        item.id === id &&
        item.size === size
    );
    if(item){
        item.quantity--;
        if(item.quantity <= 0){
            removeFromCart(id, size);
            return;
        }
        saveCart();
        renderCart();
    }
}


function removeFromCart(id, size){
    cart = cart.filter(item =>
        !(item.id === id && item.size === size)
    );
    saveCart();
    renderCart();
}