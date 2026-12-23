
const summarizeBtn = document.getElementById("summarizeBtn");
const notesInput = document.getElementById("notes");
const result = document.getElementById("result");
const questionCount = document.getElementById("questionCount");
const mcqBtn = document.getElementById("mcqBtn");
const explainBtn = document.getElementById("explainBtn");

let questions = [];
let currentIndex = 0;
let userAnswers = [];

function displayQuestion(question){
    result.innerHTML = "";

    const questionNumber = document.createElement("p");
    questionNumber.textContent = `Question ${currentIndex+1} of ${questions.length}`;
    result.appendChild(questionNumber);

    const questionTitle = document.createElement("h3");
    questionTitle.textContent = question.question;
    result.appendChild(questionTitle);

    const optionButtons = [];
    const previousAnswer = userAnswers[currentIndex];

    for(const key in question.options){
        const option = document.createElement("button");
        option.textContent = `${key}, ${question.options[key]}`;

        option.style.display = "block";
        option.style.width = "100%";
        option.style.textAlign = "left";
        option.style.padding = "12px";
        option.style.marginBottom = "10px";

        option.addEventListener("click",function(){
            const isCorrect = key === question.correct_answer;
            userAnswers[currentIndex] = key;
            optionButtons.forEach(button => {
                button.disabled = true;
            })

            optionButtons.forEach(button => {
                if(button.dataset.answer === question.correct_answer){
                    button.style.backgroundColor = "green";
                }
            });

            if(!isCorrect){
                option.style.backgroundColor = "red";
            }

            const feedback = document.createElement("p");
            feedback.textContent = isCorrect? "Correct answer! Well done! 🎉" : "Not quite! Don't worry, keep learning! 💪";

            result.appendChild(feedback);

            const explanation = document.createElement("p");
            explanation.textContent = question.explanation;

            result.appendChild(explanation);
        });

        option.dataset.answer = key;
        optionButtons.push(option);

        if(previousAnswer){
            option.disabled = true;

            if(key === question.correct_answer){
                option.style.backgroundColor = "green";
            }

            if(key === previousAnswer && key !== question.correct_answer){
                option.style.backgroundColor = "red";
            }
        }

        result.appendChild(option);
    }
    
    if(previousAnswer){
        const isCorrect = previousAnswer === question.correct_answer;

        const feedback = document.createElement("p");
        feedback.textContent = isCorrect? "Correct Answer! Well Done! 👍" : "Not Quite! Don't Worry, keep learning.";

        result.appendChild(feedback);

        const explanation = document.createElement("p");
        explanation.textContent = question.explanation;

        result.appendChild(explanation);
    }

    if(questions.length >= 1){
        const navigation = document.createElement("div");
        navigation.style.display = "flex";
        navigation.style.gap = "357px";

        if(currentIndex > 0){
            const previousBtn = document.createElement("button");
            previousBtn.style.minWidth = "160px";
            previousBtn.textContent = "< Previous";

            previousBtn.addEventListener("click",function(){
                currentIndex--;
                displayQuestion(questions[currentIndex]);
            });
            navigation.appendChild(previousBtn);
        }
    
        if(currentIndex < questions.length - 1){
            const nextBtn = document.createElement("button");
            nextBtn.style.minWidth = "160px";
            nextBtn.textContent = "Next >";

            nextBtn.addEventListener("click",function(){
                currentIndex++;
                displayQuestion(questions[currentIndex]);               
            })

            navigation.appendChild(nextBtn);
        }

        if(currentIndex === questions.length - 1){
            const finishBtn = document.createElement("button");

            finishBtn.textContent = "Finish Quiz";
            finishBtn.style.minWidth = "160px";

            finishBtn.addEventListener("click",async function(){
                const unanswered = questions.some((question,index) => {
                    return userAnswers[index] === undefined;
                });

                if(unanswered){
                    alert("Please attempt all the questions");
                    return;
                }

                const score = calculateScore();

                result.innerHTML = `
                    <h2> Quiz Over </h2>
                    <h3> Your results <h3>
                    <p> Correct Answers : ${score.correctAnswers} </p>
                    <p> Incorrect Answers : ${score.incorrectAnswers} </p>
                    <p> Percentage : ${score.percentage} </p>
                    <p> Generating your performance report </p>
                `;

                try{
                    const response = await fetch("/analyzePerformance",{
                        method: "POST",
                        headers: {
                            "Content-Type" : "application/json"
                        },
                        body: JSON.stringify({
                            questions: questions,
                            userAnswers: userAnswers
                        })
                    });

                    const data = await response.json();

                    if(!response.ok){
                        throw new Error(data.error || "Analysis Failed");
                    }

                    result.innerHTML += `
                        <h3>AI Performance Analysis</h3>

                        <h4>Your Strengths</h4>
                        <ul>
                            ${data.strengths.map(item => `<li>${item}</li>`).join("")}
                        </ul>

                        <h4>Areas to Improve</h4>
                        <ul>
                            ${data.weak_areas.map(item => `<li>${item}</li>`).join("")}
                        </ul>

                        <h4>Recommendations</h4>
                        <ul>
                            ${data.recommendations.map(item => `<li>${item}</li>`).join("")}
                        </ul>
                    `;
                } catch(error){
                    console.error("Performance Analysis Error");
                    result.innerHTML+=`
                       <p> Unable to generate your performance report. Please try again </p>
                    `;
                }
            });

            navigation.appendChild(finishBtn);
        }

        result.appendChild(navigation);

    }     
}

