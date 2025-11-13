document.addEventListener("DOMContentLoaded", () => {
  const languageSelect = document.getElementById("selLang");
  const categorySelect = document.getElementById("selCat");
  const numberSelect = document.getElementById("selNum");
  const jokeForm = document.getElementById("jokeForm");
  const jokesContainer = document.getElementById("jokes");
  const jokeIdInput = document.getElementById("jokeId");

  // Display name -> API code mapping
  const languages = {
    "Any": "any",
    "Czech": "cs",
    "German": "de",
    "English": "en",
    "Spanish": "es",
    "Basque": "eu",
    "French": "fr",
    "Galician": "gl",
    "Hungarian": "hu",
    "Italian": "it",
    "Lithuanian": "lt",
    "Polish": "pl",
    "Swedish": "sv"
  };
  const categories = {
    "Any": "any",
    "Neutral": "neutral",
    "Chuck": "chuck"
  };
  const numbers = ["All", 1,2,3,4,5,6,7,8,9,10];

  // Populate dropdowns
  function populateSelect(selectEl, options) {
    selectEl.innerHTML = "";
    for (const key in options) {
      const optionEl = document.createElement("option");
      optionEl.value = options[key]; // use API code
      optionEl.textContent = key;    // display name
      selectEl.appendChild(optionEl);
    }
  }

  populateSelect(languageSelect, languages);
  populateSelect(categorySelect, categories);
  populateSelect(numberSelect, numbers.reduce((acc, n) => ({ ...acc, [n]: n }), {}));

  // Display jokes
  function displayJokes(jokes) {
    jokesContainer.innerHTML = "";
    if (!jokes || jokes.length === 0) {
      jokesContainer.textContent = "No jokes found.";
      return;
    }
    jokes.forEach(j => {
      const jokeDiv = document.createElement("div");
      jokeDiv.className = "box";
      jokeDiv.textContent = typeof j === "string" ? j : j.text;
      jokesContainer.appendChild(jokeDiv);
    });
  }

  // Display errors
  function displayError(message) {
    jokesContainer.innerHTML = "";
    const errorDiv = document.createElement("div");
    errorDiv.className = "notification is-danger";
    errorDiv.textContent = message;
    jokesContainer.appendChild(errorDiv);
  }

  // Fetch jokes from API
  async function fetchJokes({ jokeId, language, category, number }) {
    let url = "https://althja01.pythonanywhere.com/api/v1/jokes/";

    if (jokeId) {
      url += jokeId;
    } else {
      const numParam = number === "All" ? 0 : number;
      url += `${language}/${category}/${numParam}`;
    }

    try {
      const res = await fetch(url);
      if (!res.ok) {
        throw new Error(`Server returned status ${res.status}`);
      }
      const data = await res.json();
      if (data.joke) {
        displayJokes([data.joke]);
      } else if (data.jokes) {
        displayJokes(data.jokes);
      } else {
        displayError("No jokes returned from server.");
      }
    } catch (err) {
      console.error(err);
      displayError(`Error fetching jokes: ${err.message}`);
    }
  }

  // Form submit handler
  jokeForm.addEventListener("submit", e => {
    e.preventDefault();
    const jokeId = jokeIdInput.value.trim();
    const language = languageSelect.value;
    const category = categorySelect.value;
    const number = numberSelect.value;

    fetchJokes({ jokeId, language, category, number });
  });
});