from __future__ import annotations

import json
from pathlib import Path

from .models import Food


class FoodManager:
    """คลาสสำหรับจัดการรายการอาหารทั้งหมดและบันทึกเป็น JSON"""

    def __init__(self) -> None:
        self.foods: list[Food] = []

    def add_food(self, food: Food) -> None:
        if self.find_food(food.name) is not None:
            raise ValueError(f"มีเมนูชื่อ '{food.name}' อยู่แล้ว")
        self.foods.append(food)

    def find_food(self, name: str) -> Food | None:
        target = name.strip().lower()
        for food in self.foods:
            if food.name.lower() == target:
                return food
        return None

    def remove_food(self, name: str) -> bool:
        food = self.find_food(name)
        if food is None:
            return False
        self.foods.remove(food)
        return True

    def save_to_json(self, file_path: str | Path) -> None:
        path = Path(file_path)
        path.parent.mkdir(parents=True, exist_ok=True)

        data = [food.to_dict() for food in self.foods]
        path.write_text(
            json.dumps(data, ensure_ascii=False, indent=2),
            encoding="utf-8",
        )

    def load_from_json(self, file_path: str | Path) -> None:
        path = Path(file_path)

        if not path.exists():
            self.foods = []
            return

        raw_data = json.loads(path.read_text(encoding="utf-8"))
        self.foods = [Food.from_dict(food_data) for food_data in raw_data]

    def get_summary(self) -> dict[str, float | int]:
        total_cost = sum(food.cost_price for food in self.foods)
        total_sales = sum(food.selling_price for food in self.foods)
        total_profit = sum(food.profit for food in self.foods)

        return {
            "menu_count": len(self.foods),
            "total_cost": total_cost,
            "total_sales": total_sales,
            "total_profit": total_profit,
        }
