# COLOR-TOKENS — ARIT NET 11

| | |
|---|---|
| เวอร์ชัน | 0.1 (Draft) |
| วันที่ | 2026-12-10 |
| สถานะ | **PROPOSED — ค่าสีทั้งหมดเป็น provisional จนกว่าคณะกรรมการจะอนุมัติ** |
| Implementation | `src/styles/tokens.css` (Tailwind CSS v4 `@theme`) และ `src/config/brand.ts` |

ค่า contrast ทุกค่าในเอกสารนี้คำนวณตามสูตร WCAG 2.x relative luminance เกณฑ์ที่ใช้: ข้อความปกติ ≥ 4.5:1, ข้อความใหญ่ (≥ 24px หรือ ≥ 18.66px bold) ≥ 3:1, ขอบ control และ focus indicator ≥ 3:1 (WCAG 2.2 AA)

---

## 1. โครงสร้าง Token 3 ชั้น

```
Primitive  →  Semantic (role)  →  Component
navy-900      --color-primary      button-primary-bg
```

- Component ใช้ **Semantic token เท่านั้น** ไม่อ้าง primitive โดยตรง
- เมื่อค่าสีทางการเปลี่ยน แก้ที่ primitive จุดเดียว

---

## 2. Brand Colors (Primitive)

Brand token 5 สีจาก brief ถูกวางเป็นจุดยึดของแต่ละ ramp (ตัวหนา) ขั้นอื่นเป็นค่าที่เสนอเพิ่มเพื่อใช้งาน UI

### Navy / Blue
| Token | HEX | บนขาว | ใช้ |
|---|---|---|---|
| `navy-50` | `#F2F5FB` | — | พื้น hover อ่อน, selected row |
| `navy-100` | `#E1E7F5` | — | พื้น badge, active nav (light) |
| `navy-200` | `#C3CEEA` | — | ข้อความรองบนพื้น Navy (9.68:1) |
| `navy-300` | `#96A8D8` | — | ข้อความ muted บนพื้น Navy (6.45:1) |
| `navy-400` | `#647DC0` | 4.01 | ขอบ control บนพื้น Navy, กราฟ |
| `navy-500` | `#3F5BA8` | 6.42 | กราฟ, icon |
| **`navy-600`** | **`#23428F`** | 9.34 | **Brand Blue** — link, primary action |
| `navy-700` | `#1C3575` | 11.57 | hover ของ primary |
| `navy-800` | `#182B60` | 13.52 | pressed ของ primary |
| **`navy-900`** | **`#14234D`** | 15.25 | **Brand Navy** — หัวข้อ, พื้นเข้ม |
| `navy-950` | `#0C1632` | — | พื้นเข้มสุด (Lucky Draw stage) |

### Gold
| Token | HEX | บนขาว | บน Navy-900 | ใช้ |
|---|---|---|---|---|
| `gold-50` | `#FFF8EB` | — | — | พื้น highlight อ่อน |
| `gold-100` | `#FEECC7` | — | — | พื้น badge |
| `gold-300` | `#FBC14D` | — | 9.32 | hover ของ gold บนพื้นเข้ม |
| **`gold-400`** | **`#F6A313`** | **2.07 ✗** | 7.38 ✓ | **Brand Gold** — พื้นปุ่ม accent, เส้นเน้น |
| `gold-500` | `#DB8A06` | 2.75 ✗ | — | กราฟเท่านั้น |
| `gold-700` | `#8A5207` | 6.38 ✓ | — | **ข้อความ/ไอคอนสีทองบนพื้นสว่าง** |

### Cyan
| Token | HEX | บนขาว | บน Navy-900 | ใช้ |
|---|---|---|---|---|
| `cyan-50` | `#ECFBFD` | — | — | พื้น info อ่อน |
| `cyan-100` | `#CFF4F9` | — | — | พื้น badge |
| `cyan-300` | `#5FD5E6` | — | 8.82 | ข้อความ/ไอคอนบนพื้นเข้ม |
| **`cyan-400`** | **`#0CB6CD`** | **2.45 ✗** | 6.24 ✓ | **Brand Cyan** — accent รอง, กราฟ |
| `cyan-500` | `#0A9AAE` | 3.36 | — | กราฟ, ไอคอนใหญ่ |
| `cyan-600` | `#0A7C8D` | 4.91 ✓ | — | ข้อความใหญ่ |
| `cyan-700` | `#0B6472` | 6.82 ✓ | — | **ข้อความสีฟ้าบนพื้นสว่าง** |

