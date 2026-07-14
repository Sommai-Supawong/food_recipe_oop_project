from __future__ import annotations

from typing import Any


class Ingredient:
    """
    วัตถุดิบ 1 ชนิด

    ตัวอย่าง:
        ซื้อหมูสับ 1000 กรัม ราคา 140 บาท
        cost_per_unit = 140 / 1000 = 0.14 บาทต่อกรัม
    """

    def __init__(
        self,
        name: str,
        purchase_quantity: float,
        purchase_price: float,
        unit: str,
    ) -> None:
        if not name.strip():
            raise ValueError("ชื่อวัตถุดิบห้ามเป็นค่าว่าง")
        if purchase_quantity <= 0:
            raise ValueError("ปริมาณที่ซื้อต้องมากกว่า 0")
        if purchase_price < 0:
            raise ValueError("ราคาซื้อต้องไม่ติดลบ")
        if not unit.strip():
            raise ValueError("หน่วยห้ามเป็นค่าว่าง")

        self.name = name.strip()
        self.purchase_quantity = float(purchase_quantity)
        self.purchase_price = float(purchase_price)
        self.unit = unit.strip()

    @property
    def cost_per_unit(self) -> float:
        """ต้นทุนต่อ 1 หน่วย เช่น บาท/กรัม, บาท/มิลลิลิตร, บาท/ฟอง"""
        return self.purchase_price / self.purchase_quantity

    def calculate_cost(self, quantity_used: float) -> float:
        """คำนวณต้นทุนตามปริมาณที่นำไปใช้ในสูตร"""
        if quantity_used < 0:
            raise ValueError("ปริมาณที่ใช้ต้องไม่ติดลบ")
        return self.cost_per_unit * quantity_used

    def to_dict(self) -> dict[str, Any]:
        return {
            "name": self.name,
            "purchase_quantity": self.purchase_quantity,
            "purchase_price": self.purchase_price,
            "unit": self.unit,
        }

    @classmethod
    def from_dict(cls, data: dict[str, Any]) -> "Ingredient":
        return cls(
            name=data["name"],
            purchase_quantity=data["purchase_quantity"],
            purchase_price=data["purchase_price"],
            unit=data["unit"],
        )


class RecipeIngredient:
    """
    วัตถุดิบที่ถูกใช้ในสูตรอาหาร

    ประกอบด้วย:
    - ingredient: ข้อมูลวัตถุดิบและราคาซื้อ
    - quantity_used: ปริมาณที่ใช้จริงในอาหาร 1 จาน
    """

    def __init__(self, ingredient: Ingredient, quantity_used: float) -> None:
        if quantity_used <= 0:
            raise ValueError("ปริมาณวัตถุดิบที่ใช้ต้องมากกว่า 0")

        self.ingredient = ingredient
        self.quantity_used = float(quantity_used)

    @property
    def cost(self) -> float:
        return self.ingredient.calculate_cost(self.quantity_used)

    def to_dict(self) -> dict[str, Any]:
        return {
            "ingredient": self.ingredient.to_dict(),
            "quantity_used": self.quantity_used,
        }

    @classmethod
    def from_dict(cls, data: dict[str, Any]) -> "RecipeIngredient":
        return cls(
            ingredient=Ingredient.from_dict(data["ingredient"]),
            quantity_used=data["quantity_used"],
        )


class Recipe:
    """สูตรอาหาร 1 สูตร ซึ่งมีวัตถุดิบหลายรายการ"""

    def __init__(self, name: str) -> None:
        if not name.strip():
            raise ValueError("ชื่อสูตรอาหารห้ามเป็นค่าว่าง")

        self.name = name.strip()
        self.items: list[RecipeIngredient] = []

    def add_ingredient(
        self,
        ingredient: Ingredient,
        quantity_used: float,
    ) -> None:
        self.items.append(RecipeIngredient(ingredient, quantity_used))

    def remove_ingredient(self, ingredient_name: str) -> bool:
        for index, item in enumerate(self.items):
            if item.ingredient.name.lower() == ingredient_name.strip().lower():
                self.items.pop(index)
                return True
        return False

    @property
    def total_cost(self) -> float:
        return sum(item.cost for item in self.items)

    def to_dict(self) -> dict[str, Any]:
        return {
            "name": self.name,
            "items": [item.to_dict() for item in self.items],
        }

    @classmethod
    def from_dict(cls, data: dict[str, Any]) -> "Recipe":
        recipe = cls(data["name"])
        recipe.items = [
            RecipeIngredient.from_dict(item_data)
            for item_data in data.get("items", [])
        ]
        return recipe


class Food:
    """
    เมนูอาหาร

    เก็บ:
    - ชื่ออาหาร
    - หมวดหมู่
    - สูตรอาหาร
    - ราคาขาย
    - ต้นทุนรวม
    - กำไร
    """

    def __init__(
        self,
        name: str,
        category: str,
        selling_price: float,
        recipe: Recipe,
    ) -> None:
        if not name.strip():
            raise ValueError("ชื่ออาหารห้ามเป็นค่าว่าง")
        if not category.strip():
            raise ValueError("หมวดหมู่ห้ามเป็นค่าว่าง")
        if selling_price < 0:
            raise ValueError("ราคาขายต้องไม่ติดลบ")

        self.name = name.strip()
        self.category = category.strip()
        self.selling_price = float(selling_price)
        self.recipe = recipe

    @property
    def cost_price(self) -> float:
        return self.recipe.total_cost

    @property
    def profit(self) -> float:
        return self.selling_price - self.cost_price

    @property
    def profit_margin_percent(self) -> float:
        if self.selling_price == 0:
            return 0.0
        return (self.profit / self.selling_price) * 100

    def display(self) -> str:
        lines = [
            f"เมนู: {self.name}",
            f"หมวดหมู่: {self.category}",
            f"ชื่อสูตร: {self.recipe.name}",
            "วัตถุดิบ:",
        ]

        if not self.recipe.items:
            lines.append("  - ยังไม่มีวัตถุดิบ")
        else:
            for index, item in enumerate(self.recipe.items, start=1):
                ingredient = item.ingredient
                lines.append(
                    f"  {index}. {ingredient.name} "
                    f"{item.quantity_used:g} {ingredient.unit} "
                    f"= {item.cost:.2f} บาท"
                )

        lines.extend(
            [
                f"ต้นทุนรวม: {self.cost_price:.2f} บาท",
                f"ราคาขาย: {self.selling_price:.2f} บาท",
                f"กำไร: {self.profit:.2f} บาท",
                f"อัตรากำไรต่อราคาขาย: {self.profit_margin_percent:.2f}%",
            ]
        )
        return "\n".join(lines)

    def to_dict(self) -> dict[str, Any]:
        return {
            "name": self.name,
            "category": self.category,
            "selling_price": self.selling_price,
            "recipe": self.recipe.to_dict(),
        }

    @classmethod
    def from_dict(cls, data: dict[str, Any]) -> "Food":
        return cls(
            name=data["name"],
            category=data["category"],
            selling_price=data["selling_price"],
            recipe=Recipe.from_dict(data["recipe"]),
        )
