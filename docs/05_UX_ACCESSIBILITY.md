# MindCare Pro - 用户体验与无障碍规范
## Part 5: UX设计、无障碍、国际化

---

## 🎨 10. 用户体验设计

### 10.1 情感设计原则

#### 色彩心理学
```css
/* 主色调：温暖、平静、希望 */
:root {
  /* 主色：柔和的蓝绿色（平静、信任） */
  --color-primary: #4A90A4;
  --color-primary-light: #6BA5B8;
  --color-primary-dark: #357A8C;
  
  /* 辅助色：温暖的橙色（希望、活力） */
  --color-secondary: #F4A261;
  --color-secondary-light: #F6B47F;
  --color-secondary-dark: #E8924A;
  
  /* 中性色：柔和、不刺激 */
  --color-neutral-50: #F8F9FA;
  --color-neutral-100: #E9ECEF;
  --color-neutral-200: #DEE2E6;
  
  /* 语义色：柔和版本 */
  --color-success: #52B788;  /* 柔和的绿色 */
  --color-warning: #F4A261;  /* 温暖的橙色 */
  --color-danger: #E76F51;   /* 柔和的红色 */
  --color-info: #4A90A4;     /* 平静的蓝色 */
  
  /* 避免使用：强烈的红色、刺眼的黄色、纯黑色 */
}
```

#### 语气与文案
```typescript
// 文案指南
const TONE_GUIDELINES = {
  // ✅ 推荐
  empathetic: "我们理解您现在的感受很不容易",
  supportive: "您已经迈出了重要的一步",
  hopeful: "许多人通过这些方法找到了改善",
  non-judgmental: "每个人的康复之路都是独特的",
  
  // ❌ 避免
  clinical: "您的症状符合DSM-5诊断标准",
  dismissive: "这没什么大不了的",
  pressuring: "您必须每天完成练习",
  stigmatizing: "精神疾病患者",
};

// 错误消息示例
const ERROR_MESSAGES = {
  // ❌ 冷漠
  bad: "Invalid input",
  
  // ✅ 温暖
  good: "看起来这里有个小问题，让我们一起解决它",
};
```

#### 交互设计
```typescript
// 渐进式披露：避免信息过载
interface OnboardingFlow {
  steps: [
    { title: "欢迎", content: "简短介绍" },
    { title: "您的目标", content: "选择1-2个主要目标" },
    { title: "个性化设置", content: "可选的详细设置" },
  ];
  allowSkip: true;
  saveProgress: true;
}

// 正向反馈：庆祝小成就
function showEncouragement(milestone: string) {
  return {
    message: "太棒了！您已经连续记录情绪7天了",
    animation: "gentle-confetti",  // 柔和的庆祝动画
    sound: "optional-chime",       // 可选的提示音
  };
}

// 安全感设计
interface SafetyFeatures {
  dataControl: "用户完全控制数据的分享和删除";
  privacy: "默认私密，明确的隐私设置";
  exitStrategy: "随时可以暂停或退出";
  supportAccess: "一键访问危机资源";
}
```

### 10.2 无障碍设计 (WCAG 2.1 AAA)

#### 键盘导航
```typescript
// 所有交互元素必须可键盘访问
function MoodSelector() {
  return (
    <div role="radiogroup" aria-labelledby="mood-label">
      <h3 id="mood-label">您现在的感受是？</h3>
      {moods.map((mood, index) => (
        <button
          key={mood.id}
          role="radio"
          aria-checked={selected === mood.id}
          tabIndex={selected === mood.id ? 0 : -1}
          onKeyDown={(e) => {
            if (e.key === 'ArrowRight') focusNext();
            if (e.key === 'ArrowLeft') focusPrevious();
          }}
        >
          {mood.label}
        </button>
      ))}
    </div>
  );
}
```

