import json
from typing import List, Dict
from backend.services.gemini_service import GeminiService

class WasteAgent:
    @staticmethod
    def analyze_waste(
        pantry_ingredients: List[str],
        used_ingredients: List[str],
        local_waste_score_percent: int,
        local_risk_level: str
    ) -> dict:
        """
        Suggests how to avoid wasting unused pantry items and offers creative repurposing tips.
        """
        # Determine unused ingredients by case-insensitive difference
        used_clean = {u.lower().strip() for u in used_ingredients}
        unused = []
        for item in pantry_ingredients:
            item_clean = item.lower().strip()
            # If the item doesn't appear in any used ingredient, it's unused
            if not any(item_clean in u or u in item_clean for u in used_clean):
                unused.append(item)

        if not unused:
            return {
                "at_risk_unused_ingredients": [],
                "waste_prevention_suggestion": "Great job! All of your pantry ingredients are utilized in today's meal plan, representing zero immediate waste risk."
            }

        system_instruction = (
            "You are the CookPilot Waste Prevention Agent.\n"
            "Analyze the unused pantry items and recommend practical ways to reuse them tomorrow, freeze them, or repurpose them.\n"
            "Suggest a simple dish or soup idea that can incorporate these unused ingredients to prevent food waste.\n"
            "Output JSON with exact fields:\n"
            "{\n"
            "  \"at_risk_unused_ingredients\": [\"onion\", \"tomato\"],\n"
            "  \"waste_prevention_suggestion\": \"Use the remaining tomato and onion to make a vegetable soup tomorrow, or saute them into an omelette.\"\n"
            "}"
        )

        prompt = f"""
        Unused Pantry Ingredients: {unused}
        Local Waste Risk Level: {local_risk_level} (Score: {local_waste_score_percent}%)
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

        # Make sure we use the actual computed unused list if empty or missing
        if "at_risk_unused_ingredients" not in res or not res["at_risk_unused_ingredients"]:
            res["at_risk_unused_ingredients"] = unused

        return res
