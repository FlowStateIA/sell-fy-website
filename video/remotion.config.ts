import { Config } from '@remotion/cli/config'

// El navegador ya instalado en este entorno; Remotion no necesita descargar otro.
Config.setBrowserExecutable(process.env.REMOTION_CHROME ?? null)
Config.setVideoImageFormat('jpeg')
Config.setJpegQuality(92)
