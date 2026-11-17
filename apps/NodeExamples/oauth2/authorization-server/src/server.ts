import { app } from "./app.js";
import { env } from "./config/env.js";

app.listen(env.port, () => {
  console.log(`OAuth 2.0 authorization server on ${env.issuer}`);
});
