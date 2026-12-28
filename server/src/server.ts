import 'dotenv/config';
import { createApp } from './app.js';

const port = Number.parseInt(process.env.PORT ?? '3001', 10);
const app = createApp();

app.listen(port, () => {
  const backendUrl = process.env.BACKEND_URL ?? `port ${port}`;
  console.log(`FileSure CIN Checker API listening on ${backendUrl}`);
});
