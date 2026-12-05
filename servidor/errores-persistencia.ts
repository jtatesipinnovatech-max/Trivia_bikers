export class ErrorPersistencia extends Error {
  constructor(message: string) {
    super(message);
    this.name = 'ErrorPersistencia';
  }
}

export class ErrorValidacionEntrada extends Error {
  constructor(message: string) {
    super(message);
    this.name = 'ErrorValidacionEntrada';
  }
}
