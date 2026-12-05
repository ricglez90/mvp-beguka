<script setup>
import { ref, onMounted, onUnmounted } from 'vue'
import { supabaseStoryteller } from '@/services/supabaseStoryteller'

const childName = ref('')
const childAge = ref('')
const selectedTheme = ref('')
const useFantasy = ref(false)
const isGenerating = ref(false)
const outOfCredits = ref(false)
const feedbackMessage = ref({ type: '', text: '' })

const showInstructions = ref(false)
const showHelp = ref(false)

const digitalStory = ref(null)
const pdfBase64Data = ref(null)

const availableCredits = ref(0)
const isLoadingCredits = ref(true)

// Estado para la experiencia de carga
const loadingStepIndex = ref(0)
const loadingProgress = ref(0)
let messageInterval = null
let progressInterval = null

const waitingPrompts = [
  '¿Qué animalito crees que va a salir en tu cuento de hoy?',
  'Si pudieras tener un superpoder esta noche, ¿cuál elegirías?',
  '¿Cómo crees que se llama el amigo secreto de esta historia?',
  '¿Cuál es tu parte favorita antes de irte a dormir?'
]
const currentWaitingPrompt = ref(waitingPrompts[0])

const getLoadingMessages = () => [
  `Beti-Lú está abriendo su cuaderno mágico para ${childName.value || 'tu peque'}...`,
  'Buscando al animalito perfecto para esta aventura...',
  'Tejiendo la historia paso a paso para que sea inolvidable...',
  'Dibujando las expresiones de Beti-Lú en cada página...',
  'Armando y doblando las hojas de tu mini-libro en PDF...',
  'Despertando la biblioteca mágica... ¡ya casi está listo!'
]

const clearLoadingTimers = () => {
  if (messageInterval) clearInterval(messageInterval)
  if (progressInterval) clearInterval(progressInterval)
  messageInterval = null
  progressInterval = null
}

const startLoadingExperience = () => {
  clearLoadingTimers()
  isGenerating.value = true
  loadingStepIndex.value = 0
  loadingProgress.value = 5
  currentWaitingPrompt.value =
    waitingPrompts[Math.floor(Math.random() * waitingPrompts.length)]

  messageInterval = setInterval(() => {
    const messages = getLoadingMessages()
    if (loadingStepIndex.value < messages.length - 1) {
      loadingStepIndex.value++
    }
  }, 4500)

  progressInterval = setInterval(() => {
    if (loadingProgress.value < 60) {
      loadingProgress.value += 4
    } else if (loadingProgress.value < 85) {
      loadingProgress.value += 1.5
    } else if (loadingProgress.value < 92) {
      loadingProgress.value += 0.4
    }
  }, 500)
}

const stopLoadingExperience = (wasSuccess = false) => {
  clearLoadingTimers()
  if (wasSuccess) {
    loadingProgress.value = 100
    setTimeout(() => {
      isGenerating.value = false
      loadingProgress.value = 0
    }, 250)
  } else {
    isGenerating.value = false
    loadingProgress.value = 0
  }
}

const ageOptions = [
  { value: '3-5', label: '3 a 5 años (Preescolar)' },
  { value: '6-8', label: '6 a 8 años (Infantil)' },
  { value: '9-11', label: '9 a 11 años (Preadolescente)' },
  { value: '12-15', label: '12 a 15 años (Adolescente)' }
]

const themeOptions = [
  { value: 'miedo_oscuridad', label: '🌙 Vencer el miedo a la oscuridad' },
  { value: 'empatia_hermanos', label: '🤝 Empatía y conflictos entre hermanos' },
  { value: 'responsabilidad', label: '🧹 Ayudar en casa (Responsabilidad)' },
  { value: 'honestidad', label: '🗣️ Decir la verdad (Honestidad)' },
  { value: 'autoestima', label: '⭐ Autoestima y confianza en sí mismo' },
  { value: 'paciencia', label: '🧘‍♀️ Tener paciencia y control de emociones' }
]

