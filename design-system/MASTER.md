# Postcard Studio Design System — MASTER.md

> **Style Identity**: Light Archival Editorial (портал Главархива Москвы `https://archive.mos.ru/`)  
> **Source of Truth**: Single Source of Truth for visual design tokens, interaction mechanics, and accessibility across Postcard Studio.  
> **Linked with**: [ARCHITECTURE.md](../ARCHITECTURE.md)

---

## 1. Visual Philosophy & Aesthetic Anchor

Postcard Studio следует единому визуальному языку спецпроектов Главархива Москвы (`archive.mos.ru`): чистый белый лист бумаги, плоские тёплые карточки без стеклянного размытия (`backdrop-blur`), глубокий хвойно-зелёный текст и сдержанный архивный карминно-красный акцент.

- **Чистый лист и тёплая бумага**: белый фон страницы `#FFFFFF` (`bg-archive-bg`) сочетается с плоскими бумажными поверхностями `#F6F4EE` (`bg-archive-surface`) и чистыми белыми вложенными полями/карточками (`#FFFFFF`) для чёткого двухслойного контраста.
- **Хвойная типографическая база**: глубокий хвойно-зелёный `#1F4D34` заменяет чёрный и серый цвета, обеспечивая уровень контраста AAA (`9.68:1` на `#FFFFFF`, `8.80:1` на `#F6F4EE`).
- **Архивный карминно-красный акцент**: `#B42C23` (hover `#96221B`) выделяет главные заголовки, активные состояния, кнопки-пилюли и фокус-кольца.
- **Сдержанный редакционный ритм**: отказ от `backdrop-blur` на секциях и подиуме, пилюльная геометрия контролов (`rounded-full`) и минимальная зона касания `45px`.

---

## 2. Color Palette & Design Tokens

### Primary Theme Tokens (`src/index.css` `@theme`)

| Token Role | Hex / Value | Tailwind / CSS Token | Description & Purpose |
| :--- | :--- | :--- | :--- |
| **Page Background** | `#FFFFFF` | `--color-archive-bg` (`bg-archive-bg`) | Чистый белый фон страницы |
| **Warm Surface** | `#F6F4EE` | `--color-archive-surface` (`bg-archive-surface`) | Плоские карточки секций, подиум открытки, неактивные пилюли |
| **Warm Surface Hover** | `#ECE8DC` | `--color-archive-surface-hover` (`bg-archive-surface-hover`) | Состояние наведения для пилюль и ссылок на `#F6F4EE` |
| **Primary Accent** | `#B42C23` | `--color-archive-accent` (`text-archive-accent`, `bg-archive-accent`) | Архивный карминно-красный: заголовки, активные кнопки, бейджи |
| **Primary Accent Hover** | `#96221B` | `--color-archive-accent-hover` (`bg-archive-accent-hover`) | Hover для первичных CTA-кнопок |
| **Soft Accent Tint** | `rgba(180, 44, 35, 0.11)` | `--color-archive-accent-soft` (`bg-archive-accent-soft`) | Подложка активных пресетов, кнопок выравнивания, карточек шрифтов |
| **Primary Text** | `#1F4D34` | `--color-archive-text` (`text-archive-text`) | Глубокий хвойно-зелёный для основного текста и заголовков секций |
| **Secondary Text** | `#24573B` | `--color-archive-text-secondary` (`text-archive-text-secondary`) | Вводный абзац, подписи, подсказки |
| **Muted Text** | `#3F6E52` | `--color-archive-text-muted` (`text-archive-text-muted`) | Счётчики символов, метаданные, пропорции |
| **Secondary Accents** | `#8C6A2B`, `#245238`, `#728DA8` | `--color-archive-gold`, `--color-archive-badge-green`, `--color-archive-water` | Античное золото, тёмный хвойный, спокойный сланец |
| **Borders** | `rgba(50, 71, 55, 0.16)` / `0.08` | `--color-archive-border` / `--color-archive-border-subtle` | Мягкие зелёно-серые разделители и контуры карточек |

### Signature Swatches (Preset Card Ink Palette in `src/data/fonts.ts`)

| ID | Name | Hex Code |
| :--- | :--- | :--- |
| `pine` | **Хвойный** (по умолчанию) | `#1F4D34` |
| `white` | **Белый** | `#FFFFFF` |
| `archival-red` | **Архивный красный** | `#B42C23` |
| `gold` | **Античное золото** | `#8C6A2B` |
| `graphite` | **Графит** | `#1F1B16` |
| `slate` | **Сланец** | `#3F5C7A` |

