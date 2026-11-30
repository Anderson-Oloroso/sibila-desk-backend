export class VersionValidator {
  static #SEMVER_REGEX = /^(0|[1-9]\d*)\.(0|[1-9]\d*)\.(0|[1-9]\d*)(?:-((?:0|[1-9]\d*|\d*[a-zA-Z-][0-9a-zA-Z-]*)(?:\.(?:0|[1-9]\d*|\d*[a-zA-Z-][0-9a-zA-Z-]*))*))?(?:\+([0-9a-zA-Z-]+(?:\.[0-9a-zA-Z-]+)*))?$/;

  constructor() {
    throw new TypeError('No se puede crear instancias de la clase estática VersionValidator');
  }

  /**
   * Valida que una cadena cumpla estrictamente con la especificación SemVer 2.0.0.
   * @param {string} version - Cadena de versión a evaluar (ej. '0.2.0', '1.0.0-alpha.1')
   * @returns {boolean} Retorna true si es válida.
   * @throws {TypeError|Error} Si la versión es nula, vacía o no cumple el estándar.
   */
  static validate(version) {
    if (!version || typeof version !== 'string') {
      throw new TypeError('La versión debe ser una cadena de texto no vacía');
    }

    const trimmed = version.trim();
    if (!this.#SEMVER_REGEX.test(trimmed)) {
      throw new Error(`La versión '${version}' no cumple con la especificación SemVer 2.0.0 (MAJOR.MINOR.PATCH)`);
    }

    return true;
  }

  /**
   * Compara dos fuentes de versión y arroja un error explícito si existe desalineación.
   * @param {string} canonicalVersion - Versión de referencia (ej. package.json)
   * @param {string} comparedVersion - Versión a comparar (ej. APP_VERSION de .env o swagger.json)
   * @param {string} sourceName - Nombre descriptivo de la fuente para el mensaje de error
   * @returns {boolean} Retorna true si ambas coinciden.
   * @throws {Error} Si existe discrepancia entre versiones.
   */
  static assertSync(canonicalVersion, comparedVersion, sourceName = 'desconocida') {
    this.validate(canonicalVersion);
    this.validate(comparedVersion);

    if (canonicalVersion.trim() !== comparedVersion.trim()) {
      throw new Error(
        `Desalineación de SemVer detectada: la versión canónica '${canonicalVersion}' no coincide con la versión de '${sourceName}' ('${comparedVersion}')`
      );
    }

    return true;
  }
}
