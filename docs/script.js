const testWrapper = document.querySelector(".test-wrapper");
const testArea = document.querySelector("#test-area");
const originText = document.querySelector("#origin-text p"); //Dropped the innerHtml so i could use the object and not a copy of the contents.
const resetButton = document.querySelector("#reset");
const theTimer = document.querySelector(".timer");

//Added to change the text once the test is done.
const wpmDisplay = document.querySelector("#wpm");
const errorDisplay = document.querySelector("#error-count");

var textSamples = [ //Popular text samples from the internet
    "The quick brown fox jumps over the lazy dog.",
    "Pack my box with five dozen liquor jugs.",
    "How vexingly quick daft zebras jump!",
    "Sphinx of black quartz, judge my vow.",
    "The five boxing wizards jump quickly."
]; //To replace the "text to test" text

var topTreeScores = { //Top 3 scores for the typing test
    "score1": 0,
    "score2": 0,
    "score3": 0
}; 

var WPM = 0; //Words per minute
var ERRORS = 0; //Number of errors
var timerBool = false; //Boolean to check if the timer is running or not
var elapsedMilliseconds = 0; //Variable to store the elapsed time

var textSampleIndex = 0; //start at 0, replaced once a random is selected. Using it so when it does the random selection it doesnt select the same one in row.

let interval; //Variable to store the interval ID for the timer
let startTime; //Variable to store the start time of the timer


function changeTextSample() { 
    let randomIndex = textSampleIndex;
    do {
         randomIndex = Math.floor(Math.random() * textSamples.length);
    } while (randomIndex === textSampleIndex); //do while is to ensure the text is a new one and not the same as the last one.
    textSampleIndex = randomIndex;//update textSampleIndex 

    originText.textContent = textSamples[randomIndex]; //Change the text sample to the randomly selected(non repated) one
}


// Add leading zero to numbers 9 or below (purely for aesthetics):



// Run a standard minute/second/hundredths timer:

function formatTime(ms) {// Convert milliseconds to a formatted string (MM:SS:CC)
  const totalSeconds = Math.floor(ms / 1000);
  const minutes = Math.floor(totalSeconds / 60);
  const seconds = totalSeconds % 60;
  // Divide by 10 to get 2 digits for a clean 00:00:00 look
  const miliseconds = Math.floor((ms % 1000) / 10);

  return [minutes, seconds, miliseconds]
    .map(unit => String(unit).padStart(2, '0'))
    .join(':');
}

// Match the text entered with the provided text on the page:

testArea.addEventListener("input", () => {
    const typedText = testArea.value;
    const expectedText = originText.textContent;
    let hasError = false;

    for (let i = 0; i < typedText.length; i++) {
        if (typedText[i] !== expectedText[i]) {
            hasError = true;
            ERRORS++; // Increment the error count for each mismatch
            break;
        }
    }

    testWrapper.style.borderColor = hasError ? "red" : "blue"; //Changes the border color red if error, blue if so far correct. Color Green(finished) is changed in a different event listerner once the test is complete.
});


// Start the timer: -----------------------------------------------------------------------------

testArea.addEventListener("input", () => { //this event listener starts the timer when the typing starts
     if (timerBool){ 
        return;
    }; // If the timer is already running, do nothing

    timerBool = true;
    startTime = performance.now();

    interval = setInterval(() => {
        elapsedMilliseconds = performance.now() - startTime;
        theTimer.textContent = formatTime(elapsedMilliseconds);
        calculateWPM(); //So it updates the WPM as its being typed. 
        calculateErrors(); //So it updates the error count as its being typed.
    }, 10); // Update the timer every 10 milliseconds
});


// Check if the user has finished typing the text correctly 
testArea.addEventListener("input", () => {
     if (testArea.value === originText.textContent) {
        stopTimer(); // Stop the timer when the user finishes typing the text
        timerBool = false; // Set the timer boolean to false
        testArea.disabled = true; // Disable the text area
        calculateWPM(); // Calculate the words per minute
        calculateErrors(); // Calculate the number of errors
        testWrapper.style.borderColor = "green"; // Change the border color to green to indicate completion as indicated in the instructions.
        calculateTop3Scores(); // Calculate the top 3 scores after the test is completed
    }
});
//To prevent copy pasting the test text.
testArea.addEventListener("paste", (event) => {
    event.preventDefault();
});

// Stop timer
function stopTimer() {
    elapsedMilliseconds = performance.now() - startTime;
    clearInterval(interval);
    interval = null; // Clear the interval ID to indicate that the timer is no longer running
    timerBool = false;
    theTimer.textContent = formatTime(elapsedMilliseconds);
}

// Reset everything:

resetButton.addEventListener("click", reset);

// Event listeners for keyboard input and the reset button:

function reset() {
    theTimer.innerHTML = "00:00:00"; // Reset the timer display
    testArea.value = ""; // Clear the text area
    testArea.disabled = false;  
    testWrapper.style.borderColor = "grey"; // Reset the border color
    changeTextSample(); // Change the text sample to a new(random) one
   
    WPM = 0; // Reset WPM
    ERRORS = 0;

    calculateWPM(); // Reset WPM display
    calculateErrors(); // Reset error display
    timerBool = false; // Reset the timer boolean to not running
    elapsedMilliseconds = 0; // Reset elapsed time
    clearInterval(interval); // Clear the timer interval
}

//Gross WPM: `(Total Characters / 5) / (Total Seconds / 60)` for typing speed tests. -------------------------------------------------------------------
function calculateWPM() {
    const typedText = testArea.value;
    const totalCharacters = typedText.length;
    const totalWords = totalCharacters / 5;

    const timeInMinutes = (elapsedMilliseconds/1000) / 60; // Convert milliseconds to minutes
    WPM = Math.round(totalWords / timeInMinutes); // Calculate WPM and round to nearest whole number
    wpmDisplay.textContent = WPM; // Display the WPM
}
function calculateErrors() {
    errorDisplay.textContent = ERRORS; //Return the number of errors
}

function calculateTop3Scores() { // Calculate the top 3 scores based on WPM
    if (WPM > topTreeScores.score1) {
        topTreeScores.score3 = topTreeScores.score2;
        topTreeScores.score2 = topTreeScores.score1;
        topTreeScores.score1 = WPM;
    } else if (WPM > topTreeScores.score2) {
        topTreeScores.score3 = topTreeScores.score2;
        topTreeScores.score2 = WPM;
    } else if (WPM > topTreeScores.score3) {
        topTreeScores.score3 = WPM;
    }
    updateTop3ScoresDisplay();
    
}


function updateTop3ScoresDisplay() { // Update the display of the top 3 scores
    document.getElementById("score1").textContent = topTreeScores.score1;
    document.getElementById("score2").textContent = topTreeScores.score2;
    document.getElementById("score3").textContent = topTreeScores.score3;

    localStorage.setItem("score1", topTreeScores.score1);
    localStorage.setItem("score2", topTreeScores.score2);
    localStorage.setItem("score3", topTreeScores.score3);
}

function LoadTop3Scores() { // Load the top 3 scores from local storage
    topTreeScores.score1 = parseInt(localStorage.getItem("score1")) || 0;
    topTreeScores.score2 = parseInt(localStorage.getItem("score2")) || 0;
    topTreeScores.score3 = parseInt(localStorage.getItem("score3")) || 0;

    updateTop3ScoresDisplay();
}


changeTextSample(); //Call the function to change the text sample when the page loads

// Load the top 3 scores when the page loads, not right away as the scores may not be yet initialized.
window.addEventListener("load", LoadTop3Scores); 
