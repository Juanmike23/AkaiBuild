<template>
  <!-- TABS -->
  <div v-if="activeTab === 'fav'" class="favorite-section">
    <h2 class="fav-title">Favorite</h2>

  

    <!-- RENDER ONLY FAVORITES -->
    <Builder
      v-if="favoriteSlots.some((v) => v !== null)"
      :key="favoriteSlots.join('-')"
      :onlyIndexes="favoriteSlots"
      :showHeader="false"
      :disabled="true"
      actionType="switch"
      actionLabel="Change"
      scrollHeight="100%"
      @switch="onSwitchBuild"
    />
  </div>

  <!-- ALL BUILDS -->
  <div v-if="activeTab === 'all'" class="tab-content">
    <Builder />
  </div>

  <!-- PRO BUILD PLACEHOLDER -->
  <div v-if="activeTab === 'pro'" class="tab-content">
    <h2 style="color: white">Coming Soon</h2>
  </div>

  <!-- FAVORITE PICKER MODAL -->
  <div v-if="pickerOpen" class="modal-bg">
    <div class="modal-box">
      <h2>Select Build for Slot {{ selectedSlot + 1 }}</h2>

      <div class="modal-list">
        <div
          v-for="(row, idx) in items"
          :key="idx"
          class="modal-item"
          @click="chooseFavorite(idx)"
        >
          Build #{{ idx + 1 }}
        </div>
      </div>

      <button class="modal-close" @click="pickerOpen = false">Close</button>
    </div>
  </div>
</template>

<script setup>
import { ref, onMounted } from "vue";
import Builder from "./Builder.vue";
import { db } from "../firebase";
import { doc, getDoc, updateDoc } from "firebase/firestore";

// ACTIVE TAB
const activeTab = ref("fav");

// ALL BUILDS (LOADED FROM FIRESTORE)
const items = ref([]);

// FAVORITES (5 SLOTS)
const favoriteSlots = ref([null, null, null]);

// MODAL STATE
const pickerOpen = ref(false);
const selectedSlot = ref(null);

const onSwitchBuild = (buildIndex) => {
  // find which favorite slot this build belongs to
  const slotIndex = favoriteSlots.value.findIndex((v) => v === buildIndex);

  if (slotIndex === -1) return;

  // open the SAME modal used by "Change" button
  openFavoriteModal(slotIndex);
};

// LOAD EVERYTHING
onMounted(async () => {
  const snap = await getDoc(doc(db, "builderArray", "main"));

  if (snap.exists()) {
    items.value = snap.data().items || [];
    favoriteSlots.value = snap.data().favoriteSlots || [null, null, null];
  }
});

// OPEN FAVORITE SLOT MODAL
const openFavoriteModal = (slot) => {
  selectedSlot.value = slot;
  pickerOpen.value = true;
};

// SAVE FAVORITE SLOT SELECTION
const chooseFavorite = async (buildIndex) => {
  const refDB = doc(db, "builderArray", "main");

  const snap = await getDoc(refDB);
  let fav = snap.data().favoriteSlots || [null, null, null];

  fav[selectedSlot.value] = buildIndex;

  await updateDoc(refDB, { favoriteSlots: fav });

  favoriteSlots.value = fav;
  pickerOpen.value = false;
};
</script>

<style>
html,
body,
#app {
  margin: 0;
  padding: 0;
  width: 100%;
  height: 100%;
}

.app-bg {
  position: absolute;
  inset: 0;
  width: 100%;
  height: 100%;
  background: url("@/assets/bg.png") center/cover no-repeat;
  display: flex;
  flex-direction: column;
  align-items: center;
}

/* TITLE */
.title-row {
  display: flex;
  align-items: center;
  color: white;
  margin-top: 30px;
}

.panda-icon {
  width: 80px;
  height: 80px;
  object-fit: contain;
  margin-left: 8px;
  transition: transform 0.25s ease, filter 0.25s ease;
}

.panda-icon:hover {
  transform: scale(1.15);
  filter: brightness(1.2);
}

/* TABS */
.tabs {
  display: flex;
  gap: 20px;
  margin: 20px 0;
}

.tab {
  padding: 10px 18px;
  background: rgba(0, 0, 0, 0.5);
  border-radius: 8px;
  cursor: pointer;
  color: white;
  font-weight: 600;
  transition: 0.2s ease;
}

.tab.active {
  background: #3a7afe;
}

/* FAVORITE SECTION */
.favorite-section {
  text-align: center;
}

.fav-title {
  color: white;
  font-size: 26px;
  margin-bottom: 15px;
}

.fav-slots {
  display: flex;
  gap: 20px;
}

.fav-slot {
  background: rgba(0, 0, 0, 0.4);
  padding: 15px;
  border-radius: 10px;
  width: 160px;
  color: white;
}

.fav-preview {
  background: rgba(255, 255, 255, 0.1);
  padding: 8px;
  border-radius: 6px;
  margin-bottom: 10px;
}

.fav-empty {
  opacity: 0.6;
  margin-bottom: 10px;
}

.fav-btn {
  padding: 6px 10px;
  width: 100%;
  border-radius: 6px;
  border: none;
  background: #3a7afe;
  color: white;
  cursor: pointer;
}

/* MODAL */
.modal-bg {
  position: fixed;
  inset: 0;
  background: rgba(0, 0, 0, 0.65);
  display: flex;
  justify-content: center;
  align-items: center;
}

.modal-box {
  width: 420px;
  background: rgb(187, 187, 187);
  padding: 20px;
  border-radius: 12px;
  text-align: center;
}

.modal-list {
  max-height: 250px;
  overflow-y: auto;
  margin-top: 10px;
}

.modal-item {
  padding: 10px;
  background: #626262;
  border-radius: 6px;
  margin-bottom: 8px;
  cursor: pointer;
}

.modal-item:hover {
  background: #ddd;
}

.modal-close {
  margin-top: 15px;
  padding: 8px;
  width: 100%;
  border: none;
  background: #444;
  color: white;
  border-radius: 6px;
}

.tab-content {
  width: 100%;
  display: flex;
  justify-content: center;
}
</style>
