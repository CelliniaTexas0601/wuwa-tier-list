const STORAGE_KEY = "wuwa-female-tier-v1";
const TIER_IDS = ["wife", "love", "like", "feel", "none"];

const ELEMENT_COLOR = {
  衍射: "#e2b340",
  湮灭: "#c45ad0",
  气动: "#3aaa6a",
  冷凝: "#4aa6d6",
  热熔: "#e15b4a",
  导电: "#8b64d6",
  多属性: "#8a8178",
};

const chart = document.getElementById("chart");
const pool = document.getElementById("pool");
const hint = document.getElementById("hint");
const statusEl = document.getElementById("status");
const search = document.getElementById("search");
const loading = document.getElementById("loading");
const noMatch = document.getElementById("no-match");
const resetBtn = document.getElementById("reset");
const exportBtn = document.getElementById("export");

let selectedId = null;
let suppressClick = false;

function zoneList(id) {
  return document.querySelector(`.drop[data-zone="${id}"]`);
}

function cardElement(id) {
  return document.querySelector(`.card[data-id="${id}"]`);
}

function readSaved() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return {};
    const data = JSON.parse(raw);
    return data && typeof data.placement === "object" && data.placement ? data.placement : {};
  } catch {
    return {};
  }
}

function persist() {
  const placement = {};
  for (const id of TIER_IDS) {
    placement[id] = [...zoneList(id).querySelectorAll(".card")].map((card) => card.dataset.id);
  }
  localStorage.setItem(STORAGE_KEY, JSON.stringify({ placement }));
}

function sortPool() {
  const cards = [...pool.querySelectorAll(".card")];
  cards.sort((a, b) => a.dataset.name.localeCompare(b.dataset.name, "zh-CN"));
  for (const card of cards) pool.appendChild(card);
}

function updateCounts() {
  for (const id of TIER_IDS) {
    const count = zoneList(id).querySelectorAll(".card").length;
    document.querySelector(`[data-count="${id}"]`).textContent = String(count);
  }
  document.getElementById("pool-count").textContent = String(pool.querySelectorAll(".card").length);
}

function paintSelection() {
  document.body.classList.toggle("has-selection", Boolean(selectedId));
  for (const card of document.querySelectorAll(".card")) {
    card.classList.toggle("selected", card.dataset.id === selectedId);
  }
  if (!selectedId) {
    hint.textContent = "拖拽卡片调整层级。触屏可先点选角色，再点目标分层；点「角色池」可放回。";
    return;
  }
  const card = cardElement(selectedId);
  const name = card ? card.dataset.name : "";
  hint.textContent = `已选中「${name}」。点一个分层放入，或再点一次取消。`;
}

function clearSelection() {
  selectedId = null;
  paintSelection();
}

function moveCard(id, dest) {
  const card = cardElement(id);
  if (!card) return;
  if (dest === "pool") {
    pool.appendChild(card);
    sortPool();
  } else {
    const list = zoneList(dest);
    if (!list || card.parentElement === list) {
      clearSelection();
      return;
    }
    list.appendChild(card);
  }
  clearSelection();
  persist();
  updateCounts();
  applyFilter();
}

function applyFilter() {
  const query = search.value.trim();
  let shown = 0;
  for (const card of pool.querySelectorAll(".card")) {
    const match = !query || card.dataset.name.includes(query);
    card.classList.toggle("is-hidden", !match);
    if (match) shown += 1;
  }
  const placed = query
    ? [...document.querySelectorAll(".drop .card")].filter((card) => card.dataset.name.includes(query))
    : [];
  if (!query || shown > 0) {
    noMatch.hidden = true;
    return;
  }
  noMatch.hidden = false;
  noMatch.textContent = placed.length
    ? `「${placed.map((card) => card.dataset.name).join("、")}」已经在分层里`
    : "没有找到这个角色";
}

function createCard(character) {
  const card = document.createElement("div");
  card.className = "card";
  card.dataset.id = character.id;
  card.dataset.name = character.name;
  card.title = `${character.name} · ${character.element} · ${character.rarity}星`;
  card.style.setProperty("--el", ELEMENT_COLOR[character.element] || "#d9d0c6");

  const img = document.createElement("img");
  img.className = "avatar";
  img.src = character.avatar;
  img.alt = "";
  img.width = 256;
  img.height = 256;
  img.draggable = false;

  const name = document.createElement("span");
  name.className = "name";
  name.textContent = character.name;

  card.append(img, name);
  return card;
}

