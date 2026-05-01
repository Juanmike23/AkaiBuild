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
  saveAll: Function,
});

const { title, desc, equip, action } = useBuildRow(props);
</script>
<template>
  <div class="row-container build-grid mobile">

    <!-- ROW 1: main items + close -->
    <div class="row-main">
        <ItemCircle
  v-for="(f, i) in row.slice(0, 6)"
  :key="i"
  size="sm"
  :filename="f"
  :secondaryFilename="row[15]"
  :showSecondary="f && f.toLowerCase().includes('boots')"
  :resolveImage="resolveImage"
  :getItemInfo="getItemInfo"
  :placeholderIcon="PhBackpack"
  @click="equip(i)"
  @secondary-click="equip(15)"
/>
      <component
        v-if="showDelete"
        :is="actionIcon"
        class="delete-icon"
        size="32px"
        @click="action"
      />
    </div>

    <!-- ROW 2: spell + emblems + last items -->
  <div class="row-secondary">
  <!-- battle spell -->
  <div class="spell-group">
    <ItemCircle
      size="sm"
      variant="spell"
      :filename="row[12]"
      :resolveImage="resolveImage"
      :getItemInfo="getItemInfo"
      :placeholderIcon="PhBookOpen"
      @click="equip(12)"
    />
  </div>

  <!-- emblems -->
  <div class="emblem-group">
    <ItemCircle
      v-for="(f, i) in row.slice(8, 12)"
      :key="'emblem-' + i"
      size="sm"
      :filename="f"
       :secondaryFilename="row[15]"
  :showSecondary="f && f.toLowerCase().includes('boots')"
  :resolveImage="resolveImage"
  :getItemInfo="getItemInfo"
       :placeholderIcon="PhSparkle"
  @click="equip(i+8)"
  @secondary-click="equip(15)"
    />
  </div>

  <!-- items 7–8 -->
  <div class="item-group">
    <ItemCircle
      v-for="(f, i) in row.slice(6, 8)"
      :key="'last-' + i"
      size="sm"
      :filename="f"
      :resolveImage="resolveImage"
      :getItemInfo="getItemInfo"
      :placeholderIcon="PhBackpack"
      @click="equip(i + 6)"
    />
  </div>
</div>


    <!-- ROW 3: title + desc -->
    <div class="row-text">
      <input class="title-input" v-model="title" @blur="saveAll" />
      <input class="desc-inline" v-model="desc" @blur="saveAll" />
    </div>

  </div>
</template>

<style>
</style>