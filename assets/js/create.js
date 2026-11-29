/* Добавление объявления: загрузка фото, проверка полей, сохранение */

(() => {
  const form = document.getElementById("create-form");
  const session = Store.getSession();
  const notice = document.getElementById("form-notice");
  const noticeText = document.getElementById("form-notice-text");

  const nameInput = document.getElementById("seller-name");
  const phoneInput = document.getElementById("phone");
  const cityInput = document.getElementById("city");
  const priceInput = document.getElementById("price");
  const description = document.getElementById("description");
  const counter = document.getElementById("desc-counter");
  const submitButton = document.getElementById("submit-btn");

  const photoInput = document.getElementById("photo");
  const uploadZone = document.getElementById("upload-zone");
  const uploadDrop = document.getElementById("upload-drop");
  const uploadPreview = document.getElementById("upload-preview");
  const previewImage = document.getElementById("preview-img");
  const removePhoto = document.getElementById("upload-remove");
  const photoError = document.getElementById("err-photo");

  let photoFile = null;
  let previewUrl = null;
  let submitting = false;

  /* Подставляем данные авторизованного пользователя */
  if (session) {
    nameInput.value = session.name || "";
    phoneInput.value = session.contact || "";
    if (session.city) {
      const option = Array.from(cityInput.options).find(
        (item) => item.value === session.city
      );
      if (option) cityInput.value = session.city;
    }

    notice.classList.add("is-signed");
    const link = notice.querySelector("a");
    if (link) link.hidden = true;
    noticeText.innerHTML = `Вы вошли как <strong>${App.escapeHtml(session.name)}</strong>. Контактные данные можно изменить.`;
  }

  /* Счётчик символов описания */
  function updateCounter() {
    counter.textContent = `${description.value.length} / 1000`;
  }
  description.addEventListener("input", updateCounter);
  updateCounter();

  /* ----- Фотография ----- */
  const MAX_PHOTO_SIZE = 5 * 1024 * 1024;
  const ALLOWED_TYPES = ["image/jpeg", "image/png", "image/webp"];

  function setPhotoError(message) {
    photoError.textContent = message || "";
    photoError.hidden = !message;
    uploadZone.classList.toggle("has-error", Boolean(message));
  }

  function showPreview(file) {
    photoFile = file;
    setPhotoError("");

    if (previewUrl) URL.revokeObjectURL(previewUrl);
    previewUrl = URL.createObjectURL(file);

    previewImage.src = previewUrl;
    previewImage.alt = `Предпросмотр фото: ${file.name}`;
    uploadPreview.hidden = false;
    uploadDrop.hidden = true;
    uploadZone.classList.add("has-image");
  }

  function clearPreview() {
    photoFile = null;
    if (previewUrl) URL.revokeObjectURL(previewUrl);
    previewUrl = null;
    previewImage.removeAttribute("src");
    uploadPreview.hidden = true;
    uploadDrop.hidden = false;
    uploadZone.classList.remove("has-image");
    photoInput.value = "";
    setPhotoError("");
  }

  function handleFile(file) {
    if (!file) return;

    if (!ALLOWED_TYPES.includes(file.type)) {
      setPhotoError("Подойдёт только JPG, PNG или WebP.");
      photoInput.value = "";
      return;
    }

    if (file.size > MAX_PHOTO_SIZE) {
      setPhotoError("Файл больше 5 МБ. Выберите другое фото.");
      photoInput.value = "";
      return;
    }

    showPreview(file);
  }

  photoInput.addEventListener("change", () => {
    handleFile(photoInput.files[0]);
  });

  removePhoto.addEventListener("click", (event) => {
    event.preventDefault();
    event.stopPropagation();
    clearPreview();
    photoInput.focus();
  });

  ["dragenter", "dragover"].forEach((eventName) => {
    uploadZone.addEventListener(eventName, (event) => {
      event.preventDefault();
      uploadZone.classList.add("is-dragging");
    });
  });

  ["dragleave", "drop"].forEach((eventName) => {
    uploadZone.addEventListener(eventName, (event) => {
      event.preventDefault();
      uploadZone.classList.remove("is-dragging");
    });
  });

  uploadZone.addEventListener("drop", (event) => {
    const file = event.dataTransfer.files[0];
    handleFile(file);
  });

  /* Сжимаем фото перед сохранением, чтобы оно поместилось в localStorage */
  function compressImage(file) {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();

      reader.onload = () => {
        const image = new Image();

        image.onload = () => {
          const maxSide = 1200;
          const scale = Math.min(1, maxSide / Math.max(image.width, image.height));
          const canvas = document.createElement("canvas");
          canvas.width = Math.max(1, Math.round(image.width * scale));
          canvas.height = Math.max(1, Math.round(image.height * scale));

          const context = canvas.getContext("2d");
          context.fillStyle = "#ffffff";
          context.fillRect(0, 0, canvas.width, canvas.height);
          context.drawImage(image, 0, 0, canvas.width, canvas.height);
          resolve(canvas.toDataURL("image/jpeg", 0.82));
        };

        image.onerror = () => reject(new Error("Не удалось прочитать изображение"));
        image.src = reader.result;
      };

      reader.onerror = () => reject(new Error("Не удалось прочитать файл"));
      reader.readAsDataURL(file);
    });
  }

  /* ----- Проверка полей ----- */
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

  function validateForm() {
    let firstInvalid = null;

    const title = document.getElementById("title");
    const category = document.getElementById("category");
    const phoneDigits = phoneInput.value.replace(/\D/g, "");
    const price = Number(priceInput.value);

    const checks = [
      [title, title.value.trim().length >= 5 ? "" : "Введите заголовок минимум из 5 символов"],
      [category, category.value ? "" : "Выберите категорию"],
      [
        priceInput,
        !priceInput.value
          ? "Укажите цену"
          : !Number.isFinite(price) || price <= 0
            ? "Цена должна быть больше 0"
            : price > 10000000
              ? "Максимальная цена — 10 000 000 ₽"
              : ""
      ],
      [
        description,
        description.value.trim().length >= 20 ? "" : "Опишите товар: минимум 20 символов"
      ],
      [nameInput, nameInput.value.trim().length >= 2 ? "" : "Укажите ваше имя"],
      [
        phoneInput,
        phoneDigits.length === 10 || phoneDigits.length === 11
          ? ""
          : "Введите телефон в формате +7 (900) 000-00-00"
      ],
      [cityInput, cityInput.value ? "" : "Выберите город"]
    ];

    checks.forEach(([input, message]) => {
      const valid = checkField(input, message);
      if (!valid && !firstInvalid) firstInvalid = input;
    });

    if (firstInvalid) {
      firstInvalid.focus();
      firstInvalid.scrollIntoView({
        behavior: window.matchMedia("(prefers-reduced-motion: reduce)").matches
          ? "auto"
          : "smooth",
        block: "center"
      });
      App.toast("Проверьте выделенные поля", "error");
      return false;
    }

    return true;
  }

  form.addEventListener("input", (event) => {
    if (event.target.matches("input, textarea, select")) clearError(event.target);
  });

  form.addEventListener("change", (event) => {
    if (event.target.matches("input, textarea, select")) clearError(event.target);
  });

  /* ----- Публикация ----- */
  form.addEventListener("submit", async (event) => {
    event.preventDefault();
    if (submitting) return;
    if (!validateForm()) return;

    submitting = true;
    const originalText = submitButton.innerHTML;
    submitButton.disabled = true;
    submitButton.textContent = "Публикуем…";

    try {
      const title = document.getElementById("title").value.trim();
      const categoryId = Number(document.getElementById("category").value);
      const price = Math.round(Number(priceInput.value));
      const name = nameInput.value.trim();
      const phone = phoneInput.value.trim();
      const city = cityInput.value;
      const image = photoFile
        ? await compressImage(photoFile)
        : "assets/img/placeholder.svg";

      let userId;

      if (session) {
        userId = session.id;
      } else {
        /* Гость получает запись в users, чтобы сохранить связь ads.user_id */
        const existingUser = Store.getUsers().find(
          (user) => user.name === name && user.contact === phone
        );

        if (existingUser) {
          userId = existingUser.id;
        } else {
          const newUser = {
            id: Store.nextUserId(),
            name,
            email: "",
            password: "",
            contact: phone,
            city
          };
          if (!Store.saveUser(newUser)) {
            throw new Error("Не удалось сохранить данные продавца");
          }
          userId = newUser.id;
        }
      }

      const ad = {
        id: Store.nextAdId(),
        user_id: userId,
        category_id: categoryId,
        title,
        price,
        status: "active",
        description: description.value.trim(),
        image,
        city,
        created_at: new Date().toISOString(),
        seller_name: name,
        contact: phone
      };

      const saved = Store.saveAd(ad);
      if (!saved) throw new Error("Не удалось сохранить объявление");

      App.toast("Объявление опубликовано");
      window.setTimeout(() => {
        window.location.href = `ad.html?id=${ad.id}`;
      }, 700);
    } catch (error) {
      console.error(error);
      App.toast(
        "Не удалось сохранить объявление. Возможно, закончилось место в браузере.",
        "error"
      );
      submitting = false;
      submitButton.disabled = false;
      submitButton.innerHTML = originalText;
    }
  });
})();
