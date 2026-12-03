# Postcard Studio — Архитектурный документ проекта

Данный документ является единым источником правды (Single Source of Truth) по архитектуре, визуальному стилю, структуре кода и соглашениям для разработчиков на всех этапах реализации и сопровождения приложения.

---

## 1. Концепция и ключевые ограничения

**Postcard Studio** — одностраничное клиентское веб-приложение (Single Page Application) для персонализации и оформления открыток из коллекции Главархива Москвы (`https://archive.mos.ru/`) в единой эстетике **Light Archival Editorial**.

### Строгие архитектурные ограничения
1. **Zero Backend**: Приложение работает полностью на стороне клиента. Никаких внешних серверов, баз данных или сторонних API.
2. **Без пользовательской загрузки картинок**: Запрещены любые элементы вида `<input type="file">` или drag-and-drop пользовательских изображений. Пользователь выбирает открытки исключительно из предустановленной галереи студии.
3. **Хранение открыток**: Все шаблоны открыток располагаются строго в директории `src/assets/cards/` и динамически импортируются через Vite API: `import.meta.glob('/src/assets/cards/*.{png,jpg,jpeg,webp,svg}', { eager: true })`.
4. **Локальная автономная типографика**: Никаких внешних CDN (Google Fonts и др.). Все шрифты устанавливаются как npm-пакеты семейства `@fontsource` с импортом только сабсетов `cyrillic` и `latin`.
5. **Экспорт без артефактов и требования к CSP**: Экспорт открытки в растровое изображение выполняется на клиенте с помощью `html-to-image` с сохранением физических пропорций открытки. Для корректной работы `html-to-image`, `SignatureOverlay` и `sonner` на Nginx/портале `archive.mos.ru` заголовок `Content-Security-Policy` **обязан** сохранять `img-src 'self' data: blob:`, `font-src 'self' data:` и `style-src 'self' 'unsafe-inline'` (как зафиксировано в `index.html`).

---

## 2. Визуальный стиль и дизайн-система (Light Archival Editorial)

> 📐 **Мастер дизайн-системы**: Полная спецификация токенов, анимаций, состояний hover/focus и правил доступности зафиксирована в [design-system/MASTER.md](./design-system/MASTER.md). При разработке UI-компонентов всегда сверяться с этим файлом.

Эстетика согласована с визуальным стандартом спецпроектов Главархива Москвы (`https://archive.mos.ru/`): чистый белый лист `#FFFFFF`, плоские тёплые бумажные карточки `#F6F4EE` без `backdrop-blur`, хвойно-зелёная типографика и архивный карминно-красный акцент.

### Цветовая палитра
- **Фон полотна**: Чистый белый `#FFFFFF` (`--color-archive-bg`).
- **Поверхности карточек и пилюль**: Тёплая бумага `#F6F4EE` (`--color-archive-surface`), hover `#ECE8DC` (`--color-archive-surface-hover`).
- **Основной текст и контуры**: Глубокий хвойно-зелёный `#1F4D34` (`--color-archive-text`), вторичный `#24573B`, приглушённый `#3F6E52`.
- **Основной акцент (CTA, заголовки, активные состояния)**: Архивный карминно-красный `#B42C23` (`--color-archive-accent`), hover `#96221B`.
- **Вторичные акценты**: Античное золото `#8C6A2B`, тёмный хвойный `#245238`, сланец `#728DA8`.
- **Палитра чернил подписи (`COLOR_SWATCHES`)**:
  - Хвойный `#1F4D34` (по умолчанию)
  - Белый `#FFFFFF`
  - Архивный красный `#B42C23`
  - Античное золото `#8C6A2B`
  - Графит `#1F1B16`
  - Сланец `#3F5C7A`

### Типографика
- **Заголовки и акценты (`--font-display`)**: `PT Serif` (`400`, `400-italic`, `700`, `700-italic`). Главный `<h1>` — курсив `PT Serif Italic` цвета `#B42C23`; заголовки секций `<h2>` — `PT Serif Bold` цвета `#1F4D34`.
- **Интерфейс (`--font-sans`)**: `Montserrat` (`300`, `400`, `500`, `600`, `700`), базовый размер `16px`, `font-weight: 500`, `line-height: 1.55`.
- **Шрифты надписей на открытках (`FONTS`)**:
  1. `Inter` (sans-serif)
  2. `Montserrat` (sans-serif)
  3. `Playfair Display` (serif)
  4. `Cormorant Garamond` (serif)
  5. `Caveat` (script / рукописный)
  6. `Marck Script` (script / рукописный каллиграфический)
  7. `Bad Script` (script / небрежный карандашный)
  8. `Neucha` (display / свободный авторский)

