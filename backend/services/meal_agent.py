import json
from backend.services.gemini_service import GeminiService
from backend.engines.context_engine import ContextEngine

class MealAgent:
    @staticmethod
    def generate_meals(user_data: dict, context_metrics: dict) -> dict:
        """
        Generates the breakfast, lunch, and dinner plans.
        """
        # Load prompt from file
        try:
            with open("backend/prompts/meal_prompt.txt", "r") as f:
                prompt_template = f.read()
        except FileNotFoundError:
            # Fallback path if run from different dir
            with open("CookPilot AI/backend/prompts/meal_prompt.txt", "r") as f:
                prompt_template = f.read()

        system_instruction = (
            "You are CookPilot Meal Planner. Create a strict JSON output matching: "
            "{\n"
            "  \"breakfast\": { \"name\": \"...\", \"ingredients\": [\"...\"], \"prep_time_mins\": 10, \"cook_time_mins\": 15, \"description\": \"...\", \"leftover_reused_from_previous\": false, \"instructions\": [\"step 1\", \"step 2\"] },\n"
            "  \"lunch\": { \"name\": \"...\", \"ingredients\": [\"...\"], \"prep_time_mins\": 15, \"cook_time_mins\": 20, \"description\": \"...\", \"leftover_reused_from_previous\": false, \"instructions\": [\"step 1\", \"step 2\"] },\n"
            "  \"dinner\": { \"name\": \"...\", \"ingredients\": [\"...\"], \"prep_time_mins\": 15, \"cook_time_mins\": 20, \"description\": \"...\", \"leftover_reused_from_previous\": true, \"instructions\": [\"step 1\", \"step 2\"] }\n"
            "}"
        )
        
        prompt = prompt_template.format(
            name=user_data.get("name"),
            location=user_data.get("location"),
            budget_limit_inr=user_data.get("budget_limit_inr"),
            family_size=user_data.get("family_size"),
            dietary_preference=user_data.get("dietary_preference"),
            cooking_skill=user_data.get("cooking_skill"),
            daily_schedule=user_data.get("daily_schedule"),
            pantry_ingredients=user_data.get("pantry_ingredients"),
            available_cooking_time_mins=user_data.get("available_cooking_time_mins"),
            energy_mode=user_data.get("energy_mode"),
            context_metrics=json.dumps(context_metrics)
        )

        response_text = GeminiService.generate(
            prompt=prompt,
            system_instruction=system_instruction,
            json_mode=True
        )

        try:
            return json.loads(response_text)
        except Exception as e:
            # Fallback parsing/dummy response if JSON is malformed
            print(f"Error parsing MealAgent JSON: {e}. Raw response: {response_text}")
            # Attempt to strip markdown code blocks
            clean_text = response_text.replace("```json", "").replace("```", "").strip()
            return json.loads(clean_text)
stream = None
