<template>
  <div class="app-container">
    <Navbar />

    <main>
      <!-- SECCIÓN 1: Inicio (Hero + 3 Tarjetas) -->
      <section id="inicio" class="section hero-section">
        <span class="hero-kicker">Crianza con imaginación</span>
        <h1 class="hero-title">
          Exploremos Juntos<br />
          <span class="highlight">Grandes aventuras</span>
        </h1>
        <p class="hero-subtitle">
          Recursos digitales para acompañar la crianza y crear un lugar seguro a través del poder de las historias y las emociones.
        </p>

        <div class="cards-container">
          <!-- TARJETA 1: Manuales -->
          <ServiceCard
            @click="navegarA('capture')"
            title="Manuales de Apoyo"
            description="Descarga nuestras guías prácticas para fortalecer la autoestima y validar emociones sin perder la paciencia."
            badge="Gratis"
            btnText="Descargar Manual"
            headerColor="#89cb72"
            :isAvailable="true"
            class="interactive-card"
          />

          <!-- TARJETA 2: Portal de Historias -->
          <ServiceCard
            @click="navegarA('StorytellerStart')"
            title="El Rincón de Lectura (por Beti-Lú)"
            description="Crea cuentos personalizados en segundos. Al escucharse como protagonistas, los niños comprenden y retienen mejor los hábitos, miedos y emociones del día a día."
            badge="Disponible"
            btnText="Crear un cuento gratis"
            headerColor="#f8bb4a"
            :isAvailable="true"
            class="interactive-card"
          />

          <!-- TARJETA 3: Traductor de Emociones -->
          <ServiceCard
            @click="navegarA('BetiluTranslator')"
            title="Traductor de Emociones"
            description="Pregúntale a Beti-Lú qué hay detrás de las palabras y conductas de tus hijos (3 a 10 años) con guías prácticas."
            badge="¡Nuevo!"
            btnText="Abrir Traductor"
            headerColor="#8d3bc6"
            :isAvailable="true"
            class="interactive-card"
          />
        </div>
      </section>

      <!-- SECCIÓN 2: Acerca de -->
      <section id="acerca-de" class="section alt-section">
        <div class="felt-story-box dark-patch">
          <span class="craft-btn btn-tl" aria-hidden="true"></span>
          <span class="craft-btn btn-tr" aria-hidden="true"></span>
          <h2 class="section-title">¿Qué es Beguka?</h2>
          <div class="section-content text-center">
            <p>No somos psicólogos ni terapeutas de traje. Somos un grupo transdisciplinario por el bienestar emocional de tus peques.</p>
            <p>
              Creemos que la lógica de los adultos rara vez funciona con los niños. Por eso, hemos creado un personaje que habla en su idioma para ayudarlos a descubrir que sus diferencias son, en realidad, sus mayores superpoderes.
            </p>
          </div>
        </div>
      </section>

      <!-- SECCIÓN 3: Comunidad -->
      <section id="comunidad" class="section text-center">
        <h2 class="section-title">Únete a la Misión</h2>
        <p class="section-content">
          No estás solo en esto. Miles de papás están aprendiendo a cambiar los regaños por mejores historias.
          Nuestra pequeña exploradora, Beti-Lú, te espera en:
        </p>
        <div class="social-row">
          <a
            href="https://www.instagram.com/betilu.beguka/"
            target="_blank"
            rel="noopener"
            class="social-patch ig-patch"
          >
            Instagram
          </a>
          <a
            href="https://www.facebook.com/profile.php?id=61593861926722"
            target="_blank"
            rel="noopener"
            class="social-patch fb-patch"
          >
            Facebook
          </a>
          <a
            href="https://www.tiktok.com/@betilu.beguka"
            target="_blank"
            rel="noopener"
            class="social-patch tt-patch"
          >
            TikTok
          </a>
        </div>
      </section>

      <!-- SECCIÓN 4: Contacto -->
      <section id="contacto" class="section alt-section text-center">
        <h2 class="section-title">¿Necesitas ayuda?</h2>
        <p class="section-content">
          Mándanos un mensaje y te responderemos antes de que termine la próxima misión.
        </p>
        <a href="mailto:contacto.beguka@gmail.com" class="action-btn">
          contacto.beguka@gmail.com
        </a>
      </section>
    </main>

    <Footer />
  </div>
</template>

<script setup>
import { useRouter } from 'vue-router'
import Navbar from '@/components/Navbar.vue'
import Footer from '@/components/Footer.vue'
import ServiceCard from '@/components/ServiceCard.vue'

const router = useRouter()

const navegarA = (nombreRuta) => {
  router.push({ name: nombreRuta })
}
</script>

<style scoped>
.app-container {
  display: flex;
  flex-direction: column;
  min-height: 100vh;
}

main {
  padding-top: 72px;
  padding-bottom: 52px;
}

.section {
  padding: 72px 20px;
  width: 100%;
  box-sizing: border-box;
  display: flex;
  flex-direction: column;
  align-items: center;
  background-color: var(--felt-cream);
  background-image:
    radial-gradient(circle at 50% 0%, rgba(255, 255, 255, 0.55), transparent 65%),
    var(--felt-fiber);
}

