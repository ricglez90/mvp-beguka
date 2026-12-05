<template>
  <div class="felt-app">
    <!-- DECORACIÓN DE FONDO: RECORTES DE FIELTRO COSIDOS -->
    <div class="felt-bg-decor" aria-hidden="true">
      <!-- Estrella dorada (arriba izquierda) -->
      <svg class="felt-cutout cutout-star-1" viewBox="0 0 100 100">
        <path
          d="M50 8 L61 35 L90 38 L68 57 L75 86 L50 71 L25 86 L32 57 L10 38 L39 35 Z"
          fill="#f8bb4a"
        />
        <path
          d="M50 17 L58 38 L81 40 L63 55 L69 77 L50 65 L31 77 L37 55 L19 40 L42 38 Z"
          fill="none"
          stroke="#fffae4"
          stroke-width="2.5"
          stroke-dasharray="5 4"
          stroke-linecap="round"
        />
      </svg>

      <!-- Nube azul cielo (derecha centro-arriba) -->
      <svg class="felt-cutout cutout-cloud" viewBox="0 0 130 85">
        <path
          d="M32 72 H98 C111 72 120 63 120 51 C120 40 112 31 101 30 C98 16 86 7 72 7 C60 7 49 14 45 24 C42 23 39 22 35 22 C21 22 10 33 10 47 C10 61 20 72 32 72 Z"
          fill="#00abf3"
        />
        <path
          d="M34 64 H96 C105 64 112 58 112 50 C112 42 106 37 96 36 C93 24 84 15 72 15 C62 15 54 21 50 30 C45 29 41 29 36 29 C26 29 18 37 18 47 C18 57 25 64 34 64 Z"
          fill="none"
          stroke="#ffffff"
          stroke-width="2.5"
          stroke-dasharray="5 4"
          stroke-linecap="round"
        />
      </svg>

      <!-- Corazón coral (abajo izquierda) -->
      <svg class="felt-cutout cutout-heart" viewBox="0 0 100 95">
        <path
          d="M50 85 C20 65 8 46 8 29 C8 16 18 7 30 7 C39 7 46 12 50 19 C54 12 61 7 70 7 C82 7 92 16 92 29 C92 46 80 65 50 85 Z"
          fill="#ee444d"
        />
        <path
          d="M50 76 C26 59 16 44 16 30 C16 21 23 15 31 15 C39 15 45 20 50 27 C55 20 61 15 69 15 C77 15 84 21 84 30 C84 44 74 59 50 76 Z"
          fill="none"
          stroke="#fffae4"
          stroke-width="2.5"
          stroke-dasharray="5 4"
          stroke-linecap="round"
        />
      </svg>

      <!-- Estrella verde (abajo derecha) -->
      <svg class="felt-cutout cutout-star-2" viewBox="0 0 100 100">
        <path
          d="M50 8 L61 35 L90 38 L68 57 L75 86 L50 71 L25 86 L32 57 L10 38 L39 35 Z"
          fill="#89cb72"
        />
        <path
          d="M50 17 L58 38 L81 40 L63 55 L69 77 L50 65 L31 77 L37 55 L19 40 L42 38 Z"
          fill="none"
          stroke="#fffae4"
          stroke-width="2.5"
          stroke-dasharray="5 4"
          stroke-linecap="round"
        />
      </svg>
    </div>
    <!-- BARRA SUPERIOR FIJA -->
    <header class="felt-header">
      <div class="header-left">
        <router-link :to="{ name: 'home' }" class="back-btn" title="Volver al inicio">←</router-link>
        <div class="brand-badge">
          <span class="avatar-patch" aria-hidden="true">
            <img :src="betiluAvatar" alt="Beti-Lú" class="avatar-img" />
          </span>
          <div>
            <h1>Diccionario de Beti-Lú</h1>
            <p class="subtitle">Traductor de emociones · 3 a 10 años</p>
          </div>
        </div>
      </div>

      <div class="header-right">
        <div class="age-selector" role="group" aria-label="Edad de tu hijo o hija">
          <button
            v-for="bucket in ageOptions"
            :key="bucket.value"
            type="button"
            class="age-pill"
            :class="{ active: selectedAge === bucket.value }"
            @click="selectedAge = bucket.value"
          >
            {{ bucket.label }}
          </button>
        </div>

        <div class="credits-patch" :class="{ empty: creditsAvailable === 0 }">
          <span>★</span>
          <span>{{ creditsAvailable ?? '—' }} créditos</span>
        </div>
        <button
          type="button"
          class="help-btn"
          title="Guía rápida de uso"
          aria-label="Abrir guía rápida de uso"
          @click="showHelp = true"
        >
          ?
        </button>
      </div>
    </header>

    <!-- ÁREA DE CONVERSACIÓN -->
    <main ref="chatFeedRef" class="chat-feed">
      <!-- Bienvenida inicial -->
      <section v-if="messages.length === 0" class="welcome-stage">
        <div class="welcome-patch">
        <span class="craft-btn btn-tl" aria-hidden="true"></span>
          <span class="craft-btn btn-tr" aria-hidden="true"></span>
          <span class="craft-btn btn-bl" aria-hidden="true"></span>
          <span class="craft-btn btn-br" aria-hidden="true"></span>
          <div class="welcome-avatar">
            <span class="avatar-patch">
                <img :src="betiluAvatar" alt="Beti-Lú" class="avatar-img" />
            </span>
          </div>
          <h2>¡Hola! Soy Beti-Lú</h2>
          <p>
            Cuéntame qué dijo o hizo tu peque (eligiendo primero su edad arriba) y te
            ayudo a traducir qué podría estar sintiendo.
          </p>
          <div class="disclaimer-pill" role="note">
            <span class="disclaimer-badge">Importante</span>
            <p>
                Herramienta psicoeducativa de apoyo: <strong>no sustituye a un profesional de la salud mental</strong>.
                Por privacidad, <strong>evita escribir nombres reales</strong>.
            </p>
        </div>
        </div>

        <!-- Accesos rápidos gratuitos -->
        <div class="chips-section">
          <div class="chips-header">
            <span>Situaciones frecuentes</span>
            <span class="free-tag">Gratis · 0 créditos</span>
          </div>

          <div v-if="loadingChips" class="chips-loading">Cargando accesos rápidos...</div>
          <div v-else class="chips-grid">
            <button
              v-for="(chip, idx) in chips"
              :key="chip.id"
              type="button"
              class="felt-chip"
              :class="`chip-accent-${idx % 4}`"
              :disabled="sending"
              @click="sendChip(chip)"
            >
              {{ chip.label }}
            </button>
          </div>
        </div>
      </section>

      <!-- Historial de mensajes -->
      <div v-else class="messages-list">
        <article
          v-for="msg in messages"
          :key="msg.id"
          class="msg-row"
          :class="msg.role"
        >
          <!-- MENSAJE DEL USUARIO -->
          <div v-if="msg.role === 'user'" class="user-bubble">
            <span class="msg-meta">
              {{ ageLabel(msg.ageBucket) }}
              <template v-if="msg.isChip"> · Acceso rápido</template>
            </span>
            <p>{{ msg.text }}</p>
          </div>

          <!-- RESPUESTA: CRISIS (SIN BETI-LÚ) -->
          <div
            v-else-if="msg.data?.safety_level === 'CRISIS'"
            class="institutional-card crisis-card"
          >
            <div class="inst-header">
              <span class="inst-badge crisis-badge">Atención prioritaria</span>
              <span class="zero-credit-note">0 créditos consumidos</span>
            </div>
            <h3>{{ msg.data.payload.title }}</h3>
            <p>{{ msg.data.payload.message }}</p>
            <div v-if="msg.data.payload.helplines?.length" class="helplines-row">
              <span
                v-for="line in msg.data.payload.helplines"
                :key="line"
                class="helpline-chip"
              >
                Línea de ayuda: {{ line }}
              </span>
            </div>
          </div>

          <!-- RESPUESTA: ALERTA CLÍNICA / FUERA DE ALCANCE / BRECHA / ERROR -->
          <div
            v-else-if="!msg.data?.betilu_active"
            class="institutional-card info-card"
          >
            <div class="inst-header">
              <span class="inst-badge info-badge">
                {{ msg.data?.status === 'GRAPH_GAP' ? 'Aprendiendo' : 'Aviso importante' }}
              </span>
              <span class="zero-credit-note">0 créditos consumidos</span>
            </div>
            <h3 v-if="msg.data?.payload?.title">{{ msg.data.payload.title }}</h3>
            <p>{{ msg.data?.payload?.message || msg.errorText }}</p>
          </div>

          <!-- RESPUESTA NORMAL: BETI-LÚ + GUÍA PARA ADULTO -->
          <div v-else class="betilu-card">
            <div class="betilu-card-top">
              <span class="tag-pill emotion-pill">{{ msg.data.payload.emocion_clave }}</span>
              <span class="tag-pill need-pill">{{ msg.data.payload.necesidad_base }}</span>
            </div>

            <div class="betilu-voice-patch">
              <div class="layer-title">
                <span class="mini-avatar">
                    <img :src="betiluAvatar" alt="Beti-Lú" class="avatar-img" />
                </span>
                <span>Lo que podría estar sintiendo (Beti-Lú)</span>
              </div>
              <p class="betilu-quote">“{{ msg.data.payload.traduccion_betilu }}”</p>
            </div>

            <div class="adult-guide-patch">
              <div class="layer-title">
                <span>Guía práctica para ti</span>
              </div>
              <p>{{ msg.data.payload.guia_adulto }}</p>
            </div>

            <p v-if="msg.data.payload.nota_cautela" class="caution-note">
              <strong>Nota:</strong> {{ msg.data.payload.nota_cautela }}
            </p>

            <div class="card-footer">
              <div v-if="msg.data.interaction_id" class="feedback-group">
                <span>¿Te sirvió esta traducción?</span>
                <button
                  type="button"
                  class="fb-btn"
                  :class="{ selected: msg.helpful === true }"
                  :disabled="msg.helpful !== null"
                  @click="rateInteraction(msg, true)"
                >
                  Sí
                </button>
                <button
                  type="button"
                  class="fb-btn"
                  :class="{ selected: msg.helpful === false }"
                  :disabled="msg.helpful !== null"
                  @click="rateInteraction(msg, false)"
                >
                  No tanto
                </button>
              </div>
              <div class="guide-download-row">
                <button
                  type="button"
                  class="download-guide-btn"
                  :disabled="isExporting"
                  @click="handleDownloadGuide(msg)"
                >
                  {{ isExporting ? 'Generando imagen...' : '📥 Descargar guía (4:5)' }}
                </button>
              </div>
              <span class="credit-used-tag">
                {{ msg.data.credits_charged > 0 ? '-1 crédito' : 'Gratis' }}
              </span>
            </div>
          </div>
        </article>

        <div v-if="sending" class="typing-patch">
          <span class="dot"></span>
          <span class="dot"></span>
          <span class="dot"></span>
          <span>Beti-Lú está pensando...</span>
        </div>
      </div>
    </main>

    <!-- COMPOSITOR INFERIOR FIJO -->
    <footer class="composer-bar">
      <div v-if="messages.length > 0 && chips.length > 0" class="quick-strip">
        <button
          v-for="chip in chips"
          :key="chip.id"
          type="button"
          class="mini-chip"
          :disabled="sending"
          @click="sendChip(chip)"
        >
          {{ chip.label }}
        </button>
      </div>

      <form class="composer-form" @submit.prevent="sendFreeText">
        <textarea
          v-model="draftText"
          rows="1"
          maxlength="600"
          class="felt-input"
          :disabled="sending"
          placeholder="Escribe qué dijo o hizo tu peque (sin nombres reales)..."
          @keydown.enter.exact.prevent="sendFreeText"
        ></textarea>

        <button
          type="submit"
          class="send-btn"
          :disabled="sending || !draftText.trim()"
        >
          Enviar
        </button>
      </form>

      <div class="composer-meta">
        <span v-if="creditsAvailable === 0" class="low-credits-msg">
          Sin créditos para texto libre · Usa los accesos rápidos gratis arriba.
        </span>
        <span v-else>
          Consulta libre: 1 crédito · Accesos rápidos: gratis
        </span>
        <span>{{ draftText.length }}/600</span>
      </div>
    </footer>
    <TranslatorHelpModal v-model="showHelp" />
  </div>
