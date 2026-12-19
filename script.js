
// =================================
// 1. LIVE DATE AND TIME
// =================================

function updateDateTime() {

    const now = new Date();

    document.getElementById("datetime").textContent =
        now.toLocaleDateString("en-IN", {
            weekday: "long",
            day: "numeric",
            month: "long",
            year: "numeric"
        }) + " | " +
        now.toLocaleTimeString("en-IN");

}

updateDateTime();

setInterval(updateDateTime, 1000);


// =================================
// 2. RECENT SEARCH HISTORY
// =================================

function displayRecentSearches() {

    const searches =
        JSON.parse(localStorage.getItem("searchHistory")) || [];

    const list = document.getElementById("recentSearches");

    list.innerHTML = "";

    searches.forEach(function(search) {

        const item = document.createElement("li");

        item.textContent = "🔍 " + search;

        list.appendChild(item);

    });

}


// =================================
// 3. SAVE SEARCH BEFORE REDIRECT
// =================================

const searchForm = document.getElementById("searchForm");

searchForm.addEventListener("submit", function() {

    const input = document.getElementById("searchInput");

    const query = input.value.trim();

    if (!query) return;

    let searches =
        JSON.parse(localStorage.getItem("searchHistory")) || [];

    searches = [
        query,
        ...searches.filter(item => item !== query)
    ].slice(0, 5);

    localStorage.setItem("searchHistory", JSON.stringify(searches));

});

displayRecentSearches();


// =================================
// 4. CLEAR SEARCH HISTORY
// =================================

document.getElementById("clearHistory")
.addEventListener("click", function() {

    localStorage.removeItem("searchHistory");

    displayRecentSearches();

});


// =================================
// 5. VOICE SEARCH
// =================================

const voiceButton = document.getElementById("voiceSearch");

voiceButton.addEventListener("click", function() {

    const SpeechRecognition =
        window.SpeechRecognition ||
        window.webkitSpeechRecognition;

    if (!SpeechRecognition) {

        alert("Voice search is not supported. Try Chrome.");

        return;

    }

    const recognition = new SpeechRecognition();

    recognition.lang = "en-IN";

    recognition.continuous = false;

    recognition.interimResults = false;

    voiceButton.textContent = "Listening...";

    recognition.onresult = function(event) {

        const spokenText =
            event.results[0][0].transcript;

        const input = document.getElementById("searchInput");

        input.value = spokenText;

        searchForm.requestSubmit();

    };

    recognition.onerror = function(event) {

        console.log("Voice error:", event.error);

        alert("Voice search error: " + event.error);

    };

    recognition.onend = function() {

        voiceButton.textContent = "🎙️";

    };

    try {

        recognition.start();

    } catch(error) {

        voiceButton.textContent = "🎙️";

        alert("Could not start microphone.");

    }

});


// =================================
// 6. SMART SEARCH SUGGESTIONS
// =================================

const searchInput = document.getElementById("searchInput");

const suggestionsBox = document.getElementById("suggestions");

const popularSearches = [

    "Java programming",
    "Python tutorials",
    "HTML and CSS",
    "JavaScript projects",
    "React JS tutorials",
    "Web development",
    "Artificial Intelligence",
    "Machine Learning",
    "Google Clone project",
    "Full stack development"

];

let selectedIndex = -1;

function showSuggestions(query) {

    suggestionsBox.innerHTML = "";

    selectedIndex = -1;

    if (!query.trim()) {

        suggestionsBox.style.display = "none";

        return;

    }

    const results = popularSearches.filter(item =>

        item.toLowerCase().includes(query.toLowerCase())

    );

    if (results.length === 0) {

        suggestionsBox.style.display = "none";

        return;

    }

    results.forEach(function(item) {

        const div = document.createElement("div");

        div.className = "suggestion-item";

        div.textContent = "🔍 " + item;

        div.addEventListener("click", function() {

            searchInput.value = item;

            searchForm.requestSubmit();

        });

        suggestionsBox.appendChild(div);

    });

    suggestionsBox.style.display = "block";

}


searchInput.addEventListener("input", function() {

    showSuggestions(this.value);

});


