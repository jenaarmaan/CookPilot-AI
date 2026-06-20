from typing import List

class PantryEngine:
    @staticmethod
    def calculate_utilization(pantry_ingredients: List[str], required_ingredients: List[str]) -> dict:
        """
        Calculates how effectively the user's current pantry is utilized.
        Performs case-insensitive substring matching.
        """
        if not pantry_ingredients:
            return {
                "utilization_score": 0,
                "used_pantry_ingredients": [],
                "unused_pantry_ingredients": []
            }
        
        used_pantry = []
        unused_pantry = []
        
        # Clean required ingredients list
        req_clean = [r.lower().strip() for r in required_ingredients]
        
        for item in pantry_ingredients:
            item_clean = item.lower().strip()
            # Check if any required ingredient contains the pantry item or vice versa
            is_used = False
            for req in req_clean:
                if item_clean in req or req in item_clean:
                    is_used = True
                    break
            
            if is_used:
                used_pantry.append(item)
            else:
                unused_pantry.append(item)
                
        utilization_score = int((len(used_pantry) / len(pantry_ingredients)) * 100)
        
        return {
            "utilization_score": min(utilization_score, 100),
            "used_pantry_ingredients": used_pantry,
            "unused_pantry_ingredients": unused_pantry
        }
