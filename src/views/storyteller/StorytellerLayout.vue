<script setup>
</script>

<template>
  <div class="storyteller-app">
    <header class="felt-portal-header">
      <router-link :to="{ name: 'home' }" class="home-btn" title="Volver a Beguka">
        ←
      </router-link>
      <div class="portal-title-group">
        <span class="portal-dot" aria-hidden="true"></span>
        <h1>Bienvenidos a la Aventura</h1>
      </div>
      <div class="header-spacer" aria-hidden="true"></div>
    </header>

    <main class="content-area">
      <router-view></router-view>
    </main>
  </div>
</template>

<style scoped>
.storyteller-app {
  min-height: 100dvh;
  background-color: var(--felt-cream);
  background-image:
    radial-gradient(circle at 50% 0%, rgba(255, 255, 255, 0.55), transparent 65%),
    var(--felt-fiber);
  display: flex;
  flex-direction: column;
  color: var(--felt-ink);
}

.felt-portal-header {
  position: sticky;
  top: 0;
  z-index: 20;
  display: grid;
  grid-template-columns: 40px 1fr 40px;
  align-items: center;
  padding: 0.85rem 1.25rem;
  background-color: var(--felt-white);
  background-image: var(--felt-fiber);
  border-bottom: 2.5px dashed rgba(248, 187, 74, 0.65);
  box-shadow: 0 5px 0 var(--felt-white), 0 8px 16px rgba(7, 0, 44, 0.1);
}

.home-btn {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 38px;
  height: 38px;
  border-radius: 14px 12px 15px 13px;
  background-color: var(--felt-cream);
  background-image: var(--felt-fiber);
  color: var(--felt-ink);
  text-decoration: none;
  font-weight: 900;
  font-size: 1.1rem;
  border: 2px dashed rgba(7, 0, 44, 0.28);
  box-shadow: 0 0 0 3px var(--felt-cream), var(--felt-depth), 0 3px 6px rgba(7, 0, 44, 0.14);
  transition: transform 0.15s ease;
}

.home-btn:hover {
  transform: rotate(-4deg) translateY(-1px);
}

.portal-title-group {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 0.55rem;
}

.portal-dot {
  width: 14px;
  height: 14px;
  border-radius: 50%;
  background-color: var(--felt-gold);
  border: 2px dashed rgba(7, 0, 44, 0.35);
  box-shadow: 0 0 0 3px var(--felt-gold), 0 2px 5px rgba(7, 0, 44, 0.16);
}

.felt-portal-header h1 {
  margin: 0;
  font-size: 1.25rem;
  font-weight: 700;
  color: var(--felt-ink);
}

.content-area {
  flex: 1;
  width: 100%;
  max-width: 820px;
  margin: 0 auto;
  padding: 1.5rem 1rem 2.5rem;
  box-sizing: border-box;
}
</style>