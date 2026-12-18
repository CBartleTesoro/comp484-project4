const resetButton = document.querySelector("#reset");
const theTimer = document.querySelector(".timer");

const endMessage = document.querySelector("#endmessage");
const questions = document.querySelectorAll(".quiz_item");// selects all quiz_items, questions is now an array.
let currentQuestion = 0; //index. This keeps track of which is the current question, in order to change the awnser box as well as the hidden true/false status.
let correctAnswers = 0;


const errorDisplay = document.querySelector("#error-count");
const correctDisplay = document.querySelector("#correct-count");

var LastTreeScores = { //Last 3 scores.
    "score1": 0,
    "score2": 0,
    "score3": 0
}; 

var ERRORS = 0; //Number of errors

var Sound = new Audio(); //So we can play Awnser sounds.

//Target areas to be compared with google maps Polygons.
const targetAreas = [ //Array with the 5 locations.
    {
        name: "CSUN Library",
        path: [
            { lat: 34.24042, lng: -118.53003 },
            { lat: 34.24042, lng: -118.52861 },
            { lat: 34.23963, lng: -118.52861 },
            { lat: 34.23963, lng: -118.53003 },
        ],
    },
    {
        name: "Jacaranda Hall",
        path: [
            { lat: 34.24208, lng: -118.52945 },
            { lat: 34.24208, lng: -118.52785 },
            { lat: 34.24101, lng: -118.52785 },
            { lat: 34.24101, lng: -118.52945 },
        ],
    },
    {
        name: "Chaparral Hall",
        path: [
            { lat: 34.23858, lng: -118.52723 },
            { lat: 34.23858, lng: -118.52670 },
            { lat: 34.23790, lng: -118.52670 },
            { lat: 34.23790, lng: -118.52723 },
        ],
    },
    {
        name: "Klotz Student Health Center",
        path: [
            { lat: 34.23834, lng: -118.526655 },
            { lat: 34.23834, lng: -118.525985 },
            { lat: 34.238077, lng: -118.525985 },
            { lat: 34.238077, lng: -118.526655 },
        ],
    },
    {
        name: "Alumni Relations (Reseda Annex)", //As mentioned before, this is the FORMER location which is shown in the provided CSUN map. However, the new location is on B4 in the extended University Commons. Im using the one shown in the given map(former).
        path: [
            { lat: 34.240009, lng: -118.535945 },
            { lat: 34.240009, lng: -118.535631 },
            { lat: 34.239762, lng: -118.535631 },
            { lat: 34.239762, lng: -118.535945 },
        ],
    }, //Manually got them by right clicking their corners in google maps.
];

// Get the gmp-map element.
const mapElement = document.querySelector("gmp-map");

//This is to prevent the page scrolling down when clicking the map. When first clicking it would sudently snap, which since it annoyed me, and caused me to double click on the wrong location, i figure would also frustrate the regular user.
mapElement.addEventListener("mousedown", (event) => {
    event.preventDefault();
}, true);

