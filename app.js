let selectedMealDay = "Segunda";



function goToScreen(screenId) {
  const screens = document.querySelectorAll(".screen");

  screens.forEach(function(screen) {
    screen.classList.remove("active-screen");
  });

  const nextScreen = document.getElementById(screenId);

  if (nextScreen) {
    nextScreen.classList.add("active-screen");
  }

  if (screenId === "dashboard") {
    loadDashboardData();
  }

  if (screenId === "foods") {
    loadFoods();
  }

  if (screenId === "alerts") {
    loadAlerts();
  }

  if (screenId === "shopping") {
    loadShoppingList();
  }

  if (screenId === "recipes") {
    loadRecipes();
  }

  if (screenId === "planner") {
    loadCurrentWeek();
    loadMeals();
  }
}



let currentRecipeFilter = "baixo-custo";

function selectOption(element) {
  const parent = element.parentElement;
  const options = parent.querySelectorAll('.option-card');

  options.forEach(function(option) {
    option.classList.remove('selected');
  });

  element.classList.add('selected');
}

function selectGoal(element, goal) {
  selectOption(element);
  localStorage.setItem("objetivo", goal);
}

function selectBudget(element, budget) {
  selectOption(element);
  localStorage.setItem("orcamento", budget);
}

function loadDashboardData() {
  const objetivo = localStorage.getItem("objetivo");
  const orcamento = localStorage.getItem("orcamento");
  const restricoes = JSON.parse(localStorage.getItem("restricoes")) || [];

  const goalDisplay = document.getElementById("goalDisplay");
  const budgetDisplay = document.getElementById("budgetDisplay");
  const restrictionsDisplay = document.getElementById("restrictionsDisplay");

  if (goalDisplay && objetivo) {
    goalDisplay.textContent = objetivo;
  }

  if (budgetDisplay && orcamento) {
    budgetDisplay.textContent = orcamento;
  }

  if (restrictionsDisplay && restricoes.length > 0) {
    restrictionsDisplay.textContent = restricoes.join(", ");
  }
}

function toggleRestriction(element, restriction) {
  const noRestrictionCard = document.getElementById("noRestrictionCard");

  if (noRestrictionCard) {
    noRestrictionCard.classList.remove("selected");
    noRestrictionCard.style.backgroundColor = "";
    noRestrictionCard.style.border = "";
    noRestrictionCard.style.color = "";
    noRestrictionCard.style.fontWeight = "";
  }

  element.classList.toggle("active-restriction");

  if (element.classList.contains("active-restriction")) {
    element.style.backgroundColor = "#eefaf2";
    element.style.border = "2px solid #198754";
    element.style.color = "#198754";
    element.style.fontWeight = "700";
  } else {
    element.style.backgroundColor = "white";
    element.style.border = "1px solid #ddd";
    element.style.color = "";
    element.style.fontWeight = "";
  }

  const activeButtons = document.querySelectorAll(".restriction-option.active-restriction");

  const selectedRestrictions = Array.from(activeButtons).map(function(button) {
    return button.getAttribute("data-restriction");
  });

  localStorage.setItem("restricoes", JSON.stringify(selectedRestrictions));
}

function selectNoRestriction(element) {
  const restrictionButtons = document.querySelectorAll(".restriction-option");

  restrictionButtons.forEach(function(button) {
    button.classList.remove("active-restriction");
    button.style.backgroundColor = "white";
    button.style.border = "1px solid #ddd";
    button.style.color = "";
    button.style.fontWeight = "";
  });

  element.classList.add("selected");
  element.style.backgroundColor = "#eefaf2";
  element.style.border = "2px solid #198754";
  element.style.color = "#198754";
  element.style.fontWeight = "700";

  localStorage.setItem("restricoes", JSON.stringify(["Nenhuma"]));
}