#### 屏幕阅读器支持
```typescript
// ARIA标签和语义化HTML
function AssessmentQuestion({ question, index, total }) {
  return (
    <div role="group" aria-labelledby={`question-${index}`}>
      <h3 id={`question-${index}`}>
        <span aria-label={`问题 ${index + 1} 共 ${total} 题`}>
          {question.text}
        </span>
      </h3>
      
      <div role="radiogroup" aria-required="true">
        {question.options.map((option) => (
          <label key={option.value}>
            <input
              type="radio"
              name={`q${index}`}
              value={option.value}
              aria-describedby={`option-desc-${option.value}`}
            />
            <span>{option.label}</span>
            <span id={`option-desc-${option.value}`} className="sr-only">
              {option.description}
            </span>
          </label>
        ))}
      </div>
    </div>
  );
}

// 屏幕阅读器专用文本
<span className="sr-only">
  您的焦虑评分为15分，属于中度焦虑。这意味着您可能经常感到担心和紧张。
</span>
```

#### 色彩对比度
```css
/* WCAG AAA级：对比度 ≥ 7:1 */
.text-primary {
  color: #1A5F7A;  /* 对比度 8.2:1 on white */
}

.text-secondary {
  color: #C86B3C;  /* 对比度 7.5:1 on white */
}

/* 焦点指示器 */
*:focus-visible {
  outline: 3px solid #4A90A4;
  outline-offset: 2px;
  border-radius: 4px;
}

/* 永不依赖颜色传达信息 */
.status-success {
  color: #52B788;
  /* ✅ 同时使用图标 */
}
.status-success::before {
  content: "✓ ";
}
```

#### 动画控制
```typescript
// 尊重用户的动画偏好
const prefersReducedMotion = window.matchMedia(
  '(prefers-reduced-motion: reduce)'
).matches;

function AnimatedComponent() {
  return (
    <motion.div
      initial={{ opacity: 0, y: prefersReducedMotion ? 0 : 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{
        duration: prefersReducedMotion ? 0 : 0.3,
      }}
    >
      {content}
    </motion.div>
  );
}
```

#### 文本可读性
```css
/* 字体大小和行高 */
body {
  font-size: 16px;  /* 最小字体 */
  line-height: 1.6; /* 舒适的行高 */
  font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif;
}

/* 段落宽度 */
p {
  max-width: 70ch;  /* 最佳阅读宽度 */
}

/* 用户可调整字体大小 */
html {
  font-size: 100%;  /* 尊重浏览器设置 */
}
```

### 10.3 响应式设计

#### 断点策略
```typescript
const breakpoints = {
  mobile: '320px',   // 小屏手机
  tablet: '768px',   // 平板
  desktop: '1024px', // 桌面
  wide: '1440px',    // 宽屏
};

// 移动优先设计
const MoodTracker = styled.div`
  /* 移动端（默认） */
  padding: 1rem;
  
  /* 平板 */
  @media (min-width: ${breakpoints.tablet}) {
    padding: 2rem;
    display: grid;
    grid-template-columns: 1fr 1fr;
  }
  
  /* 桌面 */
  @media (min-width: ${breakpoints.desktop}) {
    padding: 3rem;
    grid-template-columns: 1fr 1fr 1fr;
  }
`;
```

#### 触摸友好
```css
/* 最小触摸目标：44x44px (iOS) / 48x48px (Android) */
.button {
  min-width: 48px;
  min-height: 48px;
  padding: 12px 24px;
}

/* 足够的间距 */
.button + .button {
  margin-left: 8px;
}

/* 手势支持 */
.swipeable {
  touch-action: pan-y;  /* 允许垂直滚动 */
}
```

### 10.4 离线功能 (PWA)

#### Service Worker
```typescript
// service-worker.ts
import { precacheAndRoute } from 'workbox-precaching';
import { registerRoute } from 'workbox-routing';
import { StaleWhileRevalidate, CacheFirst } from 'workbox-strategies';

// 预缓存静态资源
precacheAndRoute(self.__WB_MANIFEST);

// API请求：网络优先，失败时使用缓存
registerRoute(
  ({ url }) => url.pathname.startsWith('/api/'),
  new StaleWhileRevalidate({
    cacheName: 'api-cache',
    plugins: [
      {
        cacheWillUpdate: async ({ response }) => {
          // 只缓存成功的响应
          return response.status === 200 ? response : null;
        },
      },
    ],
  })
);

// 图片：缓存优先
registerRoute(
  ({ request }) => request.destination === 'image',
  new CacheFirst({
    cacheName: 'images',
    plugins: [
      {
        expiration: {
          maxEntries: 60,
          maxAgeSeconds: 30 * 24 * 60 * 60, // 30天
        },
      },
    ],
  })
);

// 离线页面
self.addEventListener('fetch', (event) => {
  if (event.request.mode === 'navigate') {
    event.respondWith(
      fetch(event.request).catch(() => {
        return caches.match('/offline.html');
      })
    );
  }
});
```

