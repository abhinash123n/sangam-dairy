(() => {
    const $ = (id) => document.getElementById(id);
    let products = [];
    let uploadedImageUrl = "";

    async function api(url, options = {}) {
        const response = await fetch(url, { credentials: "include", ...options });
        const data = response.status === 204 ? null : await response.json().catch(() => ({}));
        if (!response.ok) throw new Error(data?.message || "Request failed. Please try again.");
        return data;
    }

    function message(text, type = "danger") {
        const box = $("page-message");
        box.textContent = text;
        box.className = "alert alert-" + type;
        box.classList.remove("d-none");
    }

    function clearMessage() {
        $("page-message").classList.add("d-none");
    }

    async function checkAdmin() {
        try {
            const user = await api("/api/auth/me");
            if (user.role !== "ADMIN") {
                document.body.innerHTML = '<main class="container py-5"><div class="alert alert-danger">Admin access only. Please sign in with an administrator account.</div><a href="/login.html">Go to login</a></main>';
                return false;
            }
            $("admin-name").textContent = user.name;
            return true;
        } catch {
            window.location.replace("/login.html");
            return false;
        }
    }

    function renderProducts() {
        const body = $("product-table");
        body.replaceChildren();
        $("product-count").textContent = products.length + (products.length === 1 ? " product" : " products");
        if (!products.length) {
            const row = body.insertRow();
            const cell = row.insertCell();
            cell.colSpan = 5;
            cell.className = "text-center text-secondary py-4";
            cell.textContent = "No products yet. Add your first product using the form.";
            return;
        }

        products.forEach(product => {
            const row = body.insertRow();
            const productCell = row.insertCell();
            const productInfo = document.createElement("div");
            productInfo.className = "d-flex align-items-center gap-2";
            if (product.imageUrl) {
                const img = document.createElement("img");
                img.src = product.imageUrl;
                img.alt = "";
                img.className = "product-thumb";
                productInfo.append(img);
            }
            const name = document.createElement("div");
            const title = document.createElement("div");
            title.className = "fw-semibold";
            title.textContent = product.name;
            const category = document.createElement("small");
            category.className = "text-secondary";
            category.textContent = product.category;
            name.append(title, category);
            productInfo.append(name);
            productCell.append(productInfo);

            row.insertCell().textContent = "₹" + Number(product.price).toFixed(2) + " / " + product.unit;
            row.insertCell().textContent = product.stockQuantity;
            const statusCell = row.insertCell();
            const status = document.createElement("span");
            status.className = "badge " + (product.active ? "text-bg-success" : "text-bg-secondary");
            status.textContent = product.active ? "Active" : "Hidden";
            statusCell.append(status);

            const actions = row.insertCell();
            actions.className = "product-actions";
            const edit = document.createElement("button");
            edit.type = "button";
            edit.className = "btn btn-sm btn-outline-primary";
            edit.textContent = "Edit";
            edit.addEventListener("click", () => editProduct(product));
            const remove = document.createElement("button");
            remove.type = "button";
            remove.className = "btn btn-sm btn-outline-danger";
            remove.textContent = "Delete";
            remove.addEventListener("click", () => deleteProduct(product));
            actions.append(edit, remove);
        });
    }

    async function loadProducts() {
        products = await api("/api/admin/products");
        renderProducts();
    }

    function resetForm() {
        $("product-form").reset();
        $("product-id").value = "";
        $("image-url").value = "";
        uploadedImageUrl = "";
        $("image-preview").src = "";
        $("image-preview").classList.add("d-none");
        $("upload-status").textContent = "";
        $("form-title").textContent = "Add a product";
        $("save-button").textContent = "Save product";
        $("cancel-edit").classList.add("d-none");
        $("active").checked = true;
    }

    function editProduct(product) {
        $("product-id").value = product.id;
        $("name").value = product.name;
        $("category").value = product.category;
        $("price").value = product.price;
        $("unit").value = product.unit;
        $("stock").value = product.stockQuantity;
        $("description").value = product.description || "";
        $("active").checked = product.active;
        $("image-url").value = product.imageUrl || "";
        uploadedImageUrl = product.imageUrl || "";
        if (product.imageUrl) {
            $("image-preview").src = product.imageUrl;
            $("image-preview").classList.remove("d-none");
        } else {
            $("image-preview").classList.add("d-none");
        }
        $("form-title").textContent = "Edit product";
        $("save-button").textContent = "Update product";
        $("cancel-edit").classList.remove("d-none");
        window.scrollTo({ top: 0, behavior: "smooth" });
    }

    async function deleteProduct(product) {
        if (!window.confirm('Delete "' + product.name + '"? This cannot be undone.')) return;
        try {
            await api("/api/admin/products/" + product.id, { method: "DELETE" });
            message("Product deleted.", "success");
            await loadProducts();
        } catch (error) {
            message(error.message);
        }
    }

    $("image-file").addEventListener("change", async event => {
        const file = event.target.files[0];
        if (!file) return;
        if (!["image/jpeg", "image/png"].includes(file.type) || file.size > 5 * 1024 * 1024) {
            message("Choose a JPG or PNG image up to 5 MB.");
            event.target.value = "";
            return;
        }
        $("upload-status").textContent = "Uploading image...";
        const data = new FormData();
        data.append("file", file);
        try {
            const result = await api("/api/admin/products/upload-image", { method: "POST", body: data });
            uploadedImageUrl = result.imageUrl;
            $("image-url").value = result.imageUrl;
            $("image-preview").src = result.imageUrl;
            $("image-preview").classList.remove("d-none");
            $("upload-status").textContent = "Image uploaded.";
        } catch (error) {
            $("upload-status").textContent = "";
            message(error.message);
            event.target.value = "";
        }
    });

    $("product-form").addEventListener("submit", async event => {
        event.preventDefault();
        clearMessage();
        const id = $("product-id").value;
        const payload = {
            name: $("name").value.trim(),
            category: $("category").value,
            price: Number($("price").value),
            unit: $("unit").value.trim(),
            stockQuantity: Number($("stock").value),
            description: $("description").value.trim(),
            imageUrl: uploadedImageUrl || $("image-url").value || null,
            active: $("active").checked
        };
        $("save-button").disabled = true;
        try {
            await api(id ? "/api/admin/products/" + id : "/api/admin/products", {
                method: id ? "PUT" : "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify(payload)
            });
            message(id ? "Product updated successfully." : "Product added successfully.", "success");
            resetForm();
            await loadProducts();
        } catch (error) {
            message(error.message);
        } finally {
            $("save-button").disabled = false;
        }
    });

    $("cancel-edit").addEventListener("click", resetForm);
    $("logout-button").addEventListener("click", async () => {
        try {
            await api("/api/auth/logout", { method: "POST" });
            window.location.replace("/login.html");
        } catch (error) {
            message(error.message);
        }
    });

    checkAdmin().then(allowed => {
        if (allowed) loadProducts().catch(error => message(error.message));
    });
})();