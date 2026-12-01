/* Вход и регистрация: вкладки, проверка полей, демо-сессия */

(() => {
  const loginForm = document.getElementById("login-form");
  const registerForm = document.getElementById("register-form");
  const loginError = document.getElementById("login-error");
  const registerError = document.getElementById("register-error");
  const sessionBanner = document.getElementById("auth-session");
  const sessionText = document.getElementById("auth-session-text");

  const tabs = Array.from(document.querySelectorAll(".auth-tab"));
  const panels = {
    login: document.getElementById("login-panel"),
    register: document.getElementById("register-panel")
  };

  const session = API.getSession();
  if (session) {
    sessionBanner.hidden = false;
    sessionText.textContent = `${session.name}${session.email ? " · " + session.email : ""}`;
  }

  const sessionLogout = document.querySelector("[data-auth-logout]");
  if (sessionLogout) {
    sessionLogout.addEventListener("click", () => {
      API.clearSession();
      App.toast("Вы вышли из аккаунта");
      window.setTimeout(() => window.location.reload(), 450);
    });
  }

  /* ----- Вкладки ----- */
  function switchTab(mode, options = {}) {
    const { updateUrl = true, focus = false } = options;

    tabs.forEach((tab) => {
      const active = tab.dataset.tab === mode;
      tab.classList.toggle("is-active", active);
      tab.setAttribute("aria-selected", String(active));
      tab.tabIndex = active ? 0 : -1;
    });

    Object.entries(panels).forEach(([name, panel]) => {
      panel.hidden = name !== mode;
    });

    if (updateUrl) {
      const params = new URLSearchParams(window.location.search);
      if (mode === "register") {
        params.set("mode", "register");
      } else {
        params.delete("mode");
      }
      const query = params.toString();
      window.history.replaceState(
        null,
        "",
        window.location.pathname + (query ? "?" + query : "")
      );
    }

    if (focus) {
      const firstInput = panels[mode].querySelector("input");
      if (firstInput) firstInput.focus();
    }
  }

  tabs.forEach((tab) => {
    tab.addEventListener("click", () => {
      switchTab(tab.dataset.tab, { focus: true });
    });

    tab.addEventListener("keydown", (event) => {
      if (event.key !== "ArrowRight" && event.key !== "ArrowLeft") return;
      event.preventDefault();
      const index = tabs.indexOf(tab);
      const nextIndex =
        event.key === "ArrowRight"
          ? (index + 1) % tabs.length
          : (index - 1 + tabs.length) % tabs.length;
      tabs[nextIndex].focus();
      tabs[nextIndex].click();
    });
  });

  document.querySelectorAll("[data-switch]").forEach((button) => {
    button.addEventListener("click", () => {
      switchTab(button.dataset.switch, { focus: true });
    });
  });

  switchTab(App.getParam("mode") === "register" ? "register" : "login", {
    updateUrl: false
  });

  /* ----- Показ пароля ----- */
  document.querySelectorAll("[data-toggle-password]").forEach((button) => {
    const input = document.getElementById(button.dataset.togglePassword);
    if (!input) return;

    button.addEventListener("click", () => {
      const show = input.type === "password";
      input.type = show ? "text" : "password";
      button.setAttribute("aria-pressed", String(show));
      button.setAttribute("aria-label", show ? "Скрыть пароль" : "Показать пароль");
      button.innerHTML = App.icon(show ? "eyeOff" : "eye");
    });
  });

  /* ----- Ошибки ----- */
  function showAlert(element, message) {
    element.textContent = message || "";
    element.hidden = !message;
  }

  function apiErrorMessage(error) {
    if (!error.message || error.message === "Failed to fetch") {
      return "Нет связи с сервером. Проверьте, что он запущен.";
    }
    return error.message;
  }

  function setError(input, message) {
    const error = document.getElementById(`err-${input.id}`);
    if (!error) return;
    error.textContent = message || "";
    error.hidden = !message;
    input.setAttribute("aria-invalid", message ? "true" : "false");
    const field = input.closest(".field");
    if (field) field.classList.toggle("has-error", Boolean(message));
  }

  function clearError(input) {
    setError(input, "");
  }

  function checkField(input, message) {
    setError(input, message);
    return !message;
  }

  document.querySelectorAll(".auth-form").forEach((form) => {
    form.addEventListener("input", (event) => {
      if (event.target.matches("input")) clearError(event.target);
      showAlert(loginError, "");
      showAlert(registerError, "");
    });
  });

  const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

  function redirectAfterAuth() {
    const next = App.getParam("next");
    const allowed = ["index.html", "catalog.html", "create.html"];
    const target = allowed.includes(next) ? next : "index.html";
    window.setTimeout(() => {
      window.location.href = target;
    }, 650);
  }

  /* ----- Вход ----- */
  loginForm.addEventListener("submit", async (event) => {
    event.preventDefault();
    showAlert(loginError, "");

    const emailInput = document.getElementById("login-email");
    const passwordInput = document.getElementById("login-password");
    const submitButton = loginForm.querySelector('button[type="submit"]');
    const email = emailInput.value.trim().toLowerCase();
    const password = passwordInput.value;

    let firstInvalid = null;
    const checks = [
      [emailInput, emailPattern.test(email) ? "" : "Введите корректный email"],
      [passwordInput, password.length >= 6 ? "" : "Пароль должен содержать минимум 6 символов"]
    ];

    checks.forEach(([input, message]) => {
      checkField(input, message);
      if (message && !firstInvalid) firstInvalid = input;
    });

    if (firstInvalid) {
      firstInvalid.focus();
      return;
    }

    submitButton.disabled = true;

    try {
      const data = await API.login(email, password);
      API.setSession(data.user);
      App.toast(`Добро пожаловать, ${data.user.name.split(/\s+/)[0]}!`);
      redirectAfterAuth();
    } catch (error) {
      console.error(error);
      showAlert(loginError, apiErrorMessage(error));
      passwordInput.focus();
      submitButton.disabled = false;
    }
  });

  document.getElementById("fill-demo").addEventListener("click", () => {
    document.getElementById("login-email").value = "anna@example.com";
    document.getElementById("login-password").value = "demo1234";
    clearError(document.getElementById("login-email"));
    clearError(document.getElementById("login-password"));
    showAlert(loginError, "");
    document.getElementById("login-form").querySelector('button[type="submit"]').focus();
  });

  /* ----- Регистрация ----- */
  registerForm.addEventListener("submit", async (event) => {
    event.preventDefault();
    showAlert(registerError, "");

    const nameInput = document.getElementById("reg-name");
    const emailInput = document.getElementById("reg-email");
    const phoneInput = document.getElementById("reg-phone");
    const passwordInput = document.getElementById("reg-password");
    const submitButton = registerForm.querySelector('button[type="submit"]');

    const name = nameInput.value.trim();
    const email = emailInput.value.trim().toLowerCase();
    const phone = phoneInput.value.trim();
    const password = passwordInput.value;
    const phoneDigits = phone.replace(/\D/g, "");

    let firstInvalid = null;
    const checks = [
      [nameInput, name.length >= 2 ? "" : "Укажите ваше имя"],
      [emailInput, emailPattern.test(email) ? "" : "Введите корректный email"],
      [
        phoneInput,
        phoneDigits.length === 10 || phoneDigits.length === 11
          ? ""
          : "Введите телефон в формате +7 (900) 000-00-00"
      ],
      [passwordInput, password.length >= 6 ? "" : "Пароль должен содержать минимум 6 символов"]
    ];

    checks.forEach(([input, message]) => {
      checkField(input, message);
      if (message && !firstInvalid) firstInvalid = input;
    });

    if (firstInvalid) {
      firstInvalid.focus();
      return;
    }

    submitButton.disabled = true;

    try {
      const data = await API.register({ name, email, phone, password });
      API.setSession(data.user);
      App.toast("Аккаунт создан. Добро пожаловать!");
      redirectAfterAuth();
    } catch (error) {
      console.error(error);
      showAlert(registerError, apiErrorMessage(error));
      if (error.status === 409) {
        setError(emailInput, "Аккаунт с таким email уже существует");
      }
      submitButton.disabled = false;
    }
  });
})();
