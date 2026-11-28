import express from 'express';

const app = express();
const port = Number(process.env.PORT || 3000);

app.get('/api/v1/health', (_req, res) => {
  res.status(200).json({
    status: 'ok',
    service: 'sibila-desk-backend',
    version: process.env.APP_VERSION || '0.1.0',
    timestamp: new Date().toISOString()
  });
});

app.listen(port, () => {
  process.stdout.write(`sibila-desk-backend skeleton listening on port ${port}\n`);
});
