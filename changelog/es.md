# Historial de cambios

## 0.9.28 — 2026.12.31

- Se corrigió el fallo por el que el panel quedaba en blanco al abrir Compartir: faltaba `.stats` al leer `meta.stats.shareStats.projects` en `collectProjects()`, lo que provocaba un `TypeError` en análisis recientes e impedía previsualizar y exportar las tarjetas.

## 0.9.27 — 2026.12.31

- Se completaron las 8 notas de versión localizadas que faltaban en `0.9.26`, corrigiendo el fallo de la prueba `export-qa`.
- Se sincronizó el manifiesto de la habilidad integrada a `melete-skill 0.11.18`.

## 0.9.26 — 2026.12.31

- Refinamos cinco secciones sin bordes de media luna: quitamos las tres barras de pistas en `04 Autorretrato`, convertimos las notas al margen de `03 Carta de la IA` en tarjetas con borde uniforme, coordenadas en una línea y botón cerrar de `11.5px`, y pasamos los consejos de `02 Revisión colaborativa` a tarjetas numeradas en dos columnas con barra redondeada y animaciones CSS suaves.
- Simplificamos «Tu nuevo mundo»: solo quedan las pestañas `Elegidos` y `Biblioteca`; se eliminaron `Acerca de`, `Explorar` y la línea `De este espejo`, usando `Catálogo integrado / Recomendado según esta revisión`.
- Lenguaje más claro en avisos y etiquetas: conclusiones directas al inicio (sin `title-behavior-sentence`), etiquetas actualizadas en 9 idiomas para autorretrato y reflexión libre (`Impresión general` / `Nota de la IA autora` / `Mensaje para después`), y participantes plegables en la firma de la IA.

## 0.9.25 — 2026.12.30

- La portada de la revisión se limita ahora a `01 Espacio de memoria` y se fusiona con su cabecera en una sola tarjeta separada por una línea fina (arriba: año, título, resumen desplegable, pregunta, intención y emblema; abajo: `01 · Espacio de memoria` y subtítulo; sin línea si faltan datos de memoria).
- Se ocultó la portada superior en `02 Revisión de colaboración`, `03 Carta de la IA`, `04 Autorretrato` y `05 Revisión libre` para mostrar el contenido principal desde el primer instante.

## 0.9.24 — 2026.12.30

- Se corrigió el estilo roto de las tres tarjetas mini de perfil en `02 Revisión de colaboración`: se restauraron 28 reglas CSS `.mel-def-*` eliminadas por error en el barrido estático de `0.9.23`, devolviendo el patrón geométrico al fondo junto con títulos serif alineados, etiquetas y pie alineado.
- Se corrigió el recorte vertical y del reloj en el selector superior (`mel-history-select`): se elevó la especificidad a `.mel .mel-history-select` (y `.mel .mel-year-select`) para evitar el `padding: 10px 12px` de `.mel select`, ampliando `max-width` a `260px` con `color-scheme` claro/oscuro.

## 0.9.23 — 2026.12.30

- Se paralelizó la Carta de la IA con el Plan C: por defecto el primer lote arranca con extractos anonimizados filtrados por tramos temporales y añade matices de autoobservación sin bloquear en la segunda fase; el denominador de progreso ahora es fijo desde el inicio.
- Aligeramiento del código y vistas previas actualizadas: se eliminaron `memEdits`, tipos retirados (`modeMeter / dotMatrix / pills`) y la antigua capa `blocks`, `lens/methods.json` se sirve desde `/state` (`dist/client.js` baja ~466 KB) y se restauró el filtro `local-sc-` en exportaciones públicas; el README usa URLs raw de GitHub, npm excluye `docs/demo` y se renovaron las 8 capturas de ejemplo.

## 0.9.22 — 2026.12.29

- Se añadieron tarjetas de definición para los 3 dominios (`domainProfiles`) en `02 Revisión colaborativa` y las láminas `03 / 04 / 05`, con títulos elásticos, ejes cualitativos sin números y 8 familias de tramas geométricas locales adaptadas a los 8 temas y modos claro/oscuro.
- Las tarjetas normales usan una cuadrícula de 2 columnas de igual altura y las especiales ocupan bandas de ancho completo conservando todas las funciones y botones de copia. Los pros/contras y citas pasan a un estilo sin bordes (`＋ / －` y `“`), y `01 Espacio de memoria` se renueva con diseño Bento adaptable a cualquier rango de fechas.
- Se corrigió el selector de modelo en Antigravity (mostraba `DSH`), la alineación de la vista previa de compartir, la superposición de portada y la altura del botón de exportar. Las etiquetas de `07` pasan a tarjetas sin borde de igual tamaño (`#f6f0e3` / `#252a33`); se completó la exportación estática de los 31 artefactos de Revisión libre y se corrigieron recortes, saltos de línea y formato de miles.

