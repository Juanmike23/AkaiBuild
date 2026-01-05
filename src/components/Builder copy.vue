<script setup>
import { ref, onMounted } from "vue";
import { db } from "../firebase";
import { doc, getDoc, setDoc } from "firebase/firestore";
import {
  PhXCircle,
  PhFilePlus,
  PhCheckCircle,
  PhPencilCircle,
  PhBackpack,
  PhBookOpen,
  PhSparkle,
} from "@phosphor-icons/vue";

import { computed } from "vue";
import Swal from "sweetalert2";

const toast = Swal.mixin({
  toast: true,
  position: "top-end",
  showConfirmButton: false,
  timer: 1800,
  timerProgressBar: true,
  background: "#111",
  color: "#fff",
});

// FIRESTORE DOC
const docRef = doc(db, "builderArray", "main");

// STATE
const items = ref([]);
const flashMap = ref({});
const lockedCategory = ref(null);
const deleteTarget = ref(null);
const searchQuery = ref("");

const showDeleteConfirm = ref(false);

const emblemCategories = ["slot1", "slot2", "slot3", "slot4"];
const visibleCategories = computed(() => {
  // 🔒 Small circles → only locked category
  if (lockedCategory.value) {
    return [lockedCategory.value];
  }

  // 🔓 Big circles → exclude emblem slots
  return Object.keys(categorized).filter(
    (cat) => !emblemCategories.includes(cat)
  );
});

// ===============================
// AUTO-IMPORT ALL IMAGES
// ===============================
const allImages = import.meta.glob("../assets/img/**/*.{png,jpg,jpeg,webp}", {
  eager: true,
});

const props = defineProps({
  onlyIndexes: {
    type: Array,
    default: null,
  },
  showDelete: {
    type: Boolean,
    default: true,
  },
  actionType: {
    type: String,
    default: "delete", // "delete" | "accept" | "switch"
  },
  actionLabel: {
    type: String,
    default: null, // 👈 optional UI text override
  },
  scrollHeight: {
    type: [String, Number],
    default: null,
  },
  showHeader: {
    type: Boolean,
    default: true,
  },
});

const actionConfig = computed(() => {
  switch (props.actionType) {
    case "accept":
      return {
        icon: PhCheckCircle,
        color: "#2ecc71",
        handler: (index) => emitAccept(index),
      };
    case "switch":
      return {
        icon: PhPencilCircle,
        color: "gray",
        handler: (index) => emitSwitch(index),
      };
    default:
      return {
        icon: PhXCircle,
        color: "#ff3c3c",
        handler: (index) => deleteRow(index),
      };
  }
});

const emit = defineEmits(["accept", "switch"]);

const emitAccept = (index) => {
  emit("accept", index);
};

const emitSwitch = (index) => {
  emit("switch", index);
};

const actionText = computed(() => {
  if (props.actionLabel) return props.actionLabel;

  switch (props.actionType) {
    case "switch":
      return "Switch";
    case "accept":
      return "Accept";
    default:
      return "Delete";
  }
});

const scrollListStyle = computed(() => {
  if (props.scrollHeight === null || props.scrollHeight === undefined) {
    return {}; // 👈 use CSS default
  }

  return {
    maxHeight:
      typeof props.scrollHeight === "number"
        ? `${props.scrollHeight}px`
        : props.scrollHeight,
  };
});

const resolveImage = (filename) => {
  if (!filename) return null;
  const entry = Object.entries(allImages).find(([key]) =>
    key.endsWith(filename)
  );
  return entry ? entry[1].default : null;
};

const getCategoryFromPath = (path) => {
  const p = path.split("/");
  return p[p.length - 2];
};

const categorized = {};
Object.entries(allImages).forEach(([path, mod]) => {
  const cat = getCategoryFromPath(path);
  if (!categorized[cat]) categorized[cat] = [];
  categorized[cat].push({
    filename: path.split("/").pop(),
    url: mod.default,
  });
});

const activeCategory = ref(Object.keys(categorized)[0]);

