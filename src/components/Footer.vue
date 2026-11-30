<template>
  <footer class="footer">
    <span class="footer-brand">Beguka</span>
    <span class="footer-copy">&copy; 2026 Todos los derechos reservados.</span>
  </footer>
</template>

<style scoped>
.footer {
  position: fixed;
  bottom: 0;
  left: 0;
  width: 100%;
  background-color: var(--felt-ink);
  background-image: var(--felt-fiber-light);
  color: var(--felt-cream);
  padding: 0.65rem 1.75rem;
  display: flex;
  justify-content: space-between;
  align-items: center;
  border-top: 2.5px dashed var(--felt-gold);
  box-shadow: 0 -4px 0 var(--felt-ink), 0 -6px 14px rgba(7, 0, 44, 0.16);
  box-sizing: border-box;
  z-index: 100;
  font-size: 0.85rem;
}

.footer-brand {
  font-family: 'Fredoka', 'Nunito', sans-serif;
  color: var(--felt-sky);
  font-weight: 700;
  font-size: 1.15rem;
}

.footer-copy {
  opacity: 0.85;
  font-weight: 700;
}

@media (max-width: 480px) {
  .footer {
    padding: 0.6rem 1rem;
  }
  .footer-copy {
    font-size: 0.75rem;
  }
}
</style>