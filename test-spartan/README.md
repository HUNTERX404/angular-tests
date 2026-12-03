# ديوان · Spartan UI

لوحة معاملات عربية كاملة، ودليل مطوّر ومختبر Signal Forms.

## تشغيل التطوير

`powershell
npm ci
npm start
`

المنفذ الافتراضي 4201. افتح /guide للشرح و/lab للتجربة المباشرة.

الحسابان dmin@diwan.demo وstaff@diwan.demo، وكلمة المرور Diwan2026!.

## التحقق

`powershell
npm run build
npm test -- --watch=false
`

راجع README وCOMPARISON وACCEPTANCE وVERIFICATION في المجلد الأب للتشغيل المشترك ونتائج المقارنة.

Brain 1.11.2 مثبتة، وHelm محلية في src/app/ui. راجع HELM-PROVENANCE.json قبل أي تحديث أو إعادة توليد.

البيانات والدخول محاكاة محلية. لا يوجد Backend إنتاجي. Source في src/app/core وeatures وshared.