## 0.9.21 — 2026.12.28

- Se rediseñaron las tarjetas y el panel de compartir con proporción vertical de `430px`, paletas claras/oscuras suaves, sin bordes en media luna, emblema sin anillos (`01`→`09`, máx. 9 imágenes) y exportación PNG `2.5×`.
- Se añadió la vista en cuadrícula (`440px` de alto uniforme, difuminado inferior, pie fijo y reordenación arrastrando tarjetas). La barra superior solo salta entre páginas y el pie dinámico `melete-skill` sigue siempre a la última imagen visible.
- Se corrigió el gráfico de crestas de 12 meses en `02 · Espacio de memoria`, con pasos verticales numerados y rejilla sin huecos. `06 · Carta de la IA` mantiene el texto completo, resaltados de regalos (`① / ②`), cursor final y SVG sin nombres de modelo.
- `07 · Autorretrato` renderiza esculturas PNG transparentes `2×` claras y oscuras desde `.mesh.gz` junto al muro completo de etiquetas y hasta 4 fichas. `08 · Revisión libre` se extiende en una columna (hasta 15 tarjetas y aviso no médico) y `09 · Tu nuevo mundo` usa microtarjetas bilingües.
- Se eliminó el título duplicado en Espacio de memoria, se mostraron estadísticas locales reales, se volvió a la línea temporal vertical sin carril de 12 meses ni barra de fijar/plegar, y el signo `?` de Estadísticas ampliadas ahora abre una ayuda flotante instantánea.
- La revisión libre pasa a ejecutarse en el primer lote con control adaptativo AIMD sobre texto redactado, permitiendo hipótesis prudentes de ánimo/salud con descargo médico, y se corrigió la sobrescritura de tickets en modo secuencial.

## 0.9.19 — 2026.12.28

- Se corrigieron los fondos recortados y el desplazamiento en los modales de Espacio de Memoria y el panel de detalles de Tu nuevo mundo montándolos en portal (junto con Compartir), con bloqueo de scroll, cierre con Escape y restauración de foco.
- Se mejoraron las líneas principales con un diagrama temporal de 12 meses y tarjetas de pista horizontal interactivas, sincronizadas con la imagen compartida y el HTML sin conexión.
- Se sustituyeron los círculos verticales superpuestos del índice de la carta por una barra horizontal de 2px y cápsulas numeradas (`1..N`).
- Se añadieron 10 animaciones aleatorias fluidas al puntero de regalos con transición continua y soporte para `prefers-reduced-motion`.

## 0.9.18 — 2026.12.27

- Se eliminaron los anillos exteriores del emblema, se reencuadró a `viewBox="104 158 1000 1000"`, se equilibraron los tamaños en encabezado, portada, pie de exportación y HTML sin conexión, y se regeneró `icon-180.png`.
- Se actualizaron los iconos de la barra lateral de Magpie (`page/icon.svg`, `ui/icon.svg`) a la nueva silueta sin anillos.
- Se actualizó la licencia del código propio de MITNC-1.0 a MITNC-1.1 (`LicenseRef-MITNC-1.1`). Las contribuciones Apache-2.0 y Lens CC BY 4.0 se mantienen sin cambios.

## 0.9.17 — 2026.12.25

- Fixed an issue where the top-right close button (`✕`) in the Share panel could not be clicked on desktop: added top frame clearance (`--dsh-frame-top-clearance`) and `-webkit-app-region: no-drag` to the right sidebar and tab bar, enlarged and darkened the close button target, and stopped Escape event propagation.

## 0.9.16 — 2026.12.25

- Aligned backend parity with DSH: added `normalizeExtraStats` to `lib/free-review.mjs`, and updated `lib/review.mjs` with the 15-card Free Review ceiling guardrail and `extraStats` prompt guidance.

## 0.9.15 — 2026.12.25

- La tarjeta 06 (Carta de la IA) muestra ahora el texto completo, P.S. con cursor vertical, título de regalos, puntero redondeado y tarjetas numeradas.
- La tarjeta 07 (Autorretrato) muestra juntas la cuadrícula de fichas y hasta 4 tarjetas inferiores; la tarjeta 04 añade una cita destacada.
- Eliminado el selector Compacto/Completo en opciones avanzadas de compartir y añadido el estilo de 3 pasos con barra de filtros fija en Tu Nuevo Mundo.

