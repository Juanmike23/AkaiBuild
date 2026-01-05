<template>
  <div class="profile-wrapper">
    <div class="profile-card">
      <img src="@/assets/panda.png" class="avatar" />
<h2
  v-show="!isEditing"
  class="username clickable"
  @click="startEdit"
>
  {{ username || "Name..." }}
</h2>

<input
  v-show="isEditing"
  ref="nameInputRef"
  class="username-input"
  v-model="nameInput"
  placeholder="Enter your name"
  @keyup.enter="saveUsername"
  @blur="saveUsername"
/>


      <p class="subtitle">Builder • Favorite Loadouts</p>

      <div class="stats">
        <div class="stat">
          <span class="value">{{ totalBuilds }}</span>
          <span class="label">Builds</span>
        </div>
        <div class="stat">
          <span class="value">{{ favoriteCount }}</span>
          <span class="label">Favorites</span>
        </div>
      </div>

      <button class="logout-btn">Logout</button>
    </div>
  </div>
</template>

<script setup>
import { ref, computed, onMounted, nextTick } from "vue";
import { getAuth, updateProfile } from "firebase/auth";

const auth = getAuth();

const isEditing = ref(false);
const nameInput = ref("");
const nameInputRef = ref(null);

const username = computed(() => {
  return auth.currentUser?.displayName || "";
});

onMounted(() => {
  nameInput.value = username.value;
});

const startEdit = async () => {
  isEditing.value = true;
  nameInput.value = username.value;

  await nextTick();
  nameInputRef.value?.focus();
};

const saveUsername = async () => {
  if (!auth.currentUser) return;

  const trimmed = nameInput.value.trim();
  if (!trimmed) {
    isEditing.value = false;
    return;
  }

  await updateProfile(auth.currentUser, {
    displayName: trimmed
  });

  isEditing.value = false;
};


/* later you can replace this with firestore / auth */
const totalBuilds = computed(() => 24);
const favoriteCount = computed(() => 6);
</script>

<style scoped>
.profile-wrapper {
  width: 100%;
  display: flex;
  justify-content: center;
  margin-top: 40px;
}

.profile-card {
  background: rgba(0,0,0,0.55);
  backdrop-filter: blur(10px);
  padding: 30px 40px;
  border-radius: 18px;
  color: white;
  width: 320px;
  text-align: center;
}

.avatar {
  width: 90px;
  height: 90px;
  object-fit: contain;
  margin-bottom: 12px;
}

.username {
  margin: 6px 0;
}

.subtitle {
  opacity: 0.7;
  font-size: 14px;
}

.stats {
  display: flex;
  justify-content: space-around;
  margin: 20px 0;
}

.stat .value {
  font-size: 20px;
  font-weight: bold;
}

.stat .label {
  font-size: 12px;
  opacity: 0.7;
}

.logout-btn {
  margin-top: 16px;
  width: 100%;
  padding: 10px;
  border-radius: 10px;
  border: none;
  font-weight: 600;
  cursor: pointer;
  background: rgb(235, 182, 75);
}
.logout-btn {
  margin-top: 16px;
  width: 100%;
  padding: 10px;
  border-radius: 10px;
  border: none;
  font-weight: 700;
  cursor: pointer;
  background: rgb(235, 182, 75);

  transition: transform 0.1s ease, box-shadow 0.1s ease;
}

.logout-btn:hover {
  transform: translateY(-2px);
}

.logout-btn:active {
  animation: punch 0.25s ease;
}

@keyframes punch {
  0%   { transform: scale(1); }
  30%  { transform: scale(0.9) rotate(-2deg); }
  60%  { transform: scale(1.1) rotate(2deg); }
  100% { transform: scale(1); }
}

.clickable {
  cursor: pointer;
}

.username-input {
  width: 100%;
  text-align: center;
  font-size: 22px;
  font-weight: bold;
  background: transparent;
  border: none;
  outline: none;
  color: white;
  border-bottom: 2px solid rgb(235, 182, 75);
  padding: 4px 0;
}


.username:empty::after {
  content: "Name...";
  opacity: 0.6;
}

</style>
