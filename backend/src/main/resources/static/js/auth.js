(() => {
  const api = async (path, options = {}) => {
    const response = await fetch(path, {
      ...options,
      credentials: "include",
      headers: { "Content-Type": "application/json", ...(options.headers || {}) }
    });
    const data = await response.json().catch(() => ({}));
    if (!response.ok) throw new Error(data.message || "Something went wrong. Please try again.");
    return data;
  };

  const showMessage = (element, message, type = "danger") => {
    if (!element) return;
    element.className = "alert alert-" + type;
    element.textContent = message;
  };

  document.querySelectorAll("[data-toggle-password]").forEach(button => {
    button.addEventListener("click", () => {
      const input = document.getElementById(button.dataset.togglePassword);
      if (!input) return;
      const visible = input.type === "password";
      input.type = visible ? "text" : "password";
      button.textContent = visible ? "Hide" : "Show";
    });
  });

  const loginForm = document.getElementById("login-form");
  if (loginForm) {
    loginForm.addEventListener("submit", async event => {
      event.preventDefault();
      const message = document.getElementById("form-message");
      if (!loginForm.reportValidity()) return;
      const button = document.getElementById("submit-button");
      button.disabled = true;
      button.textContent = "Signing in...";
      try {
        const payload = {
          identifier: document.getElementById("identifier").value.trim(),
          password: document.getElementById("password").value
        };
        const user = await api("/api/auth/login", { method: "POST", body: JSON.stringify(payload) });
        window.location.assign(user.role === "ADMIN" ? "/admin.html" : "/dashboard.html");
      } catch (error) {
        showMessage(message, error.message);
      } finally {
        button.disabled = false;
        button.textContent = "Login";
      }
    });
  }

  const registerForm = document.getElementById("register-form");
  if (registerForm) {
    const phone = document.getElementById("phone");
    phone.addEventListener("input", () => { phone.value = phone.value.replace(/\\D/g, "").slice(0, 10); });
    registerForm.addEventListener("submit", async event => {
      event.preventDefault();
      const message = document.getElementById("form-message");
      if (!registerForm.reportValidity()) return;
      const password = document.getElementById("password").value;
      const confirmation = document.getElementById("confirm-password").value;
      if (password !== confirmation) {
        showMessage(message, "Passwords do not match. Please check again.");
        document.getElementById("confirm-password").focus();
        return;
      }
      const button = document.getElementById("submit-button");
      button.disabled = true;
      button.textContent = "Creating account...";
      try {
        const payload = {
          name: document.getElementById("name").value.trim(),
          email: document.getElementById("email").value.trim(),
          phone: phone.value,
          password
        };
        await api("/api/auth/register", { method: "POST", body: JSON.stringify(payload) });
        window.location.assign("/login.html?registered=1");
      } catch (error) {
        showMessage(message, error.message);
      } finally {
        button.disabled = false;
        button.textContent = "Create account";
      }
    });
  }

  const params = new URLSearchParams(window.location.search);
  if (params.get("registered") === "1") {
    showMessage(document.getElementById("form-message"), "Your account was created successfully. Please log in.", "success");
  }

  const dashboard = document.getElementById("customer-name");
  if (dashboard) {
    api("/api/auth/me").then(user => {
      document.getElementById("customer-name").textContent = user.name;
      document.getElementById("profile-name").textContent = user.name;
      document.getElementById("profile-email").textContent = user.email;
      document.getElementById("profile-phone").textContent = user.phone || "Not provided";
      document.getElementById("profile-role").textContent = user.role;
    }).catch(() => window.location.replace("/login.html"));
  }

  const logoutButton = document.getElementById("logout-button");
  if (logoutButton) {
    logoutButton.addEventListener("click", async () => {
      logoutButton.disabled = true;
      try {
        await api("/api/auth/logout", { method: "POST", body: "{}" });
        window.location.replace("/login.html");
      } catch (error) {
        const message = document.getElementById("dashboard-message");
        showMessage(message, error.message);
        logoutButton.disabled = false;
      }
    });
  }
})();