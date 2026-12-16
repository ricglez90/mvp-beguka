<script setup>
import { computed, onMounted, ref, watch } from 'vue'
import { supabaseStoryteller } from '@/services/supabaseStoryteller'

const emit = defineEmits(['promoted', 'updated'])

const API_URL = (import.meta.env.VITE_BETILU_API_URL || 'http://localhost:8000').replace(/\/$/, '')

const AGE_LABELS = {
  '3_5': '3–5 años',
  '6_7': '6–7 años',
  '8_10': '8–10 años',
}

const SUGGESTION_LABELS = {
  add_keyword: 'Agregar sinónimos',
  new_entry: 'Caso nuevo propuesto',
  out_of_scope: 'Fuera de alcance',
}

const THEME_OPTIONS = [
  { value: 'regulacion_emocional', label: 'Regulación emocional' },
  { value: 'rutinas_limites', label: 'Rutinas y límites' },
  { value: 'miedos_ansiedad', label: 'Miedos y ansiedad' },
  { value: 'vinculos_familia', label: 'Vínculos y familia' },
  { value: 'autonomia_autoestima', label: 'Autonomía y autoestima' },
]

const VALID_THEMES = new Set(THEME_OPTIONS.map((t) => t.value))
const selectedTheme = ref('regulacion_emocional') 

const filterStatus = ref('pending') // 'pending' | 'done' | 'dismissed'
const gaps = ref([])
const currentIndex = ref(0)
const loading = ref(true)
const working = ref(false)
const feedbackMsg = ref('')
const errorMsg = ref('')

// Estado editable para sinónimos y vista previa de la ruta destino
const editableKeywords = ref('')
const targetEntry = ref(null)

const currentGap = computed(() => gaps.value[currentIndex.value] || null)

const draftGuideLength = computed(
  () => currentGap.value?.proposed_draft?.guia_adulto?.length || 0
)

function formatDate(iso) {
  if (!iso) return ''
  return new Date(iso).toLocaleString('es-MX', {
    day: '2-digit',
    month: 'short',
    hour: '2-digit',
    minute: '2-digit',
  })
}

async function getCurrentUserId() {
  const { data } = await supabaseStoryteller.auth.getUser()
  return data?.user?.id || null
}

async function getAccessToken() {
  const { data } = await supabaseStoryteller.auth.getSession()
  return data?.session?.access_token || null
}

async function loadGaps() {
  loading.value = true
  errorMsg.value = ''
  feedbackMsg.value = ''

  try {
    let query = supabaseStoryteller
      .from('betilu_graph_gaps')
      .select('*')
      .order('created_at', { ascending: false })

    if (filterStatus.value === 'pending') {
      query = query.eq('status', 'pending')
    } else if (filterStatus.value === 'done') {
      query = query.in('status', ['resolved', 'promoted'])
    } else {
      query = query.eq('status', 'dismissed')
    }

    const { data, error } = await query
    if (error) throw error

    gaps.value = data || []
    if (currentIndex.value >= gaps.value.length) {
      currentIndex.value = Math.max(0, gaps.value.length - 1)
    }
    await syncGapContext()
  } catch (err) {
    console.error('Error cargando brechas:', err)
    errorMsg.value = 'No se pudieron cargar las brechas desde Supabase.'
  } finally {
    loading.value = false
  }
}

async function syncGapContext() {
  targetEntry.value = null
  editableKeywords.value = ''
  const rawTheme = gap.proposed_draft?.theme
  selectedTheme.value = VALID_THEMES.has(rawTheme)
    ? rawTheme
    : 'regulacion_emocional'

  const gap = currentGap.value
  if (!gap) return

  if (Array.isArray(gap.suggested_keywords) && gap.suggested_keywords.length) {
    editableKeywords.value = gap.suggested_keywords.join(', ')
  }

  if (gap.suggestion_type === 'add_keyword' && gap.suggested_node_id) {
    const { data } = await supabaseStoryteller
      .from('betilu_ontology_entries')
      .select('id, observable_id, age_bucket, observable_label, keywords, status')
      .eq('observable_id', gap.suggested_node_id)
      .eq('age_bucket', gap.age_bucket)
      .maybeSingle()

    targetEntry.value = data || null
  }
}

watch(filterStatus, () => {
  currentIndex.value = 0
  loadGaps()
})