### Copper
| Token | HEX | บนขาว | ใช้ |
|---|---|---|---|
| `copper-50` | `#FBF3EC` | — | พื้นอ่อน |
| `copper-100` | `#F3DFCD` | — | พื้น badge |
| `copper-500` | `#B5622A` | 4.43 | กราฟ |
| **`copper-600`** | **`#914716`** | 6.74 ✓ | **Brand Copper** — accent ลำดับสาม |
| `copper-700` | `#743811` | — | ข้อความบน copper-50 (8.26:1) |

> ⚠ Copper บนพื้น Navy ได้เพียง 2.26:1 — **ห้ามใช้เป็นข้อความหรือไอคอนบนพื้นเข้ม**

---

## 3. Neutral Colors

| Token | HEX | ใช้ |
|---|---|---|
| `neutral-0` | `#FFFFFF` | Surface |
| `neutral-50` | `#F7F8FA` | Background |
| `neutral-100` | `#F1F3F5` | พื้น disabled, table header |
| `neutral-200` | `#E5E7EB` | Border ตกแต่ง, divider (1.24:1 — ไม่ใช้กับขอบ control) |
| `neutral-300` | `#D1D5DB` | Border hover ของ card |
| `neutral-400` | `#9CA3AF` | Placeholder icon, disabled text |
| `neutral-450` | `#7C8594` | **ขอบ Input/Checkbox/Radio** (3.72:1 ✓) |
| `neutral-500` | `#6B7280` | Muted text (4.83:1 บนขาว, 4.55:1 บน Background) |
| `neutral-600` | `#4B5563` | Secondary text |
| `neutral-700` | `#353940` | **Neutral Charcoal** — body text (11.6:1) |
| `neutral-900` | `#16181C` | ข้อความเข้มสุด |

**ข้อควรระวัง:** Muted Text `#6B7280` บน Background `#F7F8FA` ผ่านที่ 4.55:1 แบบเฉียดเกณฑ์ ใช้ได้กับข้อความ ≥ 14px เท่านั้น และห้ามวางบนพื้นที่เข้มกว่า `neutral-50`

---

## 4. Semantic Colors

แยกจาก brand โดยเจตนา: **Gold ไม่ใช่ warning และ Cyan ไม่ใช่ info** เพื่อไม่ให้ accent ของ brand ถูกอ่านเป็นสถานะระบบ

| สถานะ | Solid (ข้อความ/ไอคอน/พื้นปุ่ม) | บนขาว | พื้นอ่อน | ข้อความบนพื้นอ่อน | Contrast |
|---|---|---|---|---|---|
| Success | `#15803D` | 5.02 | `#F0FDF4` | `#166534` | 6.81 |
| Warning | `#B45309` | 5.02 | `#FFFBEB` | `#92400E` | 6.84 |
| Error | `#B91C1C` | 6.47 | `#FEF2F2` | `#991B1B` | 7.60 |
| Info | `#23428F` (navy-600) | 9.34 | `#E1E7F5` | `#23428F` | 7.54 |

ทุกสถานะต้องมี **ไอคอน + ข้อความ** ประกอบเสมอ ไม่สื่อความหมายด้วยสีอย่างเดียว (WCAG 1.4.1)

---

## 5. Role Tokens

### 5.1 พื้นสว่าง (default — Public, Participant, Admin, Sponsor)