const handleGenerate = async () => {
  if (!childName.value || !childAge.value || !selectedTheme.value) return

  let success = false

  try {
    startLoadingExperience()
    outOfCredits.value = false
    showInstructions.value = false
    digitalStory.value = null
    feedbackMessage.value = { type: '', text: '' }

    const { data: { session } } = await supabaseStoryteller.auth.getSession()
    if (!session) throw new Error('Debes iniciar sesión')

    const payload = {
      nombre: childName.value,
      edad: childAge.value,
      tema: selectedTheme.value,
      usaFantasia: useFantasy.value
    }

    const respuesta = await fetch(`${import.meta.env.VITE_API_URL}/api/generar-cuento`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${session.access_token}`
      },
      body: JSON.stringify(payload)
    })

    if (!respuesta.ok) {
      const errorData = await respuesta.json()
      if (respuesta.status === 403) outOfCredits.value = true
      throw new Error(errorData.error || 'Error del servidor')
    }

    const data = await respuesta.json()
    digitalStory.value = data.cuento
    pdfBase64Data.value = data.pdfBase64
    fetchCredits()

    feedbackMessage.value = {
      type: 'success',
      text: '¡Cuento generado! Léelo aquí o descarga el imprimible.'
    }
    success = true
  } catch (error) {
    feedbackMessage.value = { type: 'error', text: error.message }
  } finally {
    stopLoadingExperience(success)
  }
}

const downloadPDF = async () => {
  if (!pdfBase64Data.value) return

  try {
    const respuesta = await fetch(`data:application/pdf;base64,${pdfBase64Data.value}`)
    const blob = await respuesta.blob()

    const downloadUrl = window.URL.createObjectURL(blob)
    const link = document.createElement('a')
    link.href = downloadUrl
    link.setAttribute('download', `Cuento-magico-${childName.value}.pdf`)
    document.body.appendChild(link)
    link.click()

    link.remove()
    window.URL.revokeObjectURL(downloadUrl)

    showInstructions.value = true
  } catch (error) {
    console.error('Error al decodificar el PDF:', error)
    feedbackMessage.value = {
      type: 'error',
      text: 'Ocurrió un error al descargar el archivo. Por favor, intenta de nuevo.'
    }
  }
}

const resetForm = () => {
  digitalStory.value = null
  childName.value = ''
  feedbackMessage.value = { type: '', text: '' }
  showInstructions.value = false
}

const handleRequestCredits = async () => {
  try {
    const { data: { session } } = await supabaseStoryteller.auth.getSession()

    const respuesta = await fetch(`${import.meta.env.VITE_API_URL}/api/solicitar-creditos`, {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${session.access_token}`
      }
    })

    if (!respuesta.ok) throw new Error('Fallo al notificar')

    feedbackMessage.value = {
      type: 'success',
      text: '¡Solicitud enviada! Ya notificamos al administrador por correo.'
    }
    outOfCredits.value = false
  } catch (error) {
    feedbackMessage.value = {
      type: 'error',
      text: 'No pudimos enviar la solicitud. Intenta de nuevo más tarde.'
    }
  }
}

const fetchCredits = async () => {
  try {
    const { data: { session } } = await supabaseStoryteller.auth.getSession()
    if (!session) return

    const { data } = await supabaseStoryteller
      .from('profiles')
      .select('credits_available')
      .eq('id', session.user.id)
      .single()

    if (data) availableCredits.value = data.credits_available
  } catch (error) {
    console.error('Error obteniendo créditos:', error)
  } finally {
    isLoadingCredits.value = false
  }
}

onMounted(() => {
  fetchCredits()
})

onUnmounted(() => {
  clearLoadingTimers()
})
</script>

