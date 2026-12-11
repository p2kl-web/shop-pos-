"""Generate db/demo_seed.sql + demo product images (all data is fictional).

Usage:  python db/make_demo_seed.py [--today YYYY-MM-DD]
Then:   mysql -uroot shoppos_demo < db/schema.sql && mysql -uroot shoppos_demo < db/demo_seed.sql
Demo login password: demo1234
"""
import argparse
import datetime as dt
import json
import os
import random

from PIL import Image, ImageDraw

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
IMG_DIR = os.path.join(ROOT, "image", "uploads", "demo")

PAYMENTS = ["สด", "แม่มณี", "พร้อมเพย์", "ออมสิน", "กสิกร", "ไทยพาณิชย์"]
PAY_WEIGHTS = [52, 6, 22, 4, 10, 6]

# (category, colour, icon shape, [(product, unit, price), ...]) — names and prices are invented
CATALOG = [
    ("ตะปู", "#8D99AE", "nail", [("ตะปู 1\"", "ขีด", 12), ("ตะปู 2\"", "ขีด", 12), ("ตะปู 3\"", "กิโล", 45),
                                 ("ตะปู 4\"", "กิโล", 45), ("ตะปูคอนกรีต 2\"", "กล่อง", 65), ("ตะปูหัวร่ม", "กิโล", 70)]),
    ("ท่อpvc", "#4D96FF", "pipe", [("ท่อ PVC 1/2\" ชั้น 8.5", "เส้น", 65), ("ท่อ PVC 3/4\" ชั้น 8.5", "เส้น", 85),
                                   ("ท่อ PVC 1\" ชั้น 8.5", "เส้น", 120), ("ท่อ PVC 2\" ชั้น 5", "เส้น", 210),
                                   ("ท่อ PVC 4\" ชั้น 5", "เส้น", 420)]),
    ("อุปกรณ์ข้อต่อpvc", "#6BCB77", "elbow", [("ข้องอ 90° 1/2\"", "ตัว", 6), ("ข้องอ 45° 3/4\"", "ตัว", 9),
                                              ("สามทาง 1/2\"", "ตัว", 8), ("ข้อต่อตรง 1\"", "ตัว", 12),
                                              ("ฝาครอบ 2\"", "ตัว", 18), ("ต่อตรงเกลียวนอก 1/2\"", "ตัว", 7)]),
    ("หินทราย", "#C9A66B", "pile", [("ทรายหยาบ", "คิว", 650), ("ทรายละเอียด", "คิว", 700),
                                    ("หิน 3/4", "คิว", 750), ("ทรายถุง", "ถุง", 35)]),
    ("เหล็ก", "#5C677D", "bars", [("เหล็กเส้น RB 6 มม.", "เส้น", 75), ("เหล็กข้ออ้อย DB 12 มม.", "เส้น", 210),
                                  ("เหล็กกล่อง 1x1\"", "เส้น", 260), ("ลวดผูกเหล็ก", "กิโล", 55)]),
    ("ท่อไฟฟ้า", "#FFB830", "conduit", [("ท่อร้อยสายไฟ 1/2\" ขาว", "เส้น", 38), ("ท่อร้อยสายไฟ 3/4\" ขาว", "เส้น", 52),
                                        ("ข้องอท่อไฟ 1/2\"", "ตัว", 5), ("กล่องพักสาย 2x4", "อัน", 15)]),
    ("แปรงทาสี", "#FF6B6B", "brush", [("แปรงทาสี 1\"", "อัน", 25), ("แปรงทาสี 2\"", "อัน", 35),
                                      ("แปรงทาสี 4\"", "อัน", 65), ("ลูกกลิ้งทาสี 10\"", "อัน", 120)]),
    ("ก๊อกน้ำ", "#48CAE4", "tap", [("ก๊อกน้ำสนาม 1/2\"", "ตัว", 85), ("ก๊อกอ่างล้างจาน", "ตัว", 350),
                                   ("ก๊อกบอลวาล์ว", "ตัว", 120), ("สายน้ำดี 16\"", "เส้น", 95)]),
    ("วาล์ว", "#2EC4B6", "valve", [("บอลวาล์ว PVC 1/2\"", "ตัว", 45), ("บอลวาล์ว PVC 1\"", "ตัว", 75),
                                   ("เช็ควาล์ว 1\"", "ตัว", 180), ("ประตูน้ำทองเหลือง 3/4\"", "ตัว", 260)]),
    ("กระดาษทราย", "#E9C46A", "sheet", [("กระดาษทราย เบอร์ 80", "แผ่น", 10), ("กระดาษทราย เบอร์ 120", "แผ่น", 10),
                                        ("กระดาษทรายน้ำ เบอร์ 400", "แผ่น", 12)]),
    ("ปูน", "#A8A8A8", "bag", [("ปูนซีเมนต์ ตราช้าง (ตัวอย่าง)", "ถุง", 155), ("ปูนก่อสำเร็จรูป", "ถุง", 110),
                               ("ปูนฉาบสำเร็จรูป", "ถุง", 120), ("ปูนกาวปูกระเบื้อง", "ถุง", 185)]),
    ("สารเคมี", "#9B5DE5", "bottle", [("น้ำยากันซึม 1 ล.", "ขวด", 180), ("ทินเนอร์ 1 ปอนด์", "ขวด", 45),
                                      ("น้ำยาล้างท่อ", "ขวด", 85)]),
    ("กระเบื้องมุงหลังคา", "#E76F51", "tile", [("กระเบื้องลอนคู่ 50x120", "แผ่น", 58), ("ครอบหลังคาลอนคู่", "แผ่น", 45),
                                               ("แผ่นโปร่งแสง", "แผ่น", 220)]),
    ("สังกะสี", "#90A4AE", "wave", [("สังกะสีลอน 6 ฟุต", "แผ่น", 135), ("สังกะสีลอน 8 ฟุต", "แผ่น", 175),
                                    ("ตะปูยิงหลังคา", "กล่อง", 150)]),
    ("เครื่องมือช่าง", "#F4A261", "hammer", [("ค้อนหงอน", "อัน", 180), ("ตลับเมตร 5 ม.", "อัน", 120),
                                             ("เกรียงก่อ", "อัน", 75), ("ระดับน้ำ 12\"", "อัน", 160),
                                             ("ใบตัดเหล็ก 4\"", "ใบ", 25), ("เลื่อยลันดา", "อัน", 220)]),
    ("กาว", "#06D6A0", "tube", [("กาวทาท่อ PVC 50 ก.", "ขวด", 35), ("กาวซิลิโคน", "หลอด", 95),
                                ("กาวยาแนว 1 กก.", "ถุง", 60), ("เทปพันเกลียว", "ม้วน", 15)]),
]

