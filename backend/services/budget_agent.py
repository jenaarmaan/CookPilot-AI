import json
from typing import List, Dict
from backend.services.gemini_service import GeminiService

class BudgetAgent:
    @staticmethod
    def analyze_budget(
        location: str,
        budget_limit: float,
        pantry_ingredients: List[str],
        meals: Dict
    ) -> dict:
        """
        Reconciles required ingredients against pantry, estimates grocery cost, 
        and flags cheaper alternatives if over budget.
        """
        # Gather all ingredients needed across all meals
        all_required = set()
        meal_map = {} # maps ingredient name to list of meal types
        
        for meal_type in ["breakfast", "lunch", "dinner"]:
            meal_data = meals.get(meal_type, {})
            ingredients = meal_data.get("ingredients", [])
            for ing in ingredients:
                ing_lower = ing.lower().strip()
                all_required.add(ing_lower)
                if ing_lower not in meal_map:
                    meal_map[ing_lower] = []
                # capitalize meal type (e.g. Breakfast, Lunch, Dinner)
                meal_map[ing_lower].append(meal_type.capitalize())

        # Determine which items are missing (done locally or via AI).
        # We let the AI estimate costs, priorities, and double check availability.
        system_instruction = (
            "You are the CookPilot Budget and Grocery Agent.\n"
            "Analyze the required ingredients, user's pantry, budget, and location.\n"
            "Estimate typical grocery item costs in INR (Indian Rupees) based on local rates in that location.\n"
            "Determine which items are missing and must be bought. If a required item is not in the pantry, it must be listed under missing_ingredients_to_buy.\n"
            "Provide cost estimations, a priority ranking (High/Medium/Low based on necessity to the meal), and specify where they are used.\n"
            "If the total cost exceeds the budget, suggest cheaper recipe substitutions (e.g. swapping paneer for tofu, or brand suggestions).\n"
            "Output JSON with exact fields:\n"
            "{\n"
            "  \"missing_ingredients_to_buy\": [\n"
            "    { \"ingredient\": \"...\", \"estimated_cost_inr\": 80, \"priority\": \"High\", \"used_in\": [\"Lunch\", \"Dinner\"] }\n"
            "  ],\n"
            "  \"estimated_total_cost_inr\": 250.0,\n"
            "  \"budget_status\": \"Within Budget\",\n"
            "  \"cheaper_alternatives\": [\"...\"]\n"
            "}"
        )

        prompt = f"""
        Location: {location}
        Budget Limit: INR {budget_limit}
        Pantry Ingredients: {pantry_ingredients}
        Required Ingredients and Meals:
        {json.dumps({ing: meals for ing, meals in meal_map.items()}, indent=2)}
        """

        response_text = GeminiService.generate(
            prompt=prompt,
            system_instruction=system_instruction,
            json_mode=True
        )

        try:
            res = json.loads(response_text)
        except Exception:
            clean_text = response_text.replace("```json", "").replace("```", "").strip()
            res = json.loads(clean_text)

        # Ensure uploader schema completeness
        res["total_ingredients_required"] = list(all_required)
        return res
