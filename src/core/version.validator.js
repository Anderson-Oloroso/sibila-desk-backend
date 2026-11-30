import semver from 'semver';

export class VersionValidator {
  static validate(canonicalVersion, envVersion, swaggerVersion) {
    // valid() devuelve la versión si es válida, o null si no lo es
    if (semver.valid(canonicalVersion) === null) {
      throw new Error(
        `Error de Versionamiento: '${canonicalVersion}' no cumple con SemVer 2.0.0`
      );
    }

    // Comparación exacta: la variable debe tener el mismo texto de versión
    if (envVersion && envVersion !== canonicalVersion) {
      throw new Error(
        `Error de Versionamiento: package.json tiene '${canonicalVersion}' pero APP_VERSION tiene '${envVersion}'`
      );
    }

    if (swaggerVersion && swaggerVersion !== canonicalVersion) {
      throw new Error(
        `Error de Versionamiento: package.json tiene '${canonicalVersion}' pero swagger.json tiene '${swaggerVersion}'`
      );
    }

    return true;
  }
}
