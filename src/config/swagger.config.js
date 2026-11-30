import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import swaggerUi from 'swagger-ui-express';
import { VersionValidator } from '../core/version.validator.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

export class SwaggerConfig {
  #spec;

  constructor(appVersion = '0.2.0') {
    const jsonPath = path.join(__dirname, 'swagger.json');
    const rawData = fs.readFileSync(jsonPath, 'utf8');
    this.#spec = JSON.parse(rawData);

    // Valida SemVer 2.0.0 y sincronización entre la versión de la app y swagger.json
    VersionValidator.validate(appVersion, appVersion, this.#spec.info.version);

    this.#spec.info.version = appVersion;
  }

  serve() {
    return swaggerUi.serve;
  }

  setup() {
    return swaggerUi.setup(this.#spec, {
      customSiteTitle: 'Sibila Desk - Swagger API Docs',
      swaggerOptions: {
        persistAuthorization: true,
        docExpansion: 'none',
        filter: true
      }
    });
  }

  get spec() {
    return this.#spec;
  }
}