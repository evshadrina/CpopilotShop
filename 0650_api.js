const productList = document.getElementById("node_for_insert");
const searchInput = document.getElementById("search");
const resultCount = document.getElementById("resultCount");
const cartToast = document.getElementById("cartToast");
const cartCount = document.getElementById("cartCount");
const cartTotal = document.getElementById("cartTotal");

let products = [];

function formatPrice(value) {
    return new Intl.NumberFormat("ru-RU").format(value) + " ₽";
}

function escapeHtml(value) {
    const element = document.createElement("div");
    element.textContent = value;
    return element.innerHTML;
}

async function loadProducts() {
    try {
        const response = await fetch("shop.json");
        if (!response.ok) throw new Error("Не удалось загрузить каталог");
        products = await response.json();
        renderProducts();
    } catch (error) {
        productList.innerHTML = '<li class="empty-state"><p>Не удалось загрузить товары</p></li>';
        resultCount.textContent = "Ошибка загрузки";
    }
}

function getVisibleProducts() {
    const query = searchInput.value.trim().toLowerCase();
    const sortByPrice = document.getElementById("price").checked;
    const visible = products.filter((product) => (
        product.title.toLowerCase().includes(query) ||
        (product.description || "").toLowerCase().includes(query) ||
        product.price.toString().includes(query)
    ));

    return visible.sort((a, b) => sortByPrice
        ? a.price - b.price
        : a.title.localeCompare(b.title, "ru", { sensitivity: "base" }));
}

function renderProducts() {
    const visible = getVisibleProducts();
    resultCount.textContent = visible.length === 1
        ? "Найден 1 товар"
        : `Найдено товаров: ${visible.length}`;

    if (!visible.length) {
        productList.innerHTML = '<li class="empty-state"><p>По вашему запросу товаров не найдено</p></li>';
        return;
    }

    productList.innerHTML = visible.map((product) => `
        <li class="product-card">
            <div class="product-image">
                <img src="${escapeHtml(product.img)}" alt="${escapeHtml(product.title)}">
            </div>
            <div class="product-info">
                <h2>${escapeHtml(product.title)}</h2>
                <p class="product-description">${escapeHtml(product.description || "Качественный товар для повседневного использования.")}</p>
                <div class="product-bottom">
                    <span class="product-price">${formatPrice(product.price)}</span>
                    <div class="quantity-control" data-price="${product.price}" aria-label="Количество для ${escapeHtml(product.title)}">
                        <button type="button" data-action="minus" aria-label="Уменьшить количество">−</button>
                        <input type="number" min="0" value="0" data-vendor="${escapeHtml(product.vendor_code)}" aria-label="Количество">
                        <button type="button" data-action="plus" aria-label="Увеличить количество">+</button>
                    </div>
                </div>
            </div>
        </li>
    `).join("");
}

function updateCart() {
    let count = 0;
    let total = 0;

    document.querySelectorAll(".quantity-control").forEach((control) => {
        const input = control.querySelector("input");
        const quantity = Math.max(0, Number.parseInt(input.value, 10) || 0);
        count += quantity;
        total += quantity * Number(control.dataset.price);
    });

    cartCount.textContent = count;
    cartTotal.textContent = formatPrice(total);
    cartToast.classList.toggle("visible", count > 0);
}

searchInput.addEventListener("input", renderProducts);
document.querySelectorAll('input[name="sort"]').forEach((radio) => {
    radio.addEventListener("change", renderProducts);
});

productList.addEventListener("click", (event) => {
    const button = event.target.closest("button[data-action]");
    if (!button) return;
    const control = button.closest(".quantity-control");
    const input = control.querySelector("input");
    const current = Number.parseInt(input.value, 10) || 0;
    input.value = button.dataset.action === "plus"
        ? current + 1
        : Math.max(0, current - 1);
    updateCart();
});

productList.addEventListener("change", (event) => {
    if (event.target.matches(".quantity-control input")) {
        event.target.value = Math.max(0, Number.parseInt(event.target.value, 10) || 0);
        updateCart();
    }
});

document.getElementById("clearCart").addEventListener("click", () => {
    document.querySelectorAll(".quantity-control input").forEach((input) => {
        input.value = 0;
    });
    updateCart();
});

loadProducts();