## 0.9.14 — 2026.12.25

- Añadida una barra de estadísticas locales en 01 Espacio de memoria con información al pasar el cursor.
- Añadidas etiquetas de origen y un panel deslizable «Details →» en las tarjetas de Tu Nuevo Mundo.
- Mejoradas las imágenes compartidas con insignia de revisión de IA, franja opcional de estimación en portada, etiquetas de ritmo en memoria y límite de 4 tarjetas en autorretrato.

## 0.9.13 — 2026.12.25

- Orden predeterminado del mazo alineado con los capítulos del complemento (Carta de la IA → Autorretrato → Revisión libre → Tu Nuevo Mundo).
- Añadido el encabezado «Gifts from AI with this letter» y un pequeño puntero redondeado en la sección de regalos.
- Etiquetas de Tu Nuevo Mundo refinadas a «Scenario», «How to use» y «Effect».

## 0.9.12 — 2026.12.25

- Capacidad ampliada en Revisión libre: la guía del prompt permite hasta 15 tarjetas cuando hay evidencia real (límite, no cuota) y la imagen larga admite hasta 5 tarjetas en vertical sin romper el diseño.
- Se añadió el esquema JSON abierto `extraStats` con etiquetas `Local` / `AI Estimate`, explicación al pasar el cursor en el plugin y vista limpia en las imágenes compartidas.

## 0.9.11 — 2026.12.25

- Panel de compartir: título simplificado, subtítulo redundante eliminado y estilo de botón principal añadido para guardar las imágenes.
- Detalles visuales y texto: se añadió un cursor vertical sutil al final de la posdata (P.S.) en la carta de la IA, se corrigió el borde curvo del aviso de regalo y se actualizó «Cómo probar».

## 0.9.10 — 2026.12.24 · Mneme Pro

- Pulido visual y limpieza: se eliminó la línea residual en la invitación de `03 · Carta de la IA` y 3 bloques CSS sin uso; se corrigieron 10 defectos de esquina en media luna (borde izquierdo grueso sobre radio redondeado) en la interfaz, tarjetas de compartir, citas del modal y HTML sin conexión.

## 0.9.9 — 2026.12.24 · Mneme Pro

- Se redujo el ruido visual en el lector de revisión: se eliminó la línea extra en la cabecera `03 · Carta de la IA` y los separadores sobrantes de los subtítulos; se ocultaron los avisos para ver el resumen y la cobertura en la portada (hacer clic en la tarjeta sigue desplegando el resumen); se corrigió el borde residual en la etiqueta de dimensión y se dio estilo de tarjeta suave a `Cómo ocurrió`.

## 0.9.8 — 2026.12.24 · Mneme Pro

- Se armonizaron las proporciones del emblema Melete en la interfaz, las imágenes para compartir y el HTML sin conexión: el emblema de cabecera ahora llena su espacio de `72px` (`52px` en pantallas estrechas) en lugar de `44px` dentro de `76px`, la portada pasa de `46px` a `54px`, el pie para compartir de `54px` a `48px` y la cabecera HTML de `38px` a `46px`.

## 0.9.7 — 2026.12.24 · Mneme Pro

- Se refinó el emblema de Melete con un maestro vectorial limpio (anillos dobles estrictamente concéntricos, curvas Bézier suaves y `currentColor` transparente adaptable a modo claro/oscuro), actualizando `icon-180.png`, la interfaz del plugin y la exportación HTML sin conexión, eliminando bordes dentados y reduciendo ~20 KB en SVG incrustado.

## 0.9.6 — 2026.12.24 · Mneme Pro

- Nuevo emblema de Melete (silueta monocroma de perfil inspirada en la escultura CC0 *Female Figure with Crane and Squirrel*), sincronizado en la interfaz, `icon-180.png` transparente, portada de imágenes para compartir y HTML sin conexión.
- El registro abre por defecto en `01 Espacio de memoria` (con retorno automático a `02 Colaboración` si no hay datos).
- Se amplían los límites del Espacio de memoria a 4 hilos principales (8 hitos cada uno), 8 cajones, 10 fragmentos y 6 pendientes.
- Cajones y fragmentos comparten tarjetas clicables de igual altura con modal de detalle (citas completas, fuentes y acciones locales).
- Se eliminan los bordes gruesos unilaterales en tarjetas redondeadas, se corrige el desbordamiento de cabecera en HTML estrecho y la revisión libre adopta base unificada con 4 acentos sobrios.

