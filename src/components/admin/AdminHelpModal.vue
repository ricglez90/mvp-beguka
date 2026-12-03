<script setup>
import { onMounted, onUnmounted } from 'vue'

const props = defineProps({
  modelValue: {
    type: Boolean,
    default: false
  }
})

const emit = defineEmits(['update:modelValue'])

const close = () => emit('update:modelValue', false)

const handleKeydown = (e) => {
  if (e.key === 'Escape' && props.modelValue) close()
}

onMounted(() => window.addEventListener('keydown', handleKeydown))
onUnmounted(() => window.removeEventListener('keydown', handleKeydown))
</script>

<template>
  <Teleport to="body">
    <div
      v-if="modelValue"
      class="help-backdrop"
      role="dialog"
      aria-modal="true"
      aria-labelledby="help-modal-title"
      @click.self="close"
    >
      <div class="help-modal">
        <div class="help-header">
          <h3 id="help-modal-title">Guía de campos del Diccionario</h3>
          <button type="button" class="close-btn" aria-label="Cerrar ayuda" @click="close">
            ✕
          </button>
        </div>

        <div class="help-body">
          <section class="help-section">
            <h4>1. Identificación y clasificación</h4>
            <dl>
              <dt>Código (Observable ID)</dt>
              <dd>
                Identificador interno en mayúsculas (ej. <code>OBS_BERRINCHE_SUELO</code>). Debe ser
                único por rango de edad; no se edita una vez creado para no romper referencias.
              </dd>

              <dt>Rango de edad</dt>
              <dd>
                Etapa evolutiva a la que aplica la guía (<code>3–5</code>, <code>6–7</code> u
                <code>8–10 años</code>). Una misma conducta puede tener registros distintos según la edad.
              </dd>

              <dt>Eje temático</dt>
              <dd>Categoría clínica principal para filtrar y organizar el catálogo.</dd>

              <dt>Estado editorial</dt>
              <dd>
                <strong>En revisión:</strong> listo para validación psicológica (oculto a familias).<br />
                <strong>Aprobado:</strong> activo y visible en el traductor.<br />
                <strong>Borrador:</strong> edición en curso (oculto).<br />
                <strong>Archivado:</strong> retirado de producción sin borrarlo de la base de datos.
              </dd>

              <dt>Conducta observable</dt>
              <dd>Descripción concreta y neutral de lo que hace o dice el niño, sin etiquetas ni juicios.</dd>

              <dt>Emoción clave y Necesidad base</dt>
              <dd>
                Etiquetas cortas que resumen qué siente el niño detrás de la conducta y qué necesita
                del adulto o del entorno para regularse.
              </dd>

              <dt>Palabras clave / sinónimos</dt>
              <dd>
                Frases cotidianas separadas por coma (ej. <em>pataleta, rabietas, se tira al piso</em>).
                Ayudan al traductor a reconocer cómo describen el problema los padres.
              </dd>
            </dl>
          </section>

          <section class="help-section">
            <h4>2. Contenido visible para las familias</h4>
            <dl>
              <dt>Traducción de Beti-Lú</dt>
              <dd>
                Explicación cálida en primera persona (voz del niño) para ayudar al adulto a comprender
                la conducta con empatía.
              </dd>

              <dt>Guía para el adulto (límite sugerido: 420 caracteres)</dt>
              <dd>
                Recomendación práctica en 3 pasos claros. <strong>Es el texto que se exporta en la
                imagen descargable 4:5</strong>; mantenerse debajo de 420 caracteres asegura que se lea
                nítida sin recortes.
              </dd>

              <dt>Nota de cautela clínica (opcional)</dt>
              <dd>
                Señal de alerta breve que orienta cuándo conviene consultar con pediatría, escuela o
                psicología. Déjalo vacío si el caso no requiere una advertencia específica.
              </dd>
            </dl>
          </section>

          <section class="help-section">
            <h4>3. Accesos rápidos gratuitos (Chips)</h4>
            <dl>
              <dt>Mostrar como acceso rápido</dt>
              <dd>
                Si se activa, esta conducta aparece como botón sugerido gratuito en la pantalla inicial
                del traductor.
              </dd>

              <dt>Texto corto del chip y Orden</dt>
              <dd>
                Texto breve que cabe en el botón (ej. <em>Hace berrinche</em>) y su posición en la
                lista (números menores aparecen primero).
              </dd>
            </dl>
          </section>

          <section class="help-section">
            <h4>4. Sustento clínico interno (privado)</h4>
            <dl>
              <dt>Neuropsicológico · TCC · Sistémico</dt>
              <dd>
                Respaldo teórico de los tres modelos que fundamentan la guía. <strong>Nunca se muestra
                a los usuarios</strong>; es exclusivo para revisión clínica.
              </dd>

              <dt>Referencias y Notas de revisión</dt>
              <dd>
                Bibliografía base y comentarios internos para coordinar cambios o criterios pendientes.
              </dd>
            </dl>
          </section>

          <section class="help-section">
            <h4>5. Botones de acción</h4>
            <dl>
              <dt>✓ Aprobar y publicar</dt>
              <dd>Guarda tus ediciones, marca el registro como <strong>Aprobado</strong> y actualiza el traductor en vivo.</dd>

              <dt>Guardar cambios</dt>
              <dd>Guarda lo editado en la base de datos respetando el estado que elegiste (útil para dejar notas sin publicar aún).</dd>

              <dt>🔄 Publicar motor</dt>
              <dd>Sincroniza manualmente todas las rutas aprobadas con el servidor si hubo algún corte de conexión.</dd>
            </dl>
          </section>
        </div>

        <div class="help-footer">
          <button type="button" class="done-btn" @click="close">Entendido</button>
        </div>
      </div>
    </div>
  </Teleport>