watch(currentIndex, () => {
  feedbackMsg.value = ''
  errorMsg.value = ''
  syncGapContext()
})

async function reloadBackendGraph() {
  try {
    const token = await getAccessToken()
    if (!token) return
    await fetch(`${API_URL}/api/admin/reload-graph`, {
      method: 'POST',
      headers: { Authorization: `Bearer ${token}` },
    })
  } catch (err) {
    console.warn('No se pudo recargar el grafo automáticamente:', err)
  }
}

/**
 * Acción 1: Agregar sinónimos a una ruta existente en betilu_ontology_entries
 */
async function handleAddKeywords() {
  const gap = currentGap.value
  if (!gap || !targetEntry.value) {
    errorMsg.value = 'No se encontró la ruta destino en el diccionario para este rango de edad.'
    return
  }

  const newKeywords = editableKeywords.value
    .split(',')
    .map((k) => k.trim())
    .filter(Boolean)

  if (newKeywords.length === 0) {
    errorMsg.value = 'Escribe al menos una frase o palabra clave separada por coma.'
    return
  }

  working.value = true
  errorMsg.value = ''
  feedbackMsg.value = ''

  try {
    const existing = Array.isArray(targetEntry.value.keywords)
      ? targetEntry.value.keywords
      : []

    const merged = Array.from(new Set([...existing, ...newKeywords]))

    const { error: updateEntryErr } = await supabaseStoryteller
      .from('betilu_ontology_entries')
      .update({ keywords: merged })
      .eq('id', targetEntry.value.id)

    if (updateEntryErr) throw updateEntryErr

    const userId = await getCurrentUserId()
    const { error: updateGapErr } = await supabaseStoryteller
      .from('betilu_graph_gaps')
      .update({
        status: 'resolved',
        suggested_keywords: newKeywords,
        resolved_at: new Date().toISOString(),
        resolved_by: userId,
      })
      .eq('id', gap.id)

    if (updateGapErr) throw updateGapErr

    await reloadBackendGraph()
    feedbackMsg.value = `Sinónimos agregados a ${targetEntry.value.observable_id} y motor actualizado.`
    emit('updated')
    await loadGaps()
  } catch (err) {
    console.error('Error agregando sinónimos:', err)
    errorMsg.value = err.message || 'No se pudieron agregar los sinónimos.'
  } finally {
    working.value = false
  }
}

/**
 * Acción 2: Promover borrador del LLM a betilu_ontology_entries en estado 'in_review'
 */
async function handlePromoteDraft() {
  const gap = currentGap.value
  const draft = gap?.proposed_draft
  if (!gap || !draft) {
    errorMsg.value = 'Esta brecha no contiene un borrador propuesto.'
    return
  }

  working.value = true
  errorMsg.value = ''
  feedbackMsg.value = ''

  try {
    // Verificar si ya existe (observable_id, age_bucket) para evitar colisión
    let obsId = draft.observable_id || `OBS_GAP_${Date.now().toString().slice(-5)}`
    const { data: existing } = await supabaseStoryteller
      .from('betilu_ontology_entries')
      .select('id')
      .eq('observable_id', obsId)
      .eq('age_bucket', gap.age_bucket)
      .maybeSingle()

    if (existing) {
      obsId = `${obsId}_${Date.now().toString().slice(-3)}`
    }

    // NOTA: Si tus columnas de sustento clínico en betilu_ontology_entries
    // tienen otro nombre (ej. tcc_rationale), ajústalo en las 3 líneas de rationale.
    const insertPayload = {
      observable_id: obsId,
      age_bucket: gap.age_bucket,
      theme: VALID_THEMES.has(selectedTheme.value)
        ? selectedTheme.value
        : 'regulacion_emocional',
      observable_label: draft.observable_label || gap.redacted_text,
      chip_label: draft.chip_label || '',
      is_quick_chip: false,
      chip_order: 100,
      keywords: Array.isArray(draft.keywords) ? draft.keywords : [],
      emocion_clave: draft.emocion_clave || '',
      necesidad_base: draft.necesidad_base || '',
      traduccion_betilu: draft.traduccion_betilu || '',
      guia_adulto: draft.guia_adulto || '',
      nota_cautela: draft.nota_cautela || '',
      clinical_rationale: {
        neuro: draft.neuro_rationale || '',
        tcc: draft.cbt_rationale || '',
        sistemico: draft.systemic_rationale || '',
      },
      reviewer_notes: gap.triage_rationale
        ? `[Origen: brecha de usuario] ${gap.triage_rationale}`
        : '[Origen: brecha de usuario]',
      status: 'in_review',
    }

    const { error: insertErr } = await supabaseStoryteller
      .from('betilu_ontology_entries')
      .insert(insertPayload)

    if (insertErr) throw insertErr

    const userId = await getCurrentUserId()
    const { error: updateGapErr } = await supabaseStoryteller
      .from('betilu_graph_gaps')
      .update({
        status: 'promoted',
        suggested_node_id: obsId,
        resolved_at: new Date().toISOString(),
        resolved_by: userId,
      })
      .eq('id', gap.id)

    if (updateGapErr) throw updateGapErr

    feedbackMsg.value = `Borrador enviado al Diccionario como ${obsId} (En revisión).`
    emit('promoted', obsId)
    emit('updated')
    await loadGaps()
  } catch (err) {
    console.error('Error promoviendo borrador:', err)
    errorMsg.value = err.message || 'No se pudo enviar el borrador a Revisión Clínica.'
  } finally {
    working.value = false
  }
}