## 0.9.5 — 2026.12.23 · Mneme Pro

- El registro se organiza en cinco pasos. El Espacio de memoria reúne hilos principales, proyectos secundarios, apuntes y asuntos abiertos. Se pueden fijar, ocultar y anotar en el equipo.
- Las tarjetas de colaboración empiezan por el juicio y muestran fuentes y análisis al abrirlas. Si hay pruebas suficientes, el material existente completa los huecos sin otra llamada al modelo.
- La carta de la IA puede basarse en la revisión completa o en los registros públicos. La barra lateral muestra notas sobre citas y regalos de línea que se adaptan al tema claro u oscuro.
- El autorretrato reúne una escultura de puntos, cartelas breves y un dosier con juicios, mecanismos, sugerencias y límites. La revisión libre adopta la paleta activa.
- Las series para compartir tienen hasta nueve imágenes y el HTML sin conexión presenta cinco pasos estáticos. Al desactivar la autoobservación, se excluyen los recuerdos privados de la exportación pública. Los nueve README reflejan esta edición.

## 0.9.0 — 2026.12.21 · Prisma Max

- Con suficiente material, la reflexión libre propone de 6 a 9 tarjetas en modo equilibrado y de 8 a 12 en avanzado. Las columnas se reorganizan según la altura real al expandir, filtrar o cambiar el tamaño.
- Nuevo espacio independiente de Autorretrato (fuera del límite normal): sortea 2 pistas opcionales evitando repetir formatos recientes, admite un SVG estático seguro, una nota manual para más adelante (nunca se inyecta automáticamente) y un colofón verificado del modelo que se oculta si desactivas las fuentes verificadas.
- Nuevo espacio independiente de Nota breve (0–1 por entrega): destaca un único momento concreto con cita desplegable.
- Se corrigió la alineación del colofón, las comillas y firmas duplicadas, y se sincronizaron las etiquetas de versión.

## 0.7.1 — 2026.12.21 · Prisma Max

- La sección «Más» de Inicio aparece plegada. Ábrela para elegir el modo de reflexión libre con dos botones redondeados. Tu elección se guarda automáticamente.
- Las cuatro pestañas principales mantienen su posición al cambiar de página. El selector de fecha y las opciones de compartir y exportar están en la misma barra y pasan a la siguiente fila en paneles estrechos.

## 0.7.0 — 2026.12.21 · Prisma Max

- Corregida la exportación de imágenes compartidas que unía varias páginas en tiras muy largas: ahora cada página se exporta como un PNG independiente y nítido.
- Añadidos 9 nuevos artefactos oficiales al caleidoscopio (etiqueta de ingredientes, recorte/troquel, aplauso prestado SOLO, créditos finales, dominó, diccionario volvelle, eco entre rondas, poema borrado y carta meteorológica), con estilo editorial claro/oscuro y HTML sin JS.
- Simplificado «Más» en Inicio (sin menú «Avanzado» anidado) y añadido modo de reflexión libre: Equilibrado (~25 %) o Insignia (~25–50 %).
- Prioridad a momentos contraintuitivos con buena evidencia, marcas honestas cuando falta continuación y validación de calidad SVG.

## 0.6.0 — 2026.12.20 · Prisma Max

- Cambio importante: Al retirar compatibilidad visual con formatos antiguos, la edición sube de Pro a **`Melete 2026.12.20 · Prisma Max`**. Los archivos antiguos no se borran automáticamente; al abrirlos se muestra un aviso para regenerar o eliminar. Exporta a HTML o PNG antes de actualizar si deseas conservar el diseño anterior.
- Tarjetas compartidas en 3 capas: cuando hay `shareMoment`, se omite el `eventTitle` redundante (Título → Conclusión → Cita original).
- Etiquetas de cita en lenguaje directo (9 idiomas): «Lo que dijiste», «Lo que hizo la IA», «Lo que salió», «Lo que escribiste».
- Corrección del botón «Expandir» del aviso de privacidad para evitar salto vertical.

## 0.5.1 — 2026.12.20 · Prisma Pro