function addFood() {
  const name = document.getElementById("foodName").value;
  const quantity = document.getElementById("foodQuantity").value;
  const expiration = document.getElementById("foodExpiration").value;

  if (name === "" || quantity === "" || expiration === "") {
    alert("Preencha todos os campos.");
    return;
  }

  const newFood = {
    name: name,
    quantity: quantity,
    expiration: Number(expiration)
  };

  const foods = JSON.parse(localStorage.getItem("foods")) || [];

  foods.push(newFood);

  localStorage.setItem("foods", JSON.stringify(foods));

  document.getElementById("foodName").value = "";
  document.getElementById("foodQuantity").value = "";
  document.getElementById("foodExpiration").value = "";

  goToScreen("foods");

  localStorage.setItem("foods", JSON.stringify(foods));
  loadFoods();
  goToScreen("foods");
}


function loadFoods() {
  const foods = JSON.parse(localStorage.getItem("foods")) || [];
  const foodsList = document.getElementById("foodsList");
  const foodSearch = document.getElementById("foodSearch");

  if (!foodsList) return;

  const searchTerm = foodSearch ? foodSearch.value.toLowerCase() : "";

  const filteredFoods = foods.filter(function(food) {
    return food.name.toLowerCase().includes(searchTerm);
  });

  foodsList.innerHTML = "";

  if (filteredFoods.length === 0) {
    foodsList.innerHTML = `
      <div class="info-card">
        Nenhum alimento encontrado.
      </div>
    `;
    return;
  }

  filteredFoods.forEach(function(food) {
    const index = foods.indexOf(food);

    let foodClass = "safe";

    if (food.expiration <= 3) {
      foodClass = "danger";
    } else if (food.expiration <= 7) {
      foodClass = "warning";
    }

    foodsList.innerHTML += `
      <div class="food-item ${foodClass}">
        <div>
          <strong>${food.name}</strong>
          <span>${food.quantity} • Vence em ${food.expiration} dias</span>
        </div>

        <button
          class="btn btn-sm btn-outline-danger"
          onclick="deleteFood(${index})">
          X
        </button>
      </div>
    `;
  });
}

function deleteFood(index) {

  const confirmDelete = confirm(
    "Tem certeza que deseja remover este alimento?"
  );

  if (!confirmDelete) {
    return;
  }

  const foods = JSON.parse(localStorage.getItem("foods")) || [];

  foods.splice(index, 1);

  localStorage.setItem("foods", JSON.stringify(foods));

  loadFoods();
  loadDashboardData();
  loadAlerts();
}

function initializeDefaultFoods() {
  const existingFoods = localStorage.getItem("foods");

  if (!existingFoods) {
    const defaultFoods = [
      { name: "Leite integral", quantity: "1 litro", expiration: 2 },
      { name: "Tomate", quantity: "4 unidades", expiration: 3 },
      { name: "Cenoura", quantity: "3 unidades", expiration: 5 },
      { name: "Arroz", quantity: "1 kg", expiration: 15 },
      { name: "Ovos", quantity: "6 unidades", expiration: 20 }
    ];

    localStorage.setItem("foods", JSON.stringify(defaultFoods));
  }
  initializeDefaultFoods();
}



function loadAlerts() {
  const foods = JSON.parse(localStorage.getItem("foods")) || [];
  const alertsList = document.getElementById("alertsList");

  if (!alertsList) return;

  alertsList.innerHTML = "";

  const alertFoods = foods.filter(function(food) {
    return food.expiration <= 7;
  });

  if (alertFoods.length === 0) {
    alertsList.innerHTML = `
      <div class="info-card">
        Nenhum alimento próximo do vencimento.
      </div>
    `;
    return;
  }

  alertFoods.forEach(function(food) {
    const alertClass = food.expiration <= 3 ? "danger" : "warning";

    alertsList.innerHTML += `
      <div class="alert-box ${alertClass}">
        <strong>${food.name}</strong>
        <p>${food.quantity} • Vence em ${food.expiration} dias.</p>
      </div>
    `;
  });
}

