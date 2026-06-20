import json
from backend.services.gemini_service import GeminiService

class SubstitutionAgent:
    @staticmethod
    def get_substitutes(ingredient: str, dietary_preference: str) -> dict:
        """
        Suggests 3 alternatives for a single ingredient with match percentages and reasons.
        """
        system_instruction = (
            "You are the CookPilot Smart Substitution Engine.\n"
            "Suggest exactly 3 alternatives for a given ingredient that respect the dietary preference.\n"
            "Format the output as a strict JSON matching this structure:\n"
            "{\n"
            "  \"ingredient\": \"paneer\",\n"
            "  \"alternatives\": [\n"
            "    { \"name\": \"tofu\", \"match_percentage\": 95, \"reason\": \"Similar texture, high protein, soy-based dairy alternative.\" },\n"
            "    { \"name\": \"soya chunks\", \"match_percentage\": 85, \"reason\": \"Cheaper high-protein chewable alternative.\" },\n"
            "    { \"name\": \"chickpeas\", \"match_percentage\": 75, \"reason\": \"Legume alternative; requires boiling but offers solid texture.\" }\n"
            "  ]\n"
            "}"
        )

        prompt = f"""
        Ingredient to swap: {ingredient}
        Dietary Preference: {dietary_preference}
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
stream = None
