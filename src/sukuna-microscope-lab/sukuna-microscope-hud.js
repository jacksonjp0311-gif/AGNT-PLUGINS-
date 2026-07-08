class SukunaMicroscopeHUD {
  constructor() {
    this.name = 'sukuna-microscope-hud';
  }

  async execute(params) {
    try {
      const fs = await import('fs');
      const path = await import('path');
      const { fileURLToPath } = await import('url');

      const __filename = fileURLToPath(import.meta.url);
      const __dirname = path.dirname(__filename);
      const widgetPath = path.join(__dirname, 'widget.html');

      let html = fs.readFileSync(widgetPath, 'utf8');

      const startPreset = (params && params.startPreset) ? String(params.startPreset) : 'detail';
      const startMode = (params && params.startMode) ? String(params.startMode) : 'natural';

      // Inject startup config into the widget HTML.
      html = html
        .replaceAll('__START_PRESET__', JSON.stringify(startPreset))
        .replaceAll('__START_MODE__', JSON.stringify(startMode));

      return {
        success: true,
        html,
        widgetId: 'sukuna-microscope-hud',
        message: 'Sukuna Microscope HUD ready'
      };
    } catch (error) {
      console.error('[SukunaMicroscopeHUD] Error:', error);
      return {
        success: false,
        error: error.message
      };
    }
  }
}

export default new SukunaMicroscopeHUD();
