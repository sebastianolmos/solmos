---
title: Webb Skyframe
date: 2026-11-27
weight: 5
featureImage: card-initial.svg
summary: Explora observaciones calibradas del telescopio James Webb. Cada tarjeta combina una imagen de NIRCam con el campo celeste y la posición de Webb durante la exposición.
tags: [Visualización de datos, Arquitectura de software, Desarrollo web, Computación científica, Computación serverless, Python, TypeScript]
showTaxonomies: true
showDate: true
---

Webb Skyframe es un explorador interactivo de observaciones reales del telescopio espacial James Webb. Cada tarjeta reúne una imagen capturada por su instrumento NIRCam, una representación de la región del cielo observada y la posición de la Tierra, la Luna y el telescopio en el momento de la exposición.

El botón **Siguiente** carga otra observación al azar.

{{< webb-skyframe-card id="jw06662007001_03101_00002_nrcblong_cal" image="card-initial.svg" alt="Observación calibrada de NIRCam del 30 de enero de 2025: IC 10 X-1, detector NRCBLONG, filtro F277W, en Casiopea, con la posición de Webb a mitad de la exposición." >}}

[Ver código fuente en GitHub](https://github.com/sebastianolmos/webb-skyframe) · [Ver integración en mi perfil de GitHub](https://github.com/sebastianolmos)

## Contexto, objetivo y aporte

Desarrollé Webb Skyframe como un proyecto personal a partir de la idea de incorporar una experiencia interactiva en mi perfil de GitHub, superando las limitaciones de un README convencional.

Quería ofrecer algo más que una colección de imágenes astronómicas: una manera de explorar observaciones reales del James Webb y comprender en qué región del cielo fueron realizadas y dónde se encontraba el telescopio en ese momento.

Para ello, implementé un sistema de procesamiento de datos astronómicos, generación dinámica de visualizaciones y publicación de observaciones, integrado tanto en mi perfil de GitHub como en este portafolio.

## Características

- Exploración aleatoria de observaciones calibradas del instrumento NIRCam, obtenidas del archivo astronómico MAST.
- Visualización del campo observado dentro de su constelación y su entorno celeste.
- Representación esquemática de la posición de la Tierra, la Luna y el James Webb, utilizando datos de JPL Horizons.
- Generación dinámica de tarjetas SVG a partir de datos astronómicos previamente procesados.
- Preparación y publicación automatizada de nuevas observaciones, con una etapa de revisión.
- Integración interactiva en GitHub sin modificar el README ni realizar commits para cambiar la observación.

La representación orbital utiliza posiciones correspondientes al momento de cada exposición, con distancias y trayectorias dibujadas a escala ilustrativa.

## Tecnologías

Python, Astropy, Astroquery y GWCS para el procesamiento de datos astronómicos; TypeScript y SVG para la generación de tarjetas; Cloudflare Workers y R2 para la ejecución del servicio y el almacenamiento de recursos; GitHub Actions para automatizar la preparación y publicación de observaciones; y JavaScript y Hugo para la integración web.

## Detrás del proyecto

¿Cómo es posible cambiar dinámicamente una imagen desde un README de GitHub sin modificar el repositorio? ¿Cómo se transforma una observación astronómica en una tarjeta que permite visualizar el campo observado y la posición del telescopio?

En el artículo **[Explorando el universo desde mi perfil de GitHub]({{< relref "/posts/exploring_the_universe" >}})**, explico cómo desarrollé Webb Skyframe, su arquitectura, el procesamiento de los datos astronómicos y lo que ocurre detrás de cada interacción.

## Fuentes de datos

Las observaciones provienen del [Mikulski Archive for Space Telescopes (MAST)](https://mast.stsci.edu/) y los datos de posición de [JPL Horizons](https://ssd.jpl.nasa.gov/horizons/).

Créditos de las observaciones: NASA/ESA/CSA, equipos científicos de los respectivos programas de observación y MAST en STScI.