# COMPONENT-INVENTORY — ARIT NET 11

| | |
|---|---|
| เวอร์ชัน | 0.1 (Draft) |
| วันที่ | 2026-12-11 |
| สถานะ | **PROPOSED — เป็น specification เท่านั้น ยังไม่มี component ในรายการนี้ถูกเขียน** (`src/components/site-navigation.tsx` ที่มีอยู่มาจากงานอื่นและไม่ได้อิงเอกสารนี้) |
| อ้างอิง | `COLOR-TOKENS.md`, `TYPOGRAPHY.md`, `SPACING-AND-LAYOUT.md`, `ACCESSIBILITY-STANDARD.md`, `src/styles/tokens.css` |

> Props และ class ในเอกสารนี้เป็นสัญญา (contract) ที่เสนอสำหรับรอบ implement ยังไม่ผ่าน type-check หรือ compile
> ชื่อ utility อิง token ใน `tokens.css` เช่น `bg-primary`, `text-text-muted`, `border-border-control`, `shadow-1`, `text-h3`, `nums-tabular`

---

## 0. ข้อตกลงร่วม

### 0.1 โครงสร้างไฟล์ (ข้อเสนอ)
```
src/components/
  ui/         Button, IconButton, Badge, Card, Input, Select, Checkbox, Radio, FormField,
              Stepper, Dialog, Drawer, Tabs, Breadcrumb, Toast, Alert, Tooltip,
              Pagination, ProgressBar, EmptyState, LoadingSkeleton
  data/       DataTable, SearchFilter, StatCard
  event/      QRPassCard, QRScanner, ScanResultPanel, SponsorBoothCard,
              LuckyDrawWheel, WinnerAnnouncement
  layout/     AdminSidebar, AdminTopbar, PublicHeader, PublicFooter
  brand/      LogoSlot, MotifSlot
```

### 0.2 Presentation เท่านั้น
- Component รับข้อมูลและ callback ผ่าน props **ไม่เรียก API ไม่อ่าน session ไม่ตัดสินสิทธิ์**
- `QRScanner` ส่งข้อความดิบที่อ่านได้ออกทาง `onDetect` การตรวจ token ทำที่ server (FR-QR-02)
- `LuckyDrawWheel` หมุนไปยังผลที่รับมาใน props **ไม่สุ่มเอง** (FR-LD-03)
- ไม่มี component ใดสร้าง QR, ผู้ได้รับรางวัล หรือสถานะการลงทะเบียนขึ้นเอง ข้อมูลจำลองอยู่ใน `src/mocks/` และทุกไฟล์ขึ้นต้นด้วย comment `MOCK DATA — not real event data`

### 0.3 ชนิดร่วม
```ts
export type Size = "sm" | "md" | "lg";
export type Tone = "neutral" | "brand" | "highlight" | "success" | "warning" | "danger" | "info";

/** ทุก component รับ className เพื่อจัดวาง (margin, grid) ไม่ใช่เพื่อเปลี่ยนสี */
export interface BaseProps {
  className?: string;
  id?: string;
}
```

### 0.4 State ร่วมของ control
| State | Style |
|---|---|
| default | ตาม variant |
| hover | เฉพาะอุปกรณ์ที่ hover ได้ (`hover:` ของ Tailwind v4 ใช้ `@media (hover: hover)` อยู่แล้ว) |
| focus-visible | outline 2px `--arit-focus` offset 2px (กำหนดใน `tokens.css` ระดับ base) |
| active / pressed | เข้มขึ้นหนึ่งขั้นตาม `COLOR-TOKENS.md` §6 |
| disabled | `bg-neutral-100 text-neutral-400 cursor-not-allowed`; ใช้ `disabled` จริง ไม่ใช้เพียง class |
| loading | `aria-busy="true"`, คงความกว้างเดิม, ไอคอน `LoaderCircle` หมุน (หยุดเมื่อ reduced motion) |
| invalid | ขอบ 2px `border-danger` + ข้อความ error |

### 0.5 ขนาดมาตรฐาน
| Size | ความสูง | Padding X | Text | ใช้ |
|---|---|---|---|---|
| `sm` | 36px `h-9` | `px-3` | `text-label` | toolbar ตารางใน Admin เท่านั้น |
| `md` | 44px `h-11` | `px-4` | `text-label` | ค่าเริ่มต้น |
| `lg` | 48px `h-12` | `px-6` | `text-body` | CTA, หน้าสแกน |

### 0.6 Brand slots (เพิ่มจากรายการใน brief)
ใช้แทนโลโก้และ pattern จนกว่าจะได้ไฟล์ทางการ (`BRAND-GUIDELINES.md` §2.1, §5.1) ไม่วาดเลียนแบบ

```ts
export interface LogoSlotProps extends BaseProps {
  /** id จาก logoAssets ใน src/config/brand.ts */
  assetId: "lockup-horizontal-on-light" | "lockup-horizontal-on-dark";
  width: number; // px, ≥ 160
}
// เมื่อ asset.src === null: กรอบเส้นประ อัตราส่วน 1.6:1 ข้อความ "ARIT NET 11 — logo placeholder"
// เมื่อมี src: <Image src alt={asset.alt} />

export interface MotifSlotProps extends BaseProps {
  placement: "hero-left" | "hero-right" | "divider" | "pass-header" | "stage-left" | "stage-right";
  /** แสดงป้าย placeholder เฉพาะใน preview */
  showPlaceholderLabel?: boolean;
}
// aria-hidden="true" เสมอ; ไม่มีไฟล์ = พื้นที่ว่าง
```

---

## 1. Actions

### 1.1 Button
| หัวข้อ | รายละเอียด |
|---|---|
| Purpose | สั่งการกระทำ ใช้ `<a>` (ผ่าน `asChild`/`href`) เมื่อเป็นการนำทาง |
| Variants | `primary`, `accent` (1 ปุ่มต่อ viewport), `secondary`, `ghost`, `danger` |
| Sizes | `sm`, `md`, `lg`; `fullWidth` |
| States | default, hover, focus-visible, pressed, disabled, loading |
| Accessibility | `<button type="button">` เป็นค่าเริ่มต้น; loading ใส่ `aria-busy` และยังอ่าน label เดิม; ปุ่ม accent ใช้ focus ring navy-900 |
| Responsive | CTA หลักของหน้า `w-full` ที่ < `sm` |

