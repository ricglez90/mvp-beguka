<script setup>
import { ref, computed, watch, onMounted } from 'vue'
import { supabaseStoryteller } from '@/services/supabaseStoryteller'

const BETILU_API_URL = (import.meta.env.VITE_BETILU_API_URL || '').replace(/\/$/, '')

const AGE_OPTIONS = [
  { value: '3_5', label: '3–5 años' },
  { value: '6_7', label: '6–7 años' },
  { value: '8_10', label: '8–10 años' }
]

const THEME_OPTIONS = [
  { value: 'regulacion_emocional', label: 'Regulación emocional' },
  { value: 'rutinas_limites', label: 'Rutinas y límites' },
  { value: 'miedos_ansiedad', label: 'Miedos y ansiedad' },
  { value: 'vinculos_familia', label: 'Vínculos y familia' },
  { value: 'autonomia_autoestima', label: 'Autonomía y autoestima' }
]

const STATUS_OPTIONS = [
  { value: 'in_review', label: 'En revisión' },
  { value: 'approved', label: 'Aprobado' },
  { value: 'draft', label: 'Borrador' },
  { value: 'archived', label: 'Archivado' }
]

const entries = ref([])
const loading = ref(true)
const saving = ref(false)
const syncing = ref(false)
const feedback = ref({ type: '', text: '' })

// Filtros y modo de vista (por defecto: 1 a 1 para celular)
const viewMode = ref('single') // 'single' | 'list'
const filterStatus = ref('in_review')
const filterAge = ref('all')
const filterTheme = ref('all')
const searchQuery = ref('')

// Estado del registro activo y formulario de edición/creación
const currentIndex = ref(0)
const isCreating = ref(false)
const showRationale = ref(true)
const form = ref(createEmptyForm())

function createEmptyForm() {
  return {
    id: null,
    observable_id: '',
    observable_label: '',
    age_bucket: '3_5',
    theme: 'regulacion_emocional',
    keywordsText: '',
    emocion_clave: '',
    necesidad_base: '',
    traduccion_betilu: '',
    guia_adulto: '',
    nota_cautela: '',
    is_quick_chip: false,
    chip_label: '',
    chip_order: 100,
    clinical_rationale: {
      neuro: '',
      tcc: '',
      sistemico: '',
      referencias: ''
    },
    reviewer_notes: '',
    status: 'in_review'
  }
}

function mapEntryToForm(entry) {
  const rationale = entry.clinical_rationale || {}
  return {
    id: entry.id,
    observable_id: entry.observable_id || '',
    observable_label: entry.observable_label || '',
    age_bucket: entry.age_bucket || '3_5',
    theme: entry.theme || 'regulacion_emocional',
    keywordsText: Array.isArray(entry.keywords) ? entry.keywords.join(', ') : '',
    emocion_clave: entry.emocion_clave || '',
    necesidad_base: entry.necesidad_base || '',
    traduccion_betilu: entry.traduccion_betilu || '',
    guia_adulto: entry.guia_adulto || '',
    nota_cautela: entry.nota_cautela || '',
    is_quick_chip: Boolean(entry.is_quick_chip),
    chip_label: entry.chip_label || '',
    chip_order: entry.chip_order ?? 100,
    clinical_rationale: {
      neuro: rationale.neuro || '',
      tcc: rationale.tcc || '',
      sistemico: rationale.sistemico || '',
      referencias: rationale.referencias || ''
    },
    reviewer_notes: entry.reviewer_notes || '',
    status: entry.status || 'in_review'
  }
}

// Contadores rápidos
const counts = computed(() => {
  const summary = { total: entries.value.length, in_review: 0, approved: 0, draft: 0, archived: 0 }
  for (const item of entries.value) {
    if (summary[item.status] !== undefined) summary[item.status]++
  }
  return summary
})

// Lista filtrada
const filteredEntries = computed(() => {
  const q = searchQuery.value.trim().toLowerCase()
  return entries.value.filter((item) => {
    if (filterStatus.value !== 'all' && item.status !== filterStatus.value) return false
    if (filterAge.value !== 'all' && item.age_bucket !== filterAge.value) return false
    if (filterTheme.value !== 'all' && item.theme !== filterTheme.value) return false
    if (q) {
      const haystack = [
        item.observable_id,
        item.observable_label,
        item.emocion_clave,
        item.necesidad_base,
        ...(item.keywords || [])
      ]
        .join(' ')
        .toLowerCase()
      if (!haystack.includes(q)) return false
    }
    return true
  })
})