function addShoppingItem() {
  const name = document.getElementById("shoppingItemName").value;
  const quantity = document.getElementById("shoppingItemQuantity").value;

  if (name === "" || quantity === "") {
    alert("Preencha o nome e a quantidade do item.");
    return;
  }

  const newItem = {
    name: name,
    quantity: quantity,
    bought: false
  };

  const shoppingItems = JSON.parse(localStorage.getItem("shoppingItems")) || [];

  shoppingItems.push(newItem);

  localStorage.setItem("shoppingItems", JSON.stringify(shoppingItems));

  document.getElementById("shoppingItemName").value = "";
  document.getElementById("shoppingItemQuantity").value = "";

  loadShoppingList();
}

function loadShoppingList() {
  const shoppingItems = JSON.parse(localStorage.getItem("shoppingItems")) || [];
  const shoppingList = document.getElementById("shoppingList");

  let filteredItems = shoppingItems;

  if (showOnlyBought) {
    filteredItems = shoppingItems.filter(function(item) {
      return item.bought === true;
    });
  }

  if (!shoppingList) return;

  shoppingList.innerHTML = "";

  if (filteredItems.length === 0) {
    shoppingList.innerHTML = `
      <div class="info-card">
        Nenhum item na lista de compras.
      </div>
    `;
    return;
  }

  filteredItems.forEach(function(item) {
    const index = shoppingItems.indexOf(item);

    const checked = item.bought ? "checked" : "";
    const textStyle = item.bought ? "text-decoration: line-through; opacity: 0.6;" : "";

    shoppingList.innerHTML += `
      <div class="shopping-item">
        <div>
          <input type="checkbox" ${checked} onchange="toggleShoppingItem(${index})">
          <span style="${textStyle}">${item.name}</span>
        </div>

        <div>
          <span>${item.quantity}</span>
          <button class="btn btn-sm btn-outline-danger ms-2" onclick="deleteShoppingItem(${index})">
            X
          </button>
        </div>
      </div>
    `;
  });
}


function toggleShoppingItem(index) {
  const shoppingItems = JSON.parse(localStorage.getItem("shoppingItems")) || [];

  shoppingItems[index].bought = !shoppingItems[index].bought;

  localStorage.setItem("shoppingItems", JSON.stringify(shoppingItems));

  loadShoppingList();
}

function deleteShoppingItem(index) {
  const shoppingItems = JSON.parse(localStorage.getItem("shoppingItems")) || [];

  shoppingItems.splice(index, 1);

  localStorage.setItem("shoppingItems", JSON.stringify(shoppingItems));

  loadShoppingList();
}

function generateShoppingList() {
  const defaultShoppingItems = [
    { name: "Arroz integral", quantity: "1 kg", bought: false },
    { name: "Feijão carioca", quantity: "500 g", bought: false },
    { name: "Aveia", quantity: "200 g", bought: false },
    { name: "Peito de frango", quantity: "1 kg", bought: false },
    { name: "Ovos", quantity: "1 dúzia", bought: false },
    { name: "Tomate", quantity: "500 g", bought: false },
    { name: "Alface", quantity: "1 unidade", bought: false }
  ];

  localStorage.setItem("shoppingItems", JSON.stringify(defaultShoppingItems));
  loadShoppingList();
}

let showOnlyBought = false;

function toggleBoughtView() {
  showOnlyBought = !showOnlyBought;

  const button = document.getElementById("toggleBoughtButton");

  if (showOnlyBought) {
    button.textContent = "Ver todos os itens";
  } else {
    button.textContent = "Ver itens comprados";
  }

  loadShoppingList();
}