---

## 3. Typography Hierarchy

### UI Navigation & Controls (локально через `@fontsource/*`, только сабсеты `cyrillic` и `latin`)
- **Display / Заголовки**: `PT Serif` (`--font-display`, начертания `400`, `400-italic`, `700`, `700-italic`). Главный `<h1>` — курсив `PT Serif Italic`, цвет `#B42C23`, `line-height: 1.08`. Заголовки секций `<h2>` — `PT Serif Bold`, цвет `#1F4D34`.
- **UI Sans**: `Montserrat` (`--font-sans`, начертания `300`, `400`, `500`, `600`, `700`), базовый `16px`, `font-weight: 500`, `line-height: 1.55`.
- **Русская микротипографика**: функция `fixTypography()` (`src/lib/typography.ts`) расставляет неразрывные пробелы `\u00A0` после коротких предлогов, союзов и перед тире `—`.

### Card Signature Typefaces (`FONTS`)
Все 8 предзагруженных кириллических шрифтов сохранены без изменений:
1. `Inter` (`--font-inter`, sans)
2. `Montserrat` (`--font-montserrat`, sans)
3. `Playfair Display` (`--font-serif`, serif)
4. `Cormorant Garamond` (`--font-cormorant`, serif)
5. `Caveat` (`--font-caveat`, script)
6. `Marck Script` (`--font-marck`, script)
7. `Bad Script` (`--font-badscript`, script)
8. `Neucha` (`--font-neucha`, display)

---

## 4. Surfaces, Elevation & Radii

### Border Radii
- **Пилюли и кнопки действий (фильтры, табы, CTA, тумблеры, подсказки)**: `rounded-full` (`9999px`).
- **Секции, подиум, карточки галереи и шрифтов**: `rounded-2xl` (`16px`).
- **Поля ввода, кнопки сетки 3×3**: `rounded-xl` (`12px`).
- **Холст открытки на подиуме**: `rounded-lg` (`8px`).

### Shadows
- **Подиум, тосты и ErrorBoundary**: `shadow-[0_10px_30px_rgba(50,71,55,0.08)]` (`--cr-shadow-soft`).
- **Холст открытки**: `shadow-[0_14px_36px_rgba(50,71,55,0.14)]`.
- **Активная карточка шаблона / шрифта**: `shadow-[0_8px_20px_-4px_rgba(180,44,35,0.22)]` / `shadow-[0_4px_12px_-2px_rgba(180,44,35,0.18)]`.
- **Основная CTA-кнопка**: `shadow-[0_6px_20px_-4px_rgba(180,44,35,0.35)]`.

---

## 5. Tactile UI & Motion

1. **Длительность и кривая переходов**: `160ms` (быстрые ховеры/переключения) и `260ms` (раскрытие блоков, переходы сцены) с кривой `cubic-bezier(0.22, 1, 0.36, 1)`.
2. **Защита от CLS**: активное состояние карточек использует `ring-2 ring-archive-accent` или фиксированную ширину рамки `border` без сдвигов геометрии; масштабирование только через `transform: scale(...)`.
3. **Reduced Motion**: поддерживается как системный `@media (prefers-reduced-motion: reduce)`, так и ручной тумблер анимаций в шапке через класс `.ps-reduced-motion` / `.ps-animations-on`.

---

## 6. Accessibility & Layout (WCAG 2.2 AA+)

1. **Максимальная ширина макета**: `max-w-[1120px]` (`1120px`, синхронно с порталом `archive.mos.ru`).
2. **Фокус-кольца**: `focus-visible:outline-none focus-visible:ring-3 focus-visible:ring-archive-accent/35` (`rgba(180, 44, 35, 0.35)`).
3. **Зоны касания**: минимум `45×45px` (`min-h-[45px]` / `min-h-11 min-w-11` и `min-h-12` для кнопок экспорта).
4. **Адаптивные паттерны**:
   - На `< 640px` вводный абзац в `StudioHeader` сворачивается по высоте с градиентной маской и кнопкой-пилюлей «Читать полностью / Свернуть».
   - На `< 1024px` табы редактора в `ControlsPanel` отображаются в виде горизонтально скроллящейся полосы пилюль с мягкими боковыми fade-масками.
5. **Нейтральный архивно-почтовый декор шапки**: векторные силуэты оттенка `#F7F5EE` и редкие точки `#B42C23` скрываются на экранах `< 540px` и помечаются `aria-hidden="true"`.