.alt-section {
  background-color: var(--felt-ink);
  background-image: var(--felt-fiber-light);
  color: var(--felt-cream);
  border-top: 3px dashed rgba(248, 187, 74, 0.55);
  border-bottom: 3px dashed rgba(248, 187, 74, 0.55);
}

.alt-section .section-title {
  color: var(--felt-gold);
}

.hero-section {
  text-align: center;
  padding-top: 64px;
}

.hero-kicker {
  display: inline-block;
  margin-bottom: 1rem;
  padding: 0.35rem 1rem;
  border-radius: 999px;
  background-color: var(--felt-gold);
  background-image: var(--felt-fiber);
  color: var(--felt-ink);
  font-weight: 900;
  font-size: 0.85rem;
  text-transform: uppercase;
  letter-spacing: 0.04em;
  border: 2px dashed rgba(7, 0, 44, 0.3);
  box-shadow: 0 0 0 4px var(--felt-gold), 0 5px 10px rgba(7, 0, 44, 0.14);
  transform: rotate(-1.2deg);
}

.hero-title {
  font-size: clamp(2.4rem, 5vw, 3.6rem);
  margin: 0 0 1rem 0;
  line-height: 1.1;
  color: var(--felt-ink);
}

.highlight {
  color: var(--felt-sky);
}

.hero-subtitle {
  font-size: 1.15rem;
  font-weight: 700;
  max-width: 620px;
  margin: 0 auto 3rem auto;
  line-height: 1.6;
  opacity: 0.88;
}

.cards-container {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(280px, 1fr));
  gap: 2.25rem;
  width: 100%;
  max-width: 1120px;
  padding: 0.5rem;
  box-sizing: border-box;
}

.interactive-card {
  cursor: pointer;
}

.felt-story-box {
  position: relative;
  max-width: 760px;
  padding: 2.25rem 2rem;
  border-radius: 28px 22px 30px 24px;
  background-color: rgba(255, 255, 255, 0.06);
  border: 2.5px dashed rgba(0, 171, 243, 0.55);
  box-shadow: 0 10px 24px rgba(0, 0, 0, 0.25);
}

.btn-tl { top: 14px; left: 14px; --btn-color: var(--felt-coral); }
.btn-tr { top: 14px; right: 14px; --btn-color: var(--felt-sky); }

.section-title {
  font-size: clamp(1.9rem, 3.5vw, 2.5rem);
  margin: 0 0 1.25rem 0;
  color: var(--felt-ink);
}

.section-content {
  font-size: 1.12rem;
  font-weight: 700;
  max-width: 680px;
  line-height: 1.65;
  margin: 0 auto 1rem auto;
}

.text-center {
  text-align: center;
}

.social-row {
  display: flex;
  flex-wrap: wrap;
  justify-content: center;
  gap: 1.25rem;
  margin-top: 1.25rem;
}

.social-patch {
  display: inline-block;
  padding: 0.75rem 1.75rem;
  border-radius: 18px 14px 20px 15px;
  color: var(--felt-white);
  font-family: 'Fredoka', 'Nunito', sans-serif;
  font-size: 1.1rem;
  font-weight: 600;
  text-decoration: none;
  border: 2px dashed rgba(255, 255, 255, 0.78);
  transition: transform 0.15s ease;
}

.ig-patch {
  background-color: var(--felt-purple);
  background-image: var(--felt-fiber-light);
  box-shadow: 0 0 0 4px var(--felt-purple), var(--felt-depth), 0 6px 14px rgba(7, 0, 44, 0.18);
  transform: rotate(-1.5deg);
}

.fb-patch {
  background-color: var(--felt-sky);
  background-image: var(--felt-fiber-light);
  box-shadow: 0 0 0 4px var(--felt-sky), var(--felt-depth), 0 6px 14px rgba(7, 0, 44, 0.18);
  transform: rotate(1.5deg);
}



.tt-patch {
  background-color: var(--felt-coral);
  background-image: var(--felt-fiber-light);
  box-shadow: 0 0 0 4px var(--felt-coral), var(--felt-depth), 0 6px 14px rgba(7, 0, 44, 0.18);
  transform: rotate(-1deg);
}

.social-patch:hover {
  transform: rotate(0deg) translateY(-3px);
}

.action-btn {
  display: inline-block;
  margin-top: 1.25rem;
  padding: 0.9rem 1.9rem;
  border-radius: 18px 15px 20px 16px;
  background-color: var(--felt-gold);
  background-image: var(--felt-fiber);
  color: var(--felt-ink);
  font-family: 'Fredoka', 'Nunito', sans-serif;
  font-size: 1.1rem;
  font-weight: 700;
  text-decoration: none;
  border: 2px dashed rgba(7, 0, 44, 0.35);
  box-shadow: 0 0 0 5px var(--felt-gold), var(--felt-depth), 0 8px 18px rgba(0, 0, 0, 0.3);
  transition: transform 0.15s ease;
}

.action-btn:hover {
  transform: translateY(-3px) rotate(-0.8deg);
}
</style>