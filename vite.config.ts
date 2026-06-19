import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// GitHub Pages（https://solahy.github.io/Data-Engineer-Master/）配信用の base パス。
// ローカル開発時はルートで動かしたいので環境で切り替える。
export default defineConfig(({ command }) => ({
  base: command === 'build' ? '/Data-Engineer-Master/' : '/',
  plugins: [react()],
}))
