# Postcard Studio — Архитектурный документ проекта

Данный документ является единым источником правды (Single Source of Truth) по архитектуре, визуальному стилю, структуре кода и соглашениям для ИИ-агентов и разработчиков на всех этапах реализации приложения.

---

## 1. Концепция и ключевые ограничения

**Postcard Studio** — одностраничное клиентское веб-приложение (Single Page Application) для персонализации и оформления открыток в эстетике тёплого редакционного журнала / авторской полиграфии (Editorial / Boutique Stationery).

### Строгие архитектурные ограничения
1. **Zero Backend**: Приложение работает полностью на стороне клиента. Никаких внешних серверов, баз данных или сторонних API.
2. **Без пользовательской загрузки картинок**: Запрещены любые элементы вида `<input type="file">` или drag-and-drop пользовательских изображений. Пользователь выбирает открытки исключительно из предустановленной галереи студии.
3. **Хранение открыток**: Все шаблоны открыток располагаются строго в директории `src/assets/cards/` и динамически импортируются через Vite API: `import.meta.glob('/src/assets/cards/*.{png,jpg,jpeg,webp,svg}', { eager: true })`.
4. **Локальная автономная типографика**: Никаких внешних CDN (Google Fonts и др.). Все шрифты устанавливаются как npm-пакеты семейства `@fontsource` с гарантированной поддержкой кириллического диапазона символов (`cyrillic`).
5. **Экспорт без артефактов**: Экспорт открытки в растровое изображение выполняется на клиенте с помощью `html-to-image` с сохранением физических пропорций открытки.

---

## 2. Визуальный стиль и дизайн-система (Editorial / Boutique Stationery)

