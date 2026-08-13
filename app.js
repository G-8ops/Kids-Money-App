"use strict";

const STORAGE_KEY = "kids-ledger-pwa-v2";
const STARTING_BALANCE = 0;
let records = loadRecords();

const $ = (selector) => document.querySelector(selector);
const balanceEl = $("#balance");
const pointsEl = $("#points");
const starGridEl = $("#starGrid");
const redeemButton = $("#redeemButton");
const historyEl = $("#history");
const emptyStateEl = $("#emptyState");

function loadRecords() {
  try {
    const saved = JSON.parse(localStorage.getItem(STORAGE_KEY));
    return Array.isArray(saved) ? saved : [createRecord("initial", "設定初始存款", 2636)];
  } catch {
    // 保留原始設計的初始存款；第一次開啟後可直接開始記帳。
    return [createRecord("initial", "設定初始存款", 2636)];
  }
}

function saveRecords() {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(records));
}

function createRecord(type, description, moneyChange = 0, pointsChange = 0) {
  return { id: crypto.randomUUID ? crypto.randomUUID() : `${Date.now()}-${Math.random()}`, type, description, moneyChange, pointsChange, createdAt: new Date().toISOString() };
}

function totals() {
  const result = records.reduce((total, record) => ({ money: total.money + record.moneyChange, points: total.points + record.pointsChange }), { money: STARTING_BALANCE, points: 0 });
  return { ...result, points: Math.max(0, result.points) };
}

function formatDate(iso) {
  return new Intl.DateTimeFormat("zh-TW", { dateStyle: "short", timeStyle: "short" }).format(new Date(iso));
}

function addRecord(record) {
  records.unshift(record);
  saveRecords();
  render();
}

function render() {
  const { money, points } = totals();
  balanceEl.textContent = money;
  pointsEl.textContent = `${points} 顆`;
  starGridEl.replaceChildren(...Array.from({ length: 10 }, (_, index) => {
    const star = document.createElement("span");
    star.className = `star${index < Math.min(points, 10) ? " earned" : ""}`;
    star.textContent = "★";
    star.setAttribute("aria-hidden", "true");
    return star;
  }));
  redeemButton.disabled = points < 10;
  redeemButton.textContent = points >= 10 ? "兌換 20 元零用錢" : `還差 ${10 - points} 顆可換 20 元`;

  historyEl.replaceChildren();
  emptyStateEl.hidden = records.length > 0;
  records.slice(0, 30).forEach((record) => {
    const item = $("#recordTemplate").content.firstElementChild.cloneNode(true);
    item.classList.add(record.type);
    item.querySelector(".record-description").textContent = record.description;
    item.querySelector("time").textContent = formatDate(record.createdAt);
    const amount = item.querySelector(".record-amount");
    if (record.moneyChange) {
      amount.textContent = `${record.moneyChange > 0 ? "+" : ""}${record.moneyChange} 元`;
      amount.classList.add(record.moneyChange > 0 ? "positive" : "negative");
    } else {
      amount.textContent = `${record.pointsChange > 0 ? "+" : ""}${record.pointsChange} 顆`;
      amount.classList.add("point");
    }
    item.querySelector(".delete-button").addEventListener("click", () => {
      if (confirm(`確定刪除「${record.description}」？`)) {
        records = records.filter((entry) => entry.id !== record.id);
        saveRecords(); render();
      }
    });
    historyEl.append(item);
  });
}

$("#taskButton").addEventListener("click", () => addRecord(createRecord("task", "完成今日任務💪🏻🏆", 0, 3)));
redeemButton.addEventListener("click", () => {
  if (totals().points >= 10) addRecord(createRecord("redeem", "兌換 10 顆星星", 20, -10));
});
$("#spendForm").addEventListener("submit", (event) => {
  event.preventDefault();
  const amount = Number.parseInt($("#spendAmount").value, 10);
  if (!Number.isInteger(amount) || amount <= 0) return alert("請輸入大於 0 的整數金額。");
  if (amount > totals().money) return alert("存款不足，不能花超過目前的存款喔！");
  addRecord(createRecord("spend", $("#spendDescription").value.trim() || "花掉零用錢", -amount));
  event.target.reset();
});
$("#incomeForm").addEventListener("submit", (event) => {
  event.preventDefault();
  const amount = Number.parseInt($("#incomeAmount").value, 10);
  if (!Number.isInteger(amount) || amount <= 0) return alert("請輸入大於 0 的整數金額。");
  addRecord(createRecord("income", $("#incomeDescription").value.trim() || "存入零用錢", amount));
  event.target.reset();
});
$("#clearButton").addEventListener("click", () => {
  if (records.length && confirm("確定清除所有記帳資料？此操作無法復原。")) { records = []; saveRecords(); render(); }
});
const helpDialog = $("#helpDialog");
$("#helpButton").addEventListener("click", () => helpDialog.showModal());
$("[data-close-dialog]").addEventListener("click", () => helpDialog.close());
window.addEventListener("online", updateNetworkStatus);
window.addEventListener("offline", updateNetworkStatus);
function updateNetworkStatus() { $("#networkStatus").textContent = navigator.onLine ? "資料儲存在這台裝置" : "目前離線，仍可正常記帳"; }
if ("serviceWorker" in navigator) window.addEventListener("load", () => navigator.serviceWorker.register("service-worker.js"));
updateNetworkStatus(); render();
