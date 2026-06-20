from backend.engines.feasibility_engine import FeasibilityEngine

def test_feasibility_perfect():
    # Everything matches perfectly
    res = FeasibilityEngine.calculate_feasibility(
        budget_limit=300.0,
        estimated_cost=250.0,
        total_pantry_items_needed=5,
        missing_items_count=0,
        available_time_mins=60,
        total_required_time_mins=45,
        cooking_skill="Intermediate",
        meal_complexity="Medium"
    )
    
    assert res["feasibility_score"] == 100
    assert res["budget_fit"] == 100
    assert res["pantry_fit"] == 100
    assert res["time_fit"] == 100
    assert res["skill_fit"] == 100

def test_feasibility_poor():
    # Budget over limit, time over limit, skill mismatch
    res = FeasibilityEngine.calculate_feasibility(
        budget_limit=100.0,
        estimated_cost=200.0, # 100% over budget
        total_pantry_items_needed=10,
        missing_items_count=8, # only 20% pantry fit
        available_time_mins=30,
        total_required_time_mins=90, # 200% over time
        cooking_skill="Beginner", # 1 tier skill
        meal_complexity="High" # 3 tier complexity
    )
    
    # Check that fits are lower
    assert res["budget_fit"] == 0
    assert res["pantry_fit"] == 20
    assert res["time_fit"] == 0
    assert res["skill_fit"] == 50
    assert res["feasibility_score"] < 50
stream = None
