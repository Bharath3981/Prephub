// Shapes that every endpoint can send.
export interface ErrorResponse {
  message: string;
}

export interface HealthResponse {
  status: "ok";
  service: string;
}
