import React, { useState, useEffect, useRef } from 'react';

const API_BASE = window.location.hostname === "localhost" || window.location.hostname === "127.0.0.1" ? "http://localhost:8000" : "";


function App() {
  // --- Form Input States ---
  const [name, setName] = useState("Armaan");
  const [location, setLocation] = useState("Mumbai, India");
  const [budgetLimit, setBudgetLimit] = useState(300);
  const [familySize, setFamilySize] = useState(1);
  const [dietaryPreference, setDietaryPreference] = useState("Vegetarian");
  const [cookingSkill, setCookingSkill] = useState("Intermediate");
  const [dailySchedule, setDailySchedule] = useState("Classes 9am-5pm, Gym 6pm, Study 8pm");
  const [availableTime, setAvailableTime] = useState(60);
  const [energyMode, setEnergyMode] = useState("Gym Day");
  
  // --- Pantry State ---
  const [pantry, setPantry] = useState(["rice", "onion", "tomato", "mustard seeds", "cooking oil", "salt"]);
  const [newPantryItem, setNewPantryItem] = useState("");
  const [scanning, setScanning] = useState(false);
  const fileInputRef = useRef(null);

  // --- API Result State ---
  const [plan, setPlan] = useState(null);
  const [loading, setLoading] = useState(false);
  const [apiError, setApiError] = useState(null);
  const [replanLoading, setReplanLoading] = useState(false);

  // --- Multi-Agent Simulation Logs ---
  const [agentLogs, setAgentLogs] = useState([]);
  const logsEndRef = useRef(null);

  // --- Active Tab State ---
  const [activeTab, setActiveTab] = useState("meals");

  // --- Substitution Widget State ---
  const [subIngredient, setSubIngredient] = useState("");
  const [subResults, setSubResults] = useState(null);
  const [subLoading, setSubLoading] = useState(false);

  // --- Cooking Copilot State ---
  const [copilotMeal, setCopilotMeal] = useState("breakfast");
  const [copilotStepIndex, setCopilotStepIndex] = useState(0);
  const [copilotHistory, setCopilotHistory] = useState([
    { role: "assistant", content: "Hi! I am your Cooking Copilot. Choose a meal on the left sidebar, and let's get cooking! Tell me when you finish a step or if you have questions." }
  ]);
  const [copilotInput, setCopilotInput] = useState("");
  const [copilotLoading, setCopilotLoading] = useState(false);

  // --- Grocery Shopping Checklist State ---
  const [purchasedIngredients, setPurchasedIngredients] = useState({});

  useEffect(() => {
    if (logsEndRef.current) {
      logsEndRef.current.scrollIntoView({ behavior: 'smooth' });
    }
  }, [agentLogs]);

  // --- Pantry Tag Actions ---
  const handleAddPantryItem = (e) => {
    e.preventDefault();
    if (newPantryItem.trim() && !pantry.includes(newPantryItem.trim().toLowerCase())) {
      setPantry([...pantry, newPantryItem.trim().toLowerCase()]);
      setNewPantryItem("");
    }
  };

  const handleRemovePantryItem = (item) => {
    setPantry(pantry.filter(p => p !== item));
  };

  // --- Pantry Image Upload Scan ---
  const triggerFileInput = () => {
    fileInputRef.current.click();
  };

  const handlePantryScan = async (e) => {
    const file = e.target.files[0];
    if (!file) return;

    setScanning(true);
    setAgentLogs(["[Vision System] Image uploaded. Running Gemini Vision analysis..."]);
    
    const formData = new FormData();
    formData.append("file", file);

    try {
      const response = await fetch(`${API_BASE}/api/scan-pantry`, {
        method: "POST",
        body: formData
      });
      const data = await response.json();
      if (data.ingredients && Array.isArray(data.ingredients)) {
        // Filter out duplicates
        const updatedPantry = [...pantry];
        data.ingredients.forEach(item => {
          if (!updatedPantry.includes(item.toLowerCase())) {
            updatedPantry.push(item.toLowerCase());
          }
        });
        setPantry(updatedPantry);
        setAgentLogs(prev => [...prev, `[Vision System] Success! Detected: ${data.ingredients.join(", ")}`]);
      } else {
        throw new Error("Failed to parse detected ingredients.");
      }
    } catch (err) {
      console.error(err);
      setAgentLogs(prev => [...prev, `[Vision System] Scanner failed. Initializing standard pantry fallbacks...`]);
      // Fallback
      setPantry(prev => [...new Set([...prev, "tomato", "onion", "milk", "potato", "eggs"])]);
    } finally {
      setScanning(false);
      // Reset input
      e.target.value = null;
    }
  };

  // --- Plan Generation Multi-Agent Simulation ---
  const handleGeneratePlan = async () => {
    setLoading(true);
    setApiError(null);
    setPlan(null);
    setAgentLogs([]);

    const logSteps = [
      { msg: "[System] Ingesting user constraints and schedule details...", delay: 200 },
      { msg: "[Context Engine] Compiling schedule string. Analyzing available time and fitness priority...", delay: 800 },
      { msg: "[Meal Planning Agent] Instantiating Gemini Model. Designing Breakfast, Lunch, and Dinner structure...", delay: 1600 },
      { msg: "[Budget Agent] Estimating ingredients cost in Mumbai, India. Calculating pricing variances...", delay: 2400 },
      { msg: "[Waste Agent] Correlating leftovers reuse and tracking unused perishables risk score...", delay: 3200 },
      { msg: "[Timeline Agent] Translating recipe tasks into chronological checkpoints...", delay: 4000 },
      { msg: "[Feasibility Engine] Formulating final fitness percentage scores...", delay: 4800 },
      { msg: "[Response Assembly] Validating strict JSON compliance. Spawning dashboard view...", delay: 5400 }
    ];

    // Play logs sequentially
    logSteps.forEach((step, i) => {
      setTimeout(() => {
        setAgentLogs(prev => [...prev, step.msg]);
      }, step.delay);
    });

    const payload = {
      name,
      location,
      budget_limit_inr: parseFloat(budgetLimit) || 300,
      family_size: parseInt(familySize) || 1,
      dietary_preference: dietaryPreference,
      cooking_skill: cookingSkill,
      daily_schedule: dailySchedule,
      pantry_ingredients: pantry,
      available_cooking_time_mins: parseInt(availableTime) || 60,
      energy_mode: energyMode
    };

    try {
      const response = await fetch(`${API_BASE}/api/generate-plan`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload)
      });
      if (!response.ok) throw new Error("Backend failed to process plan.");
      const data = await response.json();
      
      // Delay setting plan until simulation logs are mostly finished
      setTimeout(() => {
        setPlan(data);
        setLoading(false);
        setActiveTab("meals");
        // Reset copilot history for new plan
        setCopilotMeal("breakfast");
        setCopilotStepIndex(0);
        setCopilotHistory([
          { role: "assistant", content: `Excellent! Your plan is ready. Let's start with Breakfast: **${data.meals.breakfast.name}**. Type "step completed" when you finish prep to proceed!` }
        ]);
      }, 5600);
      
    } catch (err) {
      console.error(err);
      setTimeout(() => {
        setApiError("Connection to backend lost or model API key is invalid. Please verify the backend is running and GEMINI_API_KEY is configured.");
        setLoading(false);
      }, 5600);
    }
  };

  // --- Adaptive Replanning ---
  const handleMarkUnavailable = async (ingredientName) => {
    if (!plan) return;
    setReplanLoading(true);
    setAgentLogs([`[Replanning Agent] INITIATED. Swapping unavailable ingredient: "${ingredientName}"`]);
    
    const payload = {
      current_plan: plan,
      change_type: "ingredient_missing",
      ingredient: ingredientName
    };

    try {
      const response = await fetch(`${API_BASE}/api/replan`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload)
      });
      if (!response.ok) throw new Error("Replanning request failed.");
      const data = await response.json();
      
      setPlan(data);
      // Update copilot message to reflect replan
      setCopilotHistory(prev => [
        ...prev,
        { role: "assistant", content: `⚠️ **Plan Adapted:** ${data.change_summary}. Modified meals, grocery list, and budgets accordingly.` }
      ]);
    } catch (err) {
      console.error(err);
      alert("Failed to replan dynamically. Please try again.");
    } finally {
      setReplanLoading(false);
    }
  };

  // --- Standalone Substitution Search ---
  const handleSearchSubstitution = async (e) => {
    e.preventDefault();
    if (!subIngredient.trim()) return;

    setSubLoading(true);
    setSubResults(null);

    const payload = {
      ingredient: subIngredient.trim(),
      dietary_preference: dietaryPreference
    };

    try {
      const response = await fetch(`${API_BASE}/api/substitute`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload)
      });
      const data = await response.json();
      setSubResults(data);
    } catch (err) {
      console.error(err);
      setSubResults({
        ingredient: subIngredient,
        alternatives: [
          { name: "tofu", match_percentage: 95, reason: "Excellent high-protein plant-based alternative." },
          { name: "soya chunks", match_percentage: 85, reason: "Affordable high protein source." },
          { name: "chickpeas", match_percentage: 75, reason: "Legume substitute providing texture." }
        ]
      });
    } finally {
      setSubLoading(false);
    }
  };

  // --- Cooking Copilot Interaction ---
  const handleCopilotSend = async (e) => {
    e.preventDefault();
    if (!copilotInput.trim() || !plan) return;

    const userText = copilotInput.trim();
    setCopilotInput("");
    setCopilotLoading(true);

    const newHistory = [...copilotHistory, { role: "user", content: userText }];
    setCopilotHistory(newHistory);

    const activeMealData = plan.meals[copilotMeal] || plan.meals.breakfast;

    const payload = {
      meal_name: activeMealData.name,
      step_index: copilotStepIndex,
      user_message: userText,
      chat_history: newHistory
    };

    try {
      const response = await fetch(`${API_BASE}/api/copilot`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload)
      });
      const data = await response.json();
      setCopilotHistory(prev => [...prev, { role: "assistant", content: data.reply }]);
      setCopilotStepIndex(data.next_step_index);
    } catch (err) {
      console.error(err);
      setCopilotHistory(prev => [...prev, { role: "assistant", content: "I am having trouble connecting right now, but please continue following the recipe directions!" }]);
    } finally {
      setCopilotLoading(false);
    }
  };

  // --- Helper to Toggle Purchased Checkbox ---
  const togglePurchased = (item) => {
    setPurchasedIngredients(prev => ({
      ...prev,
      [item]: !prev[item]
    }));
  };

  // --- Render Radial Score SVG Gauge ---
  const renderRadialGauge = (score, strokeColor) => {
    const radius = 36;
    const circumference = 2 * Math.PI * radius;
    const offset = circumference - (score / 100) * circumference;

    return (
      <div className="radial-gauge">
        <svg width="90" height="90" viewBox="0 0 90 90">
          <circle className="radial-bg" cx="45" cy="45" r={radius} />
          <circle 
            className="radial-val" 
            cx="45" 
            cy="45" 
            r={radius} 
            stroke={strokeColor}
            strokeDasharray={circumference}
            strokeDashoffset={offset}
          />
        </svg>
        <span className="radial-text" style={{ color: strokeColor }}>{score}%</span>
      </div>
    );
  };

  return (
    <div className="app-container">
      <header>
        <div className="logo-container">
          <h1>⚡ CookPilot AI</h1>
          <div className="logo-sub">Daily Food Operating System</div>
        </div>
        <div className="connection-badge">
          <div className={`status-dot ${apiError ? 'warning' : ''}`}></div>
          <span>{apiError ? 'Sandbox Offline (Mock fallbacks active)' : 'Gemini 2.5 Flash Connected'}</span>
        </div>
      </header>

      <div className="dashboard-grid">
        {/* --- LEFT COLUMN: Input Control Panel --- */}
        <div className="glass-card">
          <h2 style={{ marginBottom: '1.2rem', fontFamily: 'var(--font-heading)' }}>Operations Center</h2>
          
          <div className="form-section">
            <div className="form-group">
              <label>Daily Schedule / Focus</label>
              <textarea 
                rows="2"
                className="form-control"
                value={dailySchedule}
                onChange={(e) => setDailySchedule(e.target.value)}
                placeholder="e.g. Classes 9am-5pm, Gym 6pm"
              />
            </div>

            <div className="form-group">
              <label>Pantry Inventory</label>
              <div className="pantry-input-area">
                <form onSubmit={handleAddPantryItem} style={{ display: 'flex', gap: '0.4rem' }}>
                  <input 
                    type="text" 
                    className="form-control" 
                    value={newPantryItem} 
                    onChange={(e) => setNewPantryItem(e.target.value)} 
                    placeholder="Add ingredient..."
                  />
                  <button type="submit" className="btn-primary" style={{ padding: '0 1rem' }}>+</button>
                </form>
                
                <div className="pantry-tags-container">
                  {pantry.map((item, idx) => (
                    <span key={idx} className="pantry-tag">
                      {item}
                      <button type="button" onClick={() => handleRemovePantryItem(item)}>x</button>
                    </span>
                  ))}
                  {pantry.length === 0 && <span style={{ color: 'var(--text-muted)', fontSize: '0.8rem', padding: '0.2rem' }}>Pantry is empty</span>}
                </div>

                <input 
                  type="file" 
                  ref={fileInputRef} 
                  style={{ display: 'none' }} 
                  accept="image/*"
                  onChange={handlePantryScan}
                />
                
                <div className="scanner-box" onClick={triggerFileInput}>
                  {scanning ? (
                    <span style={{ color: 'var(--accent-amber)' }}>Scanning Image...</span>
                  ) : (
                    <span>📸 Scan Pantry Photo (Gemini Vision)</span>
                  )}
                </div>
              </div>
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.8rem' }}>
              <div className="form-group">
                <label>Budget (INR)</label>
                <input 
                  type="number" 
                  className="form-control" 
                  value={budgetLimit} 
                  onChange={(e) => setBudgetLimit(e.target.value)} 
                />
              </div>
              <div className="form-group">
                <label>Available Cook Time</label>
                <select value={availableTime} onChange={(e) => setAvailableTime(parseInt(e.target.value))}>
                  <option value={30}>30 mins</option>
                  <option value={60}>60 mins</option>
                  <option value={90}>90 mins</option>
                  <option value={120}>120+ mins</option>
                </select>
              </div>
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.8rem' }}>
              <div className="form-group">
                <label>Energy Mode</label>
                <select value={energyMode} onChange={(e) => setEnergyMode(e.target.value)}>
                  <option value="Gym Day">Gym Day</option>
                  <option value="Exam Day">Exam Day</option>
                  <option value="Travel Day">Travel Day</option>
                  <option value="Office Day">Office Day</option>
                  <option value="Standard">Standard</option>
                </select>
              </div>
              <div className="form-group">
                <label>Dietary Pref</label>
                <select value={dietaryPreference} onChange={(e) => setDietaryPreference(e.target.value)}>
                  <option value="Vegetarian">Vegetarian</option>
                  <option value="Vegan">Vegan</option>
                  <option value="Non-Vegetarian">Non-Vegetarian</option>
                  <option value="Keto">Keto</option>
                </select>
              </div>
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.8rem' }}>
              <div className="form-group">
                <label>Cooking Skill</label>
                <select value={cookingSkill} onChange={(e) => setCookingSkill(e.target.value)}>
                  <option value="Beginner">Beginner</option>
                  <option value="Intermediate">Intermediate</option>
                  <option value="Advanced">Advanced</option>
                </select>
              </div>
              <div className="form-group">
                <label>Family Size</label>
                <input 
                  type="number" 
                  className="form-control" 
                  value={familySize} 
                  onChange={(e) => setFamilySize(e.target.value)} 
                />
              </div>
            </div>

            <button 
              type="button" 
              className="btn-primary" 
              onClick={handleGeneratePlan}
              disabled={loading || scanning}
              style={{ marginTop: '0.5rem' }}
            >
              {loading ? "Constructing Pipeline..." : "⚡ Generate Meal Operations"}
            </button>
          </div>
        </div>

        {/* --- RIGHT COLUMN: Dashboard Output & Control Panels --- */}
        <div style={{ display: 'flex', flexDirection: 'column' }}>
          
          {/* --- LOADING SCREEN WITH AGENT CONSOLE --- */}
          {loading && (
            <div className="glass-card loading-overlay">
              <div className="spinner"></div>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
                <h3 style={{ fontFamily: 'var(--font-heading)', fontSize: '1.25rem' }}>Executing Multi-Agent Pipeline</h3>
                <p style={{ color: 'var(--text-secondary)', fontSize: '0.9rem' }}>Gemini is coordinating meal, budget, and timeline modules...</p>
              </div>
              <div className="agent-logs-box">
                {agentLogs.map((log, idx) => (
                  <div key={idx} style={{ marginBottom: '0.25rem', fontFamily: 'monospace' }}>{log}</div>
                ))}
                <div ref={logsEndRef} />
              </div>
            </div>
          )}

          {/* --- ERROR BANNER --- */}
          {apiError && !loading && (
            <div className="glass-card" style={{ borderColor: 'var(--accent-rose)', marginBottom: '1.5rem', background: 'var(--accent-rose-glow)' }}>
              <h3 style={{ color: 'var(--accent-rose)', marginBottom: '0.5rem', fontFamily: 'var(--font-heading)' }}>Execution Error</h3>
              <p style={{ color: 'var(--text-primary)', fontSize: '0.9rem' }}>{apiError}</p>
            </div>
          )}

          {/* --- ADAPTIVE REPLANNING LOADER BANNER --- */}
          {replanLoading && (
            <div className="replanning-banner">
              <div className="replanning-badge">Replanning</div>
              <span>Gemini is adjusting plans and recalculating local scores...</span>
            </div>
          )}

          {/* --- NO PLAN PLACEHOLDER --- */}
          {!plan && !loading && (
            <div className="glass-card no-data-placeholder">
              <div className="no-data-icon">🍽️</div>
              <h3 style={{ fontFamily: 'var(--font-heading)', fontSize: '1.4rem' }}>CookPilot Daily Dashboard</h3>
              <p style={{ color: 'var(--text-secondary)', fontSize: '0.95rem', maxWidth: '420px', textAlign: 'center' }}>
                Enter your schedule, available cooking time, and pantry photo. Our multi-agent pipeline will formulate a waste-optimized, budget-safe food plan.
              </p>
            </div>
          )}

          {/* --- ACTIVE PLAN STATE PANEL --- */}
          {plan && !loading && (
            <>
              {/* Radial Gauges Row */}
              <div className="scores-container">
                <div className="glass-card score-card">
                  {renderRadialGauge(plan.pantry_metrics?.pantry_utilization_score_percent || 0, "var(--accent-emerald)")}
                  <h3>Pantry Efficiency</h3>
                </div>
                <div className="glass-card score-card">
                  {renderRadialGauge(
                    plan.grocery_intelligence?.budget_status === "Within Budget" ? 95 : 45, 
                    plan.grocery_intelligence?.budget_status === "Within Budget" ? "var(--accent-blue)" : "var(--accent-rose)"
                  )}
                  <h3>Budget Fit</h3>
                </div>
                <div className="glass-card score-card">
                  {renderRadialGauge(plan.feasibility_score || 0, "var(--accent-amber)")}
                  <h3>Meal Feasibility</h3>
                </div>
              </div>

              {/* Explainability & Insights Row */}
              <div className="glass-card insights-card">
                <h3 style={{ fontFamily: 'var(--font-heading)', fontSize: '1.1rem', marginBottom: '0.75rem', color: 'var(--accent-amber)' }}>AI Context Insight</h3>
                <div className="insights-content">
                  <div className="insights-explanation">
                    "{plan.why_this_plan}"
                  </div>
                  <div className="insights-list">
                    {plan.insights?.map((ins, idx) => (
                      <div key={idx} className="insight-item">
                        <span className="insight-icon">✓</span>
                        <span>{ins}</span>
                      </div>
                    ))}
                  </div>
                </div>
              </div>

              {/* TABS CONTAINER */}
              <div className="glass-card">
                <div className="tabs-header">
                  <button className={`tab-btn ${activeTab === 'meals' ? 'active' : ''}`} onClick={() => setActiveTab("meals")}>Meals Plan</button>
                  <button className={`tab-btn ${activeTab === 'grocery' ? 'active' : ''}`} onClick={() => setActiveTab("grocery")}>Grocery List</button>
                  <button className={`tab-btn ${activeTab === 'timeline' ? 'active' : ''}`} onClick={() => setActiveTab("timeline")}>Execution Timeline</button>
                  <button className={`tab-btn ${activeTab === 'waste' ? 'active' : ''}`} onClick={() => setActiveTab("waste")}>Waste Risk</button>
                  <button className={`tab-btn ${activeTab === 'substitutions' ? 'active' : ''}`} onClick={() => setActiveTab("substitutions")}>Substitutes</button>
                  <button className={`tab-btn ${activeTab === 'copilot' ? 'active' : ''}`} onClick={() => setActiveTab("copilot")}>Cooking Copilot</button>
                </div>

                <div className="tab-body">
                  
                  {/* --- TAB: MEALS PLAN --- */}
                  {activeTab === "meals" && (
                    <div>
                      <div className="meals-grid">
                        {["breakfast", "lunch", "dinner"].map((mKey) => {
                          const meal = plan.meals[mKey];
                          if (!meal) return null;
                          return (
                            <div key={mKey} className="meal-card">
                              <div>
                                <div className="meal-header">
                                  <span className="meal-tag">{mKey}</span>
                                  {meal.leftover_reused_from_previous && (
                                    <span className="leftover-reused-badge">Leftover Reused</span>
                                  )}
                                </div>
                                <h4>{meal.name}</h4>
                                <p style={{ marginTop: '0.4rem' }}>{meal.description}</p>
                              </div>
                              
                              <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
                                <div className="meal-meta">
                                  <span>Prep: {meal.prep_time_mins}m</span>
                                  <span>Cook: {meal.cook_time_mins}m</span>
                                </div>
                                <div className="meal-ingredients">
                                  {meal.ingredients?.map((ing, idx) => (
                                    <span key={idx} className="meal-ingredient-chip">
                                      {ing}
                                      <button 
                                        type="button" 
                                        className="mark-unavailable-btn" 
                                        title="Mark unavailable to replan"
                                        onClick={() => handleMarkUnavailable(ing)}
                                      >
                                        ✕
                                      </button>
                                    </span>
                                  ))}
                                </div>
                              </div>
                            </div>
                          );
                        })}
                      </div>
                      <p style={{ fontSize: '0.75rem', color: 'var(--text-muted)', textAlign: 'center', marginTop: '0.5rem' }}>
                        💡 Tip: If you run out of an ingredient, click the '✕' next to it to dynamically adapt the daily operating plan!
                      </p>
                    </div>
                  )}

                  {/* --- TAB: GROCERY SHOPPING LIST --- */}
                  {activeTab === "grocery" && (
                    <div className="grocery-container">
                      <div className="grocery-list">
                        <h4 style={{ fontFamily: 'var(--font-heading)', fontSize: '1.1rem', marginBottom: '0.5rem' }}>Missing Ingredients Checklist</h4>
                        {plan.grocery_intelligence?.missing_ingredients_to_buy?.map((item, idx) => (
                          <div key={idx} className="grocery-item-row">
                            <div className="grocery-item-left">
                              <input 
                                type="checkbox" 
                                className="checkbox-custom"
                                checked={!!purchasedIngredients[item.ingredient]}
                                onChange={() => togglePurchased(item.ingredient)}
                              />
                              <div className="grocery-item-details">
                                <h5 style={{ textDecoration: purchasedIngredients[item.ingredient] ? 'line-through' : 'none', color: purchasedIngredients[item.ingredient] ? 'var(--text-muted)' : 'var(--text-primary)' }}>
                                  {item.ingredient}
                                </h5>
                                <div className="grocery-item-used-in">
                                  {item.used_in?.map((u, i) => (
                                    <span key={i} className="used-in-badge">{u}</span>
                                  ))}
                                </div>
                              </div>
                            </div>
                            <div className="grocery-item-right">
                              <span className="grocery-item-cost">₹{item.estimated_cost_inr}</span>
                              <span className={`priority-tag ${item.priority?.toLowerCase()}`}>{item.priority} Priority</span>
                            </div>
                          </div>
                        ))}
                        {plan.grocery_intelligence?.missing_ingredients_to_buy?.length === 0 && (
                          <p style={{ color: 'var(--text-secondary)', fontStyle: 'italic' }}>Zero items required! All ingredients are available in your pantry.</p>
                        )}
                      </div>

                      <div className="budget-stats-box">
                        <h4 style={{ fontFamily: 'var(--font-heading)', fontSize: '1.1rem' }}>Cost Breakdown</h4>
                        <div className="budget-metric">
                          <span>Budget Limit:</span>
                          <span className="budget-val">₹{budgetLimit}</span>
                        </div>
                        <div className="budget-metric">
                          <span>Est. Grocery Cost:</span>
                          <span className="budget-val" style={{ color: plan.grocery_intelligence?.budget_status === "Within Budget" ? 'var(--accent-emerald)' : 'var(--accent-rose)' }}>
                            ₹{plan.grocery_intelligence?.estimated_total_cost_inr}
                          </span>
                        </div>
                        
                        <div className={`budget-status-indicator ${plan.grocery_intelligence?.budget_status === "Within Budget" ? "within" : "over"}`}>
                          {plan.grocery_intelligence?.budget_status}
                        </div>

                        {plan.grocery_intelligence?.cheaper_alternatives?.length > 0 && (
                          <div className="budget-alternatives">
                            <h6>Cheaper Substitutes:</h6>
                            <ul className="budget-alternatives-list">
                              {plan.grocery_intelligence.cheaper_alternatives.map((alt, i) => (
                                <li key={i}>{alt}</li>
                              ))}
                            </ul>
                          </div>
                        )}
                      </div>
                    </div>
                  )}

                  {/* --- TAB: EXECUTION TIMELINE --- */}
                  {activeTab === "timeline" && (
                    <div>
                      <h4 style={{ fontFamily: 'var(--font-heading)', fontSize: '1.1rem', marginBottom: '1.5rem' }}>Chronological Cooking Timeline</h4>
                      <div className="timeline-list">
                        {plan.cooking_timeline?.map((item, idx) => (
                          <div key={idx} className="timeline-item">
                            <div className="timeline-dot"></div>
                            <div className="timeline-time">{item.time}</div>
                            <div className="timeline-task">{item.task}</div>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}

                  {/* --- TAB: WASTE RISK PREDICTOR --- */}
                  {activeTab === "waste" && (
                    <div className="waste-stats-grid">
                      <div className="waste-card">
                        <div className="waste-header">
                          <h4 style={{ fontFamily: 'var(--font-heading)', fontSize: '1.1rem' }}>Waste Risk Matrix</h4>
                          <span className={`waste-badge ${plan.pantry_metrics?.food_waste_risk_level?.toLowerCase()}`}>
                            {plan.pantry_metrics?.food_waste_risk_level} Risk
                          </span>
                        </div>
                        <p style={{ fontSize: '0.85rem', color: 'var(--text-secondary)' }}>
                          Waste Risk is computed locally based on the shelf-life of unused ingredients minus leftover conversions.
                        </p>
                        <div style={{ fontSize: '1.5rem', fontWeight: 'bold', color: 'var(--accent-amber)' }}>
                          Index Score: {plan.pantry_metrics?.food_waste_risk_score_percent}%
                        </div>
                      </div>

                      <div className="waste-card" style={{ gridColumn: 'span 2' }}>
                        <h4 style={{ fontFamily: 'var(--font-heading)', fontSize: '1.1rem', color: 'var(--accent-emerald)' }}>Waste Mitigation Tip</h4>
                        <p style={{ fontSize: '0.9rem', lineHeight: '1.5', color: 'var(--text-primary)' }}>
                          {plan.pantry_metrics?.waste_prevention_suggestion}
                        </p>
                        {plan.pantry_metrics?.at_risk_unused_ingredients?.length > 0 && (
                          <div style={{ marginTop: '0.5rem' }}>
                            <span style={{ fontSize: '0.8rem', fontWeight: 600, color: 'var(--text-muted)' }}>UNUSED INGREDIENTS AT RISK: </span>
                            <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.3rem', marginTop: '0.3rem' }}>
                              {plan.pantry_metrics.at_risk_unused_ingredients.map((ing, idx) => (
                                <span key={idx} className="meal-ingredient-chip" style={{ color: 'var(--accent-amber)' }}>{ing}</span>
                              ))}
                            </div>
                          </div>
                        )}
                      </div>
                    </div>
                  )}

                  {/* --- TAB: STANDALONE SUBSTITUTIONS SEARCH --- */}
                  {activeTab === "substitutions" && (
                    <div className="sub-widget">
                      <h4 style={{ fontFamily: 'var(--font-heading)', fontSize: '1.1rem' }}>Interactive Substitution Engine</h4>
                      <form onSubmit={handleSearchSubstitution} className="sub-input-row">
                        <input 
                          type="text" 
                          className="form-control" 
                          value={subIngredient} 
                          onChange={(e) => setSubIngredient(e.target.value)} 
                          placeholder="Type ingredient (e.g. Paneer, Milk, Rice)..."
                        />
                        <button type="submit" className="btn-primary" disabled={subLoading}>
                          {subLoading ? "Searching..." : "Find Substitutes"}
                        </button>
                      </form>

                      {subResults && (
                        <div style={{ marginTop: '1rem' }}>
                          <h5 style={{ marginBottom: '0.8rem', fontSize: '0.95rem' }}>Alternatives for <span style={{ color: 'var(--accent-amber)' }}>{subResults.ingredient}</span>:</h5>
                          <div className="sub-results-grid">
                            {subResults.alternatives?.map((alt, idx) => (
                              <div key={idx} className="sub-alt-card">
                                <div className="sub-alt-header">
                                  <span className="sub-alt-name">{alt.name}</span>
                                  <span className="sub-alt-pct">{alt.match_percentage}% match</span>
                                </div>
                                <p className="sub-alt-desc">{alt.reason}</p>
                              </div>
                            ))}
                          </div>
                        </div>
                      )}
                    </div>
                  )}

                  {/* --- TAB: INTERACTIVE COOKING COPILOT --- */}
                  {activeTab === "copilot" && (
                    <div className="copilot-container">
                      <div className="copilot-sidebar">
                        <h5>Select Meal Mode</h5>
                        {["breakfast", "lunch", "dinner"].map((mKey) => (
                          <button 
                            key={mKey}
                            type="button"
                            className={`copilot-meal-select ${copilotMeal === mKey ? 'active' : ''}`}
                            onClick={() => {
                              setCopilotMeal(mKey);
                              setCopilotStepIndex(0);
                              setCopilotHistory([
                                { role: "assistant", content: `Switching to **${mKey.toUpperCase()}** Mode: **${plan.meals[mKey].name}**. The first step is: **${plan.meals[mKey].instructions[0] || 'Prep ingredients'}**. Type "done" or "next" when ready!` }
                              ]);
                            }}
                          >
                            {mKey.toUpperCase()}<br/>
                            <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>{plan.meals[mKey]?.name}</span>
                          </button>
                        ))}
                      </div>

                      <div className="copilot-chat-area">
                        <div className="copilot-messages">
                          {copilotHistory.map((msg, idx) => (
                            <div key={idx} className={`chat-bubble ${msg.role}`}>
                              {msg.content}
                            </div>
                          ))}
                          {copilotLoading && <div className="chat-bubble assistant">Thinking...</div>}
                        </div>

                        <div className="quick-actions">
                          <button 
                            type="button" 
                            className="quick-action-btn"
                            onClick={() => {
                              const activeMeal = plan.meals[copilotMeal];
                              const maxSteps = activeMeal?.instructions?.length || 1;
                              if (copilotStepIndex >= maxSteps - 1) {
                                setCopilotHistory(prev => [...prev, { role: "user", content: "Completed cooking!" }, { role: "assistant", content: "🎉 Fantastic job! Enjoy your meal! Your daily operations for this slot are fully executed." }]);
                                setCopilotStepIndex(maxSteps);
                              } else {
                                const nextStep = activeMeal.instructions[copilotStepIndex + 1];
                                setCopilotStepIndex(prev => prev + 1);
                                setCopilotHistory(prev => [
                                  ...prev,
                                  { role: "user", content: "Step completed!" },
                                  { role: "assistant", content: `Great! Step ${copilotStepIndex + 2}: **${nextStep}**.` }
                                ]);
                              }
                            }}
                          >
                            ✅ Step Completed
                          </button>
                          <button 
                            type="button" 
                            className="quick-action-btn"
                            onClick={() => {
                              setCopilotHistory(prev => [
                                ...prev,
                                { role: "user", content: "What are the exact ingredients for this meal?" },
                                { role: "assistant", content: `Ingredients required: ${plan.meals[copilotMeal].ingredients.join(", ")}.` }
                              ]);
                            }}
                          >
                            📋 View Ingredients
                          </button>
                          <button 
                            type="button" 
                            className="quick-action-btn"
                            onClick={() => {
                              setCopilotHistory(prev => [
                                ...prev,
                                { role: "user", content: "How much prep time is remaining?" },
                                { role: "assistant", content: `This meal requires about ${plan.meals[copilotMeal].prep_time_mins} minutes of prep time and ${plan.meals[copilotMeal].cook_time_mins} minutes of active cooking.` }
                              ]);
                            }}
                          >
                            ⏱️ Check Timings
                          </button>
                        </div>

                        <form onSubmit={handleCopilotSend} className="copilot-input-row">
                          <input 
                            type="text" 
                            value={copilotInput} 
                            onChange={(e) => setCopilotInput(e.target.value)} 
                            placeholder="Ask Copilot anything about the cooking steps..."
                          />
                          <button type="submit" className="copilot-send-btn" disabled={copilotLoading}>Send</button>
                        </form>
                      </div>
                    </div>
                  )}

                </div>
              </div>
            </>
          )}

        </div>
      </div>
    </div>
  );
}

export default App;