const activeEntry = computed(() => filteredEntries.value[currentIndex.value] || null)
const guideLength = computed(() => (form.value.guia_adulto || '').length)

// Sincronizar formulario cuando cambia el registro activo
watch(
  [activeEntry, isCreating],
  ([entry, creating]) => {
    if (creating) return
    if (entry) {
      form.value = mapEntryToForm(entry)
    }
  },
  { immediate: true }
)

// Ajustar índice si cambian los filtros
watch(filteredEntries, (list) => {
  if (list.length === 0) {
    currentIndex.value = 0
  } else if (currentIndex.value >= list.length) {
    currentIndex.value = list.length - 1
  }
})

function setFeedback(type, text) {
  feedback.value = { type, text }
}

const fetchEntries = async () => {
  loading.value = true
  setFeedback('', '')

  const { data, error } = await supabaseStoryteller
    .from('betilu_ontology_entries')
    .select('*')
    .order('age_bucket', { ascending: true })
    .order('chip_order', { ascending: true })
    .order('observable_id', { ascending: true })

  if (error) {
    console.error(error)
    setFeedback('error', 'No se pudo cargar el diccionario clínico. Verifica permisos de administrador.')
  } else {
    entries.value = data || []
  }
  loading.value = false
}

const triggerBackendReload = async () => {
  if (!BETILU_API_URL) {
    return { ok: false, message: 'VITE_BETILU_API_URL no configurada.' }
  }

  try {
    syncing.value = true
    const { data: { session } } = await supabaseStoryteller.auth.getSession()
    if (!session) return { ok: false, message: 'Sesión no disponible.' }

    const res = await fetch(`${BETILU_API_URL}/api/admin/reload-graph`, {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${session.access_token}`
      }
    })

    if (!res.ok) {
      const errData = await res.json().catch(() => ({}))
      return { ok: false, message: errData.detail || `Error HTTP ${res.status}` }
    }

    const data = await res.json()
    return { ok: true, data }
  } catch (err) {
    console.error('Error recargando grafo en FastAPI:', err)
    return { ok: false, message: 'No se pudo contactar a Render (puede estar despertando).' }
  } finally {
    syncing.value = false
  }
}

const buildPayload = (overrideStatus = null) => {
  const keywords = form.value.keywordsText
    .split(',')
    .map((k) => k.trim())
    .filter(Boolean)

  return {
    observable_id: form.value.observable_id.trim().toUpperCase().replace(/\s+/g, '_'),
    observable_label: form.value.observable_label.trim(),
    age_bucket: form.value.age_bucket,
    theme: form.value.theme,
    keywords,
    emocion_clave: form.value.emocion_clave.trim(),
    necesidad_base: form.value.necesidad_base.trim(),
    traduccion_betilu: form.value.traduccion_betilu.trim(),
    guia_adulto: form.value.guia_adulto.trim(),
    nota_cautela: form.value.nota_cautela.trim() || null,
    is_quick_chip: Boolean(form.value.is_quick_chip),
    chip_label: form.value.is_quick_chip ? (form.value.chip_label.trim() || null) : null,
    chip_order: Number(form.value.chip_order) || 100,
    clinical_rationale: {
      neuro: form.value.clinical_rationale.neuro.trim(),
      tcc: form.value.clinical_rationale.tcc.trim(),
      sistemico: form.value.clinical_rationale.sistemico.trim(),
      referencias: form.value.clinical_rationale.referencias.trim()
    },
    reviewer_notes: form.value.reviewer_notes.trim() || null,
    status: overrideStatus || form.value.status
  }
}

const validateForm = () => {
  if (!form.value.observable_id.trim()) return 'Falta el código Observable ID (ej. OBS_MIEDO_NUEVO).'
  if (!form.value.observable_label.trim()) return 'Falta la conducta observable.'
  if (!form.value.emocion_clave.trim()) return 'Falta la emoción clave.'
  if (!form.value.necesidad_base.trim()) return 'Falta la necesidad base.'
  if (!form.value.traduccion_betilu.trim()) return 'Falta la traducción de Beti-Lú.'
  if (!form.value.guia_adulto.trim()) return 'Falta la guía para el adulto.'
  return null
}

const saveEntry = async (overrideStatus = null, shouldReloadBackend = false) => {
  const validationError = validateForm()
  if (validationError) {
    setFeedback('error', validationError)
    return
  }

  saving.value = true
  setFeedback('', '')

  const payload = buildPayload(overrideStatus)

  try {
    if (isCreating.value || !form.value.id) {
      const { error } = await supabaseStoryteller
        .from('betilu_ontology_entries')
        .insert([payload])
      if (error) throw error
      isCreating.value = false
    } else {
      const { error } = await supabaseStoryteller
        .from('betilu_ontology_entries')
        .update(payload)
        .eq('id', form.value.id)
      if (error) throw error
    }

    await fetchEntries()

    if (shouldReloadBackend) {
      const syncResult = await triggerBackendReload()
      if (syncResult.ok) {
        setFeedback(
          'success',
          `¡Aprobado y publicado! Motor actualizado (${syncResult.data.entries_loaded} rutas activas).`
        )
      } else {
        setFeedback(
          'warning',
          `Aprobado en Supabase, pero no se pudo sincronizar Render ahora: ${syncResult.message}`
        )
      }
    } else {
      setFeedback('success', 'Cambios guardados correctamente en Supabase.')
    }
  } catch (err) {
    console.error(err)
    if (err.code === '23505') {
      setFeedback('error', 'Ya existe un registro con ese mismo Observable ID y rango de edad.')
    } else {
      setFeedback('error', err.message || 'Error al guardar el registro.')
    }
  } finally {
    saving.value = false
  }
}

const deleteEntry = async () => {
  if (!form.value.id) return
  const ok = window.confirm(
    `¿Eliminar permanentemente "${form.value.observable_label}" (${form.value.age_bucket})?`
  )
  if (!ok) return

  saving.value = true
  setFeedback('', '')

  const wasApproved = form.value.status === 'approved'
  const { error } = await supabaseStoryteller
    .from('betilu_ontology_entries')
    .delete()
    .eq('id', form.value.id)

  if (error) {
    setFeedback('error', 'No se pudo eliminar el registro.')
  } else {
    await fetchEntries()
    if (wasApproved) await triggerBackendReload()
    setFeedback('success', 'Registro eliminado.')
  }
  saving.value = false
}

const startCreate = () => {
  isCreating.value = true
  viewMode.value = 'single'
  form.value = createEmptyForm()
  setFeedback('', '')
}

const cancelCreate = () => {
  isCreating.value = false
  if (activeEntry.value) {
    form.value = mapEntryToForm(activeEntry.value)
  }
}

const openFromList = (index) => {
  isCreating.value = false
  currentIndex.value = index
  viewMode.value = 'single'
  window.scrollTo({ top: 0, behavior: 'smooth' })
}

const prevEntry = () => {
  if (currentIndex.value > 0) {
    isCreating.value = false
    currentIndex.value--
  }
}

const nextEntry = () => {
  if (currentIndex.value < filteredEntries.value.length - 1) {
    isCreating.value = false
    currentIndex.value++
  }
}

const manualReload = async () => {
  setFeedback('', '')
  const res = await triggerBackendReload()
  if (res.ok) {
    setFeedback('success', `Motor sincronizado (${res.data.entries_loaded} rutas aprobadas en memoria).`)
  } else {
    setFeedback('error', `No se pudo sincronizar: ${res.message}`)
  }
}

const exportJson = () => {
  const blob = new Blob([JSON.stringify(entries.value, null, 2)], {
    type: 'application/json;charset=utf-8'
  })
  const url = URL.createObjectURL(blob)
  const link = document.createElement('a')
  link.href = url
  link.download = `betilu-ontologia-${new Date().toISOString().slice(0, 10)}.json`
  document.body.appendChild(link)
  link.click()
  link.remove()
  URL.revokeObjectURL(url)
}

const ageLabel = (val) => AGE_OPTIONS.find((a) => a.value === val)?.label || val
const themeLabel = (val) => THEME_OPTIONS.find((t) => t.value === val)?.label || val
const statusLabel = (val) => STATUS_OPTIONS.find((s) => s.value === val)?.label || val

onMounted(() => {
  fetchEntries()
})
</script>

<template>
  <div class="ontology-manager">
    <!-- 1. Resumen de progreso -->
    <div class="stats-grid">
      <button
        class="stat-pill review"
        :class="{ active: filterStatus === 'in_review' }"
        @click="filterStatus = 'in_review'; isCreating = false"
      >
        <span class="stat-num">{{ counts.in_review }}</span>
        <span class="stat-lbl">En revisión</span>
      </button>
      <button
        class="stat-pill approved"
        :class="{ active: filterStatus === 'approved' }"
        @click="filterStatus = 'approved'; isCreating = false"
      >
        <span class="stat-num">{{ counts.approved }}</span>
        <span class="stat-lbl">Aprobados</span>
      </button>
      <button
        class="stat-pill draft"
        :class="{ active: filterStatus === 'draft' }"
        @click="filterStatus = 'draft'; isCreating = false"
      >
        <span class="stat-num">{{ counts.draft }}</span>
        <span class="stat-lbl">Borrador</span>
      </button>
      <button
        class="stat-pill total"
        :class="{ active: filterStatus === 'all' }"
        @click="filterStatus = 'all'; isCreating = false"
      >
        <span class="stat-num">{{ counts.total }}</span>
        <span class="stat-lbl">Todos</span>
      </button>
    </div>

    <!-- 2. Barra de herramientas y filtros -->
    <div class="toolbar">
      <div class="toolbar-actions">
        <button class="tool-btn primary" @click="startCreate">＋ Nuevo</button>
        <button
          class="tool-btn"
          @click="viewMode = viewMode === 'single' ? 'list' : 'single'; isCreating = false"
        >
          {{ viewMode === 'single' ? '☰ Vista lista' : '🃏 Revisión 1 a 1' }}
        </button>
        <button class="tool-btn" :disabled="syncing" @click="manualReload">
          {{ syncing ? 'Sincronizando...' : '🔄 Publicar motor' }}
        </button>
        <button class="tool-btn" @click="exportJson">⬇ JSON</button>
      </div>

      <div class="filters-row">
        <select v-model="filterAge" aria-label="Filtrar por edad">
          <option value="all">Todas las edades</option>
          <option v-for="opt in AGE_OPTIONS" :key="opt.value" :value="opt.value">
            {{ opt.label }}
          </option>
        </select>

        <select v-model="filterTheme" aria-label="Filtrar por tema">
          <option value="all">Todos los temas</option>
          <option v-for="opt in THEME_OPTIONS" :key="opt.value" :value="opt.value">
            {{ opt.label }}
          </option>
        </select>

        <input
          v-model="searchQuery"
          type="search"
          placeholder="Buscar conducta, emoción o palabra..."
        />
      </div>
    </div>

    <!-- Mensajes -->
    <div v-if="feedback.text" :class="['feedback-box', feedback.type]">
      {{ feedback.text }}
    </div>

    <div v-if="loading" class="empty-state">Cargando registros clínicos...</div>

    <!-- 3. VISTA LISTA (Opcional para escritorio o búsqueda rápida) -->
    <div v-else-if="viewMode === 'list' && !isCreating" class="list-view">
      <div v-if="filteredEntries.length === 0" class="empty-state">
        No hay registros que coincidan con los filtros seleccionados.
      </div>

      <button
        v-for="(item, idx) in filteredEntries"
        :key="item.id"
        class="list-item"
        @click="openFromList(idx)"
      >
        <div class="list-item-top">
          <span class="mini-badge age">{{ ageLabel(item.age_bucket) }}</span>
          <span :class="['mini-badge', 'st-' + item.status]">{{ statusLabel(item.status) }}</span>
          <span v-if="item.is_quick_chip" class="mini-badge chip">Chip rápido</span>
        </div>
        <strong class="list-title">{{ item.observable_label }}</strong>
        <span class="list-meta">{{ themeLabel(item.theme) }} · {{ item.emocion_clave }}</span>
      </button>
    </div>

    <!-- 4. VISTA MÓVIL 1 A 1 (Default) O CREACIÓN -->
    <div v-else class="single-view">
      <!-- Navegador 1 a 1 -->
      <div v-if="!isCreating && filteredEntries.length > 0" class="pager-bar">
        <button class="pager-btn" :disabled="currentIndex === 0" @click="prevEntry">
          ← Anterior
        </button>
        <span class="pager-counter">
          Registro <strong>{{ currentIndex + 1 }}</strong> de {{ filteredEntries.length }}
        </span>
        <button
          class="pager-btn"
          :disabled="currentIndex >= filteredEntries.length - 1"
          @click="nextEntry"
        >
          Siguiente →
        </button>
      </div>

      <div v-if="!isCreating && filteredEntries.length === 0" class="empty-state">
        No hay registros en este filtro. Cambia el estado arriba o crea uno nuevo.
      </div>

      <!-- Tarjeta editorial del registro -->
      <form
        v-else
        class="editor-card"
        @submit.prevent="saveEntry()"
      >
        <div class="editor-header">
          <div>
            <span v-if="isCreating" class="mini-badge chip">Nuevo registro</span>
            <span v-else :class="['mini-badge', 'st-' + form.status]">
              {{ statusLabel(form.status) }}
            </span>
            <h3 class="editor-heading">
              {{ isCreating ? 'Crear ruta clínica' : form.observable_id }}
            </h3>
          </div>
          <button v-if="isCreating" type="button" class="cancel-link" @click="cancelCreate">
            Cancelar
          </button>
        </div>

        <!-- Bloque A: Identificación -->
        <div class="field-grid-2">
          <div class="field">
            <label>Código (Observable ID)</label>
            <input
              v-model="form.observable_id"
              type="text"
              placeholder="OBS_NUEVA_CONDUCTA"
              :disabled="!isCreating"
              required
            />
          </div>

          <div class="field">
            <label>Rango de edad</label>
            <select v-model="form.age_bucket" required>
              <option v-for="opt in AGE_OPTIONS" :key="opt.value" :value="opt.value">
                {{ opt.label }}
              </option>
            </select>
          </div>
        </div>

        <div class="field-grid-2">
          <div class="field">
            <label>Eje temático</label>
            <select v-model="form.theme" required>
              <option v-for="opt in THEME_OPTIONS" :key="opt.value" :value="opt.value">
                {{ opt.label }}
              </option>
            </select>
          </div>

          <div class="field">
            <label>Estado editorial</label>
            <select v-model="form.status">
              <option v-for="opt in STATUS_OPTIONS" :key="opt.value" :value="opt.value">
                {{ opt.label }}
              </option>
            </select>
          </div>
        </div>

        <div class="field">
          <label>Conducta observable (qué hace o dice el niño)</label>
          <textarea v-model="form.observable_label" rows="2" required></textarea>
        </div>

        <div class="field-grid-2">
          <div class="field">
            <label>Emoción clave</label>
            <input v-model="form.emocion_clave" type="text" required />
          </div>

          <div class="field">
            <label>Necesidad base</label>
            <input v-model="form.necesidad_base" type="text" required />
          </div>
        </div>

        <div class="field">
          <label>Palabras clave / sinónimos (separados por coma)</label>
          <input
            v-model="form.keywordsText"
            type="text"
            placeholder="berrinche, pataleta, se tira al suelo"
          />
        </div>

        <!-- Bloque B: Contenido visible al padre -->
        <div class="field">
          <label>Traducción de Beti-Lú (voz del niño)</label>
          <textarea v-model="form.traduccion_betilu" rows="3" required></textarea>
        </div>

        <div class="field">
          <div class="label-with-counter">
            <label>Guía para el adulto (sale en la imagen descargable 4:5)</label>
            <span :class="['char-counter', { over: guideLength > 420 }]">
              {{ guideLength }} / 420
            </span>
          </div>
          <textarea v-model="form.guia_adulto" rows="5" required></textarea>
        </div>

        <div class="field">
          <label>Nota de cautela clínica (opcional)</label>
          <textarea
            v-model="form.nota_cautela"
            rows="2"
            placeholder="Dejar vacío si no requiere señal de alerta específica."
          ></textarea>
        </div>

        <!-- Bloque C: Configuración de acceso rápido -->
        <div class="chip-config-box">
          <label class="checkbox-inline">
            <input v-model="form.is_quick_chip" type="checkbox" />
            <span>Mostrar como acceso rápido gratuito (chip)</span>
          </label>

          <div v-if="form.is_quick_chip" class="field-grid-2 chip-fields">
            <div class="field">
              <label>Texto corto del chip</label>
              <input v-model="form.chip_label" type="text" placeholder="Ej. Hace berrinche" />
            </div>
            <div class="field">
              <label>Orden</label>
              <input v-model.number="form.chip_order" type="number" min="1" max="999" />
            </div>
          </div>
        </div>

        <!-- Bloque D: Sustento clínico interno (solo psicóloga) -->
        <div class="rationale-box">
          <button
            type="button"
            class="rationale-toggle"
            @click="showRationale = !showRationale"
          >
            <span>🧠 Sustento clínico interno (Neuro · TCC · Sistémico)</span>
            <span>{{ showRationale ? '▲' : '▼' }}</span>
          </button>

          <div v-if="showRationale" class="rationale-body">
            <div class="field">
              <label>Enfoque Neuropsicológico</label>
              <textarea v-model="form.clinical_rationale.neuro" rows="2"></textarea>
            </div>
            <div class="field">
              <label>Enfoque Cognitivo-Conductual (TCC)</label>
              <textarea v-model="form.clinical_rationale.tcc" rows="2"></textarea>
            </div>
            <div class="field">
              <label>Enfoque Sistémico</label>
              <textarea v-model="form.clinical_rationale.sistemico" rows="2"></textarea>
            </div>
            <div class="field">
              <label>Referencias bibliográficas</label>
              <input v-model="form.clinical_rationale.referencias" type="text" />
            </div>
            <div class="field">
              <label>Notas internas de revisión (psicóloga)</label>
              <textarea
                v-model="form.reviewer_notes"
                rows="2"
                placeholder="Observaciones, ajustes pendientes o criterio clínico..."
              ></textarea>
            </div>
          </div>
        </div>

        <!-- Acciones principales (fijas y cómodas en pulgar móvil) -->
        <div class="editor-actions">
          <button
            type="button"
            class="btn-approve"
            :disabled="saving || syncing"
            @click="saveEntry('approved', true)"
          >
            {{ saving ? 'Guardando...' : '✓ Aprobar y publicar' }}
          </button>

          <button type="submit" class="btn-save" :disabled="saving">
            Guardar cambios
          </button>

          <button
            v-if="!isCreating && form.id"
            type="button"
            class="btn-delete"
            :disabled="saving"
            @click="deleteEntry"
          >
            Eliminar
          </button>
        </div>
      </form>
    </div>
  </div>
</template>

<style scoped>
.ontology-manager {
  display: flex;
  flex-direction: column;
  gap: 1rem;
}

.stats-grid {
  display: grid;
  grid-template-columns: repeat(4, 1fr);
  gap: 0.5rem;
}

.stat-pill {
  display: flex;
  flex-direction: column;
  align-items: center;
  padding: 0.65rem 0.35rem;
  border-radius: 16px;
  border: 2px dashed rgba(7, 0, 44, 0.22);
  background-color: var(--felt-cream);
  background-image: var(--felt-fiber);
  color: var(--felt-ink);
  cursor: pointer;
  font-family: inherit;
  transition: transform 0.12s ease;
}

.stat-pill.active {
  border-color: var(--felt-indigo);
  box-shadow: 0 0 0 3px var(--felt-indigo);
  transform: translateY(-2px);
}

.stat-pill.review { background-color: #fde3a7; }
.stat-pill.approved { background-color: #e6f4df; }

.stat-num {
  font-family: 'Fredoka', 'Nunito', sans-serif;
  font-size: 1.35rem;
  font-weight: 700;
  line-height: 1.1;
}

.stat-lbl {
  font-size: 0.72rem;
  font-weight: 800;
  opacity: 0.85;
}

.toolbar {
  display: flex;
  flex-direction: column;
  gap: 0.65rem;
}

.toolbar-actions {
  display: flex;
  flex-wrap: wrap;
  gap: 0.5rem;
}

.tool-btn {
  padding: 0.5rem 0.85rem;
  border-radius: 14px;
  border: 2px dashed rgba(7, 0, 44, 0.28);
  background-color: var(--felt-cream);
  background-image: var(--felt-fiber);
  color: var(--felt-ink);
  font-family: inherit;
  font-weight: 800;
  font-size: 0.82rem;
  cursor: pointer;
}

.tool-btn.primary {
  background-color: var(--felt-purple);
  background-image: var(--felt-fiber-light);
  color: var(--felt-white);
  border-color: rgba(255, 255, 255, 0.75);
}

.tool-btn:disabled {
  opacity: 0.55;
  cursor: not-allowed;
}

.filters-row {
  display: grid;
  grid-template-columns: 1fr 1fr 1.4fr;
  gap: 0.5rem;
}

.filters-row select,
.filters-row input {
  width: 100%;
  box-sizing: border-box;
  padding: 0.58rem 0.75rem;
  border-radius: 12px;
  border: 2px dashed rgba(7, 0, 44, 0.25);
  background-color: var(--felt-cream);
  font-family: inherit;
  font-size: 0.85rem;
  font-weight: 700;
  color: var(--felt-ink);
}

.feedback-box {
  padding: 0.8rem 1rem;
  border-radius: 14px;
  font-size: 0.86rem;
  font-weight: 800;
}

.feedback-box.success {
  background-color: #e6f4df;
  border: 2px dashed var(--felt-green);
}

.feedback-box.warning {
  background-color: #fde3a7;
  border: 2px dashed var(--felt-gold);
}

.feedback-box.error {
  background-color: rgba(238, 68, 77, 0.12);
  color: var(--felt-coral);
  border: 2px dashed var(--felt-coral);
}

.empty-state {
  text-align: center;
  padding: 2rem 1rem;
  font-weight: 800;
  opacity: 0.75;
}

/* Paginador 1 a 1 */
.pager-bar {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 0.5rem;
  margin-bottom: 0.85rem;
  padding: 0.6rem 0.75rem;
  border-radius: 16px;
  background-color: var(--felt-cream);
  border: 2px dashed var(--felt-sky);
}

.pager-btn {
  padding: 0.5rem 0.85rem;
  border-radius: 12px;
  border: 2px dashed rgba(7, 0, 44, 0.28);
  background-color: var(--felt-white);
  color: var(--felt-ink);
  font-family: inherit;
  font-weight: 900;
  font-size: 0.84rem;
  cursor: pointer;
}

.pager-btn:disabled {
  opacity: 0.4;
  cursor: not-allowed;
}

.pager-counter {
  font-size: 0.86rem;
  font-weight: 700;
  text-align: center;
}

/* Lista */
.list-view {
  display: flex;
  flex-direction: column;
  gap: 0.65rem;
}

.list-item {
  width: 100%;
  text-align: left;
  padding: 0.9rem 1rem;
  border-radius: 18px;
  border: 2px dashed rgba(7, 0, 44, 0.22);
  background-color: var(--felt-cream);
  background-image: var(--felt-fiber);
  color: var(--felt-ink);
  display: flex;
  flex-direction: column;
  gap: 0.35rem;
  cursor: pointer;
  font-family: inherit;
}

.list-item:hover {
  border-color: var(--felt-indigo);
}

.list-item-top {
  display: flex;
  flex-wrap: wrap;
  gap: 0.35rem;
}

.list-title {
  font-size: 0.95rem;
  line-height: 1.35;
}

.list-meta {
  font-size: 0.8rem;
  font-weight: 700;
  opacity: 0.75;
}

.mini-badge {
  display: inline-block;
  padding: 0.18rem 0.55rem;
  border-radius: 999px;
  font-size: 0.7rem;
  font-weight: 900;
  text-transform: uppercase;
}

.mini-badge.age { background-color: var(--felt-sky); color: var(--felt-white); }
.mini-badge.chip { background-color: var(--felt-purple); color: var(--felt-white); }
.mini-badge.st-in_review { background-color: var(--felt-gold); color: var(--felt-ink); }
.mini-badge.st-approved { background-color: var(--felt-green); color: var(--felt-ink); }
.mini-badge.st-draft { background-color: #d8d8e6; color: var(--felt-ink); }
.mini-badge.st-archived { background-color: var(--felt-coral); color: var(--felt-white); }

/* Editor */
.editor-card {
  display: flex;
  flex-direction: column;
  gap: 0.95rem;
  padding: 1.25rem;
  border-radius: 22px;
  background-color: var(--felt-cream);
  background-image: var(--felt-fiber);
  border: 2px dashed rgba(7, 0, 44, 0.22);
}

.editor-header {
  display: flex;
  justify-content: space-between;
  align-items: flex-start;
  gap: 0.5rem;
}

.editor-heading {
  margin: 0.35rem 0 0;
  font-size: 1.15rem;
  word-break: break-word;
}

.cancel-link {
  background: none;
  border: none;
  color: var(--felt-coral);
  font-family: inherit;
  font-weight: 900;
  cursor: pointer;
}

.field-grid-2 {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 0.75rem;
}

.field {
  display: flex;
  flex-direction: column;
  gap: 0.3rem;
}

.field label {
  font-size: 0.82rem;
  font-weight: 800;
  color: var(--felt-ink);
}

.field input,
.field select,
.field textarea {
  width: 100%;
  box-sizing: border-box;
  padding: 0.65rem 0.8rem;
  border-radius: 12px;
  border: 2px dashed rgba(7, 0, 44, 0.24);
  background-color: var(--felt-white);
  font-family: inherit;
  font-size: 0.92rem;
  font-weight: 700;
  color: var(--felt-ink);
  resize: vertical;
}

.field input:focus,
.field select:focus,
.field textarea:focus {
  outline: none;
  border-color: var(--felt-indigo);
}

.label-with-counter {
  display: flex;
  justify-content: space-between;
  align-items: center;
  gap: 0.5rem;
}

.char-counter {
  font-size: 0.76rem;
  font-weight: 900;
  padding: 0.12rem 0.45rem;
  border-radius: 999px;
  background-color: #e6f4df;
}

.char-counter.over {
  background-color: rgba(238, 68, 77, 0.16);
  color: var(--felt-coral);
}

.chip-config-box {
  padding: 0.85rem;
  border-radius: 16px;
  background-color: rgba(141, 59, 198, 0.08);
  border: 2px dashed var(--felt-purple);
}

.checkbox-inline {
  display: flex;
  align-items: center;
  gap: 0.55rem;
  font-size: 0.88rem;
  font-weight: 800;
  cursor: pointer;
}

.checkbox-inline input {
  width: 18px;
  height: 18px;
  accent-color: var(--felt-purple);
}

.chip-fields {
  margin-top: 0.75rem;
}

.rationale-box {
  border-radius: 16px;
  background-color: rgba(0, 171, 243, 0.08);
  border: 2px dashed var(--felt-sky);
  overflow: hidden;
}

.rationale-toggle {
  width: 100%;
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 0.8rem 0.95rem;
  background: none;
  border: none;
  font-family: inherit;
  font-size: 0.86rem;
  font-weight: 900;
  color: var(--felt-ink);
  cursor: pointer;
  text-align: left;
}

.rationale-body {
  padding: 0 0.95rem 0.95rem;
  display: flex;
  flex-direction: column;
  gap: 0.75rem;
}

.editor-actions {
  display: flex;
  flex-wrap: wrap;
  gap: 0.65rem;
  margin-top: 0.35rem;
}

.btn-approve,
.btn-save,
.btn-delete {
  padding: 0.8rem 1.15rem;
  border-radius: 16px;
  font-family: 'Fredoka', 'Nunito', sans-serif;
  font-size: 0.98rem;
  font-weight: 600;
  cursor: pointer;
}

.btn-approve {
  flex: 1 1 200px;
  background-color: var(--felt-green);
  background-image: var(--felt-fiber);
  color: var(--felt-ink);
  border: 2px dashed rgba(7, 0, 44, 0.35);
  box-shadow: 0 0 0 3px var(--felt-green), var(--felt-depth);
}

.btn-save {
  flex: 1 1 140px;
  background-color: var(--felt-indigo);
  background-image: var(--felt-fiber-light);
  color: var(--felt-white);
  border: 2px dashed rgba(255, 255, 255, 0.75);
  box-shadow: 0 0 0 3px var(--felt-indigo), var(--felt-depth);
}

.btn-delete {
  background-color: rgba(238, 68, 77, 0.14);
  color: var(--felt-coral);
  border: 2px dashed var(--felt-coral);
}

.btn-approve:disabled,
.btn-save:disabled,
.btn-delete:disabled {
  opacity: 0.55;
  cursor: not-allowed;
}

@media (max-width: 600px) {
  .stats-grid {
    grid-template-columns: repeat(2, 1fr);
  }
  .filters-row,
  .field-grid-2 {
    grid-template-columns: 1fr;
  }
  .editor-card {
    padding: 0.95rem;
  }
}
</style>