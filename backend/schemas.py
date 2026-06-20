from pydantic import BaseModel, Field
from typing import List, Dict, Optional

# --- Request Schemas ---

class PlanRequest(BaseModel):
    name: str = Field(..., example="Armaan")
    location: str = Field(..., example="Mumbai, India")
    budget_limit_inr: float = Field(..., example=300.0)
    family_size: int = Field(1, example=1)
    dietary_preference: str = Field(..., example="Vegetarian")  # Vegetarian, Vegan, Non-Vegetarian, Keto, Gluten-free, etc.
    cooking_skill: str = Field(..., example="Intermediate")  # Beginner, Intermediate, Advanced
    daily_schedule: str = Field(..., example="Classes 9am-5pm, Gym 6pm")
    pantry_ingredients: List[str] = Field(default_factory=list, example=["rice", "onion", "tomato", "oil", "salt"])
    available_cooking_time_mins: int = Field(..., example=60)
    energy_mode: str = Field(..., example="Gym Day")  # Gym Day, Exam Day, Travel Day, Office Day, Standard

class ReplanRequest(BaseModel):
    current_plan: Dict = Field(..., description="The current full meal plan JSON object")
    change_type: str = Field(..., example="ingredient_missing")  # ingredient_missing, time_changed, budget_reduced
    ingredient: Optional[str] = Field(None, example="paneer")
    new_value: Optional[str] = Field(None, description="Any new value or parameter for replanning")

class SubstitutionRequest(BaseModel):
    ingredient: str = Field(..., example="paneer")
    dietary_preference: str = Field("Vegetarian", example="Vegetarian")

class CopilotRequest(BaseModel):
    meal_name: str = Field(..., example="Paneer Bhurji")
    step_index: int = Field(0, description="The index of the current cooking step")
    user_message: str = Field(..., example="How finely should I chop the paneer?")
    chat_history: List[Dict[str, str]] = Field(default_factory=list, description="Previous messages as [{'role': 'user'|'assistant', 'content': 'text'}]")

# --- Response Sub-schemas ---

class MealDetail(BaseModel):
    name: str
    ingredients: List[str]
    prep_time_mins: int
    cook_time_mins: int
    description: str
    leftover_reused_from_previous: bool
    instructions: List[str]

class MealPlan(BaseModel):
    breakfast: MealDetail
    lunch: MealDetail
    dinner: MealDetail

class GroceryItem(BaseModel):
    ingredient: str
    estimated_cost_inr: float
    priority: str  # High, Medium, Low
    used_in: List[str]

class GroceryIntelligence(BaseModel):
    total_ingredients_required: List[str]
    missing_ingredients_to_buy: List[GroceryItem]
    estimated_total_cost_inr: float
    budget_status: str  # Within Budget, Over Budget
    cheaper_alternatives: List[str]

class PantryMetrics(BaseModel):
    pantry_utilization_score_percent: int
    food_waste_risk_level: str  # Low, Medium, High
    food_waste_risk_score_percent: int
    at_risk_unused_ingredients: List[str]
    waste_prevention_suggestion: str

class TimelineTask(BaseModel):
    time: str
    task: str

# --- Main Response Schemas ---

class PlanResponse(BaseModel):
    meals: MealPlan
    grocery_intelligence: GroceryIntelligence
    pantry_metrics: PantryMetrics
    cooking_timeline: List[TimelineTask]
    feasibility_score: int
    why_this_plan: str
    insights: List[str]

class ReplanResponse(PlanResponse):
    change_summary: str

class SubstitutionAlternative(BaseModel):
    name: str
    match_percentage: int
    reason: str

class SubstitutionResponse(BaseModel):
    ingredient: str
    alternatives: List[SubstitutionAlternative]

class CopilotResponse(BaseModel):
    reply: str
    next_step_index: int
    is_completed: bool
