export interface GuideBlock {
  heading: string;
  paragraphs?: string[];
  list?: string[];
  code?: string;
  file?: string;
  link?: string;
  linkLabel?: string;
}
export interface GuideSection {
  id: string;
  title: string;
  icon: string;
  intro: string;
  callout?: string;
  blocks: GuideBlock[];
}
export const GUIDE: GuideSection[] = [
  {
    id: 'start',
    title: 'ابدأ من هنا',
    icon: 'book',
    intro:
      'نسخة عملية من دراسة اختيار مكتبة الواجهة: نفس لوحة التحكم، لكن التنفيذ هنا بـSpartan UI. افهم التجربة، شغّل المشروع، ثم افتح الكود.',
    blocks: [
      {
        heading: 'ما الذي ستجده؟',
        list: [
          'تسجيل دخول بحساب مسؤول أو موظف، ومسارات محمية داخل التطبيق.',
          'لوحة متابعة بإحصاءات مشتقة من السجلات ومخطط لحركة المعاملات.',
          '64 معاملة توضيحية: إضافة، تعديل، تفاصيل، حذف فردي وجماعي، وتصدير CSV.',
          'جدول ببحث وتصفية وفرز وصفحات مع تحديد يبقى محفوظًا بين الصفحات.',
          'Signal Forms في الدخول والمعاملات والإعدادات والمختبر؛ تحقق شرطي وحالات خطأ وإرسال غير متزامن.',
          'بحث جهات مؤجل مع إلغاء الطلب القديم، اختيار أقسام متعددة، وحقل أولوية مخصص.',
          'هوية لونية أثناء التشغيل، وضع داكن، RTL، حوارات وقوائم بلوحة المفاتيح.',
          'واجهة تعلم مستقلة عن تسجيل الدخول مع أمثلة من الكود المستخدم فعليًا.',
        ],
      },
      {
        heading: 'شغّل هذه النسخة',
        code: 'cd test-spartan\nnpm ci\nnpm start -- --port 4201\n\n# Production build\nnpm run build\n\n# Unit / integration tests\nnpm test -- --watch=false',
        file: 'Terminal',
      },
      {
        heading: 'حسابا التجربة',
        list: [
          'المسؤول: admin@diwan.demo — إضافة وتعديل وحذف وإعادة البيانات.',
          'الموظف: staff@diwan.demo — إضافة وتعديل، بدون صلاحية الحذف.',
          'كلمة المرور للحسابين: Diwan2026!',
          'الدليل /guide والمختبر /lab متاحان بدون تسجيل الدخول.',
        ],
      },
      {
        heading: 'جولة مقترحة',
        list: [
          'ادخل كمسؤول وافتح سجل المعاملات. حدّد سجلًا، انتقل للصفحة التالية، وحدّد سجلًا ثانيًا.',
          'أضف معاملة، ثم عدّلها وافتح تفاصيلها. جرّب رقمًا مرجعيًا مكررًا.',
          'من الإعدادات فعّل فشل الكتابة مرة واحدة، ثم احفظ نموذجًا؛ القيم تبقى ويمكن إعادة المحاولة.',
          'غيّر هوية الجهة والوضع الداكن وافتح Dialog لفحص الثيم والتركيز.',
          'افتح المختبر، أرسل نموذجًا فارغًا، ثم جرّب التعبئة البرمجية والحقل المخصص.',
          'كرر الخطوات ذاتها في النسخة الثانية وقارن الملفات والجهد والسلوك.',
        ],
      },
    ],
    callout:
      'هذه بيئة تعليمية محلية، وليست نظام حكومة إنتاجيًا. لا يوجد Backend أو مصادقة حقيقية أو رسائل بريد؛ لا تدخل بيانات حقيقية.',
  },
  {
    id: 'comparison',
    title: 'المقارنة الشاملة',
    icon: 'grid',
    intro:
      'المقارنة تربط احتياجات المشروع بالمسؤوليات الهندسية. نجاح نموذج بسيط لا يحسم ترحيل الجداول المعقدة أو كلفة الصيانة.',
    blocks: [
      {
        heading: 'القرار الذي نطبّقه من الدراسة',
        paragraphs: [
          'ملحق القرار النهائي يرجّح Spartan لهوية المشروع الخاصة واستخدام Tailwind وامتلاك طبقة العرض. يبدأ الانتقال بوحدة محدودة، ويُعمّم بعد تغطية المكونات الحرجة وتجربة الترقية وتحديد مالك للصيانة.',
          'Material يبقى بديلًا قويًا عندما تكون كلفة الحفاظ على الهوية عبر واجهاته الرسمية أقل من كلفة امتلاك التخصيصات. الارتباط بمسار Angular الرسمي نقطة قوة، وليس عقد دعم خاصًا أو ضمانًا لسلامة كل تخصيص.',
        ],
      },
      {
        heading: 'كيف حافظنا على عدالة التجربة؟',
        list: [
          'النماذج وقواعد التحقق والبيانات الأولية والخدمة والزمن التجريبي متكافئة.',
          'المسارات وسيناريوهات العمل متطابقة. لكل نسخة مخزن محلي منفصل، لذلك لا تتداخل التجارب.',
          'نستعمل مكونات المكتبة فعلًا؛ اختلاف API والطبقة البصرية موثّق.',
          'لا نقارن الأداء بزمن التأخير الاصطناعي. لا توجد هنا دعوى أن إحدى المكتبتين أسرع.',
        ],
      },
    ],
  },
  {
    id: 'signals',
    title: 'Signal Forms من الأساس',
    icon: 'code',
    intro:
      'النموذج Signal واحدة للقيم. form() يبني شجرة حقول typed، و[formField] يربطها بالمكوّن. المكتبة ترسم الحقل؛ Angular يدير حالته والتحقق والإرسال.',
    blocks: [
      {
        heading: 'من القيمة إلى الواجهة',
        code: "import { signal } from '@angular/core';\nimport { form, FormField, required, email } from '@angular/forms/signals';\n\nreadonly model = signal({ name: '', email: '' });\nreadonly profile = form(this.model, p => {\n  required(p.name, { message: 'أدخل الاسم.' });\n  email(p.email, { message: 'البريد غير صحيح.' });\n});\n\n// Template (import FormField in the component)\n<input [formField]=\"profile.name\" />\n\n// Programmatic change updates the UI automatically\nthis.model.update(v => ({ ...v, name: 'نور السمان' }));",
        file: 'الفكرة الأساسية',
      },
      {
        heading: 'كيف نربط حقول هذه المكتبة؟',
        code: '<hlm-field>\n  <label hlmFieldLabel for="email">البريد الإلكتروني</label>\n  <input hlmInput id="email" type="email"\n    [formField]="loginForm.email" />\n  <app-field-errors [field]="loginForm.email" />\n</hlm-field>',
        file: 'src/app/features/login.html',
      },
      {
        heading: 'الحالات التي تقرأها',
        list: [
          'field().value(): قيمة الحقل الحالية. model() يعرض كامل النموذج.',
          'field().valid() وinvalid(): نتيجة قواعد التحقق. pending(): تحقق غير متزامن جارٍ، عند استخدامه.',
          'touched(): انتهى تفاعل المستخدم مع الحقل. نعرض الأخطاء بعده أو بعد الإرسال.',
          'dirty(): تغيرت القيمة من الواجهة. تغيير model برمجيًا لا يعادل تفاعل المستخدم.',
          'form().submitting(): إجراء الحفظ يعمل. نعطّل زر الإرسال، وsubmit يمنع التنفيذ المتزامن أيضًا.',
          'form().reset(values): يضبط القيم ويعيد pristine وuntouched، بخلاف model.set() الذي يغيّر القيم فقط.',
        ],
      },
      {
        heading: 'تحقق شرطي فعلي',
        code: "validate(p.email, ({ value, valueOf }) =>\n  valueOf(p.notify) && !value()\n    ? { kind: 'required', message: 'البريد مطلوب عند تفعيل الإشعارات.' }\n    : null\n);\n\n// Disable the whole tree, including custom controls\ndisabled(p, () => this.locked());",
        file: 'src/app/features/lab.ts',
        link: '/lab',
        linkLabel: 'جرّب القيم وحالات النموذج مباشرة',
      },
      {
        heading: 'ما الذي نتجنبه؟',
        list: [
          'لا نستخدم FormGroup أو ngModel لإدارة النموذج نفسه بالتوازي.',
          'لا نضيف effect لنسخ كل قيمة من حقل إلى آخر عندما يكفي model أو computed.',
          'لا نستبدل كل Reactive Forms الموجودة في النظام دفعة واحدة. هذا المثال جديد ومقصود لـSignal Forms.',
          'لا نخلط اسم Field القديم في أمثلة إصدارات سابقة مع FormField الموجود في النسخة المثبتة.',
        ],
      },
    ],
  },
  {
    id: 'submission',
    title: 'الإرسال والأخطاء والحفظ',
    icon: 'check',
    intro:
      'حفظ صحيح يشمل التحقق، منع التكرار، أخطاء الخادم، بقاء القيم، وإمكانية إعادة المحاولة. هذه مسؤوليات تطبيق وليست مجرد شكل حقل.',
    blocks: [
      {
        heading: 'المسار الكامل',
        list: [
          'حدث submit يمنع إرسال HTML الافتراضي.',
          'submit(recordForm, { action }) يلمس الحقول ويتحقق منها قبل تشغيل action.',
          'الخدمة تتحقق من الجلسة والرقم المرجعي ثم تحفظ نسخة جديدة في localStorage.',
          'أثناء الطلب يظهر submitting وتتعطل الأزرار. عند الفشل لا نعيد ضبط النموذج.',
          'إذا كان الرقم مكررًا، نعيد ValidationError مع fieldTree: recordForm.reference.',
          'عند النجاح يُضاف حدث إلى سجل النشاط وتعود الواجهة إلى السجل.',
        ],
      },
      {
        heading: 'الحفظ كما نطبّقه',
        code: "await submit(this.recordForm, {\n  action: async () => {\n    try {\n      await this.api.save(this.model(), this.id ?? undefined);\n      this.saved.set(true);\n      await this.router.navigateByUrl('/transactions');\n      return undefined;\n    } catch (error) {\n      const e = error as ApiError;\n      this.error.set(e.message);\n      return {\n        fieldTree: e.field === 'reference'\n          ? this.recordForm.reference : this.recordForm,\n        kind: 'server', message: e.message\n      };\n    }\n  }\n});",
        file: 'src/app/features/editor.ts',
      },
      {
        heading: 'جرّب ثلاثة أنواع من الخطأ',
        list: [
          'تحقق محلي: احذف العنوان وأرسل. لا يبدأ الحفظ، وتظهر رسالة الحقل وملخص الأخطاء.',
          'خطأ خادم على حقل: أدخل DW-2026-1064 لرقم معاملة جديدة.',
          'فشل عام: فعّل فشل الكتابة من الإعدادات مرة واحدة، ثم احفظ. أعد المحاولة بدون فقد القيم.',
        ],
      },
      {
        heading: 'FormRoot: الإرسال التصريحي في المختبر',
        paragraphs: [
          'المختبر يستخدم FormRoot الفعلية من Angular 22. نعرّف action ضمن خيارات form، ويربط [formRoot] حدث الإرسال ومنع سلوك المتصفح وبدء التحقق. المحرر والدخول يعرضان الطريقة الصريحة باستخدام submit. لا نربط الطريقتين على النموذج نفسه.',
        ],
        code: 'import { form, FormRoot, FormField } from \'@angular/forms/signals\';\n\nreadonly profile = form(this.model, schema, {\n  submission: { action: async () => {\n    await this.api.save(this.model());\n    return undefined;\n  } }\n});\n\n// imports: [FormRoot, FormField]\n<form [formRoot]="profile">\n  <input [formField]="profile.name" />\n  <button type="submit">حفظ</button>\n</form>',
        file: 'src/app/features/lab.ts / lab.html',
      },
      {
        heading: 'المغادرة أثناء التحرير',
        paragraphs: [
          'CanDeactivate يسأل قبل ترك نموذج dirty. beforeunload يطلب حماية المتصفح عند الإغلاق. بعد نجاح الحفظ لا يظهر التأكيد. هذه الحماية لا تخزّن مسودة تلقائيًا.',
        ],
      },
    ],
  },
  {
    id: 'custom',
    title: 'إنشاء حقل مخصص',
    icon: 'plus',
    intro:
      'حقل الأولوية مثال صغير ومكتمل على FormValueControl. نفس العقد يعمل في Material وSpartan؛ المكوّن يرسم نفسه ويُزامن القيمة والحالة مع Angular.',
    blocks: [
      {
        heading: 'ابدأ بالمكوّن',
        code: 'npx ng generate component shared/my-control --standalone\n\n# Then implement FormValueControl<T> and import FormField in the parent.',
        file: 'Terminal',
      },
      {
        heading: 'العقد المستخدم فعليًا',
        code: "import { ChangeDetectionStrategy, Component, ElementRef, inject, input, model, output } from '@angular/core';\nimport { FormValueControl } from '@angular/forms/signals';\nimport { Priority, PRIORITY_LABELS } from '../core/models';\nimport { UI } from './ui';\n@Component({ selector: 'app-priority', imports: [UI], changeDetection: ChangeDetectionStrategy.OnPush,\n  template: `<div class=\"priority-options\" role=\"radiogroup\" aria-label=\"أولوية المعاملة\" (focusout)=\"onBlur($event)\">\n    @for (option of options; track option) { <button hlmBtn variant=\"outline\" type=\"button\" role=\"radio\" [attr.aria-checked]=\"value() === option\" [class.selected]=\"value() === option\" [disabled]=\"disabled()\" [attr.tabindex]=\"value() === option ? 0 : -1\" (keydown)=\"onKey($event, option)\" (click)=\"value.set(option)\">{{ labels[option] }}</button> }\n  </div>` })\nexport class PriorityControl implements FormValueControl<Priority> {\n  readonly value = model<Priority>('normal'); readonly disabled = input(false); readonly touch = output<void>();\n  readonly options: Priority[] = ['normal', 'urgent', 'critical']; readonly labels = PRIORITY_LABELS;\n  private readonly element: ElementRef<HTMLElement> = inject(ElementRef);\n  onBlur(event: FocusEvent): void { if (!this.element.nativeElement.contains(event.relatedTarget as Node)) this.touch.emit(); }\n  onKey(event: KeyboardEvent, option: Priority): void {\n    if (!['ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown', 'Home', 'End'].includes(event.key)) return;\n    event.preventDefault();\n    const index = this.options.indexOf(option);\n    const next = event.key === 'Home' ? 0 : event.key === 'End' ? 2 : (index + (event.key === 'ArrowLeft' || event.key === 'ArrowDown' ? 1 : 2)) % 3;\n    this.value.set(this.options[next]); this.element.nativeElement.querySelectorAll('button')[next]?.focus();\n  }\n  focus(options?: FocusOptions): void { this.element.nativeElement.querySelector<HTMLButtonElement>('[tabindex=\"0\"]')?.focus(options); }\n}\n",
        file: 'src/app/shared/priority-control.ts',
      },
      {
        heading: 'لماذا هذه الأجزاء؟',
        list: [
          'value = model<Priority>(): العقد الإلزامي لمزامنة القيمة بالاتجاهين.',
          'disabled = input(false): يستقبل التعطيل من شجرة النموذج، ولا يكتفي بتغيير اللون.',
          'touch = output<void>(): يعلن انتهاء التفاعل عندما يخرج التركيز من المجموعة كاملة.',
          'focus(): ينقل التركيز للحقل المناسب عند حاجة Angular لذلك.',
          'role=radiogroup وrole=radio وaria-checked والتنقل بالأسهم تحافظ على دلالة مجموعة خيارات حصرية.',
        ],
      },
      {
        heading: 'اربطه بالنموذج',
        code: '<app-priority [formField]="recordForm.priority" />\n\n// Parent component imports: [FormField, PriorityControl]\n// Form model: priority: Priority = \'normal\'',
        file: 'src/app/features/editor.html',
      },
      {
        heading: 'متى تحتاج CVA؟',
        paragraphs: [
          'التحكم الجديد هنا يطبق FormValueControl مباشرة. مكونات المكتبات قد تعتمد ControlValueAccessor أو تكاملًا داخليًا مع Signal Forms. لا نفترض أن وجود signal داخل مكوّن يعني أنه صالح تلقائيًا كحقل؛ نختبر القيمة وdisabled وtouched والتحميل الأولي لكل نوع مركب.',
        ],
      },
    ],
  },
  {
    id: 'architecture',
    title: 'المعمارية ومسؤولية كل طبقة',
    icon: 'building',
    intro:
      'المشروعان مستقلان ويمكن تشغيل أحدهما وحده. تشابه طبقة الأعمال مقصود للمقارنة، بينما تبقى مكونات العرض وAPI المكتبة واضحة.',
    blocks: [
      {
        heading: 'خريطة الملفات',
        code: 'src/app/\n  core/\n    models.ts       # Typed domain models and labels\n    seed.ts         # Deterministic fictional records\n    demo-api.ts     # Async data contract and mutations\n    auth.ts         # Demo session and route guards\n    storage.ts      # Browser-safe storage with memory fallback\n    theme.ts        # Organization tokens on document root\n    variant.ts      # Library identity and comparison URLs\n  shared/\n    ui.ts           # Actual library imports\n    record-table.*  # Library-specific table rendering\n    dialogs.ts      # Native dialog API behind an app contract\n    agency-control.ts / departments-control.ts\n    priority-control.ts / field-errors.ts / notifications.ts\n  features/\n    shell.* / login.* / dashboard.* / transactions.*\n    editor.* / activity.ts / settings.*\n    guide.* / guide-data.ts / lab.*\n  ui/               # Spartan only: locally owned Helm source',
        file: 'بنية المشروع',
      },
      {
        heading: 'اتجاه تدفق البيانات',
        code: 'User input\n  -> FormField\n  -> typed model signal\n  -> submit + validation\n  -> DemoApi (async boundary)\n  -> records signal + storage + audit\n  -> resource / computed\n  -> table and dashboard',
        file: 'Data flow',
      },
      {
        heading: 'لماذا لا نغلّف كل شيء؟',
        paragraphs: [
          'DialogService يثبّت قرار التطبيق الخاص بالتأكيد والتفاصيل، وRecordTable يثبّت عقد السجل. الحقول العادية تستخدم المكتبة مباشرة. shared/ui.ts يجمع imports فقط وليس مكتبة مكونات وهمية.',
          'ترحيل الواجهة لا يصبح مجانيًا بهذه الطبقات؛ يبقى سلوك الجداول والحوارات والحقول المركبة مرتبطًا بالمكتبة، وتحتاج الميزات إلى جرد واختبار.',
        ],
      },
      {
        heading: 'Zoneless وSSR',
        paragraphs: [
          'التطبيق يوفّر provideZonelessChangeDetection صراحة. الحالات Signals والطلبات resource، لذلك لا نعتمد على Zone.js لتحديث الشاشة.',
          'حافظنا على هيكل SSR الأصلي، لكن المسارات تستخدم RenderMode.Client لأن الجلسة والبيانات محلية للمتصفح. لا ندّعي تقديم محتوى معاملات من خادم SSR.',
        ],
      },
    ],
  },
  {
    id: 'components',
    title: 'المكونات: أنشئها واستخدمها',
    icon: 'grid',
    intro: 'كيف تُنشئ زرًا، حقلًا، قائمة، وحوارًا في Spartan UI، وأين تجد التنفيذ المقابل في المشروع.',
    blocks: [
      {
        heading: 'التثبيت وإضافة مكوّن',
        code: 'npm install @spartan-ng/brain@1.11.2 @angular/cdk@22.3.2\n\n# Official CLI option for future components:\nnpm install -D @spartan-ng/cli@1.11.2\nnpx ng g @spartan-ng/cli:ui button\nnpx ng g @spartan-ng/cli:ui dialog\n\n# App components:\nnpx ng generate component features/example --standalone',
        file: 'Terminal',
      },
      {
        heading: 'ما تم في هذه النسخة؟',
        paragraphs: [
          'Brain مثبتة كحزمة npm، و72 ملف Helm محلي من قوالب الحزمة الرسمية @spartan-ng/cli 1.11.2 بأسلوب Nova. تم توسيع أصناف Nova وربط importAlias عبر tsconfig. راجع HELM-PROVENANCE.json وملف MIT-LICENSE.',
          'استخدمنا طريق النسخ اليدوي المدعوم بدل تثبيت سلسلة أدوات Nx الكبيرة داخل مشروع Angular CLI. components.json يصف المسار src/app/ui، والسكربت scripts/import-helm.py يسجّل طريقة الاستخراج.',
          'النسخة المحلية تحفظ الكود المرئي، لكن Brain وCDK ما زالا اعتماديتين خارجيتين. لا تستخدم إعادة التوليد فوق Helm المعدّل بدون مراجعة الفرق.',
        ],
      },
      {
        heading: 'زر ومحتوى',
        code: 'import { HlmButtonImports } from \'@spartan-ng/helm/button\';\n\n// imports: [HlmButtonImports]\n<button hlmBtn type="button">حفظ</button>\n<button hlmBtn variant="outline" type="button">إلغاء</button>',
        file: 'Standalone component',
      },
      {
        heading: 'حوار تأكيد من أي صفحة',
        code: "private readonly dialogs = inject(DialogService);\n\nconst confirmed = await this.dialogs.confirm({\n  title: 'حذف هذه المعاملة؟',\n  description: 'سيُسجّل الحذف في سجل النشاط.',\n  confirm: 'تأكيد الحذف', danger: true\n});\nif (!confirmed) return;\nawait this.api.delete([record.id]);",
        file: 'src/app/shared/dialogs.ts',
      },
      {
        heading: 'قائمة إجراءات الصف',
        code: '<button hlmBtn variant="ghost" [hlmDropdownMenuTrigger]="menu">إجراءات</button>\n<ng-template #menu>\n  <div hlmDropdownMenu>\n    <button hlmDropdownMenuItem (click)="showDetails()">عرض التفاصيل</button>\n  </div>\n</ng-template>',
        file: 'src/app/shared/record-table.html',
      },
    ],
  },
  {
    id: 'tables',
    title: 'الجداول والبيانات والاختيار',
    icon: 'file',
    intro:
      'الجدول لا يحمّل كامل بيانات إنتاجية إلى المتصفح. هنا نحاكي عقد خدمة ببحث وفرز وصفحات؛ مصدر البيانات المحلي مجرد بديل تعليمي يمكن استبداله.',
    blocks: [
      {
        heading: 'من يملك ماذا؟',
        paragraphs: [
          'TanStack Table ينشئ نموذج الصفوف والأعمدة، وHelm يرسم table/th/td. manualSorting وmanualFiltering وmanualPagination تجعل خدمة البيانات مسؤولة عن النتيجة، بدل تطبيق الفرز مرتين.',
        ],
      },
      {
        heading: 'عقد Query المشترك',
        code: "interface Query {\n  search: string; status: string; agency: string;\n  sort: string; direction: 'asc' | 'desc';\n  page: number; size: number;\n}\ninterface PageResult { items: CaseRecord[]; total: number; }\n\nresource({\n  params: () => ({ q: this.query(), version: this.api.records() }),\n  loader: ({ params, abortSignal }) => this.api.list(params.q, abortSignal)\n});",
        file: 'src/app/features/transactions.ts',
      },
      {
        heading: 'تفاصيل سلوك هذه النسخة',
        list: [
          'البحث مؤجل 300ms. تغيير الفلتر أو حجم الصفحة يعيد الصفحة إلى الأولى.',
          'resource يلغي الطلب السابق عبر AbortSignal؛ خدمة المحاكاة تحترمه.',
          'IDs ثابتة للتحديد. الانتقال إلى صفحة أخرى لا يستبدل العناصر المحددة.',
          'تحديد الكل يعني الصفحة المعروضة فقط. الحذف الجماعي يشرح أنه يشمل التحديد عبر الصفحات.',
          'بعد الحذف تُصحَّح الصفحة إن أصبحت خارج النطاق. CSV يصدّر المحدد، أو نتائج الفلاتر عند عدم وجود تحديد.',
          'التحميل والخطأ والنتيجة الفارغة حالات منفصلة، مع زر إعادة المحاولة.',
        ],
      },
      {
        heading: 'تنفيذ الجدول لهذه المكتبة',
        code: "import { ChangeDetectionStrategy, Component, computed, input, output } from '@angular/core';\nimport { DatePipe } from '@angular/common'; import { RouterLink } from '@angular/router';\nimport { createAngularTable, getCoreRowModel, ColumnDef } from '@tanstack/angular-table';\nimport { HlmTableImports } from '@spartan-ng/helm/table';\nimport { CaseRecord, PRIORITY_LABELS } from '../core/models';\nimport { UI } from './ui'; import { Icon } from './icon'; import { StatusBadge } from './status';\n@Component({ selector: 'app-record-table', imports: [UI, Icon, StatusBadge, DatePipe, RouterLink, HlmTableImports], changeDetection: ChangeDetectionStrategy.OnPush, templateUrl: './record-table.html' })\nexport class RecordTable { \n  readonly rows = input<CaseRecord[]>([]); readonly selected = input<string[]>([]); readonly showSelection = input(true);\n  readonly compact = input(false); readonly canDelete = input(false); readonly busy = input(false); readonly sort = input('createdAt'); readonly direction = input<'asc' | 'desc'>('desc');\n  readonly toggle = output<string>(); readonly selectPage = output<void>(); readonly details = output<CaseRecord>(); readonly remove = output<CaseRecord>(); readonly sortChange = output<{active: string; direction: string}>();\n  readonly allSelected = computed(() => this.rows().length > 0 && this.rows().every(r => this.selected().includes(r.id)));\n  readonly someSelected = computed(() => this.rows().some(r => this.selected().includes(r.id)) && !this.allSelected());\n  readonly priorities = PRIORITY_LABELS;\n  priorityLabel(priority: keyof typeof PRIORITY_LABELS): string { return PRIORITY_LABELS[priority]; }\n\n  readonly columns = computed<ColumnDef<CaseRecord>[]>(() => [...(this.showSelection() ? [{id:'selection'}] : []), {accessorKey:'reference'}, {accessorKey:'agency'}, ...(this.compact() ? [] : [{accessorKey:'applicant'},{accessorKey:'priority'},{accessorKey:'dueDate'}]), {accessorKey:'status'}, {id:'actions'}]);\n  readonly table = createAngularTable(() => ({ data: this.rows(), columns: this.columns(), getCoreRowModel: getCoreRowModel(), getRowId: row => row.id, manualSorting: true, manualPagination: true, manualFiltering: true, state: { sorting: [{ id: this.sort(), desc: this.direction()==='desc' }] } }));\n  readonly headings: Record<string,string> = { reference:'المعاملة', agency:'الجهة', applicant:'مقدّم الطلب', priority:'الأولوية', dueDate:'الاستحقاق', status:'الحالة' };\n  changeSort(id: string): void { this.sortChange.emit({ active:id, direction: this.sort() === id && this.direction() === 'asc' ? 'desc' : 'asc' }); }\n}\n",
        file: 'src/app/shared/record-table.ts',
      },
      {
        heading: 'ما الذي لم نحسمه عن PrimeNG؟',
        list: [
          'لا يثبت هذا النموذج تكافؤ كل ميزات p-table.',
          'الأعمدة المثبتة، التوسعة المتداخلة، التجميع، tree tables، تحرير الخلايا، إعادة الترتيب وvirtual scrolling تحتاج جردًا حسب النظام الحقيقي.',
          'للاختبار الواقعي استخدم نفس API وعدد صفوف فعلي ونفس الصلاحيات في النسختين.',
          'ليست هناك نتيجة benchmark أو قياس ذاكرة أو اعتماد وصول شامل لمجرد نجاح هذا الجدول.',
        ],
      },
    ],
  },
  {
    id: 'theme',
    title: 'هوية الجهة والثيم أثناء التشغيل',
    icon: 'sun',
    intro:
      'عقد ألوان التطبيق مستقل عن المكتبة. ThemeService يضع المتغيرات على documentElement لتصل أيضًا إلى حاويات overlays خارج شجرة المكوّن.',
    blocks: [
      {
        heading: 'خريطة الثيم',
        code: "Backend settings (production)\n  -> validate theme configuration\n  -> ThemeService\n  -> --app-primary / --app-on-primary / --app-primary-soft\n  -> library semantic tokens\n  -> fields, buttons, dialogs, menus\n\n// Applied on <html>, not on an individual page:\nroot.style.setProperty('--app-primary', config.color);\nroot.classList.toggle('dark', this.dark());",
        file: 'src/app/core/theme.ts',
      },
      {
        heading: 'ربط المكتبة',
        code: ':root {\n  --primary: var(--app-primary);\n  --primary-foreground: var(--app-on-primary);\n  --ring: var(--app-primary);\n  --accent: var(--app-primary-soft);\n}\n\n// Tailwind utilities read semantic CSS variables.\n// Brain preset and local Helm styles use these roles.',
        file: 'src/styles.css',
      },
      {
        heading: 'ما الذي تختبره؟',
        list: [
          'اختر هوية من الإعدادات، ثم افتح الحوار من الصفحة نفسها.',
          'افحص النص فوق اللون الأساسي، الخطأ، مؤشر التركيز، الحدود والأسطح.',
          'جرّب الوضع الداكن ثم انتقل بين الصفحات وأعد تحميل التطبيق.',
          'ألواننا الثلاثة محددة مسبقًا مع أزواج نصوص. قبول لون Backend عشوائي يتطلب تحقق تباين وتوليد أدوار أكثر من لون واحد.',
        ],
      },
      {
        heading: 'حدود التخصيص',
        paragraphs: [
          'متغيرات الثيم تغيّر الهوية، وتعديل Helm يغيّر بنية العرض والأصناف. دوّن كل تعديل محلي حتى لا تضيع إصلاحات المصدر عند التحديث.',
        ],
        link: '/settings',
        linkLabel: 'جرّب تغيير الثيم داخل لوحة التحكم',
      },
    ],
  },
  {
    id: 'auth',
    title: 'الدخول والصلاحيات وBackend',
    icon: 'lock',
    intro:
      'الدخول هنا محاكاة تعليمية يمكن قراءتها كاملة. حماية بيانات حقيقية تحتاج Backend يطبّق المصادقة والتفويض والتدقيق على كل طلب.',
    blocks: [
      {
        heading: 'سلوك الدخول الحالي',
        list: [
          'AuthService يتحقق من حسابين وكلمة مرور معلنين للتجربة بعد تأخير 650ms.',
          'الجلسة تحفظ هوية ودورًا في localStorage تحت مفتاح خاص بالمكتبة، ولا تحفظ كلمة المرور.',
          'authGuard يحوّل المسارات المحمية إلى /login مع returnUrl داخلي.',
          'الحذف وإعادة البيانات يتحققان من الدور في الخدمة أيضًا، وليس بإخفاء الزر وحده.',
          'localStorage قابل للتعديل من المستخدم. لا يُعتبر هذا تفويضًا آمنًا ولا يُستخدم في الإنتاج.',
        ],
      },
      {
        heading: 'استبدال DemoApi بخادم حقيقي',
        code: 'POST   /api/auth/login\nPOST   /api/auth/logout\nGET    /api/me\nGET    /api/transactions?search=&status=&agency=&page=&size=&sort=\nPOST   /api/transactions\nGET    /api/transactions/:id\nPATCH  /api/transactions/:id\nDELETE /api/transactions/:id\nGET    /api/agencies?search=\nGET    /api/theme\nGET    /api/audit',
        file: 'عقد Backend مقترح، غير منفّذ',
      },
      {
        heading: 'قواعد التكامل',
        list: [
          'استعمل HttpClient مع عقود typed وتحقق من الاستجابات وأخطاء 400/409 للحقول.',
          'نفّذ الصلاحيات على الخادم، وحدد سياسة جلسات آمنة وCSRF حسب بنية النشر.',
          'استعمل تعارض نسخ/ETag لتجنب أن يكتب موظف فوق تعديل موظف آخر.',
          'أضف idempotency للحفظ الحساس، وحدود الصفحات، وتصفية أعمدة الفرز المسموحة.',
          'سجل التدقيق على الخادم، وأزل البيانات الشخصية غير اللازمة من السجلات.',
          'أبقِ عقود Backend وألوان التطبيق مستقلة عن أسماء Material أو Spartan.',
        ],
      },
    ],
  },
  {
    id: 'rtl',
    title: 'العربية والوصول وLayouts',
    icon: 'building',
    intro:
      'Layout مشترك: قائمة جانبية على اليمين، شريط علوي، منطقة عمل، ودليل مستقل. اتجاه الصفحة والنوافذ مضبوط، والألوان ليست الوسيلة الوحيدة لفهم الحالة.',
    blocks: [
      {
        heading: 'قواعد التنفيذ',
        list: [
          'lang=ar وdir=rtl على html. خصائص CSS منطقية مثل padding-inline وborder-inline.',
          'الأرقام المرجعية والبريد ومقاطع الكود باتجاه LTR داخل النص العربي.',
          'أزرار أيقونات لها أسماء، والحقول مرتبطة بعناوين ورسائل أخطاء.',
          'الحوارات تعتمد CDK في المكتبتين لحصر التركيز واستعادته؛ زر الإلغاء يستقبل التركيز أولًا في التأكيد المدمر.',
          'قائمة الموبايل لها زر واضح وخلفية إغلاق، والجدول يمرر أفقيًا داخل حاويته فقط.',
          'ألوان الحالات مصحوبة بنص. الوضع الداكن يغير ألوان النصوص والأسطح.',
        ],
      },
      {
        heading: 'اختبار يدوي مقترح',
        list: [
          'افتح قائمة الإجراءات بـEnter، تحرك بالأسهم، وأغلق بـEscape.',
          'افتح Dialog من زر معروف، تنقل بـTab وShift+Tab، ثم أغلقه وتحقق من عودة التركيز.',
          'اختبر combobox الجهات بالأسهم وEnter وEscape بدون فأرة.',
          'في الأولوية، استخدم الأسهم وHome وEnd لاختيار القيمة.',
          'اختبر تكبير 200%، عرض 390px، وحالة reduced motion.',
          'افحص قارئ شاشة فعليًا قبل اعتماد مؤسسي؛ وجود مكونات وصول لا يعني شهادة وصول للتطبيق كله.',
        ],
      },
    ],
  },
  {
    id: 'maintenance',
    title: 'التحديث وملكية الكود',
    icon: 'refresh',
    intro:
      'المقارنة تشمل كلفة عدة ترقيات والتسليم لفريق جديد. سياسة الدعم تتغير؛ راجع المصدر وpeerDependencies عند كل ترقية.',
    blocks: [
      {
        heading: 'خطة هذه المكتبة',
        paragraphs: [
          'Brain 1.11.2 تقبل Angular من 21 حتى ما قبل 23 وفق peerDependencies للحزمة المثبتة. هذه حدود النسخة الحالية، وليست وعدًا لإصدارات مستقبلية.',
          'تحديث Brain مستقل عن مراجعة Helm المحلية. سجّل مصدر القالب وتعديلاته، وقارن upstream قبل الدمج. HELM-PROVENANCE.json نقطة البداية.',
          'السياسة المنشورة تدعم آخر إصدارين رئيسيين من Angular؛ راجعها وقت القرار. عند تأخر التوافق نقيّم البقاء المؤقت على نسخة مدعومة أو إصلاحًا محدودًا أو إعادة تقييم البديل.',
        ],
      },
      {
        heading: 'خطوات آمنة قابلة للتكرار',
        list: [
          'أنشئ فرع تجربة وقفلًا واضحًا للنسخ الحالية؛ سجّل node وnpm وng version.',
          'حدّث ضمن نطاق مدعوم، واقرأ changelog وpeerDependencies قبل تثبيت النسخ.',
          'شغّل build والاختبارات، ثم نفس سيناريو المعاملة والجدول والثيم والـRTL.',
          'سجّل وقت الإصلاح والملفات المعدّلة وأي تعديل يدوي على Helm.',
          'لا تعمّم قبل تعيين مالك صيانة وبديل له وتوثيق قرار الاستمرار.',
        ],
      },
      {
        heading: 'أوامر بداية المراجعة',
        code: 'npx ng version\nnpm ls @angular/core @angular/cdk @spartan-ng/brain\nnpm outdated\n\n# After installing the official CLI, on an upgrade branch:\nnpx ng g @spartan-ng/cli:healthcheck\n\n# Review upstream Helm changes before replacing local files.\nnpm test -- --watch=false\nnpm run build',
        file: 'أوامر مراجعة، لا تنفّذ ترقية تلقائية',
      },
      {
        heading: 'تجربة الترقية ليست ادعاءً',
        paragraphs: [
          'لم نختلق نتيجة ترقية بين نسختين رئيسيتين. تشغيل البناء والاختبارات على النسخ المثبتة يثبت هذا النطاق فقط. وثّق تجربة ترقية فعلية منفصلة قبل قرار الترحيل المؤسسي.',
        ],
      },
    ],
  },
  {
    id: 'migration',
    title: 'خطة ترحيل PrimeNG',
    icon: 'file',
    intro:
      'نبدأ بوحدة واحدة تمثل المخاطر الحقيقية. القرارات تتبع ميزات النظام الفعلية، وليس عدد المكونات في معرض المكتبة.',
    blocks: [
      {
        heading: 'الجرد قبل الشروع',
        list: [
          'اقرأ package.json وlockfile واستخرج نسخ Angular وPrimeNG وTailwind الفعلية.',
          'ابحث عن p-table وp-dialog وp-select وp-datepicker وحقول CVA المخصصة.',
          'سجل ميزات كل جدول: تثبيت وتوسعة وتحرير وتجميع وتحديد وحفظ تفضيلات وتصدير.',
          'سجل عقود النماذج والأخطاء القادمة من الخادم وقيم التعديل والتعطيل.',
          'راجع متطلبات العربية والتاريخ والتقويم والصلاحيات والمراسلات السرية.',
        ],
      },
      {
        heading: 'الوحدة الأولى',
        list: [
          'شاشة جدول مع الميزات الأكثر استخدامًا فعلًا، مرتبطة بـAPI الحقيقي نفسه في النموذجين.',
          'إضافة وتعديل مع بحث جهات حقيقي واختيار متعدد وقيم أولية.',
          'حوار وقائمة من داخل الحوار، مع فحص اتجاه التركيز والثيم.',
          'تجربة تحديث Brain أو Material، ودمج Helm المعدّلة عند وجودها.',
        ],
      },
      {
        heading: 'بوابة التعميم',
        list: [
          'تغطية الميزات الحرجة مثبتة بخطوات قابلة لإعادة التجربة.',
          'هوية الجهة مطابقة وسلوك الحقول والقوائم والتواريخ موثق.',
          'الترقية قابلة للصيانة ضمن قدرات الفريق ومالكها معيّن بالاسم.',
          'زمن التنفيذ والصيانة مسجل، بدون افتراض أرقام موفرة مسبقًا.',
          'إن بقيت فجوات حرجة، نقارن Material أو الاحتفاظ بمكونات PrimeNG المطلوبة قبل التوسع.',
        ],
      },
    ],
  },
  {
    id: 'sources',
    title: 'المصادر وحدود النتيجة',
    icon: 'book',
    intro:
      'راجع الوثائق الرسمية مع الكود المثبت. هذه التجربة تطبّق الدراسة على مشروعين ابتدائيين؛ لا تُعد فحصًا للنظام الحكومي الأصلي أو ترحيلًا له.',
    blocks: [
      {
        heading: 'مصدر المتطلبات',
        paragraphs: [
          'الدراسة التي قدمها المستخدم: angular-material-spartan-final-decision-ar.pdf، 14 صفحة، بتاريخ 1 كانون الأول 2026. الصفحات 1–10 مقارنة، والصفحات 11–14 ملحق القرار النهائي.',
          'الملحق يرجّح Spartan ويشترط التجربة الحرجة والصيانة والترقية قبل التعميم. المشروعان هنا نموذج مقارنة، لا دليلًا على تغطية كامل النظام الأصلي.',
        ],
      },
      {
        heading: 'ما نثبته وما يبقى مفتوحًا',
        list: [
          'النسخ المثبتة، ملفات المصدر، نتائج build والاختبارات تُوثّق في تقرير التحقق.',
          'محاكاة زمن الخدمة ليست benchmark. البيانات محلية ومتخيلة ولا تمثل حجم أو أمان بيئة الإنتاج.',
          'لا توجد تكاملات Backend أو بريد أو هويات مؤسسية أو اختبار اختراق.',
          'التقويم المستخدم حقل تاريخ ISO أصلي؛ لا يدّعي دعم تقويم هجري أو سلوك PrimeNG DatePicker كاملًا.',
          'اختبارات لوحة المفاتيح وRTL المختارة لا تعادل تدقيق WCAG مؤسسيًا شاملًا.',
          'لا نفتي بأهلية رخصة PrimeNG لجهة أو متعاقد؛ هذا قرار عقدي مستقل.',
        ],
      },
    ],
  },
];
export const COMPARISON = [
  {
    topic: 'ملكية الشكل',
    material: 'حزمة جاهزة، تخصيص عبر الثيم وواجهات المكتبة.',
    spartan: 'Helm محلية قابلة للتعديل؛ Brain حزمة للسلوك.',
    evidence: 'مجلد ui في Spartan مقابل استيراد حزم Material.',
  },
  {
    topic: 'Signal Forms',
    material: 'FormField مع الحقول والحالات. حقل مخصص بعقد FormValueControl.',
    spartan: 'نفس Signal Forms؛ Helm وBrain يرسمان عناصر التحكم.',
    evidence: 'الدخول، المحرر، الإعدادات، والمختبر في النسختين.',
  },
  {
    topic: 'الدعم والتحديث',
    material: 'يرتبط بمسار Angular الرسمي وتوافق الحزم.',
    spartan: 'سياسة المشروع وpeerDependencies + مراجعة Helm محليًا.',
    evidence: 'lockfile وHELM-PROVENANCE وخطة تجربة الترقية.',
  },
  {
    topic: 'الألوان وقت التشغيل',
    material: 'ربط أدوار --mat-sys بهوية التطبيق.',
    spartan: 'ربط --primary و--ring و--accent بمتغيرات التطبيق.',
    evidence: '3 هويات ووضع داكن يشمل الحوار والقائمة.',
  },
  {
    topic: 'الجداول',
    material: 'MatTable + MatSort + حالة صفحات ومرشحات في التطبيق.',
    spartan: 'TanStack row model + HlmTable + نفس حالة الخدمة.',
    evidence: '64 سجلًا، فرز وتصفية وبحث وتحديد عبر الصفحات.',
  },
  {
    topic: 'حوار وقائمة',
    material: 'MatDialog وMatMenu؛ تخصيص في حدود APIs الرسمية.',
    spartan: 'HlmDialogService وHlmDropdownMenu فوق CDK/Brain.',
    evidence: 'تفاصيل، تأكيد حذف، ومنع مغادرة نموذج dirty.',
  },
  {
    topic: 'الحقول المركبة',
    material: 'المكتبة مع عقد التطبيق للحقل المخصص.',
    spartan: 'نفس العقد مع ملكية العرض وأصناف Tailwind.',
    evidence: 'بحث جهات غير متزامن وأقسام متعددة وأولوية.',
  },
  {
    topic: 'RTL والوصول',
    material: 'مكونات CDK مع دمج التطبيق وتسمياته.',
    spartan: 'Brain/CDK مع مراجعة التخصيصات المحلية.',
    evidence: 'حوار، قوائم، combobox، اتجاهات وأسماء حقول.',
  },
  {
    topic: 'الكلفة',
    material: 'قد ترتفع عند الابتعاد كثيرًا عن لغة Material.',
    spartan: 'حرية أكبر مقابل صيانة Helm وقرارات التصميم.',
    evidence: 'لا ندّعي تقدير ساعات أو وفر مالي بدون المشروع الحقيقي.',
  },
  {
    topic: 'Backend والأمان',
    material: 'مسؤولية التطبيق والخادم، مستقلة عن المكتبة.',
    spartan: 'نفس المسؤولية؛ امتلاك Helm لا يعطي أمان خادم.',
    evidence: 'محاكاة محلية معلنة، وعقد Backend موثّق.',
  },
  {
    topic: 'حدود p-table',
    material: 'MatTable لا يساوي p-table تلقائيًا.',
    spartan: 'مثال TanStack لا يغطي كل خيارات PrimeNG تلقائيًا.',
    evidence: 'التثبيت والتجميع والتحرير وvirtualization تحتاج تجربة.',
  },
  {
    topic: 'قرار الدراسة',
    material: 'بديل عند أفضلية الصيانة والكلفة وتقبل الهوية.',
    spartan: 'الخيار المستهدف مع تبنٍّ تدريجي مشروط.',
    evidence: 'بناء الوحدة الحرجة، ترقية حقيقية، ومالك صيانة.',
  },
];
export const SOURCES = [
  {
    title: 'Angular · Signal Forms',
    url: 'https://angular.dev/guide/forms/signals/overview',
    note: 'مفاهيم النموذج وشجرة الحقول.',
  },
  {
    title: 'Angular · Custom controls',
    url: 'https://angular.dev/guide/forms/signals/custom-controls',
    note: 'عقد FormValueControl والتحكم بالقيمة والحالة.',
  },
  {
    title: 'Angular · Submission',
    url: 'https://angular.dev/guide/forms/signals/form-submission',
    note: 'submit وأخطاء الإرسال ومنع التزامن.',
  },
  {
    title: 'Angular · Validation',
    url: 'https://angular.dev/guide/forms/signals/validation',
    note: 'قواعد التحقق والرسائل.',
  },
  {
    title: 'Angular · Releases',
    url: 'https://angular.dev/reference/releases',
    note: 'سياسة الإصدارات والدعم، تُراجع عند الترقية.',
  },
  {
    title: 'Angular Material · Components',
    url: 'https://material.angular.dev/components/categories',
    note: 'واجهات المكونات الرسمية.',
  },
  {
    title: 'Angular Components · Source',
    url: 'https://github.com/angular/components',
    note: 'المصدر والترخيص وتاريخ التغييرات.',
  },
  {
    title: 'Spartan · Installation',
    url: 'https://spartan.ng/documentation/installation',
    note: 'Brain كحزمة وHelm محلية، مع خيار النسخ اليدوي.',
  },
  {
    title: 'Spartan · Signal Forms',
    url: 'https://spartan.ng/forms/signal-forms',
    note: 'أمثلة دمج المكونات مع Angular forms.',
  },
  {
    title: 'Spartan · Version support',
    url: 'https://spartan.ng/documentation/version-support',
    note: 'نافذة دعم الإصدارات، وليست ضمانًا مستقبليًا.',
  },
  {
    title: 'Spartan · Update guide',
    url: 'https://spartan.ng/documentation/update-guide',
    note: 'تحديث Brain ومراجعة Helm.',
  },
  {
    title: 'TanStack · Angular Table',
    url: 'https://tanstack.com/table/latest/docs/framework/angular/angular-table',
    note: 'نموذج الجدول للنسخة المبنية بـSpartan.',
  },
];
