# NutriPlan

NutriPlan is a browser-based diet planning tool that creates a personalized, one-day meal plan from a user's profile, dietary preferences, health conditions, allergies, and lifestyle constraints.

## Features

- Four-step profile and preference form
- Mifflin-St Jeor calorie and BMR estimates
- Calorie adjustment for weight loss, weight gain, maintenance, or health management
- Macro targets for protein, carbohydrates, fats, and fiber
- Diet styles including standard, vegetarian, vegan, Mediterranean, keto, paleo, halal, and pescatarian
- Allergy and intolerance substitutions
- Example breakfast, snacks, lunch, and dinner
- Consolidated grocery list
- Daily hydration target and water tracker
- Personalized lifestyle and health tips
- Responsive interface for desktop and mobile

## Getting Started

NutriPlan is a static HTML application and does not require package installation.

### Run with VS Code Live Server

1. Open this project in VS Code.
2. Install the Live Server extension if it is not already available.
3. Open `main.html`.
4. Select **Go Live** or right-click `main.html` and choose **Open with Live Server**.

### Run with Node.js

From the project directory:

```bash
npx http-server -p 4173 -c-1
```

Then open `http://127.0.0.1:4173/main.html`.

### Run with Python

If Python is available:

```bash
python -m http.server 4173
```

Then open `http://127.0.0.1:4173/main.html`.

## Usage

1. Enter age, gender, weight, height, activity level, and primary goal.
2. Choose a diet style and add preferred or disliked foods.
3. Select relevant allergies, intolerances, or health conditions.
4. Choose a budget, meal preparation time, meals per day, and cooking schedule.
5. Generate the plan.
6. Use the water tracker and create a new plan when finished.

## Calculation Overview

- **BMR:** Mifflin-St Jeor equation
- **TDEE:** BMR multiplied by the selected activity factor
- **Weight loss:** 400 kcal below TDEE
- **Weight gain:** 300 kcal above TDEE
- **Maintenance:** Calories remain at TDEE
- **Health management:** 200 kcal below TDEE
- **Water:** 35 ml per kilogram of body weight

## Project Structure

```text
nutri-plan/
|-- main.html
|-- README.md
`-- .vscode/
    `-- settings.json
```

## Medical Disclaimer

NutriPlan is for educational and informational purposes only. It does not provide medical advice, diagnosis, or treatment. Consult a physician or licensed registered dietitian before making significant dietary changes, especially when managing an existing health condition, pregnancy, medications, or severe allergies.
