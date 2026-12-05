<script setup>
import { ref, onMounted } from 'vue'
import { supabaseStoryteller } from '@/services/supabaseStoryteller'
import OntologyManager from '@/components/admin/OntologyManager.vue'
import AdminHelpModal from '@/components/admin/AdminHelpModal.vue'
import GapsManager from '@/components/admin/GapsManager.vue'

const showHelp = ref(false)
const activeTab = ref('ontology') // 'ontology' | 'credits'

const users = ref([])
const loading = ref(true)
const errorMessage = ref('')

const fetchUsers = async () => {
  loading.value = true
  errorMessage.value = ''

  const { data, error } = await supabaseStoryteller
    .from('profiles')
    .select('*')
    .order('credit_requested', { ascending: false })
    .order('created_at', { ascending: false })

  if (error) {
    errorMessage.value = 'Error al cargar usuarios. ¿Eres administrador?'
    console.error(error)
  } else {
    users.value = data
  }

  loading.value = false
}

const grantCredits = async (userId, currentCredits) => {
  const { error } = await supabaseStoryteller
    .from('profiles')
    .update({
      credits_available: (currentCredits ?? 0) + 3,
      credit_requested: false
    })
    .eq('id', userId)

  if (error) {
    alert('Error al otorgar créditos')
  } else {
    fetchUsers()
  }
}

onMounted(() => {
  fetchUsers()
})
</script>
<template>
  <div class="admin-container">
    <div class="admin-card">
      <span class="craft-btn btn-tl" aria-hidden="true"></span>
      <span class="craft-btn btn-tr" aria-hidden="true"></span>

      <div class="admin-header-row">
        <div>
          <h2 class="title">Panel de Control</h2>
          <p class="subtitle">Revisión clínica del Diccionario de Beti-Lú y gestión de créditos</p>
        </div>
        <button
          type="button"
          class="help-trigger-btn"
          title="Guía de campos"
          aria-label="Abrir guía de campos"
          @click="showHelp = true"
        >
          ?
        </button>
      </div>

      <!-- Pestañas -->
      <div class="tabs-bar" role="tablist">
        <button
          type="button"
          role="tab"
          :aria-selected="activeTab === 'ontology'"
          :class="['tab-btn', { active: activeTab === 'ontology' }]"
          @click="activeTab = 'ontology'"
        >
          📚 Diccionario Clínico
        </button>
        <button
          type="button"
          role="tab"
          :aria-selected="activeTab === 'credits'"
          :class="['tab-btn', { active: activeTab === 'credits' }]"
          @click="activeTab = 'credits'"
        >
          ⭐ Usuarios y Créditos
        </button>
        <button
          type="button"
          role="tab"
          :aria-selected="activeTab === 'gaps'"
          :class="['tab-btn', { active: activeTab === 'gaps' }]"
          @click="activeTab = 'gaps'"
        >
          🧩 Brechas (IA)
        </button>
      </div>

      <!-- Pestaña 1: Diccionario Clínico -->
      <OntologyManager v-if="activeTab === 'ontology'" />

      <!-- Pestaña 2: Brechas detectadas por la IA -->
      <GapsManager
        v-else-if="activeTab === 'gaps'"
        @promoted="activeTab = 'ontology'"
      />

      <!-- Pestaña 3: Usuarios y Créditos -->
      <div v-else-if="activeTab === 'credits'">
        <div v-if="loading" class="loading">Cargando datos...</div>
        <div v-if="errorMessage" class="error">{{ errorMessage }}</div>

        <div v-if="!loading && users.length > 0" class="users-list">
          <div
            v-for="user in users"
            :key="user.id"
            :class="['user-row', { 'has-request': user.credit_requested }]"
          >
            <div class="user-info">
              <span class="email">{{ user.email }}</span>
              <span class="credits">
                Créditos: <strong>{{ user.credits_available ?? 0 }}</strong>
              </span>
            </div>

            <div class="actions">
              <span v-if="user.credit_requested" class="badge">¡Solicita créditos!</span>
              <button @click="grantCredits(user.id, user.credits_available)" class="grant-btn">
                +3 Créditos
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
    <AdminHelpModal v-model="showHelp" />
  </div>
</template>

<style scoped>
.admin-container {
  padding: 0.5rem 0.25rem;
  max-width: 820px;
  margin: 0 auto;
}

.admin-card {
  position: relative;
  background-color: var(--felt-white);
  background-image: var(--felt-fiber);
  padding: 2rem 1.5rem;
  border-radius: 28px 22px 30px 24px / 22px 28px 24px 26px;
  border: 2.5px dashed var(--felt-indigo);
  box-shadow:
    0 0 0 7px var(--felt-white),
    var(--felt-depth),
    0 12px 24px -4px rgba(7, 0, 44, 0.16);
}