<template>
  <div class="start-container">
    <!-- 1. PANTALLA DE CARGA -->
    <div v-if="isGenerating" class="form-card loading-card">
      <span class="craft-btn btn-tl" aria-hidden="true"></span>
      <span class="craft-btn btn-tr" aria-hidden="true"></span>

      <div class="betilu-float">📖✨</div>

      <h3 class="loading-title">Creando tu cuento...</h3>
      <p class="loading-message">
        {{ getLoadingMessages()[loadingStepIndex] }}
      </p>

      <div class="progress-track">
        <div
          class="progress-fill"
          :style="{ width: `${Math.round(loadingProgress)}%` }"
        ></div>
      </div>
      <span class="progress-percent">{{ Math.round(loadingProgress) }}%</span>

      <div class="waiting-game">
        <span class="waiting-badge">💬 Mientras esperamos, pregúntale:</span>
        <p>"{{ currentWaitingPrompt }}"</p>
      </div>
    </div>

    <!-- 2. FORMULARIO -->
    <div v-else-if="!digitalStory" class="form-card">
      <span class="craft-btn btn-tl" aria-hidden="true"></span>
      <span class="craft-btn btn-tr" aria-hidden="true"></span>

      <div class="header-with-credits">
        <div>
          <h2 class="title">El Rincón de Lectura</h2>
          <p class="subtitle">Cuéntale a Beti-Lú qué reto quieren trabajar hoy y armará una historia a la medida de tu peque.</p>
        </div>

        <div class="header-actions">
          <div v-if="!isLoadingCredits" class="credits-badge" :class="{ empty: availableCredits === 0 }">
            ★ {{ availableCredits }} créditos
          </div>
          <button type="button" @click="showHelp = true" class="help-btn" aria-label="Abrir ayuda">
            ? Ayuda
          </button>
        </div>
      </div>

      <details class="why-stories-card" open>
        <summary class="why-stories-title">
          💡 ¿Por qué un cuento funciona mejor que un regaño?
        </summary>
        <div class="why-stories-grid">
          <div class="why-item">
            <strong>🧠 Aprenden y retienen más</strong>
            <p>El cerebro infantil recuerda hasta el doble cuando una enseñanza llega en forma de historia y no como una regla.</p>
          </div>
          <div class="why-item">
            <strong>🦸 Tu peque es el protagonista</strong>
            <p>Al escucharse dentro de la aventura, conecta con sus emociones y ensaya cómo resolver el reto sin sentirse juzgado.</p>
          </div>
          <div class="why-item">
            <strong>📖 Narrado por Beti-Lú</strong>
            <p>Cada cuento se adapta a su edad y viene listo para leer en pantalla o imprimir como mini-libro antes de dormir.</p>
          </div>
        </div>
      </details>

      <form @submit.prevent="handleGenerate" class="story-form">
        <div class="input-group">
          <label for="name">1. Nombre del protagonista</label>
          <input
            id="name"
            v-model="childName"
            type="text"
            placeholder="Ej. Sofía"
            required
            :disabled="isGenerating"
          />
        </div>

        <div class="input-group">
          <label for="age">2. ¿Qué edad tiene el lector?</label>
          <div class="select-wrapper">
            <select id="age" v-model="childAge" required :disabled="isGenerating">
              <option value="" disabled selected>Selecciona un rango de edad</option>
              <option v-for="option in ageOptions" :key="option.value" :value="option.value">
                {{ option.label }}
              </option>
            </select>
          </div>
        </div>

        <div class="input-group">
          <label for="theme">3. ¿Qué valor o reto trabajaremos hoy?</label>
          <div class="select-wrapper">
            <select id="theme" v-model="selectedTheme" required :disabled="isGenerating">
              <option value="" disabled selected>Selecciona el tema de la historia</option>
              <option v-for="option in themeOptions" :key="option.value" :value="option.value">
                {{ option.label }}
              </option>
            </select>
          </div>
        </div>

        <div class="checkbox-group">
          <input type="checkbox" id="fantasy-check" v-model="useFantasy" :disabled="isGenerating" />
          <label for="fantasy-check">
            <span>¿Agregar un animalito "villano travieso"? (Hace el reto más divertido y simbólico)</span>
          </label>
        </div>

        <button
          type="submit"
          class="submit-btn"
          :disabled="isGenerating || !childName || !childAge || !selectedTheme"
        >
          {{ isGenerating ? 'Creando e ilustrando magia...' : 'Generar Cuento' }}
        </button>
      </form>

      <div v-if="feedbackMessage.text" :class="['message', feedbackMessage.type]">
        <p>{{ feedbackMessage.text }}</p>
        <button v-if="outOfCredits" @click="handleRequestCredits" class="request-btn">
          Solicitar más créditos
        </button>
      </div>
    </div>

    <!-- 3. LECTOR DIGITAL -->
    <div v-else class="reader-card">
      <span class="craft-btn btn-tl" aria-hidden="true"></span>
      <span class="craft-btn btn-tr" aria-hidden="true"></span>

      <div class="reader-header">
        <h2>{{ digitalStory.titulo }}</h2>
        <div class="reader-header-actions">
          <button @click="resetForm" class="back-btn">← Crear otro cuento</button>
          <button type="button" @click="showHelp = true" class="help-btn" aria-label="Abrir ayuda">
            ? Ayuda
          </button>
        </div>
      </div>

      <div class="story-feed">
        <div v-for="(pagina, index) in digitalStory.paginas" :key="index" class="story-page">
          <div class="digital-illustration" v-html="pagina.svg"></div>
          <p>{{ pagina.texto }}</p>
        </div>
      </div>

      <div class="reader-actions">
        <button @click="downloadPDF" class="download-btn">
          🖨️ Descargar versión para Imprimir y Armar
        </button>
      </div>

      <div v-if="showInstructions" class="zine-instructions">
        <h3>✂️ Cómo armar tu Mini-Libro</h3>

        <div class="instructions-layout">
          <div class="instructions-image">
            <img src="@/assets/fanzine_DIY.jpg" alt="Diagrama de armado del Zine" />
          </div>

          <div class="instructions-text">
            <ol>
              <li>Imprime el PDF asegurándote de usar <strong>"Tamaño Real"</strong> y <strong>"Vertical"</strong> en tu impresora.</li>
              <li>Dobla la hoja a la mitad a lo largo (como un hot dog) y desdobla.</li>
              <li>Dobla la hoja a la mitad a lo ancho (como una hamburguesa) y desdobla.</li>
              <li>Lleva los extremos superior e inferior hacia el centro y marca los dobleces.</li>
              <li>Corta con tijeras <strong>solo la línea roja punteada</strong> en el centro de la hoja.</li>
              <li>Abre la hoja, dóblala a lo largo, empuja los extremos hacia el centro (se formará una cruz) y ciérrala.</li>
            </ol>
            <p class="pro-tip">💡 Tip: La página 1 (la portada) siempre debe quedar al frente.</p>
          </div>
        </div>
      </div>
    </div>

    <!-- 4. MODAL DE AYUDA -->
    <div
      v-if="showHelp"
      class="help-overlay"
      role="dialog"
      aria-modal="true"
      aria-labelledby="help-modal-title"
      @click.self="showHelp = false"
    >
      <div class="help-modal">
        <button type="button" class="help-close" @click="showHelp = false" aria-label="Cerrar ayuda">
          ✕
        </button>

        <h3 id="help-modal-title" class="help-title">📖 Guía rápida de El Rincón de Lectura</h3>
        <p class="help-intro">
          Todo lo que necesitas saber para crear cuentos con Beti-Lú y usar tus créditos.
        </p>

        <div class="help-section">
          <h4>✨ ¿Cómo crear y leer un cuento?</h4>
          <ol>
            <li><strong>Personalízalo:</strong> Escribe el nombre de tu peque (será el protagonista), elige su edad y el tema o valor que quieren trabajar.</li>
            <li><strong>Villano travieso (opcional):</strong> Activa esta casilla si quieres que un animalito divertido represente el reto de la historia.</li>
            <li><strong>Genera y espera unos segundos:</strong> Beti-Lú escribirá e ilustrará 8 páginas hechas a la medida (puede tardar entre 15 y 30 segundos).</li>
            <li><strong>Lee o imprime:</strong> Disfrútalo directo en tu celular o descarga el PDF para armar un mini-libro de papel en casa.</li>
          </ol>
        </div>

        <div class="help-section credits-info">
          <h4>★ ¿Cómo funcionan los créditos?</h4>
          <ul>
            <li><strong>1 crédito = 1 cuento completo</strong> (incluye la vista digital y el mini-libro en PDF).</li>
            <li>Siempre puedes ver tu saldo en la insignia amarilla <strong>★</strong> en la parte superior.</li>
            <li><strong>¿Se te acabaron?</strong> Al llegar a 0 verás el botón <em>"Solicitar más créditos"</em>. Al presionarlo, nos llega un aviso automático para recargar tu cuenta sin costo durante esta etapa piloto.</li>
          </ul>
        </div>

        <div class="help-tip">
          💬 <strong>Tip de lectura:</strong> Lee el cuento en voz alta interpretando a Beti-Lú y, al terminar, pregúntale a tu peque qué le gustó más de su aventura.
        </div>

        <button type="button" class="help-cta" @click="showHelp = false">
          ¡Entendido, a crear!
        </button>
      </div>
    </div>
  </div>
