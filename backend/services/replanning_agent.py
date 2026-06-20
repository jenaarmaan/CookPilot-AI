import json
from typing import Dict
from backend.services.gemini_service import GeminiService

class ReplanningAgent:
    @staticmethod
    def replan(current_plan: Dict, change_type: str, ingredient: str, new_value: str = None) -> dict:
        """
        Dynamically adapts an existing meal plan when an ingredient is marked unavailable 
        or context parameters change, recalculating costs and timelines.
        """
        system_instruction = (
            "You are the CookPilot Adaptive Replanning Agent.\n"
            "Your job is to adapt an existing meal plan because of a change: e.g. an ingredient is missing.\n"
            "Do NOT regenerate the entire plan from scratch. Instead, swap out the missing ingredient with a viable alternative in the meals, modify the grocery list (remove the unavailable item and add the substitute with cost/priority), and adjust the cooking instructions and timeline steps.\n"
            "Return the FULL updated plan matching the exact JSON structure:\n"
            "{\n"
            "  \"meals\": { ... },\n"
            "  \"grocery_intelligence\": { ... },\n"
            "  \"pantry_metrics\": { ... },\n"
            "  \"cooking_timeline\": [ ... ],\n"
            "  \"feasibility_score\": 90,\n"
            "  \"why_this_plan\": \"...\",\n"
            "  \"insights\": [ ... ],\n"
            "  \"change_summary\": \"Swapped paneer for tofu in lunch and dinner, updated shopping list, and recalculated costs.\"\n"
            "}"
        )

        prompt = f"""
        Current Plan State:
        {json.dumps(current_plan, indent=2)}
        
        Change Event:
        - Change Type: {change_type}
        - Affected Ingredient: {ingredient}
        - New Parameter (if any): {new_value}
        
        Please provide the complete updated plan with the 'change_summary' explaining what was adapted.
        """

        response_text = GeminiService.generate(
            prompt=prompt,
            system_instruction=system_instruction,
            json_mode=True
        )

        try:
            return json.loads(response_text)
        except Exception:
            clean_text = response_text.replace("```json", "").replace("```", "").strip()
            return json.loads(clean_text)
