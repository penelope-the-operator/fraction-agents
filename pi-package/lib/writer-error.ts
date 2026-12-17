/** A refusal or failure, with the HTTP status the sidecar answers with. Its message is written for the model. */
export class WriterError extends Error {
  readonly status: number;

  constructor(status: number, message: string) {
    super(message);
    this.status = status;
  }
}
