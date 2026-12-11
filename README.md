# Әдістеме трекер

Әдіскерге арналған трекер: қай материал (СТ, АТ, ҮЖ, QUIZ…) дайын, қайсысы қалды.
Таза HTML/CSS/JS, build қажет емес. Деректер — Supabase (немесе `?demo` режимде браузерде).

## Файлдар
| Файл | Не істейді |
|---|---|
| `index.html` | Бет қаңқасы |
| `app.js` | Негізгі логика мен экрандар |
| `store.js` | Деректер: Supabase және демо (localStorage) |
| `config.js` | Supabase URL мен publishable кілт |
| `template.js` | Жаңа аккаунтқа үлгі тапсырмалар |
| `fun.js` | Мақтау, деңгей, бейдж, дыбыс, конфетти |
| `cat.js`, `pets.js` | Экрандағы жануар |
| `style.css` | Дизайн, түнгі режим |
| `supabase/schema.sql` | База: кестелер, RLS, функциялар (коднан қайта жазылған) |

## Жергілікті ашу
```bash
python3 -m http.server 8000
```
Сосын http://localhost:8000/?demo

## Жаңа Supabase жобаға көшіру
1. supabase.com → New project (тегін).
2. SQL Editor → `supabase/schema.sql` мазмұнын қойып, **Run**.
3. Authentication → Providers → Email → **Confirm email** өшіру.
4. Project Settings → API → URL мен publishable (anon) кілтті `config.js`-ке жазу.

## Хостинг
Кез келген статикалық хостинг: Vercel, Netlify, GitHub Pages, Cloudflare Pages.
Vercel: репоны қосу → Framework: Other → build командасы жоқ.