function render(list) {
  pool.replaceChildren();
  for (const character of list) pool.appendChild(createCard(character));
  sortPool();

  const saved = readSaved();
  const used = new Set();
  for (const tierId of TIER_IDS) {
    const ids = Array.isArray(saved[tierId]) ? saved[tierId] : [];
    const listEl = zoneList(tierId);
    for (const id of ids) {
      if (used.has(id)) continue;
      const card = cardElement(id);
      if (!card) continue;
      listEl.appendChild(card);
      used.add(id);
    }
  }
  updateCounts();
}

function sortableOptions() {
  return {
    group: "wuwa",
    animation: window.matchMedia("(prefers-reduced-motion: reduce)").matches ? 0 : 160,
    draggable: ".card",
    ghostClass: "card-ghost",
    chosenClass: "card-chosen",
    dragClass: "card-drag",
    forceFallback: true,
    fallbackOnBody: true,
    fallbackClass: "card-fallback",
    fallbackTolerance: 5,
    delay: 180,
    delayOnTouchOnly: true,
    touchStartThreshold: 8,
    emptyInsertThreshold: 28,
    scroll: true,
    bubbleScroll: true,
    onStart() {
      clearSelection();
    },
    onEnd(evt) {
      const moved = evt.from !== evt.to || evt.oldIndex !== evt.newIndex;
      if (moved) {
        // The drag's trailing click must not also select a card, but the flag
        // cannot stick around if the browser does not emit that click.
        suppressClick = true;
        window.setTimeout(() => {
          suppressClick = false;
        }, 0);
      }
      if (evt.to && evt.to.dataset.zone === "pool") sortPool();
      persist();
      updateCounts();
      applyFilter();
    },
  };
}

function initSortable() {
  for (const id of TIER_IDS) new Sortable(zoneList(id), sortableOptions());
  new Sortable(pool, sortableOptions());
}

function setStatus(message) {
  statusEl.textContent = message;
  if (!message) return;
  window.setTimeout(() => {
    if (statusEl.textContent === message) statusEl.textContent = "";
  }, 2600);
}

async function exportImage() {
  exportBtn.disabled = true;
  exportBtn.textContent = "导出中…";
  statusEl.textContent = "";
  const clone = chart.cloneNode(true);
  clone.classList.add("export-root");
  clone.querySelectorAll(".no-export").forEach((node) => node.remove());
  clone.querySelectorAll(".card").forEach((card) => card.classList.remove("selected"));
  const note = document.createElement("p");
  note.className = "export-note";
  note.textContent = "鸣潮女性共鸣者喜好分层";
  clone.appendChild(note);

  const holder = document.createElement("div");
  holder.className = "export-holder";
  holder.appendChild(clone);
  document.body.appendChild(holder);
  try {
    const url = await htmlToImage.toPng(clone, {
      pixelRatio: 2,
      backgroundColor: "#f3efe8",
      skipFonts: true,
      cacheBust: true,
    });
    const link = document.createElement("a");
    link.href = url;
    link.download = "鸣潮喜好分层.png";
    link.click();
    setStatus("图片已开始下载。");
  } catch (error) {
    console.error(error);
    setStatus("导出失败，请换个浏览器再试。");
  } finally {
    holder.remove();
    exportBtn.disabled = false;
    exportBtn.textContent = "导出图片";
  }
}

function resetAll() {
  if (!confirm("确定清空全部分层，并把角色放回角色池？")) return;
  localStorage.removeItem(STORAGE_KEY);
  for (const card of [...document.querySelectorAll(".card")]) pool.appendChild(card);
  sortPool();
  clearSelection();
  search.value = "";
  applyFilter();
  updateCounts();
  setStatus("已重置。");
}

document.addEventListener("click", (event) => {
  if (suppressClick) {
    suppressClick = false;
    return;
  }
  const card = event.target.closest(".card");
  if (card) {
    event.stopPropagation();
    selectedId = selectedId === card.dataset.id ? null : card.dataset.id;
    paintSelection();
    return;
  }
  const zone = event.target.closest("[data-zone]");
  if (zone && selectedId) {
    moveCard(selectedId, zone.dataset.zone);
    return;
  }
  if (selectedId && !event.target.closest("button, input, a")) clearSelection();
});

resetBtn.addEventListener("click", resetAll);
exportBtn.addEventListener("click", exportImage);
search.addEventListener("input", applyFilter);
document.addEventListener("keydown", (event) => {
  if (event.key === "Escape") clearSelection();
});

async function main() {
  try {
    const response = await fetch("data/characters.json");
    if (!response.ok) throw new Error(String(response.status));
    const data = await response.json();
    const list = Array.isArray(data.characters) ? data.characters : [];
    render(list);
    initSortable();
    loading.remove();
    paintSelection();
  } catch (error) {
    console.error(error);
    loading.textContent = "角色数据加载失败。";
  }
}

main();