const recipesDatabase = [
  {
    name: "Arroz com legumes",
    time: "20 min",
    cost: "R$ 4,50 por porção",
    category: ["baixo-custo", "vegetarianas"],
    ingredients: ["Arroz", "Cenoura", "Tomate"]
  },
  {
    name: "Omelete simples",
    time: "15 min",
    cost: "R$ 3,80 por porção",
    category: ["baixo-custo", "rapidas"],
    ingredients: ["Ovos", "Tomate"]
  },
  {
    name: "Salada simples",
    time: "10 min",
    cost: "R$ 2,90 por porção",
    category: ["baixo-custo", "rapidas", "vegetarianas"],
    ingredients: ["Alface", "Tomate", "Cenoura"]
  },
  {
    name: "Arroz com feijão",
    time: "25 min",
    cost: "R$ 5,00 por porção",
    category: ["baixo-custo", "vegetarianas"],
    ingredients: ["Arroz", "Feijão"]
  }
];

function loadRecipes() {
  const foods = JSON.parse(localStorage.getItem("foods")) || [];
  const recipesList = document.getElementById("recipesList");
  const recipeSearch = document.getElementById("recipeSearch");
  const searchTerm = recipeSearch ? recipeSearch.value.toLowerCase() : "";

  if (!recipesList) return;

  recipesList.innerHTML = "";

  const userFoodNames = foods.map(function(food) {
    return food.name.toLowerCase();
  });

  let filteredRecipes = recipesDatabase.filter(function(recipe){
    return recipe.name.toLowerCase().includes(searchTerm);
  });

  if (currentRecipeFilter !== "todas") {
    filteredRecipes = filteredRecipes.filter(function(recipe) {
      return recipe.category.includes(currentRecipeFilter);
    });
  }

  filteredRecipes.forEach(function(recipe) {
    const ownedIngredients = recipe.ingredients.filter(function(ingredient) {
      return userFoodNames.includes(ingredient.toLowerCase());
    });

    const missingIngredients = recipe.ingredients.filter(function(ingredient) {
      return !userFoodNames.includes(ingredient.toLowerCase());
    });

    recipesList.innerHTML += `
      <div class="recipe-card">
        <strong>${recipe.name}</strong>
        <p>${recipe.time} • ${recipe.cost}</p>
        <p>Você possui ${ownedIngredients.length} de ${recipe.ingredients.length} ingredientes.</p>
        <small>
          Tem: ${ownedIngredients.length > 0 ? ownedIngredients.join(", ") : "Nenhum"}<br>
          Falta: ${missingIngredients.length > 0 ? missingIngredients.join(", ") : "Nada"}
        </small>
        ${missingIngredients.length > 0 ? `
          <button
            class="btn btn-outline-success w-100 mt-3"
            onclick='addMissingIngredientsToShoppingList(${JSON.stringify(missingIngredients)})'>
            Adicionar faltantes à lista de compras
          </button>
        ` : ""}
          
          
      </div>
    `;
  });
}

function filterRecipes(filter, button) {
  currentRecipeFilter = filter;

  const buttons = document.querySelectorAll(".filter-buttons button");

  buttons.forEach(function(btn) {
    btn.classList.remove("active");
  });

  button.classList.add("active");

  loadRecipes();
}

function addMeal() {
  const day = document.getElementById("mealDay").value;
  const type = document.getElementById("mealType").value;
  const name = document.getElementById("mealName").value;
  const description = document.getElementById("mealDescription").value;

  if (name === "" || description === "") {
    alert("Preencha o nome e a descrição da refeição.");
    return;
  }

  const newMeal = {
    day: day,
    type: type,
    name: name,
    description: description
  };

  const meals = JSON.parse(localStorage.getItem("meals")) || [];
  meals.push(newMeal);

  localStorage.setItem("meals", JSON.stringify(meals));

  document.getElementById("mealName").value = "";
  document.getElementById("mealDescription").value = "";

  loadMeals();
}

