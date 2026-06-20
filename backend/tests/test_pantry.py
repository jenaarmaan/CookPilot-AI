from backend.engines.pantry_engine import PantryEngine

def test_pantry_utilization_full():
    pantry = ["rice", "onion", "tomato"]
    required = ["white rice", "chopped onion", "fresh tomato", "salt"]
    
    res = PantryEngine.calculate_utilization(pantry, required)
    
    assert res["utilization_score"] == 100
    assert len(res["used_pantry_ingredients"]) == 3
    assert len(res["unused_pantry_ingredients"]) == 0

def test_pantry_utilization_partial():
    pantry = ["rice", "onion", "paneer"]
    required = ["rice", "tomato"]
    
    res = PantryEngine.calculate_utilization(pantry, required)
    
    assert res["utilization_score"] == 33
    assert "rice" in res["used_pantry_ingredients"]
    assert "paneer" in res["unused_pantry_ingredients"]