#### 离线数据同步
```typescript
// IndexedDB存储
import { openDB } from 'idb';

const db = await openDB('mindcare', 1, {
  upgrade(db) {
    db.createObjectStore('mood-entries', { keyPath: 'id' });
    db.createObjectStore('journal-entries', { keyPath: 'id' });
    db.createObjectStore('pending-sync', { keyPath: 'id' });
  },
});

// 离线时保存到本地
async function saveMoodEntry(entry) {
  if (!navigator.onLine) {
    // 保存到IndexedDB
    await db.add('mood-entries', entry);
    await db.add('pending-sync', {
      id: entry.id,
      type: 'mood',
      data: entry,
      timestamp: Date.now(),
    });
    
    showNotification('数据已保存到本地，将在联网后同步');
  } else {
    // 直接发送到服务器
    await api.post('/symptoms/mood', entry);
  }
}

// 联网后同步
window.addEventListener('online', async () => {
  const pendingItems = await db.getAll('pending-sync');
  
  for (const item of pendingItems) {
    try {
      await syncItem(item);
      await db.delete('pending-sync', item.id);
    } catch (error) {
      console.error('Sync failed:', error);
    }
  }
});
```

---

## 🌍 11. 国际化 (i18n)

### 11.1 多语言支持

#### 前端配置
```typescript
// i18n.ts
import i18n from 'i18next';
import { initReactI18next } from 'react-i18next';
import Backend from 'i18next-http-backend';
import LanguageDetector from 'i18next-browser-languagedetector';

i18n
  .use(Backend)
  .use(LanguageDetector)
  .use(initReactI18next)
  .init({
    fallbackLng: 'en',
    supportedLngs: ['en', 'zh', 'es', 'fr', 'de', 'ja', 'ko'],
    
    backend: {
      loadPath: '/locales/{{lng}}/{{ns}}.json',
    },
    
    interpolation: {
      escapeValue: false,
    },
    
    detection: {
      order: ['localStorage', 'navigator', 'htmlTag'],
      caches: ['localStorage'],
    },
  });

export default i18n;
```

#### 翻译文件结构
```json
// /locales/en/translation.json
{
  "common": {
    "save": "Save",
    "cancel": "Cancel",
    "delete": "Delete",
    "loading": "Loading..."
  },
  "auth": {
    "login": "Log In",
    "register": "Sign Up",
    "forgotPassword": "Forgot Password?"
  },
  "mood": {
    "title": "How are you feeling?",
    "anxious": "Anxious",
    "depressed": "Depressed",
    "happy": "Happy",
    "calm": "Calm",
    "intensity": "Intensity: {{value}}/10"
  },
  "assessment": {
    "gad7": {
      "title": "GAD-7 Anxiety Assessment",
      "q1": "Feeling nervous, anxious, or on edge",
      "q2": "Not being able to stop or control worrying",
      "options": {
        "0": "Not at all",
        "1": "Several days",
        "2": "More than half the days",
        "3": "Nearly every day"
      }
    }
  }
}

// /locales/zh/translation.json
{
  "common": {
    "save": "保存",
    "cancel": "取消",
    "delete": "删除",
    "loading": "加载中..."
  },
  "mood": {
    "title": "您现在的感受是？",
    "anxious": "焦虑",
    "depressed": "抑郁",
    "happy": "快乐",
    "calm": "平静",
    "intensity": "强度：{{value}}/10"
  }
}
```

#### 使用示例
```typescript
import { useTranslation } from 'react-i18next';

function MoodTracker() {
  const { t, i18n } = useTranslation();
  
  return (
    <div>
      <h2>{t('mood.title')}</h2>
      <button onClick={() => i18n.changeLanguage('zh')}>
        中文
      </button>
      <button onClick={() => i18n.changeLanguage('en')}>
        English
      </button>
      
      <p>{t('mood.intensity', { value: 7 })}</p>
    </div>
  );
}
```

