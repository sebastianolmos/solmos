---
title: DEGU · A Rendering Library for Learning Computer Graphics
date: 2026-12-31
weight: 3
featureImage: degu_gallery.png
liveurl: https://degu.solmos.dev/
liveLabel: View gallery
liveAriaLabel: View DEGU gallery
summary: A 2D rendering library in Rust and wgpu paired with an interactive desktop and browser gallery to tweak parameters and follow the code.
tags: [Computer Graphics, Shaders, Web Development, Software Architecture, Rust, WebGPU, WebAssembly, TypeScript]
showTaxonomies: true
showDate: true
---

I built a 2D rendering library in Rust and wgpu, paired with an interactive gallery for desktop and the browser. Each lesson lets you adjust parameters, see their effect, and follow the Rust or TypeScript code that draws the scene.

[View gallery](https://degu.solmos.dev/) · [View the code on GitHub](https://github.com/sebastianolmos/degu) · [Rust package](https://crates.io/crates/degu-gfx/0.1.0) · [TypeScript package](https://www.npmjs.com/package/@degu-gfx/core/v/0.1.0)

## Context and contribution

I started DEGU to revisit computer graphics while learning Rust, building on university exercises and earlier graphics projects. The challenge was to create a renderer I could reuse across different projects while keeping the graphics operation behind each lesson visible.

I implemented the rendering core, its WebAssembly integration, the public TypeScript API, and the lesson gallery. The library validates and draws whatever it receives. Each lesson defines its geometry, its controls, and the graphics rule it wants to demonstrate.

## How DEGU works

An application creates a DEGU view over a desktop window or an HTML canvas. The application defines what to draw, how to respond to controls, and when to request a new frame. DEGU validates the incoming geometry and parameters, prepares the GPU resources, and runs rendering with wgpu.

The gallery shows how to use that same core from three clients.

- **Native Rust.** A desktop program uses `winit` to open the window and receive events. The lesson interprets those events and calls the Rust API of `degu-gfx` directly.
- **Rust in the browser.** The same Rust lesson compiles to WebAssembly. Web glue connects the scene to the HTML canvas, forwards resize events, and requests frames rendered through WebGPU.
- **TypeScript in the browser.** The lesson is implemented separately in TypeScript using the public `@degu-gfx/core` package. The package forwards its calls to the Rust core through a WebAssembly bridge. Both web versions share the control panel, and the lesson implementations share data and shaders.

### An end-to-end example

In **Fragment Lab**, the lesson draws a square made of two triangles. The shader uses the horizontal coordinate `uv.x` to paint one side amber and the other turquoise. When you move **Split**, the lesson sends the new threshold to DEGU. The library updates a value in a GPU buffer and redraws using the same pipeline. On screen, the boundary between the two colors moves.

Editing the color rule takes a different path. When you click **Apply shader**, DEGU validates the WGSL code and attempts to prepare a pipeline with the new fragment shader. It installs the pipeline if it is valid and matches the most recent request. If there is an error, the editor displays the diagnostic, the square keeps the last valid shader, and **Split** continues to work.

## Technologies

Rust and wgpu for rendering, WGSL for shaders, winit for desktop windows, and TypeScript, WebAssembly, `wasm-bindgen`, WebGPU, and Vite for the web version.

## Outcome and how to try it

Version **0.1.0** is published on crates.io and npm, and the gallery is deployed on GitHub Pages. In **Fragment Lab**, move **Split** and check that the boundary between the two colors follows the control. Next, swap `amber` and `turquoise` in the `mix` call and click **Apply shader**. The colors swap while the boundary stays in place. Remove the semicolon on the `return` line and apply again. You should see a diagnostic while the square keeps the swapped colors and the slider remains responsive. [Open Fragment Lab](https://degu.solmos.dev/?mode=typescript&scene=fragment-lab).
