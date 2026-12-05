/**
 * Errores tipificados del gestor. Cada uno lleva un `codigo` estable que la
 * CLI traduce a un código de salida y que las pruebas pueden verificar sin
 * depender del texto del mensaje.
 */
export class ErrorTareas extends Error {
  constructor(codigo, mensaje) {
    super(mensaje);
    this.name = this.constructor.name;
    this.codigo = codigo;
  }
}

/** Entrada inválida: título vacío, estado desconocido, ID mal formado, etc. */
export class ErrorValidacion extends ErrorTareas {
  constructor(mensaje) {
    super('VALIDACION', mensaje);
  }
}

/** Se pidió una tarea que no existe. */
export class ErrorNoEncontrado extends ErrorTareas {
  constructor(id) {
    super('NO_ENCONTRADO', `No existe una tarea con id ${id}`);
    this.id = id;
  }
}

/** No se pudo leer o escribir el archivo de datos. */
export class ErrorPersistencia extends ErrorTareas {
  constructor(mensaje) {
    super('PERSISTENCIA', mensaje);
  }
}
