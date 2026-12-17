# Plasma-Conduit Bellows

A browser-based puzzle game about routing colored plasma through a substation while keeping its hearths warm. The ten handcrafted sectors introduce rotating conduits, pressure boosters, split streams, overpasses, and manual or pneumatic actuators.

## Run locally

The game has no build step or external dependencies. From the repository root, start a local server:

```powershell
python -m http.server 8080
```

Open [http://localhost:8080](http://localhost:8080). Serving the files locally also enables browser storage and the regression checks.

## Controls

- Move: WASD or arrow keys
- Start the title screen: Enter or Space
- Pump/interact: E or Space when near a bellows or conduit
- Rotate a conduit clockwise: left-click
- Rotate counterclockwise: right-click or Shift+left-click
- Undo: Z; restart the sector: R
- Pause/resume: P or Escape
- Open the operator manual: H
- Previous/next sector: `[` and `]`
- Toggle audio: M; adjust volume with the control-deck slider
- Touch devices: use the on-screen directional pad and action button

The sector directory supports arrow-key selection and Enter to launch the highlighted sector. Progress records and audio preferences are stored in browser local storage.

## Browser regression checks

With the local server running, open [http://localhost:8080/tests.html](http://localhost:8080/tests.html). The checks cover sector definitions and initialization, saved-data validation, player collision, keyboard navigation, and pause behavior.