</template>

<style scoped>
.help-backdrop {
  position: fixed;
  inset: 0;
  z-index: 1000;
  background-color: rgba(7, 0, 44, 0.58);
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 1rem;
  box-sizing: border-box;
}

.help-modal {
  width: 100%;
  max-width: 600px;
  max-height: 86dvh;
  display: flex;
  flex-direction: column;
  background-color: var(--felt-white);
  background-image: var(--felt-fiber);
  color: var(--felt-ink);
  border-radius: 26px 20px 28px 22px;
  border: 2.5px dashed var(--felt-sky);
  box-shadow:
    0 0 0 6px var(--felt-white),
    var(--felt-depth),
    0 18px 36px rgba(7, 0, 44, 0.35);
  overflow: hidden;
}

.help-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 0.75rem;
  padding: 1rem 1.25rem;
  background-color: var(--felt-cream);
  background-image: var(--felt-fiber);
  border-bottom: 2px dashed rgba(7, 0, 44, 0.2);
}

.help-header h3 {
  margin: 0;
  font-size: 1.2rem;
  color: var(--felt-ink);
}

.close-btn {
  width: 34px;
  height: 34px;
  border-radius: 50%;
  border: 2px dashed rgba(7, 0, 44, 0.28);
  background-color: var(--felt-white);
  color: var(--felt-ink);
  font-weight: 900;
  font-size: 0.95rem;
  cursor: pointer;
  flex-shrink: 0;
}

.help-body {
  padding: 1rem 1.25rem;
  overflow-y: auto;
  display: flex;
  flex-direction: column;
  gap: 1.1rem;
}

.help-section {
  background-color: var(--felt-cream);
  background-image: var(--felt-fiber);
  border: 2px dashed rgba(7, 0, 44, 0.16);
  border-radius: 18px;
  padding: 0.95rem 1rem;
}

.help-section h4 {
  margin: 0 0 0.65rem;
  font-size: 1rem;
  color: var(--felt-indigo);
}

dl {
  margin: 0;
  display: flex;
  flex-direction: column;
  gap: 0.55rem;
}

dt {
  font-size: 0.88rem;
  font-weight: 900;
  color: var(--felt-ink);
}

dd {
  margin: 0.15rem 0 0.35rem;
  font-size: 0.85rem;
  font-weight: 700;
  line-height: 1.48;
  opacity: 0.88;
}

dd code {
  background-color: rgba(60, 64, 173, 0.1);
  padding: 0.08rem 0.35rem;
  border-radius: 6px;
  font-size: 0.8rem;
}

.help-footer {
  padding: 0.85rem 1.25rem;
  background-color: var(--felt-cream);
  border-top: 2px dashed rgba(7, 0, 44, 0.2);
  display: flex;
  justify-content: flex-end;
}

.done-btn {
  padding: 0.65rem 1.4rem;
  border-radius: 14px;
  background-color: var(--felt-indigo);
  background-image: var(--felt-fiber-light);
  color: var(--felt-white);
  font-family: 'Fredoka', 'Nunito', sans-serif;
  font-size: 0.98rem;
  font-weight: 600;
  border: 2px dashed rgba(255, 255, 255, 0.78);
  box-shadow: 0 0 0 3px var(--felt-indigo), var(--felt-depth);
  cursor: pointer;
}
</style>