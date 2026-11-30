<script setup>
import { ref } from 'vue'
import { useRouter } from 'vue-router'
import { supabase } from '../services/supabase'

const router = useRouter()

const form = ref({
  name: '',
  email: '',
  website: '',
  isHuman: false
})

const isLoading = ref(false)
const errorMessage = ref('')

const submitLead = async () => {
  errorMessage.value = ''

  if (form.value.website !== '') {
    console.warn('Bot detectado')
    return
  }

  if (!form.value.isHuman) {
    errorMessage.value = 'Por favor, confirma que eres humano.'
    return
  }

  isLoading.value = true

  try {
    const { error } = await supabase
      .from('leads')
      .insert([
        { full_name: form.value.name, email: form.value.email }
      ])
      .select()

    if (error) {
      if (error.code === '23505') throw new Error('Este correo ya descargó la guía.')
      throw error
    }

    router.push({ name: 'upsell', query: { email: form.value.email } })
  } catch (error) {
    errorMessage.value = error.message || 'Ocurrió un error al procesar tu solicitud.'
  } finally {
    isLoading.value = false
  }
}
</script>

<template>
  <div class="page-wrapper">
    <div class="capture-container">
      <span class="craft-btn btn-tl" aria-hidden="true"></span>
      <span class="craft-btn btn-tr" aria-hidden="true"></span>

      <div class="top-row">
        <router-link :to="{ name: 'home' }" class="back-link">← Volver al inicio</router-link>
        <span class="free-badge">Material gratuito</span>
      </div>

      <h1>Descarga la Guía Gratuita</h1>
      <p class="subtitle">
        Ingresa tus datos para recibir el material directamente en tu correo.
      </p>

      <form @submit.prevent="submitLead" class="lead-form">
        <div class="form-group">
          <label for="name">Nombre</label>
          <input
            v-model="form.name"
            type="text"
            id="name"
            required
            placeholder="Tu nombre"
            :disabled="isLoading"
          />
        </div>

        <div class="form-group">
          <label for="email">Correo Electrónico</label>
          <input
            v-model="form.email"
            type="email"
            id="email"
            required
            placeholder="tu@correo.com"
            :disabled="isLoading"
          />
        </div>

        <div class="honey-trap" aria-hidden="true">
          <label for="website">No llenes este campo si eres humano</label>
          <input v-model="form.website" type="text" id="website" tabindex="-1" autocomplete="off" />
        </div>

        <div class="form-group checkbox-group">
          <input v-model="form.isHuman" type="checkbox" id="human-check" :disabled="isLoading" />
          <label for="human-check" class="human-label">
            Soy humano y acepto recibir la guía gratuita en mi correo.
          </label>
        </div>

        <div v-if="errorMessage" class="error-container">
          <p class="error-msg">{{ errorMessage }}</p>
        </div>

        <button type="submit" class="submit-btn" :disabled="isLoading">
          {{ isLoading ? 'Procesando...' : 'Obtener Guía Ahora' }}
        </button>
      </form>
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
  padding: 1.5rem 1rem;
  color: var(--felt-ink);
}

.capture-container {
  position: relative;
  width: 100%;
  max-width: 540px;
  box-sizing: border-box;
  background-color: var(--felt-white);
  background-image: var(--felt-fiber);
  padding: 2.25rem 2rem;
  border-radius: 28px 22px 30px 24px / 22px 28px 24px 26px;
  border: 2.5px dashed rgba(141, 59, 198, 0.5);
  box-shadow:
    0 0 0 7px var(--felt-white),
    var(--felt-depth),
    0 12px 24px -4px rgba(7, 0, 44, 0.16);
}

.btn-tl { top: 14px; left: 14px; --btn-color: var(--felt-purple); transform: rotate(-8deg); }
.btn-tr { top: 14px; right: 14px; --btn-color: var(--felt-green); transform: rotate(10deg); }

.top-row {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 0.75rem;
  margin: 0.4rem 0 1.25rem;
}

.back-link {
  font-size: 0.86rem;
  font-weight: 800;
  color: var(--felt-indigo);
  text-decoration: none;
}