//Map initialization function, modified from the guide.
async function init() {
    // Request the needed libraries.
    const [geometry] = await Promise.all([
        google.maps.importLibrary("geometry"), //Needed in order to use Polygons.
        google.maps.importLibrary('maps'),
    ]);

    // Get the inner map.
    const innerMap = mapElement.innerMap;
    
    // Set map options.
    innerMap.setOptions({ //To restric user interactions with the map, as per directions. 
        mapTypeControl: false,
        zoomControl: false,
        gestureHandling: "none",
        disableDoubleClickZoom: true,
        keyboardShortcuts: false,
        cameraControl: false, // Hides the on-screen pan arrows and zoom buttons
        streetViewControl: false, // Hides the yellow Pegman icon, which allowed one to change to stree-view.
        clickableIcons: false, // Prevents clicking on buildings, stores, and landmarks
        fullscreenControl: false, // Hides the fullscreen button in the top-right corner
        styles: [ //to hide names of buildings, streets, etc. All labels shown in the map, as what would be the point of asking for a location if it shows its name on the map?
            {
                featureType: "all",
                elementType: "labels",
                stylers: [{ visibility: "off" }],
            }
        ],

    });//This is in order to disable Zooming, panning, etc. Map stays fixed.

    //Using polygons for the squares in the map, in order to detect if the user clicked the correct area.
    const polygons = targetAreas.map(({ path }) => new google.maps.Polygon({
        map: innerMap,
        paths: path,
        visible: false,
        clickable: false,
        fillOpacity: 0.35,
        strokeWeight: 3,
    })); 

    //lisens for the double click on the map.
    innerMap.addListener("dblclick", (event) => {
        if (!event.latLng || currentQuestion >= polygons.length) {
            return;
        } //Safety check. latLng checks wheter google maps provided a location for the double click to interact, while the currentQuestion >= polygons.lenght makes it so any double clicks after the 5 locations have been awnsered, preventing further actions from the user on the map.

        const isCorrect = geometry.poly.containsLocation(
            event.latLng,
            polygons[currentQuestion]
        ); //checks if the dclicked location is inside the location polygon. If it isnt, it assigns false, which is checked on the next line.

        //Assigns color to the awnser.
        const polygonColor = isCorrect ? "#188038" : "#d93025";

        //shows the current location polygon.
        polygons[currentQuestion].setOptions({
            visible: true,
            fillColor: polygonColor,
            strokeColor: polygonColor,
        });

        const answer = questions[currentQuestion].querySelector(".answer"); //selects the .answer within the same question div.
        //depending if it was correct or not, it changes the inner text.

        //Selects and changes text wheter it was awnsered correctly or wrongly.
        answer.textContent = isCorrect ? "Your answer is correct!" : "Your awnser is wrong.";
        //selects the color for the text.
        answer.classList.toggle("correct", isCorrect);
        answer.classList.toggle("incorrect", !isCorrect);

        //To add sound effect.
        Sound.pause(); //to stop any ongoing sound.
        Sound.currentTime = 0; //reset timer

        if (isCorrect) {
            correctAnswers++; //adds the the correct awnsers counter
            correctDisplay.textContent = correctAnswers +"/5";
            Sound.src = "sounds/correct.m4a"; //assign new sound
        } else {
            ERRORS++;
            errorDisplay.textContent = ERRORS; //udates the error counter on the spot.
            Sound.src = "sounds/incorrect.m4a"; //assign new sound
        }
        //Sound effect.
        Sound.play();
        showNextQuestion(); //calls function so the program progresses to the next question.
    });

    //Reset button. Resets the page contents without having to refresh the page. Sets the counters to 0, and hiddes again the questions. (all but first)
    resetButton.addEventListener("click", () => {
        currentQuestion = 0;
        correctAnswers = 0;
        ERRORS = 0;
        errorDisplay.textContent = "0";
        correctDisplay.textContent = "0/5";
        endMessage.textContent = "";

        questions.forEach((question, index) => {
            question.classList.toggle("hidden", index !== 0); // index !== 0 so it doesnt add the hidden class to the first question.
            const answer = question.querySelector(".answer");
            answer.textContent = ""; //Empties the field of the awnser.
            answer.classList.remove("correct", "incorrect"); 
        });

        polygons.forEach((polygon) => polygon.setVisible(false));
    });
}

// initialization of the map and dependant liseners.
init();


//So the questions show one by one after this is called. After each "awnser", the next question is shown.
function showNextQuestion() {
    currentQuestion++;

    if (currentQuestion < questions.length) {
        questions[currentQuestion].classList.remove("hidden"); //shows next question.
    } else {
        UpdateLast3Scores(correctAnswers);
        endMessage.textContent = "You got " + correctAnswers + " out of 5 correct!";
    }
}


function updateLast3ScoresDisplay() { // Update the display of the Last 3 scores
    document.getElementById("score1").textContent = LastTreeScores.score1 + "/5";
    document.getElementById("score2").textContent = LastTreeScores.score2 + "/5";
    document.getElementById("score3").textContent = LastTreeScores.score3 + "/5";

    localStorage.setItem("score1", LastTreeScores.score1);
    localStorage.setItem("score2", LastTreeScores.score2);
    localStorage.setItem("score3", LastTreeScores.score3);
}

function LoadLast3Scores() { // Load the top 3 scores from local storage
    LastTreeScores.score1 = parseInt(localStorage.getItem("score1")) || 0;
    LastTreeScores.score2 = parseInt(localStorage.getItem("score2")) || 0;
    LastTreeScores.score3 = parseInt(localStorage.getItem("score3")) || 0;

    updateLast3ScoresDisplay();
}

//Needed to update score.
function UpdateLast3Scores(newScore) {
    LastTreeScores.score3 = LastTreeScores.score2;
    LastTreeScores.score2 = LastTreeScores.score1;
    LastTreeScores.score1 = newScore;

    updateLast3ScoresDisplay();
}


// Load the last 3 scores when the page loads, not right away as the scores may not be yet initialized.
window.addEventListener("load", LoadLast3Scores); 