```ts
export interface ButtonProps extends BaseProps, React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: "primary" | "accent" | "secondary" | "ghost" | "danger";
  size?: Size;
  fullWidth?: boolean;
  loading?: boolean;
  iconStart?: React.ReactNode;
  iconEnd?: React.ReactNode;
}
```
```
base      inline-flex items-center justify-center gap-2 rounded-md font-semibold
          transition-colors duration-100 disabled:bg-neutral-100 disabled:text-neutral-400
primary   bg-primary text-on-primary hover:bg-primary-hover active:bg-primary-pressed
accent    bg-accent text-on-accent hover:bg-accent-hover focus-visible:outline-navy-900
secondary bg-surface text-primary border border-primary hover:bg-navy-50 active:bg-navy-100
ghost     text-primary hover:bg-navy-50 active:bg-navy-100
danger    bg-danger text-white hover:bg-danger-hover active:bg-danger-pressed
```
```tsx
<Button variant="accent" size="lg">ลงทะเบียน</Button>
<Button variant="secondary" iconStart={<Download aria-hidden />}>Export CSV</Button>
```

### 1.2 IconButton
| หัวข้อ | รายละเอียด |
|---|---|
| Purpose | ปุ่มที่มีเฉพาะไอคอน เช่น ปิด, เมนู, พับ sidebar |
| Variants | `ghost` (เริ่มต้น), `secondary` |
| Sizes | `sm` 36px, `md` 44px, `lg` 48px (สี่เหลี่ยมจัตุรัส) |
| States | เหมือน Button |
| Accessibility | **`aria-label` บังคับใน type**; ใช้คู่ Tooltip ที่มีข้อความเดียวกันได้ |
| Responsive | `md` ขึ้นไปบนหน้าที่ใช้นิ้วสัมผัส |

```ts
export interface IconButtonProps extends BaseProps, Omit<React.ButtonHTMLAttributes<HTMLButtonElement>, "aria-label"> {
  "aria-label": string;
  icon: React.ReactNode;
  variant?: "ghost" | "secondary";
  size?: Size;
}
```
```tsx
<IconButton aria-label="ปิด" icon={<X aria-hidden />} />
```

---

## 2. Display

### 2.1 Badge
| หัวข้อ | รายละเอียด |
|---|---|
| Purpose | ป้ายสถานะหรือหมวดสั้น ๆ ไม่กดได้ |
| Variants | `tone`: neutral, brand, highlight, success, warning, danger, info |
| Sizes | `sm` (สูง 20px, `text-caption`), `md` (สูง 24px, `text-label`) |
| States | คงที่ |
| Accessibility | สถานะต้องมีข้อความ; ไอคอนเป็น `aria-hidden` |
| Responsive | ไม่ตัดข้อความ; ข้อความไทยไม่เกิน ~16 ตัวอักษร |

```ts
export interface BadgeProps extends BaseProps {
  tone?: Tone;
  size?: "sm" | "md";
  icon?: React.ReactNode;
  children: React.ReactNode;
}
```
```
base     inline-flex items-center gap-1 rounded-sm px-2 font-medium
neutral  bg-neutral-100 text-neutral-700      brand   bg-navy-100 text-navy-600
highlight bg-gold-100 text-gold-700           success bg-success-subtle text-success-on-subtle
warning  bg-warning-subtle text-warning-on-subtle
danger   bg-danger-subtle text-danger-on-subtle   info bg-info-subtle text-info
```
```tsx
<Badge tone="success" icon={<CircleCheck aria-hidden />}>ยืนยันแล้ว</Badge>
```

### 2.2 Card
| หัวข้อ | รายละเอียด |
|---|---|
| Purpose | กลุ่มเนื้อหาที่เกี่ยวข้องกัน |
| Variants | `static` (เริ่มต้น), `interactive` (ทั้งใบเป็นลิงก์) |
| Sizes | `padding`: `md` (`p-4`), `lg` (`p-6`) |
| States | interactive: hover `border-neutral-300 shadow-1`, focus-visible |
| Accessibility | interactive ใช้ `<a>` หรือ `<button>` ครอบหัวข้อ แล้วขยายพื้นที่กดด้วย pseudo-element ไม่ซ้อนปุ่มในลิงก์ |
| Responsive | `p-4` บนมือถือ, `lg:p-6` |

```ts
export interface CardProps extends BaseProps {
  as?: "div" | "article" | "section" | "li";
  padding?: "md" | "lg";
  interactive?: boolean;
  children: React.ReactNode;
}
```
```
bg-surface border border-border rounded-lg
```

### 2.3 StatCard
| หัวข้อ | รายละเอียด |
|---|---|
| Purpose | ตัวเลข KPI หนึ่งค่าพร้อมป้ายและการเปลี่ยนแปลง |
| Variants | `default`, `withDelta`, `withProgress` |
| Sizes | `md` (ตัวเลข `text-kpi-md`), `lg` (`text-kpi-lg`) |
| States | default, loading (skeleton), empty ("—" พร้อมคำอธิบาย), error |
| Accessibility | label เป็น `<dt>` ตัวเลขเป็น `<dd>`; delta อ่านเป็นข้อความ "เพิ่มขึ้น 12 จากเมื่อวาน" ไม่ใช้ลูกศรสีอย่างเดียว |
| Responsive | 2 คอลัมน์บนมือถือ, 4 บน desktop |