function loadMeals() {
  const meals = JSON.parse(localStorage.getItem("meals")) || [];
  const mealsList = document.getElementById("mealsList");

  if (!mealsList) return;

  mealsList.innerHTML = "";

  const filteredMeals = meals.filter(function(meal) {
    return meal.day === selectedMealDay;
  });

  if (filteredMeals.length === 0) {
    mealsList.innerHTML = `
      <div class="info-card">
        Nenhuma refeição planejada para ${selectedMealDay}.
      </div>
    `;
    return;
  }

  filteredMeals.forEach(function(meal) {
    const index = meals.indexOf(meal);

    mealsList.innerHTML += `
      <div class="meal-card">
        <strong>${meal.day} - ${meal.type}</strong>
        <p><strong>${meal.name}</strong></p>
        <p>${meal.description}</p>

        <button class="btn btn-sm btn-outline-danger" onclick="deleteMeal(${index})">
          Excluir
        </button>
      </div>
    `;
  });
}

function deleteMeal(index) {
  const meals = JSON.parse(localStorage.getItem("meals")) || [];

  meals.splice(index, 1);

  localStorage.setItem("meals", JSON.stringify(meals));

  loadMeals();
}

function generateMealPlan() {
  const foods = JSON.parse(localStorage.getItem("foods")) || [];
  const restricoes = JSON.parse(localStorage.getItem("restricoes")) || [];

  const userFoods = foods.map(function(food) {
    return food.name.toLowerCase();
  });

  const expiringFoods = foods
    .filter(function(food) {
      return food.expiration <= 7;
    })
    .map(function(food) {
      return food.name.toLowerCase();
    });

  const recipeOptions = [
    {
      name: "Omelete com tomate",
      description: "Receita rápida utilizando ovos e tomate.",
      ingredients: ["ovos", "tomate"],
      type: "Jantar",
      restrictions: []
    },
    {
      name: "Arroz com legumes",
      description: "Refeição simples, econômica e equilibrada.",
      ingredients: ["arroz", "cenoura", "tomate"],
      type: "Almoço",
      restrictions: ["Vegetariano"]
    },
    {
      name: "Arroz com feijão",
      description: "Combinação nutritiva e de baixo custo.",
      ingredients: ["arroz", "feijão"],
      type: "Almoço",
      restrictions: ["Vegetariano"]
    },
    {
      name: "Salada de tomate com cenoura",
      description: "Opção leve usando alimentos frescos.",
      ingredients: ["tomate", "cenoura"],
      type: "Jantar",
      restrictions: ["Vegetariano", "Vegano"]
    },
    {
      name: "Frango com arroz e salada",
      description: "Refeição completa e balanceada.",
      ingredients: ["frango", "arroz", "alface"],
      type: "Almoço",
      restrictions: []
    },
    {
      name: "Banana com aveia",
      description: "Lanche prático, barato e nutritivo.",
      ingredients: ["banana", "aveia"],
      type: "Lanche",
      restrictions: ["Vegetariano", "Vegano"]
    },
    {
      name: "Sopa de legumes",
      description: "Boa opção para aproveitar alimentos próximos do vencimento.",
      ingredients: ["cenoura", "tomate"],
      type: "Jantar",
      restrictions: ["Vegetariano", "Vegano"]
    }
  ];

  let validRecipes = recipeOptions.filter(function(recipe) {
    if (restricoes.includes("Vegano")) {
      if (recipe.name.toLowerCase().includes("frango") || recipe.name.toLowerCase().includes("omelete")) {
        return false;
      }
    }

    return recipe.ingredients.some(function(ingredient) {
      return userFoods.includes(ingredient);
    });
  });

  validRecipes.sort(function(a, b) {
    const scoreA = a.ingredients.filter(function(ingredient) {
      return expiringFoods.includes(ingredient);
    }).length;

    const scoreB = b.ingredients.filter(function(ingredient) {
      return expiringFoods.includes(ingredient);
    }).length;

    return scoreB - scoreA;
  });

  if (validRecipes.length === 0) {
    alert("Não há alimentos suficientes cadastrados para gerar um plano personalizado.");
    return;
  }

  const days = ["Segunda", "Terça", "Quarta", "Quinta", "Sexta", "Sábado", "Domingo"];
  const generatedMeals = [];

  days.forEach(function(day, index) {
    const lunchRecipe = validRecipes[index % validRecipes.length];
    const dinnerRecipe = validRecipes[(index + 1) % validRecipes.length];

    generatedMeals.push({
      day: day,
      type: "Almoço",
      name: lunchRecipe.name,
      description: lunchRecipe.description
    });

    generatedMeals.push({
      day: day,
      type: "Jantar",
      name: dinnerRecipe.name,
      description: dinnerRecipe.description
    });
  });

  localStorage.setItem("meals", JSON.stringify(generatedMeals));

  loadMeals();
  loadDashboardData();

  alert("Plano alimentar gerado com base nos seus alimentos, restrições e vencimentos.");
}

