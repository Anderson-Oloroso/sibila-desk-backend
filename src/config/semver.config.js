import fs from 'node:fs';
import path from 'node:path';

export class VersionValidator {
  static SEMVER_REGEX = /^(0|[1-9]\d*)\.(0|[1-9]\d*)\.(0|[1-9]\d*)(?:-((?:0|[1-9]\d*|\d*[a-zA-Z-][0-9a-zA-Z-]*)(?:\.(?:0|[1-9]\d*|\d*[a-zA-Z-][0-9a-zA-Z-]*))*))?(?:\+([0-9a-zA-Z-]+(?:\.[0-9a-zA-Z-]+)*))?$/;

  static validate(canonicalVersion, envVersion, swaggerVersion) {
    // 1. Validar formato SemVer 2.0.0
    if (!this.SEMVER_REGEX.test(canonicalVersion)) {
      throw new Error(`Error de Versionamiento: '${canonicalVersion}' no cumple con la especificación SemVer 2.0.0 (MAJOR.MINOR.PATCH)`);
    }

    // 2. Validar que la variable de entorno coincida con package.json
    if (envVersion && envVersion !== canonicalVersion) {
      throw new Error(`Error de Versionamiento: Desalineación detectada. package.json tiene '${canonicalVersion}' pero APP_VERSION en entorno tiene '${envVersion}'`);
    }

    // 3. Validar que la especificación OpenAPI/Swagger coincida
    if (swaggerVersion && swaggerVersion !== canonicalVersion) {
      throw new Error(`Error de Versionamiento: Desalineación en Swagger. package.json tiene '${canonicalVersion}' pero swagger.json tiene '${swaggerVersion}'`);
    }

    return true;
  }
}