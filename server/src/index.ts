import './bootstrap'; // must come first — loads env before config is read
import { config } from './config';
import { createServer } from './api/server';
import { startScheduler } from './scheduler/worker';

const app = createServer();

app.listen(config.port, () => {
  console.log(`[corecast] API listening on :${config.port} (backend=${config.publishBackend})`);
  if (config.scheduler.enabled) {
    startScheduler();
  } else {
    console.log('[corecast] scheduler disabled (SCHEDULER_ENABLED=false)');
  }
});