function loadCurrentWeek() {
    const today = new Date();

    const firstDay = new Date(today);
    firstDay.setDate(today.getDate() - today.getDay() + 1);

    const lastDay = new Date(firstDay);
    lastDay.setDate(firstDay.getDate() + 6);

    const months = [
        "Janeiro", "Fevereiro", "Março",
        "Abril", "Maio", "Junho",
        "Julho", "Agosto", "Setembro",
        "Outubro", "Novembro", "Dezembro"
    ];

    document.getElementById("weekRange").textContent =
        `${firstDay.getDate()} - ${lastDay.getDate()} de ${months[lastDay.getMonth()]}`;

    const weekDays = document.getElementById("weekDays");

    weekDays.innerHTML = "";

    const dayNames = [
        "Segunda",
        "Terça",
        "Quarta",
        "Quinta",
        "Sexta",
        "Sábado",
        "Domingo"
    ];

    const shortNames = [
        "Seg",
        "Ter",
        "Qua",
        "Qui",
        "Sex",
        "Sáb",
        "Dom"
    ];

    let todayIndex = today.getDay() - 1;

    if (todayIndex < 0) {
        todayIndex = 6;
    }

    selectedMealDay = dayNames[todayIndex];

    for (let i = 0; i < 7; i++) {
        const currentDay = new Date(firstDay);
        currentDay.setDate(firstDay.getDate() + i);

        const button = document.createElement("button");

        if (i === todayIndex) {
            button.classList.add("active");
        }

        button.innerHTML = `${shortNames[i]}<br>${currentDay.getDate()}`;

        button.onclick = function () {
            selectMealDay(dayNames[i], button);
        };

        weekDays.appendChild(button);
    }
}

function selectMealDay(day, button) {
  selectedMealDay = day;

  const buttons = document.querySelectorAll(".week-days button");

  buttons.forEach(function(btn) {
    btn.classList.remove("active");
  });

  button.classList.add("active");

  const mealDaySelect = document.getElementById("mealDay");

  if (mealDaySelect) {
    mealDaySelect.value = day;
  }

  loadMeals();
}