</template>

<script setup>
import { computed, nextTick, onMounted, ref } from 'vue'
import { useRouter } from 'vue-router'
import { supabaseStoryteller } from '@/services/supabaseStoryteller'

import betiluAvatar from '@/assets/Beti-Lu perfil.png'

import TranslatorHelpModal from '@/views/emoTranslations/TranslatorHelpModal.vue'

const showHelp = ref(false)

const API_URL = (import.meta.env.VITE_BETILU_API_URL || 'http://localhost:8000').replace(/\/$/, '')
const router = useRouter()

const ageOptions = [
  { value: '3_5', label: '3–5 años' },
  { value: '6_7', label: '6–7 años' },
  { value: '8_10', label: '8–10 años' },
]

const visibleChips = computed(() =>
  chips.value.filter((c) => !c.age_bucket || c.age_bucket === selectedAge.value)
)

import { useGuideCardExport } from '@/composables/useGuideCardExport'

const { isExporting, exportGuideCard } = useGuideCardExport()

const handleDownloadGuide = (msg) => {
  const payload = msg?.data?.payload || {}
  const route = msg?.data?.route || {}

  const rawGuide = payload.guia_adulto
  const guiaTexto = Array.isArray(rawGuide)
    ? rawGuide.map((paso, i) => `${i + 1}. ${paso}`).join(' ')
    : rawGuide

  exportGuideCard({
    age_bucket: msg.ageBucket || msg?.data?.age_bucket || selectedAge.value,
    observable_id: route.observable?.id || 'guia',
    observable_label:
      route.observable?.canonical_text ||
      route.observable?.chip_label ||
      msg.topicLabel ||
      'Guía práctica para acompañar',
    guia_adulto: guiaTexto,
    nota_cautela: payload.nota_cautela || ''
  })
}
const selectedAge = ref('3_5')
const chips = ref([])
const loadingChips = ref(true)
const creditsAvailable = ref(null)
const draftText = ref('')
const sending = ref(false)
const messages = ref([])
const chatFeedRef = ref(null)

