---
title: Explorando el universo desde mi perfil de GitHub
date: 2026-12-02
featureImage: captura_profile.png
summary: Cómo construí Webb Skyframe, un proyecto que permite explorar observaciones reales del telescopio espacial James Webb de forma interactiva desde un README de GitHub.
---

*Cómo construí Webb Skyframe, un proyecto que permite explorar observaciones reales del telescopio espacial James Webb de forma interactiva desde un README de GitHub.*

Hace un tiempo, mientras buscaba ideas para personalizar mi perfil de GitHub, me encontré con un proyecto de Nathan Farlow en el que había conseguido ejecutar una versión jugable de Pokémon Red directamente desde su perfil. Me llamó especialmente la atención cómo había logrado ofrecer una experiencia interactiva en un archivo que, por naturaleza, es estático.

Inspirado por su [proyecto](https://farlow.dev/2025/05/19/pokemon-on-github-profile), decidí llevar esa misma idea a algo completamente diferente: la astronomía.

El resultado fue **Webb Skyframe**, un proyecto que permite explorar imágenes reales capturadas por el telescopio espacial James Webb, acompañadas de una representación de la región del cielo observada y de la posición del telescopio, la Tierra y la Luna en el momento de la observación.

Lo interesante es que cualquier persona que visite mi perfil puede solicitar otra observación aleatoria con un solo clic, sin necesidad de realizar commits, modificar el README ni ejecutar un workflow de GitHub Actions.

Puedes probarlo directamente en [mi perfil de GitHub](https://github.com/sebastianolmos).

![Webb Skyframe en mi perfil de GitHub](captura_profile.png)

## El desafío de hacer interactivo un README

GitHub permite personalizar un perfil mediante un archivo `README.md`. Aunque es posible incorporar imágenes, enlaces y distintos elementos HTML, no es posible ejecutar JavaScript personalizado para implementar interacciones como las de una aplicación web convencional.

Sin embargo, existe una alternativa interesante: las imágenes que aparecen en un README no necesariamente tienen que ser archivos estáticos almacenados en el repositorio. También pueden estar alojadas en un servidor externo que controle dinámicamente el contenido que entrega.

Esto significa que una misma URL puede devolver imágenes diferentes a lo largo del tiempo, sin que el archivo Markdown que la referencia tenga que cambiar.

A partir de esta idea, construí un servicio que se encarga tanto de generar las tarjetas astronómicas como de controlar cuál de ellas se muestra en mi perfil.

Desde la perspectiva del README, solamente necesito dos elementos:

- Una imagen que apunta a `/github/current.svg`.
- Un enlace, presentado visualmente como un botón, que apunta a `/github/next`.

Toda la lógica de la aplicación ocurre fuera de GitHub.

## ¿Cómo funciona?

Para implementar el servicio utilicé Cloudflare Workers, que ejecuta la lógica de selección y renderizado de las tarjetas, y Cloudflare R2, donde almaceno las imágenes, los datos astronómicos y la tarjeta que se muestra actualmente en el perfil.

El funcionamiento se puede dividir en dos escenarios: cuando alguien visita mi perfil y cuando solicita una nueva observación.

### Al visitar el perfil

Cuando un visitante abre mi perfil, GitHub renderiza el README y solicita la imagen asociada a `/github/current.svg`.

El Worker recibe esta petición, recupera desde R2 la tarjeta que se encuentra actualmente seleccionada y la devuelve como una imagen SVG.

En este punto no se realiza ningún procesamiento astronómico ni se selecciona una nueva observación. La tarjeta ya está generada y lista para ser entregada.

### Al solicitar otra observación

Cuando alguien presiona el botón *Explore another Webb observation*, ocurre algo diferente:

1. El navegador accede a `/github/next`.
2. El Worker identifica la observación que se está mostrando y selecciona aleatoriamente otra del catálogo disponible.
3. Recupera desde R2 la fotografía, los metadatos, los datos del mapa celeste y los datos necesarios para construir la representación orbital.
4. Genera una nueva tarjeta SVG, incluyendo dentro de ella la propia fotografía.
5. Una vez comprobado que la tarjeta está completa, reemplaza la anterior en R2.
6. Finalmente, responde con una redirección HTTP 302 hacia mi perfil de GitHub.

Al volver al perfil, GitHub solicita nuevamente la imagen. La URL sigue siendo exactamente la misma, pero ahora el servidor puede entregar una tarjeta diferente.

El siguiente diagrama resume este flujo, desde que un visitante accede al perfil hasta que solicita una nueva observación.

![Diagrama del flujo de Webb Skyframe entre GitHub, Cloudflare Workers y R2](webb_diagram.png)

Una característica particular de esta implementación es que la tarjeta del perfil representa un **estado compartido**. Cuando alguien selecciona una nueva observación, también cambia la que podrán encontrar los siguientes visitantes.

Además, decidí almacenar la tarjeta completa en lugar de reconstruirla cada vez que alguien visita el perfil. De esta manera, si ocurre un error mientras se genera una nueva tarjeta, la anterior permanece disponible.

## Un pequeño inconveniente: la caché de GitHub

Las imágenes externas que aparecen en GitHub no son solicitadas directamente al servidor desde el navegador del visitante. GitHub utiliza un proxy de imágenes llamado Camo, que introduce una capa adicional de caché entre el usuario y el servicio.

Esto significa que, aunque el Worker haya generado y almacenado correctamente una nueva tarjeta, el cambio no necesariamente será visible de inmediato.

Para gestionar este comportamiento, el servicio utiliza encabezados HTTP de control de caché y un `ETag` derivado del contenido de la tarjeta, permitiendo que el proxy compruebe si la imagen ha cambiado.

Durante las primeras pruebas del prototipo, realicé diez mediciones utilizando tarjetas sintéticas. El tiempo observado hasta que la actualización se hacía visible a través de Camo estuvo entre 5,4 y 7 segundos.

Esta espera no corresponde exclusivamente al tiempo que tarda el servidor en generar una tarjeta, sino al comportamiento de la cadena de entrega de la imagen a través del proxy.

Es una de las limitaciones de construir una experiencia interactiva dentro de una plataforma que no está diseñada para ofrecer este tipo de interacción.

## ¿De dónde vienen las observaciones?

Hasta ahora he explicado cómo se cambia una tarjeta, pero una de las partes más interesantes del proyecto fue descubrir cómo obtener y relacionar todos los datos necesarios para construirla.

No quería simplemente mostrar fotografías del James Webb. También quería responder tres preguntas sobre cada observación:

- ¿Qué estaba observando el telescopio?
- ¿Hacia qué región del cielo estaba apuntando?
- ¿Dónde se encontraba cuando realizó la observación?

Para responderlas, utilicé dos fuentes principales de datos astronómicos: el archivo MAST y el sistema de efemérides JPL Horizons.

### La imagen del James Webb

Las imágenes provienen del [Mikulski Archive for Space Telescopes (MAST)](https://mast.stsci.edu/), un archivo que proporciona acceso a datos científicos de diferentes misiones astronómicas, entre ellas el telescopio espacial James Webb.

En particular, utilizo exposiciones calibradas de NIRCam, uno de los instrumentos del telescopio que permite observar el universo en el infrarrojo cercano.

Estas observaciones se distribuyen en archivos FITS (*Flexible Image Transport System*), un formato ampliamente utilizado en astronomía que permite almacenar datos científicos junto con sus metadatos.

A diferencia de una fotografía convencional, estos archivos contienen matrices de intensidades obtenidas por el detector, que requieren cierto procesamiento para convertirse en imágenes adecuadas para su visualización.

Desarrollé un proceso en Python que utiliza bibliotecas como Astropy, NumPy y Pillow para leer los archivos, descartar píxeles inválidos, ajustar el contraste y generar una representación en escala de grises.

Durante el desarrollo también descubrí que no todas las exposiciones resultaban visualmente interesantes para este proyecto. Algunas presentaban fondos demasiado brillantes, bandas o patrones difíciles de distinguir.

Después de analizar distintas imágenes, desarrollé un criterio de selección basado en el brillo del fondo y en las variaciones de intensidad entre filas y columnas. Esto permite filtrar automáticamente las imágenes menos adecuadas para las tarjetas, sin confundir este criterio visual con la calidad científica de las observaciones.

### ¿Hacia dónde estaba apuntando Webb?

Además de las intensidades registradas por el detector, los archivos FITS contienen información que permite relacionar las posiciones de sus píxeles con coordenadas celestes.

Mediante una transformación denominada GWCS (*Generalized World Coordinate System*), obtengo las coordenadas astronómicas correspondientes al centro y a las esquinas de la imagen.

Con esta información puedo identificar la constelación en la que se encuentra el campo observado y generar una representación de su ubicación en el cielo.

La tarjeta muestra una vista general de la constelación y, cuando corresponde, una referencia local más detallada que permite entender mejor hacia dónde estaba apuntando el telescopio.

El pequeño cuadrado violeta que aparece en el mapa representa de forma simbólica el centro del campo observado. Su tamaño no corresponde necesariamente al campo de visión real del instrumento.

### ¿Dónde estaba el telescopio?

El último componente de la tarjeta utiliza datos de [JPL Horizons](https://ssd.jpl.nasa.gov/horizons/), un sistema del Jet Propulsion Laboratory de la NASA que proporciona información sobre las posiciones y movimientos de cuerpos celestes y naves espaciales.

A partir del instante medio de cada exposición, consulto las posiciones de la Tierra, la Luna y el telescopio James Webb.

Estos datos permiten construir una representación del sistema y añadir una indicación de la dirección hacia la que apuntaba el telescopio.

Uno de los desafíos de esta visualización es la enorme diferencia de escala entre la órbita terrestre alrededor del Sol y las distancias entre la Tierra, la Luna y Webb. Una representación estrictamente proporcional haría difícil distinguir varios de estos elementos en una tarjeta pequeña.

Por esta razón, las distancias y las trayectorias se representan de manera esquemática, mientras que las posiciones se construyen a partir de los datos astronómicos correspondientes al momento de la exposición.

El objetivo es ofrecer una referencia visual que ayude a contextualizar la observación, no reproducir una simulación orbital a escala.

## Separando el procesamiento de las observaciones de su visualización

Descargar un archivo FITS, procesar sus datos, determinar las coordenadas celestes y consultar las efemérides del telescopio son operaciones que pueden resultar costosas en tiempo y recursos.

Realizar todo ese trabajo cada vez que alguien presiona el botón habría introducido una espera considerable y una dependencia directa de los servicios astronómicos externos.

Por ello, decidí separar la arquitectura del proyecto en dos procesos independientes.

**Preparación y publicación de observaciones.** Un proceso desarrollado en Python obtiene los datos astronómicos, procesa las imágenes, construye los datos necesarios para las visualizaciones y verifica que cada observación cumpla con los requisitos del proyecto.

Utilizo GitHub Actions para ejecutar este proceso, generar vistas previas de las nuevas tarjetas y publicar las observaciones aprobadas en un catálogo almacenado en Cloudflare R2.

La publicación del catálogo también está diseñada para evitar que una ejecución interrumpida deje observaciones incompletas disponibles para los visitantes. Primero se almacenan y verifican los recursos necesarios y, únicamente después, se actualiza la referencia a la nueva versión del catálogo.

**Selección y renderizado de tarjetas.** El Cloudflare Worker consulta este catálogo y utiliza un renderizador desarrollado en TypeScript para combinar los recursos previamente preparados en una única imagen SVG.

De esta forma, cuando un visitante solicita otra observación, no es necesario descargar nuevamente los archivos originales ni realizar consultas a MAST o JPL Horizons.

El catálogo publicado puede continuar funcionando incluso si alguno de estos servicios externos deja de estar disponible temporalmente.

Al 1 de diciembre de 2026, el proyecto contaba con un catálogo de 809 observaciones disponibles para explorar, con imágenes correspondientes a distintos momentos de la misión del James Webb.

## Una segunda forma de explorar las observaciones

Además de integrar Webb Skyframe en mi perfil de GitHub, decidí incorporarlo a mi página personal.

Aquí no tengo las mismas restricciones de un README, ya que puedo utilizar JavaScript para controlar las interacciones directamente desde el navegador.

Aunque ambas interfaces utilizan el mismo catálogo y el mismo renderizador de tarjetas, su comportamiento es diferente.

En mi página personal, cuando un visitante solicita otra observación, el navegador realiza una petición a `/api/random`, indicando cuál es la observación que está mostrando actualmente.

El Worker selecciona otra observación y devuelve su identificador, su descripción y una URL versionada desde la que se puede obtener la tarjeta.

El navegador carga la nueva imagen en segundo plano y solamente reemplaza la anterior cuando la nueva está lista para mostrarse.

Esto permite cambiar de observación sin recargar la página, sin perder la posición de desplazamiento y sin dejar temporalmente un espacio vacío mientras se genera la nueva tarjeta.

Otra diferencia importante es que, en esta versión, cada pestaña mantiene su propia selección. A diferencia del perfil de GitHub, cambiar una observación no afecta lo que están viendo los demás visitantes.

## Reflexiones finales

Lo que comenzó como una idea para personalizar mi perfil de GitHub terminó convirtiéndose en un proyecto que combina procesamiento de datos científicos, visualización astronómica, almacenamiento de objetos, servicios serverless y automatización de procesos.

Una de las partes que más me interesó fue cómo una limitación aparentemente sencilla —no poder ejecutar JavaScript en un README— dio lugar a una arquitectura capaz de ofrecer una experiencia interactiva utilizando únicamente imágenes y enlaces.

También fue una oportunidad para explorar datos astronómicos reales y descubrir cómo es posible combinar información proveniente de distintas fuentes para construir una representación visual que contextualice una observación científica.

Ahora, cada vez que alguien visita mi perfil de GitHub, tiene la posibilidad de explorar una pequeña región diferente del universo.

Si te interesa probar el proyecto o conocer más sobre su implementación, puedes hacerlo desde los siguientes enlaces:

- [Explorar observaciones desde mi perfil de GitHub](https://github.com/sebastianolmos).
- [Explorar observaciones desde mi página personal]({{< relref "/projects/webb-skyframe" >}}).
- [Código fuente y documentación técnica de Webb Skyframe](https://github.com/sebastianolmos/webb-skyframe).

Finalmente, agradezco a Nathan Farlow por compartir su proyecto y la idea que inspiró esta implementación.

Los datos astronómicos utilizados en Webb Skyframe provienen de NASA/ESA/CSA, los equipos científicos responsables de las observaciones, MAST en STScI y JPL Horizons.