</template>

<style scoped>
.start-container {
  display: flex;
  justify-content: center;
  align-items: flex-start;
  padding: 0.5rem 0.25rem;
}

.form-card,
.reader-card {
  position: relative;
  width: 100%;
  box-sizing: border-box;
  background-color: var(--felt-white);
  background-image: var(--felt-fiber);
  border-radius: 28px 22px 30px 24px / 22px 28px 24px 26px;
  border: 2.5px dashed var(--felt-gold);
  box-shadow:
    0 0 0 7px var(--felt-white),
    var(--felt-depth),
    0 12px 24px -4px rgba(7, 0, 44, 0.16);
}

.form-card {
  max-width: 500px;
  padding: 2.25rem 1.75rem;
}

.reader-card {
  max-width: 600px;
  padding: 2.25rem 1.75rem;
}

.btn-tl { top: 14px; left: 14px; --btn-color: var(--felt-gold); transform: rotate(-10deg); }
.btn-tr { top: 14px; right: 14px; --btn-color: var(--felt-purple); transform: rotate(8deg); }

/* Pantalla de carga */
.loading-card {
  text-align: center;
  padding: 2.5rem 1.75rem;
}

.betilu-float {
  font-size: 3.2rem;
  width: 96px;
  margin: 0.25rem auto 0.85rem;
  animation: float 2.4s ease-in-out infinite;
}

