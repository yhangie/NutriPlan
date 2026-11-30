// State
        let currentStep = 1;
        let selectedDietType = '';
        let preferredFoodsList = [];
        let dislikedFoodsList = [];
        let selectedAllergies = [];
        let selectedHealth = [];

        // Chip selection logic
        document.querySelectorAll('#dietTypeChips .chip').forEach(chip => {
            chip.addEventListener('click', () => {
                document.querySelectorAll('#dietTypeChips .chip').forEach(c => c.classList.remove('selected'));
                chip.classList.add('selected');
                selectedDietType = chip.dataset.value;
            });
        });

        document.querySelectorAll('#allergyChips .chip').forEach(chip => {
            chip.addEventListener('click', () => {
                if (chip.dataset.value === 'none') {
                    document.querySelectorAll('#allergyChips .chip').forEach(c => c.classList.remove('selected'));
                    chip.classList.add('selected');
                    selectedAllergies = ['none'];
                } else {
                    document.querySelector('#allergyChips .chip[data-value="none"]').classList.remove('selected');
                    selectedAllergies = selectedAllergies.filter(a => a !== 'none');
                    chip.classList.toggle('selected');
                    selectedAllergies = Array.from(document.querySelectorAll('#allergyChips .chip.selected')).map(c => c.dataset.value);
                }
            });
        });

        document.querySelectorAll('#healthChips .chip').forEach(chip => {
            chip.addEventListener('click', () => {
                if (chip.dataset.value === 'none') {
                    document.querySelectorAll('#healthChips .chip').forEach(c => c.classList.remove('selected'));
                    chip.classList.add('selected');
                    selectedHealth = ['none'];
                } else {
                    document.querySelector('#healthChips .chip[data-value="none"]').classList.remove('selected');
                    selectedHealth = selectedHealth.filter(h => h !== 'none');
                    chip.classList.toggle('selected');
                    selectedHealth = Array.from(document.querySelectorAll('#healthChips .chip.selected')).map(c => c.dataset.value);
                }
            });
        });

        // Food chips input
        function setupFoodInput(inputId, chipsId, list) {
            const input = document.getElementById(inputId);
            const container = document.getElementById(chipsId);
            input.addEventListener('keydown', (e) => {
                if (e.key === 'Enter' && input.value.trim()) {
                    e.preventDefault();
                    const val = input.value.trim().toLowerCase();
                    if (!list.includes(val)) {
                        list.push(val);
                        const chip = document.createElement('div');
                        chip.className = 'chip selected';
                        chip.textContent = val;
                        chip.addEventListener('click', () => {
                            const idx = list.indexOf(val);
                            if (idx > -1) list.splice(idx, 1);
                            chip.remove();
                        });
                        container.appendChild(chip);
                    }
                    input.value = '';
                }
            });
        }

        setupFoodInput('preferredFoods', 'preferredChips', preferredFoodsList);
        setupFoodInput('dislikedFoods', 'dislikedChips', dislikedFoodsList);

        // Show/hide weight goal
        document.getElementById('goal').addEventListener('change', function() {
            document.getElementById('weightGoalGroup').style.display = 
                (this.value === 'lose' || this.value === 'gain') ? 'flex' : 'none';
        });

        // Navigation
        function nextStep(step) {
            if (!validateStep(currentStep)) return;
            document.getElementById(`step${currentStep}`).classList.remove('active');
            document.getElementById(`step${step}`).classList.add('active');
            document.querySelectorAll('.progress-step').forEach((el, i) => {
                el.classList.remove('active', 'completed');
                if (i + 1 < step) el.classList.add('completed');
                if (i + 1 === step) el.classList.add('active');
            });
            currentStep = step;
        }

        function prevStep(step) {
            document.getElementById(`step${currentStep}`).classList.remove('active');
            document.getElementById(`step${step}`).classList.add('active');
            document.querySelectorAll('.progress-step').forEach((el, i) => {
                el.classList.remove('active', 'completed');
                if (i + 1 < step) el.classList.add('completed');
                if (i + 1 === step) el.classList.add('active');
            });
            currentStep = step;
        }

        function validateStep(step) {
            if (step === 1) {
                const fields = ['age', 'gender', 'weight', 'height', 'activity', 'goal'];
                for (let f of fields) {
                    if (!document.getElementById(f).value) {
                        alert('Please fill in all required fields.');
                        document.getElementById(f).focus();
                        return false;
                    }
                }
                const age = parseInt(document.getElementById('age').value);
                const weight = parseFloat(document.getElementById('weight').value);
                const height = parseFloat(document.getElementById('height').value);
                if (age < 16 || age > 100) {
                    alert('Please enter an age between 16 and 100.');
                    document.getElementById('age').focus();
                    return false;
                }
                if (weight < 30 || weight > 300) {
                    alert('Please enter a weight between 30 and 300 kg.');
                    document.getElementById('weight').focus();
                    return false;
                }
                if (height < 100 || height > 250) {
                    alert('Please enter a height between 100 and 250 cm.');
                    document.getElementById('height').focus();
                    return false;
                }
                const goal = document.getElementById('goal').value;
                if (goal === 'lose' || goal === 'gain') {
                    const weightGoal = parseFloat(document.getElementById('weightGoal').value);
                    if (!weightGoal || weightGoal < 1 || weightGoal > 50) {
                        alert('Please enter a target weight change between 1 and 50 kg.');
                        document.getElementById('weightGoal').focus();
                        return false;
                    }
                }
            }
            if (step === 2) {
                if (!selectedDietType) {
                    alert('Please select a diet type.');
                    return false;
                }
            }
            if (step === 4) {
                const budget = document.getElementById('budget').value;
                const prepTime = document.getElementById('prepTime').value;
                if (!budget || !prepTime) {
                    alert('Please select both a budget level and maximum prep time.');
                    if (!budget) document.getElementById('budget').focus();
                    else document.getElementById('prepTime').focus();
                    return false;
                }
            }
            return true;
        }

        // Generate Plan
        function generatePlan() {
            if (!validateStep(4)) return;
            
            document.getElementById('loadingOverlay').classList.add('active');
            
            setTimeout(() => {
                buildPlan();
                document.getElementById('loadingOverlay').classList.remove('active');
                document.getElementById('formContainer').style.display = 'none';
                document.getElementById('progressBar').style.display = 'none';
                document.getElementById('resultsContainer').classList.add('active');
                window.scrollTo({ top: 0, behavior: 'smooth' });
            }, 2000);
        }

        function buildPlan() {
            const age = parseInt(document.getElementById('age').value);
            const gender = document.getElementById('gender').value;
            const weight = parseFloat(document.getElementById('weight').value);
            const height = parseFloat(document.getElementById('height').value);
            const activity = document.getElementById('activity').value;
            const goal = document.getElementById('goal').value;
            const budget = document.getElementById('budget').value || 'medium';
            const prepTime = document.getElementById('prepTime').value || '30';

            // BMR Calculation (Mifflin-St Jeor)
            let bmr;
            if (gender === 'male') {
                bmr = (10 * weight) + (6.25 * height) - (5 * age) + 5;
            } else if (gender === 'female') {
                bmr = (10 * weight) + (6.25 * height) - (5 * age) - 161;
            } else {
                bmr = (10 * weight) + (6.25 * height) - (5 * age) - 78;
            }

            // Activity multiplier
            const multipliers = {
                sedentary: 1.2,
                light: 1.375,
                moderate: 1.55,
                active: 1.725,
                extreme: 1.9
            };
            let tdee = bmr * multipliers[activity];

            // Adjust for goal
            let targetCalories;
            let goalText = '';
            if (goal === 'lose') {
                targetCalories = Math.round(tdee - 400);
                goalText = 'moderate caloric deficit for sustainable fat loss';
            } else if (goal === 'gain') {
                targetCalories = Math.round(tdee + 300);
                goalText = 'slight caloric surplus for lean muscle gain';
            } else if (goal === 'maintain') {
                targetCalories = Math.round(tdee);
                goalText = 'maintenance calories for weight stability';
            } else {
                targetCalories = Math.round(tdee - 200);
                goalText = 'gentle caloric adjustment for health management';
            }

            // Macros based on diet type
            let proteinPct, carbPct, fatPct;
            switch(selectedDietType) {
                case 'keto':
                    proteinPct = 0.25; carbPct = 0.05; fatPct = 0.70;
                    break;
                case 'mediterranean':
                    proteinPct = 0.20; carbPct = 0.45; fatPct = 0.35;
                    break;
                default:
                    if (goal === 'gain') {
                        proteinPct = 0.30; carbPct = 0.45; fatPct = 0.25;
                    } else if (goal === 'lose') {
                        proteinPct = 0.35; carbPct = 0.35; fatPct = 0.30;
                    } else {
                        proteinPct = 0.25; carbPct = 0.45; fatPct = 0.30;
                    }
            }

            const proteinG = Math.round((targetCalories * proteinPct) / 4);
            const carbG = Math.round((targetCalories * carbPct) / 4);
            const fatG = Math.round((targetCalories * fatPct) / 9);

            // Summary
            const bmi = (weight / ((height/100) ** 2)).toFixed(1);
            const activityLabels = {
                sedentary: 'Sedentary', light: 'Lightly Active', moderate: 'Moderately Active',
                active: 'Very Active', extreme: 'Extremely Active'
            };
            const goalLabels = {
                lose: 'Lose Weight', gain: 'Gain Muscle', maintain: 'Maintain Weight', manage: 'Manage Health'
            };

            document.getElementById('summaryBox').innerHTML = `
                <p><strong>Great news!</strong> Based on your profile — a ${age}-year-old ${gender}, ${weight}kg at ${height}cm (BMI: ${bmi}) with an ${activityLabels[activity].toLowerCase()} lifestyle — we've designed a plan focused on <strong>${goalText}</strong>. Your ${selectedDietType} approach will emphasize whole, nutrient-dense foods while respecting your preferences and constraints.</p>
            `;

            let tags = '';
            tags += `<span class="profile-tag">${selectedDietType.charAt(0).toUpperCase() + selectedDietType.slice(1)} Diet</span>`;
            tags += `<span class="profile-tag">${goalLabels[goal]}</span>`;
            tags += `<span class="profile-tag">${activityLabels[activity]}</span>`;
            tags += `<span class="profile-tag">Budget: ${budget}</span>`;
            if (selectedAllergies.length && selectedAllergies[0] !== 'none') {
                selectedAllergies.forEach(a => {
                    tags += `<span class="profile-tag warning">⚠️ Avoids: ${a}</span>`;
                });
            }
            if (selectedHealth.length && selectedHealth[0] !== 'none') {
                selectedHealth.forEach(h => {
                    tags += `<span class="profile-tag warning">🏥 ${h}</span>`;
                });
            }
            document.getElementById('profileTags').innerHTML = tags;

            // Calorie explanation
            document.getElementById('calorieExplanation').innerHTML = `
                <p style="font-size: 0.9rem; color: var(--text-light); margin-bottom: 0.5rem;">
                    <strong>Calculation:</strong> Using the Mifflin-St Jeor equation, your Basal Metabolic Rate (BMR) is approximately <strong>${Math.round(bmr)} kcal/day</strong>. 
                    With your ${activityLabels[activity].toLowerCase()} lifestyle (×${multipliers[activity]}), your Total Daily Energy Expenditure (TDEE) is ~<strong>${Math.round(tdee)} kcal</strong>.
                    ${goal === 'lose' ? `We've applied a moderate 400 kcal deficit for sustainable loss (~0.4kg/week).` : ''}
                    ${goal === 'gain' ? `We've added a 300 kcal surplus to support lean muscle growth.` : ''}
                </p>
            `;
            document.getElementById('calorieBadge').innerHTML = `🔥 ${targetCalories} kcal/day`;

            // Macro cards
            document.getElementById('macroCards').innerHTML = `
                <div class="macro-card">
                    <div class="macro-value">${proteinG}g</div>
                    <div class="macro-label">Protein</div>
                    <div class="macro-percent">${Math.round(proteinPct*100)}%</div>
                </div>
                <div class="macro-card">
                    <div class="macro-value">${carbG}g</div>
                    <div class="macro-label">Carbohydrates</div>
                    <div class="macro-percent">${Math.round(carbPct*100)}%</div>
                </div>
                <div class="macro-card">
                    <div class="macro-value">${fatG}g</div>
                    <div class="macro-label">Fats</div>
                    <div class="macro-percent">${Math.round(fatPct*100)}%</div>
                </div>
                <div class="macro-card">
                    <div class="macro-value">${Math.round(targetCalories * 0.1)}</div>
                    <div class="macro-label">Fiber (g)</div>
                    <div class="macro-percent">min. target</div>
                </div>
            `;

            // Meal Plan
            const mealPlanData = getMealPlan(selectedDietType, targetCalories, selectedAllergies, dislikedFoodsList, prepTime);
            let mealHTML = '';
            mealPlanData.forEach(meal => {
                mealHTML += `
                    <div class="meal-item">
                        <div class="meal-header">
                            <div class="meal-name">${meal.icon} ${meal.name}</div>
                            <div class="meal-time">${meal.time}</div>
                        </div>
                        <ul class="meal-foods">
                            ${meal.foods.map(f => `<li>${f}</li>`).join('')}
                        </ul>
                        <div class="meal-prep">📝 ${meal.prep}</div>
                        <div class="meal-subs">🔄 Substitutions: ${meal.subs}</div>
                    </div>
                `;
            });
            document.getElementById('mealPlan').innerHTML = mealHTML;

            // Grocery List
            const groceryData = getGroceryList(selectedDietType, selectedAllergies);
            let groceryHTML = '';
            Object.entries(groceryData).forEach(([category, items]) => {
                groceryHTML += `
                    <div class="grocery-category">
                        <h4>${category}</h4>
                        <ul>${items.map(i => `<li>${i}</li>`).join('')}</ul>
                    </div>
                `;
            });
            document.getElementById('groceryList').innerHTML = groceryHTML;

            // Hydration & Tips
            const waterML = Math.round(weight * 35);
            const glasses = Math.round(waterML / 250);
            document.getElementById('hydrationGoal').innerHTML = `
                <p style="font-size: 0.95rem; margin-bottom: 1rem;">💧 <strong>Daily Water Goal:</strong> ${waterML}ml (~${glasses} glasses of 250ml each)</p>
                <div class="water-tracker" id="waterTracker">
                    ${Array(glasses).fill(0).map((_, i) => `<div class="water-glass" data-index="${i}" onclick="toggleWater(this)"></div>`).join('')}
                </div>
            `;

            const tips = getTips(selectedHealth, goal);
            document.getElementById('tipsList').innerHTML = tips.map(t => `
                <div class="tip-item">
                    <div class="tip-icon">${t.icon}</div>
                    <div class="tip-content">
                        <h4>${t.title}</h4>
                        <p>${t.desc}</p>
                    </div>
                </div>
            `).join('');
        }

        function toggleWater(el) {
            el.classList.toggle('filled');
        }

        function getMealPlan(diet, calories, allergies, disliked, prepTime) {
            const isVeg = diet === 'vegetarian' || diet === 'vegan';
            const isVegan = diet === 'vegan';
            const isKeto = diet === 'keto';
            const noDairy = allergies.includes('dairy');
            const noGluten = allergies.includes('gluten');
            const noEggs = allergies.includes('eggs');
            const noNuts = allergies.includes('peanuts') || allergies.includes('tree-nuts');
            const noSoy = allergies.includes('soy');

            let breakfast, lunch, dinner, snack1, snack2;

            if (isKeto) {
                breakfast = {
                    icon: '🌅', name: 'Breakfast', time: '7:30 AM',
                    foods: [
                        noEggs ? 'Chia pudding (3 tbsp chia seeds + 200ml coconut milk) with 10g hemp seeds' : '3 scrambled eggs cooked in 1 tbsp butter with spinach and cherry tomatoes',
                        '1/4 avocado, sliced',
                        noNuts ? '10g sunflower seeds' : '10g almonds'
                    ],
                    prep: noEggs ? 'Mix chia and coconut milk the night before. Top with seeds and avocado in the morning.' : 'Scramble eggs over medium heat with butter, fold in spinach and halved tomatoes. ~8 min.',
                    subs: noEggs ? 'Swap chia for flaxseed pudding | Use tofu scramble instead' : 'Swap eggs for turkey bacon + cheese | Use mushrooms instead of spinach'
                };
                lunch = {
                    icon: '☀️', name: 'Lunch', time: '12:30 PM',
                    foods: [
                        'Grilled chicken thigh (150g) over mixed greens',
                        '1/2 cucumber, diced + 50g feta cheese' + (noDairy ? ' (use dairy-free feta)' : ''),
                        '2 tbsp olive oil + lemon dressing',
                        '10 olives'
                    ],
                    prep: 'Season chicken with salt, pepper, garlic powder. Grill 6-7 min per side. Assemble bowl. ~15 min.',
                    subs: 'Swap chicken for salmon fillet | Use tuna instead | Add hard-boiled egg'
                };
                dinner = {
                    icon: '🌙', name: 'Dinner', time: '7:00 PM',
                    foods: [
                        'Pan-seared salmon (150g) or beef steak (150g)',
                        '1 cup roasted broccoli and cauliflower (tossed in 1 tbsp olive oil)',
                        '1 tbsp butter or ghee on vegetables',
                        'Side salad with arugula and 1 tbsp olive oil'
                    ],
                    prep: 'Sear protein in hot pan 4-5 min per side. Roast veggies at 200°C for 20 min (or sauté 8 min). ~25 min.',
                    subs: 'Swap salmon for pork chop | Use zucchini noodles instead of broccoli | Add cheese topping'
                };
                snack1 = {
                    icon: '🥜', name: 'Snack 1', time: '10:00 AM',
                    foods: [
                        noNuts ? '2 tbsp sunflower seed butter with celery sticks' : '30g mixed nuts (almonds, walnuts, macadamia)',
                        '1 string cheese' + (noDairy ? ' (dairy-free alternative)' : '')
                    ],
                    prep: 'Pre-portion nuts into small containers for the week.',
                    subs: 'Pork rinds with guacamole | Cheese crisps | Olives and pickles'
                };
                snack2 = {
                    icon: '🫐', name: 'Snack 2', time: '4:00 PM',
                    foods: [
                        '100g full-fat Greek yogurt' + (noDairy ? ' (coconut yogurt)' : ''),
                        '1 tbsp chia seeds',
                        '5-6 raspberries'
                    ],
                    prep: 'Combine yogurt with chia seeds. Top with berries. ~2 min.',
                    subs: 'Keto fat bomb (cocoa + coconut oil) | Cucumber with cream cheese | Avocado with salt & lime'
                };
            } else if (isVegan) {
                breakfast = {
                    icon: '🌅', name: 'Breakfast', time: '7:30 AM',
                    foods: [
                        'Overnight oats: 50g rolled oats' + (noGluten ? ' (GF certified)' : '') + ' + 200ml soy milk + 1 tbsp maple syrup',
                        '1 tbsp chia seeds',
                        '1/2 banana, sliced + handful of blueberries',
                        '1 tbsp almond butter' + (noNuts ? ' (sunflower seed butter)' : '')
                    ],
                    prep: 'Mix oats, milk, chia, and syrup in a jar the night before. Top with fruit and nut butter in the morning.',
                    subs: 'Swap oats for quinoa flakes | Use coconut yogurt instead | Add protein powder (1 scoop)'
                };
                lunch = {
                    icon: '☀️', name: 'Lunch', time: '12:30 PM',
                    foods: [
                        'Buddha bowl: 150g cooked quinoa' + (noGluten ? ' (or rice)' : ''),
                        '150g roasted chickpeas (seasoned with cumin, paprika)',
                        '1/2 avocado, sliced',
                        '1 cup mixed greens + shredded carrot + edamame (50g)',
                        'Tahini-lemon dressing (2 tbsp tahini + lemon juice + water)' + (noSoy ? '' : ' + 1 tsp soy sauce')
                    ],
                    prep: 'Roast chickpeas at 200°C for 25 min. Cook quinoa (or use pre-cooked). Assemble bowl and drizzle dressing. ~30 min.',
                    subs: 'Swap chickpeas for black beans | Use sweet potato instead of quinoa | Add tempeh for extra protein'
                };
                dinner = {
                    icon: '🌙', name: 'Dinner', time: '7:00 PM',
                    foods: [
                        '150g firm tofu, cubed and pan-fried',
                        '1 cup brown rice' + (noGluten ? '' : ' or whole wheat noodles'),
                        '1.5 cups stir-fried vegetables (bell pepper, snap peas, mushrooms, broccoli)',
                        noSoy ? 'Coconut aminos + ginger + garlic sauce' : 'Soy-ginger sauce (2 tbsp soy sauce + 1 tsp ginger + 1 clove garlic)',
                        '1 tbsp sesame oil' + (allergies.includes('sesame') ? ' (use olive oil)' : '')
                    ],
                    prep: 'Press and cube tofu, pan-fry until golden (8 min). Stir-fry veggies in sesame oil (5 min). Serve over rice. ~20 min.',
                    subs: 'Swap tofu for tempeh or lentils | Use cauliflower rice | Add cashews for crunch' + (noNuts ? '' : '')
                };
                snack1 = {
                    icon: '🍎', name: 'Snack 1', time: '10:00 AM',
                    foods: [
                        '1 apple with 2 tbsp ' + (noNuts ? 'sunflower seed' : 'almond') + ' butter',
                        '10g pumpkin seeds'
                    ],
                    prep: 'Slice apple and portion nut butter. ~2 min.',
                    subs: 'Hummus with carrot/cucumber sticks | Trail mix | Rice cakes with avocado'
                };
                snack2 = {
                    icon: '🥤', name: 'Snack 2', time: '4:00 PM',
                    foods: [
                        'Smoothie: 1 banana + 1 cup spinach + 200ml oat milk + 1 tbsp ' + (noNuts ? 'sunflower seed' : 'almond') + ' butter + 1 scoop vegan protein powder'
                    ],
                    prep: 'Blend all ingredients until smooth. ~3 min.',
                    subs: 'Chia pudding with fruit | Roasted chickpeas | Energy balls (dates + oats + cocoa)'
                };
            } else if (isVeg) {
                breakfast = {
                    icon: '🌅', name: 'Breakfast', time: '7:30 AM',
                    foods: [
                        noEggs ? 'Tofu scramble (150g firm tofu crumbled) with turmeric, bell pepper, and onion' : '2-egg omelette with spinach, mushrooms, and ' + (noDairy ? 'dairy-free' : '') + ' cheese (30g)',
                        '1 slice whole grain toast' + (noGluten ? ' (GF bread)' : '') + ' with avocado',
                        '1/2 grapefruit or small orange'
                    ],
                    prep: noEggs ? 'Crumble tofu into oiled pan, add turmeric and veggies, cook 8 min. Toast bread. ~12 min.' : 'Whisk eggs, pour into hot pan, add fillings, fold. ~10 min.',
                    subs: noEggs ? 'Swap for chickpea flour omelette | Use overnight oats' : 'Swap for Greek yogurt parfait | Pancakes (whole grain)'
                };
                lunch = {
                    icon: '☀️', name: 'Lunch', time: '12:30 PM',
                    foods: [
                        'Lentil and vegetable soup (1.5 cups) — red lentils, carrots, celery, onion, cumin',
                        '1 slice whole grain bread' + (noGluten ? ' (GF)' : '') + ' with hummus (2 tbsp)',
                        'Side salad: mixed greens, cherry tomatoes, cucumber with olive oil & lemon',
                        noDairy ? 'Dairy-free yogurt (100g)' : '100g Greek yogurt'
                    ],
                    prep: 'Sauté onion, carrots, celery. Add lentils and broth, simmer 20 min. (Or use pre-made soup.) Assemble salad. ~25 min.',
                    subs: 'Swap soup for bean burrito bowl | Use pasta salad | Quinoa salad with roasted veggies'
                };
                dinner = {
                    icon: '🌙', name: 'Dinner', time: '7:00 PM',
                    foods: [
                        '200g paneer or halloumi, grilled' + (noDairy ? ' (use extra-firm tofu)' : ''),
                        '1 cup cooked whole wheat couscous' + (noGluten ? ' (or rice)' : ''),
                        '1.5 cups roasted Mediterranean vegetables (zucchini, eggplant, bell pepper, red onion)',
                        '2 tbsp tzatziki' + (noDairy ? ' (coconut-based)' : '') + ' or tahini sauce'
                    ],
                    prep: 'Slice and grill paneer/halloumi 3-4 min per side. Roast veggies at 200°C for 20 min. Cook couscous (5 min). ~25 min.',
                    subs: 'Swap paneer for chickpea curry | Use stir-fry with cashews | Make veggie lasagna'
                };
                snack1 = {
                    icon: '🧀', name: 'Snack 1', time: '10:00 AM',
                    foods: [
                        noDairy ? '100g dairy-free yogurt with granola' : '150g cottage cheese with pineapple chunks',
                        '10g walnuts' + (noNuts ? ' (pumpkin seeds)' : '')
                    ],
                    prep: 'Portion into a container. ~2 min.',
                    subs: 'Fruit smoothie | Cheese and crackers | Trail mix'
                };
                snack2 = {
                    icon: '🍌', name: 'Snack 2', time: '4:00 PM',
                    foods: [
                        '1 banana with 1 tbsp ' + (noNuts ? 'sunflower seed' : 'peanut') + ' butter',
                        '5 whole grain crackers' + (noGluten ? ' (GF)' : '') + ' with hummus'
                    ],
                    prep: 'Slice banana, spread butter. ~2 min.',
                    subs: 'Energy balls | Roasted chickpeas | Veggie sticks with guacamole'
                };
            } else if (diet === 'mediterranean') {
                breakfast = {
                    icon: '🌅', name: 'Breakfast', time: '7:30 AM',
                    foods: [
                        noEggs ? 'Greek yogurt' + (noDairy ? ' (dairy-free)' : '') + ' (200g) with 30g granola, honey drizzle, and walnuts' : '2 poached eggs on 1 slice whole grain sourdough' + (noGluten ? ' (GF bread)' : ''),
                        '1/2 avocado, mashed with lemon and chili flakes',
                        'Handful of cherry tomatoes and cucumber slices',
                        '1 small orange'
                    ],
                    prep: noEggs ? 'Layer yogurt with granola, drizzle honey, top with nuts. ~3 min.' : 'Poach eggs in simmering water (3-4 min). Toast bread, top with avocado. ~10 min.',
                    subs: noEggs ? 'Swap for overnight oats with berries | Smoothie bowl' : 'Swap for shakshuka | Whole grain pancakes with berries'
                };
                lunch = {
                    icon: '☀️', name: 'Lunch', time: '12:30 PM',
                    foods: [
                        'Grilled chicken breast (150g) with lemon-herb marinade',
                        '1 cup cooked farro' + (noGluten ? ' (or quinoa)' : '') + ' with diced cucumber, tomato, red onion, parsley',
                        '50g feta cheese' + (noDairy ? ' (omit or use dairy-free)' : '') + ', crumbled',
                        '2 tbsp extra virgin olive oil + lemon juice dressing',
                        '5-6 Kalamata olives'
                    ],
                    prep: 'Marinate chicken in lemon, oregano, garlic (or prep night before). Grill 6-7 min per side. Toss grain salad. ~20 min.',
                    subs: 'Swap chicken for grilled shrimp or salmon | Use bulgur wheat | Add roasted red peppers'
                };
                dinner = {
                    icon: '🌙', name: 'Dinner', time: '7:00 PM',
                    foods: [
                        'Baked salmon fillet (150g) with dill and lemon',
                        '1 medium sweet potato, roasted',
                        '1.5 cups steamed green beans and asparagus',
                        '1 tbsp olive oil drizzle',
                        'Small side of hummus (3 tbsp) with whole wheat pita' + (noGluten ? ' (GF pita)' : '')
                    ],
                    prep: 'Season salmon, bake at 190°C for 15 min. Roast sweet potato (cut small for faster cooking, ~25 min). Steam veggies. ~30 min.',
                    subs: 'Swap salmon for sea bass or chicken | Use lentils instead of sweet potato | Add tabbouleh salad'
                };
                snack1 = {
                    icon: '🫒', name: 'Snack 1', time: '10:00 AM',
                    foods: [
                        'Handful of mixed nuts (25g: almonds, walnuts)' + (noNuts ? ' (seeds: sunflower, pumpkin)' : ''),
                        '1 small apple',
                        '5-6 almonds' + (noNuts ? ' (10g seeds)' : '')
                    ],
                    prep: 'Pre-portion nuts. ~1 min.',
                    subs: 'Hummus with veggies | Greek yogurt with honey | Dates with nut butter'
                };
                snack2 = {
                    icon: '🍇', name: 'Snack 2', time: '4:00 PM',
                    foods: [
                        noDairy ? 'Dairy-free yogurt (100g) with berries' : '100g Greek yogurt with 1 tsp honey and berries',
                        '1 tbsp chia seeds'
                    ],
                    prep: 'Combine and enjoy. ~2 min.',
                    subs: 'Fresh fruit salad | Whole grain toast with olive oil and tomatoes | Edamame'
                };
            } else {
                // Standard diet
                breakfast = {
                    icon: '🌅', name: 'Breakfast', time: '7:30 AM',
                    foods: [
                        noEggs ? 'Overnight oats: 50g rolled oats' + (noGluten ? ' (GF)' : '') + ' + 200ml milk' + (noDairy ? ' (oat/almond)' : '') + ' + 1 tbsp honey + 1 tbsp chia seeds' : '2 scrambled eggs with 1 slice whole grain toast' + (noGluten ? ' (GF)' : ''),
                        noEggs ? '1/2 banana + handful of berries on top' : '1/2 avocado, sliced on toast',
                        '1 small apple or 1 cup berries',
                        'Black coffee or green tea'
                    ],
                    prep: noEggs ? 'Mix oats, milk, chia, and honey in a jar the night before. Top with fruit in the morning. ~3 min.' : 'Scramble eggs in non-stick pan (5 min). Toast bread. ~8 min.',
                    subs: noEggs ? 'Swap for smoothie bowl | Whole grain pancakes | Yogurt parfait' : 'Swap for oatmeal | Protein smoothie | Greek yogurt with granola'
                };
                lunch = {
                    icon: '☀️', name: 'Lunch', time: '12:30 PM',
                    foods: [
                        'Grilled chicken breast (150g) seasoned with herbs',
                        '1 cup cooked brown rice' + (noGluten ? '' : ' or whole wheat wrap'),
                        '1 cup roasted vegetables (broccoli, bell pepper, zucchini)',
                        '1 tbsp olive oil dressing with lemon',
                        'Side of mixed greens with cherry tomatoes'
                    ],
                    prep: 'Season and grill chicken 6-7 min per side. Cook rice (or use pre-cooked/microwaveable). Roast veggies at 200°C for 20 min. ~25 min.',
                    subs: 'Swap chicken for turkey, tuna, or tofu | Use quinoa instead of rice | Add beans for fiber'
                };
                dinner = {
                    icon: '🌙', name: 'Dinner', time: '7:00 PM',
                    foods: [
                        'Lean beef stir-fry (120g sirloin, sliced thin) or chicken thigh',
                        '1.5 cups stir-fried vegetables (snap peas, mushrooms, carrots, broccoli)',
                        noSoy ? '1 tbsp coconut aminos + ginger + garlic' : '2 tbsp low-sodium soy sauce + 1 tsp sesame oil + ginger',
                        '1/2 cup cooked jasmine rice' + (noGluten ? '' : ' or noodles'),
                        'Sesame seeds sprinkle' + (allergies.includes('sesame') ? ' (omit)' : '')
                    ],
                    prep: 'Heat wok/pan on high. Stir-fry meat 4 min, remove. Stir-fry veggies 5 min. Combine with sauce. ~15 min.',
                    subs: 'Swap beef for shrimp or pork | Use cauliflower rice | Make into a bowl with kimchi'
                };
                snack1 = {
                    icon: '🥜', name: 'Snack 1', time: '10:00 AM',
                    foods: [
                        noDairy ? '1 dairy-free yogurt cup (150g) with granola' : '150g Greek yogurt with 1 tbsp honey',
                        '15g mixed nuts' + (noNuts ? ' (seeds)' : '')
                    ],
                    prep: 'Portion yogurt and top with nuts. ~2 min.',
                    subs: 'Apple with peanut butter | Cheese stick + crackers | Protein bar'
                };
                snack2 = {
                    icon: '🥕', name: 'Snack 2', time: '4:00 PM',
                    foods: [
                        'Carrot and celery sticks with 3 tbsp hummus',
                        '1 small banana',
                        '10g dark chocolate (70%+)'
                    ],
                    prep: 'Cut veggies, portion hummus. ~3 min.',
                    subs: 'Rice cakes with avocado | Trail mix | Hard-boiled egg + fruit'
                };
            }

            return [breakfast, snack1, lunch, snack2, dinner];
        }

        function getGroceryList(diet, allergies) {
            const noDairy = allergies.includes('dairy');
            const noNuts = allergies.includes('peanuts') || allergies.includes('tree-nuts');
            const noGluten = allergies.includes('gluten');
            const noSoy = allergies.includes('soy');

            let list = {
                '🥬 Produce': [
                    'Spinach (1 bag/200g)', 'Mixed greens (1 bag)', 'Cherry tomatoes (1 pack)',
                    'Cucumber (2)', 'Bell peppers (3)', 'Broccoli (1 head)',
                    'Avocados (3)', 'Bananas (4)', 'Apples (4)',
                    'Berries (1 pack)', 'Lemons (3)', 'Garlic (1 bulb)',
                    'Ginger root (1 piece)', 'Onions (3)', 'Sweet potato (2)',
                    'Carrots (1 bag)', 'Zucchini (2)', 'Mushrooms (200g)'
                ],
                '🥩 Proteins': [],
                '🌾 Grains & Carbs': [],
                [noDairy ? '🥥 Dairy Alternatives' : '🥛 Dairy']: [],
                '🫙 Pantry & Spices': []
            };

            if (diet === 'keto') {
                list['🥩 Proteins'] = ['Chicken thighs (500g)', 'Salmon fillets (300g)', 'Eggs (1 dozen)' + (allergies.includes('eggs') ? ' (omit)' : ''), 'Bacon (1 pack)'];
                list['🌾 Grains & Carbs'] = ['Chia seeds (200g)', 'Almond flour (small bag)' + (noNuts ? ' (coconut flour)' : '')];
                list[noDairy ? '🥥 Dairy Alternatives' : '🥛 Dairy'] = noDairy ? ['Coconut milk (2 cans)', 'Coconut yogurt (200g)', 'Dairy-free cheese'] : ['Butter (250g)', 'Feta cheese (100g)', 'Greek yogurt (full-fat, 300g)', 'Cheese (cheddar, 100g)'];
                list['🫙 Pantry & Spices'] = ['Olive oil (extra virgin)', 'Coconut oil', 'Mixed nuts' + (noNuts ? ' (seeds: sunflower, pumpkin)' : ''), 'Olives (1 jar)', 'Salt, pepper, garlic powder', 'Cumin, paprika'];
            } else if (diet === 'vegan') {
                list['🥩 Proteins'] = ['Firm tofu (400g)', 'Chickpeas (2 cans)', 'Red lentils (250g)', 'Edamame (200g)', 'Tempeh (200g)'];
                list['🌾 Grains & Carbs'] = ['Rolled oats' + (noGluten ? ' (GF certified)' : '') + ' (500g)', 'Quinoa (300g)', 'Brown rice (500g)', 'Whole grain bread' + (noGluten ? ' (GF)' : '')];
                list[noDairy ? '🥥 Dairy Alternatives' : '🥛 Dairy'] = ['Soy milk or oat milk (1L)', noDairy ? 'Coconut yogurt (300g)' : 'Soy yogurt (300g)', 'Vegan protein powder (optional)'];
                list['🫙 Pantry & Spices'] = ['Tahini (1 jar)', noSoy ? 'Coconut aminos' : 'Soy sauce', 'Sesame oil' + (allergies.includes('sesame') ? ' (omit)' : ''), 'Chia seeds (100g)', noNuts ? 'Sunflower seed butter' : 'Almond butter', 'Maple syrup', 'Olive oil', 'Cumin, paprika, turmeric, salt, pepper'];
            } else if (diet === 'vegetarian') {
                list['🥩 Proteins'] = ['Eggs (1 dozen)' + (allergies.includes('eggs') ? ' (omit)' : ''), 'Paneer/halloumi (250g)' + (noDairy ? ' (firm tofu)' : ''), 'Lentils (250g)', 'Chickpeas (2 cans)'];
                list['🌾 Grains & Carbs'] = ['Rolled oats (400g)', 'Whole grain bread' + (noGluten ? ' (GF)' : ''), 'Whole wheat couscous' + (noGluten ? ' (quinoa)' : '') + ' (300g)', 'Brown rice (300g)'];
                list[noDairy ? '🥥 Dairy Alternatives' : '🥛 Dairy'] = noDairy ? ['Dairy-free yogurt (300g)', 'Dairy-free cheese', 'Coconut cream'] : ['Greek yogurt (400g)', 'Cottage cheese (200g)', 'Feta cheese (100g)', 'Milk (500ml)'];
                list['🫙 Pantry & Spices'] = ['Hummus (1 tub)', 'Olive oil', 'Honey', noNuts ? 'Sunflower seeds (100g)' : 'Walnuts, almonds (200g)', 'Cumin, turmeric, paprika', 'Salt, pepper, garlic powder'];
            } else if (diet === 'mediterranean') {
                list['🥩 Proteins'] = ['Chicken breast (400g)', 'Salmon fillets (300g)', 'Eggs (6)' + (allergies.includes('eggs') ? ' (omit)' : ''), 'Shrimp (200g, optional)'];
                list['🌾 Grains & Carbs'] = ['Farro or bulgur (300g)' + (noGluten ? ' (quinoa)' : ''), 'Whole grain sourdough bread' + (noGluten ? ' (GF)' : ''), 'Whole wheat pita (4)', 'Rolled oats (300g)'];
                list[noDairy ? '🥥 Dairy Alternatives' : '🥛 Dairy'] = noDairy ? ['Dairy-free feta', 'Dairy-free yogurt'] : ['Feta cheese (150g)', 'Greek yogurt (300g)', 'Halloumi (200g)'];
                list['🫙 Pantry & Spices'] = ['Extra virgin olive oil (large bottle)', 'Kalamata olives (1 jar)', 'Tahini (1 jar)', 'Hummus (1 tub)', noNuts ? 'Seeds (sunflower, pumpkin)' : 'Mixed nuts (almonds, walnuts)', 'Honey', 'Dried oregano, cumin, sumac', 'Salt, pepper'];
            } else {
                // Standard
                list['🥩 Proteins'] = ['Chicken breast (500g)', 'Lean beef sirloin (300g)', 'Salmon fillets (200g)', 'Eggs (1 dozen)' + (allergies.includes('eggs') ? ' (omit)' : ''), 'Ground turkey (200g)'];
                list['🌾 Grains & Carbs'] = ['Brown rice (500g)', 'Rolled oats (400g)', 'Whole grain bread' + (noGluten ? ' (GF)' : ''), 'Whole wheat tortillas (1 pack)', 'Quinoa (200g)'];
                list[noDairy ? '🥥 Dairy Alternatives' : '🥛 Dairy'] = noDairy ? ['Oat milk (1L)', 'Dairy-free yogurt (300g)', 'Dairy-free cheese'] : ['Greek yogurt (400g)', 'Milk (1L)', 'Cheese slices (1 pack)', 'Butter (250g)'];
                list['🫙 Pantry & Spices'] = ['Olive oil (extra virgin)', noSoy ? 'Coconut aminos' : 'Low-sodium soy sauce', 'Hummus (1 tub)', noNuts ? 'Sunflower seeds (100g)' : 'Mixed nuts (200g)', 'Honey', 'Dark chocolate (70%+, 1 bar)', 'Sesame oil' + (allergies.includes('sesame') ? ' (omit)' : ''), 'Salt, pepper, garlic powder, paprika, Italian herbs'];
            }

            return list;
        }

        function getTips(healthConditions, goal) {
            let tips = [
                {
                    icon: '💧',
                    title: 'Hydration Strategy',
                    desc: 'Start each day with a full glass of water before coffee. Carry a reusable bottle and aim to finish it by lunch, then refill for the afternoon. Herbal teas count toward your goal!'
                },
                {
                    icon: '🕐',
                    title: 'Meal Timing & Consistency',
                    desc: 'Try to eat at roughly the same times each day to stabilize blood sugar and energy. Avoid skipping meals — this can lead to overeating later. Allow 2-3 hours between your last meal and bedtime.'
                },
                {
                    icon: '🥦',
                    title: 'Fiber & Whole Foods Focus',
                    desc: 'Aim for 25-35g of fiber daily from vegetables, fruits, legumes, and whole grains. Fiber supports digestion, satiety, and heart health. Add one extra serving of vegetables to your current intake this week.'
                }
            ];

            if (goal === 'lose') {
                tips.push({
                    icon: '⚖️',
                    title: 'Sustainable Weight Loss',
                    desc: 'Aim for 0.3-0.5kg loss per week — this preserves muscle and is more sustainable. Weigh yourself once a week at the same time. Focus on how clothes fit and energy levels, not just the scale.'
                });
            } else if (goal === 'gain') {
                tips.push({
                    icon: '💪',
                    title: 'Muscle Building Support',
                    desc: 'Distribute protein evenly across meals (25-40g per meal) for optimal muscle protein synthesis. Pair this plan with progressive resistance training 3-4x per week for best results.'
                });
            }

            if (healthConditions.includes('hypertension')) {
                tips.push({
                    icon: '🧂',
                    title: 'Blood Pressure Management',
                    desc: 'Keep sodium under 2,300mg/day (ideally 1,500mg). Use herbs, spices, and lemon instead of salt. Increase potassium-rich foods: bananas, sweet potatoes, spinach, and avocados.'
                });
            }

            if (healthConditions.includes('diabetes2') || healthConditions.includes('diabetes1')) {
                tips.push({
                    icon: '📊',
                    title: 'Blood Sugar Management',
                    desc: 'Pair carbohydrates with protein and healthy fats to slow glucose absorption. Monitor blood sugar before and 2 hours after meals to learn your responses. Avoid sugary drinks and refined carbs.'
                });
            }

            tips.push({
                icon: '😴',
                title: 'Sleep & Recovery',
                desc: 'Aim for 7-9 hours of quality sleep per night. Poor sleep disrupts hunger hormones (ghrelin and leptin) and increases cravings. Create a consistent bedtime routine and avoid screens 30 min before bed.'
            });

            return tips;
        }

        function resetForm() {
            document.getElementById('resultsContainer').classList.remove('active');
            document.getElementById('formContainer').style.display = 'block';
            document.getElementById('progressBar').style.display = 'flex';
            
            // Reset to step 1
            document.querySelectorAll('.form-section').forEach(s => s.classList.remove('active'));
            document.getElementById('step1').classList.add('active');
            document.querySelectorAll('.progress-step').forEach((el, i) => {
                el.classList.remove('active', 'completed');
                if (i === 0) el.classList.add('active');
            });
            currentStep = 1;

            // Reset chips
            document.querySelectorAll('.chip.selected').forEach(c => c.classList.remove('selected'));
            selectedDietType = '';
            selectedAllergies.length = 0;
            selectedHealth.length = 0;
            preferredFoodsList.length = 0;
            dislikedFoodsList.length = 0;
            document.getElementById('preferredChips').innerHTML = '';
            document.getElementById('dislikedChips').innerHTML = '';
            document.getElementById('preferredFoods').value = '';
            document.getElementById('dislikedFoods').value = '';

            document.querySelectorAll('#formContainer input, #formContainer textarea').forEach(field => {
                if (field.type !== 'hidden') field.value = '';
            });
            document.querySelectorAll('#formContainer select').forEach(select => {
                select.selectedIndex = 0;
            });
            document.getElementById('weightGoalGroup').style.display = 'none';

            window.scrollTo({ top: 0, behavior: 'smooth' });
        }