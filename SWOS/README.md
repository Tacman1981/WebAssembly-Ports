# Sensible World of Soccer (`swos-port`) — WebAssembly Port

Native C++/SDL2/OpenGL ES 2 WebAssembly port of [`zlatkok/swos-port`](https://github.com/zlatkok/swos-port) (using `SWOS_VM`, `ida2asm`, SDL2, SDL2_image, SDL2_mixer, zlib, and Asyncify), with placeholder demo assets (`swos.data`).

## Mobile & Touch Support
- **Automatic Touch Controls**: Automatically enables on touch/mobile devices (`Touch: AUTO`), with a `Touch: AUTO / ON / OFF` toggle in the header for testing on desktop.
- **8-Way Virtual Stick + FIRE**: Smooth analog-style 8-way directional pad mapped to arrow keys (supports diagonal dribbling/curling shots) + `FIRE` (`Space`), `ENTER`, `ESC`, and `PAUSE` (`P`).

## Desktop Controls
- **Move**: `Arrow` keys
- **Fire / Select**: `Space` or `Enter`
- **Back**: `Esc`
- **Pause**: `P`
- **Menus**: Mouse or keyboard

## Hosting
Static files only (`index.html`, `main.js`, `swos.js`, `swos.wasm`, `swos.data`)—ready for Apache or any static web server.
