from typing import List

class WasteScoringEngine:
    # A list of common perishable food items
    PERISHABLES = {
        "milk", "paneer", "tofu", "tomato", "onion", "coriander", "cilantro", 
        "spinach", "lettuce", "chicken", "meat", "fish", "curd", "yogurt", 
        "cheese", "cream", "mushroom", "banana", "apple", "bread", "cream",
        "potato", "garlic", "ginger", "lemon"
    }

    @classmethod
    def calculate_waste_risk(
        cls, 
        unused_ingredients: List[str], 
        leftovers_reused: bool
    ) -> dict:
        """
        Calculates a food waste risk score (0-100) and risk level (Low, Medium, High).
        Formula:
        - Base: 10 points per unused ingredient
        - Perishable multiplier: +15 points per unused ingredient that is highly perishable
        - Leftover mitigation: -25 points if leftovers are successfully reused in the daily plan
        """
        unused_count = len(unused_ingredients)
        
        # Calculate perishables count
        perishables_count = 0
        for item in unused_ingredients:
            item_clean = item.lower().strip()
            # Substring match against our common perishables set
            if any(p in item_clean or item_clean in p for p in cls.PERISHABLES):
                perishables_count += 1
                
        base_points = unused_count * 10
        perishable_points = perishables_count * 15
        leftover_mitigation = -25 if leftovers_reused else 0
        
        total_score = base_points + perishable_points + leftover_mitigation
        total_score = max(0, min(100, total_score))
        
        if total_score < 30:
            risk_level = "Low"
        elif total_score < 60:
            risk_level = "Medium"
        else:
            risk_level = "High"
            
        return {
            "waste_score": total_score,
            "risk_level": risk_level,
            "perishables_count": perishables_count,
            "leftovers_mitigated": leftovers_reused
        }
