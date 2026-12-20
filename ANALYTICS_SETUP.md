# Google Analytics 4 — публічна версія

Measurement ID: **G-CQP924J227**. Безплатна GA4, без GTM, сторонньої CMP, рекламних тегів і серверного Measurement Protocol. Секретний API-ключ не потрібний.

## Як працює згода

`public-analytics.js` запускається лише на `https://xmas-film.github.io`. На localhost, IP локального сервера, `file://` та інших доменах він відразу завершується. Локальний Кіногід не змінений і не містить цієї інтеграції.

До окремої згоди не завантажуються Google tag, GTM чи ресурси аналітики; немає навіть безcookie-вимірювань. «Відхилити» й «Дозволити аналітику» однаково доступні. Вибір зберігається у localStorage на 180 днів із версією політики. Без доступу до сховища згода діє тільки на поточній сторінці. «Налаштування cookies» є у футері кожної публічної сторінки.

Відкликання одразу блокує нові вимірювання через `ga-disable-G-CQP924J227`, скасовує відкладений пошук та видаляє доступні `_ga` cookies. Уже підготовлені за наявності згоди пакети Google можуть завершити надсилання; дані, раніше передані Google, автоматично не видаляються. Інші вкладки отримують зміну через подію storage. Після завершення строку згода запитується знову.

У Consent Mode v2 `ad_storage`, `ad_user_data`, `ad_personalization` завжди denied; `analytics_storage` дозволяється лише після згоди. `allow_google_signals` і `allow_ad_personalization_signals` — false. Cookies обмежені 180 днями без продовження. Власник політики: **Limit, Україна**, контакт **my.xmas.collection@gmail.com**.

## Події та звіти

| Подія | Що вимірює | Параметри |
|---|---|---|
| Стандартні GA4 `page_view`, `session_start`, `user_engagement` | Відвідування й активність після згоди | очищена адреса сторінки, мова |
| `catalogue_language` | Зміна мови в інтерактивному каталозі | `site_language`, `previous_language` |
| `catalogue_filter` | Зміна фільтра | `filter_name`, `selected_count` |
| `catalogue_filter_reset` | Скидання фільтрів | `site_language` |
| `catalogue_collection` | Вибір розділу | `collection` |
| `catalogue_sort` | Зміна сортування | `sort_order` |
| `catalogue_search` | Використання пошуку, після 800 мс без введення | `query_length` (1–5 / 6–20 / 21+), `results_count` |
| `catalogue_vote` | Успішне збереження або скасування голосу | `vote_target` (film/author), `vote_action` (add/remove) |
| `catalogue_outbound` | Перехід на зовнішній сайт | `link_domain`, `link_type` |

Тексти запитів, email, імена, Supabase user ID, токени та повні зовнішні адреси з query не передаються власними подіями. Внутрішні посилання не рахуються як зовнішні. Оновлення лічильників і невдалі голоси не створюють подій голосування. Зміни до отримання згоди не відтворюються після її надання. У GA4 звіти `language` та `site_language` відображають мову версії; адреси `/`, `/pl/`, `/en/` також дозволяють розділити початкові відвідування.

Тег конфігурується один раз на документ. Ручних `page_view` і обгорток history немає. Якщо у властивості ввімкнено автоматичне відстеження history, GA4 сам рахує віртуальні мовні переходи; якщо вимкнено — зміни мови видно через `catalogue_language`. Не додавайте другий GA4/GTM тег. Не складайте `catalogue_outbound` з автоматичним `click` або `catalogue_search` з `view_search_results`: це різні серії вимірювань однієї взаємодії. Для звітів використання каталогу беріть події `catalogue_*`.

## Налаштування у власності GA4

Код сайту не дає доступу до адміністративних налаштувань Google Analytics. Власник має перевірити:

1. Web stream Measurement ID — `G-CQP924J227`, сайт — `https://xmas-film.github.io/`.
2. Google Signals, збір даних користувачів, рекламна персоналізація та рекламні інтеграції вимкнені. Не додавати Google Ads чи додаткові теги через Google tag destinations.
3. Data retention: рекомендовано **2 місяці** та вимкнення продовження строку з кожною активністю. Політика повідомляє верхню межу 14 місяців для безплатної GA4; реальне налаштування перевіряє власник.
4. Enhanced measurement: залишити Page views; для точного окремого обліку SPA-переходів увімкнути Page changes based on browser history events. Автоматичні Site search, Outbound clicks і Form interactions можна вимкнути: відповідні потреби покривають контрольовані `catalogue_*` без тексту запитів і повних URL. Автоматичний scroll — за бажанням.
5. Custom definitions: створити event-scoped dimensions `site_language`, `previous_language`, `filter_name`, `collection`, `sort_order`, `query_length`, `vote_target`, `vote_action`, `link_domain`, `link_type`; метрики `results_count`, `selected_count` — за потреби. Стандартні Sessions/Views не потребують цього.
6. Перевірити й прийняти застосовні умови Google Analytics / обробки даних, перевірити доступи до властивості та механізми міжнародного передавання. Код і банер не можуть замінити ці дії власника.

## Збереження після Excel та збірки

`scripts/seo.cjs` додає ідемпотентний bootstrap до HTML, який створює наявний експорт із Excel. `scripts/multilingual.cjs` робить те саме для трьох мов. `scripts/generate-seo.mjs` генерує три політики; `scripts/build-pages.mjs` повторно проходить усі публічні HTML (крім Google ownership verification) перед публікацією. Тому наступний експорт чи генерація не прибирає аналітику й не додає її двічі. Файли даних, Excel і локальний застосунок не змінені.

```sh
node --test scripts/search-index.test.cjs scripts/multilingual.test.cjs scripts/analytics.test.cjs
node scripts/generate-seo.mjs
node scripts/build-pages.mjs
python scripts/optimize-images.py
node scripts/validate-seo.mjs
```

## Після публікації

У приватному вікні перевірити: до згоди DevTools Network не має `googletagmanager.com` / `google-analytics.com`, cookies `_ga` відсутні. Після дозволу — один Google tag і один початковий `page_view`; Realtime у GA4 показує візит. Виконати пошук, фільтр, зміну мови, успішний голос і зовнішній перехід. Відкликати згоду, переконатися, що нові взаємодії не надсилаються й cookies видалені. Повторити для статичного каталогу та мовних версій. Не очікувати відвідувань від користувачів, які відмовилися або блокують аналітику.

## Джерела

- [Google: Basic Consent Mode](https://developers.google.com/tag-platform/security/guides/consent?consentmode=basic)
- [Google: перегляди без дублювання](https://developers.google.com/analytics/devguides/collection/ga4/views)
- [Google: параметри конфіденційності](https://developers.google.com/analytics/devguides/collection/ga4/reference/config)
- [ЄС: попередня згода та відкликання](https://europa.eu/youreurope/business/growing/digitalising/online-privacy/)