.btn-tl { top: 14px; left: 14px; --btn-color: var(--felt-indigo); transform: rotate(-8deg); }
.btn-tr { top: 14px; right: 14px; --btn-color: var(--felt-green); transform: rotate(10deg); }

.title {
  font-size: 1.6rem;
  color: var(--felt-ink);
  margin: 0.25rem 0 0.25rem;
}

.subtitle {
  font-size: 0.92rem;
  font-weight: 700;
  color: var(--felt-ink);
  opacity: 0.78;
  margin: 0 0 1.25rem;
}

.tabs-bar {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 0.65rem;
  margin-bottom: 1.5rem;
}

.tab-btn {
  padding: 0.75rem 0.9rem;
  border-radius: 16px;
  border: 2px dashed rgba(7, 0, 44, 0.25);
  background-color: var(--felt-cream);
  background-image: var(--felt-fiber);
  color: var(--felt-ink);
  font-family: 'Fredoka', 'Nunito', sans-serif;
  font-size: 0.96rem;
  font-weight: 600;
  cursor: pointer;
  transition: transform 0.12s ease;
}

.tab-btn.active {
  background-color: var(--felt-indigo);
  background-image: var(--felt-fiber-light);
  color: var(--felt-white);
  border-color: rgba(255, 255, 255, 0.78);
  box-shadow: 0 0 0 3px var(--felt-indigo), var(--felt-depth);
}

.loading {
  text-align: center;
  font-weight: 800;
  opacity: 0.75;
  padding: 2rem;
}

.error {
  background-color: rgba(238, 68, 77, 0.12);
  color: var(--felt-coral);
  border: 2px dashed var(--felt-coral);
  padding: 0.9rem 1rem;
  border-radius: 14px;
  font-weight: 800;
  margin-bottom: 1rem;
}

.users-list {
  display: flex;
  flex-direction: column;
  gap: 0.9rem;
}

.user-row {
  display: flex;
  justify-content: space-between;
  align-items: center;
  gap: 1rem;
  padding: 0.95rem 1.15rem;
  border-radius: 18px;
  background-color: var(--felt-cream);
  background-image: var(--felt-fiber);
  border: 2px dashed rgba(7, 0, 44, 0.2);
}

.user-row.has-request {
  background-color: #fde3a7;
  border-color: var(--felt-coral);
  box-shadow: 0 0 0 3px #fde3a7;
}

.user-info {
  display: flex;
  flex-direction: column;
  gap: 0.25rem;
}

.email {
  font-weight: 800;
  color: var(--felt-ink);
}

.credits {
  font-size: 0.85rem;
  font-weight: 700;
  opacity: 0.82;
}

.actions {
  display: flex;
  align-items: center;
  gap: 0.75rem;
  flex-wrap: wrap;
}

.badge {
  background-color: var(--felt-coral);
  background-image: var(--felt-fiber-light);
  color: var(--felt-white);
  padding: 0.28rem 0.7rem;
  border-radius: 999px;
  font-size: 0.74rem;
  font-weight: 900;
  border: 1.5px dashed rgba(255, 255, 255, 0.75);
}

.grant-btn {
  background-color: var(--felt-green);
  background-image: var(--felt-fiber);
  color: var(--felt-ink);
  font-family: inherit;
  border: 2px dashed rgba(7, 0, 44, 0.32);
  padding: 0.5rem 1rem;
  border-radius: 14px;
  cursor: pointer;
  font-weight: 900;
  box-shadow: 0 0 0 3px var(--felt-green), var(--felt-depth), 0 4px 8px rgba(7, 0, 44, 0.14);
  transition: transform 0.12s ease;
}

.grant-btn:hover {
  transform: translateY(-2px);
}

@media (max-width: 540px) {
  .admin-card {
    padding: 1.5rem 0.9rem;
  }
  .tabs-bar {
    grid-template-columns: 1fr;
  }
  .user-row {
    flex-direction: column;
    align-items: flex-start;
  }
  .actions {
    width: 100%;
    justify-content: space-between;
  }
}

.admin-header-row {
  display: flex;
  justify-content: space-between;
  align-items: flex-start;
  gap: 0.75rem;
  margin-bottom: 1.25rem;
}

.admin-header-row .subtitle {
  margin-bottom: 0;
}

.help-trigger-btn {
  width: 38px;
  height: 38px;
  border-radius: 50%;
  flex-shrink: 0;
  background-color: var(--felt-gold);
  background-image: var(--felt-fiber);
  color: var(--felt-ink);
  font-family: 'Fredoka', 'Nunito', sans-serif;
  font-size: 1.2rem;
  font-weight: 700;
  border: 2px dashed rgba(7, 0, 44, 0.35);
  box-shadow: 0 0 0 3px var(--felt-gold), var(--felt-depth), 0 4px 8px rgba(7, 0, 44, 0.16);
  cursor: pointer;
  transition: transform 0.12s ease;
}

.help-trigger-btn:hover {
  transform: translateY(-2px) rotate(6deg);
}
</style>