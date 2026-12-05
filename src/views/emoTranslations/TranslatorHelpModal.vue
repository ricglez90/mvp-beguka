<script setup>
import { onBeforeUnmount, watch } from 'vue'

const props = defineProps({
  modelValue: {
    type: Boolean,
    default: false,
  },
})

const emit = defineEmits(['update:modelValue'])

function close() {
  emit('update:modelValue', false)
}

function onKeydown(e) {
  if (e.key === 'Escape' && props.modelValue) {
    close()
  }
}

watch(
  () => props.modelValue,
  (isOpen) => {
    if (isOpen) {
      window.addEventListener('keydown', onKeydown)
    } else {
      window.removeEventListener('keydown', onKeydown)
    }
  },
  { immediate: true }
)

onBeforeUnmount(() => {
  window.removeEventListener('keydown', onKeydown)
})
</script>

<template>
  <Teleport to="body">
    <Transition name="felt-fade">
      <div
        v-if="modelValue"
        class="help-backdrop"
        role="dialog"
        aria-modal="true"
        aria-labelledby="translator-help-title"
        @click.self="close"
      >
        <div class="help-modal">
          <div class="modal-header">
            <h2 id="translator-help-title">¿Cómo usar el Traductor?</h2>
            <button
              type="button"
              class="close-x"
              aria-label="Cerrar guía"
              @click="close"
            >
              ✕
            </button>
          </div>

          <!-- Aviso principal: en construcción y sin memoria -->
          <div class="memory-callout" role="note">
            <span class="callout-badge">En construcción · Sin memoria</span>
            <p>
              <strong>Cada consulta es independiente de la anterior.</strong>
              Por ahora, Beti-Lú no recuerda mensajes previos ni sigue una
              conversación continua. Si quieres consultar otra situación o dar
              más contexto, escríbelo completo en un solo mensaje.
            </p>
          </div>

          <!-- Guía rápida en 3 pasos -->
          <ol class="steps-list">
            <li>
              <span class="step-num num-1">1</span>
              <div>
                <strong>Elige la edad de tu peque arriba</strong>
                <p>
                  Selecciona <em>3–5</em>, <em>6–7</em> u <em>8–10 años</em> para
                  adaptar la traducción y la guía a su etapa.
                </p>
              </div>
            </li>

            <li>
              <span class="step-num num-2">2</span>
              <div>
                <strong>Elige un acceso rápido o escribe tu situación</strong>
                <p>
                  Los <strong>accesos rápidos son gratis</strong> (0 créditos).
                  Si escribes tu propia consulta, usa <strong>1 crédito</strong>:
                  cuéntanos qué dijo o hizo tu peque en concreto.
                </p>
              </div>
            </li>

            <li>
              <span class="step-num num-3">3</span>
              <div>
                <strong>Descarga tu guía práctica (4:5)</strong>
                <p>
                  En cada respuesta puedes tocar
                  <strong>📥 Descargar guía</strong> para guardar la tarjeta en
                  tu celular y consultarla cuando la necesites.
                </p>
              </div>
            </li>
          </ol>

          <p class="privacy-note">
            <strong>Privacidad y cuidado:</strong> evita escribir nombres reales.
            Esta herramienta es apoyo psicoeducativo y no sustituye la atención
            de un profesional de la salud mental.
          </p>

          <div class="modal-footer">
            <button type="button" class="ok-btn" @click="close">
              ¡Entendido!
            </button>
          </div>
        </div>
      </div>
    </Transition>
  </Teleport>
</template>

<style scoped>
.help-backdrop {
  position: fixed;
  inset: 0;
  z-index: 1000;
  background: rgba(7, 0, 44, 0.52);
  backdrop-filter: blur(3px);
  display: grid;
  place-items: center;
  padding: 1rem;
}

.help-modal {
  --ink: #07002c;
  --cream: #fffae4;
  --white: #ffffff;
  --coral: #ee444d;
  --gold: #f8bb4a;
  --green: #89cb72;
  --sky: #00abf3;
  --purple: #8d3bc6;
  --indigo: #3c40ad;
  --felt-fiber: url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='140' height='140'%3E%3Cfilter id='f'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.95' numOctaves='4' stitchTiles='stitch'/%3E%3CfeColorMatrix type='saturate' values='0'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23f)' opacity='0.11'/%3E%3C/svg%3E");

  width: 100%;
  max-width: 520px;
  max-height: 90dvh;
  overflow-y: auto;
  padding: 1.35rem 1.4rem;
  border-radius: 26px 22px 28px 20px / 22px 26px 20px 24px;
  background-color: var(--cream);
  background-image: var(--felt-fiber);
  color: var(--ink);
  font-family: 'Nunito', system-ui, -apple-system, sans-serif;
  border: 2.5px dashed rgba(60, 64, 173, 0.45);
  box-shadow:
    0 0 0 6px var(--cream),
    0 18px 36px rgba(7, 0, 44, 0.28);
  display: flex;
  flex-direction: column;
  gap: 1rem;
}