| Role | Token | ค่า |
|---|---|---|
| Background | `--color-bg` | neutral-50 `#F7F8FA` |
| Surface | `--color-surface` | `#FFFFFF` |
| Surface (sunken) | `--color-surface-sunken` | neutral-100 |
| Border (ตกแต่ง) | `--color-border` | neutral-200 `#E5E7EB` |
| Border (control) | `--color-border-control` | neutral-450 `#7C8594` |
| Text — heading | `--color-text-heading` | navy-900 `#14234D` |
| Text — body | `--color-text` | neutral-700 `#353940` |
| Text — muted | `--color-text-muted` | neutral-500 `#6B7280` |
| Text — link | `--color-text-link` | navy-600 `#23428F` |
| Primary | `--color-primary` | navy-600 `#23428F` |
| Accent | `--color-accent` | gold-400 `#F6A313` |
| Accent text | `--color-accent-text` | gold-700 `#8A5207` |

### 5.2 พื้นเข้ม (Hero, Footer, Lucky Draw, QR Pass header)

ใช้ผ่าน class `.theme-dark` บน container

| Role | ค่า | Contrast บน navy-900 |
|---|---|---|
| Background | navy-900 `#14234D` | — |
| Surface (ยกขึ้น) | navy-800 `#182B60` | — |
| Border (ตกแต่ง) | `#2B3B6B` | 1.41 (ตกแต่งเท่านั้น) |
| Border (control) | navy-400 `#647DC0` | ≈ 3.8 ✓ |
| Text — heading | `#FFFFFF` | 15.25 |
| Text — body | navy-200 `#C3CEEA` | 9.68 |
| Text — muted | navy-300 `#96A8D8` | 6.45 |
| Accent | gold-400 `#F6A313` | 7.38 |
| Accent รอง | cyan-300 `#5FD5E6` | 8.82 |

---

## 6. Interactive States

### Button
| Variant | Default | Hover | Pressed | ข้อความ | Contrast |
|---|---|---|---|---|---|
| Primary | navy-600 | navy-700 | navy-800 | ขาว | 9.34 / 11.57 / 13.52 |
| Accent (CTA หลักของหน้า ใช้ได้ 1 ปุ่มต่อ viewport) | gold-400 | gold-300 | gold-500* | navy-900 | 7.38 |
| Secondary | ขาว + ขอบ navy-600 | navy-50 | navy-100 | navy-600 | 9.34 |
| Ghost | โปร่ง | navy-50 | navy-100 | navy-600 | ≥ 7.5 |
| Danger | `#B91C1C` | `#991B1B` | `#7F1D1D` | ขาว | 6.47+ |
| Disabled | neutral-100 | — | — | neutral-400 | (ยกเว้นตาม WCAG) |

\* ข้อความบนปุ่ม Accent ใช้ **navy-900 เสมอ ห้ามใช้ขาว** (ขาวบนทองได้ 2.07:1)

### Focus
| บริบท | Ring | เหตุผล |
|---|---|---|
| พื้นสว่าง | 2px navy-600 + offset 2px สีพื้น | 9.34:1 กับขาว |
| พื้นเข้ม | 2px gold-400 + offset 2px navy-900 | 7.38:1 กับ navy |
| บนปุ่ม Accent (ทอง) | 2px navy-900 + offset 2px | 7.38:1 |

ใช้ `:focus-visible` เท่านั้น ไม่ลบ outline โดยไม่มีสิ่งทดแทน ความหนา ≥ 2px ตาม WCAG 2.4.13 (แนวทาง)

### อื่น ๆ
| State | ค่า |
|---|---|
| Link hover | navy-700 + underline |
| Link visited | ไม่เปลี่ยนสี (ลดความสับสนใน dashboard) |
| Selected row / active nav (light) | พื้น navy-50, แถบซ้าย 3px navy-600, ข้อความ navy-900 |
| Active nav (dark) | แถบ 3px gold-400, ข้อความขาว |
| Input error | ขอบ `#B91C1C` 2px + ข้อความ error ใต้ช่อง |
| Input disabled | พื้น neutral-100, ข้อความ neutral-500 |

---

## 7. การใช้ตาม Component