searchInput.addEventListener("keydown", function(event) {

    const items =
        document.querySelectorAll(".suggestion-item");

    if (event.key === "Escape") {

        suggestionsBox.style.display = "none";

        selectedIndex = -1;

    }

    if (event.key === "ArrowDown" && items.length) {

        event.preventDefault();

        selectedIndex = (selectedIndex + 1) % items.length;

        updateActiveSuggestion(items);

    }

    if (event.key === "ArrowUp" && items.length) {

        event.preventDefault();

        selectedIndex =
            (selectedIndex - 1 + items.length) % items.length;

        updateActiveSuggestion(items);

    }

    if (event.key === "Enter" && selectedIndex >= 0) {

        event.preventDefault();

        items[selectedIndex].click();

    }

});


function updateActiveSuggestion(items) {

    items.forEach((item, index) => {

        item.classList.toggle(
            "active",
            index === selectedIndex
        );

    });

    if (items[selectedIndex]) {

        searchInput.value =
            items[selectedIndex].textContent.replace("🔍 ", "");

    }

}


document.addEventListener("click", function(event) {

    if (!event.target.closest(".search-form")) {

        suggestionsBox.style.display = "none";

    }

});


// =================================
// 7. ADD WEBSITE SHORTCUT
// =================================

document.getElementById("addShortcut")
.addEventListener("click", function(event) {

    event.preventDefault();

    const name = prompt("Enter website name:");

    if (!name) return;

    let url = prompt("Enter website URL:");

    if (!url) return;

    if (!/^https?:\/\//i.test(url)) {

        url = "https://" + url;

    }

    try {

        const website = new URL(url);

        if (!["http:", "https:"].includes(website.protocol)) {

            throw new Error("Invalid URL");

        }

        const shortcut = document.createElement("a");

        shortcut.className = "shortcut";

        shortcut.href = website.href;

        const icon = document.createElement("div");

        icon.className = "icon";

        icon.textContent = "↗";

        const label = document.createElement("p");

        label.textContent = name;

        shortcut.appendChild(icon);

        shortcut.appendChild(label);

        const shortcuts = document.getElementById("shortcuts");

        shortcuts.insertBefore(
            shortcut,
            shortcuts.lastElementChild
        );

    } catch(error) {

        alert("Please enter a valid website URL.");

    }

});


// =================================
// 8. DARK / LIGHT MODE
// =================================

const themeToggle = document.getElementById("themeToggle");

themeToggle.addEventListener("click", function() {

    document.body.classList.toggle("light-mode");

    const isLight =
        document.body.classList.contains("light-mode");

    themeToggle.textContent = isLight ? "🌙" : "☀️";

    localStorage.setItem("theme", isLight ? "light" : "dark");

});


// LOAD SAVED THEME

if (localStorage.getItem("theme") === "light") {

    document.body.classList.add("light-mode");

    themeToggle.textContent = "🌙";

}


// =================================
// 9. CHANGE WALLPAPER
// =================================

const wallpaperButton =
    document.getElementById("wallpaperButton");

const wallpaperInput =
    document.getElementById("wallpaperInput");

wallpaperButton.addEventListener("click", function() {

    wallpaperInput.click();

});


wallpaperInput.addEventListener("change", function() {

    const file = this.files[0];

    if (!file) return;

    if (!file.type.startsWith("image/")) {

        alert("Please select an image.");

        return;

    }

    const reader = new FileReader();

    reader.onload = function(event) {

        document.body.style.backgroundImage =
            `url("${event.target.result}")`;

        document.body.style.backgroundSize = "cover";

        document.body.style.backgroundPosition = "center";

        document.body.style.backgroundRepeat = "no-repeat";

        localStorage.setItem(
            "customWallpaper",
            event.target.result
        );

    };

    reader.readAsDataURL(file);

});


// LOAD SAVED WALLPAPER

const savedWallpaper =
    localStorage.getItem("customWallpaper");

if (savedWallpaper) {

    document.body.style.backgroundImage =
        `url("${savedWallpaper}")`;

    document.body.style.backgroundSize = "cover";

    document.body.style.backgroundPosition = "center";

    document.body.style.backgroundRepeat = "no-repeat";

}
