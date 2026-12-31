---
title: DEGU · Una biblioteca de renderizado para aprender gráficos por computadora
date: 2026-12-31
weight: 3
featureImage: degu_gallery.png
liveurl: https://degu.solmos.dev/
liveLabel: Ver galería
liveAriaLabel: Ver galería de DEGU
summary: Biblioteca de renderizado 2D en Rust y wgpu con una galería interactiva para escritorio y navegador que permite ajustar parámetros y seguir el código.
tags: [Computación gráfica, Shaders, Desarrollo web, Arquitectura de software, Rust, WebGPU, WebAssembly, TypeScript]
showTaxonomies: true
showDate: true
---

Construí una biblioteca de renderizado 2D en Rust y wgpu, acompañada de una galería interactiva para escritorio y navegador. Las lecciones permiten cambiar parámetros, ver su efecto y seguir en Rust o TypeScript el código que dibuja la escena.

[Ver galería](https://degu.solmos.dev/) · [Ver el código en GitHub](https://github.com/sebastianolmos/degu) · [Paquete Rust](https://crates.io/crates/degu-gfx/0.1.0) · [Paquete TypeScript](https://www.npmjs.com/package/@degu-gfx/core/v/0.1.0)

## Contexto y aporte personal

Empecé DEGU para retomar gráficos por computadora mientras aprendía Rust, a partir de ejercicios universitarios y proyectos gráficos anteriores. El desafío era construir un renderizador que pudiera reutilizar en distintos proyectos y que, al mismo tiempo, dejara a la vista la operación gráfica de cada lección.

Implementé el núcleo de renderizado, su integración con WebAssembly, la API pública de TypeScript y la galería de lecciones. La biblioteca se encarga de validar y dibujar lo que recibe. Cada lección define su geometría, sus controles y la regla gráfica que quiere mostrar.

## Cómo funciona DEGU

Una aplicación crea una vista de DEGU sobre una ventana de escritorio o un lienzo HTML. La aplicación define qué dibujar, cómo responder a los controles y cuándo pedir un nuevo cuadro. DEGU valida la geometría y los parámetros que recibe, prepara los recursos de la GPU y ejecuta el renderizado con wgpu.

La galería muestra cómo usar ese mismo núcleo desde tres clientes.

- **Rust nativo.** Un programa de escritorio usa `winit` para abrir la ventana y recibir eventos. La lección interpreta esos eventos y llama directamente a la API Rust de `degu-gfx`.
- **Rust en el navegador.** La misma lección Rust se compila a WebAssembly. El código web conecta la escena con el lienzo HTML, le pasa los cambios de tamaño y solicita los cuadros que se muestran mediante WebGPU.
- **TypeScript en el navegador.** La lección se implementa por separado en TypeScript y usa el paquete público `@degu-gfx/core`. El paquete traduce sus llamadas al núcleo Rust mediante un puente WebAssembly. Las dos versiones web comparten el panel de controles, y las implementaciones de la lección comparten datos y shaders.

### Un ejemplo de principio a fin

En **Fragment Lab**, la lección dibuja un cuadrado con dos triángulos. El shader usa la coordenada horizontal `uv.x` para pintar un lado ámbar y el otro turquesa. Al mover **Split**, la lección envía el nuevo umbral a DEGU. La biblioteca actualiza un valor en un búfer de la GPU y vuelve a dibujar con el mismo pipeline. En pantalla se mueve la frontera entre los colores.

Editar la regla de color sigue otro recorrido. Al pulsar **Apply shader**, DEGU valida el código WGSL e intenta preparar un pipeline con el nuevo shader de fragmentos. Lo instala si es válido y corresponde a la solicitud más reciente. Si hay un error, el editor muestra el diagnóstico, el cuadrado conserva el último shader válido y **Split** sigue funcionando.

## Tecnologías

Rust y wgpu para el renderizado, WGSL para los shaders, winit para las ventanas de escritorio, y TypeScript, WebAssembly, `wasm-bindgen`, WebGPU y Vite para la versión web.

## Resultado y cómo comprobarlo

La versión **0.1.0** quedó publicada en crates.io y npm, y la galería se desplegó en GitHub Pages. En **Fragment Lab**, mueve **Split** y comprueba que la división entre los dos colores siga al control. Después, intercambia `amber` y `turquoise` en la llamada a `mix` y pulsa **Apply shader**. Los colores se invierten y la división queda en el mismo lugar. Quita el punto y coma de la línea `return` y vuelve a aplicar. Deberías ver un diagnóstico mientras el cuadrado conserva los colores invertidos y el deslizador sigue respondiendo. [Abrir Fragment Lab](https://degu.solmos.dev/?mode=typescript&scene=fragment-lab).