.modal-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 0.75rem;
}

.modal-header h2 {
  margin: 0;
  font-family: 'Fredoka', 'Nunito', sans-serif;
  font-size: 1.3rem;
  font-weight: 700;
}

.close-x {
  width: 34px;
  height: 34px;
  border-radius: 12px;
  border: 2px dashed rgba(7, 0, 44, 0.28);
  background-color: var(--white);
  color: var(--ink);
  font-weight: 900;
  font-size: 0.95rem;
  cursor: pointer;
  flex-shrink: 0;
}

.memory-callout {
  padding: 0.9rem 1rem;
  border-radius: 18px 15px 19px 16px;
  background-color: #fde3a7;
  background-image: var(--felt-fiber);
  border: 2px dashed var(--coral);
  box-shadow: 0 0 0 4px #fde3a7, 0 5px 10px rgba(238, 68, 77, 0.14);
  display: flex;
  flex-direction: column;
  align-items: flex-start;
  gap: 0.45rem;
}

.callout-badge {
  display: inline-block;
  padding: 0.18rem 0.65rem;
  border-radius: 999px;
  background-color: var(--coral);
  color: var(--white);
  font-size: 0.72rem;
  font-weight: 900;
  text-transform: uppercase;
  letter-spacing: 0.04em;
}

.memory-callout p {
  margin: 0;
  font-size: 0.88rem;
  font-weight: 700;
  line-height: 1.45;
}

.steps-list {
  list-style: none;
  margin: 0;
  padding: 0;
  display: flex;
  flex-direction: column;
  gap: 0.75rem;
}

.steps-list li {
  display: flex;
  align-items: flex-start;
  gap: 0.75rem;
  padding: 0.8rem 0.9rem;
  border-radius: 16px;
  background-color: var(--white);
  background-image: var(--felt-fiber);
  border: 2px dashed rgba(7, 0, 44, 0.16);
}

.step-num {
  width: 28px;
  height: 28px;
  border-radius: 50%;
  display: grid;
  place-items: center;
  flex-shrink: 0;
  font-family: 'Fredoka', 'Nunito', sans-serif;
  font-weight: 700;
  font-size: 0.9rem;
  color: var(--white);
  border: 1.5px dashed rgba(255, 255, 255, 0.8);
}

.num-1 { background-color: var(--purple); box-shadow: 0 0 0 2px var(--purple); }
.num-2 { background-color: var(--sky); box-shadow: 0 0 0 2px var(--sky); }
.num-3 { background-color: var(--green); color: var(--ink); box-shadow: 0 0 0 2px var(--green); }

.steps-list strong {
  display: block;
  font-size: 0.92rem;
  margin-bottom: 0.15rem;
}

.steps-list p {
  margin: 0;
  font-size: 0.84rem;
  font-weight: 700;
  line-height: 1.4;
  opacity: 0.9;
}

.privacy-note {
  margin: 0;
  font-size: 0.8rem;
  font-weight: 700;
  line-height: 1.4;
  opacity: 0.82;
  padding: 0.45rem 0.7rem;
  border-left: 3.5px dashed var(--indigo);
  background: rgba(60, 64, 173, 0.06);
  border-radius: 0 10px 10px 0;
}

.modal-footer {
  display: flex;
  justify-content: flex-end;
}

.ok-btn {
  padding: 0.65rem 1.35rem;
  border-radius: 16px;
  background-color: var(--indigo);
  color: var(--white);
  font-family: 'Fredoka', 'Nunito', sans-serif;
  font-size: 0.95rem;
  font-weight: 600;
  cursor: pointer;
  border: 2px dashed rgba(255, 255, 255, 0.75);
  box-shadow: 0 0 0 4px var(--indigo), 0 5px 10px rgba(7, 0, 44, 0.18);
}

.felt-fade-enter-active,
.felt-fade-leave-active {
  transition: opacity 0.18s ease;
}

.felt-fade-enter-from,
.felt-fade-leave-to {
  opacity: 0;
}
</style>