<script setup>
import { useBuildRow } from "./useBuildRow";
import ItemCircle from "./Builds/ItemCircle.vue";
import {
  PhBackpack,
  PhSparkle,
  PhBookOpen,
} from "@phosphor-icons/vue";

const props = defineProps({
  row: Array,
  localIndex: Number,
  realIndex: Number,
  showDelete: Boolean,
  actionIcon: Object,
  actionColor: String,
  onAction: Function,

  resolveImage: Function,
  getItemInfo: Function,
  openPicker: Function,
  showFloatingTooltip: Function,
  hideFloatingTooltip: Function,
  saveAll: Function,
});

const { title, desc, equip, action } = useBuildRow(props);
</script>

<template>
  <div class="row-container build-grid desktop">
    <!-- spell -->
    <div class="battle-spell-circle">
      <ItemCircle
        size="lg"
        variant="spell"
        :filename="row[12]"
        :resolveImage="resolveImage"
        :getItemInfo="getItemInfo"
        :placeholderIcon="PhBookOpen"
        @click="equip(12)"
      />
    </div>

    <!-- main -->
    <div class="circle-row-wrapper main-circles">
      <div class="circle-row">
       <ItemCircle
  v-for="(f, i) in row.slice(0, 8)"
  :key="i"
  size="md"
  :filename="f"
  :secondaryFilename="row[15]"
  :showSecondary="f && f.toLowerCase().includes('boots')"
  :resolveImage="resolveImage"
  :getItemInfo="getItemInfo"
  :placeholderIcon="PhBackpack"
  @click="equip(i)"
  @secondary-click="equip(15)"
/>

      </div>

      <component
        v-if="showDelete"
        size="32"
        :is="actionIcon"
        class="delete-icon"
        :style="{ color: actionColor }"
        @click="action"
      />
    </div>

    <!-- bottom -->
    <div class="small-row-with-desc">
      <div class="small-circles">
        <ItemCircle
          v-for="(f, i) in row.slice(8, 12)"
          :key="i"
          size="sm"
          :filename="f" 
          :resolveImage="resolveImage"
          :getItemInfo="getItemInfo"
          :placeholderIcon="PhSparkle"
          @click="equip(i + 8)"
        />
      </div>

      <input class="title-input" v-model="title" @blur="saveAll" />
      <input class="desc-inline" v-model="desc" @blur="saveAll" />
    </div>
  </div>
</template>