- Sobre de autoobservación: añade el aviso sutil «Haz clic para abrir» con feedback en el sello cuando hay contenido y retira el botón redundante «New World ↗» de la barra superior.
- Ritmo de lectura y voces por ámbito: limita la vista inicial a 4 tarjetas por ámbito con archivo completo plegable; las etiquetas de dirección filtran también las tarjetas archivadas y muestran la forma del mapa. Sustituye la plantilla rígida de títulos por frases variadas, permite apuntes francos puntuales en H e I (tras abrir el sobre), pasa el ámbito A a un lenguaje claro de auditoría (modelo revisor al desplegar) y adapta los títulos del panel lateral por ámbito.
- Correcciones y variedad en Reflexión libre: corrige el solapamiento vertical (`box-sizing: border-box` y sin `height: 100%`), equilibra filas de 12 columnas, apila las tarjetas giratorias con Grid para evitar recortes, estabiliza claves al filtrar, reduce el menú del prompt a 4–6 tarjetas e introduce diagramas `flow` autoalineados con etiquetas despejadas.
- Limpieza de README: unifica la nota de idioma a nueve idiomas sin destacar uno en particular.

## 0.5.0 — 2026.12.20 · Prisma Pro

- Reflexión libre renovada al **caleidoscopio interactivo Prisma Pro**: tono directo de compañero, tarjeta inicial de gusto y criterios, y diseño aleatorio fijo de 3 variantes (Editorial / Bento / Masonry). Incluye mapa mental, medidores, comparativa antes/después, tarjeta giratoria, espectro, matriz de puntos, reparto, lista, línea temporal, cita y diagramas SVG estáticos filtrados.
- Portada más limpia con 10 estructuras de foco único y resumen breve de 2–3 frases plegado por defecto.
- Versión única con eventos y citas breves anonimizadas de los tres dominios públicos (H/A/S), sin Autoobservación; al exportar sin ella se conserva con aviso transparente.
- El interruptor **Activar reflexión libre con IA** pasa a **Ajustes** con nota `i` de privacidad; HTML offline y PNG muestran infografías estáticas desplegadas (máx. 4 páginas). Compatible con el formato `blocks` anterior.

## 0.4.0 — 2026.12.20

- Añadida la página «Reflexión libre» junto a la carta personal, generada en una sola ejecución respetando el aislamiento entre DSH y Codex, con tarjeta opcional con base real (activa por defecto, desactivable en Más → Avanzado, sin páginas vacías).
- Actualizadas las tarjetas compartibles y el HTML sin conexión: titular «La IA y yo…» con fecha original conservada al reexportar, Reflexión libre desde la página 2 (máx. 4) antes de las tarjetas habituales y un único pie melete-skill al final (con enlace a GitHub en HTML).
- La reflexión libre se exporta completa si cabe. Por encima de cuatro páginas se priorizan párrafos completos elegidos por la IA. El HTML incluye la autoobservación por defecto. Al desactivarla, conserva la reflexión libre basada en tarjetas públicas.
- Cambio de licencia y avisos: el código propio de Melete pasó de Apache-2.0 a MITNC-1.0 (licencia personalizada de código disponible); las contribuciones externas previas y versiones anteriores conservan Apache-2.0, el marco sigue bajo CC BY 4.0 y NOTICE completa las atribuciones de React (MIT) y fotos de fondo.

## 0.3.8 — 2026.12.20

- Las imágenes largas compartidas ya no duplican el título del hecho en las tarjetas de doble título, la numeración interior ya no se superpone al emblema solar/lunar y las exportaciones muy altas se dividen en partes seguras. El HTML detallado sin conexión conserva los saltos de párrafo y traduce los encabezados de dominio en los 9 idiomas. Al elegir inglés, las notas de versión de Ajustes se muestran solo en inglés.

## 0.3.7 — 2026.12.20 · 明辨 Plus

- En Inicio, Empezar y Más tienen el mismo ancho. Al abrir Más, el botón permanece en su sitio. Los selectores de fecha y modelo caben en barras laterales estrechas. En los informes HTML sin conexión, los títulos largos y las pestañas se ajustan en pantallas pequeñas. La navegación ya no tapa el título de la sección de destino.

## 0.3.6 — 2026.12.16 · 明辨 Plus

Mientras trabajaba horas extra, vi que RonnyHe mencionó que iba a resumir el uso de IA de este año; me entró el pánico y supe que tenía que acelerar mi publicación. No puedo seguir puliéndola más.

- «明辨 Plus» completa los títulos dobles, el estado de progreso, el área de ajustes, las tarjetas de método, la verificación y la regla de publicación. Consulta la explicación completa en chino e inglés en el CHANGELOG.