---

## 3. Модели данных (`src/types/postcard.ts`)

```ts
export type CardOrientation = 'portrait' | 'landscape' | 'square';

export type CardTemplate = {
  id: string;
  name: string;
  src: string;
};

export type Position = {
  xPct: number; // 0..100, левый край блока относительно ширины открытки
  yPct: number; // 0..100, верхний край блока относительно высоты открытки
};

export type PresetPosition =
  | 'top-left' | 'top-center' | 'top-right'
  | 'center-left' | 'center' | 'center-right'
  | 'bottom-left' | 'bottom-center' | 'bottom-right';

export type SignatureTextAlign = 'left' | 'center' | 'right';

export type SignatureState = {
  to: string;
  from: string;
  fontId: string;
  fontSizePct: number; // 2.5 .. 9 (% от ширины открытки)
  color: string;
  textShadow: boolean;
  textAlign: SignatureTextAlign;
  xPct: number; // 0..100
  yPct: number; // 0..100
};

export type FontCategory = 'sans' | 'serif' | 'script' | 'display';

export type FontOption = {
  id: string;
  name: string;
  fontFamily: string;
  category: FontCategory;
};

export type ColorSwatch = {
  id: string;
  name: string;
  value: string;
};
```

---

## 4. Архитектура и структура файлов проекта

```
postcard_studio-web/
├── ARCHITECTURE.md                 # Главный архитектурный документ (этот файл)
├── design-system/
│   └── MASTER.md                   # Спецификация дизайн-системы Light Archival Editorial
├── eslint.config.js                # ESLint flat-конфигурация (TS, React Hooks, jsx-a11y)
├── index.html                      # HTML-контейнер со строгой CSP, OG-тегами и ./favicon.svg
├── package.json                    # Зависимости и npm-скрипты
├── public/
│   └── favicon.svg                 # Минималистичный SVG-фавикон в палитре archive.mos.ru
├── tsconfig.json                   # Корневая конфигурация TypeScript (project references)
├── tsconfig.app.json               # Конфигурация компиляции клиентского кода src/
├── tsconfig.node.json              # Конфигурация для скриптов сборки Vite/Vitest
├── vite.config.ts                  # Конфигурация Vite (relative base './', Tailwind v4, alias @)
├── vitest.config.ts                # Конфигурация Vitest (jsdom, setupFiles)
└── src/
    ├── assets/
    │   └── cards/                  # Каталог предустановленных открыток (.png, .webp, .jpg, .svg)
    ├── components/                 # UI-компоненты редактора
    │   ├── ui/
    │   │   └── StudioSection.tsx   # Плоская архивная карточка-секция панели управления
    │   ├── __tests__/              # Интеграционные и компонентные тесты
    │   ├── CardPicker.tsx          # Галерея шаблонов открыток с фильтрами-пилюлями
    │   ├── CardStage.tsx           # Подиум открытки с ResizeObserver
    │   ├── ControlsPanel.tsx       # Панель из 5 секций и скроллящимся таббаром на мобильных
    │   ├── ErrorBoundary.tsx       # Предохранитель рабочей области в архивном стиле
    │   ├── ExportButton.tsx        # Кнопки-пилюли скачивания PNG и шеринга (Web Share API)
    │   ├── FontPicker.tsx          # Кастомный селектор кириллических шрифтов
    │   ├── SignatureOverlay.tsx    # Перетаскиваемый оверлей подписи
    │   ├── StudioHeader.tsx        # Портальная шапка Главархива Москвы с нейтральным декором
    │   └── ToastProvider.tsx       # Провайдер уведомлений Sonner в палитре archive.mos.ru
    ├── data/
    │   ├── cards.ts                # Словарь шаблонов, парсер glob и извлечение ID
    │   └── fonts.ts                # Реестр шрифтов FONTS и палитры COLOR_SWATCHES
    ├── hooks/                      # Пользовательские хуки
    │   ├── useCardTemplates.ts     # Автоматический импорт шаблонов через import.meta.glob
    │   ├── useEmbedBridge.ts       # Двусторонний postMessage + ResizeObserver мост для iframe
    │   ├── useImageDimensions.ts   # Определение натуральных размеров и ориентации изображения
    │   └── usePostcardEditor.ts    # Состояние редактора, автосохранение черновика и сброс
    ├── lib/
    │   ├── __tests__/              # Unit-тесты чистых утилит (геометрия, типографика, embed, файлы)
    │   ├── cn.ts                   # Утилита объединения Tailwind-классов (clsx + tailwind-merge)
    │   ├── embedConfig.ts          # Парсер query-параметров (?embed=1&header=0&intro=0&footer=0&anim=0)
    │   ├── exportPostcard.ts       # Экспорт в PNG через html-to-image, Blob URL и Web Share API
    │   ├── filename.ts             # Форматирование читаемого имени экспортируемого файла
    │   ├── geometry.ts             # Чистая математика координат, clamp и сетка пресетов 3x3
    │   └── typography.ts           # Русская микротипографика fixTypography() (неразрывные пробелы)
    ├── test/
    │   └── setup.ts                # Моки ResizeObserver, document.fonts, HTMLImageElement, localStorage
    ├── types/
    │   └── postcard.ts             # Единые типы сущностей открытки, подписи и пресетов
    ├── App.tsx                     # Корневой интерфейс приложения и интеграция embedConfig
    ├── index.css                   # Tailwind CSS v4 (@import, @theme) и сабсеты @fontsource/*
    └── main.tsx                    # Точка входа React 19
```