@keyframes float {
  0%, 100% { transform: translateY(0); }
  50% { transform: translateY(-8px); }
}

.loading-title {
  margin: 0 0 0.45rem;
  font-size: 1.4rem;
  color: var(--felt-ink);
}

.loading-message {
  min-height: 2.8rem;
  font-size: 0.96rem;
  font-weight: 700;
  color: var(--felt-ink);
  opacity: 0.82;
  margin: 0 0 1.15rem;
  line-height: 1.45;
}

.progress-track {
  width: 100%;
  height: 12px;
  background-color: var(--felt-cream);
  border: 1.5px dashed rgba(7, 0, 44, 0.22);
  border-radius: 999px;
  overflow: hidden;
}

.progress-fill {
  height: 100%;
  background: linear-gradient(90deg, var(--felt-purple), var(--felt-indigo));
  border-radius: 999px;
  transition: width 0.4s ease;
}

.progress-percent {
  display: inline-block;
  margin-top: 0.45rem;
  font-size: 0.84rem;
  font-weight: 900;
  color: var(--felt-indigo);
}

.waiting-game {
  margin-top: 1.4rem;
  padding: 1rem 1.1rem;
  background-color: var(--felt-cream);
  background-image: var(--felt-fiber);
  border: 2px dashed var(--felt-gold);
  border-radius: 16px;
}

.waiting-badge {
  display: block;
  font-size: 0.8rem;
  font-weight: 900;
  color: var(--felt-ink);
  margin-bottom: 0.35rem;
}

.waiting-game p {
  margin: 0;
  font-size: 0.94rem;
  font-weight: 700;
  color: var(--felt-ink);
  font-style: italic;
  line-height: 1.45;
}

.header-with-credits {
  display: flex;
  flex-wrap: wrap;
  justify-content: space-between;
  align-items: flex-start;
  gap: 0.75rem;
  margin: 0.35rem 0 1.25rem;
}

.header-actions {
  display: flex;
  align-items: center;
  gap: 0.55rem;
  flex-wrap: wrap;
}

.help-btn {
  background-color: var(--felt-cream);
  background-image: var(--felt-fiber);
  color: var(--felt-indigo);
  padding: 0.38rem 0.8rem;
  border-radius: 999px;
  font-family: inherit;
  font-weight: 900;
  font-size: 0.82rem;
  border: 2px dashed var(--felt-indigo);
  cursor: pointer;
  transition: transform 0.12s ease, background-color 0.15s ease;
}

