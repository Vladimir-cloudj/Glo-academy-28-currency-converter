"use strict";

const currencySelect = document.getElementById("currency");
const amountInput = document.getElementById("amount");
const convertBtn = document.getElementById("convertBtn");
const resultDiv = document.getElementById("result");
const loadingDiv = document.getElementById("loading");
const errorDiv = document.getElementById("error");

let exchangeRates = {
  USD: 0,
  EUR: 0,
};

const fetchExchangeRates = async () => {
  showLoading();

  try {
    const response = await fetch("https://open.er-api.com/v6/latest/RUB");

    if (!response.ok) {
      throw new Error(`HTTP error! Status: ${response.status}`);
    }

    const data = await response.json();

    if (data.rates && data.rates.USD && data.rates.EUR) {
      exchangeRates.USD = data.rates.USD;
      exchangeRates.EUR = data.rates.EUR;
      hideLoading();
      console.log("Курсы загружены:", exchangeRates);
    } else {
      throw new Error("Неверный формат данных от API");
    }
  } catch (error) {
    hideLoading();
    showError(`Ошибка загрузки курсов: ${error.message}`);
    console.error("Ошибка:", error);
  }
};

const convertCurrency = () => {
  const amount = parseFloat(amountInput.value);
  const currency = currencySelect.value;
  const direction = document.querySelector(
    'input[name="direction"]:checked',
  ).value;

  if (isNaN(amount) || amount <= 0) {
    showError("Пожалуйста, введите корректную сумму");
    return;
  }

  const rate = exchangeRates[currency];

  if (!rate || rate === 0) {
    showError("Курс валюты недоступен. Попробуйте позже.");
    return;
  }

  let result;
  let resultText;

  if (direction === "toRub") {
    const rateToRub = 1 / rate;
    result = amount * rateToRub;
    resultText = `${amount.toFixed(2)} ${currency} = ${result.toFixed(2)} ₽`;
  } else {
    result = amount * rate;
    resultText = `${amount.toFixed(2)} ₽ = ${result.toFixed(2)} ${currency}`;
  }

  showResult(resultText);
};

const showResult = (text) => {
  errorDiv.classList.add("hidden");
  resultDiv.classList.remove("hidden");
  resultDiv.innerHTML = `<strong>${text}</strong>`;
};

const showError = (message) => {
  resultDiv.classList.add("hidden");
  errorDiv.classList.remove("hidden");
  errorDiv.textContent = `${message}`;
};

const showLoading = () => {
  loadingDiv.classList.remove("hidden");
  convertBtn.disabled = true;
};

const hideLoading = () => {
  loadingDiv.classList.add("hidden");
  convertBtn.disabled = false;
};

const init = async () => {
  await fetchExchangeRates();

  convertBtn.addEventListener("click", convertCurrency);

  amountInput.addEventListener("keypress", (e) => {
    if (e.key === "Enter") {
      convertCurrency();
    }
  });

  currencySelect.addEventListener("change", () => {
    resultDiv.classList.add("hidden");
    errorDiv.classList.add("hidden");
  });

  amountInput.addEventListener("input", () => {
    resultDiv.classList.add("hidden");
    errorDiv.classList.add("hidden");
  });
};

document.addEventListener("DOMContentLoaded", init);