---

## 5. Правила тестирования и качества кода

1. **Скорость выполнения**: Все тесты запускаются командой `npm test` (`vitest run`) и обязаны отрабатывать мгновенно (менее 1–2 секунд).
2. **Изоляция и детерминизм**:
   - Никаких вызовов реального таймера `setTimeout` / `setInterval` без моков.
   - Никаких сетевых обращений к внешним сервисам.
   - Использование синхронных моков окружения браузера в `src/test/setup.ts` (`ResizeObserver`, `document.fonts.ready`, `HTMLImageElement.prototype.decode`).
3. **Чистые функции геометрии**: Математика координат в `src/lib/geometry.ts` тестируется на граничные условия (отрицательные числа, переполнение границ сцены, нулевые размеры сцены, размеры блока превышающие размер сцены).
4. **Контроль сборки**: Команда `npm run build` (`tsc -b && vite build`) должна компилироваться строго без предупреждений типов (`strict: true`).

---

## 6. Дорожная карта и статус этапов разработки

- [x] **Шаг 1: Инициализация, архитектура, шрифты и ядро геометрии**
  - Инициализирован проект с React, TypeScript, Tailwind, Lucide, Vitest.
  - Подключены 8 кириллических шрифтов через `@fontsource`.
  - Создан архитектурный манифест `ARCHITECTURE.md`.
  - Реализованы типы в `src/types/postcard.ts`.
  - Реализовано геометрическое ядро `src/lib/geometry.ts` с clamp и сеткой пресетов 3x3.
  - Настроены мгновенные unit-тесты (`vitest run`) со 100% прохождением.
- [x] **Шаг 2: Каталог открыток и адаптивный интерактивный холст**
  - Разработана дизайн-система проекта [design-system/MASTER.md](./design-system/MASTER.md) (Warm Editorial / Boutique Stationery).
  - Созданы 8 векторных демо-открыток (`demo-01.svg` – `demo-08.svg`) с точными атрибутами `width`/`height`/`viewBox`.
  - Реализован автоматический подхват шаблонов через `import.meta.glob` (`src/hooks/useCardTemplates.ts` и `src/data/cards.ts`).
  - Реализован хук габаритов и ориентации `useImageDimensions` с безопасным фолбэком 1200x1600.
  - Реализован доступный компонент галереи `CardPicker` с микроанимациями, tactile feedback и Empty State.
  - Написаны быстрые юнит-тесты (`src/components/__tests__/CardPicker.test.tsx`), 29/29 тестов проходят.
