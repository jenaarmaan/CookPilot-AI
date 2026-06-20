from backend.engines.context_engine import ContextEngine

def test_context_beginner_high_pressure():
    # High pressure, beginner skill should yield Low meal complexity
    res = ContextEngine.analyze_context(
        schedule_text="Classes 9am-5pm, Gym 6pm",
        available_time_mins=20,
        cooking_skill="Beginner",
        energy_mode="Gym Day"
    )
    
    assert res["time_pressure"] == "High"
    assert res["energy_need"] == "High"
    assert res["protein_priority"] is True
    assert res["meal_complexity"] == "Low"

def test_context_advanced_low_pressure():
    # Low pressure, advanced skill should yield High meal complexity
    res = ContextEngine.analyze_context(
        schedule_text="Free day, relaxing at home",
        available_time_mins=90,
        cooking_skill="Advanced",
        energy_mode="Standard"
    )
    
    assert res["time_pressure"] == "Low"
    assert res["energy_need"] == "Medium"
    assert res["protein_priority"] is False
    assert res["meal_complexity"] == "High"
