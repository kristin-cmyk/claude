import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

// Runs on :3000 to match the server's default WEB_BASE_URL (CORS + OAuth
// redirect target). Override the API base with VITE_API_BASE.
export default defineConfig({
  plugins: [react()],
  server: { port: 3000 },
});
