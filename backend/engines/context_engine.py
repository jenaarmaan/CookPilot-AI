import re

class ContextEngine:
    @staticmethod
    def analyze_context(
        schedule_text: str,
        available_time_mins: int,
        cooking_skill: str,
        energy_mode: str
    ) -> dict:
        """
        Parses raw text inputs into structured planning context.
        """
        # 1. Determine Time Pressure
        if available_time_mins <= 30:
            time_pressure = "High"
        elif available_time_mins <= 60:
            time_pressure = "Medium"
        else:
            time_pressure = "Low"

        # 2. Determine Energy Need
        mode_lower = energy_mode.lower()
        if "gym" in mode_lower or "travel" in mode_lower:
            energy_need = "High"
        elif "exam" in mode_lower or "study" in mode_lower or "office" in mode_lower or "work" in mode_lower:
            energy_need = "Medium"
        else:
            energy_need = "Medium"

        # 3. Determine Protein Priority
        protein_priority = "gym" in mode_lower or "fitness" in mode_lower or "workout" in mode_lower

        # 4. Determine Meal Complexity
        skill_lower = cooking_skill.lower()
        if skill_lower == "beginner" or time_pressure == "High":
            meal_complexity = "Low"
        elif skill_lower == "advanced" and time_pressure == "Low":
            meal_complexity = "High"
        else:
            meal_complexity = "Medium"

        # 5. Extract Schedule Events for debugging/tracing
        events = []
        # Find time ranges (e.g. 9am-5pm, 6 PM)
        matches = re.findall(r'(\d+(?::\d+)?\s*(?:am|pm|AM|PM)?\s*-\s*\d+(?::\d+)?\s*(?:am|pm|AM|PM)?)', schedule_text)
        for m in matches:
            events.append(m)

        return {
            "time_pressure": time_pressure,
            "energy_need": energy_need,
            "protein_priority": protein_priority,
            "meal_complexity": meal_complexity,
            "detected_schedule_blocks": events
        }
