import { DependencyContainer } from './container/dependency.container.js';
import { AppServer } from './app.server.js';

const container = DependencyContainer.getInstance();
const port = container.config.get('PORT') || 3000;

const server = new AppServer(container);
server.start(port);