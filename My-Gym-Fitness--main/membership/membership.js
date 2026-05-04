"use strict";

/* =========================
   DATA
========================= */
const PLANS = {
  bronze: { name: "Bronze Plan", period: "Monthly", price: "3,500 DZD/mo" },
  silver: { name: "Silver Plan", period: "Quarterly", price: "9,000 DZD/qtr" },
  gold: { name: "Gold Plan", period: "Annual", price: "30,000 DZD/yr" },
};

/* =========================
   GLOBALS
========================= */
let form, inputs, miniCart, modal;

/* =========================
   INIT
========================= */
document.addEventListener("DOMContentLoaded", initApp);

function initApp() {
  injectUI();
  cacheDOM();
  bindEvents();
  restoreCart();
}

/* =========================
   CACHE DOM
========================= */
function cacheDOM() {
  form = document.querySelector("#register form");

  inputs = {
    name: document.getElementById("full-name"),
    email: document.getElementById("email"),
    phone: document.getElementById("phone"),
    dob: document.getElementById("dob"),
    terms: document.querySelector('input[name="terms"]'),
  };

  miniCart = {
    box: document.getElementById("mini-cart"),
    name: document.getElementById("cart-plan-name"),
    price: document.getElementById("cart-plan-price"),
    proceed: document.getElementById("cart-proceed-btn"),
    clear: document.getElementById("cart-clear-btn"),
  };

  modal = {
    box: document.getElementById("success-modal"),
    close: document.getElementById("modal-close-btn"),
    ok: document.getElementById("modal-ok-btn"),
  };
}

/* =========================
   EVENTS
========================= */
function bindEvents() {
  bindValidationEvents();
  bindFormSubmit();
  bindCartEvents();
  bindModalEvents();
  bindPlanButtons();
}

/* =========================
   VALIDATION EVENTS
========================= */
function bindValidationEvents() {
  inputs.name.addEventListener("blur", validateName);
  inputs.email.addEventListener("blur", validateEmail);
  inputs.phone.addEventListener("blur", validatePhone);
  inputs.dob.addEventListener("blur", validateDob);
  inputs.terms.addEventListener("change", validateTerms);
}

/* =========================
   FORM SUBMIT
========================= */
function bindFormSubmit() {
  form.addEventListener("submit", (e) => {
    e.preventDefault();

    if (!validateForm()) return;

    saveMember();
    resetForm();
    clearCart();
    openModal();
    showToast("Membership created successfully!");
  });
}

/* =========================
   TOAST
========================= */
function showToast(msg) {
  if (document.querySelector(".toast")) return;
  const toast = document.createElement("div");
  toast.className = "toast";
  toast.textContent = msg;
  document.body.appendChild(toast);
  toast.offsetHeight;
  toast.classList.add("show");
  setTimeout(() => {
    toast.classList.remove("show");

    setTimeout(() => {
      toast.remove();
    }, 300);
  }, 3000);
}

/* =========================
   CART EVENTS
========================= */
function bindCartEvents() {
  miniCart.proceed.addEventListener("click", scrollToForm);
  miniCart.clear.addEventListener("click", clearCart);
}

/* =========================
   MODAL EVENTS
========================= */
function bindModalEvents() {
  modal.close.addEventListener("click", closeModal);
  modal.ok.addEventListener("click", closeModal);

  modal.box.addEventListener("click", (e) => {
    if (e.target === modal.box) closeModal();
  });

  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape") closeModal();
  });
}

/* =========================
   PLAN BUTTONS
========================= */
function bindPlanButtons() {
  document.querySelectorAll(".select-plan-btn").forEach((btn) => {
    btn.addEventListener("click", () => selectPlan(btn.dataset.plan));
  });
}

/* =========================
   UI INJECTION
========================= */
function injectUI() {
  injectPlanButtons();
  injectMiniCart();
  injectModal();
}

function injectPlanButtons() {
  const cards = document.querySelectorAll("#plans article");
  const keys = Object.keys(PLANS);

  cards.forEach((card, i) => {
    const btn = createButton("Select Plan", "select-plan-btn");
    btn.dataset.plan = keys[i];
    card.appendChild(btn);
  });
}

function injectMiniCart() {
  const html = `
    <div id="mini-cart" class="mini-cart">
      <span id="cart-plan-name"></span>
      <span id="cart-plan-price"></span>
      <button id="cart-proceed-btn">Proceed</button>
      <button id="cart-clear-btn">Clear</button>
    </div>
  `;
  document.body.insertAdjacentHTML("beforeend", html);
}

function injectModal() {
  const html = `
    <div id="success-modal" class="modal-overlay">
      <div class="modal-box">
        <button id="modal-close-btn">&times;</button>
        <h3>Success!</h3>
        <p>Membership created.</p>
        <button id="modal-ok-btn">OK</button>
      </div>
    </div>
  `;
  document.body.insertAdjacentHTML("beforeend", html);
}