```ts
export interface StatCardProps extends BaseProps {
  label: string;
  value: number | string | null;
  unit?: string;
  delta?: { value: number; label: string; direction: "up" | "down" | "flat" };
  progress?: { current: number; total: number };
  size?: "md" | "lg";
  loading?: boolean;
  updatedAt?: string; // ISO; แสดง "อัปเดตล่าสุด HH:mm"
}
```
```
value  font-semibold text-kpi-lg nums-tabular text-text-heading
label  text-label text-text-muted
```
```tsx
<StatCard label="เช็กอินแล้ว" value={mock.checkedIn} unit="คน" progress={{ current: mock.checkedIn, total: mock.confirmed }} />
```

### 2.4 ProgressBar
| หัวข้อ | รายละเอียด |
|---|---|
| Purpose | ความคืบหน้าที่ทราบค่า เช่น บูธที่เยี่ยมแล้ว |
| Variants | `bar`, `steps` (จุดต่อบูธ สูงสุด 12 จุด เกินนั้นใช้ bar) |
| Sizes | `sm` 4px, `md` 8px |
| States | กำลังดำเนินการ, ครบ 100% (เปลี่ยนเป็น success + ไอคอน) |
| Accessibility | `role="progressbar"`, `aria-valuenow/min/max`, `aria-valuetext="เยี่ยมแล้ว 5 จาก 8 บูธ"`; แสดงตัวเลขเป็นข้อความคู่เสมอ |
| Responsive | กว้างเต็ม container |

```ts
export interface ProgressBarProps extends BaseProps {
  current: number;
  total: number;
  label: string;          // ใช้เป็น aria-label
  valueText?: string;     // ค่าเริ่มต้น `${current} จาก ${total}`
  variant?: "bar" | "steps";
  size?: "sm" | "md";
  showValue?: boolean;
}
```
```
track bg-neutral-200 rounded-sm      fill bg-primary (ครบ: bg-success)
.theme-dark: track bg-navy-800       fill bg-accent
```

### 2.5 EmptyState
| หัวข้อ | รายละเอียด |
|---|---|
| Purpose | บอกว่าไม่มีข้อมูลและทำอะไรต่อได้ |
| Variants | `no-data`, `no-results` (มีตัวกรอง), `error`, `no-permission` |
| Sizes | `md` (ใน card), `lg` (ทั้งหน้า) |
| Accessibility | หัวข้อเป็น heading ระดับที่เหมาะกับตำแหน่ง; ไอคอน `aria-hidden` |
| Responsive | จัดกึ่งกลาง กว้างไม่เกิน 28rem |

```ts
export interface EmptyStateProps extends BaseProps {
  variant?: "no-data" | "no-results" | "error" | "no-permission";
  icon?: React.ReactNode;
  title: string;
  description?: string;
  action?: React.ReactNode;
  headingLevel?: 2 | 3 | 4;
  size?: "md" | "lg";
}
```
```tsx
<EmptyState variant="no-results" title="ไม่พบผู้เข้าร่วมที่ตรงกับตัวกรอง" action={<Button variant="secondary">ล้างตัวกรอง</Button>} />
```

### 2.6 LoadingSkeleton
| หัวข้อ | รายละเอียด |
|---|---|
| Purpose | จองพื้นที่ระหว่างโหลดเกิน 300ms |
| Variants | `text`, `block`, `circle`, `table-row`, `stat-card` |
| Accessibility | container มี `aria-busy="true"` และข้อความ `sr-only` "กำลังโหลด"; skeleton เองเป็น `aria-hidden` |
| Motion | `animate-pulse`; หยุดเมื่อ reduced motion |

```ts
export interface LoadingSkeletonProps extends BaseProps {
  variant?: "text" | "block" | "circle" | "table-row" | "stat-card";
  lines?: number;
  width?: string;
  height?: string;
}
```
```
bg-neutral-200 rounded-sm animate-pulse motion-reduce:animate-none
```

---

## 3. Form

### 3.1 Input
| หัวข้อ | รายละเอียด |
|---|---|
| Purpose | ช่องข้อความบรรทัดเดียว |
| Variants | `type`: text, email, tel, search, number, otp; มี `prefix`/`suffix` |
| Sizes | `md` 44px (เริ่มต้น), `lg` 48px |
| States | default, hover, focus, filled, invalid, disabled, read-only |
| Accessibility | ใช้ผ่าน FormField เสมอ; `autocomplete` และ `inputMode` ตามชนิด; ขนาดตัวอักษร 16px |
| Responsive | กว้างเต็ม container |

```ts
export interface InputProps extends BaseProps, Omit<React.InputHTMLAttributes<HTMLInputElement>, "size" | "prefix"> {
  size?: "md" | "lg";
  invalid?: boolean;
  prefix?: React.ReactNode;
  suffix?: React.ReactNode;
}
```
```
h-11 w-full rounded-md border border-border-control bg-surface px-3 text-body text-text
placeholder:text-neutral-400 disabled:bg-neutral-100 disabled:text-neutral-500
aria-[invalid=true]:border-2 aria-[invalid=true]:border-danger
```

### 3.2 Select
| หัวข้อ | รายละเอียด |
|---|---|
| Purpose | เลือกหนึ่งค่าจากรายการ เช่น สังกัด (9 มทร. + อื่น ๆ) |
| Variants | native `<select>` (เริ่มต้น); combobox ค้นหาได้เมื่อรายการเกิน 15 |
| Sizes | `md`, `lg` |
| States | เหมือน Input |
| Accessibility | native ก่อนเสมอ เพราะทำงานดีกับ screen reader และตัวเลือกของระบบมือถือ; ตัวเลือกแรก "เลือกสังกัด" เป็น `disabled` |
| Responsive | ใช้ picker ของระบบบนมือถือ |

```ts
export interface SelectOption { value: string; label: string; disabled?: boolean }
export interface SelectProps extends BaseProps, Omit<React.SelectHTMLAttributes<HTMLSelectElement>, "size"> {
  options: readonly SelectOption[];
  placeholder?: string;
  size?: "md" | "lg";
  invalid?: boolean;
}
```