.back-link:hover {
  text-decoration: underline;
}

.free-badge {
  background-color: var(--felt-green);
  background-image: var(--felt-fiber);
  color: var(--felt-ink);
  font-size: 0.75rem;
  font-weight: 900;
  text-transform: uppercase;
  letter-spacing: 0.04em;
  padding: 0.25rem 0.75rem;
  border-radius: 999px;
  border: 1.5px dashed rgba(7, 0, 44, 0.3);
  box-shadow: 0 0 0 3px var(--felt-green), 0 3px 6px rgba(7, 0, 44, 0.14);
  transform: rotate(1.2deg);
}

h1 {
  font-size: 1.75rem;
  margin: 0 0 0.45rem;
  color: var(--felt-ink);
  text-align: center;
}

.subtitle {
  text-align: center;
  font-size: 0.96rem;
  font-weight: 700;
  margin: 0 0 1.75rem;
  opacity: 0.82;
  line-height: 1.45;
}

.form-group {
  margin-bottom: 1.15rem;
  display: flex;
  flex-direction: column;
}

label {
  font-size: 0.9rem;
  font-weight: 800;
  margin-bottom: 0.4rem;
  color: var(--felt-ink);
}

input[type="text"],
input[type="email"] {
  padding: 0.82rem 1rem;
  border: 2px dashed rgba(7, 0, 44, 0.28);
  border-radius: 16px 14px 17px 15px;
  font-family: inherit;
  font-size: 0.98rem;
  font-weight: 700;
  background-color: var(--felt-cream);
  background-image: var(--felt-fiber);
  color: var(--felt-ink);
  box-shadow: inset 0 2px 4px rgba(7, 0, 44, 0.08);
  transition: border-color 0.2s, background-color 0.2s;
}

input[type="text"]:focus,
input[type="email"]:focus {
  outline: none;
  border-color: var(--felt-sky);
  background-color: var(--felt-white);
}

.checkbox-group {
  flex-direction: row;
  align-items: flex-start;
  gap: 0.65rem;
  background-color: #e6f4df;
  background-image: var(--felt-fiber);
  padding: 0.9rem 1rem;
  border-radius: 16px;
  border: 2px dashed var(--felt-green);
  box-shadow: 0 0 0 3px #e6f4df;
}

.human-label {
  margin-bottom: 0;
  font-size: 0.88rem;
  font-weight: 700;
  line-height: 1.35;
  cursor: pointer;
}

input[type="checkbox"] {
  width: 20px;
  height: 20px;
  margin-top: 0.1rem;
  cursor: pointer;
  accent-color: var(--felt-indigo);
}

.honey-trap {
  position: absolute;
  left: -9999px;
}

.submit-btn {
  width: 100%;
  padding: 0.95rem 1.25rem;
  margin-top: 0.5rem;
  background-color: var(--felt-sky);
  background-image: var(--felt-fiber-light);
  color: var(--felt-white);
  font-family: 'Fredoka', 'Nunito', sans-serif;
  font-size: 1.08rem;
  font-weight: 600;
  border: 2px dashed rgba(255, 255, 255, 0.78);
  border-radius: 18px 15px 20px 16px;
  box-shadow:
    0 0 0 4px var(--felt-sky),
    var(--felt-depth),
    0 6px 14px rgba(7, 0, 44, 0.2);
  cursor: pointer;
  transition: transform 0.12s ease;
}

.submit-btn:hover:not(:disabled) {
  transform: translateY(-2px);
}

.submit-btn:disabled {
  opacity: 0.55;
  cursor: not-allowed;
}

.error-container {
  background-color: rgba(238, 68, 77, 0.12);
  border: 2px dashed var(--felt-coral);
  padding: 0.75rem 0.95rem;
  border-radius: 14px;
  margin-bottom: 1rem;
}

.error-msg {
  color: var(--felt-coral);
  font-size: 0.86rem;
  font-weight: 800;
  margin: 0;
}

@media (max-width: 480px) {
  .capture-container {
    padding: 1.75rem 1.25rem;
  }
}
</style>