function calculateScore(){
    let correctAnswers = 0;

    for(let i=0 ; i<questions.length ; i++){
        if(userAnswers[i] === questions[i].correct_answer){
            correctAnswers++;
        }
    }

    const incorrectAnswers = questions.length - correctAnswers;
    const percentage = (correctAnswers / questions.length) * 100;

    return {
        correctAnswers,
        incorrectAnswers,
        percentage
    };
}

summarizeBtn.addEventListener("click", async function() {

    const notes = notesInput.value;

    result.style.display = "block";

    if(notes.trim() === "") {
        result.textContent = "Please enter your notes first";
        return;
    }

    result.textContent = "Sending notes to backend...";

    const response = await fetch("/summarize", {
        method: "POST",
        headers: {
            "Content-Type": "application/json"
        },
        body: JSON.stringify({ notes: notes })
    });

    const data = await response.json();

    if(!response.ok){
        result.textContent = data.error;
        return;
    }

    const formattedHTML = marked.parse(data.message);
    result.innerHTML = DOMPurify.sanitize(formattedHTML);
});

mcqBtn.addEventListener("click", async function() {

    const notes = notesInput.value;
    const totalQuestions = Number(questionCount.value);

    result.style.display = "block";

    if(notes.trim() === "") {
        result.textContent = "Please enter your notes first";
        return;
    }

    if(!Number.isInteger(totalQuestions) || totalQuestions < 1 || totalQuestions > 20) {
        result.textContent = "Please enter a number between 1 and 20";
        return;
    }

    result.textContent = `Preparing ${totalQuestions} questions...`;

    const response = await fetch("/generate-mcq",{
        method: "POST",
        headers: {
            "Content-Type":"application/json"
        },
        body: JSON.stringify({
            notes: notes,
            totalQuestions: totalQuestions
        })
    })

    const data = await response.json();
    if(!response.ok){
        result.textContent = data.error;
        return;
    }

    questions = data.questions;
    console.log(questions);
    console.log("Total Questions: ",questions.length);

    currentIndex = 0;
    displayQuestion(questions[currentIndex]);
});

explainBtn.addEventListener("click",async function(){
    const topic = notesInput.value.trim();
    if(!topic){
        alert("Please enter a topic to explain.");
        return;
    }
    result.style.display = "block";
    result.innerHTML = "<p> Generating your explanation.......... \n Please wait!</p>";

    try{
        const response = await fetch("/explain-topic",{
            method : "POST",
            headers : {
                "Content-Type" : "application/json"
            },
            body : JSON.stringify({
                topic: topic
            })
        });

        const data = await response.json();

        if(!response.ok){
            throw new Error(data.error || "Unable to explain topic");
        }

        result.innerHTML = DOMPurify.sanitize(
            marked.parse(data.explanation)
        );
    } catch(error){
        console.log("Topic Explain Error", error);

        result.innerHTML = `
        <p> Unable to generate the explanation. Please try again later </p>`;
    }
});