/**
 * Acción 3: Descartar brecha
 */
async function handleDismiss() {
  const gap = currentGap.value
  if (!gap) return

  working.value = true
  errorMsg.value = ''
  feedbackMsg.value = ''

  try {
    const userId = await getCurrentUserId()
    const { error } = await supabaseStoryteller
      .from('betilu_graph_gaps')
      .update({
        status: 'dismissed',
        resolved_at: new Date().toISOString(),
        resolved_by: userId,
      })
      .eq('id', gap.id)

    if (error) throw error

    feedbackMsg.value = 'Brecha descartada.'
    emit('updated')
    await loadGaps()
  } catch (err) {
    console.error('Error descartando brecha:', err)
    errorMsg.value = 'No se pudo descartar la brecha.'
  } finally {
    working.value = false
  }
}

onMounted(loadGaps)
</script>

<template>
  <section class="gaps-manager">
    <!-- Barra de filtros y recarga -->
    <div class="gaps-toolbar">
      <div class="filter-pills" role="tablist">
        <button
          type="button"
          class="pill-btn"
          :class="{ active: filterStatus === 'pending' }"
          @click="filterStatus = 'pending'"
        >
          Pendientes
        </button>
        <button
          type="button"
          class="pill-btn"
          :class="{ active: filterStatus === 'done' }"
          @click="filterStatus = 'done'"
        >
          Procesadas
        </button>
        <button
          type="button"
          class="pill-btn"
          :class="{ active: filterStatus === 'dismissed' }"
          @click="filterStatus = 'dismissed'"
        >
          Descartadas
        </button>
      </div>

      <button
        type="button"
        class="refresh-btn"
        :disabled="loading"
        @click="loadGaps"
      >
        ↻ Actualizar
      </button>
    </div>

    <p v-if="feedbackMsg" class="status-banner ok">{{ feedbackMsg }}</p>
    <p v-if="errorMsg" class="status-banner err">{{ errorMsg }}</p>

    <div v-if="loading" class="empty-patch">Cargando brechas del diccionario...</div>

    <div v-else-if="!currentGap" class="empty-patch">
      No hay brechas en esta vista.
    </div>

    <div v-else class="gap-stage">
      <!-- Navegación 1 a 1 -->
      <div class="pager-row">
        <button
          type="button"
          class="pager-btn"
          :disabled="currentIndex === 0"
          @click="currentIndex--"
        >
          ← Anterior
        </button>
        <span class="pager-count">
          {{ currentIndex + 1 }} de {{ gaps.length }}
        </span>
        <button
          type="button"
          class="pager-btn"
          :disabled="currentIndex >= gaps.length - 1"
          @click="currentIndex++"
        >
          Siguiente →
        </button>
      </div>

      <!-- Tarjeta principal de la brecha -->
      <article class="gap-card">
        <div class="gap-badges">
          <span class="badge age-badge">
            {{ AGE_LABELS[currentGap.age_bucket] || currentGap.age_bucket }}
          </span>
          <span
            class="badge type-badge"
            :class="`type-${currentGap.suggestion_type || 'none'}`"
          >
            {{ SUGGESTION_LABELS[currentGap.suggestion_type] || 'Sin clasificar' }}
          </span>
          <span class="badge triage-badge" :class="`triage-${currentGap.triage_status}`">
            IA: {{ currentGap.triage_status }}
          </span>
          <span class="gap-date">{{ formatDate(currentGap.created_at) }}</span>
        </div>

        <!-- Consulta anonimizada -->
        <div class="sub-patch quote-patch">
          <span class="patch-label">Consulta anonimizada del padre</span>
          <p class="parent-quote">“{{ currentGap.redacted_text }}”</p>
        </div>

        <!-- Análisis breve de la IA -->
        <div v-if="currentGap.triage_rationale" class="sub-patch rationale-patch">
          <span class="patch-label">Análisis sugerido (interno)</span>
          <p>{{ currentGap.triage_rationale }}</p>
        </div>

        <!-- BLOQUE A: Agregar sinónimos a ruta existente -->
        <div
          v-if="currentGap.suggestion_type === 'add_keyword'"
          class="sub-patch action-patch"
        >
          <span class="patch-label">Ruta existente sugerida</span>
          <div v-if="targetEntry" class="target-summary">
            <strong>{{ targetEntry.observable_id }}</strong>
            <span>{{ targetEntry.observable_label }}</span>
            <small v-if="targetEntry.keywords?.length">
              Actuales: {{ targetEntry.keywords.join(', ') }}
            </small>
          </div>
          <p v-else class="warn-text">
            No se encontró <code>{{ currentGap.suggested_node_id || 'N/A' }}</code> en
            <code>{{ currentGap.age_bucket }}</code>.
          </p>

          <label class="field-label" for="gap-keywords-input">
            Sinónimos a agregar (separados por coma)
          </label>
          <textarea
            id="gap-keywords-input"
            v-model="editableKeywords"
            rows="2"
            class="felt-textarea"
            :disabled="currentGap.status !== 'pending' || working"
          ></textarea>
        </div>

        <!-- BLOQUE B: Previsualización de borrador para caso nuevo -->
        <div
          v-else-if="currentGap.proposed_draft"
          class="sub-patch draft-patch"
        >
          <span class="patch-label">Borrador propuesto para Revisión Clínica</span>

          <div class="draft-meta">
            <code>{{ currentGap.proposed_draft.observable_id }}</code>
            <select
              v-model="selectedTheme"
              class="theme-select"
              :disabled="currentGap.status !== 'pending' || working"
              aria-label="Tema del borrador"
            >
              <option
                v-for="opt in THEME_OPTIONS"
                :key="opt.value"
                :value="opt.value"
              >
                {{ opt.label }}
              </option>
            </select>
          </div>

          <p class="draft-title">{{ currentGap.proposed_draft.observable_label }}</p>

          <div class="draft-tags">
            <span class="mini-tag emo">{{ currentGap.proposed_draft.emocion_clave }}</span>
            <span class="mini-tag need">{{ currentGap.proposed_draft.necesidad_base }}</span>
          </div>

          <div class="draft-block">
            <strong>Traducción Beti-Lú:</strong>
            <p>“{{ currentGap.proposed_draft.traduccion_betilu }}”</p>
          </div>

          <div class="draft-block">
            <strong>
              Guía para el adulto
              <span :class="{ overlimit: draftGuideLength > 420 }">
                ({{ draftGuideLength }}/420)
              </span>:
            </strong>
            <p>{{ currentGap.proposed_draft.guia_adulto }}</p>
          </div>

          <div v-if="currentGap.proposed_draft.nota_cautela" class="draft-block">
            <strong>Cautela:</strong>
            <p>{{ currentGap.proposed_draft.nota_cautela }}</p>
          </div>

          <details class="rationale-details">
            <summary>Ver sustento clínico propuesto (Neuro · TCC · Sistémico)</summary>
            <p><strong>Neuro:</strong> {{ currentGap.proposed_draft.neuro_rationale }}</p>
            <p><strong>TCC:</strong> {{ currentGap.proposed_draft.cbt_rationale }}</p>
            <p><strong>Sistémico:</strong> {{ currentGap.proposed_draft.systemic_rationale }}</p>
          </details>
        </div>

        <!-- Botones de acción (solo si sigue pendiente) -->
        <div v-if="currentGap.status === 'pending'" class="gap-actions">
          <button
            v-if="currentGap.suggestion_type === 'add_keyword' && targetEntry"
            type="button"
            class="primary-btn"
            :disabled="working"
            @click="handleAddKeywords"
          >
            {{ working ? 'Guardando...' : '+ Agregar sinónimos y publicar' }}
          </button>

          <button
            v-if="currentGap.proposed_draft"
            type="button"
            class="primary-btn promote-btn"
            :disabled="working"
            @click="handlePromoteDraft"
          >
            {{ working ? 'Enviando...' : '→ Enviar borrador a Revisión Clínica' }}
          </button>

          <button
            type="button"
            class="dismiss-btn"
            :disabled="working"
            @click="handleDismiss"
          >
            ✕ Descartar
          </button>
        </div>

        <p v-else class="resolved-note">
          Estado: <strong>{{ currentGap.status }}</strong>
          <template v-if="currentGap.resolved_at">
            · {{ formatDate(currentGap.resolved_at) }}
          </template>
        </p>
      </article>
    </div>
  </section>
