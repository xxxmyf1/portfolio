# Myf1.dev — портфолио

Личный сайт-портфолио Муфи (Myf1) — разработчика контента для Minecraft.

**Сайт:** https://xxxmyf1.github.io/portfolio/

## Страницы
- `index.html` — главная: плитки «обо мне», 3D-скин, хотбар навыков, статус Discord, контакты
- `projects.html` — список проектов
- `projects/*.html` — отдельная страница на каждый проект

## Файлы
- `styles.css` — общие стили для всех страниц
- `main.js` — появление блоков при прокрутке, подсветка за курсором, хотбар, статус Discord
- `skin3d.js` — 3D-скин на [skinview3d](https://github.com/bs-community/skinview3d); если 3D не запустился, показывается обычный 2D-скин

## Как добавить превью проекта
В блок `.project-media` (на `projects.html` и на странице проекта) положите картинку, видео или 3D-модель — иконка-заглушка спрячется сама:

```html
<div class="project-media">
  <img src="img/resource-pack.webp" alt="Модели брони">
</div>
```

Для 3D-моделей из Blockbench: **File → Export → glTF** (формат `.glb`), раскомментируйте подключение `model-viewer` в `<head>` страницы и вставьте:

```html
<model-viewer src="models/sword.glb" auto-rotate camera-controls disable-zoom></model-viewer>
```

## Статус Discord
В `main.js` впишите свой Discord ID в `CONFIG.discordUserId` и зайдите на сервер [Lanyard](https://discord.gg/lanyard) — тогда на главной будет виден ваш статус и во что вы играете.

## Как посмотреть локально
Открыть `index.html` в браузере. Для 3D-скина нужен интернет: библиотека и скин грузятся из сети.
