import app from './app.js';
import { config, validateEnv } from './config/env.js';

// Validate env vars before starting
validateEnv();

const port = config.port;

app.listen(port, () => {
  console.log(`Server listening on port ${port}`);
});
