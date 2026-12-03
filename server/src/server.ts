import http from 'http';
import { env, validateRequiredEnv } from './config/env';
import { connectDatabase } from './config/db';
import { initSocket } from './config/socket';
import { createApp } from './app';

async function startServer() {
  try {
    validateRequiredEnv();
    await connectDatabase();

    const app = createApp();
    const httpServer = http.createServer(app);
    initSocket(httpServer);

    httpServer.listen(env.port, () => {
      console.log(`CampusConnect server running on http://localhost:${env.port}`);
      console.log(`API base URL: http://localhost:${env.port}/api/v1`);
    });
  } catch (error) {
    console.error('Failed to start CampusConnect server:', error);
    process.exit(1);
  }
}

startServer();
