from backend.engines.waste_scoring import WasteScoringEngine

def test_waste_risk_low():
    # Zero unused items, leftovers reused
    res = WasteScoringEngine.calculate_waste_risk(
        unused_ingredients=[],
        leftovers_reused=True
    )
    assert res["waste_score"] == 0
    assert res["risk_level"] == "Low"

def test_waste_risk_high():
    # Lots of perishables unused, leftovers not reused
    res = WasteScoringEngine.calculate_waste_risk(
        unused_ingredients=["milk", "paneer", "tomato", "coriander", "spinach"],
        leftovers_reused=False
    )
    # 5 unused items * 10 = 50 base
    # 5 perishables * 15 = 75 perishable points
    # Total = 125 bounded to 100
    assert res["waste_score"] == 100
    assert res["risk_level"] == "High"
    assert res["perishables_count"] == 5