### 11.2 文化适配

#### 日期和时间
```typescript
import { format } from 'date-fns';
import { enUS, zhCN, es, fr, de, ja, ko } from 'date-fns/locale';

const locales = { en: enUS, zh: zhCN, es, fr, de, ja, ko };

function formatDate(date: Date, formatStr: string, locale: string) {
  return format(date, formatStr, { locale: locales[locale] });
}

// 使用
formatDate(new Date(), 'PPP', 'zh');  // "2025年11月18日"
formatDate(new Date(), 'PPP', 'en');  // "November 18th, 2025"
```

#### 数字和货币
```typescript
function formatCurrency(amount: number, currency: string, locale: string) {
  return new Intl.NumberFormat(locale, {
    style: 'currency',
    currency,
  }).format(amount);
}

formatCurrency(99.99, 'USD', 'en-US');  // "$99.99"
formatCurrency(99.99, 'CNY', 'zh-CN');  // "¥99.99"
```

#### 文本方向 (RTL支持)
```css
/* 支持从右到左的语言（阿拉伯语、希伯来语） */
html[dir="rtl"] {
  direction: rtl;
}

html[dir="rtl"] .button {
  /* 自动翻转margin */
  margin-inline-start: 8px;
}

/* 使用逻辑属性 */
.card {
  padding-inline: 1rem;  /* 自动适配LTR/RTL */
  margin-block: 1rem;
}
```

---

## 📱 12. 移动端优化

### 12.1 PWA配置

#### manifest.json
```json
{
  "name": "MindCare Pro",
  "short_name": "MindCare",
  "description": "Your mental health companion",
  "start_url": "/",
  "display": "standalone",
  "background_color": "#F8F9FA",
  "theme_color": "#4A90A4",
  "orientation": "portrait",
  "icons": [
    {
      "src": "/icons/icon-72x72.png",
      "sizes": "72x72",
      "type": "image/png",
      "purpose": "any maskable"
    },
    {
      "src": "/icons/icon-192x192.png",
      "sizes": "192x192",
      "type": "image/png",
      "purpose": "any maskable"
    },
    {
      "src": "/icons/icon-512x512.png",
      "sizes": "512x512",
      "type": "image/png",
      "purpose": "any maskable"
    }
  ],
  "shortcuts": [
    {
      "name": "Record Mood",
      "short_name": "Mood",
      "url": "/mood",
      "icons": [{ "src": "/icons/mood-96x96.png", "sizes": "96x96" }]
    },
    {
      "name": "Journal",
      "short_name": "Journal",
      "url": "/journal",
      "icons": [{ "src": "/icons/journal-96x96.png", "sizes": "96x96" }]
    }
  ],
  "categories": ["health", "lifestyle", "medical"],
  "screenshots": [
    {
      "src": "/screenshots/dashboard.png",
      "sizes": "540x720",
      "type": "image/png"
    }
  ]
}
```

### 12.2 性能优化

#### 代码分割
```typescript
// 路由级代码分割
import { lazy, Suspense } from 'react';

const Dashboard = lazy(() => import('./pages/Dashboard'));
const Assessment = lazy(() => import('./pages/Assessment'));
const Journal = lazy(() => import('./pages/Journal'));

function App() {
  return (
    <Suspense fallback={<LoadingSpinner />}>
      <Routes>
        <Route path="/" element={<Dashboard />} />
        <Route path="/assessment" element={<Assessment />} />
        <Route path="/journal" element={<Journal />} />
      </Routes>
    </Suspense>
  );
}
```

#### 图片优化
```typescript
// 响应式图片
function ResponsiveImage({ src, alt }) {
  return (
    <picture>
      <source
        media="(max-width: 768px)"
        srcSet={`${src}-mobile.webp`}
        type="image/webp"
      />
      <source
        media="(max-width: 768px)"
        srcSet={`${src}-mobile.jpg`}
        type="image/jpeg"
      />
      <source
        srcSet={`${src}-desktop.webp`}
        type="image/webp"
      />
      <img
        src={`${src}-desktop.jpg`}
        alt={alt}
        loading="lazy"
        decoding="async"
      />
    </picture>
  );
}
```

---

**本规范确保平台提供卓越的用户体验和最高级别的无障碍性**
