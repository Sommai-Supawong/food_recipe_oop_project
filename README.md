# Food Recipe OOP Project

## 1. ชื่อโปรเจกต์

Food Recipe OOP Project เป็นโปรเจกต์จัดการสูตรอาหารและคำนวณต้นทุนต่อจานด้วย Python แบบ Object-Oriented Programming พร้อมหน้าเว็บ Dashboard สำหรับดูข้อมูลเมนูจากไฟล์ JSON เดิม

## 2. คำอธิบายโปรเจกต์

ระบบนี้ใช้เก็บรายการอาหาร สูตรอาหาร วัตถุดิบ ราคาซื้อ ต้นทุน ราคาขาย กำไร และอัตรากำไร โดยมีทั้งโปรแกรมแบบ Command Line และหน้าเว็บที่รันได้ด้วย Python Standard Library ไม่ต้องติดตั้ง Flask หรือ Frontend Framework เพิ่ม

## 3. ความสามารถของระบบ

- เพิ่ม ค้นหา ลบ โหลด และบันทึกรายการอาหารผ่านคลาสจัดการข้อมูล
- คำนวณต้นทุนวัตถุดิบจากราคาซื้อและปริมาณที่ใช้จริง
- คำนวณต้นทุนรวม ราคาขาย กำไร และอัตรากำไรต่อเมนู
- อ่านและบันทึกข้อมูลในรูปแบบ JSON
- แสดง Dashboard หน้าเว็บพร้อมข้อมูลสรุป จำนวนเมนู ต้นทุนเฉลี่ย ราคาขายเฉลี่ย และกำไรรวม
- ค้นหา กรองหมวดหมู่ เรียงลำดับ และเปิดดูรายละเอียดสูตรอาหาร
- แสดงตารางวัตถุดิบ ปริมาณ ราคาซื้อ และต้นทุนที่ใช้ต่อจาน
- มี Unit Test สำหรับโมเดลและ Web API

## 4. เทคโนโลยีที่ใช้

- Python 3.10 ขึ้นไป
- Python Standard Library: `http.server`, `json`, `pathlib`, `unittest`
- HTML, CSS และ JavaScript แบบไม่ใช้ Framework
- Google Font: Kanit สำหรับหน้าเว็บ
- JSON สำหรับเก็บข้อมูลอาหารและวัตถุดิบ

## 5. แนวคิด OOP ที่ใช้

- `Ingredient`: แทนวัตถุดิบ 1 ชนิด พร้อมราคาซื้อและต้นทุนต่อหน่วย
- `RecipeIngredient`: เชื่อมวัตถุดิบกับปริมาณที่ใช้จริงในสูตร
- `Recipe`: เก็บรายการวัตถุดิบหลายรายการและคำนวณต้นทุนรวมของสูตร
- `Food`: เก็บชื่อเมนู หมวดหมู่ สูตร ราคาขาย ต้นทุน กำไร และอัตรากำไร
- `FoodManager`: จัดการชุดข้อมูลอาหารทั้งหมด เช่น เพิ่ม ค้นหา ลบ โหลด และบันทึก

## 6. โครงสร้างโฟลเดอร์และไฟล์

```text
food_recipe_oop_project/
├── web_app.py
├── main.py
├── run_web.bat
├── README.md
├── ui-improvement-prompt.txt
├── static/
│   ├── index.html
│   ├── styles.css
│   └── app.js
├── data/
│   ├── menu.json
│   └── ingredient_master.json
├── food_app/
│   ├── __init__.py
│   ├── models.py
│   └── manager.py
└── tests/
    ├── test_models.py
    └── test_web_app.py
```

## 7. หน้าที่ของแต่ละโฟลเดอร์และแต่ละไฟล์