/* =========================
   PLAN LOGIC
========================= */
function selectPlan(plan) {
  sessionStorage.setItem("plan", plan);
  updateCart();
  highlightPlan(plan);
}

function clearCart() {
  sessionStorage.removeItem("plan");
  updateCart();
  removeHighlight();
}

function restoreCart() {
  updateCart();
}

function updateCart() {
  const plan = sessionStorage.getItem("plan");

  if (!plan || !PLANS[plan]) return hideCart();

  miniCart.name.textContent = PLANS[plan].name;
  miniCart.price.textContent = PLANS[plan].price;

  miniCart.box.classList.add("show");
}

function hideCart() {
  miniCart.box.classList.remove("show");
}

/* =========================
   PLAN UI
========================= */
function highlightPlan(plan) {
  document
    .querySelectorAll("#plans article")
    .forEach((el) => el.classList.remove("active"));

  const index = ["bronze", "silver", "gold"].indexOf(plan);
  const card = document.querySelectorAll("#plans article")[index];

  if (card) card.classList.add("active");
}

function removeHighlight() {
  document
    .querySelectorAll("#plans article")
    .forEach((el) => el.classList.remove("active"));
}

/* =========================
   FORM HELPERS
========================= */
function scrollToForm() {
  const plan = sessionStorage.getItem("plan");

  if (plan) {
    const radio = document.querySelector(`input[value="${plan}"]`);
    if (radio) radio.checked = true;
  }

  document.getElementById("register").scrollIntoView({ behavior: "smooth" });
}

function resetForm() {
  form.reset();
  clearAllBorders();
}

function clearAllBorders() {
  Object.values(inputs).forEach((el) => {
    if (el && el.style) el.style.borderColor = "";
  });
}

/* =========================
   VALIDATION
========================= */
function validateForm() {
  return (
    validateName() &&
    validateEmail() &&
    validatePhone() &&
    validateDob() &&
    validateTerms()
  );
}

function validateName() {
  const v = inputs.name.value.trim();
  return v.length >= 3
    ? success(inputs.name)
    : error(inputs.name, "Invalid name");
}

function validateEmail() {
  const v = inputs.email.value.trim();
  const ok = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v);
  return ok ? success(inputs.email) : error(inputs.email, "Invalid email");
}

function validatePhone() {
  const v = inputs.phone.value.trim().replace(/[\s\-\+]/g, "");
  const ok = /^\d{8,15}$/.test(v);
  return ok ? success(inputs.phone) : error(inputs.phone, "Invalid phone");
}

function validateDob() {
  const dob = new Date(inputs.dob.value);
  const age = getAge(dob);
  return age >= 16 ? success(inputs.dob) : error(inputs.dob, "Must be 16+");
}

function validateTerms() {
  return inputs.terms.checked ? true : error(inputs.terms, "Accept terms");
}

/* =========================
   AGE FIXED
========================= */
function getAge(dob) {
  const today = new Date();
  let age = today.getFullYear() - dob.getFullYear();

  const m = today.getMonth() - dob.getMonth();
  if (m < 0 || (m === 0 && today.getDate() < dob.getDate())) {
    age--;
  }

  return age;
}

/* =========================
   FEEDBACK
========================= */
function error(field, msg) {
  clear(field);
  field.style.borderColor = "red";
  showMsg(field, msg);
  return false;
}

function success(field) {
  clear(field);
  field.style.borderColor = "green";
  return true;
}

function clear(field) {
  const old = field.parentNode.querySelector(".error");
  if (old) old.remove();
}

function showMsg(field, msg) {
  const el = document.createElement("small");
  el.className = "error";
  el.textContent = msg;
  field.parentNode.appendChild(el);
}

/* =========================
   STORAGE
========================= */
function saveMember() {
  const list = JSON.parse(localStorage.getItem("members") || "[]");
  const plan = sessionStorage.getItem("plan");

  if (!plan) return;

  list.push({
    id: Date.now(),
    name: inputs.name.value.trim(),
    email: inputs.email.value.trim(),
    phone: inputs.phone.value.trim(),
    dob: inputs.dob.value,
    plan,
    createdAt: new Date().toISOString(),
  });

  localStorage.setItem("members", JSON.stringify(list));
}

/* =========================
   MODAL
========================= */
function openModal() {
  modal.box.classList.add("show");
}

function closeModal() {
  modal.box.classList.remove("show");
}

/* =========================
   UTIL
========================= */
function createButton(text, className) {
  const btn = document.createElement("button");
  btn.textContent = text;
  btn.className = className;
  return btn;
}