function ageLabel(bucket) {
  return ageOptions.find((a) => a.value === bucket)?.label || bucket
}

async function scrollToBottom() {
  await nextTick()
  if (chatFeedRef.value) {
    chatFeedRef.value.scrollTop = chatFeedRef.value.scrollHeight
  }
}

async function getAccessToken() {
  const { data } = await supabaseStoryteller.auth.getSession()
  return data?.session?.access_token || null
}

async function loadInitialData() {
  const { data: userData } = await supabaseStoryteller.auth.getUser()
  if (!userData?.user) {
    router.push({ name: 'StorytellerLogin' })
    return
  }

  // Despertar Render en segundo plano sin bloquear la pantalla
  fetch(`${API_URL}/health`).catch(() => {})

  // Consultar saldo y chips aprobados en paralelo directo desde Supabase
  const [profileRes, chipsRes] = await Promise.all([
    supabaseStoryteller
      .from('profiles')
      .select('credits_available')
      .eq('id', userData.user.id)
      .single(),
    supabaseStoryteller
      .from('betilu_ontology_entries')
      .select('observable_id, observable_label, chip_label, age_bucket, theme, chip_order')
      .eq('status', 'approved')
      .eq('is_quick_chip', true)
      .order('chip_order', { ascending: true }),
  ])

  if (profileRes.data) {
    creditsAvailable.value = profileRes.data.credits_available ?? 0
  }

  if (!chipsRes.error && chipsRes.data?.length > 0) {
    chips.value = chipsRes.data.map((row) => ({
      id: row.observable_id,
      category: row.theme,
      label: row.chip_label || row.observable_label,
      age_bucket: row.age_bucket,
    }))
    loadingChips.value = false
    return
  }

  // Fallback al JSON en Render mientras no haya chips aprobados en Supabase
  try {
    const res = await fetch(`${API_URL}/api/chips`)
    if (res.ok) {
      const json = await res.json()
      chips.value = json.chips || []
    }
  } catch (err) {
    console.error('Error cargando chips:', err)
  } finally {
    loadingChips.value = false
  }
}

