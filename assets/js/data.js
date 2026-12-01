/* Работа с сервером и текущей сессией пользователя */

const API = {
  async request(url, options = {}) {
    const headers = { ...(options.headers || {}) };
    if (options.body) headers["Content-Type"] = "application/json";

    const response = await fetch(url, { ...options, headers });
    let data = null;

    try {
      data = await response.json();
    } catch (error) {
      data = null;
    }

    if (!response.ok) {
      const requestError = new Error(
        data && data.error ? data.error : "Ошибка запроса"
      );
      requestError.status = response.status;
      throw requestError;
    }

    return data;
  },

  getCategories() {
    return this.request("/api/categories");
  },

  getAds() {
    return this.request("/api/ads");
  },

  getAd(id) {
    return this.request(`/api/ads/${encodeURIComponent(id)}`);
  },

  createAd(ad) {
    return this.request("/api/ads", {
      method: "POST",
      body: JSON.stringify(ad)
    });
  },

  login(email, password) {
    return this.request("/api/login", {
      method: "POST",
      body: JSON.stringify({ email, password })
    });
  },

  register(user) {
    return this.request("/api/register", {
      method: "POST",
      body: JSON.stringify(user)
    });
  },

  getSession() {
    try {
      return JSON.parse(localStorage.getItem("tolkuchka_session"));
    } catch (error) {
      return null;
    }
  },

  setSession(user) {
    localStorage.setItem("tolkuchka_session", JSON.stringify(user));
  },

  clearSession() {
    localStorage.removeItem("tolkuchka_session");
  }
};
