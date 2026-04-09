let cart = JSON.parse(localStorage.getItem("cart")) || [];

updateCartCount();

document.addEventListener("DOMContentLoaded", () => {
    fetch("/products")
        .then(res => res.json())
        .then(data => {
            const container = document.getElementById("products");

            container.innerHTML = "";

            data.forEach(product => {
                const div = document.createElement("div");
                div.classList.add("product");

                div.innerHTML = `
                    <h3 onclick="viewProduct('${product._id}')">${product.name}</h3>
                    <p>Price: $${product.price}</p>
                    <p>${product.description}</p>
                    <button onclick="addToCart('${product._id}', '${product.name}', ${product.price})">
                        Add to Cart 🛒
                    </button>
                `;

                container.appendChild(div);
            });
        });
});

function addToCart(id, name, price) {
    const existing = cart.find(item => item.id === id);

    if (existing) {
        existing.qty += 1;
    } else {
        cart.push({ id, name, price, qty: 1 });
    }

    localStorage.setItem("cart", JSON.stringify(cart));
    updateCartCount();

    alert("Added to cart ");
}

function updateCartCount() {
    const count = cart.reduce((sum, item) => sum + item.qty, 0);
    const el = document.getElementById("cart-count");
    if (el) el.innerText = count;
}

function viewProduct(id) {
    window.location.href = `product.html?id=${id}`;
}