</template>

<style scoped>
.gaps-manager {
  display: flex;
  flex-direction: column;
  gap: 1rem;
}

.gaps-toolbar {
  display: flex;
  flex-wrap: wrap;
  justify-content: space-between;
  align-items: center;
  gap: 0.65rem;
}

.filter-pills {
  display: flex;
  flex-wrap: wrap;
  gap: 0.4rem;
}

.pill-btn,
.refresh-btn,
.pager-btn {
  padding: 0.42rem 0.85rem;
  border-radius: 12px;
  border: 2px dashed rgba(7, 0, 44, 0.25);
  background-color: var(--felt-white, #ffffff);
  color: var(--felt-ink, #07002c);
  font-family: inherit;
  font-weight: 800;
  font-size: 0.82rem;
  cursor: pointer;
}

.pill-btn.active {
  background-color: var(--felt-indigo, #3c40ad);
  color: var(--felt-white, #ffffff);
  border-color: rgba(255, 255, 255, 0.7);
}

.pager-btn:disabled,
.refresh-btn:disabled {
  opacity: 0.45;
  cursor: not-allowed;
}

.status-banner {
  margin: 0;
  padding: 0.65rem 0.9rem;
  border-radius: 14px;
  font-weight: 800;
  font-size: 0.85rem;
}

.status-banner.ok {
  background-color: #e6f4df;
  border: 2px dashed #82d163;
}

.status-banner.err {
  background-color: #fde6e8;
  border: 2px dashed #ee444d;
}

.empty-patch {
  text-align: center;
  padding: 2rem 1rem;
  border-radius: 20px;
  background-color: var(--felt-cream, #fffae4);
  border: 2px dashed rgba(7, 0, 44, 0.2);
  font-weight: 800;
  opacity: 0.8;
}

.pager-row {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 0.75rem;
}

.pager-count {
  font-weight: 900;
  font-size: 0.88rem;
}

.gap-card {
  display: flex;
  flex-direction: column;
  gap: 0.9rem;
  padding: 1.15rem;
  border-radius: 22px;
  background-color: var(--felt-white, #ffffff);
  background-image: var(--felt-fiber, none);
  border: 2.5px dashed rgba(60, 64, 173, 0.35);
  box-shadow: 0 6px 14px rgba(7, 0, 44, 0.08);
}

.gap-badges {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 0.45rem;
}

.badge {
  padding: 0.22rem 0.65rem;
  border-radius: 999px;
  font-size: 0.74rem;
  font-weight: 900;
}

.age-badge {
  background-color: var(--felt-gold, #f8bb4a);
  color: var(--felt-ink, #07002c);
}

.type-badge {
  background-color: #dff3fd;
  color: #07002c;
}

.type-new_entry {
  background-color: #efe2fa;
  color: #4f1d75;
}

.type-out_of_scope {
  background-color: #fde6e8;
  color: #8f1d24;
}

.triage-badge {
  background-color: #f0f0f4;
  color: #07002c;
}

.triage-ready {
  background-color: #e6f4df;
}

.triage-failed {
  background-color: #fde6e8;
}

.gap-date {
  margin-left: auto;
  font-size: 0.75rem;
  font-weight: 700;
  opacity: 0.7;
}

.sub-patch {
  padding: 0.85rem 0.95rem;
  border-radius: 16px;
  background-color: var(--felt-cream, #fffae4);
  border: 2px dashed rgba(7, 0, 44, 0.16);
}

.quote-patch {
  border-color: var(--felt-sky, #00abf3);
}

.draft-patch {
  background-color: #f7f4ff;
  border-color: rgba(141, 59, 198, 0.4);
  display: flex;
  flex-direction: column;
  gap: 0.55rem;
}

.patch-label {
  display: block;
  font-size: 0.72rem;
  font-weight: 900;
  text-transform: uppercase;
  letter-spacing: 0.04em;
  opacity: 0.72;
  margin-bottom: 0.35rem;
}

.parent-quote {
  margin: 0;
  font-size: 0.98rem;
  font-weight: 800;
  line-height: 1.45;
}

.rationale-patch p {
  margin: 0;
  font-size: 0.86rem;
  font-weight: 700;
  line-height: 1.45;
}

.target-summary {
  display: flex;
  flex-direction: column;
  gap: 0.2rem;
  margin-bottom: 0.65rem;
  font-size: 0.86rem;
}

.field-label {
  display: block;
  font-size: 0.8rem;
  font-weight: 800;
  margin-bottom: 0.3rem;
}

.felt-textarea {
  width: 100%;
  box-sizing: border-box;
  padding: 0.65rem;
  border-radius: 12px;
  border: 2px dashed rgba(7, 0, 44, 0.25);
  background-color: #ffffff;
  font-family: inherit;
  font-size: 0.88rem;
  font-weight: 700;
}

.draft-meta {
  display: flex;
  flex-wrap: wrap;
  gap: 0.5rem;
  align-items: center;
  font-size: 0.8rem;
  font-weight: 800;
}

.draft-title {
  margin: 0;
  font-weight: 900;
  font-size: 0.95rem;
}

.draft-tags {
  display: flex;
  flex-wrap: wrap;
  gap: 0.45rem;
}

.mini-tag {
  padding: 0.18rem 0.6rem;
  border-radius: 999px;
  font-size: 0.74rem;
  font-weight: 900;
}

.mini-tag.emo {
  background-color: #8d3bc6;
  color: #ffffff;
}

.mini-tag.need {
  background-color: #f8bb4a;
  color: #07002c;
}

.draft-block p {
  margin: 0.15rem 0 0;
  font-size: 0.86rem;
  font-weight: 700;
  line-height: 1.45;
}

.overlimit {
  color: #ee444d;
}

.rationale-details {
  font-size: 0.82rem;
  margin-top: 0.2rem;
}

.rationale-details summary {
  cursor: pointer;
  font-weight: 900;
  color: var(--felt-indigo, #3c40ad);
}

.rationale-details p {
  margin: 0.35rem 0 0;
  line-height: 1.4;
}

.warn-text {
  margin: 0 0 0.5rem;
  color: #b4232c;
  font-size: 0.84rem;
  font-weight: 800;
}

.gap-actions {
  display: flex;
  flex-wrap: wrap;
  gap: 0.65rem;
  margin-top: 0.25rem;
}

.primary-btn,
.dismiss-btn {
  padding: 0.65rem 1.05rem;
  border-radius: 14px;
  font-family: 'Fredoka', 'Nunito', sans-serif;
  font-size: 0.9rem;
  font-weight: 600;
  cursor: pointer;
}

.primary-btn {
  background-color: #82d163;
  color: #07002c;
  border: 2px dashed rgba(7, 0, 44, 0.35);
}

.promote-btn {
  background-color: var(--felt-indigo, #3c40ad);
  color: #ffffff;
  border-color: rgba(255, 255, 255, 0.75);
}

.dismiss-btn {
  background-color: #fde6e8;
  color: #8f1d24;
  border: 2px dashed #ee444d;
  margin-left: auto;
}

.primary-btn:disabled,
.dismiss-btn:disabled {
  opacity: 0.55;
  cursor: not-allowed;
}

.resolved-note {
  margin: 0;
  font-size: 0.82rem;
  font-weight: 800;
  opacity: 0.75;
}

.theme-select {
  padding: 0.25rem 0.55rem;
  border-radius: 10px;
  border: 2px dashed rgba(60, 64, 173, 0.35);
  background-color: #ffffff;
  color: #07002c;
  font-family: inherit;
  font-size: 0.8rem;
  font-weight: 800;
}
</style>