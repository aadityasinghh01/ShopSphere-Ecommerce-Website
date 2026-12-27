const money = new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 0
});

const products = new Map();
document.querySelectorAll(".product-card").forEach((card) => {
    const button = card.querySelector("[data-add-to-cart]");
    const id = button.dataset.productId;
    const price = Number(card.querySelector(".product-price").textContent.replace(/[^\d]/g, ""));

    products.set(id, {
        name: card.querySelector("h2").textContent.trim(),
        price
    });
});

const cart = new Map();
const cartItems = document.querySelector("[data-cart-items]");
const cartCount = document.querySelector("[data-cart-count]");
const cartSummary = document.querySelector("[data-cart-summary]");
const subtotal = document.querySelector("[data-cart-subtotal]");
const clearCartButton = document.querySelector("[data-clear-cart]");
const searchForm = document.querySelector("#search-form");
const searchInput = document.querySelector("#search-input");
const searchCategory = document.querySelector("#search-category");
const searchStatus = document.querySelector("#search-status");

function filterProducts() {
    const query = searchInput.value.trim().toLocaleLowerCase();
    const category = searchCategory.value;
    let visibleCount = 0;

    document.querySelectorAll(".product-card").forEach((card) => {
        const matchesQuery = card.textContent.toLocaleLowerCase().includes(query)
            || card.querySelector("img").alt.toLocaleLowerCase().includes(query);
        const matchesCategory = !category || card.dataset.searchCategory === category;
        const isVisible = matchesQuery && matchesCategory;

        card.hidden = !isVisible;
        if (isVisible) visibleCount += 1;
    });

    const hasFilter = query || category;
    searchStatus.hidden = !hasFilter;
    if (hasFilter) {
        searchStatus.textContent = visibleCount
            ? `${visibleCount} ${visibleCount === 1 ? "product" : "products"} found`
            : "No products found. Try another search.";
    }
}

searchForm.addEventListener("submit", (event) => {
    event.preventDefault();
    filterProducts();
});
searchInput.addEventListener("input", filterProducts);
searchCategory.addEventListener("change", filterProducts);

function updateCart() {
    cartItems.replaceChildren();
    let itemCount = 0;
    let total = 0;

    cart.forEach((quantity, id) => {
        const product = products.get(id);
        itemCount += quantity;
        total += product.price * quantity;

        const item = document.createElement("div");
        item.className = "cart-item";

        const details = document.createElement("div");
        const name = document.createElement("p");
        name.className = "cart-item-name";
        name.textContent = product.name;

        const price = document.createElement("p");
        price.className = "cart-item-price";
        price.textContent = money.format(product.price * quantity);
        details.append(name, price);

        const actions = document.createElement("div");
        actions.className = "cart-item-actions";

        const decrease = makeQuantityButton("decrease", id, "−");
        decrease.setAttribute("aria-label", `Decrease quantity of ${product.name}`);

        const count = document.createElement("span");
        count.textContent = quantity;

        const increase = makeQuantityButton("increase", id, "+");
        increase.setAttribute("aria-label", `Increase quantity of ${product.name}`);
        actions.append(decrease, count, increase);

        const remove = document.createElement("button");
        remove.className = "remove-item";
        remove.type = "button";
        remove.dataset.cartAction = "remove";
        remove.dataset.productId = id;
        remove.textContent = "Remove";
        remove.setAttribute("aria-label", `Remove ${product.name} from cart`);

        item.append(details, actions, remove);
        cartItems.append(item);
    });

    if (!itemCount) {
        const message = document.createElement("p");
        message.className = "empty-cart";
        message.textContent = "Your cart is empty. Add something you love!";
        cartItems.append(message);
    }

    cartCount.textContent = itemCount;
    cartSummary.textContent = `${itemCount} ${itemCount === 1 ? "item" : "items"}`;
    subtotal.textContent = money.format(total);
    clearCartButton.disabled = !itemCount;
}

function makeQuantityButton(action, id, label) {
    const button = document.createElement("button");
    button.className = "quantity-button";
    button.type = "button";
    button.dataset.cartAction = action;
    button.dataset.productId = id;
    button.textContent = label;
    return button;
}

document.querySelector(".product-grid").addEventListener("click", (event) => {
    const button = event.target.closest("[data-add-to-cart]");
    if (!button) return;

    const id = button.dataset.productId;
    cart.set(id, (cart.get(id) || 0) + 1);
    updateCart();
});

cartItems.addEventListener("click", (event) => {
    const button = event.target.closest("[data-cart-action]");
    if (!button) return;

    const { productId, cartAction } = button.dataset;
    const quantity = cart.get(productId);

    if (cartAction === "remove" || (cartAction === "decrease" && quantity === 1)) {
        cart.delete(productId);
    } else if (cartAction === "decrease") {
        cart.set(productId, quantity - 1);
    } else if (cartAction === "increase") {
        cart.set(productId, quantity + 1);
    }

    updateCart();
});

clearCartButton.addEventListener("click", () => {
    cart.clear();
    updateCart();
});

updateCart();
