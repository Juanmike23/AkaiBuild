<script setup>
import { PhCoins, PhSparkle } from "@phosphor-icons/vue";
import { STAT_META } from "@/data/builder/statmeta";

const props = defineProps({
  item: { type: Object, required: true }
});
</script>

<template>
  <span class="tooltip-text">
    <h3>{{ item.name }}</h3>

    <PhCoins size="12" weight="fill" color="#f5c451" /> Price :
    {{ item.price }}<br />

    <div
      v-for="(v, k) in item.stats"
      :key="k"
      class="stat-row"
    >
      <component
        :is="STAT_META[k]?.icon || PhSparkle"
        size="12"
        :weight="STAT_META[k]?.weight || 'bold'"
        :style="{ color: STAT_META[k]?.color || '#ccc', marginRight: '4px' }"
      />

      <span :style="{ color: STAT_META[k]?.color || '#ccc' }">
        {{ STAT_META[k]?.label || k.replace(/_/g, ' ') }}: {{ v }}
      </span>
    </div>

    <em style="color: rgba(255,255,255,.55)">
      {{ item.passive }}
    </em>
  </span>
</template>