// ===============================
// FIRESTORE HELPERS
// ===============================
const convertRowToObject = (row) => {
  const obj = {};
  row.forEach((v, i) => (obj[i] = v));
  return obj;
};

const saveAll = async () => {
  const firestoreRows = items.value.map((row) => convertRowToObject(row));
  await setDoc(docRef, { items: firestoreRows }, { merge: true });
};

const loadItems = async () => {
  const snap = await getDoc(docRef);

  if (!snap.exists() || !Array.isArray(snap.data().items)) {
    items.value = [];
    return;
  }

  let allRows = snap.data().items.map((obj) => Object.values(obj));

  // 🔥 FILTER WHEN FAVORITES PROVIDED
  if (props.onlyIndexes && props.onlyIndexes.length) {
    allRows = props.onlyIndexes
      .filter((i) => i !== null)
      .map((i) => allRows[i])
      .filter(Boolean);
  }

  items.value = allRows;
};

const filteredItems = computed(() => {
  const rows = items.value.map((row, localIndex) => {
    const realIndex = props.onlyIndexes
      ? props.onlyIndexes.filter((i) => i !== null)[localIndex]
      : localIndex;

    return { row, localIndex, realIndex };
  });

  if (!searchQuery.value.trim()) return rows;

  const q = searchQuery.value.toLowerCase();
  return rows.filter(({ row }) => {
    const title = row[13]?.toLowerCase() || "";
    const desc = row[14]?.toLowerCase() || "";
    return title.includes(q) || desc.includes(q);
  });
});

// ===============================
// ROW OPERATIONS
// ===============================
const addRow = async () => {
  items.value.push(Array(15).fill(""));
  await saveAll();

  toast.fire({
    icon: "success",
    title: "Build added",
  });
};

const deleteRow = async (index) => {
  const result = await Swal.fire({
    title: "Delete this build?",
    text: "This action cannot be undone.",
    icon: "warning",
    showCancelButton: true,
    confirmButtonText: "Yes, delete it",
    cancelButtonText: "Cancel",
    confirmButtonColor: "#ff3c3c",
    cancelButtonColor: "#555",
    background: "#111",
    color: "#fff",
  });

  if (!result.isConfirmed) return;

  items.value.splice(index, 1);
  await saveAll();

  Swal.fire({
    title: "Deleted!",
    icon: "success",
    timer: 1200,
    showConfirmButton: false,
    background: "#111",
    color: "#fff",
  });
};

// ===============================
// PICKER
// ===============================
const pickerOpen = ref(false);
const selectedRow = ref(null);
const selectedCol = ref(null);

const openPicker = (row, col) => {
  selectedRow.value = row;
  selectedCol.value = col;

  if (col === 8) {
    lockedCategory.value = "slot1";
    activeCategory.value = "slot1";
  } else if (col === 9) {
    lockedCategory.value = "slot2";
    activeCategory.value = "slot2";
  } else if (col === 10) {
    lockedCategory.value = "slot3";
    activeCategory.value = "slot3";
  } else if (col === 11) {
    lockedCategory.value = "slot4"; // 🔥 THIS IS THE KEY
    activeCategory.value = "slot4";
  } else if (col === 12) {
    lockedCategory.value = "battlespell";
    activeCategory.value = "battlespell";
  } else {
    lockedCategory.value = null;
  }

  pickerOpen.value = true;
};

const chooseImage = async (filename) => {
  const row = selectedRow.value;
  const col = selectedCol.value;

  const rowArray = items.value[row];

  // Prevent duplicates → swap instead
  const existingIndex = rowArray.indexOf(filename);
  if (existingIndex !== -1 && existingIndex !== col) {
    const temp = rowArray[existingIndex];
    rowArray[existingIndex] = rowArray[col];
    rowArray[col] = temp;
  } else {
    rowArray[col] = filename;
  }

  const key = `${row}-${col}`;
  flashMap.value[key] = true;
  setTimeout(() => (flashMap.value[key] = false), 600);

  pickerOpen.value = false;
  await saveAll();
};