### 3.3 Checkbox
| หัวข้อ | รายละเอียด |
|---|---|
| Purpose | เลือกหลายค่าหรือยืนยันหนึ่งข้อ เช่น ความยินยอม PDPA |
| Variants | `default`, `indeterminate` (เลือกทั้งหมดในตาราง) |
| Sizes | กล่อง 20px ในพื้นที่กด 44px |
| States | unchecked, checked, indeterminate, focus, invalid, disabled |
| Accessibility | `<input type="checkbox">` จริง + `<label>` ที่กดได้ทั้งบรรทัด; คำอธิบายยาวผูกด้วย `aria-describedby` |
| Responsive | label ขึ้นหลายบรรทัดได้ กล่องอยู่ชิดบรรทัดแรก |

```ts
export interface CheckboxProps extends BaseProps, Omit<React.InputHTMLAttributes<HTMLInputElement>, "type"> {
  label: React.ReactNode;
  description?: React.ReactNode;
  indeterminate?: boolean;
  invalid?: boolean;
}
```
```
box  size-5 rounded-sm border border-border-control checked:bg-primary checked:border-primary
```

### 3.4 Radio
| หัวข้อ | รายละเอียด |
|---|---|
| Purpose | เลือกหนึ่งจาก 2–5 ตัวเลือกที่เห็นพร้อมกัน เช่น ประเภทอาหาร |
| Variants | `list`, `card` (ตัวเลือกเป็นกล่อง) |
| States | เหมือน Checkbox |
| Accessibility | `<fieldset><legend>` + `<input type="radio">` ชื่อกลุ่มเดียวกัน; ลูกศรย้ายตัวเลือก |
| Responsive | แนวตั้งบนมือถือ; แนวนอนได้ที่ ≥ `sm` เมื่อไม่เกิน 3 ตัวเลือก |

```ts
export interface RadioGroupProps extends BaseProps {
  name: string;
  legend: string;
  options: readonly { value: string; label: string; description?: string; disabled?: boolean }[];
  value?: string;
  onChange?: (value: string) => void;
  variant?: "list" | "card";
  orientation?: "vertical" | "horizontal";
  required?: boolean;
  error?: string;
}
```

### 3.5 FormField
| หัวข้อ | รายละเอียด |
|---|---|
| Purpose | ห่อ control กับ label, คำแนะนำ และข้อความ error ให้ผูกกันถูกต้อง |
| Variants | `required` แสดง "(จำเป็น)"; `optional` แสดง "(ไม่บังคับ)" |
| States | default, invalid |
| Accessibility | สร้าง `id` และผูก `htmlFor`, `aria-describedby`, `aria-invalid`, `aria-required` ให้ control; error มีไอคอน `CircleX` + ข้อความ |
| Responsive | label อยู่บนเสมอ; `gap-2` ภายใน, `gap-5` ระหว่าง field |

```ts
export interface FormFieldProps extends BaseProps {
  label: string;
  hint?: string;
  error?: string;
  required?: boolean;
  optional?: boolean;
  /** render prop รับ props ที่ต้องส่งต่อให้ control */
  children: (control: { id: string; "aria-describedby"?: string; "aria-invalid"?: boolean; required?: boolean }) => React.ReactNode;
}
```
```tsx
<FormField label="อีเมล" hint="ใช้รับลิงก์ยืนยันและบัตรเข้างาน" required error={errors.email}>
  {(c) => <Input type="email" autoComplete="email" {...c} />}
</FormField>
```

### 3.6 Stepper
| หัวข้อ | รายละเอียด |
|---|---|
| Purpose | แสดงขั้นของฟอร์มหลายขั้น (Registration: ข้อมูล → ความยินยอม → ตรวจทาน) |
| Variants | `horizontal`, `compact` (ข้อความ "ขั้นที่ 1 จาก 3") |
| States ต่อขั้น | upcoming, current, complete, error |
| Accessibility | `<ol>`; ขั้นปัจจุบัน `aria-current="step"`; ขั้นที่เสร็จแล้วกดกลับได้ ขั้นถัดไปกดไม่ได้ |
| Responsive | `compact` ที่ < `sm` |

```ts
export interface StepperProps extends BaseProps {
  steps: readonly { id: string; label: string; state: "upcoming" | "current" | "complete" | "error" }[];
  onStepSelect?: (id: string) => void;
  variant?: "horizontal" | "compact";
}
```

### 3.7 SearchFilter
| หัวข้อ | รายละเอียด |
|---|---|
| Purpose | ค้นหาและกรองรายการใน DataTable |
| Variants | `inline` (desktop), `drawer` (mobile) |
| States | ว่าง, มีตัวกรอง (แสดงจำนวนและปุ่มล้าง), กำลังค้นหา |
| Accessibility | `role="search"`; ช่องค้นหามี label (`sr-only` ได้); ผลลัพธ์ประกาศ "พบ 42 รายการ" ผ่าน `role="status"`; ค้นหาแบบ debounce 300ms ไม่ย้าย focus |
| Responsive | ดู `RESPONSIVE-STANDARD.md` §4 |

```ts
export interface FilterDef { id: string; label: string; options: readonly SelectOption[]; multiple?: boolean }
export interface SearchFilterProps extends BaseProps {
  query: string;
  onQueryChange: (q: string) => void;
  filters: readonly FilterDef[];
  values: Record<string, string[]>;
  onFilterChange: (id: string, values: string[]) => void;
  onClear: () => void;
  resultCount?: number;
  searchLabel: string;
}
```

---

## 4. Overlay และ Feedback

### 4.1 Dialog
| หัวข้อ | รายละเอียด |
|---|---|
| Purpose | ยืนยันหรือทำงานสั้นที่ต้องตัดสินใจก่อนไปต่อ |
| Variants | `default`, `danger` (ยืนยันการลบ/ยกเลิก/สละสิทธิ์) |
| Sizes | `sm` 400px, `md` 480px, `lg` 640px |
| States | เปิด, ปิด, กำลังดำเนินการ (ปุ่มยืนยัน loading และปิดไม่ได้) |
| Accessibility | `<dialog>` + `showModal()`; `aria-labelledby` ชี้หัวข้อ; focus เริ่มที่หัวข้อหรือปุ่มที่ปลอดภัยที่สุด (ยกเลิก) ใน variant danger; Esc ปิด; คืน focus ให้ปุ่มที่เปิด |
| Responsive | bottom sheet ที่ < `sm` |