.help-btn:hover {
  transform: translateY(-1px);
  background-color: var(--felt-white);
}

.title {
  font-size: 1.65rem;
  color: var(--felt-ink);
  margin: 0 0 0.25rem;
}

.subtitle {
  font-size: 0.92rem;
  font-weight: 700;
  color: var(--felt-ink);
  opacity: 0.78;
  margin: 0;
}

.credits-badge {
  background-color: var(--felt-gold);
  background-image: var(--felt-fiber);
  color: var(--felt-ink);
  padding: 0.38rem 0.85rem;
  border-radius: 999px;
  font-weight: 900;
  font-size: 0.82rem;
  border: 2px dashed rgba(7, 0, 44, 0.3);
  box-shadow: 0 0 0 3px var(--felt-gold), var(--felt-depth), 0 4px 8px rgba(7, 0, 44, 0.14);
  transform: rotate(1.5deg);
}

.credits-badge.empty {
  background-color: var(--felt-coral);
  background-image: var(--felt-fiber-light);
  color: var(--felt-white);
  border-color: rgba(255, 255, 255, 0.75);
  box-shadow: 0 0 0 3px var(--felt-coral);
}

.story-form {
  display: flex;
  flex-direction: column;
  gap: 1.25rem;
}

.input-group {
  display: flex;
  flex-direction: column;
  gap: 0.4rem;
}

.input-group label {
  font-size: 0.9rem;
  font-weight: 800;
  color: var(--felt-ink);
}

.input-group input,
.input-group select {
  width: 100%;
  padding: 0.82rem 1rem;
  font-family: inherit;
  font-size: 0.96rem;
  font-weight: 700;
  color: var(--felt-ink);
  background-color: var(--felt-cream);
  background-image: var(--felt-fiber);
  border: 2px dashed rgba(7, 0, 44, 0.28);
  border-radius: 16px 14px 17px 15px;
  box-shadow: inset 0 2px 4px rgba(7, 0, 44, 0.08);
  box-sizing: border-box;
  -webkit-appearance: none;
  appearance: none;
}

.select-wrapper {
  position: relative;
}

.select-wrapper::after {
  content: '▼';
  font-size: 0.75rem;
  color: var(--felt-indigo);
  position: absolute;
  right: 1rem;
  top: 50%;
  transform: translateY(-50%);
  pointer-events: none;
}

.input-group input:focus,
.input-group select:focus {
  outline: none;
  border-color: var(--felt-indigo);
  background-color: var(--felt-white);
}

.checkbox-group {
  display: flex;
  align-items: flex-start;
  gap: 0.75rem;
  padding: 0.9rem 1rem;
  border-radius: 16px;
  background-color: rgba(141, 59, 198, 0.09);
  background-image: var(--felt-fiber);
  border: 2px dashed var(--felt-purple);
}

.checkbox-group input[type="checkbox"] {
  width: 20px;
  height: 20px;
  margin-top: 0.1rem;
  accent-color: var(--felt-purple);
  cursor: pointer;
}

.checkbox-group label {
  font-size: 0.86rem;
  font-weight: 700;
  color: var(--felt-ink);
  line-height: 1.4;
  cursor: pointer;
}

.submit-btn,
.download-btn {
  width: 100%;
  padding: 0.95rem 1.25rem;
  font-family: 'Fredoka', 'Nunito', sans-serif;
  font-size: 1.08rem;
  font-weight: 600;
  color: var(--felt-white);
  border-radius: 18px 15px 20px 16px;
  border: 2px dashed rgba(255, 255, 255, 0.75);
  cursor: pointer;
  transition: transform 0.12s ease;
}

.submit-btn {
  background-color: var(--felt-indigo);
  background-image: var(--felt-fiber-light);
  box-shadow: 0 0 0 4px var(--felt-indigo), var(--felt-depth), 0 6px 14px rgba(7, 0, 44, 0.2);
}

.download-btn {
  background-color: var(--felt-purple);
  background-image: var(--felt-fiber-light);
  box-shadow: 0 0 0 4px var(--felt-purple), var(--felt-depth), 0 6px 14px rgba(7, 0, 44, 0.2);
}

