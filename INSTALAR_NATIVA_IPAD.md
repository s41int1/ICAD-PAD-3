# Instalar SOBRECOTA CAD de Forma Nativa en iPad (100% Gratis desde Windows)

Esta guía usa **Capacitor + GitHub Actions (macOS gratis)** para compilar el archivo nativo **`SOBRECOTA-CAD-iPad.ipa`** (con todas tus plantillas MINVU PNG/PDF y fuentes Swis721 embebidas 100% offline dentro de la app), e instalarlo gratis en tu iPad sin Mac ni cuenta Apple Developer de pago.

---

## Paso 1 — Subir los cambios a GitHub
1. Abre **GitHub Desktop** en tu Windows.
2. Haz clic en **Push origin** para subir el repositorio actualizado a `https://github.com/s41int1/CAD-IPAD`.

---

## Paso 2 — Generar tu archivo `.ipa` gratis en la nube (3–4 min)
1. Abre en tu navegador: `https://github.com/s41int1/CAD-IPAD/actions`
2. En el menú izquierdo haz clic en **Build Native iPad IPA (Gratis)**.
3. Haz clic en el botón **Run workflow** → **Run workflow** (verde).
4. Espera ~3 a 4 minutos a que termine con el check verde `✓`.
5. Entra al resultado de esa ejecución y abajo, en **Artifacts**, descarga **`SOBRECOTA-CAD-iPad-v165`** (descomprime el `.zip` y adentro está **`SOBRECOTA-CAD-iPad-v165.ipa`**).

---

## Paso 3 — Instalar el `.ipa` en tu iPad (elige A o B)

### Opción A — **Sideloadly** (la más rápida en 2 minutos desde Windows)
1. Descarga e instala **Sideloadly** (Windows) e **iTunes** (versión web de Apple, no Microsoft Store) + **iCloud** en tu PC.
2. Conecta tu iPad al PC por USB-C / Lightning y pulsa **Confiar en esta computadora** en el iPad.
3. Abre **Sideloadly**:
   - Arrastra **`SOBRECOTA-CAD-iPad-v165.ipa`** al ícono `IPA`.
   - Escribe tu **Apple ID gratuito**.
   - Presiona **Start** (la primera vez pedirá tu contraseña y código de 2 factores de Apple).
4. ¡Listo! Aparecerá **SOBRECOTA CAD** en la pantalla de inicio de tu iPad.
   - *(Tip: en Sideloadly puedes activar el refresco automático por Wi-Fi mientras el PC esté encendido en la misma red).*

### Opción B — **SideStore** (se renueva sola desde el iPad sin volver a usar el PC)
1. Sigue la instalación única de **SideStore** (`https://sidestore.io`) con tu iPad conectado al PC una sola vez.
2. Envía **`SOBRECOTA-CAD-iPad-v165.ipa`** a tu iPad (AirDrop, Google Drive o Archivos).
3. Abre **SideStore** en el iPad → **`+`** → elige **`SOBRECOTA-CAD-iPad-v165.ipa`**.
4. Cada vez que queden pocos días (Apple exige firmar cada 7 días en cuentas gratuitas), tocas **Refresh All** directo en el iPad por Wi-Fi (o activas una Automatización en la app *Atajos* de iPadOS para que se renueve sola mientras carga).

---

## Paso 4 — Confiar en la app (solo la primera vez en el iPad)
1. En el iPad ve a **Ajustes → General → VPN y gestión de dispositivos** → toca tu Apple ID → **Confiar**.
2. Si iPadOS te pide activar **Modo Desarrollador**: ve a **Ajustes → Privacidad y seguridad → Modo Desarrollador → Activar** (el iPad se reinicia una sola vez).
3. Abre **SOBRECOTA CAD** — ya corre de forma **100% nativa** con:
   - Todas las plantillas de los formularios MINVU (`1-1.2` y `1-1.3`) y fuentes **incrustadas dentro de la app** (sin Safari, sin caché que se borre y sin íconos `[?]`).
   - Pantalla completa nativa edge-to-edge sin barra negra ni rebote de Safari.
   - Integración directa con la app **Archivos** de iPadOS.