```ts
export interface DialogProps extends BaseProps {
  open: boolean;
  onClose: () => void;
  title: string;
  description?: string;
  variant?: "default" | "danger";
  size?: Size;
  footer?: React.ReactNode;
  dismissible?: boolean;
  children?: React.ReactNode;
}
```
```
panel    bg-surface rounded-lg shadow-2 p-6     backdrop  bg-navy-950/60
```

### 4.2 Drawer
| หัวข้อ | รายละเอียด |
|---|---|
| Purpose | เนื้อหารองที่ไม่ต้องออกจากหน้า: เมนูมือถือ, ตัวกรอง, รายละเอียดแถว |
| Variants | `side`: left, right, bottom |
| Sizes | 288px (เมนู), 400px (รายละเอียด) |
| Accessibility | เหมือน Dialog (modal) |
| Responsive | กว้าง 100% − 56px บนมือถือ |

```ts
export interface DrawerProps extends BaseProps {
  open: boolean;
  onClose: () => void;
  title: string;
  side?: "left" | "right" | "bottom";
  width?: 288 | 400;
  children: React.ReactNode;
  footer?: React.ReactNode;
}
```

### 4.3 Tabs
| หัวข้อ | รายละเอียด |
|---|---|
| Purpose | สลับมุมมองในหน้าเดียว เช่น กำหนดการตามวัน |
| Variants | `underline` (เริ่มต้น), `segmented` |
| States | default, hover, selected (ขีดล่าง 2px `gold-400` บน Public, `primary` บน Admin/Sponsor), disabled |
| Accessibility | `role="tablist"`/`tab`/`tabpanel`, `aria-selected`, roving tabindex, ลูกศรซ้ายขวา; ถ้าเป็นการเปลี่ยน URL ให้ใช้ `<nav>` กับลิงก์และ `aria-current="page"` แทน |
| Responsive | เลื่อนแนวนอนได้ |

```ts
export interface TabsProps extends BaseProps {
  tabs: readonly { id: string; label: string; disabled?: boolean; badge?: number }[];
  value: string;
  onChange: (id: string) => void;
  variant?: "underline" | "segmented";
  "aria-label": string;
  children: React.ReactNode; // TabPanel
}
```

### 4.4 Breadcrumb
| หัวข้อ | รายละเอียด |
|---|---|
| Purpose | บอกตำแหน่งใน Admin |
| Accessibility | `<nav aria-label="เส้นทาง">` + `<ol>`; รายการสุดท้าย `aria-current="page"` ไม่เป็นลิงก์ |
| Responsive | < `md` แสดงเฉพาะลิงก์ย้อนกลับหนึ่งระดับ "‹ ผู้เข้าร่วม" |

```ts
export interface BreadcrumbProps extends BaseProps {
  items: readonly { label: string; href?: string }[];
}
```

### 4.5 Toast
| หัวข้อ | รายละเอียด |
|---|---|
| Purpose | ยืนยันผลของการกระทำที่เพิ่งทำ โดยไม่ขัดจังหวะ |
| Variants | `success`, `info`, `warning`, `danger` |
| States | เข้า, แสดง, ออก; success/info หายเองใน 5 วินาที (หยุดนับเมื่อ hover/focus); warning/danger และ toast ที่มีปุ่มไม่หายเอง |
| Accessibility | `role="status"` (success/info) หรือ `role="alert"` (warning/danger); ปุ่มปิดมี label; ไม่ใช้ toast กับข้อผิดพลาดของฟอร์ม |
| Responsive | บนสุดบนมือถือ, ขวาบนบน desktop; ซ้อนได้สูงสุด 3 |

```ts
export interface ToastProps extends BaseProps {
  tone: "success" | "info" | "warning" | "danger";
  title: string;
  description?: string;
  action?: { label: string; onClick: () => void };
  onDismiss: () => void;
  durationMs?: number | null;
}
```

### 4.6 Alert
| หัวข้อ | รายละเอียด |
|---|---|
| Purpose | ข้อความสำคัญที่อยู่ในหน้า เช่น "ปิดรับลงทะเบียนแล้ว", สรุปข้อผิดพลาดของฟอร์ม |
| Variants | `info`, `success`, `warning`, `danger` |
| States | คงที่; `dismissible` |
| Accessibility | ไอคอน + หัวข้อ + ข้อความ; ที่เกิดขึ้นหลังการกระทำใช้ `role="alert"` ที่อยู่ตั้งแต่โหลดหน้าไม่ใช้ role |
| Responsive | กว้างเต็ม container |

```ts
export interface AlertProps extends BaseProps {
  tone: "info" | "success" | "warning" | "danger";
  title: string;
  children?: React.ReactNode;
  live?: boolean;
  onDismiss?: () => void;
}
```
```
info bg-info-subtle text-info border-l-4 border-info   (ชุดสีอื่นตาม semantic tokens)
```

### 4.7 Tooltip
| หัวข้อ | รายละเอียด |
|---|---|
| Purpose | คำอธิบายสั้นของ IconButton หรือคำย่อ |
| Accessibility | `role="tooltip"` + `aria-describedby`; เปิดเมื่อ hover และ focus; Esc ปิด; ชี้ค้างบน tooltip ได้; **ไม่ใส่ข้อมูลที่จำเป็นต่อการทำงาน** |
| Responsive | บนอุปกรณ์สัมผัสเปิดเมื่อ focus/แตะค้าง |

```ts
export interface TooltipProps extends BaseProps {
  content: string;
  side?: "top" | "bottom" | "left" | "right";
  children: React.ReactElement;
}
```
```
bg-neutral-900 text-white text-caption rounded-sm px-2 py-1 shadow-2
```

