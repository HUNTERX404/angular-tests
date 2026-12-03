# ديوان · Angular Material

لوحة معاملات عربية كاملة، ودليل مطوّر ومختبر Signal Forms.

## تشغيل التطوير

`powershell
npm ci
npm start
`

المنفذ الافتراضي 4200. افتح /guide للشرح و/lab للتجربة المباشرة.

الحسابان dmin@diwan.demo وstaff@diwan.demo، وكلمة المرور Diwan2026!.

## التحقق

`powershell
npm run build
npm test -- --watch=false
`

راجع README وCOMPARISON وACCEPTANCE وVERIFICATION في المجلد الأب للتشغيل المشترك ونتائج المقارنة.

المكونات من حزم Material وCDK؛ الثيم الرسمي في src/material-theme.scss. لا ننسخ كود المكتبة إلى التطبيق.

البيانات والدخول محاكاة محلية. لا يوجد Backend إنتاجي. Source في src/app/core وeatures وshared.