- `web_app.py`: เปิด HTTP Server ให้บริการหน้าเว็บและ API `/api/data`
- `main.py`: โปรแกรมแบบ Command Line สำหรับจัดการรายการอาหาร
- `run_web.bat`: ไฟล์ช่วยรันหน้าเว็บบน Windows
- `README.md`: เอกสารอธิบายโปรเจกต์ วิธีรัน และวิธีทดสอบ
- `ui-improvement-prompt.txt`: ไฟล์คำสั่งสำหรับงานปรับปรุง UI
- `static/index.html`: โครงสร้างหน้า Dashboard
- `static/styles.css`: รูปแบบ UI, Layout, Modal และ Responsive Design
- `static/app.js`: โหลดข้อมูล จัดการ Search, Filter, Sort, Chart และ Modal
- `data/menu.json`: เก็บรายการอาหาร สูตร วัตถุดิบ ราคาขาย และข้อมูลที่เกี่ยวข้อง
- `data/ingredient_master.json`: เก็บข้อมูลวัตถุดิบและราคาซื้ออ้างอิง
- `food_app/__init__.py`: เปิดให้ import คลาสหลักจากแพ็กเกจ `food_app`
- `food_app/models.py`: คลาส OOP หลัก เช่น `Ingredient`, `RecipeIngredient`, `Recipe` และ `Food`
- `food_app/manager.py`: จัดการเพิ่ม ค้นหา ลบ โหลด และบันทึกข้อมูลอาหาร
- `tests/`: เก็บ Unit Test และ Web Test

## 8. รูปแบบข้อมูล JSON

`data/menu.json` เป็นรายการอาหารแบบ array โดยแต่ละเมนูมีโครงสร้างหลักดังนี้:

```json
{
  "name": "ชื่อเมนู",
  "category": "หมวดหมู่",
  "selling_price": 55,
  "recipe": {
    "name": "ชื่อสูตร",
    "items": [
      {
        "ingredient": {
          "name": "ชื่อวัตถุดิบ",
          "purchase_quantity": 1000,
          "purchase_price": 45,
          "unit": "กรัม"
        },
        "quantity_used": 200
      }
    ]
  }
}
```

`data/ingredient_master.json` เป็นข้อมูลวัตถุดิบอ้างอิง โดยใช้ชื่อวัตถุดิบเป็น key และเก็บ `purchase_quantity`, `purchase_price` และ `unit`

## 9. สูตรคำนวณต้นทุนและกำไร

```text
ต้นทุนต่อหน่วย = ราคาซื้อทั้งหมด / ปริมาณที่ซื้อทั้งหมด

ต้นทุนวัตถุดิบที่ใช้ = ต้นทุนต่อหน่วย × ปริมาณที่ใช้ต่อจาน

ต้นทุนอาหาร = ผลรวมต้นทุนวัตถุดิบทั้งหมดในสูตร

กำไร = ราคาขาย - ต้นทุนอาหาร

อัตรากำไรต่อราคาขาย (%) = (กำไร / ราคาขาย) × 100
```

ตัวอย่าง: ซื้อหมูสับ 1000 กรัม ราคา 145 บาท ต้นทุนต่อกรัมคือ 0.145 บาท ถ้าใช้ 120 กรัม ต้นทุนหมูสับในจานนั้นคือ 17.40 บาท

## 10. ความต้องการของระบบ

- Python 3.10 หรือใหม่กว่า
- ระบบปฏิบัติการ Windows, macOS หรือ Linux
- Browser รุ่นใหม่ เช่น Chrome, Edge, Firefox หรือ Safari
- ไม่ต้องติดตั้ง dependency เพิ่มสำหรับการรันเว็บหรือ Unit Test

## 11. วิธี Clone จาก Git

```bash
git clone <repository-url>
cd food_recipe_oop_project
```

ถ้าได้รับโปรเจกต์เป็นไฟล์ zip ให้แตกไฟล์แล้วเปิด Terminal หรือ Command Prompt ที่โฟลเดอร์ `food_recipe_oop_project`

## 12. วิธีตรวจสอบ Python

```bash
python --version
```

บางเครื่องบน Windows อาจใช้คำสั่งนี้ได้:

```bash
py --version
```

ถ้าคำสั่ง `py` ใช้ไม่ได้ ให้ใช้ `python` แทน

## 13. วิธีรันโปรแกรม Console

```bash
python main.py
```

หรือบน Windows บางเครื่อง:

```bash
py main.py
```

โปรแกรม Console ใช้สำหรับทำงานกับข้อมูลอาหารผ่านเมนูข้อความใน Terminal

## 14. วิธีรันหน้าเว็บ

