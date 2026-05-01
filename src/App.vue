<template>
  <div class="app-bg">
    <div class="sticky-header">
      <!-- LEFT -->
      <h1 class="title-row">
        <!-- Road To  -->

        <div
          class="tab"
          :class="{ active: activeTab === 'user' }"
          @click="activeTab = 'user'"
        >
          <img src="@/assets/panda.png" class="panda-icon" />
        </div>
      </h1>

      <!-- CENTER -->
      <div class="tabs">
        <div
          class="tab"
          :class="{ active: activeTab === 'home' }"
          @click="activeTab = 'home'"
        >
          Home
        </div>

        <div
          class="tab"
          :class="{ active: activeTab === 'all' }"
          @click="activeTab = 'all'"
        >
          Builds
        </div>

        <div
          class="tab"
          :class="{ active: activeTab === 'pro' }"
          @click="activeTab = 'pro'"
        >
          Range
        </div>
      </div>

      <!-- RIGHT SPACER -->
      <div class="header-spacer"></div>
    </div>

    <!-- CONTENT -->
    <div class="content">
      <Builder v-if="activeTab === 'all'" />
     
      <UserProfile v-if="activeTab === 'user'" />
      <!-- <AITest v-if="activeTab === 'home'" />
      <AIChat v-if="activeTab === 'home'" /> -->
      
      <AkaiLatest v-if="activeTab === 'home'" />
      <LatestPatch v-if="activeTab === 'home'" />
      <ChatAI  v-if="activeTab === 'home'" />
      <Summarize v-if="activeTab === 'home'" />
       <FavoriteBuilder v-if="activeTab === 'home'" />
      <Simulator
        v-if="activeTab === 'pro'"
        @basic-attack="onBasicAttack"
        @skill-attack="onSkillAttack"
      />
    </div>

    <!-- <p v-if="activeTab === 'pro'" style="color:white;">Coming soon…</p> -->
  </div>
</template>

<script setup>
import { ref } from "vue";
import Builder from "./components/Builder.vue";
import UserProfile from "./components/UserProfile.vue";
import AITest from "./components/AITest.vue";
import AIChat from "./components/AIChat.vue";
import FavoriteBuilder from "./components/FavoriteBuilder.vue";
import Simulator from "./components/Simulator.vue";
import HeroAnimation from "./components/HeroAnimation.vue";
import LatestPatch from "./components/Home/LatestPatch.vue";
import Summarize from "./components/Home/Summarize.vue";
import AkaiLatest from "./components/Home/AkaiLatest.vue";
import ChatAI from "./components/Home/ChatAI.vue";

const heroAnim = ref(null);

function onBasicAttack(dmg) {
  heroAnim.value?.playBasicAttack(dmg);
}

function onSkillAttack(dmg, crit) {
  heroAnim.value?.playSkill(dmg, crit);
}

const activeTab = ref("home");
</script>

<style>
html,
body,
#app {
  margin: 0;
  padding: 0;
  width: 100%;
  height: 100%;
  overflow-x: hidden;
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

/* ===========================
   HEADER → Flush with top 
   =========================== */
.tab-header {
  width: 100%;
  display: flex;
  justify-content: center;
  gap: 20px;

  padding: 12px 0;

  background: none;
  backdrop-filter: blur(6px);

  border-bottom: 1px solid rgba(255, 255, 255, 0.15);

  margin: 0; /* remove margin */
}
.sticky-header {
  position: sticky;
  top: 0;
  z-index: 3000;

  height: 80px; /* 10% of screen height */
  display: flex;
  align-items: center; /* vertically center content */

  /* padding: 10px 24px; */
  width: 100%;

  background: rgba(0, 0, 0, 0.6);
  backdrop-filter: blur(8px);
}

.title-row {
  flex: 1;
  display: flex;
  align-items: center;
  color: white;
  margin: 0;
}

.tabs {
  flex: 1;
  display: flex;
  justify-content: center;
  gap: 20px;
}

.header-spacer {
  flex: 1;
}

.content {
  padding: 8px 8px;
  /* width: 100%; */
  /* height: 100%; */
}

/* TAB BUTTONS */
.tab {
  background: none;
  padding: 8px 18px;
  color: #eee;
  cursor: pointer;
  border-radius: 8px;
  font-size: 18px;
  font-weight: 600;
  transition: 0.2s ease;
}

.tab:hover {
  /* background: rgba(255, 255, 255, 0.25); */

  color: rgb(235, 182, 75);
}

.tab.active {
  background: none;
  color: rgb(235, 182, 75);
}

/* ===========================
   TITLE UNDER HEADER
   =========================== */
.title-row {
  display: flex;
  align-items: center;
  margin: 20px 0; /* spacing BELOW header, not above */
  color: white;
}

.panda-icon {
  width: 80px;
  height: 80px;
  object-fit: contain;
  margin-left: 8px;
  transition:
    transform 0.25s ease,
    filter 0.25s ease;
}

.panda-icon:hover {
  transform: scale(1.15);
  filter: brightness(1.2);
}

/* ===========================
   CONTENT AREA
   =========================== */
.tab-content {
  width: 100%;
  display: flex;
  flex-direction: column; /* keep content stacked */
  align-items: center; /* center horizontally only */
  margin-top: 10px; /* small consistent spacing */
}

.placeholder-box {
  background: none;
  padding: 20px 40px;
  border-radius: 12px;
  color: white;
  font-size: 20px;
}

@media (max-width: 600px) {
  .app-bg {
    background-size: auto 100%; /* width auto, height = 100% */

    background-repeat: no-repeat;
    background-color: #000; /* fills empty space */
  }
  .tabs {
    gap: 10px;
  }
  .tab {
    padding: 4px 4px;
  }
  .panda-icon {
    width: 54px;
    height: 54px;
    transform: translate(-0px, 8px); /* X, Y */
  }

  .sticky-header {
    height: 8vh;
  }
}
</style>
