class FeasibilityEngine:
    @staticmethod
    def calculate_feasibility(
        budget_limit: float,
        estimated_cost: float,
        total_pantry_items_needed: int,
        missing_items_count: int,
        available_time_mins: int,
        total_required_time_mins: int,
        cooking_skill: str,
        meal_complexity: str
    ) -> dict:
        """
        Calculates a Meal Feasibility Score (0-100) as a weighted average of four fits:
        - Budget Fit (30%): How well the cost aligns with the budget limit.
        - Pantry Fit (30%): What percentage of the required ingredients are already in the pantry.
        - Time Fit (20%): How well the cooking time fits the available cooking time.
        - Skill Fit (20%): User skill tier vs the meal complexity tier.
        """
        # 1. Budget Fit
        if budget_limit <= 0:
            budget_fit = 100 if estimated_cost == 0 else 0
        elif estimated_cost <= budget_limit:
            budget_fit = 100
        else:
            over_budget_percent = ((estimated_cost - budget_limit) / budget_limit) * 100
            budget_fit = max(0, int(100 - over_budget_percent))

        # 2. Pantry Fit
        total_req_count = total_pantry_items_needed
        if total_req_count == 0:
            pantry_fit = 100
        else:
            available_count = total_req_count - missing_items_count
            pantry_fit = int((available_count / total_req_count) * 100)

        # 3. Time Fit
        if total_required_time_mins <= available_time_mins:
            time_fit = 100
        else:
            over_time_percent = ((total_required_time_mins - available_time_mins) / available_time_mins) * 100
            time_fit = max(0, int(100 - over_time_percent))

        # 4. Skill Fit
        skill_tiers = {"beginner": 1, "intermediate": 2, "advanced": 3}
        complexity_tiers = {"low": 1, "medium": 2, "high": 3}
        
        user_skill = skill_tiers.get(cooking_skill.lower(), 2)
        meal_comp = complexity_tiers.get(meal_complexity.lower(), 2)
        
        if user_skill >= meal_comp:
            skill_fit = 100
        else:
            skill_fit = 100 - (meal_comp - user_skill) * 25
            
        # Calculate Weighted Score
        weighted_score = (
            0.30 * budget_fit + 
            0.30 * pantry_fit + 
            0.20 * time_fit + 
            0.20 * skill_fit
        )
        
        return {
            "feasibility_score": int(weighted_score),
            "budget_fit": int(budget_fit),
            "pantry_fit": int(pantry_fit),
            "time_fit": int(time_fit),
            "skill_fit": int(skill_fit)
        }