async function callChatApi(payload, displayLabel, isChip = false) {
  if (sending.value) return

  const token = await getAccessToken()
  if (!token) {
    router.push({ name: 'StorytellerLogin' })
    return
  }

  messages.value.push({
    id: crypto.randomUUID(),
    role: 'user',
    text: displayLabel,
    ageBucket: selectedAge.value,
    isChip,
  })
  sending.value = true
  await scrollToBottom()

  try {
    const res = await fetch(`${API_URL}/api/chat`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${token}`,
      },
      body: JSON.stringify({
        age_bucket: selectedAge.value,
        ...payload,
      }),
    })

    if (res.status === 401) {
      router.push({ name: 'StorytellerLogin' })
      return
    }

    const body = await res.json().catch(() => ({}))

    if (!res.ok) {
      messages.value.push({
        id: crypto.randomUUID(),
        role: 'assistant',
        data: { betilu_active: false, status: 'ERROR', payload: {} },
        errorText:
          body.detail ||
          'No pudimos procesar tu consulta en este momento. Intenta de nuevo.',
      })
      return
    }

    if (typeof body.credits_remaining === 'number') {
      creditsAvailable.value = body.credits_remaining
    }

    messages.value.push({
      id: crypto.randomUUID(),
      role: 'assistant',
      data: body,
      helpful: null,
    })
  } catch (err) {
    messages.value.push({
      id: crypto.randomUUID(),
      role: 'assistant',
      data: { betilu_active: false, status: 'ERROR', payload: {} },
      errorText: 'Error de conexión con el servidor. Revisa tu internet e intenta de nuevo.',
    })
  } finally {
    sending.value = false
    await scrollToBottom()
  }
}

function sendChip(chip) {
  callChatApi({ chip_id: chip.id }, chip.label, true)
}

function sendFreeText() {
  const clean = draftText.value.trim()
  if (!clean || sending.value) return
  draftText.value = ''
  callChatApi({ text: clean }, clean, false)
}

async function rateInteraction(msg, isHelpful) {
  if (!msg.data?.interaction_id) return
  msg.helpful = isHelpful
  await supabaseStoryteller
    .from('betilu_chat_interactions')
    .update({ was_helpful: isHelpful })
    .eq('id', msg.data.interaction_id)
}

onMounted(loadInitialData)
</script>

<style scoped>
/* ============================================================================
   ESTÉTICA DE FIELTRO COSIDO A MANO · PALETA OFICIAL BETI-LÚ
   ============================================================================ */
.felt-app {
  --ink: #07002c;
  --cream: #fffae4;
  --white: #ffffff;
  --coral: #ee444d;
  --gold: #f8bb4a;
  --green: #89cb72;
  --sky: #00abf3;
  --purple: #8d3bc6;
  --indigo: #3c40ad;

  /* Textura de fibras de fieltro (oscura para parches claros, clara para parches oscuros) */
  --felt-fiber: url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='140' height='140'%3E%3Cfilter id='f'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.95' numOctaves='4' stitchTiles='stitch'/%3E%3CfeColorMatrix type='saturate' values='0'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23f)' opacity='0.11'/%3E%3C/svg%3E");
  --felt-fiber-light: url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='140' height='140'%3E%3Cfilter id='f'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.95' numOctaves='4' stitchTiles='stitch'/%3E%3CfeColorMatrix type='matrix' values='0 0 0 0 1  0 0 0 0 1  0 0 0 0 1  0 0 0 0.14 0'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23f)'/%3E%3C/svg%3E");

  /* Volumen acolchado reutilizable */
  --felt-depth: inset 0 2px 3px rgba(255, 255, 255, 0.5), inset 0 -3px 5px rgba(7, 0, 44, 0.12);
  --felt-drop: 0 7px 14px -3px rgba(7, 0, 44, 0.18), 0 3px 0 rgba(7, 0, 44, 0.12);

  display: flex;
  flex-direction: column;
  height: 100dvh;
  max-height: 100dvh;
  color: var(--ink);
  font-family: 'Nunito', system-ui, -apple-system, sans-serif;

  /* Tablero base de fieltro crema con ligero viñeteado cálido */
  background-color: var(--cream);
  background-image:
    radial-gradient(circle at 50% 0%, rgba(255, 255, 255, 0.55), transparent 65%),
    var(--felt-fiber);
}

h1, h2, h3 {
  font-family: 'Fredoka', 'Nunito', sans-serif;
  letter-spacing: 0.01em;
}

/* --- BARRA SUPERIOR (Tira de fieltro blanco cosida arriba) --- */
.felt-header {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: space-between;
  gap: 0.85rem;
  padding: 0.9rem 1.3rem;
  background-color: var(--white);
  background-image: var(--felt-fiber);
  border-bottom: 2.5px dashed rgba(60, 64, 173, 0.32);
  box-shadow:
    0 5px 0 var(--white),
    0 8px 16px rgba(7, 0, 44, 0.1);
  z-index: 10;
}

.header-left,
.header-right {
  display: flex;
  align-items: center;
  gap: 0.85rem;
  flex-wrap: wrap;
}

.back-btn {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 38px;
  height: 38px;
  border-radius: 14px 12px 15px 13px;
  background-color: var(--cream);
  background-image: var(--felt-fiber);
  color: var(--ink);
  text-decoration: none;
  font-weight: 900;
  font-size: 1.1rem;
  border: 2px dashed rgba(7, 0, 44, 0.3);
  box-shadow: 0 0 0 3px var(--cream), var(--felt-depth), 0 4px 6px rgba(7, 0, 44, 0.14);
  transition: transform 0.15s ease;
}

.back-btn:hover {
  transform: rotate(-4deg) translateY(-1px);
}

.brand-badge {
  display: flex;
  align-items: center;
  gap: 0.75rem;
}

/* Avatares: medalla de fieltro con costura interior */
.avatar-patch,
.welcome-avatar,
.mini-avatar {
  overflow: hidden;
  padding: 0;
  background-color: var(--purple);
  background-image: var(--felt-fiber-light);
  color: var(--white);
  font-weight: 900;
  display: inline-grid;
  place-items: center;
}

.avatar-patch {
  width: 44px;
  height: 44px;
  border-radius: 52% 48% 50% 50% / 48% 52% 48% 52%;
  border: 2px dashed rgba(255, 255, 255, 0.8);
  box-shadow: 0 0 0 4px var(--purple), 0 5px 10px rgba(7, 0, 44, 0.22);
}

.welcome-avatar {
  width: 74px;
  height: 74px;
  margin: 0 auto 0.85rem;
  border-radius: 48% 52% 51% 49% / 50% 48% 52% 50%;
  border: 2.5px dashed rgba(255, 255, 255, 0.85);
  box-shadow: 0 0 0 5px var(--purple), 0 8px 16px rgba(7, 0, 44, 0.22);
  transform: rotate(-2deg);
}

.mini-avatar {
  width: 28px;
  height: 28px;
  border-radius: 50%;
  border: 1.5px dashed rgba(255, 255, 255, 0.8);
  box-shadow: 0 0 0 2px var(--purple);
  font-size: 0.65rem;
}

.avatar-img {
  width: 100%;
  height: 100%;
  object-fit: cover;
  object-position: center top;
  display: block;
}

.brand-badge h1 {
  margin: 0;
  font-size: 1.12rem;
  font-weight: 700;
  line-height: 1.1;
}

.subtitle {
  margin: 0.1rem 0 0;
  font-size: 0.78rem;
  font-weight: 700;
  opacity: 0.75;
}

/* Selector de edad tipo tira de fieltro */
.age-selector {
  display: inline-flex;
  gap: 0.35rem;
  padding: 0.3rem;
  border-radius: 16px 14px 17px 15px;
  background-color: var(--cream);
  background-image: var(--felt-fiber);
  border: 2px dashed rgba(7, 0, 44, 0.2);
  box-shadow: inset 0 2px 4px rgba(7, 0, 44, 0.08);
}

.age-pill {
  border: 1.5px dashed transparent;
  background: transparent;
  color: var(--ink);
  font-family: inherit;
  font-weight: 800;
  font-size: 0.8rem;
  padding: 0.35rem 0.7rem;
  border-radius: 12px;
  cursor: pointer;
  transition: transform 0.12s ease, background-color 0.15s ease;
}

.age-pill.active {
  background-color: var(--indigo);
  background-image: var(--felt-fiber-light);
  color: var(--white);
  border-color: rgba(255, 255, 255, 0.6);
  box-shadow: 0 0 0 2px var(--indigo), var(--felt-depth), 0 3px 6px rgba(7, 0, 44, 0.2);
}

/* Parche de créditos tipo insignia amarilla */
.credits-patch {
  display: inline-flex;
  align-items: center;
  gap: 0.38rem;
  padding: 0.38rem 0.85rem;
  border-radius: 999px;
  background-color: var(--gold);
  background-image: var(--felt-fiber);
  color: var(--ink);
  font-weight: 900;
  font-size: 0.82rem;
  border: 2px dashed rgba(7, 0, 44, 0.32);
  box-shadow: 0 0 0 4px var(--gold), var(--felt-depth), 0 5px 10px rgba(7, 0, 44, 0.16);
  transform: rotate(1.2deg);
}

.credits-patch.empty {
  background-color: var(--coral);
  background-image: var(--felt-fiber-light);
  color: var(--white);
  border-color: rgba(255, 255, 255, 0.75);
  box-shadow: 0 0 0 4px var(--coral), var(--felt-depth), 0 5px 10px rgba(7, 0, 44, 0.18);
}

/* --- FEED DE CONVERSACIÓN --- */
.chat-feed {
  flex: 1;
  overflow-y: auto;
  padding: 1.5rem 1.15rem 2.25rem;
}

.welcome-stage,
.messages-list {
  max-width: 780px;
  margin: 0 auto;
}

/* Parche principal de bienvenida */
.welcome-patch {
  text-align: center;
  padding: 1.85rem 1.5rem;
  border-radius: 28px 22px 30px 24px / 22px 28px 24px 26px;
  background-color: var(--white);
  background-image: var(--felt-fiber);
  border: 2.5px dashed rgba(141, 59, 198, 0.5);
  box-shadow:
    0 0 0 7px var(--white),
    var(--felt-depth),
    0 12px 22px -4px rgba(7, 0, 44, 0.16);
  margin: 0.4rem 0.4rem 1.85rem;
}

.welcome-patch h2 {
  margin: 0 0 0.45rem;
  font-size: 1.5rem;
  font-weight: 700;
  color: var(--ink);
}

.welcome-patch > p {
  margin: 0.35rem auto;
  max-width: 540px;
  line-height: 1.5;
  font-weight: 700;
}

/* Disclaimer tipo parche de aviso cosido */
.disclaimer-pill {
  margin: 1.25rem auto 0;
  max-width: 550px;
  padding: 0.9rem 1.1rem;
  border-radius: 18px 15px 20px 16px;
  background-color: #fde3a7;
  background-image: var(--felt-fiber);
  color: var(--ink);
  border: 2px dashed var(--coral);
  box-shadow:
    0 0 0 4px #fde3a7,
    var(--felt-depth),
    0 6px 12px rgba(238, 68, 77, 0.18);
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 0.45rem;
  text-align: center;
  transform: rotate(-0.4deg);
}

.disclaimer-badge {
  display: inline-block;
  padding: 0.2rem 0.75rem;
  border-radius: 999px;
  background-color: var(--coral);
  background-image: var(--felt-fiber-light);
  color: var(--white);
  font-size: 0.72rem;
  font-weight: 900;
  text-transform: uppercase;
  letter-spacing: 0.05em;
  border: 1.5px dashed rgba(255, 255, 255, 0.75);
  box-shadow: 0 0 0 3px var(--coral), 0 3px 6px rgba(7, 0, 44, 0.16);
}

.disclaimer-pill p {
  margin: 0;
  font-size: 0.86rem;
  font-weight: 700;
  line-height: 1.45;
  color: var(--ink);
}

.disclaimer-pill strong {
  font-weight: 900;
}

/* --- CHIPS DE FIELTRO RECORTADO --- */
.chips-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin-bottom: 1rem;
  padding: 0 0.25rem;
  font-family: 'Fredoka', 'Nunito', sans-serif;
  font-weight: 600;
  font-size: 1rem;
}

.free-tag {
  background-color: var(--green);
  background-image: var(--felt-fiber);
  color: var(--ink);
  padding: 0.25rem 0.75rem;
  border-radius: 999px;
  font-family: 'Nunito', sans-serif;
  font-size: 0.75rem;
  font-weight: 900;
  border: 1.5px dashed rgba(7, 0, 44, 0.3);
  box-shadow: 0 0 0 3px var(--green), 0 4px 8px rgba(7, 0, 44, 0.14);
  transform: rotate(1.5deg);
}

.chips-loading {
  text-align: center;
  font-weight: 800;
  opacity: 0.7;
  padding: 1rem;
}

.chips-grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(215px, 1fr));
  gap: 1.1rem;
  padding: 0.25rem;
}

.felt-chip {
  position: relative;
  text-align: left;
  padding: 0.95rem 1.05rem;
  border-radius: 20px 16px 22px 17px / 17px 21px 16px 20px;
  background-color: var(--white);
  background-image: var(--felt-fiber);
  color: var(--ink);
  font-family: inherit;
  font-weight: 800;
  font-size: 0.88rem;
  line-height: 1.3;
  cursor: pointer;
  border: 2px dashed var(--sky);
  box-shadow:
    0 0 0 5px var(--white),
    var(--felt-depth),
    0 8px 14px -3px rgba(7, 0, 44, 0.16);
  transform: rotate(-0.7deg);
  transition: transform 0.15s ease, box-shadow 0.15s ease;
}

.felt-chip.chip-accent-1 {
  border-color: var(--purple);
  transform: rotate(0.8deg);
  border-radius: 17px 22px 18px 20px / 20px 16px 21px 18px;
}

.felt-chip.chip-accent-2 {
  border-color: var(--coral);
  transform: rotate(-0.5deg);
  border-radius: 22px 18px 17px 23px / 18px 20px 19px 17px;
}

.felt-chip.chip-accent-3 {
  border-color: var(--green);
  transform: rotate(0.6deg);
  border-radius: 19px 20px 23px 16px / 17px 22px 17px 20px;
}

.felt-chip:hover:not(:disabled) {
  transform: rotate(0deg) translateY(-3px) scale(1.01);
  box-shadow:
    0 0 0 5px var(--white),
    var(--felt-depth),
    0 12px 18px -4px rgba(7, 0, 44, 0.22);
}

.felt-chip:active:not(:disabled) {
  transform: rotate(0deg) translateY(1px) scale(0.99);
}

/* --- BURBUJAS DE CONVERSACIÓN --- */
.messages-list {
  display: flex;
  flex-direction: column;
  gap: 1.5rem;
  padding: 0.35rem;
}

.msg-row { display: flex; }
.msg-row.user { justify-content: flex-end; }
.msg-row.assistant { justify-content: flex-start; }

/* Burbuja del usuario: parche de fieltro azul cielo */
.user-bubble {
  max-width: 80%;
  padding: 0.9rem 1.15rem;
  border-radius: 24px 20px 8px 22px / 20px 24px 10px 20px;
  background-color: var(--sky);
  background-image: var(--felt-fiber-light);
  color: var(--white);
  border: 2px dashed rgba(255, 255, 255, 0.72);
  box-shadow:
    0 0 0 5px var(--sky),
    var(--felt-depth),
    0 8px 16px -3px rgba(7, 0, 44, 0.2);
  text-shadow: 0 1px 1px rgba(7, 0, 44, 0.18);
}

.user-bubble p { margin: 0.22rem 0 0; font-weight: 800; line-height: 1.45; }
.msg-meta { font-size: 0.73rem; opacity: 0.95; font-weight: 800; }

/* --- TARJETA BETI-LÚ (Parche base con dos sub-parches cosidos encima) --- */
.betilu-card {
  width: 100%;
  max-width: 650px;
  padding: 1.2rem;
  border-radius: 26px 22px 24px 10px / 22px 26px 22px 12px;
  background-color: var(--white);
  background-image: var(--felt-fiber);
  border: 2.5px dashed rgba(7, 0, 44, 0.22);
  box-shadow:
    0 0 0 6px var(--white),
    var(--felt-depth),
    0 12px 22px -4px rgba(7, 0, 44, 0.16);
  display: flex;
  flex-direction: column;
  gap: 1.1rem;
}

.betilu-card-top {
  display: flex;
  flex-wrap: wrap;
  gap: 0.7rem;
  padding: 0.15rem;
}

.tag-pill {
  padding: 0.26rem 0.75rem;
  border-radius: 999px;
  font-size: 0.76rem;
  font-weight: 900;
  border: 1.5px dashed rgba(255, 255, 255, 0.75);
}

.emotion-pill {
  background-color: var(--purple);
  background-image: var(--felt-fiber-light);
  color: var(--white);
  box-shadow: 0 0 0 3px var(--purple), 0 4px 8px rgba(7, 0, 44, 0.16);
  transform: rotate(-1.2deg);
}

.need-pill {
  background-color: var(--gold);
  background-image: var(--felt-fiber);
  color: var(--ink);
  border-color: rgba(7, 0, 44, 0.32);
  box-shadow: 0 0 0 3px var(--gold), 0 4px 8px rgba(7, 0, 44, 0.14);
  transform: rotate(0.9deg);
}

/* Sub-parche 1: Voz de Beti-Lú (fieltro crema con hilo dorado) */
.betilu-voice-patch {
  padding: 1rem 1.1rem;
  border-radius: 20px 17px 22px 16px;
  background-color: var(--cream);
  background-image: var(--felt-fiber);
  border: 2px dashed var(--gold);
  box-shadow:
    0 0 0 4px var(--cream),
    var(--felt-depth),
    0 5px 10px rgba(7, 0, 44, 0.08);
}

/* Sub-parche 2: Guía para adulto (fieltro verde pastel con hilo verde) */
.adult-guide-patch {
  padding: 1rem 1.1rem;
  border-radius: 17px 21px 18px 20px;
  background-color: #e6f4df;
  background-image: var(--felt-fiber);
  border: 2px dashed var(--green);
  box-shadow:
    0 0 0 4px #e6f4df,
    var(--felt-depth),
    0 5px 10px rgba(7, 0, 44, 0.08);
}

.layer-title {
  display: flex;
  align-items: center;
  gap: 0.5rem;
  font-family: 'Fredoka', 'Nunito', sans-serif;
  font-size: 0.82rem;
  font-weight: 600;
  text-transform: uppercase;
  letter-spacing: 0.03em;
  margin-bottom: 0.45rem;
}

.betilu-quote { margin: 0; font-size: 1.02rem; font-weight: 800; line-height: 1.5; }
.adult-guide-patch p { margin: 0; font-size: 0.94rem; font-weight: 700; line-height: 1.5; }

.caution-note {
  margin: 0;
  font-size: 0.82rem;
  font-weight: 700;
  opacity: 0.85;
  padding: 0.35rem 0.65rem;
  border-left: 3.5px dashed var(--coral);
  background: rgba(238, 68, 77, 0.06);
  border-radius: 0 10px 10px 0;
}

.card-footer {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: space-between;
  gap: 0.5rem;
  padding-top: 0.65rem;
  border-top: 2px dashed rgba(7, 0, 44, 0.14);
  font-size: 0.8rem;
}

.feedback-group { display: flex; align-items: center; gap: 0.5rem; font-weight: 800; }

.fb-btn {
  padding: 0.28rem 0.72rem;
  border-radius: 12px;
  border: 1.5px dashed rgba(7, 0, 44, 0.32);
  background-color: var(--cream);
  background-image: var(--felt-fiber);
  color: var(--ink);
  font-family: inherit;
  font-weight: 900;
  cursor: pointer;
  box-shadow: 0 0 0 2px var(--cream), 0 3px 5px rgba(7, 0, 44, 0.12);
}

.fb-btn.selected {
  background-color: var(--green);
  border-style: dashed;
  box-shadow: 0 0 0 2px var(--green), var(--felt-depth);
}

.credit-used-tag { font-weight: 900; opacity: 0.72; }

/* --- TARJETAS INSTITUCIONALES (CRISIS se mantiene limpia y sobria sin inclinación) --- */
.institutional-card {
  width: 100%;
  max-width: 640px;
  padding: 1.2rem 1.3rem;
  border-radius: 18px;
  background: var(--white);
  box-shadow: 0 8px 18px rgba(7, 0, 44, 0.12);
}

.crisis-card { border: 3px solid var(--coral); }
.info-card {
  background-image: var(--felt-fiber);
  border: 2.5px dashed var(--indigo);
  box-shadow: 0 0 0 5px var(--white), 0 10px 18px rgba(7, 0, 44, 0.14);
}

.inst-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  gap: 0.5rem;
  margin-bottom: 0.55rem;
}

.inst-badge {
  padding: 0.22rem 0.7rem;
  border-radius: 999px;
  font-size: 0.75rem;
  font-weight: 900;
  color: var(--white);
}

.crisis-badge { background: var(--coral); }
.info-badge { background: var(--indigo); }
.zero-credit-note { font-size: 0.75rem; font-weight: 800; opacity: 0.75; }
.institutional-card h3 { margin: 0 0 0.4rem; font-size: 1.05rem; }
.institutional-card p { margin: 0; line-height: 1.5; font-size: 0.93rem; font-weight: 600; }

.helplines-row { display: flex; flex-wrap: wrap; gap: 0.55rem; margin-top: 0.9rem; }
.helpline-chip {
  padding: 0.45rem 0.9rem;
  border-radius: 12px;
  background: var(--coral);
  color: var(--white);
  font-weight: 900;
  font-size: 0.85rem;
}

/* --- INDICADOR DE ESCRITURA --- */
.typing-patch {
  display: inline-flex;
  align-items: center;
  gap: 0.45rem;
  padding: 0.65rem 1.05rem;
  border-radius: 20px 18px 20px 8px;
  background-color: var(--white);
  background-image: var(--felt-fiber);
  border: 2px dashed var(--purple);
  box-shadow: 0 0 0 4px var(--white), 0 6px 12px rgba(7, 0, 44, 0.14);
  font-weight: 800;
  font-size: 0.86rem;
}

.typing-patch .dot {
  width: 8px;
  height: 8px;
  border-radius: 50%;
  background: var(--purple);
  animation: bounce 1.1s infinite ease-in-out;
}

.typing-patch .dot:nth-child(2) { animation-delay: 0.15s; background: var(--coral); }
.typing-patch .dot:nth-child(3) { animation-delay: 0.3s; background: var(--gold); }

@keyframes bounce {
  0%, 80%, 100% { transform: translateY(0); }
  40% { transform: translateY(-5px); }
}

/* --- COMPOSITOR INFERIOR (Banda cosida abajo) --- */
.composer-bar {
  background-color: var(--white);
  background-image: var(--felt-fiber);
  border-top: 2.5px dashed rgba(60, 64, 173, 0.32);
  box-shadow: 0 -5px 0 var(--white), 0 -8px 18px rgba(7, 0, 44, 0.08);
  padding: 0.8rem 1.1rem 0.95rem;
}

.quick-strip {
  max-width: 780px;
  margin: 0 auto 0.65rem;
  display: flex;
  gap: 0.65rem;
  overflow-x: auto;
  padding: 0.25rem 0.25rem 0.45rem;
}

.mini-chip {
  flex: 0 0 auto;
  padding: 0.36rem 0.78rem;
  border-radius: 999px;
  background-color: var(--cream);
  background-image: var(--felt-fiber);
  color: var(--ink);
  font-family: inherit;
  font-size: 0.78rem;
  font-weight: 800;
  border: 1.5px dashed var(--sky);
  box-shadow: 0 0 0 3px var(--cream), 0 3px 6px rgba(7, 0, 44, 0.12);
  cursor: pointer;
}

.composer-form {
  max-width: 780px;
  margin: 0 auto;
  display: flex;
  gap: 0.75rem;
  align-items: flex-end;
}

.felt-input {
  flex: 1;
  resize: none;
  padding: 0.8rem 1.05rem;
  border-radius: 18px 16px 19px 17px;
  background-color: var(--cream);
  background-image: var(--felt-fiber);
  color: var(--ink);
  font-family: inherit;
  font-size: 0.95rem;
  font-weight: 700;
  border: 2px dashed rgba(7, 0, 44, 0.28);
  box-shadow: inset 0 2px 5px rgba(7, 0, 44, 0.09);
  outline: none;
}

.felt-input:focus {
  border-color: var(--indigo);
  background-color: var(--white);
}

/* Botón enviar tipo parche índigo acolchado */
.send-btn {
  padding: 0.8rem 1.4rem;
  border-radius: 18px 16px 20px 16px;
  background-color: var(--indigo);
  background-image: var(--felt-fiber-light);
  color: var(--white);
  font-family: 'Fredoka', 'Nunito', sans-serif;
  font-weight: 600;
  font-size: 0.96rem;
  cursor: pointer;
  border: 2px dashed rgba(255, 255, 255, 0.72);
  box-shadow:
    0 0 0 4px var(--indigo),
    var(--felt-depth),
    0 6px 12px rgba(7, 0, 44, 0.22);
  transition: transform 0.12s ease;
}

.send-btn:hover:not(:disabled) {
  transform: translateY(-2px);
}

.send-btn:active:not(:disabled) {
  transform: translateY(1px);
}

.send-btn:disabled { opacity: 0.5; cursor: not-allowed; }

.composer-meta {
  max-width: 780px;
  margin: 0.55rem auto 0;
  display: flex;
  justify-content: space-between;
  font-size: 0.75rem;
  font-weight: 800;
  opacity: 0.78;
}

.low-credits-msg { color: var(--coral); opacity: 1; }


/* ============================================================================
   DETALLES DE MANUALIDAD: BOTONES DE 4 OJALES Y RECORTES DE FONDO
   ============================================================================ */
.felt-app {
  position: relative;
  overflow: hidden;
}

.chat-feed,
.composer-bar {
  position: relative;
  z-index: 1;
}

.welcome-patch {
  position: relative;
}

/* Botones de 4 ojales cosidos en cruz */
.craft-btn {
  position: absolute;
  width: 22px;
  height: 22px;
  border-radius: 50%;
  pointer-events: none;
  background-color: var(--btn-color, var(--coral));
  background-image:
    radial-gradient(circle at 34% 34%, var(--ink) 1.5px, transparent 2px),
    radial-gradient(circle at 66% 34%, var(--ink) 1.5px, transparent 2px),
    radial-gradient(circle at 34% 66%, var(--ink) 1.5px, transparent 2px),
    radial-gradient(circle at 66% 66%, var(--ink) 1.5px, transparent 2px);
  box-shadow:
    inset 0 0 0 2.5px rgba(255, 255, 255, 0.28),
    inset 0 -2px 3px rgba(7, 0, 44, 0.28),
    0 3px 5px rgba(7, 0, 44, 0.22);
}

.craft-btn::before,
.craft-btn::after {
  content: '';
  position: absolute;
  top: 50%;
  left: 50%;
  width: 11px;
  height: 2px;
  border-radius: 2px;
  background: var(--cream);
  box-shadow: 0 1px 1px rgba(7, 0, 44, 0.25);
}

.craft-btn::before {
  transform: translate(-50%, -50%) rotate(45deg);
}

.craft-btn::after {
  transform: translate(-50%, -50%) rotate(-45deg);
}

.btn-tl { top: 14px; left: 14px; --btn-color: var(--coral); transform: rotate(-8deg); }
.btn-tr { top: 14px; right: 14px; --btn-color: var(--sky); transform: rotate(10deg); }
.btn-bl { bottom: 14px; left: 14px; --btn-color: var(--green); transform: rotate(6deg); }
.btn-br { bottom: 14px; right: 14px; --btn-color: var(--gold); transform: rotate(-12deg); }

/* Capa de recortes flotantes en los márgenes */
.felt-bg-decor {
  position: absolute;
  inset: 0;
  pointer-events: none;
  overflow: hidden;
  z-index: 0;
}

.felt-cutout {
  position: absolute;
  filter: drop-shadow(0 6px 8px rgba(7, 0, 44, 0.14));
  opacity: 0.42;
}

.cutout-star-1 {
  width: 78px;
  top: 110px;
  left: 28px;
  transform: rotate(-14deg);
}

.cutout-cloud {
  width: 112px;
  top: 150px;
  right: 26px;
  transform: rotate(7deg);
}

.cutout-heart {
  width: 68px;
  bottom: 135px;
  left: 36px;
  transform: rotate(-11deg);
}

.cutout-star-2 {
  width: 74px;
  bottom: 145px;
  right: 40px;
  transform: rotate(16deg);
}

/* En celular los atenuamos para no recargar la pantalla */
@media (max-width: 900px) {
  .felt-cutout {
    opacity: 0.18;
    transform: scale(0.75);
  }
}


.guide-download-row {
  margin-top: 0.9rem;
  display: flex;
  justify-content: flex-end;
}

.download-guide-btn {
  display: inline-flex;
  align-items: center;
  gap: 0.45rem;
  padding: 0.55rem 1rem;
  border-radius: 14px;
  background-color: var(--felt-gold);
  background-image: var(--felt-fiber);
  color: var(--felt-ink);
  font-family: 'Fredoka', 'Nunito', sans-serif;
  font-size: 0.9rem;
  font-weight: 600;
  border: 2px dashed rgba(7, 0, 44, 0.32);
  box-shadow: 0 0 0 3px var(--felt-gold), var(--felt-depth), 0 4px 8px rgba(7, 0, 44, 0.14);
  cursor: pointer;
  transition: transform 0.12s ease;
}

.download-guide-btn:hover:not(:disabled) {
  transform: translateY(-2px);
}

.download-guide-btn:disabled {
  opacity: 0.6;
  cursor: not-allowed;
}

.help-btn {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 36px;
  height: 36px;
  border-radius: 50%;
  background-color: var(--sky);
  background-image: var(--felt-fiber-light);
  color: var(--white);
  font-family: 'Fredoka', 'Nunito', sans-serif;
  font-weight: 700;
  font-size: 1.05rem;
  cursor: pointer;
  border: 2px dashed rgba(255, 255, 255, 0.8);
  box-shadow: 0 0 0 3px var(--sky), var(--felt-depth), 0 4px 8px rgba(7, 0, 44, 0.16);
  transition: transform 0.14s ease;
}

.help-btn:hover {
  transform: rotate(6deg) translateY(-1px);
}
</style>
