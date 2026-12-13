import { defineConfig } from 'vite'

const server = { host: '0.0.0.0', port: 3000, strictPort: true, allowedHosts: ['.preview.chatgpt.site'] }
export default defineConfig({ server, preview: server })