> 📐 **Мастер дизайн-системы**: Полная спецификация токенов, анимаций, состояний hover/focus и правил доступности зафиксирована в [design-system/MASTER.md](file:///D:/AntigravityProjects/postcard_studio-web/design-system/MASTER.md). При разработке UI-компонентов всегда сверяться с этим файлом.

Эстетика вдохновлена винтажными художественными журналами, тактильной текстурной бумагой и премиальной авторской канцелярией.

### Цветовая палитра
- **Фон полотна**: Тёплый кремовый `#F7F2EA` (Cream) с деликатным линейным градиентом или бумажным свечением.
- **Основной текст и контуры**: Мягкий тёмный графит `#1F1B16` (Graphite) — избегать чистого чёрного `#000000`.
- **Акцент 1 (Основной)**: Терракота `#C56A4A` (Terracotta) — кнопки действий, активные табы, акцентные бейджи.
- **Акцент 2 (Премиальный)**: Приглушённое состаренное золото `#C9A227` (Antique Gold) — декоративные элементы, рамки, подсветка.
- **Дополнительные свотчи подписи**:
  - Белый `#FFFFFF`
  - Глубокий лес `#2C4A3E` (Deep Forest)
  - Винный бордо `#6E2638` (Bordeaux)

### Типографика
- **Интерфейс (UI & Controls)**: `Inter` (sans-serif) — чёткая, строгая и нейтральная навигация.
- **Заголовки и акценты**: `Playfair Display` или `Cormorant Garamond` (serif) — классический журнальный штрих.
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

export type SignatureState = {
  to: string;
  from: string;
  fontId: string;
  fontSizePct: number; // 2.5 .. 9 (% от ширины открытки)
  color: string;
  textShadow: boolean;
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
│   └── MASTER.md                   # Спецификация дизайн-системы (UI UX Pro Max)
├── eslint.config.js                # ESLint flat-конфигурация (TS, React Hooks, jsx-a11y)
├── index.html                      # HTML-контейнер со строгой CSP и favicon
├── package.json                    # Зависимости и npm-скрипты
├── public/
│   └── favicon.svg                 # Минималистичный SVG-фавикон в палитре Warm Editorial
├── tsconfig.json                   # Корневая конфигурация TypeScript (project references)
├── tsconfig.app.json               # Конфигурация компиляции клиентского кода src/
├── tsconfig.node.json              # Конфигурация для скриптов сборки Vite/Vitest
├── vite.config.ts                  # Конфигурация сборщика Vite + @tailwindcss/vite и alias @ -> src/
├── vitest.config.ts                # Конфигурация Vitest (jsdom, setupFiles)
└── src/
    ├── assets/
    │   └── cards/                  # Каталог предустановленных открыток (.png, .webp, .jpg, .svg)
    ├── components/                 # UI-компоненты редактора
    │   ├── ui/
    │   │   └── StudioSection.tsx   # Переиспользуемая обёртка секций панели управления
    │   ├── __tests__/              # Интеграционные и компонентные тесты
    │   ├── CardPicker.tsx          # Галерея шаблонов открыток
    │   ├── CardStage.tsx           # Подиум открытки с ResizeObserver
    │   ├── ControlsPanel.tsx       # Панель из 5 секций настройки открытки
    │   ├── ErrorBoundary.tsx       # Предохранитель рабочей области в стиле Warm Editorial
    │   ├── ExportButton.tsx        # Скачивание PNG и нативный шеринг (Web Share API)
    │   ├── FontPicker.tsx          # Кастомный селектор кириллических шрифтов
    │   ├── SignatureOverlay.tsx    # Перетаскиваемый оверлей подписи
    │   └── ToastProvider.tsx       # Провайдер уведомлений Sonner
    ├── data/
    │   ├── cards.ts                # Словарь шаблонов, парсер glob и извлечение ID
    │   └── fonts.ts                # Реестр шрифтов FONTS и цветовой палитры COLOR_SWATCHES
    ├── hooks/                      # Пользовательские хуки
    │   ├── useCardTemplates.ts     # Автоматический импорт шаблонов через import.meta.glob
    │   ├── useImageDimensions.ts   # Определение натуральных размеров и ориентации изображения
    │   └── usePostcardEditor.ts    # Состояние редактора, автосохранение черновика и сброс
    ├── lib/
    │   ├── __tests__/              # Unit-тесты чистых утилит (геометрия, имена файлов)
    │   ├── cn.ts                   # Утилита объединения Tailwind-классов (clsx + tailwind-merge)
    │   ├── exportPostcard.ts       # Экспорт в PNG через html-to-image, Blob URL и Web Share API
    │   ├── filename.ts             # Форматирование читаемого имени экспортируемого файла
    │   └── geometry.ts             # Чистая математика координат, clamp и сетка пресетов 3x3
    ├── test/
    │   └── setup.ts                # Моки ResizeObserver, document.fonts, HTMLImageElement, localStorage
    ├── types/
    │   └── postcard.ts             # Единые типы сущностей открытки, подписи и пресетов
    ├── App.tsx                     # Корневой интерфейс приложения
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
  - Инициализирован проект с React, TypeScript, Tailwind, Lucide, Framer Motion, Vitest.
  - Подключены 8 кириллических шрифтов через `@fontsource`.
  - Создан архитектурный манифест `ARCHITECTURE.md`.
  - Реализованы типы в `src/types/postcard.ts`.
  - Реализовано геометрическое ядро `src/lib/geometry.ts` с clamp и сеткой пресетов 3x3.
  - Настроены мгновенные unit-тесты (`vitest run`) со 100% прохождением.
- [x] **Шаг 2: Каталог открыток и адаптивный интерактивный холст**
  - Разработана дизайн-система проекта [design-system/MASTER.md](file:///D:/AntigravityProjects/postcard_studio-web/design-system/MASTER.md) с помощью UI UX Pro Max (Warm Editorial / Boutique Stationery).
  - Созданы 3 стильные векторные демо-открытки (`demo-01.svg`, `demo-02.svg`, `demo-03.svg`) с точными атрибутами `width`/`height`/`viewBox`.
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
  - Проведена финальная полировка UI/UX по чек-листу UI UX Pro Max: адаптивная сетка (Desktop `lg:grid-cols-[400px_1fr]` с `sticky top-8` сценой и Mobile со `sticky bottom-0 z-30` баром), семантика, отсутствие CLS и горизонтального скролла, уважение к `prefers-reduced-motion`.
  - Кроссплатформенный мобильный шеринг (Web Share API):
    - Синхронная конвертация `dataUrlToFile` без асинхронного `fetch` для сохранения контекста `Transient Activation` в iOS Safari.
    - Проверка поддержки передачи файлов через `canSharePostcardFiles()`.
    - Разделение на чистый рендерер `generatePostcardDataUrl()`, скачивание `exportPostcardToPng()` и нативный шеринг `sharePostcard()`.
    - Безопасная обработка закрытия системного меню `AbortError` без ложных уведомлений об ошибках.
    - Адаптивный ряд кнопок «Скачать» и «Поделиться» (высота 48px, тактильный отклик, полная доступность).
  - Написаны быстрые юнит- и интеграционные тесты экспорта и шеринга `src/components/__tests__/ExportPostcard.test.tsx` (66/66 тестов проходят).
  - Написано подробное руководство `README.md` на русском языке.
