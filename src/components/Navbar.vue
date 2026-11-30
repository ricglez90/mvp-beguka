<template>
  <nav class="navbar">
    <a href="#inicio" class="nav-brand">
      <span class="brand-dot" aria-hidden="true"></span>
      Beguka
    </a>
    <ul class="nav-links">
      <li><a href="#inicio">Inicio</a></li>
      <li><a href="#acerca-de">Acerca de</a></li>
      <li><a href="#comunidad">Comunidad</a></li>
      <li><a href="#contacto">Contacto</a></li>
    </ul>
  </nav>
</template>

<style scoped>
.navbar {
  position: fixed;
  top: 0;
  left: 0;
  width: 100%;
  background-color: var(--felt-white);
  background-image: var(--felt-fiber);
  border-bottom: 2.5px dashed rgba(60, 64, 173, 0.35);
  box-shadow: 0 5px 0 var(--felt-white), 0 8px 16px rgba(7, 0, 44, 0.1);
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 0.85rem 2.2rem;
  box-sizing: border-box;
  z-index: 100;
}

.nav-brand {
  display: inline-flex;
  align-items: center;
  gap: 0.55rem;
  font-family: 'Fredoka', 'Nunito', sans-serif;
  font-size: 1.75rem;
  font-weight: 700;
  color: var(--felt-ink);
  text-decoration: none;
}

.brand-dot {
  width: 16px;
  height: 16px;
  border-radius: 50%;
  background-color: var(--felt-purple);
  border: 2px dashed rgba(255, 255, 255, 0.8);
  box-shadow: 0 0 0 3px var(--felt-purple), 0 3px 5px rgba(7, 0, 44, 0.18);
}

.nav-links {
  list-style: none;
  display: flex;
  gap: 1rem;
  margin: 0;
  padding: 0;
}

.nav-links a {
  text-decoration: none;
  color: var(--felt-ink);
  font-weight: 800;
  font-size: 0.98rem;
  padding: 0.4rem 0.85rem;
  border-radius: 999px;
  border: 1.5px dashed transparent;
  transition: background-color 0.15s, border-color 0.15s, transform 0.15s;
}

.nav-links a:hover {
  background-color: var(--felt-cream);
  border-color: var(--felt-sky);
  transform: translateY(-1px);
}

@media (max-width: 768px) {
  .navbar {
    padding: 0.8rem 1.25rem;
  }
  .nav-links {
    display: none;
  }
}
</style>