---

## 5. Data

### 5.1 DataTable
| หัวข้อ | รายละเอียด |
|---|---|
| Purpose | รายการข้อมูลที่ค้นหา เรียง และทำงานต่อแถวได้ |
| Variants | `density`: comfortable (52px), compact (40px); `selectable`; `mobileLayout`: cards / scroll |
| States | loading (skeleton 5 แถว), empty, no-results, error (มีปุ่มลองใหม่), selected |
| Accessibility | ใช้ `<table>` พร้อม `<caption class="sr-only">` และ `<th scope="col">` ใส่ `<button>` ในหัวคอลัมน์ที่เรียงได้ และกำหนด `aria-sort` ที่ `<th>` ของคอลัมน์ที่กำลังเรียง ช่องเลือกทั้งหมดรองรับสถานะ indeterminate ส่วน label ของ action ต่อแถวมีชื่อแถว เช่น “แก้ไข สมชาย ใจดี” [WAI Sortable Table Example](https://www.w3.org/WAI/ARIA/apg/patterns/table/examples/sortable-table/) |
| Responsive | `RESPONSIVE-STANDARD.md` §5 |

```ts
export interface ColumnDef<T> {
  id: string;
  header: string;
  cell: (row: T) => React.ReactNode;
  align?: "start" | "end";
  sortable?: boolean;
  /** แสดงใน card บนมือถือ */
  priority?: "primary" | "secondary" | "hidden-mobile";
  width?: string;
}
export interface DataTableProps<T> extends BaseProps {
  caption: string;
  columns: readonly ColumnDef<T>[];
  rows: readonly T[];
  getRowId: (row: T) => string;
  sort?: { columnId: string; direction: "asc" | "desc" };
  onSortChange?: (sort: { columnId: string; direction: "asc" | "desc" }) => void;
  selectedIds?: ReadonlySet<string>;
  onSelectionChange?: (ids: ReadonlySet<string>) => void;
  rowActions?: (row: T) => React.ReactNode;
  density?: "comfortable" | "compact";
  status?: "ready" | "loading" | "error";
  emptyState?: React.ReactNode;
  onRetry?: () => void;
}
```
```
thead  bg-neutral-100 text-label text-text-muted sticky top-16
tr     border-b border-border hover:bg-navy-50 aria-selected:bg-navy-50
td     px-4 text-body-sm      numeric: text-end nums-tabular
```

### 5.2 Pagination
| หัวข้อ | รายละเอียด |
|---|---|
| Purpose | เปลี่ยนหน้าของรายการ |
| Variants | `full`, `simple` |
| Accessibility | `<nav aria-label="การแบ่งหน้า">`; หน้าปัจจุบัน `aria-current="page"`; ปุ่มมี label "หน้าถัดไป" |
| Responsive | `simple` ที่ < `sm` |

```ts
export interface PaginationProps extends BaseProps {
  page: number;
  pageCount: number;
  onPageChange: (page: number) => void;
  pageSize?: number;
  pageSizeOptions?: readonly number[];
  onPageSizeChange?: (size: number) => void;
  totalItems?: number;
  variant?: "full" | "simple";
}
```

---

## 6. Event

### 6.1 QRPassCard
| หัวข้อ | รายละเอียด |
|---|---|
| Purpose | บัตรเข้างานดิจิทัลของผู้เข้าร่วม (FR-QR-01) |
| Variants | `status`: confirmed, pending (ไม่มี QR แสดงคำแนะนำให้ยืนยันอีเมล), cancelled, revoked |
| Sizes | กว้างเต็มถึง 24rem |
| States | ready, loading, offline (แสดง QR ที่เก็บไว้ + ป้าย "ออฟไลน์"), error |
| Accessibility | ชื่อเป็น heading; QR มี `alt`; รหัสบัตรเป็นข้อความเลือกคัดลอกได้; พื้น QR ขาวเสมอ; สถานะมี Badge ข้อความ |
| Responsive | ตั้งเป้า QR รวมขอบ ≥ 240px และรักษา quiet zone อย่างน้อย 4 โมดูลทุกด้าน ชื่อยาวขึ้น 2 บรรทัดได้ |

```ts
export interface QRPassCardProps extends BaseProps {
  attendee: { displayName: string; affiliation: string; attendeeType?: string };
  passCode: string;                // เช่น AN11-4F7K
  /** SVG ที่ server สร้าง; component ไม่สร้าง QR เอง */
  qrSvg: string | null;
  status: "confirmed" | "pending" | "cancelled" | "revoked";
  boothProgress?: { current: number; total: number };
  offline?: boolean;
  actions?: React.ReactNode;
}
```
```
card    rounded-xl border border-border bg-surface overflow-hidden
header  theme-dark px-6 py-5  → LogoSlot on-dark + MotifSlot pass-header
name    font-display text-h3 text-text-heading
code    nums-tabular text-h5 font-semibold tracking-[0.04em]
qr      bg-white rounded-md mx-auto size-60  → ภาพ QR รวม quiet zone 4 โมดูลต่อด้าน
```

### 6.2 QRScanner
| หัวข้อ | รายละเอียด |
|---|---|
| Purpose | เปิดกล้องและอ่าน QR สำหรับเจ้าหน้าที่และผู้แทนบูธ |
| Variants | `mode`: checkin, booth (ต่างกันที่ข้อความกำกับ) |
| States | idle, requesting-permission, scanning, paused (ระหว่างแสดงผล), permission-denied, no-camera, error |
| Accessibility | ปุ่ม "เริ่มสแกน" ชัดเจน ไม่เปิดกล้องเอง; มีช่องค้นหาด้วยรหัสบัตร/ชื่อเสมอ; สถานะกล้องประกาศด้วย `role="status"`; `<video>` มี `aria-label` |
| Responsive | 1:1 กว้างเต็มบนมือถือ, 480px บน desktop |
| ขอบเขต | อ่านข้อความจาก QR แล้วเรียก `onDetect` **ไม่ตรวจความถูกต้องของ token** |

```ts
export type ScannerState = "idle" | "requesting-permission" | "scanning" | "paused" | "permission-denied" | "no-camera" | "error";
export interface QRScannerProps extends BaseProps {
  mode: "checkin" | "booth";
  state: ScannerState;
  onStart: () => void;
  onStop: () => void;
  onDetect: (rawText: string) => void;
  onManualSubmit: (query: string) => void;
  online: boolean;
  queuedCount?: number;
  contextLabel: string; // เช่น ชื่อ session หรือชื่อบูธ
}
```

### 6.3 ScanResultPanel
| หัวข้อ | รายละเอียด |
|---|---|
| Purpose | แสดงผลการสแกนให้เข้าใจได้ทันที (FR-CHK-01) |
| Variants | `result`: success, duplicate, not-found, cancelled, outside-hours, queued-offline |
| States | แสดงทันทีไม่มี transition |
| Accessibility | `role="alert"`; สี + ไอคอน 64px + หัวข้อ `text-h2` + รายละเอียด; focus ไปที่ปุ่ม "สแกนคนถัดไป"; เสียง/สั่นเป็นส่วนเสริมที่ parent ควบคุม |
| Responsive | เต็มจอบนมือถือ |
| ความเป็นส่วนตัว | ในโหมด booth แสดงชื่อและอีเมลเฉพาะเมื่อ `consentToShare` เป็นจริง มิฉะนั้นแสดง "บันทึกแล้ว" และสังกัด (FR-BTH-04) การตัดข้อมูลต้องทำที่ server ด้วย |

```ts
export type ScanResult =
  | { kind: "success"; name: string; affiliation: string; note?: string }
  | { kind: "duplicate"; name: string; firstScannedAt: string; scannedBy?: string }
  | { kind: "not-found" }
  | { kind: "cancelled"; name?: string }
  | { kind: "outside-hours"; opensAt?: string; closesAt?: string }
  | { kind: "queued-offline" };
export interface ScanResultPanelProps extends BaseProps {
  mode: "checkin" | "booth";
  result: ScanResult;
  onNext: () => void;
  onManualSearch?: () => void;
}
```
```
success        bg-success-subtle text-success-on-subtle   icon CircleCheck
duplicate      bg-warning-subtle text-warning-on-subtle   icon TriangleAlert
not-found / cancelled   bg-danger-subtle text-danger-on-subtle   icon CircleX
outside-hours / queued-offline   bg-info-subtle text-info   icon Clock / CloudOff
```

### 6.4 SponsorBoothCard
| หัวข้อ | รายละเอียด |
|---|---|
| Purpose | หนึ่งบูธในรายการของผู้เข้าร่วม พร้อมสถานะเยี่ยมชม |
| Variants | `visited`, `not-visited`; ป้าย "บูธที่กำหนด" เมื่อ `required` |
| States | default, interactive (เปิดรายละเอียดบูธ) |
| Accessibility | รายการอยู่ใน `<ul>`; สถานะเป็นข้อความ "เยี่ยมชมแล้ว 10:42" พร้อมไอคอน ไม่ใช้สีพื้นอย่างเดียว |
| Responsive | แนวตั้งบนมือถือ, grid 2–3 คอลัมน์บน desktop |

```ts
export interface SponsorBoothCardProps extends BaseProps {
  booth: { code: string; name: string; sponsorName: string; location?: string; logoSrc?: string | null };
  required: boolean;
  visitedAt: string | null;
  points?: number;
  href?: string;
}
```

### 6.5 LuckyDrawWheel
| หัวข้อ | รายละเอียด |
|---|---|
| Purpose | แสดงการจับรางวัลบนจอเวที |
| Variants | `pool`: A (ผู้เข้าร่วมทั่วไป), B (เยี่ยมบูธที่กำหนดครบ) |
| States | idle, ready (ได้รับ snapshot), spinning, settled, error |
| Accessibility | วงล้อ `aria-hidden`; ปุ่ม "หมุน" เป็น `<button>`; ผลประกาศเป็นข้อความผ่าน `role="status"`; reduced motion ข้ามการหมุน; ไม่มีแสงวาบ |
| Responsive | รองรับ ≥ `lg` เท่านั้น |
| ขอบเขต | **ไม่สุ่ม** รับ `settleOn` จาก server แล้วหมุนไปหยุดที่ผลนั้น; เมื่อผู้มีสิทธิ์มากกว่าช่องของวงล้อ ช่องเป็นเพียงภาพประกอบและชื่อผู้ได้รับรางวัลแสดงใน WinnerAnnouncement |

```ts
export interface LuckyDrawWheelProps extends BaseProps {
  pool: "A" | "B";
  prizeName: string;
  eligibleCount: number;
  state: "idle" | "ready" | "spinning" | "settled" | "error";
  /** ป้ายบนช่องของวงล้อ (ภาพประกอบ) */
  segments: readonly { id: string; label: string }[];
  /** id ของช่องที่ต้องหยุด มาจากผลของ server เท่านั้น */
  settleOn: string | null;
  onSpinRequest: () => void;
  onSettled: () => void;
  spinDurationMs?: number;
}
```
```
stage     theme-dark bg-navy-950
segments  สลับ navy-800 / navy-900 เส้นแบ่ง navy-400  ข้อความ navy-200
pointer   bg-accent                hub  bg-navy-950 border-accent
```

### 6.6 WinnerAnnouncement
| หัวข้อ | รายละเอียด |
|---|---|
| Purpose | ประกาศผู้ได้รับรางวัลเต็มจอ |
| Variants | `won`, `forfeited` (สละสิทธิ์ เตรียมจับใหม่) |
| States | เข้า (fade 200ms), แสดง |
| Accessibility | `role="status"` + `aria-live="polite"`; ชื่อ `text-stage-winner` สีขาว; สังกัดบรรทัดที่สอง; ไม่มีการกะพริบ |
| Responsive | ชื่อยาวลดขนาดแบบขั้นบันไดหรือขึ้น 2 บรรทัด |
| ความเป็นส่วนตัว | แสดงชื่อและสังกัดเท่านั้น ไม่แสดงอีเมลหรือโทรศัพท์ |

```ts
export interface WinnerAnnouncementProps extends BaseProps {
  status: "won" | "forfeited";
  winner: { displayName: string; affiliation: string; passCode?: string };
  prizeName: string;
  roundLabel?: string;
}
```

---

## 7. Layout

### 7.1 AdminSidebar
| หัวข้อ | รายละเอียด |
|---|---|
| Purpose | เมนูหลักของ Back Office |
| Variants | expanded (256px), collapsed (72px, ไอคอน + tooltip), drawer (mobile) |
| States ต่อรายการ | default, hover, active (พื้น navy-50 + แถบซ้าย 3px navy-600), disabled |
| Accessibility | `<nav aria-label="เมนูหลังบ้าน">`; รายการปัจจุบัน `aria-current="page"`; ปุ่มพับมี `aria-expanded`; ในโหมดพับ label ยังอ่านได้ด้วย `sr-only` |
| Responsive | Drawer ที่ < `lg` |
| สิทธิ์ | รับรายการเมนูที่กรองตาม role แล้วจาก parent; การซ่อนเมนูไม่ใช่การป้องกันสิทธิ์ |

```ts
export interface NavItem { id: string; label: string; href: string; icon: React.ReactNode; badge?: number }
export interface AdminSidebarProps extends BaseProps {
  sections: readonly { title?: string; items: readonly NavItem[] }[];
  currentHref: string;
  collapsed: boolean;
  onCollapsedChange: (collapsed: boolean) => void;
}
```

### 7.2 AdminTopbar
| หัวข้อ | รายละเอียด |
|---|---|
| Purpose | แถบบนของ Back Office: เปิดเมนู, Breadcrumb, บัญชี |
| Accessibility | `<header>`; เมนูบัญชีเป็นปุ่มพร้อม `aria-haspopup="menu"` และ `aria-expanded` |
| Responsive | Breadcrumb ย่อเป็นลิงก์ย้อนกลับที่ < `md` |

```ts
export interface AdminTopbarProps extends BaseProps {
  breadcrumb: BreadcrumbProps["items"];
  user: { displayName: string; roleLabel: string };
  onMenuOpen: () => void;
  onSignOut: () => void;
  actions?: React.ReactNode;
}
```

### 7.3 PublicHeader
| หัวข้อ | รายละเอียด |
|---|---|
| Purpose | Navigation ของเว็บไซต์สาธารณะ |
| Variants | `light` (เริ่มต้น) |
| States | ลิงก์: default, hover, active (ขีดล่าง 2px gold-400) |
| Accessibility | ลิงก์ข้ามไปเนื้อหาเป็นรายการแรก; `<nav aria-label="เมนูหลัก">`; ปุ่มเมนูมือถือมี `aria-expanded` และ `aria-controls` |
| Responsive | เมนูใน Drawer ที่ < `lg`; ปุ่มลงทะเบียนคงอยู่ |

```ts
export interface PublicHeaderProps extends BaseProps {
  nav: readonly { label: string; href: string }[];
  currentHref?: string;
  registration: { href: string; label: string; open: boolean };
}
```

### 7.4 PublicFooter
| หัวข้อ | รายละเอียด |
|---|---|
| Purpose | ข้อมูลผู้จัด ลิงก์ ติดต่อ และนโยบายความเป็นส่วนตัว |
| Accessibility | `<footer>`; กลุ่มลิงก์มี heading; ลิงก์บน navy-900 ใช้ navy-200 พร้อมขีดเส้นใต้เมื่อ hover/focus |
| Responsive | คอลัมน์เดียวบนมือถือ, 4 คอลัมน์ที่ ≥ `lg` |

```ts
export interface PublicFooterProps extends BaseProps {
  groups: readonly { title: string; links: readonly { label: string; href: string }[] }[];
  organizer: { name: string; address?: string; contact?: string };
  privacyHref: string;
}
```

---

## 8. สถานะของรายการทั้งหมด

| กลุ่ม | Component | Spec | Implement |
|---|---|---|---|
| Actions | Button, IconButton | ✓ | ยังไม่ทำ |
| Display | Badge, Card, StatCard, ProgressBar, EmptyState, LoadingSkeleton | ✓ | ยังไม่ทำ |
| Form | Input, Select, Checkbox, Radio, FormField, Stepper, SearchFilter | ✓ | ยังไม่ทำ |
| Overlay | Dialog, Drawer, Tabs, Breadcrumb, Toast, Alert, Tooltip | ✓ | ยังไม่ทำ |
| Data | DataTable, Pagination | ✓ | ยังไม่ทำ |
| Event | QRPassCard, QRScanner, ScanResultPanel, SponsorBoothCard, LuckyDrawWheel, WinnerAnnouncement | ✓ | ยังไม่ทำ |
| Layout | AdminSidebar, AdminTopbar, PublicHeader, PublicFooter | ✓ | ยังไม่ทำ |
| Brand | LogoSlot, MotifSlot (เพิ่มจาก brief) | ✓ | ยังไม่ทำ |

รวม 34 component ตาม brief และ 2 brand slot

## 9. คำถามเปิดสำหรับรอบ implement

1. ใช้ primitive สำเร็จรูป (เช่น Radix UI หรือ React Aria) สำหรับ Dialog, Tabs, Tooltip, combobox หรือเขียนบน element ดั้งเดิม ปัจจุบัน `package.json` ยังไม่มี dependency กลุ่มนี้
2. ไลบรารีกราฟ (Recharts หรือ ECharts ตาม platform design spec §7)
3. ไลบรารีอ่าน QR (`@zxing/browser` หรือ `BarcodeDetector`)
4. จำนวนช่องของวงล้อและวิธีแสดงเมื่อผู้มีสิทธิ์มีหลายร้อยคน