- [x] **Шаг 3: Редактор подписи и интерактивное перетаскивание (Drag & Drop)**
  - Реализован компонент `SignatureOverlay.tsx` с поддержкой Pointer Events (`setPointerCapture`), динамическим масштабированием шрифта от ширины сцены и ограничением `clampPosition`.
  - Условный рендеринг строк «Кому» и «От кого» с эстетичным полупрозрачным плейсхолдером (`data-export-ignore="true"`).
  - Реализован компонент сцены открытки `CardStage.tsx` с подиумом в стиле Warm Editorial, точным `aspectRatio`, отслеживанием через `ResizeObserver`, индикацией состояния ошибки и подсказкой-пилюлей с иконкой `Move`.
  - Внедрены панель управления текстом, выбор шрифта из 8 вариантов, палитра чернил, слайдер размера, тумблер тени текста и сетка пресетов 3x3.
  - Написаны быстрые юнит-тесты (`SignatureOverlay.test.tsx`, `CardStage.test.tsx`), все 39 тестов успешно проходят.
- [x] **Шаг 4: Кастомный селектор шрифтов, панель управления и сборка приложения**
  - Реализован кастомный селектор шрифтов `FontPicker.tsx` с превью кириллической фразы («С любовью») и названия каждым шрифтом, терракотовой рамкой и мягким фоном без CLS.
  - Реализована полная панель управления `ControlsPanel.tsx` со всеми 5 секциями: «Выберите открытку», «Подпись» (с лимитом `maxLength={80}` и счетчиками), «Шрифт», «Оформление» (слайдер 2.5–9%, палитра чернил, кастомный color picker, тумблер тени текста) и «Положение» (тактильная сетка 3×3 и кнопка сброса).
  - Собрано приложение в `src/App.tsx` с умным сохранением всех параметров при смене шаблона и умным сбросом позиции на дефолтную только при изменении ориентации открытки (`portrait` <-> `landscape`).
  - Написаны быстрые интеграционные тесты `src/components/__tests__/ControlsAndApp.test.tsx`, 51/51 тестов успешно проходят.
- [x] **Шаг 5: Экспорт в высоком разрешении, скачивание и финализация**
  - Реализован модуль экспорта `src/lib/exportPostcard.ts` через `html-to-image` с точным натуральным разрешением `naturalWidth × naturalHeight`, `pixelRatio`, `canvasWidth/Height` и нормализацией стилей без обрезки углов.
  - Ожидание готовности шрифтов (`document.fonts.ready`) и безопасное декодирование фоновых изображений (`img.decode()`).
  - Фильтрация сервисных рамок и подсказок через `data-export-ignore="true"`.
  - Реализованы компоненты `ToastProvider.tsx` (Sonner в палитре Warm Editorial) и `ExportButton.tsx` (валидация подписи, состояние загрузки, уведомления об успехе и ошибках, скачивание и поддержка Web Share API).
  - Проведена финальная полировка UI/UX и доступности (WCAG 2.2 AA+): адаптивная сетка (Desktop `lg:grid-cols-[400px_1fr]` с `sticky top-8` сценой и Mobile со `sticky bottom-0 z-30` баром), семантика, отсутствие CLS и горизонтального скролла, уважение к `prefers-reduced-motion`.
  - Кроссплатформенный мобильный шеринг (Web Share API):
    - Синхронная конвертация `dataUrlToFile` без асинхронного `fetch` для сохранения контекста `Transient Activation` в iOS Safari.
    - Проверка поддержки передачи файлов через `canSharePostcardFiles()`.
    - Разделение на чистый рендерер `generatePostcardDataUrl()`, скачивание `exportPostcardToPng()` и нативный шеринг `sharePostcard()`.
    - Безопасная обработка закрытия системного меню `AbortError` без ложных уведомлений об ошибках.
    - Адаптивный ряд кнопок «Скачать» и «Поделиться» (высота 48px, тактильный отклик, полная доступность).
  - Написаны быстрые юнит- и интеграционные тесты экспорта и шеринга `src/components/__tests__/ExportPostcard.test.tsx` (79/79 тестов проходят).
  - Написано подробное руководство `README.md` на русском языке.
