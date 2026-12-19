
const ranks = [
    "UE9", "UE8", "UE7", "UE6", "UE5",
    "UE4", "UE3", "UE2", "UE1", "UE",
    "UF9", "UF8", "UF7", "UF6", "UF5",
    "UF4", "UF3", "UF2", "UF1", "UF",
    "UG9", "UG8", "UG7", "UG6", "UG5",
    "UG4", "UG3", "UG2", "UG1", "UG",
    "SS+", "SS", "S+", "S", "A+", "A",
    "B+", "B", "C+", "C", "D+", "D",
    "E+", "E", "F+", "F", "G+", "G"
];

// Partner images
const umaImages = [
    "partner-146414829.png",
    "partner-342756992.png",
    "partner-423955719.png",
    "partner-203882256.png",
    "partner-326178556.png",
    "partner-520924910.png",
    "partner-897949079.png",
    "partner-739704896.png",
    "partner-327897300.png"
];

// Correct ranks
const umaRanks = {
    "partner-146414829.png": "UG9",
    "partner-342756992.png": "UG8",
    "partner-423955719.png": "UG5",
    "partner-203882256.png": "UF2",
    "partner-326178556.png": "SS",
    "partner-520924910.png": "A+",
    "partner-897949079.png": "S",
    "partner-739704896.png": "UG3",
    "partner-327897300.png": "UG7"
};

// Game settings
const maxAttempts = 5;

/*
const waitTime = 24 * 60 * 60 * 1000;
*/

const waitTime = 5 * 1000;

// Load saved game
let gameData = JSON.parse(localStorage.getItem("gameData"));

// Check whether the previous game has finished its waiting period
if (
    !gameData ||
    (gameData.gameOver &&
        (!gameData.endedAt ||
            Date.now() - gameData.endedAt >= waitTime))
) {
    // Avoid selecting the same Uma twice in a row
    const previousImage = gameData
        ? gameData.image
        : localStorage.getItem("lastUmaImage");
    
    // Select the next Uma in the list
    let previousIndex = umaImages.indexOf(previousImage);

        let nextIndex = (previousIndex + 1) % umaImages.length;

        const randomImage = umaImages[nextIndex];

    gameData = {
        image: randomImage,
        attempts: 0,
        guesses: [],
        gameOver: false,
        won: false,
        endedAt: null
    };

    localStorage.setItem("gameData", JSON.stringify(gameData));
}

// Get current Uma and correct rank
const randomImage = gameData.image;
const correctRank = umaRanks[randomImage];

// Display partner image
document.getElementById("dailyUma").src =
    "images/" + randomImage;

// Get HTML elements
const userGuess = document.getElementById("userGuess");
const confirmGuess = document.getElementById("confirmGuess");
const result = document.getElementById("result");
const attemptsDisplay = document.getElementById("attempts");
const guessHistory = document.getElementById("guessHistory");

// Determine color indicator
function checkRank(guess, correctRank) {
    const guessIndex = ranks.indexOf(guess);
    const correctIndex = ranks.indexOf(correctRank);

    const difference = Math.abs(guessIndex - correctIndex);

    if (difference === 0) {
        return "green";
    } else if (difference === 1) {
        return "yellow";
    } else {
        return "red";
    }
}

// Display one guess and its indicator
function displayGuess(guess) {
    const row = document.createElement("div");
    row.classList.add("guess-row");

    const guessText = document.createElement("span");
    guessText.textContent = guess;

    const indicator = document.createElement("div");
    indicator.classList.add(
        "indicator",
        checkRank(guess, correctRank)
    );

    row.appendChild(guessText);
    row.appendChild(indicator);

    guessHistory.appendChild(row);
}

// Rebuild previous guesses
function loadGuessHistory() {
    guessHistory.innerHTML = "";

    gameData.guesses.forEach(function(guess) {
        displayGuess(guess);
    });
}

// Update remaining attempts
function updateAttempts() {
    attemptsDisplay.textContent =
        "Attempts remaining: " +
        (maxAttempts - gameData.attempts);
}

// Save game data
function saveGame() {
    localStorage.setItem("gameData", JSON.stringify(gameData));
}


// Countdown and reset game
function scheduleReset() {

    if (!gameData.gameOver) {
        return;
    }

    const resetTimer = document.getElementById("resetTimer");

    function updateCountdown() {

        // Calculate remaining time
        const elapsedTime = Date.now() - gameData.endedAt;
        const remainingTime = waitTime - elapsedTime;

        if (remainingTime <= 0) {

            localStorage.setItem("lastUmaImage", gameData.image);
            localStorage.removeItem("gameData");

            location.reload();
            return;
        }

        // Convert milliseconds into hours, minutes, and seconds
        const hours = Math.floor(
            remainingTime / (1000 * 60 * 60)
        );

        const minutes = Math.floor(
            (remainingTime % (1000 * 60 * 60)) / (1000 * 60)
        );

        const seconds = Math.floor(
            (remainingTime % (1000 * 60)) / 1000
        );

        // Display countdown
        resetTimer.textContent =
            `Next Uma appears in: ${hours}h ${minutes}m ${seconds}s`;
    }

    // Update immediately
    updateCountdown();

    // Update every second
    const countdown = setInterval(function() {

        if (Date.now() - gameData.endedAt >= waitTime) {
            clearInterval(countdown);
            updateCountdown();
            return;
        }

        updateCountdown();

    }, 1000);
}

// Update game display
function updateGame() {
    updateAttempts();

    if (gameData.gameOver) {
        userGuess.disabled = true;
        confirmGuess.disabled = true;

        if (gameData.won) {
            result.textContent =
                "Correct! You guessed the rank! A new Uma is coming soon.";
        } else {
            result.textContent =
                "Game over! The correct rank was " +
                correctRank +
                ". A new Uma is coming soon.";
        }

        scheduleReset();
    }
}

// Submit guess
function saveGuess() {

    // Prevent additional guesses
    if (gameData.gameOver) {
        return;
    }

    // Retrieve user input
    let guess = userGuess.value.trim().toUpperCase();

    // Check empty input
    if (guess === "") {
        result.textContent = "Please enter a rank!";
        return;
    }

    // Check valid rank
    if (!ranks.includes(guess)) {
        result.textContent = "Invalid rank. Try again!";
        return;
    }

    // Count attempt
    gameData.attempts++;

    // Store guess
    gameData.guesses.push(guess);

    // Display guess and color indicator
    displayGuess(guess);

    // Check if guess is correct
    if (guess === correctRank) {
        gameData.won = true;
        gameData.gameOver = true;
        gameData.endedAt = Date.now();

    } else if (gameData.attempts >= maxAttempts) {
        gameData.gameOver = true;
        gameData.endedAt = Date.now();
    }

    // Save data
    saveGame();

    // Update attempts
    updateAttempts();

    // Clear input
    userGuess.value = "";

    // Update game state
    updateGame();
}

// Confirm button
confirmGuess.addEventListener("click", saveGuess);

// Enter key
userGuess.addEventListener("keydown", function(event) {
    if (event.key === "Enter") {
        saveGuess();
    }
});

// Initialize game
loadGuessHistory();
updateGame();
