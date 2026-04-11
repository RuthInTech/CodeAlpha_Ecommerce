
const API = (() => {
    const { protocol, hostname, port, origin } = window.location;
    const isLocalhost = hostname === "localhost" || hostname === "127.0.0.1";

    // If frontend is served by Live Server (usually :5500), call backend on :5000.
    if (isLocalhost && port && port !== "5000") {
        return `${protocol}//${hostname}:5000`;
    }

    if (origin && origin.startsWith("http")) {
        return origin;
    }

    return "http://localhost:5000";
})();

let cart = JSON.parse(localStorage.getItem("cart")) || [];

function refreshAuthUI() {
    const userId = localStorage.getItem("userId");
    const sellerPanel = document.getElementById("sellerPanel");
    const authPanel = document.getElementById("authPanel");
    const dashboardPanel = document.getElementById("dashboardPanel");

    authPanel.style.display = userId ? "none" : "block";
    dashboardPanel.style.display = userId ? "block" : "none";
    sellerPanel.style.display = userId ? "block" : "none";
}

function getCurrentUserId() {
    return localStorage.getItem("userId");
}

// ================= REGISTER =================
async function register() {
    const username = document.getElementById("regUsername").value.trim();
    const email = document.getElementById("regEmail").value.trim();
    const password = document.getElementById("regPassword").value;

    if (!username || !email || !password) {
        document.getElementById("authMessage").innerText = "All fields are required";
        return;
    }

    try {
        const res = await fetch(`${API}/api/users/register`, {
            method: "POST",
            headers: {
                "Content-Type": "application/json"
            },
            body: JSON.stringify({ username, email, password })
        });

        const data = await res.json().catch(() => ({}));
        document.getElementById("authMessage").innerText =
            data.message || data.error || "Registration failed";

    } catch (error) {
        console.log("Register error:", error);
        document.getElementById("authMessage").innerText = "Registration failed. Check backend server.";
    }
}

// ================= LOGIN =================
async function login() {
    const email = document.getElementById("loginEmail").value.trim();
    const password = document.getElementById("loginPassword").value;

    if (!email || !password) {
        document.getElementById("authMessage").innerText = "Email and password are required";
        return;
    }

    try {
        const res = await fetch(`${API}/api/users/login`, {
            method: "POST",
            headers: {
                "Content-Type": "application/json"
            },
            body: JSON.stringify({ email, password })
        });

        const data = await res.json().catch(() => ({}));

        if (data.userId) {
            localStorage.setItem("userId", data.userId); // ✅ FIXED
            refreshAuthUI();
            loadProducts();
            renderCart();
            document.getElementById("authMessage").innerText = "Dashboard loaded";
            return;
        }

        document.getElementById("authMessage").innerText =
            data.message || data.error || "Login failed";

    } catch (error) {
        console.log("Login error:", error);
        document.getElementById("authMessage").innerText = "Login failed. Check backend server.";
    }
}

function logout() {
    localStorage.removeItem("userId");
    document.getElementById("authMessage").innerText = "Logged out";
    refreshAuthUI();
}

async function deleteAllProducts() {
    const userId = getCurrentUserId();

    if (!userId) {
        document.getElementById("authMessage").innerText = "Please login to delete products";
        return;
    }

    const confirmed = window.confirm("Delete all products from the store? This cannot be undone.");
    if (!confirmed) {
        return;
    }

    try {
        const res = await fetch(`${API}/api/products`, {
            method: "DELETE",
            headers: {
                "Content-Type": "application/json"
            },
            body: JSON.stringify({ userId })
        });

        const data = await res.json().catch(() => ({}));

        if (!res.ok) {
            document.getElementById("authMessage").innerText = data.error || "Delete all failed";
            return;
        }

        document.getElementById("authMessage").innerText = `${data.deletedCount || 0} products removed`;
        loadProducts();
    } catch (error) {
        console.log("Delete all products error:", error);
        document.getElementById("authMessage").innerText = "Delete all failed. Check backend server.";
    }
}

