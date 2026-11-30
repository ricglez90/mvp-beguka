<script setup>
import { ref, onMounted } from 'vue'
import { useRoute, useRouter } from 'vue-router'

const route = useRoute()
const router = useRouter()

const leadEmail = ref(null)
const isLoading = ref(false)

onMounted(() => {
  leadEmail.value = route.query.email
  if (!leadEmail.value) {
    router.push({ name: 'capture' })
  }
})

const initiateCheckout = () => {
  isLoading.value = true

  setTimeout(() => {
    router.push({
      name: 'mock-checkout',
      query: {
        email: leadEmail.value,
        product: 'manual-crianza-v1'
      }
    })
  }, 800)
}
</script>

<template>
  <div class="page-wrapper">
    <div class="sales-container">
      <span class="craft-btn btn-tl" aria-hidden="true"></span>
      <span class="craft-btn btn-tr" aria-hidden="true"></span>

      <div class="success-banner">
        🎁 ¡Éxito! Tu material gratuito va en camino a tu correo.
      </div>

      <div class="presale-badge">Lanzamiento Oficial: Próximamente</div>

      <h2>Muy pronto: Guía Completa</h2>

      <p class="pitch">
        El material que acabas de pedir te dará las bases, pero nuestra
        <strong>Guía Práctica Completa</strong> te dará el plan paso a paso.
        Actualmente estamos dando los últimos toques a la versión final.
      </p>

      <div class="product-card">
        <div class="product-info">
          <h3>¿Qué incluirá la versión completa?</h3>
          <ul class="benefits">
            <li>✓ Ejercicios prácticos para seguir durante 10 semanas</li>
            <li>✓ Manual de padres para el seguimiento</li>
            <li>✓ Formatos disponibles: Color y Coloreable (B/N)</li>
          </ul>
        </div>
      </div>

      <button
        @click="router.push({ name: 'home' })"
        class="decline-button"
        :disabled="isLoading"
      >
        Volver al inicio por ahora
      </button>
    </div>
  </div>
</template>

<style scoped>
.page-wrapper {
  min-height: 100dvh;
  width: 100%;
  box-sizing: border-box;
  background-color: var(--felt-cream);
  background-image:
    radial-gradient(circle at 50% 0%, rgba(255, 255, 255, 0.55), transparent 65%),
    var(--felt-fiber);
  display: flex;
  align-items: center;
  justify-content: center;
  color: var(--felt-ink);
  padding: 1.5rem 1rem;
}

.sales-container {
  position: relative;
  width: 100%;
  max-width: 560px;
  box-sizing: border-box;
  background-color: var(--felt-white);
  background-image: var(--felt-fiber);
  padding: 2.35rem 2rem;
  border-radius: 28px 22px 30px 24px / 22px 28px 24px 26px;
  border: 2.5px dashed var(--felt-gold);
  box-shadow:
    0 0 0 7px var(--felt-white),
    var(--felt-depth),
    0 12px 24px -4px rgba(7, 0, 44, 0.16);
  text-align: center;
}

.btn-tl { top: 14px; left: 14px; --btn-color: var(--felt-gold); transform: rotate(-10deg); }
.btn-tr { top: 14px; right: 14px; --btn-color: var(--felt-coral); transform: rotate(8deg); }

.success-banner {
  background-color: #e6f4df;
  background-image: var(--felt-fiber);
  color: var(--felt-ink);
  padding: 0.9rem 1rem;
  border-radius: 16px;
  font-weight: 800;
  font-size: 0.94rem;
  margin: 0.5rem 0 1.5rem;
  border: 2px dashed var(--felt-green);
  box-shadow: 0 0 0 3px #e6f4df, var(--felt-depth);
}

.presale-badge {
  display: inline-block;
  background-color: var(--felt-purple);
  background-image: var(--felt-fiber-light);
  color: var(--felt-white);
  padding: 0.35rem 1rem;
  border-radius: 999px;
  font-size: 0.78rem;
  font-weight: 900;
  text-transform: uppercase;
  letter-spacing: 0.05em;
  border: 1.5px dashed rgba(255, 255, 255, 0.75);
  box-shadow: 0 0 0 3px var(--felt-purple), 0 4px 8px rgba(7, 0, 44, 0.16);
  margin-bottom: 1rem;
  transform: rotate(-1deg);
}

h2 {
  font-size: 1.75rem;
  color: var(--felt-ink);
  margin: 0 0 0.85rem;
  line-height: 1.2;
}

.pitch {
  font-size: 1rem;
  font-weight: 700;
  line-height: 1.55;
  margin: 0 0 1.65rem;
  opacity: 0.85;
}

.product-card {
  border-radius: 20px 16px 22px 17px;
  background-color: var(--felt-cream);
  background-image: var(--felt-fiber);
  border: 2px dashed var(--felt-sky);
  box-shadow: 0 0 0 4px var(--felt-cream), var(--felt-depth);
  margin-bottom: 1.75rem;
  text-align: left;
}

.product-info {
  padding: 1.35rem 1.4rem;
}

.product-info h3 {
  margin: 0 0 0.85rem;
  font-size: 1.15rem;
  color: var(--felt-indigo);
}

.benefits {
  list-style: none;
  padding: 0;
  margin: 0;
}

.benefits li {
  margin-bottom: 0.6rem;
  font-weight: 800;
  font-size: 0.94rem;
  color: var(--felt-ink);
}

.benefits li:last-child {
  margin-bottom: 0;
}

.decline-button {
  background-color: var(--felt-cream);
  background-image: var(--felt-fiber);
  color: var(--felt-ink);
  font-family: inherit;
  font-weight: 800;
  font-size: 0.9rem;
  padding: 0.6rem 1.2rem;
  border-radius: 999px;
  border: 1.5px dashed rgba(7, 0, 44, 0.3);
  cursor: pointer;
  transition: transform 0.12s ease;
}

.decline-button:hover:not(:disabled) {
  transform: translateY(-1px);
  border-color: var(--felt-indigo);
}

@media (max-width: 480px) {
  .sales-container {
    padding: 1.75rem 1.25rem;
  }
}
</style>