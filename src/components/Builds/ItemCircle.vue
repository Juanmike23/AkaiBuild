<script setup>
import { computed } from "vue";
import ItemTooltip from "./ItemTooltip.vue";


const showFloatingTooltip = (e) => {
  const root = e.currentTarget;
  const tooltip = root.querySelector(".tooltip-text, .item-tooltip-root");
  if (!tooltip) return;

  const box = root.getBoundingClientRect();
  const tW = tooltip.offsetWidth;
  const tH = tooltip.offsetHeight;

  let x = box.right + 10;
  let y = box.top + box.height / 2 - tH / 2;

  if (x + tW > window.innerWidth) x = box.left - tW - 10;
  if (y < 4) y = 4;
  if (y + tH > window.innerHeight - 4) y = window.innerHeight - tH - 4;

  tooltip.style.left = `${x}px`;
  tooltip.style.top = `${y}px`;
  tooltip.classList.add("show");
};

const hideFloatingTooltip = (e) => {
  const root = e.currentTarget;
  const tooltip = root.querySelector(".tooltip-text, .item-tooltip-root");
  if (tooltip) tooltip.classList.remove("show");
};

const props = defineProps({
  filename: String,
  secondaryFilename: String,
  showSecondary: {
    type: Boolean,
    default: false,
  },
  resolveImage: Function,
  getItemInfo: Function,
  placeholderIcon: Object,
  size: {
    type: String,
    default: "md", // md | sm | lg
  },
  showItemTooltip: {
    type: Boolean,
    default: true, // small circles can use lite tooltip if desired
  },
    // 🔥 ADD THESE
  cooldown: { type: Number, default: 0 },
  cooldownMax: { type: Number, default: 0 },
});

const emit = defineEmits(["click","secondary-click", "mouseenter", "mouseleave"]);

const cooldownPath = computed(() => {
  if (!props.cooldownMax || props.cooldown <= 0) return "";

  const progress = props.cooldown / props.cooldownMax;
  const angle = progress * 360;

  const r = 18, cx = 18, cy = 18;
  const rad = (angle - 90) * (Math.PI / 180);

  const x = cx + r * Math.cos(rad);
  const y = cy + r * Math.sin(rad);

  const largeArc = angle > 180 ? 1 : 0;

  return `
    M ${cx} ${cy}
    L ${cx} ${cy - r}
    A ${r} ${r} 0 ${largeArc} 1 ${x} ${y}
    Z
  `;
});
const item = computed(() =>
  props.filename ? props.getItemInfo(props.filename) : null,
);

const sizeClass = computed(() => {
  switch (props.size) {
    case "sm":
      return "circle-sm";
    case "lg":
      return "circle-lg";
    case "xsm":
      return "circle-xsm";
    default:
      return "circle-md";
  }
});
</script>

<template>
  <div
    :class="['circle-base', sizeClass]"
    @click="emit('click')"
    @mouseenter="emit('mouseenter', $event)"
    @mouseleave="emit('mouseleave', $event)"
  >
    <div v-if="filename" class="tooltip">
      <img :src="resolveImage(filename)" class="circle-img" />

      <!-- secondary circle -->
  <div
  v-if="showSecondary"
  class="secondary-circle"
  @click.stop="emit('secondary-click')"
  @mouseenter.stop="emit('mouseenter', $event)"
  @mouseleave.stop="emit('mouseleave', $event)"
>

  <img
    v-if="secondaryFilename"
    :src="resolveImage(secondaryFilename)"
    class="secondary-img"
  />
  <component
    v-else
    :is="placeholderIcon"
    size="14"
    weight="duotone"
    class="secondary-placeholder"
  />
</div>


      <ItemTooltip
        v-if="showItemTooltip && item"
        :item="item"
        class="item-tooltip-root"
      />

      <span v-else class="tooltip-text">
        {{ filename.replace(/\.[^/.]+$/, "").replace(/_/g, " ") }}
      </span>
    </div>

    <span v-else class="placeholder-icon">
      <component :is="placeholderIcon" size="22" weight="duotone" />
    </span>
  </div>
</template>

<style scoped>
.circle-base {
  display: flex;
  justify-content: center;
  align-items: center;
  border-radius: 50%;
  background: #383838;
  cursor: pointer;
  transition:
    box-shadow 0.2s,
    transform 0.2s;
}

.circle-md {
  width: 70px;
  height: 70px;
}
.circle-sm {
  width: 50px;
  height: 50px;
}
.circle-xsm {
  width: 40px;
  height: 40px;
}
.circle-lg {
  width: 120px;
  height: 120px;
}

.circle-base:hover {
  box-shadow: 0 0 18px rgba(120, 255, 80, 0.6);
}

.tooltip-text,
.item-tooltip-root {
  position: fixed;
  opacity: 0;
  pointer-events: none;
  z-index: 99999;
  transition:
    opacity 0.12s ease,
    transform 0.12s ease;
}

.tooltip-text.show,
.item-tooltip-root.show {
  opacity: 1;
}

/* Extra small phones */
@media (max-width: 600px) {
  .circle-md {
    width: 40px;
    height: 40px;
  }
  .circle-sm {
    width: 40px;
    height: 40px;
  }
  .circle-xsm {
    width: 40px;
    height: 40px;
  }
  .circle-lg {
    width: 40px;
    height: 40px;
  }
  .secondary-circle {
     width: 16px;
  height: 16px;
  }
}
/* 
@media (max-width: 600px) {
 .circle-md { width: 32px; height: 32px; }
  .circle-sm { width: 32px; height: 32px; }
  .circle-xsm{ width: 20px; height: 20px; }
  .circle-lg { width: 40px; height: 40px; }
} */

 

.circle-base {
  position: relative; /* REQUIRED */
}

.secondary-circle {
  position: absolute;
  top: 0px;
  right: 0px;
  width: 32px;
  height: 32px;
  border-radius: 50%;
  background: #222;
  border: 2px solid #383838;
  display: flex;
  align-items: center;
  justify-content: center;
  overflow: hidden;
}

.secondary-img {
  width: 100%;
  height: 100%;
  object-fit: cover;
}

.secondary-circle {
  cursor: pointer;
}


.secondary-circle:hover {
  box-shadow: 0 0 6px rgba(120, 255, 80, 0.6);
}

@media (max-width: 600px) {
.secondary-circle {
     width: 22px;
  height: 22px;
  right: -4px;
  
  }
}

</style>