.submit-btn:hover:not(:disabled),
.download-btn:hover:not(:disabled) {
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
  text-align: center;
  line-height: 1.45;
}

.message p { margin: 0; }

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

.request-btn {
  margin-top: 0.85rem;
  width: 100%;
  padding: 0.75rem 1rem;
  border-radius: 14px;
  background-color: var(--felt-gold);
  background-image: var(--felt-fiber);
  color: var(--felt-ink);
  font-family: inherit;
  font-weight: 900;
  border: 2px dashed rgba(7, 0, 44, 0.32);
  box-shadow: 0 0 0 3px var(--felt-gold);
  cursor: pointer;
}

/* Lector digital */
.reader-header {
  display: flex;
  flex-direction: column;
  align-items: center;
  margin-bottom: 1.5rem;
  padding-bottom: 1rem;
  border-bottom: 2px dashed rgba(7, 0, 44, 0.18);
}

.reader-header h2 {
  color: var(--felt-ink);
  margin: 0 0 0.75rem;
  text-align: center;
  font-size: 1.55rem;
}

.reader-header-actions {
  display: flex;
  align-items: center;
  gap: 0.6rem;
  flex-wrap: wrap;
  justify-content: center;
}

.back-btn {
  background-color: var(--felt-cream);
  color: var(--felt-indigo);
  font-family: inherit;
  font-weight: 800;
  font-size: 0.88rem;
  padding: 0.4rem 0.9rem;
  border-radius: 999px;
  border: 1.5px dashed var(--felt-indigo);
  cursor: pointer;
}

.story-feed {
  display: flex;
  flex-direction: column;
  gap: 1.25rem;
}

.story-page {
  background-color: var(--felt-cream);
  background-image: var(--felt-fiber);
  border: 2px dashed var(--felt-sky);
  border-radius: 20px 16px 22px 17px;
  box-shadow: 0 0 0 4px var(--felt-cream), var(--felt-depth);
  padding: 1.4rem;
  display: flex;
  flex-direction: column;
  align-items: center;
  text-align: center;
}

.story-page p {
  font-size: 1.05rem;
  font-weight: 700;
  color: var(--felt-ink);
  line-height: 1.55;
  margin: 0;
}

.digital-illustration {
  width: 160px;
  height: 110px;
  margin-bottom: 0.9rem;
  display: flex;
  justify-content: center;
  align-items: center;
}

.digital-illustration :deep(svg),
.digital-illustration :deep(img) {
  width: 100%;
  height: 100%;
  object-fit: contain;
  display: block;
}

.reader-actions {
  margin-top: 1.75rem;
}

/* Guía del Zine */
.zine-instructions {
  margin-top: 1.75rem;
  background-color: #e6f4df;
  background-image: var(--felt-fiber);
  border: 2px dashed var(--felt-green);
  box-shadow: 0 0 0 4px #e6f4df;
  border-radius: 20px;
  padding: 1.4rem;
  text-align: left;
}

.zine-instructions h3 {
  color: var(--felt-ink);
  margin: 0 0 1.1rem;
  font-size: 1.2rem;
  text-align: center;
}

.instructions-layout {
  display: flex;
  flex-direction: column;
  gap: 1.25rem;
  align-items: center;
}

.instructions-image {
  width: 100%;
  max-width: 480px;
}

.instructions-image img {
  width: 100%;
  height: auto;
  border-radius: 14px;
  border: 2px dashed rgba(7, 0, 44, 0.25);
  display: block;
}

.instructions-text ol {
  padding-left: 1.25rem;
  color: var(--felt-ink);
  font-size: 0.94rem;
  font-weight: 700;
  line-height: 1.6;
  margin: 0 0 1rem;
}

.instructions-text li {
  margin-bottom: 0.5rem;
}

.pro-tip {
  background-color: #fde3a7;
  color: var(--felt-ink);
  padding: 0.75rem 1rem;
  border-radius: 12px;
  font-size: 0.86rem;
  font-weight: 800;
  margin: 0;
  border: 1.5px dashed var(--felt-gold);
}

