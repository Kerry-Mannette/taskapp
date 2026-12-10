require('dotenv').config();

const app = require('./app');

const port = Number.parseInt(process.env.PORT, 10) || 3000;
const host = process.env.HOST || '127.0.0.1';

const server = app.listen(port, host, () => {
  console.log(`TaskApp listening on http://${host}:${port}`);
});

process.on('SIGINT', () => {
  server.close(() => process.exit(0));
});