// ================= SELLER UPLOAD =================
async function uploadProduct() {
    const userId = localStorage.getItem("userId");

    if (!userId) {
        document.getElementById("authMessage").innerText = "Please login to upload products";
        return;
    }

    const name = document.getElementById("productName").value.trim();
    const price = Number(document.getElementById("productPrice").value);
    const image = document.getElementById("productImage").value.trim();
    const description = document.getElementById("productDescription").value.trim();

    if (!name || Number.isNaN(price) || price < 0) {
        document.getElementById("authMessage").innerText = "Product name and valid price are required";
        return;
    }

    try {
        const res = await fetch(`${API}/api/products`, {
            method: "POST",
            headers: {
                "Content-Type": "application/json"
            },
            body: JSON.stringify({ userId, name, price, image, description })
        });

        const data = await res.json().catch(() => ({}));

        if (!res.ok) {
            document.getElementById("authMessage").innerText = data.error || "Product upload failed";
            return;
        }

        document.getElementById("authMessage").innerText = data.message || "Product uploaded";
        document.getElementById("productName").value = "";
        document.getElementById("productPrice").value = "";
        document.getElementById("productImage").value = "";
        document.getElementById("productDescription").value = "";
        loadProducts();
    } catch (error) {
        console.log("Upload product error:", error);
        document.getElementById("authMessage").innerText = "Product upload failed. Check backend server.";
    }
}

// ================= LOAD PRODUCTS =================
async function loadProducts() {
    try {
        const currentUserId = getCurrentUserId();
        const res = await fetch(`${API}/api/products`);
        if (!res.ok) {
            throw new Error(`Product request failed with status ${res.status}`);
        }

        const products = await res.json().catch(() => {
            throw new Error("Products response is not valid JSON");
        });

        if (!products || products.length === 0) {
            document.getElementById("products").innerHTML = "No products found";
            return;
        }

        let output = "";

        products.forEach(p => {
            output += `
                <div class="product">
                    ${p.image ? `<img class="product-image" src="${p.image}" alt="${p.name}">` : ""}
                    <h3>${p.name}</h3>
                    <p>$${p.price}</p>
                    <p>${p.description}</p>
                    <button onclick='addToCart(${JSON.stringify(p)})'>
                        Add To Cart 🛒
                    </button>
                    ${currentUserId && p.createdBy === currentUserId ? `<button class="ghost-button" onclick="deleteProduct('${p._id}')">Delete</button>` : ""}
                </div>
            `;
        });

        document.getElementById("products").innerHTML = output;

    } catch (error) {
        console.log("Error loading products:", error);
        document.getElementById("products").innerHTML = "Failed to load products";
    }
}

async function deleteProduct(productId) {
    const userId = getCurrentUserId();

    if (!userId) {
        document.getElementById("authMessage").innerText = "Please login to delete products";
        return;
    }

    try {
        const res = await fetch(`${API}/api/products/${productId}`, {
            method: "DELETE",
            headers: {
                "Content-Type": "application/json"
            },
            body: JSON.stringify({ userId })
        });

        const data = await res.json().catch(() => ({}));

        if (!res.ok) {
            document.getElementById("authMessage").innerText = data.error || "Delete failed";
            return;
        }

        document.getElementById("authMessage").innerText = data.message || "Product deleted";
        loadProducts();
    } catch (error) {
        console.log("Delete product error:", error);
        document.getElementById("authMessage").innerText = "Delete failed. Check backend server.";
    }
}

// ================= CART =================
function addToCart(product) {
    cart.push(product);
    localStorage.setItem("cart", JSON.stringify(cart));
    renderCart();
}

function renderCart() {
    let output = "";

    if (cart.length === 0) {
        document.getElementById("cart").innerHTML = "Cart is empty 🛒";
        document.getElementById("cart-count").innerText = 0;
        return;
    }

    cart.forEach(item => {
        output += `
            <div>
                <h4>${item.name}</h4>
                <p>$${item.price}</p>
            </div>
        `;
    });

    document.getElementById("cart").innerHTML = output;
    document.getElementById("cart-count").innerText = cart.length;

}

// ================= ORDER =================
async function placeOrder() {
    const userId = localStorage.getItem("userId");

    if (!userId) {
        alert("Please login to place an order");
        return;
    }

    const order = {
        userId,
        products: cart.map(p => ({
            productId: p._id,
            quantity: 1
        })),
        totalPrice: cart.reduce((sum, p) => sum + p.price, 0)
    };

    try {
        const res = await fetch(`${API}/api/orders`, {
            method: "POST",
            headers: {
                "Content-Type": "application/json"
            },
            body: JSON.stringify(order)
        });

        const data = await res.json().catch(() => ({}));

        if (!res.ok) {
            alert(data.error || "Order failed");
            return;
        }

        alert(data.message || "Order placed successfully");

        cart = [];
        localStorage.removeItem("cart");
        renderCart();

    } catch (error) {
        console.log("Order error:", error);
    }
}

// ================= INIT =================
loadProducts();
renderCart();
refreshAuthUI();
