<template>
  <div class="service-card" :class="{ 'is-disabled': !isAvailable }">
    <div class="card-header" :style="{ backgroundColor: headerColor }">
      <span v-if="badge" class="badge">{{ badge }}</span>
    </div>
    <div class="card-body">
      <h3 class="card-title">{{ title }}</h3>
      <p class="card-description">{{ description }}</p>
      <button class="card-btn" :disabled="!isAvailable">
        {{ btnText }}
      </button>
    </div>
  </div>
</template>

<script setup>
defineProps({
  title: String,
  description: String,
  badge: String,
  btnText: String,
  headerColor: String,
  isAvailable: {
    type: Boolean,
    default: true
  }
})
</script>

<style scoped>
.service-card {
  position: relative;
  background-color: var(--felt-white);
  background-image: var(--felt-fiber);
  border: 2.5px dashed rgba(7, 0, 44, 0.25);
  border-radius: 26px 20px 28px 22px / 22px 26px 20px 26px;
  overflow: hidden;
  display: flex;
  flex-direction: column;
  box-shadow:
    0 0 0 6px var(--felt-white),
    var(--felt-depth),
    0 12px 22px -4px rgba(7, 0, 44, 0.16);
  transition: transform 0.18s ease, box-shadow 0.18s ease;
  min-height: 370px;
  text-align: left;
}

.service-card:hover {
  transform: translateY(-5px) rotate(-0.5deg);
  box-shadow:
    0 0 0 6px var(--felt-white),
    var(--felt-depth),
    0 16px 26px -4px rgba(7, 0, 44, 0.22);
}

.service-card.is-disabled {
  opacity: 0.78;
}

.card-header {
  height: 76px;
  background-image: var(--felt-fiber-light);
  border-bottom: 2.5px dashed rgba(255, 255, 255, 0.75);
  box-shadow: inset 0 -4px 8px rgba(7, 0, 44, 0.1);
  display: flex;
  align-items: center;
  padding: 0 1.35rem;
}

.badge {
  background-color: var(--felt-cream);
  background-image: var(--felt-fiber);
  color: var(--felt-ink);
  font-weight: 900;
  font-size: 0.76rem;
  padding: 0.28rem 0.8rem;
  border-radius: 999px;
  border: 1.5px dashed rgba(7, 0, 44, 0.35);
  box-shadow: 0 0 0 3px var(--felt-cream), 0 3px 6px rgba(7, 0, 44, 0.16);
  text-transform: uppercase;
  letter-spacing: 0.04em;
  transform: rotate(-1.5deg);
}

.card-body {
  padding: 1.6rem 1.5rem 1.75rem;
  display: flex;
  flex-direction: column;
  flex: 1;
}

.card-title {
  color: var(--felt-ink);
  font-size: 1.55rem;
  font-weight: 700;
  margin: 0 0 0.7rem 0;
}

.card-description {
  color: var(--felt-ink);
  opacity: 0.86;
  font-size: 1rem;
  font-weight: 700;
  line-height: 1.55;
  margin: 0 0 1.65rem 0;
  flex: 1;
}

.card-btn {
  background-color: var(--felt-indigo);
  background-image: var(--felt-fiber-light);
  color: var(--felt-white);
  font-family: 'Fredoka', 'Nunito', sans-serif;
  border: 2px dashed rgba(255, 255, 255, 0.72);
  padding: 0.85rem 1.2rem;
  font-size: 1.05rem;
  font-weight: 600;
  border-radius: 16px 14px 18px 14px;
  box-shadow:
    0 0 0 4px var(--felt-indigo),
    var(--felt-depth),
    0 6px 12px rgba(7, 0, 44, 0.2);
  cursor: pointer;
  transition: transform 0.12s ease, background-color 0.15s ease;
  width: 100%;
}

.card-btn:hover:not(:disabled) {
  background-color: var(--felt-sky);
  box-shadow:
    0 0 0 4px var(--felt-sky),
    var(--felt-depth),
    0 8px 14px rgba(7, 0, 44, 0.22);
  transform: translateY(-2px);
}

.card-btn:disabled {
  background-color: #9e9eb0;
  box-shadow: 0 0 0 4px #9e9eb0;
  cursor: not-allowed;
}
</style>