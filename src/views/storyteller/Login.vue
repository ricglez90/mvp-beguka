<script setup>
import { ref } from 'vue'
import { supabaseStoryteller } from '@/services/supabaseStoryteller'

const email = ref('')
const isHuman = ref(false)
const loading = ref(false)
const successMessage = ref('')
const errorMessage = ref('')

const handleLogin = async () => {
  if (!email.value) {
    errorMessage.value = 'Por favor, ingresa tu correo electrónico.'
    return
  }

  if (!isHuman.value) {
    errorMessage.value = 'Por favor, marca la casilla para continuar.'
    return
  }

  try {
    loading.value = true
    errorMessage.value = ''
    successMessage.value = ''

    const { error } = await supabaseStoryteller.auth.signInWithOtp({
      email: email.value,
      options: {
        emailRedirectTo: `${window.location.origin}/storyteller/start`
      }
    })

    if (error) throw error

    successMessage.value = '¡Enlace mágico enviado! Revisa tu bandeja de entrada (y la carpeta de spam) para entrar.'
    email.value = ''
  } catch (error) {
    errorMessage.value = error.message || 'Ocurrió un error al enviar el enlace. Intenta de nuevo.'
  } finally {
    loading.value = false
  }
}
</script>

<template>
  <div class="login-container">
    <div class="login-card">
      <span class="craft-btn btn-tl" aria-hidden="true"></span>
      <span class="craft-btn btn-tr" aria-hidden="true"></span>

      <span class="magic-badge">Acceso sin contraseña</span>
      <h2 class="title">Bienvenido al Portal</h2>
      <p class="subtitle">
        Te enviaremos un enlace mágico a tu correo para entrar al instante.
      </p>

      <form @submit.prevent="handleLogin" class="login-form">
        <div class="input-group">
          <label for="email">Correo electrónico</label>
          <input
            id="email"
            v-model="email"
            type="email"
            placeholder="papa@ejemplo.com"
            required
            :disabled="loading"
          />
        </div>

        <div class="checkbox-group">
          <input
            type="checkbox"
            id="human-check"
            v-model="isHuman"
            :disabled="loading"
          />
          <label for="human-check">
            Soy humano, entiendo que esta es una herramienta de apoyo y acepto usar este portal.
          </label>
        </div>

        <button type="submit" class="submit-btn" :disabled="loading">
          {{ loading ? 'Enviando enlace...' : 'Enviar enlace mágico' }}
        </button>
      </form>

      <div v-if="successMessage" class="message success">
        {{ successMessage }}
      </div>
      <div v-if="errorMessage" class="message error">
        {{ errorMessage }}
      </div>
    </div>
  </div>
</template>

<style scoped>
.login-container {
  display: flex;
  justify-content: center;
  align-items: center;
  padding: 1rem 0.25rem;
}

.login-card {
  position: relative;
  width: 100%;
  max-width: 440px;
  box-sizing: border-box;
  background-color: var(--felt-white);
  background-image: var(--felt-fiber);
  padding: 2.25rem 1.85rem;
  border-radius: 28px 22px 30px 24px / 22px 28px 24px 26px;
  border: 2.5px dashed var(--felt-gold);
  box-shadow:
    0 0 0 7px var(--felt-white),
    var(--felt-depth),
    0 12px 24px -4px rgba(7, 0, 44, 0.16);
  text-align: center;
}

.btn-tl { top: 14px; left: 14px; --btn-color: var(--felt-sky); transform: rotate(-10deg); }
.btn-tr { top: 14px; right: 14px; --btn-color: var(--felt-coral); transform: rotate(8deg); }

.magic-badge {
  display: inline-block;
  margin-bottom: 0.85rem;
  padding: 0.28rem 0.85rem;
  border-radius: 999px;
  background-color: var(--felt-gold);
  background-image: var(--felt-fiber);
  color: var(--felt-ink);
  font-size: 0.75rem;
  font-weight: 900;
  text-transform: uppercase;
  letter-spacing: 0.04em;
  border: 1.5px dashed rgba(7, 0, 44, 0.32);
  box-shadow: 0 0 0 3px var(--felt-gold), 0 3px 6px rgba(7, 0, 44, 0.14);
  transform: rotate(-1.2deg);
}

.title {
  font-size: 1.65rem;
  color: var(--felt-ink);
  margin: 0 0 0.45rem;
}

.subtitle {
  font-size: 0.95rem;
  font-weight: 700;
  color: var(--felt-ink);
  opacity: 0.8;
  margin: 0 0 1.75rem;
  line-height: 1.45;
}

.login-form {
  display: flex;
  flex-direction: column;
  gap: 1.25rem;
}

.input-group {
  display: flex;
  flex-direction: column;
  text-align: left;
  gap: 0.4rem;
}

.input-group label {
  font-size: 0.88rem;
  font-weight: 800;
  color: var(--felt-ink);
}

.input-group input {
  padding: 0.82rem 1rem;
  font-family: inherit;
  font-size: 0.98rem;
  font-weight: 700;
  color: var(--felt-ink);
  background-color: var(--felt-cream);
  background-image: var(--felt-fiber);
  border: 2px dashed rgba(7, 0, 44, 0.28);
  border-radius: 16px 14px 17px 15px;
  box-shadow: inset 0 2px 4px rgba(7, 0, 44, 0.08);
  transition: border-color 0.2s, background-color 0.2s;
}

.input-group input:focus {
  outline: none;
  border-color: var(--felt-indigo);
  background-color: var(--felt-white);
}

.input-group input:disabled {
  opacity: 0.6;
}

.checkbox-group {
  display: flex;
  align-items: flex-start;
  gap: 0.7rem;
  text-align: left;
  padding: 0.85rem 0.95rem;
  border-radius: 16px;
  background-color: #e6f4df;
  background-image: var(--felt-fiber);
  border: 2px dashed var(--felt-green);
  box-shadow: 0 0 0 3px #e6f4df;
}

.checkbox-group input[type="checkbox"] {
  width: 20px;
  height: 20px;
  margin-top: 0.1rem;
  accent-color: var(--felt-indigo);
  cursor: pointer;
}

.checkbox-group label {
  font-size: 0.85rem;
  font-weight: 700;
  color: var(--felt-ink);
  line-height: 1.4;
  cursor: pointer;
}

.submit-btn {
  background-color: var(--felt-indigo);
  background-image: var(--felt-fiber-light);
  color: var(--felt-white);
  font-family: 'Fredoka', 'Nunito', sans-serif;
  border: 2px dashed rgba(255, 255, 255, 0.75);
  padding: 0.95rem 1.25rem;
  font-size: 1.05rem;
  font-weight: 600;
  border-radius: 18px 15px 20px 16px;
  box-shadow:
    0 0 0 4px var(--felt-indigo),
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

.message {
  margin-top: 1.35rem;
  padding: 0.9rem 1rem;
  border-radius: 14px;
  font-size: 0.88rem;
  font-weight: 800;
  line-height: 1.45;
}

.message.success {
  background-color: #e6f4df;
  color: var(--felt-ink);
  border: 2px dashed var(--felt-green);
}

.message.error {
  background-color: rgba(238, 68, 77, 0.12);
  color: var(--felt-coral);
  border: 2px dashed var(--felt-coral);
}
</style>