onMounted(loadItems);
</script>

<template>
  <div class="builder">
    <div class="header-row" v-if="props.showHeader">
      <!-- 🔍 SEARCH -->
      <input
        v-model="searchQuery"
        class="header-search"
        placeholder="Search build..."
      />

      <!-- ➕ ADD BUILD BUTTON -->
      <button class="add-build-btn" @click="addRow">
        <PhFilePlus size="18" weight="bold" />
        <span>Add Build</span>
      </button>
    </div>

    <!-- SCROLLABLE BUILD LIST -->
    <div class="scroll-list" :style="scrollListStyle">
      <div
        v-for="{ row, localIndex, realIndex } in filteredItems"
        :key="realIndex"
      >
        <!-- 🧙 BATTLE SPELL (index 11) -->
        <div class="row-container build-grid">
          <!-- BATTLE SPELL -->
          <div class="battle-spell-circle" @click="openPicker(localIndex, 12)">
            <div v-if="row[12]" class="tooltip">
              <img :src="resolveImage(row[12])" />
              <span class="tooltip-text">
                {{ row[12].replace(/\.[^/.]+$/, "").replace(/_/g, " ") }}
              </span>
            </div>
            <span v-else class="placeholder-icon big">
              <PhBookOpen size="32" weight="duotone" />
            </span>
          </div>

          <!-- TOP ROW: MAIN CIRCLES -->
          <div class="circle-row-wrapper main-circles">
            <div class="circle-row">
              <div
                v-for="(filename, colIndex) in row.slice(0, 8)"
                :key="colIndex"
                class="circle"
                @click="openPicker(localIndex, colIndex)"
              >
                <div v-if="filename" class="tooltip">
                  <img :src="resolveImage(filename)" class="circle-img" />
                  <span class="tooltip-text">
                    {{ filename.replace(/\.[^/.]+$/, "").replace(/_/g, " ") }}
                  </span>
                </div>

                <span v-else class="placeholder-icon">
                  <PhBackpack size="28" weight="duotone" />
                </span>
              </div>
            </div>
            <component
              v-if="props.showDelete"
              :is="actionConfig.icon"
              class="delete-icon"
              size="32"
              weight="bold"
              :style="{ color: actionConfig.color }"
              @click="actionConfig.handler(realIndex)"
            />
          </div>

          <!-- BOTTOM ROW -->
          <div class="small-row-with-desc mobile-desc">
            <div class="small-circles">
              <div
                v-for="(filename, idx) in row.slice(8, 12)"
                :key="idx"
                class="small-circle"
                @click="openPicker(localIndex, idx + 8)"
              >
                <div v-if="filename" class="tooltip">
                  <img :src="resolveImage(filename)" class="circle-img" />
                  <span class="tooltip-text">
                    {{ filename.replace(/\.[^/.]+$/, "").replace(/_/g, " ") }}
                  </span>
                </div>

                <span v-else class="placeholder-icon small">
                  <PhSparkle size="18" weight="duotone" />
                </span>
              </div>
            </div>

            <input
              class="title-input"
              v-model="items[localIndex][13]"
              @blur="saveAll"
            />

            <input
              class="desc-inline"
              v-model="items[localIndex][14]"
              @blur="saveAll"
            />
          </div>
        </div>
      </div>
    </div>

    <!-- PICKER -->
    <div v-if="pickerOpen" class="picker-modal">
      <div class="picker-container">
        <div class="modal-header-row">
          <div class="category-tabs" v-if="!lockedCategory">
            <div
              v-for="cat in visibleCategories"
              :key="cat"
              :class="['modal-tab', activeCategory === cat ? 'active' : '']"
              @click="activeCategory = cat"
            >
              {{ cat.toUpperCase() }}
            </div>
          </div>

          <PhXCircle
            class="delete-icon"
            size="32"
            weight="bold"
            @click="pickerOpen = false"
          />
        </div>

        <div class="picker-grid">
          <div
            v-for="img in categorized[activeCategory]"
            :key="img.filename"
            class="picker-item tooltip"
            @click="chooseImage(img.filename)"
          >
            <img :src="img.url" />
            <span class="tooltip-text">
              {{ img.filename.replace(/\.[^/.]+$/, "").replace(/_/g, " ") }}
            </span>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<style>