function loadDashboardData() {
  const objetivo = localStorage.getItem("objetivo");
  const orcamento = localStorage.getItem("orcamento");
  const restricoes = JSON.parse(localStorage.getItem("restricoes")) || [];
  const userName = localStorage.getItem("userName") || "Usuário";

  const meals = JSON.parse(localStorage.getItem("meals")) || [];
  const foods = JSON.parse(localStorage.getItem("foods")) || [];

  const expiringFoods = foods.filter(function(food) {
    return food.expiration <= 7;
  });

  const userNameDisplay = document.getElementById("userNameDisplay");
  const goalDisplay = document.getElementById("goalDisplay");
  const budgetDisplay = document.getElementById("budgetDisplay");
  const restrictionsDisplay = document.getElementById("restrictionsDisplay");

  const mealsElement = document.getElementById("dashboardMeals");
  const foodsElement = document.getElementById("dashboardFoods");
  const alertsElement = document.getElementById("dashboardAlerts");

  if (userNameDisplay) {
    userNameDisplay.textContent = userName;
  }

  if (goalDisplay && objetivo) {
    goalDisplay.textContent = objetivo;
  }

  if (budgetDisplay && orcamento) {
    budgetDisplay.textContent = orcamento;
  }

  if (restrictionsDisplay && restricoes.length > 0) {
    restrictionsDisplay.textContent = restricoes.join(", ");
  }

  if (mealsElement) {
    mealsElement.textContent = meals.length;
  }

  if (foodsElement) {
    foodsElement.textContent = foods.length;
  }

  if (alertsElement) {
    alertsElement.textContent = expiringFoods.length;
  }
}

function clearMealPlan(){
  const confirmClear = confirm("Tem certeza que deseja apagar todo o plajamento da semana?");

  if (!confirmClear){
    return;
  }

  localStorage.removeItem("meals");
  loadMeals();
  loadDashboardData();
}


function addMissingIngredientsToShoppingList(ingredients) {
  const shoppingItems = JSON.parse(localStorage.getItem("shoppingItems")) || [];

  ingredients.forEach(function(ingredient) {
    const alreadyExists = shoppingItems.some(function(item) {
      return item.name.toLowerCase() === ingredient.toLowerCase();
    });

    if (!alreadyExists) {
      shoppingItems.push({
        name: ingredient,
        quantity: "1 unidade",
        bought: false
      });
    }
  });

  localStorage.setItem("shoppingItems", JSON.stringify(shoppingItems));

  alert("Ingredientes faltantes adicionados à lista de compras.");
}

function startApp() {
  const userNameInput = document.getElementById("userName");
  const userName = userNameInput.value.trim();

  if (userName === "") {
    localStorage.setItem("userName", "Usuário");
  } else {
    localStorage.setItem("userName", userName);
  }

  goToScreen("goal");
}

function saveUserName() {
    const userNameInput = document.getElementById("userName");

    if (!userNameInput) return;

    const userName = userNameInput.value.trim();

    localStorage.setItem(
        "userName",
        userName !== "" ? userName : "Usuário"
    );
}


async function loadApiRecipes() {

    const apiRecipesList =
        document.getElementById("apiRecipesList");

    const selectedType =
        document.getElementById("apiRecipeType").value;

    if (!apiRecipesList) return;

    apiRecipesList.innerHTML = `
        <div class="recipe-card">
            Carregando receitas online...
        </div>
    `;

    try {

        const response =
            await fetch(
                `https://www.themealdb.com/api/json/v1/1/search.php?s=${selectedType}`
            );

        const data = await response.json();

        if (!data.meals) {

            apiRecipesList.innerHTML = `
                <div class="recipe-card">
                    Nenhuma receita encontrada.
                </div>
            `;

            return;
        }

        apiRecipesList.innerHTML =
            "<h5 class='mt-4'>🌎 Receitas Online</h5>";

        data.meals.slice(0, 3).forEach(function(meal) {

            apiRecipesList.innerHTML += `
                <div class="recipe-card">

                    <img
                        src="${meal.strMealThumb}"
                        alt="${meal.strMeal}"
                        style="
                            width:100%;
                            border-radius:12px;
                            margin-bottom:10px;
                        "
                    >

                    <strong>
                        ${meal.strMeal}
                    </strong>

                    <p>
                        Categoria:
                        ${meal.strCategory}
                    </p>

                    <small>
                        Fonte:
                        TheMealDB API
                    </small>

                </div>
            `;
        });

    } catch(error) {

        apiRecipesList.innerHTML = `
            <div class="recipe-card">
                Erro ao carregar receitas online.
            </div>
        `;
    }
}