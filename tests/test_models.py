import unittest

from food_app import Food, Ingredient, Recipe


class FoodModelTest(unittest.TestCase):
    def test_cost_and_profit(self) -> None:
        pork = Ingredient(
            name="หมูสับ",
            purchase_quantity=1000,
            purchase_price=140,
            unit="กรัม",
        )

        recipe = Recipe("สูตรทดสอบ")
        recipe.add_ingredient(pork, 100)

        food = Food(
            name="กะเพราหมูสับ",
            category="ข้าวจานเดียว",
            selling_price=50,
            recipe=recipe,
        )

        self.assertAlmostEqual(food.cost_price, 14.0)
        self.assertAlmostEqual(food.profit, 36.0)
        self.assertAlmostEqual(food.profit_margin_percent, 72.0)


if __name__ == "__main__":
    unittest.main()