.builder {
  display: flex;
  flex-direction: column;
  align-items: center; /* ✅ horizontal centering */
  justify-content: flex-start;
}

/* Header */
.header-row {
  position: sticky;
  top: 0;
  z-index: 20;

  display: flex;
  align-items: center;
  gap: 10px;

  /* 🔒 FORCE ONE LINE */
  flex-wrap: nowrap;
  white-space: nowrap;
  overflow: hidden;
  justify-content: space-between; /* 🔥 THIS */

  background: linear-gradient(
    to bottom,
    rgba(0, 0, 0, 0.95),
    rgba(0, 0, 0, 0.85)
  );

  padding: 10px 6px;
  margin-bottom: 8px;

  backdrop-filter: blur(6px);
}

.header-search {
  flex: 0 0 200px;
  max-width: 200px;

  height: 34px;
  padding: 0 10px;

  background: rgba(255, 255, 255, 0.08);
  color: white;

  border: 1px solid rgba(255, 255, 255, 0.2);
  border-radius: 999px;

  font-size: 13px;
  outline: none;

  transition: 0.15s ease;
}

.header-search::placeholder {
  color: rgba(255, 255, 255, 0.6);
}

.header-search:focus {
  background: rgba(255, 255, 255, 0.12);
  border-color: #f5c451;
}

.title {
  margin: 0;
}

.add-icon {
  cursor: pointer;
  opacity: 0.85;
  transition: 0.15s ease;
}
.add-icon:hover {
  transform: scale(1.15);
  opacity: 1;
}

/* Scroll section */
.scroll-list {
  width: fit-content;

  max-width: 100%;
  margin-left: auto; /* ✅ center */
  margin-right: auto; /* ✅ center */
  overflow-y: auto;
  max-height: 500px;
  padding-right: 10px;

  /* smoother scrolling */
  scroll-behavior: smooth;
  -webkit-overflow-scrolling: touch;

  /* subtle snap feel */
  scroll-snap-type: y proximity;

  /* Firefox */
  scrollbar-width: thin;
  scrollbar-color: rgba(140, 140, 140, 0.5) transparent;

  /* ✅ PREVENT LAYOUT SHIFT */
  scrollbar-gutter: stable both-edges;
  /* 👇 hide scrollbar by default */
}
.scroll-list::-webkit-scrollbar {
  width: 8px;
}

.scroll-list::-webkit-scrollbar-thumb {
  background: rgba(140, 140, 140, 0);
  border-radius: 8px;
  transition: background 0.2s ease;
}

.scroll-list:hover::-webkit-scrollbar-thumb {
  background: rgba(140, 140, 140, 0.5);
}

.scroll-list {
  scrollbar-color: transparent transparent;
}

.scroll-list:hover {
  scrollbar-color: rgba(140, 140, 140, 0.5) transparent;
}

