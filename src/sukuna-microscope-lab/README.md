# sukuna-microscope-lab (AGNT Plugin)

This plugin ports **SukunaMicroscopeLab v5** into AGNT as a **Widget/HUD tool**.

## Tool

- `sukuna-microscope-hud` (category: `widget`)
  - Renders a self-contained HTML/CSS/JS microscope simulator HUD.
  - Includes in-HUD capture (PNG) and state export (JSON).

## Parameters

- `startPreset`: `detail | observe | survey | fluo | tracking | low | cytology | clean`
- `startMode`: `natural | fluo | spectral | heat`

## Source project

Original standalone app lives at:
- `C:\Users\jacks\OneDrive\Desktop\SukunaMicroscopeLab_v5\index.html`

Upstream repo:
- https://github.com/jacksonjp0311-gif/SukunaMicroscopeLab

## Build / Install (local)

From AGNT backend plugins folder:

1) Build:

```bash
node build-plugin.js sukuna-microscope-lab
```

2) Install into AGNT:
- POST `/api/plugins/install-file` with the built `.agnt`

3) Reload:
- POST `/api/plugins/reload`