FIRST = ["ช่างสมชาย", "ช่างวิทย์", "ช่างหนุ่ม", "ช่างเอก", "ป้าแดง", "ลุงสมศักดิ์", "คุณนิด", "คุณต้น",
         "หจก.รุ่งเรืองก่อสร้าง", "บ้านสวนรีสอร์ท", "ร้านกาแฟมุมสุข", "คุณมาลี", "ช่างโอ๊ต", "ผู้รับเหมาเก่ง"]
VILLAGES = ["หมู่ 3 ต.นาโยงเหนือ", "ซ.สุขใจ 2", "หมู่บ้านพฤกษา", "ถ.ราษฎร์อุทิศ", "หมู่ 7 ต.บ้านโพธิ์"]
NOTES = ["", "", "", "", "ส่งก่อนเที่ยง", "ลูกค้าประจำ", "โทรก่อนส่ง", "รับของหน้าร้านพรุ่งนี้"]


def sql_str(s):
    return "'" + str(s).replace("\\", "\\\\").replace("'", "''") + "'"


def draw_icon(path, colour, shape):
    """Simple flat product illustration (no text so no font issues)."""
    W = 360
    im = Image.new("RGB", (W, W), "#FFF2F2")
    d = ImageDraw.Draw(im)
    d.rounded_rectangle([20, 20, W - 20, W - 20], radius=40, fill=colour)
    c = "#FFFFFF"
    dark = "#2D336B"
    if shape == "nail":
        for x in (120, 180, 240):
            d.rectangle([x - 6, 90, x + 6, 250], fill=c); d.rectangle([x - 22, 80, x + 22, 95], fill=c)
            d.polygon([(x - 6, 250), (x + 6, 250), (x, 280)], fill=c)
    elif shape in ("pipe", "conduit"):
        for i, y in enumerate((110, 170, 230)):
            d.rounded_rectangle([60, y, 300, y + 40], radius=20, fill=c)
            d.ellipse([280, y, 320, y + 40], fill=dark if shape == "pipe" else "#FFF2F2")
    elif shape == "elbow":
        d.arc([90, 90, 290, 290], 180, 270, fill=c, width=45)
        d.rectangle([68, 185, 113, 270], fill=c); d.rectangle([185, 68, 270, 113], fill=c)
    elif shape == "pile":
        d.polygon([(60, 280), (180, 100), (300, 280)], fill=c)
        for x, y in ((150, 230), (200, 200), (180, 250), (230, 255), (130, 260)):
            d.ellipse([x - 8, y - 8, x + 8, y + 8], fill=colour)
    elif shape == "bars":
        for x in (100, 150, 200, 250):
            d.rectangle([x - 12, 70, x + 12, 290], fill=c)
            for y in range(85, 290, 28):
                d.line([x - 12, y, x + 12, y + 10], fill=colour, width=4)
    elif shape == "brush":
        d.rectangle([160, 60, 200, 170], fill=dark); d.rectangle([120, 170, 240, 200], fill="#BBBBBB")
        d.rectangle([115, 200, 245, 300], fill=c)
    elif shape == "tap":
        d.rectangle([80, 120, 260, 160], fill=c); d.rectangle([220, 160, 260, 230], fill=c)
        d.rectangle([150, 80, 190, 120], fill=c); d.rectangle([120, 70, 220, 90], fill=c)
        d.ellipse([228, 245, 252, 275], fill="#FFFFFF")
    elif shape == "valve":
        d.rectangle([60, 160, 300, 210], fill=c); d.ellipse([130, 120, 230, 250], fill=c)
        d.rectangle([170, 70, 190, 130], fill=dark); d.rectangle([120, 60, 240, 80], fill=dark)
    elif shape == "sheet":
        for i in range(3):
            d.rectangle([90 + i * 25, 80 + i * 25, 250 + i * 25, 260 + i * 25], fill=c, outline=colour, width=4)
    elif shape == "bag":
        d.rounded_rectangle([90, 80, 270, 300], radius=20, fill=c)
        d.rectangle([90, 150, 270, 200], fill=dark)
    elif shape == "bottle":
        d.rectangle([155, 60, 205, 110], fill=dark); d.rounded_rectangle([110, 110, 250, 300], radius=30, fill=c)
        d.rectangle([110, 170, 250, 230], fill=colour)
    elif shape in ("tile", "wave"):
        for y in (100, 170, 240):
            for x in range(60, 300, 60):
                d.chord([x, y - 30, x + 60, y + 30], 0, 180, fill=c)
    elif shape == "hammer":
        d.rectangle([165, 140, 195, 310], fill=dark); d.rounded_rectangle([90, 80, 270, 145], radius=12, fill=c)
    elif shape == "tube":
        d.rounded_rectangle([100, 120, 260, 230], radius=25, fill=c); d.rectangle([260, 155, 310, 195], fill=dark)
    im.save(path, optimize=True)


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--today", default=dt.date.today().isoformat())
    ap.add_argument("--days", type=int, default=75)
    args = ap.parse_args()
    today = dt.date.fromisoformat(args.today)
    rnd = random.Random(2569)
    os.makedirs(IMG_DIR, exist_ok=True)

    out = ["-- Demo data for Shop POS (fictional products, prices and customers)",
           "-- Load after db/schema.sql. Login password: demo1234", "SET NAMES utf8mb4;", ""]

    out.append("INSERT INTO payment (id, name) VALUES " +
               ", ".join(f"({i + 1}, {sql_str(p)})" for i, p in enumerate(PAYMENTS)) + ";")

    cats, images, products = [], [], []
    for ci, (cname, colour, shape, items) in enumerate(CATALOG, start=1):
        cats.append(f"({ci}, {sql_str(cname)})")
        fname = f"cat{ci:02d}.png"
        draw_icon(os.path.join(IMG_DIR, fname), colour, shape)
        images.append(f"({ci}, {sql_str('image/uploads/demo/' + fname)})")
        for name, unit, price in items:
            products.append(dict(id=len(products) + 1, name=name, unit=unit, price=price, cat=[ci], img=ci))
    null_img = len(CATALOG) + 1
    images.append(f"({null_img}, 'image/uploads/null.jpg')")
    # a couple of products in two categories (e.g. PVC glue is also a PVC accessory)
    for p in products:
        if p["name"].startswith("กาวทาท่อ") or p["name"].startswith("เทปพันเกลียว"):
            p["cat"] = [16, 3]

    out.append("INSERT INTO catagory (id, name) VALUES " + ", ".join(cats) + ";")
    out.append("INSERT INTO image (id, path) VALUES " + ", ".join(images) + ";")
    out.append("INSERT INTO product (id, name, img, price, unit, catagory) VALUES\n  " + ",\n  ".join(
        f"({p['id']}, {sql_str(p['name'])}, {p['img']}, {p['price']}, {sql_str(p['unit'])}, "
        f"{sql_str(json.dumps(json.dumps(p['cat'])))})" for p in products) + ";")

    # popularity: cheap consumables sell more often
    weights = [max(1.0, 40 / (p["price"] ** 0.5)) for p in products]

    bills = []
    for back in range(args.days, -1, -1):
        day = today - dt.timedelta(days=back)
        n = rnd.randint(3, 7) + (2 if day.weekday() == 5 else 0) - (2 if day.weekday() == 6 else 0)
        n = int(n * (1 + (args.days - back) / args.days * 0.35))  # gentle growth
        if back == 0:
            n = 9
        for _ in range(max(n, 1)):
            hour = rnd.choices(range(7, 19), weights=[3, 6, 8, 8, 6, 4, 5, 7, 8, 7, 5, 3])[0]
            if back == 0:
                hour = rnd.randint(8, 17)
            t = dt.datetime.combine(day, dt.time(hour, rnd.randint(0, 59), rnd.randint(0, 59)))
            bills.append(t)
    bills.sort()

    rows = []
    for t in bills:
        k = rnd.choices([1, 2, 3, 4, 5], weights=[30, 30, 20, 12, 8])[0]
        picks = rnd.sample(range(len(products)), k=k) if k > 1 else rnd.choices(range(len(products)), weights=weights)
        detail, total = [], 0
        for i in picks:
            p = products[i]
            cnt = rnd.choice([1, 1, 2, 2, 3, 4, 5, 10]) if p["price"] < 100 else rnd.choice([1, 1, 1, 2, 3])
            detail.append({"id": str(p["id"]), "name": p["name"], "price": p["price"], "unit": p["unit"],
                           "cat": p["cat"], "count": cnt})
            total += p["price"] * cnt
        delivery = total > 1500 and rnd.random() < 0.55 or rnd.random() < 0.08
        money = total
        if total > 300 and rnd.random() < 0.3:
            money = total - total % 10 if total % 10 else total - 10  # round-down discount
        payment = rnd.choices(range(1, 7), weights=PAY_WEIGHTS)[0]
        accept = 0 if rnd.random() < (0.25 if delivery else 0.04) else 1
        if (t.date() - today).days < -20 and accept == 0 and rnd.random() < 0.6:
            accept = 1  # old debts mostly settled
        r = rnd.random()
        cust = rnd.choice(FIRST)
        if delivery:
            bill = {"type": 1, "name": cust, "address": f"{rnd.randint(1, 199)}/{rnd.randint(1, 9)} {rnd.choice(VILLAGES)}",
                    "tel": f"08{rnd.randint(0, 9)}-xxx-{rnd.randint(1000, 9999)}", "more": rnd.choice(NOTES)}
            name = cust
        elif r < 0.25:
            bill = {"type": 0, "name": cust, "tel": "", "more": rnd.choice(NOTES)}
            name = cust
        else:
            bill = {"type": -1}
            name = "สด"
        pay = money
        if payment == 1 and accept == 1 and not delivery:
            for step in (20, 50, 100, 500, 1000):
                if money <= step * 10:
                    pay = -(-money // step) * step
                    break
        rows.append((name, money, 0 if delivery else 1, payment, accept, t, detail, bill, pay))

    vals = []
    for (name, money, cash, payment, accept, t, detail, bill, pay) in rows:
        vals.append(f"({sql_str(name)}, {money}, {cash}, {payment}, {accept}, '{t:%Y-%m-%d %H:%M:%S}', "
                    f"{sql_str(json.dumps(detail, ensure_ascii=False))}, {sql_str(json.dumps(bill, ensure_ascii=False))}, "
                    f"'{{}}', {pay})")
    for i in range(0, len(vals), 100):
        out.append("INSERT INTO history (name, money, cash, payment, accept, time, detail, bill, old, pay) VALUES\n  "
                   + ",\n  ".join(vals[i:i + 100]) + ";")

    out.append("INSERT INTO app_password (id, pass_hash) VALUES (1, SHA2('demo1234', 256));")
    with open(os.path.join(ROOT, "db", "demo_seed.sql"), "w", encoding="utf-8", newline="\n") as f:
        f.write("\n".join(out) + "\n")
    print(f"{len(CATALOG)} categories, {len(products)} products, {len(rows)} bills -> db/demo_seed.sql")


if __name__ == "__main__":
    main()