| Component | พื้นสว่าง | พื้นเข้ม |
|---|---|---|
| **Navigation (Public header)** | พื้นขาว, link neutral-700, active navy-600 + ขีดล่าง gold-400 2px | พื้น navy-900, link navy-200, active ขาว + ขีดล่าง gold-400 |
| **Admin sidebar** | พื้นขาว, ขอบขวา neutral-200, active ตาม §6 | (ไม่ใช้ — Admin ใช้ light surface ตาม brief) |
| **Badge — neutral** | พื้น neutral-100 / ข้อความ neutral-700 | พื้น navy-800 / ข้อความ navy-200 |
| **Badge — brand** | พื้น navy-100 / ข้อความ navy-600 (7.54) | — |
| **Badge — highlight** | พื้น gold-100 / ข้อความ gold-700 | พื้น gold-400 / ข้อความ navy-900 |
| **Badge — status** | ใช้คู่ "พื้นอ่อน + ข้อความ" จาก §4 | — |
| **Progress bar** | track neutral-200, fill navy-600, ครบ 100% = success | track navy-800, fill gold-400 |
| **Card** | พื้นขาว, ขอบ neutral-200, ไม่มีเงาหรือเงาระดับ 1 เท่านั้น | พื้น navy-800, ขอบ `#2B3B6B` |

---

## 8. Data Visualization Colors

ชุด categorical (ใช้ตามลำดับ สูงสุด 6 series; มากกว่านั้นให้รวมเป็น "อื่น ๆ")

| ลำดับ | Token | HEX | หมายเหตุ |
|---|---|---|---|
| 1 | `chart-1` | `#23428F` | navy-600 |
| 2 | `chart-2` | `#0A9AAE` | cyan-500 |
| 3 | `chart-3` | `#DB8A06` | gold-500 |
| 4 | `chart-4` | `#914716` | copper-600 |
| 5 | `chart-5` | `#647DC0` | navy-400 |
| 6 | `chart-6` | `#6B7280` | neutral-500 |

- Sequential (ค่าเดียว ไล่ระดับ): navy-100 → navy-300 → navy-500 → navy-600 → navy-900
- เส้น grid: neutral-200, ป้ายแกน: neutral-500, ค่าตัวเลข: neutral-700
- ต้องมี **label ตรงหรือ legend ที่มีข้อความ** และใช้ pattern/รูปทรง marker เสริมเมื่อมี ≥ 3 series
- `chart-3` (gold-500) ได้ 2.75:1 บนพื้นขาว **ต่ำกว่าเกณฑ์ 3:1 ของ graphical object** (WCAG 1.4.11) → ต้องมี label ตรงบนแท่ง/เส้น หรือเส้นขอบ navy-900 1px เสมอ; `chart-2` ได้ 3.36:1
- **ชุดนี้ยังไม่ได้ทดสอบกับ color-vision-deficiency simulator** — ต้องตรวจก่อนใช้จริงกับ Admin/Sponsor Dashboard
- ไม่ใช้สี node ของโลโก้เป็นสีกราฟ และไม่ map สีกับ มทร. แต่ละแห่งจนกว่าจะมีการยืนยัน

---

## 9. ข้อห้าม

1. ไม่ใช้ gold-400 หรือ cyan-400 เป็นสีข้อความบนพื้นสว่าง
2. ไม่ใช้ copper บนพื้น Navy
3. ไม่ใช้ accent ครบทั้ง Gold + Cyan + Copper ใน component เดียว — เลือกได้ 1 accent ต่อ component
4. ไม่ใช้ gradient หลายสีหรือ glow; พื้นเข้มใช้สีทึบ
5. ไม่นำสี node/พู่ของโลโก้ (เขียว ม่วง แดง ฯลฯ) มาใช้ใน UI
6. ไม่ใช้ neutral-200 เป็นขอบของ form control

---

## 10. รายการรออนุมัติ

- ค่า HEX ทางการของ 5 สีหลัก (ปัจจุบันใช้ค่าจาก brief ซึ่งใกล้เคียงกับที่วัดจากภาพ)
- ramp ขั้นที่เสนอเพิ่ม (ทุกค่าที่ไม่ใช่ตัวหนาใน §2)
- ชุด Semantic colors
- ชุด Data visualization และผลทดสอบ CVD
