<template>
  <svg viewBox="0 0 24 24" :width="size" :height="size" aria-hidden="true" fill="currentColor">
    <path v-if="name === 'play'" d="M7 4.5v15l12.5-7.5z" />
    <path v-else-if="name === 'pause'" d="M6.5 4.5h4v15h-4zM13.5 4.5h4v15h-4z" />
    <path v-else-if="name === 'next'" d="M5 5v14l10-7zM16 5h3v14h-3z" />
    <path v-else-if="name === 'prev'" d="M19 5v14L9 12zM5 5h3v14H5z" />
    <path
      v-else-if="name === 'shuffle'"
      d="M14.83 13.41l-1.41 1.41 3.13 3.13L14.5 20H20v-5.5l-2.04 2.04zM14.5 4l2.04 2.04L4 18.59 5.41 20 17.96 7.46 20 9.5V4zM10.59 9.17 5.41 4 4 5.41l5.17 5.17z"
    />
    <path
      v-else-if="name === 'close'"
      d="M6.4 5 5 6.4 10.6 12 5 17.6 6.4 19l5.6-5.6 5.6 5.6 1.4-1.4-5.6-5.6L19 6.4 17.6 5 12 10.6z"
    />
    <path v-else-if="name === 'volume'" d="M4 9v6h4l5 4V5L8 9zM15.5 8.5a5 5 0 0 1 0 7l-1.4-1.4a3 3 0 0 0 0-4.2zM17.9 6.1a8.4 8.4 0 0 1 0 11.8l-1.4-1.4a6.4 6.4 0 0 0 0-9z" />
    <path v-else-if="name === 'mute'" d="M4 9v6h4l5 4V5L8 9zM16.4 9 15 10.4l1.6 1.6-1.6 1.6 1.4 1.4 1.6-1.6 1.6 1.6 1.4-1.4-1.6-1.6 1.6-1.6L19.6 9 18 10.6z" />
    <g v-else-if="name === 'loading'" class="player-spin">
      <path d="M12 3a9 9 0 1 0 9 9h-2.2A6.8 6.8 0 1 1 12 5.2z" />
    </g>
  </svg>
</template>

<script setup>
defineProps({
  name: { type: String, required: true },
  size: { type: [Number, String], default: 20 },
})
</script>

<style scoped>
.player-spin {
  transform-origin: 12px 12px;
  animation: player-spin 0.9s linear infinite;
}

@keyframes player-spin {
  to {
    transform: rotate(360deg);
  }
}
</style>
