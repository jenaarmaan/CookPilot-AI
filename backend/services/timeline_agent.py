import json
from typing import Dict
from backend.services.gemini_service import GeminiService

class TimelineAgent:
    @staticmethod
    def generate_timeline(schedule_text: str, meals: Dict) -> list:
        """
        Structures cooking and meal preparation tasks into a chronological timeline 
        that respects the user's schedule constraints.
        """
        system_instruction = (
            "You are the CookPilot Timeline Agent.\n"
            "Create a list of chronological cooking tasks that coordinate with the user's schedule.\n"
            "The timeline must cover breakfast, lunch, and dinner, including preparation, cooking, and packing (if they are away during lunch).\n"
            "Format the output as a strict JSON list of tasks, where each task is: \n"
            "  { \"time\": \"HH:MM AM/PM\", \"task\": \"Task description here...\" }\n"
            "Keep the time order chronological (earliest first).\n"
            "Do not include any markdown format tags. Output raw JSON list."
        )

        prompt = f"""
        User Daily Schedule: {schedule_text}
        Meal Details:
        {json.dumps(meals, indent=2)}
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