## 0.3.5 — 2026.12.16

- Las tarjetas de observación ahora muestran un juicio fundamentado, seguido de la frase original del suceso y su análisis. Las revisiones guardadas y las exportaciones conservan ambos títulos.

## 0.3.4 — 2026.12.15

- Corrige el botón «Ver el diálogo original y el contexto» de las pruebas de la tarjeta para que abra el pasaje correspondiente, y restaura los estilos de enlaces de cita y paginador que faltaban en las compilaciones públicas.

## 0.3.3 — 2026.12.15

- Las tarjetas de repaso ahora empiezan con un juicio claro, no con el resumen del suceso; el suceso concreto pasa a la primera frase del cuerpo. La tarjeta se despliega en su sitio para mostrar por qué ocurrió, las pruebas y el detalle. Desaparecen el panel lateral, el recuento de fuentes, «Revisar» y el adorno lateral en medialuna.
- La portada quita el título «Voces» para que las citas empiecen antes; «Herramientas y entorno» queda justo antes de la cobertura.
- Las etiquetas y los criterios de dirección se reescribieron en lenguaje llano («Qué sostiene el juicio» / «Otra explicación»). Las instrucciones piden una posición imparcial pero una conclusión explícita cuando la evidencia alcance, y llamar a la IA como es habitual en el idioma de salida, sin usar «eso» para referirse a ella.
- La pantalla de espera se actualiza cada 0,4 s, distingue entre revisar y leer, muestra la fase actual del agente de origen y el estado de cada fuente, e indica organización, síntesis, pulido y guardado.
- La sección Voces de la página de inicio mezcla ya tarjetas de IA y de amigos casi por igual. Se quitó el subtítulo y el formulario para añadir tarjetas, y en pantallas anchas las tarjetas llenan toda la altura disponible.
- Las cápsulas de tiempo y modelo tienen ahora el mismo ancho, las brújulas de las ocho civilizaciones son más detalladas y en DSH se puede volver a mover la ventana arrastrando la zona superior del título.
- Muestra el progreso de lectura mientras se leen los registros locales. El recuento se calcula en el equipo y no añade llamadas al modelo.
- Ahora se combinan los proveedores de complementos con sesión iniciada de `plugin-providers.json` de Magpie en la lista de proveedores de resumen junto con `providers.json`.

## 0.3.2 — 2026.12.12

- Al interrumpir un análisis, el panel sigue correctamente el progreso del siguiente que inicies.
- Ahora puedes interrumpir un análisis en curso sin guardar un borrador parcial y volver a iniciarlo de inmediato. Si un análisis falla, se muestran detalles seguros de diagnóstico (etapa, estado HTTP o código de error) debajo del mensaje.
- En la página de inicio, las figuras se giran y siguen huyendo si las persigues con el puntero. Al alejarlo, regresan despacio.
- Gracias a @Clever530 por la implementación original y las pruebas de interrupción y diagnóstico.

## 0.3.1 — 2026.12.10

- Las referencias se cotejan con el texto original antes de guardar. Si no hay un registro de cambios en el idioma elegido, se muestra en inglés.
- Garantiza que la carpeta de exportaciones exista antes de abrirla y vuelve a abrir dicha carpeta si el archivo ya no está.
- Añade soporte completo de coreano (`한국어`) en la interfaz, entrada lateral (`복기`), prompts, catálogo de 16 métodos, HTML interactivo sin conexión y las 62 entradas de Voces.
- Añade historial de cambios en 9 idiomas (`CHANGELOG.md` + `changelog/<lang>.md`) con cambio automático según el idioma activo y respaldo en inglés.
- Suaviza la órbita del Sol y la Luna en un arco continuo con desvanecimiento en el horizonte, eliminando saltos a mediodía/medianoche y cortes bruscos a las 6:00/18:00.
- Acelera la generación con referencias cortas en memoria (`[E01]` + verificación de ancla corta, retrocompatible), prefijo compartido en los tres dominios públicos para Prefix Cache (manteniendo Autoobservación estrictamente aislada) y caché local incremental de sesiones.

## 0.3.0 — 2026.12.09 Kairos Pro

- Simplifica la portada con Cápsula del Tiempo, Cápsula de Modelo y la transición «Entrar en el espacio-tiempo» con diales de las ocho civilizaciones.
- Unifica compartir y exportar HTML interactivo detallado en un solo panel y corrige la apertura de carpetas en Windows, macOS y Linux.