.why-stories-card {
  background-color: #f8fafc;
  border: 1px solid #e2e8f0;
  border-radius: 12px;
  padding: 1rem 1.25rem;
  margin-bottom: 1.5rem;
}

.why-stories-title {
  font-weight: 700;
  font-size: 0.95rem;
  color: #1e293b;
  cursor: pointer;
  list-style: none;
}

.why-stories-grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(180px, 1fr));
  gap: 1rem;
  margin-top: 0.85rem;
}

.why-item strong {
  display: block;
  font-size: 0.88rem;
  color: #0f172a;
  margin-bottom: 0.25rem;
}

.why-item p {
  margin: 0;
  font-size: 0.82rem;
  line-height: 1.4;
  color: #475569;
}

/* Modal de ayuda */
.help-overlay {
  position: fixed;
  inset: 0;
  background-color: rgba(7, 0, 44, 0.55);
  display: flex;
  justify-content: center;
  align-items: center;
  padding: 1rem;
  z-index: 1000;
}

.help-modal {
  position: relative;
  width: 100%;
  max-width: 500px;
  max-height: 88vh;
  overflow-y: auto;
  box-sizing: border-box;
  background-color: var(--felt-white);
  background-image: var(--felt-fiber);
  border-radius: 26px 22px 28px 24px / 22px 26px 24px 26px;
  border: 2.5px dashed var(--felt-indigo);
  box-shadow:
    0 0 0 6px var(--felt-white),
    var(--felt-depth),
    0 18px 36px rgba(7, 0, 44, 0.28);
  padding: 1.75rem 1.5rem;
  text-align: left;
}

.help-close {
  position: absolute;
  top: 14px;
  right: 14px;
  width: 34px;
  height: 34px;
  border-radius: 50%;
  background-color: var(--felt-cream);
  color: var(--felt-ink);
  border: 2px dashed rgba(7, 0, 44, 0.28);
  font-size: 1rem;
  font-weight: 900;
  cursor: pointer;
  display: flex;
  align-items: center;
  justify-content: center;
}

.help-close:hover {
  background-color: var(--felt-gold);
}

.help-title {
  margin: 0 2rem 0.35rem 0;
  font-size: 1.32rem;
  color: var(--felt-ink);
}

.help-intro {
  margin: 0 0 1.15rem;
  font-size: 0.9rem;
  font-weight: 700;
  color: var(--felt-ink);
  opacity: 0.78;
  line-height: 1.45;
}

.help-section {
  background-color: var(--felt-cream);
  background-image: var(--felt-fiber);
  border: 2px dashed rgba(7, 0, 44, 0.18);
  border-radius: 16px;
  padding: 1rem 1.1rem;
  margin-bottom: 1rem;
}

.help-section.credits-info {
  background-color: rgba(253, 227, 167, 0.38);
  border-color: var(--felt-gold);
}

.help-section h4 {
  margin: 0 0 0.6rem;
  font-size: 0.98rem;
  color: var(--felt-ink);
}

.help-section ol,
.help-section ul {
  margin: 0;
  padding-left: 1.2rem;
  font-size: 0.88rem;
  font-weight: 700;
  color: var(--felt-ink);
  line-height: 1.55;
}

.help-section li {
  margin-bottom: 0.4rem;
}

.help-section li:last-child {
  margin-bottom: 0;
}

.help-tip {
  background-color: #e6f4df;
  border: 2px dashed var(--felt-green);
  border-radius: 14px;
  padding: 0.85rem 1rem;
  font-size: 0.86rem;
  font-weight: 700;
  color: var(--felt-ink);
  line-height: 1.45;
  margin-bottom: 1.2rem;
}

.help-cta {
  width: 100%;
  padding: 0.85rem 1.2rem;
  font-family: 'Fredoka', 'Nunito', sans-serif;
  font-size: 1.02rem;
  font-weight: 600;
  color: var(--felt-white);
  background-color: var(--felt-indigo);
  background-image: var(--felt-fiber-light);
  border-radius: 16px;
  border: 2px dashed rgba(255, 255, 255, 0.75);
  box-shadow: 0 0 0 4px var(--felt-indigo), var(--felt-depth);
  cursor: pointer;
}

.help-cta:hover {
  transform: translateY(-1px);
}
</style>