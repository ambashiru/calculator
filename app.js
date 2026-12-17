const expressionEl = document.querySelector("#expression");
const resultEl = document.querySelector("#result");
const keys = document.querySelector(".keys");

let expression = "";
let justEvaluated = false;

function formatNumber(value) {
  if (!Number.isFinite(value)) return "Error";
  return Number(value.toPrecision(12)).toString();
}

function getDisplayExpression() {
  return expression
    .replaceAll("*", " x ")
    .replaceAll("/", " / ")
    .replaceAll("+", " + ")
    .replaceAll("-", " - ");
}

function updateDisplay(value) {
  expressionEl.textContent = getDisplayExpression();
  resultEl.textContent = value ?? (expression || "0");
}

function appendValue(value) {
  if (justEvaluated) {
    expression = "";
    justEvaluated = false;
  }

  if (value === "." && expression.split(/[+\-*/]/).pop().includes(".")) return;
  if (/[+\-*/]/.test(value) && /[+\-*/]$/.test(expression)) {
    expression = expression.slice(0, -1) + value;
  } else {
    expression += value;
  }
  updateDisplay();
}

function calculate() {
  if (!expression) return;
  if (/[+\-*/.]$/.test(expression)) return;

  try {
    const result = Function(`"use strict"; return (${expression})`)();
    const formatted = formatNumber(result);
    expressionEl.textContent = `${getDisplayExpression()} =`;
    resultEl.textContent = formatted;
    expression = formatted === "Error" ? "" : formatted;
    justEvaluated = true;
  } catch {
    resultEl.textContent = "Error";
    expression = "";
  }
}

function clear() {
  expression = "";
  justEvaluated = false;
  updateDisplay("0");
}

function toggleSign() {
  if (!expression) return;
  const match = expression.match(/(-?\d*\.?\d+)$/);
  if (!match) return;
  const start = expression.length - match[0].length;
  const number = match[0];
  expression = expression.slice(0, start) + (number.startsWith("-") ? number.slice(1) : `-${number}`);
  updateDisplay();
}

function percent() {
  if (!expression) return;
  const match = expression.match(/(\d*\.?\d+)$/);
  if (!match) return;
  const start = expression.length - match[0].length;
  expression = expression.slice(0, start) + formatNumber(Number(match[0]) / 100);
  updateDisplay();
}

keys.addEventListener("click", (event) => {
  const button = event.target.closest("button");
  if (!button) return;

  document.querySelectorAll(".operator").forEach((key) => key.classList.remove("active"));

  if (button.dataset.value) {
    if (button.classList.contains("operator")) button.classList.add("active");
    appendValue(button.dataset.value);
  } else if (button.dataset.action === "clear") {
    clear();
  } else if (button.dataset.action === "equals") {
    calculate();
  } else if (button.dataset.action === "sign") {
    toggleSign();
  } else if (button.dataset.action === "percent") {
    percent();
  }
});

document.addEventListener("keydown", (event) => {
  if (/^[0-9.]$/.test(event.key)) appendValue(event.key);
  if (/^[+\-*/]$/.test(event.key)) appendValue(event.key);
  if (event.key === "Enter" || event.key === "=") calculate();
  if (event.key === "Escape" || event.key === "Backspace") {
    if (event.key === "Backspace") {
      expression = expression.slice(0, -1);
      updateDisplay();
    } else {
      clear();
    }
  }
});
