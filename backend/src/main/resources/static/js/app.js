document.addEventListener("DOMContentLoaded", () => {
    const yearElement = document.getElementById("year");
    if (yearElement) yearElement.textContent = new Date().getFullYear();

    const grid = document.getElementById("product-grid");
    const message = document.getElementById("product-message");
    if (!grid || !message) return;

    fetch("/api/products")
        .then(response => {
            if (!response.ok) throw new Error("Could not load products");
            return response.json();
        })
        .then(products => {
            grid.replaceChildren();
            if (!products.length) {
                message.textContent = "Our fresh products will be available here soon.";
                return;
            }
            message.classList.add("d-none");
            products.forEach(product => {
                const column = document.createElement("div");
                column.className = "col-sm-6 col-lg-4 col-xl-3";
                const card = document.createElement("article");
                card.className = "card h-100 border-0 shadow-sm";
                if (product.imageUrl) {
                    const image = document.createElement("img");
                    image.src = product.imageUrl;
                    image.alt = product.name;
                    image.className = "card-img-top";
                    image.style.height = "190px";
                    image.style.objectFit = "cover";
                    card.append(image);
                } else {
                    const placeholder = document.createElement("div");
                    placeholder.className = "d-flex align-items-center justify-content-center bg-light";
                    placeholder.style.height = "190px";
                    placeholder.style.fontSize = "3rem";
                    placeholder.textContent = "🥛";
                    card.append(placeholder);
                }
                const body = document.createElement("div");
                body.className = "card-body d-flex flex-column";
                const category = document.createElement("small");
                category.className = "text-success fw-semibold text-uppercase";
                category.textContent = product.category;
                const name = document.createElement("h3");
                name.className = "h5 fw-bold mt-2";
                name.textContent = product.name;
                const description = document.createElement("p");
                description.className = "text-secondary small";
                description.textContent = product.description || "";
                const footer = document.createElement("div");
                footer.className = "mt-auto d-flex justify-content-between align-items-center";
                const price = document.createElement("strong");
                price.className = "text-success";
                price.textContent = "₹" + Number(product.price).toFixed(2);
                const unit = document.createElement("small");
                unit.className = "text-secondary";
                unit.textContent = " / " + product.unit;
                const stock = document.createElement("small");
                stock.className = "text-secondary";
                stock.textContent = product.stockQuantity > 0 ? "In stock" : "Out of stock";
                footer.append(price, unit);
                body.append(category, name, description, footer, stock);
                card.append(body);
                column.append(card);
                grid.append(column);
            });
        })
        .catch(() => {
            message.textContent = "We could not load products right now. Please refresh the page.";
        });
});