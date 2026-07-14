from pathlib import Path

from food_app import Food, FoodManager, Ingredient, Recipe


DATA_FILE = Path("data/menu.json")


def input_float(message: str, minimum: float = 0.0) -> float:
    while True:
        try:
            value = float(input(message))
            if value < minimum:
                print(f"กรุณากรอกค่าตั้งแต่ {minimum} ขึ้นไป")
                continue
            return value
        except ValueError:
            print("กรุณากรอกเป็นตัวเลข")


def create_food_from_input() -> Food:
    print("\n=== เพิ่มเมนูอาหาร ===")
    food_name = input("ชื่ออาหาร: ").strip()
    category = input("หมวดหมู่: ").strip()
    selling_price = input_float("ราคาขายต่อจาน (บาท): ")

    recipe_name = input("ชื่อสูตรอาหาร: ").strip()
    recipe = Recipe(recipe_name)

    ingredient_count = int(
        input_float("จำนวนวัตถุดิบในสูตร: ", minimum=1)
    )

    for index in range(1, ingredient_count + 1):
        print(f"\nวัตถุดิบรายการที่ {index}")
        name = input("ชื่อวัตถุดิบ: ").strip()
        purchase_quantity = input_float(
            "ปริมาณที่ซื้อทั้งหมด: ",
            minimum=0.000001,
        )
        unit = input("หน่วย เช่น กรัม, มล., ฟอง: ").strip()
        purchase_price = input_float("ราคาซื้อทั้งหมด (บาท): ")
        quantity_used = input_float(
            f"ปริมาณที่ใช้ต่อ 1 จาน ({unit}): ",
            minimum=0.000001,
        )

        ingredient = Ingredient(
            name=name,
            purchase_quantity=purchase_quantity,
            purchase_price=purchase_price,
            unit=unit,
        )
        recipe.add_ingredient(ingredient, quantity_used)

    return Food(
        name=food_name,
        category=category,
        selling_price=selling_price,
        recipe=recipe,
    )


def show_all_foods(manager: FoodManager) -> None:
    print("\n=== รายการอาหารทั้งหมด ===")

    if not manager.foods:
        print("ยังไม่มีข้อมูลอาหาร")
        return

    for index, food in enumerate(manager.foods, start=1):
        print(
            f"{index}. {food.name} | "
            f"ต้นทุน {food.cost_price:.2f} บาท | "
            f"ขาย {food.selling_price:.2f} บาท | "
            f"กำไร {food.profit:.2f} บาท"
        )


def show_food_detail(manager: FoodManager) -> None:
    name = input("กรอกชื่ออาหารที่ต้องการดู: ").strip()
    food = manager.find_food(name)

    if food is None:
        print("ไม่พบเมนูอาหาร")
        return

    print("\n" + food.display())


def delete_food(manager: FoodManager) -> None:
    name = input("กรอกชื่ออาหารที่ต้องการลบ: ").strip()

    if manager.remove_food(name):
        manager.save_to_json(DATA_FILE)
        print("ลบข้อมูลและบันทึกเรียบร้อย")
    else:
        print("ไม่พบเมนูอาหาร")


def show_summary(manager: FoodManager) -> None:
    summary = manager.get_summary()
    print("\n=== สรุปข้อมูล ===")
    print(f"จำนวนเมนู: {summary['menu_count']} เมนู")
    print(f"ต้นทุนรวมทุกเมนู: {summary['total_cost']:.2f} บาท")
    print(f"ยอดขายรวมทุกเมนู: {summary['total_sales']:.2f} บาท")
    print(f"กำไรรวมทุกเมนู: {summary['total_profit']:.2f} บาท")


def main() -> None:
    manager = FoodManager()
    manager.load_from_json(DATA_FILE)

    while True:
        print(
            """
==============================
 ระบบจัดการเมนูและต้นทุนอาหาร
==============================
1. เพิ่มเมนูอาหาร
2. แสดงรายการอาหารทั้งหมด
3. แสดงรายละเอียดเมนู
4. ลบเมนูอาหาร
5. แสดงสรุปต้นทุนและกำไร
6. บันทึกข้อมูล
0. ออกจากโปรแกรม
"""
        )

        choice = input("เลือกเมนู: ").strip()

        try:
            if choice == "1":
                food = create_food_from_input()
                manager.add_food(food)
                manager.save_to_json(DATA_FILE)
                print("\nเพิ่มเมนูและบันทึกข้อมูลเรียบร้อย")
                print(food.display())

            elif choice == "2":
                show_all_foods(manager)

            elif choice == "3":
                show_food_detail(manager)

            elif choice == "4":
                delete_food(manager)

            elif choice == "5":
                show_summary(manager)

            elif choice == "6":
                manager.save_to_json(DATA_FILE)
                print("บันทึกข้อมูลเรียบร้อย")

            elif choice == "0":
                manager.save_to_json(DATA_FILE)
                print("บันทึกข้อมูลและออกจากโปรแกรม")
                break

            else:
                print("กรุณาเลือกเมนู 0-6")

        except ValueError as error:
            print(f"เกิดข้อผิดพลาด: {error}")
        except OSError as error:
            print(f"ไม่สามารถอ่านหรือบันทึกไฟล์ได้: {error}")


if __name__ == "__main__":
    main()