/* separator between build rows */
.row-container {
  position: relative;
  margin-bottom: 20px;

  background:
    /* inner grid pixels */ linear-gradient(
      90deg,
      rgba(255, 255, 255, 0.04) 1px,
      transparent 1px
    ),
    linear-gradient(0deg, rgba(255, 255, 255, 0.04) 1px, transparent 1px),
    /* base panel */ linear-gradient(180deg, #1a1f2b, #0f131c);
  background-size: 6px 6px, 6px 6px, 100% 100%;
  border: 2px solid #0a262e;
  box-shadow: 0 0 0 2px #0b0f18 inset, 0 0 18px rgba(79, 209, 255, 0.25);
  /* image-rendering: pixelated;   */
  padding: 12px 14px;

  border-radius: 14px; /* 🔥 FIX */
}

.row-container::after {
  content: "";
  position: absolute;
  left: 0;
  right: 0;
  bottom: 0;

  height: 2px;
  /* background: linear-gradient(
    to right,
    transparent,
    rgb(71, 71, 71),
    transparent
  ); */
}

.circle-row-wrapper {
  display: flex;
  align-items: center;
  gap: 16px;
}

/* The fixed 6 + gap + 2 layout */
.circle-row {
  display: grid;
  grid-template-columns:
    repeat(6, 90px)
    40px
    repeat(2, 90px);

  align-items: center;
}

/* The 7th circle must jump over the gap */
.circle-row > div:nth-child(7) {
  grid-column: 8;
}

/* Circle formatting */
.circle {
  width: 70px;
  height: 70px;
  background: #383838;
  border-radius: 50%;
  display: flex;
  justify-content: center;
  align-items: center;
  cursor: pointer;
  transition: box-shadow 0.2s ease, transform 0.2s ease;
}

.circle:hover {
  box-shadow: 0 0 18px rgba(120, 255, 80, 0.6);
}

.circle-img {
  width: 90%;
  height: 90%;
  object-fit: contain;
}

.placeholder {
  font-size: 32px;
  color: #777;
}
.placeholder-icon {
  display: flex;
  align-items: center;
  justify-content: center;
  color: #666;
  opacity: 0.85;
  transition: 0.15s ease;
}

.circle:hover .placeholder-icon,
.small-circle:hover .placeholder-icon,
.battle-spell-circle:hover .placeholder-icon {
  color: gray;
  opacity: 1;
  transform: scale(1.1);
}

/* Size tuning */
.placeholder-icon.big svg {
  width: 26px;
  height: 26px;
}

.placeholder-icon.small svg {
  width: 18px;
  height: 18px;
}

/* Delete icon */
.delete-icon {
  cursor: pointer;
  color: rgb(255, 60, 60);
  transition: 0.15s ease;
}
.delete-icon:hover {
  transform: scale(1.12);
  color: rgb(255, 20, 20);
}

/* Picker modal */
.picker-modal {
  position: fixed;
  inset: 0;
  backdrop-filter: blur(4px);
  background: rgba(0, 0, 0, 0.55);
  display: flex;
  justify-content: center;
  align-items: center;
  z-index: 2000;
}

.picker-container {
  width: 80%;
  max-height: 80%;
  padding: 20px;

  background: white;
  border-radius: 12px;

  display: flex;
  flex-direction: column;
}

/* Tabs header */
.modal-header-row {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 16px;
}

.category-tabs {
  display: flex;
  gap: 10px;
  overflow-x: auto;
  max-width: calc(100% - 70px);
}

.tab {
  background: #6a5555;
  padding: 6px 12px;
  border-radius: 6px;
  cursor: pointer;
  font-weight: 600;
  color: white;
  white-space: nowrap;
  transition: 0.15s;
}
.tab.disabled {
  opacity: 0.35;
  pointer-events: none;
}

.tab.active {
  background: #f5c451;
}

.close-icon {
  cursor: pointer;
  transition: 0.15s ease;
}
.close-icon:hover {
  transform: scale(1.12);
  opacity: 0.7;
}

/* Picker grid */
.picker-grid {
  flex: 1;
  padding-right: 10px;

  display: grid;
  grid-template-columns: repeat(auto-fill, 90px);
  gap: 12px;

  /* 🔥 SAME SCROLL UI */
  overflow-y: auto;
  scroll-behavior: smooth;
  -webkit-overflow-scrolling: touch;

  scrollbar-width: thin;
  scrollbar-color: rgba(140, 140, 140, 0.5) transparent;
}

.picker-item img {
  width: 100%;
  cursor: pointer;
}

/* Flash animation */
.flash {
  animation: flashGreen 0.6s ease-out;
}

@keyframes flashGreen {
  0% {
    box-shadow: 0 0 20px rgba(0, 255, 100, 0.8);
    background-color: rgba(0, 255, 120, 0.3);
    transform: scale(1.15);
  }
  50% {
    box-shadow: 0 0 10px rgba(0, 255, 100, 0.4);
  }
  100% {
    box-shadow: none;
    background-color: #cacaca;
    transform: scale(1);
  }
}

/* TITLE INPUT */
.title-input {
  background-color: #000000;
  color: white;
  width: 240px;
  /* flex: 1; */
  padding: 6px 10px;
  height: 40px;

  font-size: 16px;

  border-radius: 6px;
  border: 1px solid #2f2f2f;
}

/* DESCRIPTION INPUT */
.desc-input {
  background-color: #000000;
  color: white;
  width: 100%;
  margin-top: 10px;
  padding: 6px 10px;
  min-height: 60px;
  border-radius: 6px;
  border: 1px solid #2f2f2f;
}

.build-grid {
  display: grid;
  grid-template-columns: auto 1fr; /* 🔥 */
  grid-template-rows: auto auto auto;
  column-gap: 14px;
  /* row-gap: 8px; */
}
.battle-spell-circle {
  /* layout */
  grid-row: 1 / span 2;
  height: 100%;
  aspect-ratio: 1 / 1;

  /* 🔥 SAME VISUAL DNA AS .circle */
  background: #383838;
  border-radius: 50%;

  display: flex;
  align-items: center;
  justify-content: center;

  cursor: pointer;
  transition: box-shadow 0.2s ease, transform 0.2s ease;
}

.battle-spell-circle:hover {
  box-shadow: 0 0 18px rgba(120, 255, 80, 0.6);
}

.battle-spell-circle img {
  width: 100%;
  height: 100%;
  object-fit: contain;
}

/* SMALL CIRCLES */
.small-circle-row {
  display: flex;
  gap: 12px;
  margin-top: 8px;
}

.small-circle {
  width: 50px;
  height: 50px;
  background: #383838;
  border-radius: 50%;
  display: flex;
  justify-content: center;
  align-items: center;
  cursor: pointer;
}

.small-circles {
  display: flex;
  gap: 12px;
  align-items: center;
}

.small-circle-img {
  width: 90%;
  height: 90%;
  object-fit: contain;
}

.placeholder-sm {
  font-size: 20px;
  color: #777;
}
/* SMALL CIRCLES + DESCRIPTION IN ONE ROW */
.small-row-with-desc {
  display: flex;
  align-items: center;
  gap: 12px;

  margin-top: 10px;
}

/* Inline description field */
.desc-inline {
  /* flex: 1; */
  width: 300px;
  padding: 6px 10px;

  height: 40px;

  background-color: #000000; /* same as title */
  color: white; /* same as title */
  border: 1px solid #2f2f2f; /* same as title */

  border-radius: 6px;
  font-size: 14px;
}

.tooltip {
  position: relative;
  width: 100%;
  height: 100%;

  display: flex;
  align-items: center;
  justify-content: center;
}

.tooltip-text {
  position: absolute;
  top: 100%;
  left: 50%;
  transform: translateX(-50%);
  background: rgba(0, 0, 0, 0.7);
  color: #fff;
  padding: 4px 8px;
  border-radius: 6px;
  font-size: 12px;
  white-space: nowrap;
  opacity: 0;
  pointer-events: none;
  transition: opacity 0.15s ease, transform 0.15s ease;
  z-index: 99;
}

.tooltip:hover .tooltip-text {
  opacity: 1;
  transform: translateX(-50%) translateY(-4px);
}

.add-build-btn {
  display: flex;
  align-items: center;
  gap: 6px;

  height: 34px;
  padding: 0 12px;

  background: linear-gradient(to bottom, #9f9f9f, #9f9f9f);

  color: white;
  border: none;
  border-radius: 999px;

  font-size: 13px;
  font-weight: 600;

  cursor: pointer;
  white-space: nowrap;

  transition: transform 0.15s ease, box-shadow 0.15s ease;
}

.add-build-btn:hover {
  transform: translateY(-1px);
  box-shadow: 0 4px 12px rgba(58, 122, 254, 0.4);
  background: #f5c451;
}

.add-build-btn:active {
  transform: translateY(0);
  box-shadow: none;
}

/* =========================
   MODAL TABS (DESKTOP)
   ========================= */
.modal-tab {
  background: #6a5555;
  padding: 6px 14px;
  border-radius: 8px;

  font-size: 14px;
  font-weight: 600;
  color: white;

  cursor: pointer;
  white-space: nowrap;

  transition: background 0.15s ease, transform 0.15s ease;
}

.modal-tab:hover {
  background: #907979;
}

.modal-tab.active {
  background: #f5c451;
  color: #6a5555;
  font-weight: 800;
}

/* ===========================
   MOBILE RESPONSIVE (≤ 600px)
   KEEP 1 ROW (HORIZONTAL SCROLL)
   =========================== */
@media (max-width: 600px) {
  /* =========================
     MODAL TABS (MOBILE)
     ========================= */
  .modal-tab {
    font-size: 11px;
    padding: 4px 8px;
    border-radius: 6px;
  }

  /* =========================
     GRID FOUNDATION
     ========================= */
  .build-grid {
    display: grid;
    grid-template-columns: auto 1fr auto;
    grid-template-areas:
      "main   main   main"
      "spell  small  delete"
      "title  desc   desc";

    gap: 8px;
  }

  /* =========================
     GRID AREA MAPPING
     ========================= */
  .main-circles {
    grid-area: main;
  }
  .delete-icon {
    grid-area: delete;
    align-self: center;
  }
  .battle-spell-circle {
    grid-area: spell;
  }
  .small-circles {
    grid-area: small;
  }
  .title-input {
    grid-area: title;
  }
  .desc-inline {
    grid-area: desc;
  }

  /* =========================
     CRITICAL FIX
     ========================= */
  .small-row-with-desc {
    display: contents; /* 🔥 removes flex influence */
  }

  .delete-icon {
    justify-self: center;
    align-self: center;
    opacity: 0.85;
  }

  .delete-icon:active {
    transform: scale(0.9);
  }

  /* =========================
     MAIN CIRCLES (ROW 1)
     ========================= */
  .circle-row-wrapper {
    display: flex;
    gap: 6px;
  }

  .circle-row {
    display: flex;
    gap: 6px;
  }

  .circle {
    width: 32px;
    height: 32px;
    flex: 0 0 auto;
  }

  /* visual gap after 6th item */
  .circle-row > div:nth-child(6) {
    margin-right: 20px;
  }

  /* =========================
     SECOND ROW (SPELL + SMALL)
     ========================= */
  .battle-spell-circle {
    width: 32px;
    height: 32px;
    align-self: center;
  }

  .small-circles {
    display: flex;
    gap: 6px;
    align-items: center;
  }

  .small-circle {
    width: 36px;
    height: 36px;
    flex: 0 0 auto;
  }

  /* =========================
     TITLE & DESC (ROWS 3–4)
     ========================= */
  .title-input {
    width: 110px; /* compact title */
    flex-shrink: 0;
    font-size: 10px;
    height: 20px;
  }

  .desc-inline {
    width: 100%; /* fill remaining space */
    font-size: 10px;
    height: 20px;
  }

  /* =========================
     ROW CONTAINER
     ========================= */
  .row-container {
    padding-bottom: 10px;
    margin-bottom: 12px;
    overflow: visible;
  }

  .picker-grid {
    grid-template-columns: repeat(auto-fill, 56px);
    gap: 8px;
  }

  .picker-item img {
    width: 100%;
    height: auto;
  }
  .scroll-list {
    padding: 0px 0px;
    overflow-x: hidden; /* 🔥 critical */
  }

  .row-container {
    border: 0px;
    box-shadow: 0 0 0 1px #0b0f18 inset, 0 0 8px rgba(79, 209, 255, 0.25);
    /* image-rendering: pixelated;   */
  }
}

.swal2-container {
  z-index: 9999 !important;
}
</style>
