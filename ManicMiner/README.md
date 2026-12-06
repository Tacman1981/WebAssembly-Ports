# Manic Miner — WebAssembly Port

WebAssembly port of the classic Java Applet Manic Miner (`20goto10.co.uk/manicminer`), compiled from AssemblyScript to `build/manicminer.wasm` with a `<canvas>` software renderer and Web Audio API sound synthesizer.

## Mobile & Touch Support
- **Automatic Touch Controls**: Automatically enables on touch/mobile devices (`Touch: AUTO`), with a `Touch: AUTO / ON / OFF` toggle in the header for testing on desktop.
- **Multi-Touch Arcade Pad**:
  - **◀ / ▶**: Move Left / Right
  - **JUMP**: Jump (supports holding Left/Right while tapping Jump)
  - **START / PAUSE / MUSIC**: Skip loading, start game, pause, and toggle music
- Uses Pointer Events with `setPointerCapture` and `touch-action: none` to prevent accidental zooming, scrolling, or stuck keys, and unlocks Web Audio on the first tap.

## Desktop Controls
- **Move**: `ArrowLeft` / `ArrowRight` or `Q` / `W`
- **Jump**: `Space`
- **Start / Skip Loading**: `Enter` (or any key on loading screen)
- **Music Toggle**: `H`
- **Pause**: `A`

## Build & Run
```bash
npm install
npm run build
npm run serve
```
Then open `http://localhost:8080`.
