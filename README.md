# STACK

Україномовний демонстраційний магазин комп’ютерної периферії на React, TypeScript, Vite та CSS. Ціни демонстраційні, кошик зберігається в браузері.

## Локальний запуск

Потрібен Node.js 24 і npm.

```sh
npm ci
npm run dev
npm run build
npm run preview
```

Vite використовує базовий шлях `/stack-store/`. GitHub Actions збирає і публікує `dist/` після push у `main`. У налаштуваннях репозиторію джерелом GitHub Pages має бути **GitHub Actions**.

Автори, джерела та ліцензії фотографій наведені на [сторінці атрибуції](public/photo-credits.html).
