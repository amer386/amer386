# رفع ملفات GEO على thabatwater.com

## ملفات تنرفع كما هي على جذر الموقع
| الملف | الرابط |
|---|---|
| `faq.html` | https://www.thabatwater.com/faq.html |
| `llms.txt` | https://www.thabatwater.com/llms.txt |
| `robots.txt` | https://www.thabatwater.com/robots.txt |
| `sitemap.xml` | https://www.thabatwater.com/sitemap.xml |
| `logo.png` (ملف الشعار، مش موجود هون) | https://www.thabatwater.com/logo.png |

## مقاطع تنلصق بصفحات الموقع (مجلد snippets)
1. `1-organization-schema.html`: داخل `<head>` بكل صفحة.
2. `2-nav-footer-links.html`: رابط الأسئلة الشائعة بالقائمة والفوتر.
3. `3-homepage-text-section.html`: نص حقيقي تحت سكرول الفيديو بالصفحة الرئيسية.

## sitemap.xml
فيه هلق الرئيسية وصفحة الأسئلة بس. إذا في صفحات تانية بالموقع ضيفها بنفس الشكل.

## التسجيل بمحركات البحث (بحسابك أنت)
- Google Search Console: https://search.google.com/search-console ← Add property ← Domain ← thabatwater.com ← أكّد عن طريق سجل TXT بالـDNS ← Sitemaps ← اكتب `sitemap.xml`.
- Bing Webmaster Tools: https://www.bing.com/webmasters ← Import from Google Search Console (أسرع طريقة) ← تأكد إنه الـsitemap انضاف.
