import app, { initApp } from '../BackEnd/src/server.js';

export default async function handler(req, res) {
  await initApp();
  return app(req, res);
}
