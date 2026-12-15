/* DOM interactions for the portfolio */
"use strict";

document.addEventListener("DOMContentLoaded", () => {
  const workGrid = document.querySelector("#workGrid");
  const searchInput = document.querySelector("#workSearch");
  const filterButtons = document.querySelectorAll(".filter-btn");
  const emptyState = document.querySelector("#emptyState");
  const addForm = document.querySelector("#addWorkForm");
  const addMessage = document.querySelector("#addMessage");
  const contactForm = document.querySelector("#contactForm");
  const contactMessage = document.querySelector("#contactMessage");
  const submitButton = contactForm.querySelector(".submit-btn");
  const table = document.querySelector("#portfolioTable");
  let activeFilter = "all";

  const categoryNames = { oil: "Живопись маслом", wear: "Роспись одежды", clay: "Лепка из глины" };
  const artClasses = { oil: "art-one", wear: "art-two", clay: "art-three" };
  const artSymbols = { oil: "✿", wear: "❀", clay: "◡" };

  function updateGallery() {
    const query = searchInput.value.trim().toLocaleLowerCase("ru");
    let visible = 0;
    workGrid.querySelectorAll(".work-card").forEach((card) => {
      const matchesCategory = activeFilter === "all" || card.dataset.category === activeFilter;
      const matchesSearch = card.dataset.title.toLocaleLowerCase("ru").includes(query);
      const show = matchesCategory && matchesSearch;
      card.hidden = !show;
      if (show) visible += 1;
    });
    emptyState.hidden = visible !== 0;
  }

  filterButtons.forEach((button) => {
    button.addEventListener("click", () => {
      activeFilter = button.dataset.filter;
      filterButtons.forEach((item) => item.classList.toggle("is-active", item === button));
      updateGallery();
    });
  });
  searchInput.addEventListener("input", updateGallery);

  addForm.addEventListener("submit", (event) => {
    event.preventDefault();
    const data = new FormData(addForm);
    const title = String(data.get("title")).trim();
    const description = String(data.get("description")).trim();
    const category = String(data.get("category"));
    if (title.length < 2 || description.length < 5) {
      addMessage.textContent = "Проверьте название и описание: заполните поля подробнее.";
      addMessage.classList.add("message-error");
      return;
    }
    const card = document.createElement("article");
    card.classList.add("work-card");
    card.dataset.category = category;
    card.dataset.title = title;
    const art = document.createElement("div");
    art.classList.add("art-art", artClasses[category]);
    const symbol = document.createElement("span");
    symbol.textContent = artSymbols[category];
    art.append(symbol);
    const info = document.createElement("div");
    info.classList.add("work-info");
    const type = document.createElement("span");
    type.classList.add("work-type");
    type.textContent = categoryNames[category];
    const heading = document.createElement("h3");
    heading.textContent = title;
    const paragraph = document.createElement("p");
    paragraph.textContent = description;
    const removeButton = document.createElement("button");
    removeButton.classList.add("remove-card");
    removeButton.type = "button";
    removeButton.setAttribute("aria-label", `Удалить работу ${title}`);
    removeButton.textContent = "×";
    removeButton.addEventListener("click", (removeEvent) => {
      removeEvent.stopPropagation();
      card.remove();
      updateGallery();
    });
    info.append(type, heading, paragraph);
    card.append(art, info, removeButton);
    workGrid.append(card);
    addForm.reset();
    addMessage.textContent = `Карточка «${title}» добавлена. Удалить её можно кнопкой × на карточке.`;
    addMessage.classList.remove("message-error");
    activeFilter = "all";
    filterButtons.forEach((item) => item.classList.toggle("is-active", item.dataset.filter === "all"));
    searchInput.value = "";
    updateGallery();
  });

  // Table: row selection, visibility switch and sorting.
  table.querySelector("tbody").addEventListener("click", (event) => {
    const row = event.target.closest("tr");
    if (!row) return;
    if (event.target.closest(".visibility-btn")) {
      const button = event.target.closest(".visibility-btn");
      const hidden = row.classList.toggle("is-hidden");
      button.textContent = hidden ? "Скрыт" : "Показан";
      document.querySelector("#tableHint").textContent = hidden ? "Направление отмечено как скрытое." : "Направление снова показано.";
      return;
    }
    row.classList.toggle("is-selected");
    document.querySelector("#tableHint").textContent = row.classList.contains("is-selected") ? "Строка выделена." : "Выделение снято.";
  });
  table.querySelectorAll("thead th[data-sort]").forEach((heading) => {
    heading.addEventListener("click", () => {
      const index = heading.cellIndex;
      const body = table.querySelector("tbody");
      const rows = [...body.querySelectorAll("tr")];
      rows.sort((a, b) => {
        const first = a.cells[index]?.textContent.trim() || "";
        const second = b.cells[index]?.textContent.trim() || "";
        return first.localeCompare(second, "ru");
      });
      rows.forEach((row) => body.append(row));
    });
  });
  document.querySelector("#rowCount").textContent = table.querySelectorAll("tbody tr").length;

  // Contact form validation: enable only when all required controls are valid.
  function validateContact() {
    const valid = contactForm.checkValidity();
    submitButton.disabled = !valid;
    return valid;
  }
  contactForm.addEventListener("input", validateContact);
  contactForm.addEventListener("change", validateContact);
  contactForm.addEventListener("submit", (event) => {
    event.preventDefault();
    if (!validateContact()) {
      contactMessage.textContent = "Пожалуйста, проверьте заполнение всех обязательных полей.";
      contactMessage.classList.add("message-error");
      return;
    }
    const email = contactForm.elements.email.value.trim();
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      contactMessage.textContent = "Введите корректный адрес электронной почты.";
      contactMessage.classList.add("message-error");
      return;
    }
    contactMessage.textContent = "Спасибо! Форма заполнена корректно. Для реальной отправки подключите сервис форм.";
    contactMessage.classList.remove("message-error");
    contactForm.reset();
    validateContact();
  });

  document.querySelector("#themeToggle").addEventListener("click", () => {
    document.body.classList.toggle("dark-theme");
    const dark = document.body.classList.contains("dark-theme");
    document.querySelector("#themeToggle").textContent = dark ? "Светлая тема" : "Сменить тему";
  });
  const menuToggle = document.querySelector(".menu-toggle");
  menuToggle.addEventListener("click", () => {
    const nav = document.querySelector(".main-nav");
    const opened = nav.classList.toggle("is-open");
    menuToggle.setAttribute("aria-expanded", String(opened));
  });
  document.querySelectorAll(".main-nav a").forEach((link) => link.addEventListener("click", () => {
    document.querySelector(".main-nav").classList.remove("is-open");
    menuToggle.setAttribute("aria-expanded", "false");
  }));
  document.querySelector("#year").textContent = new Date().getFullYear();
  validateContact();
});
