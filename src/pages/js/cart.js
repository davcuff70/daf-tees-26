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
// UPDATE BAG NUMBER
// ===============================

function updateCartCount() {
    let totalItems = 0;
    cart.forEach(item => {
        totalItems += item.quantity;
    });
    const badge = document.getElementById("cart-count");
    if (badge) {
        badge.textContent = totalItems;
    }
}

// ===============================
// ADD PRODUCT
// ===============================

function addToCart(product) {
    const existing = cart.find(item => item.id === product.id && item.size === product.size);
    if (existing) {
        existing.quantity++;
    } else {
        product.quantity = 1;
        cart.push(product);
    }
    saveCart();
    updateCartCount();
    displayCart();
     // Automatically open basket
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
    let total = 0;
    cart.forEach(item => {
        total += item.price * item.quantity;
        cartItems.innerHTML += `
            <div class="cart-item">
                <img src="${item.image}" width="80">
                <div>
                    <h4>${item.name}</h4>
                    <p>${item.size ? `Size: ${item.size}` : ""} &nbsp; &nbsp; &nbsp;
                    Quantity: ${item.quantity} &nbsp; &nbsp; &nbsp;
                    £${item.price} &nbsp;each<br></br>
                    Subtotal: £${(item.price * item.quantity).toFixed(2)}</p>
                </div>
            </div>
        `;
    });
    const totalElement = document.getElementById("cart-total");
    if (totalElement) {
        totalElement.textContent = total.toFixed(2);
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
