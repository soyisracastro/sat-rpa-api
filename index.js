const fastify = require('fastify')();
const puppeteer = require('puppeteer');
const port = process.env.APP_PORT || 8004;
const apiToken = process.env.API_TOKEN;

if (!apiToken) {
  console.warn('⚠️  API_TOKEN no definido — el servidor está abierto. Solo úsalo así en desarrollo local.');
}

fastify.addHook('onRequest', async (request, reply) => {
  if (request.method === 'GET' && (request.url === '/' || request.url.startsWith('/?'))) return;
  if (!apiToken) return;
  const sent = request.headers['x-api-token'];
  if (sent !== apiToken) {
    reply.code(401).send({ status: false, message: 'Unauthorized' });
  }
});

fastify.get('/', () => {
  return { message: 'RPA Yafacture' };
});

fastify.post('/constancia-situacion-fiscal', async (request, reply) => {
  const payload = request?.body;
  const constanciaSituacionFiscal = require('./rpa/constanciaSituacionFiscal');
  const args = { ...payload, puppeteer };
  const rpa = await constanciaSituacionFiscal(args);
  reply.send(rpa);
});

fastify.post('/opinion-cumplimiento', async (request, reply) => {
  const payload = request?.body;
  const opinionCumplimento = require('./rpa/opinionCumplimiento');
  const args = { ...payload, puppeteer };
  const rpa = await opinionCumplimento(args);
  reply.send(rpa);
});

fastify.listen({ port, host: '0.0.0.0' }, (err) => {
  console.log(`\n🚀 Ready on port ${port} `);
  if (err) {
    fastify.log.error(err);
    process.exit(1);
  }
});