รัน Web Server ด้วยคำสั่ง:

```bash
python web_app.py
```

ถ้าต้องการรันผ่านไฟล์ batch บน Windows:

```bash
run_web.bat
```

ถ้าคำสั่ง `py` ใช้ไม่ได้ ให้ใช้:

```bash
python web_app.py
```

สามารถเปลี่ยนพอร์ตได้ เช่น:

```bash
python web_app.py --port 8080
```

ถ้าไม่ต้องการให้เปิด Browser อัตโนมัติ:

```bash
python web_app.py --no-browser
```

## 15. URL สำหรับเปิดหน้าเว็บ

เมื่อรัน `python web_app.py` แล้ว เปิด Browser ไปที่:

```text
http://127.0.0.1:8000
```

หน้าเว็บจะโหลดข้อมูลจาก API:

```text
http://127.0.0.1:8000/api/data
```

## 16. วิธีหยุด Web Server

ขณะ Web Server ทำงาน Terminal อาจดูเหมือนนิ่ง เพราะโปรแกรมกำลังรอรับ Request จาก Browser ซึ่งเป็นพฤติกรรมปกติ

หยุด Server ได้ด้วย:

```text
Ctrl + C
```

## 17. วิธีรัน Unit Test

```bash
python -m unittest discover -s tests -v
```

หรือบน Windows บางเครื่อง:

```bash
py -m unittest discover -s tests -v
```

Unit Test จะตรวจสอบการคำนวณต้นทุน กำไร และ route หลักของหน้าเว็บ/API

## 18. วิธีแก้ปัญหาเบื้องต้น

- เปิดเว็บไม่ได้: ตรวจสอบว่า `python web_app.py` ยังทำงานอยู่ และใช้ URL `http://127.0.0.1:8000`
- พอร์ต 8000 ถูกใช้แล้ว: รันด้วย `python web_app.py --port 8080`
- API โหลดข้อมูลไม่ได้: ตรวจสอบว่าไฟล์ `data/menu.json` ยังอยู่และ JSON ถูกต้อง
- หน้าเว็บไม่อัปเดต: กด Refresh หรือ Hard Refresh ใน Browser
- คำสั่ง `py` ใช้ไม่ได้: ใช้ `python` แทน
- Unit Test ไม่ผ่าน: อ่านข้อความ error และตรวจสอบว่าไม่ได้เปลี่ยนรูปแบบข้อมูล JSON หรือ endpoint เดิม

## 19. หมายเหตุเกี่ยวกับราคาวัตถุดิบ

`purchase_quantity` และ `quantity_used` ต้องใช้หน่วยเดียวกัน เช่น กรัมกับกรัม มิลลิลิตรกับมิลลิลิตร หรือฟองกับฟอง

ตัวอย่างที่ถูกต้อง:

```text
ซื้อหมู 1000 กรัม ใช้ 120 กรัม
ซื้อน้ำมัน 1000 มล. ใช้ 15 มล.
ซื้อไข่ 30 ฟอง ใช้ 2 ฟอง
```

ถ้าข้อมูลจริงซื้อเป็นกิโลกรัมแต่สูตรใช้กรัม ควรแปลงปริมาณซื้อเป็นกรัมก่อนบันทึก เช่น 1 กิโลกรัม = 1000 กรัม

ราคาวัตถุดิบในไฟล์ JSON เป็นข้อมูลตัวอย่าง ควรปรับตามราคาซื้อจริงของร้านเพื่อให้ต้นทุนและกำไรแม่นยำ

## 20. แนวทางพัฒนาต่อ

- เพิ่มหน้าจอเพิ่ม/แก้ไขเมนูผ่านเว็บ
- เพิ่มการ export รายงานเป็น CSV
- เพิ่มกราฟเปรียบเทียบต้นทุนและกำไรตามหมวดหมู่
- เพิ่มระบบตรวจสอบหน่วยวัตถุดิบก่อนบันทึก
- เพิ่มชุดข้อมูลราคาวัตถุดิบตามวันที่ เพื่อดูประวัติต้นทุน
- เพิ่ม test สำหรับ JavaScript และ responsive behavior ถ้ามีเครื่องมือทดสอบ frontend ในอนาคต
