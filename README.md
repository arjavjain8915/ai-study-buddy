# AI Study Buddy 🎓

An AI-powered learning assistant designed to make studying smarter, easier, and more interactive.

AI Study Buddy uses Google's Gemini API to help students understand concepts, revise study materials, and evaluate their learning progress.

## Features

- **Notes Summarization:** Converts lengthy study notes into concise, structured summaries.
- **MCQ Generator:** Generates multiple-choice questions based on study notes.
- **Interactive Quiz:** Allows students to attempt questions, review answers, and receive explanations.
- **Performance Analysis:** Evaluates quiz performance and provides AI-generated feedback on strengths, weak areas, and improvement recommendations.
- **Topic Explainer:** Explains academic topics in simple language with relevant examples.

## Tech Stack

- Python
- Flask
- HTML
- CSS
- JavaScript
- Google Gemini API

## Project Structure

```text
ai-study-buddy/
├── backend/
│   ├── static/
│   │   ├── script.js
│   │   └── style.css
│   └── templates/
│       └── index.html
├── app.py
├── requirements.txt
├── README.md
└── .gitignore
```

## Setup and Installation

1. Clone the repository:

   `git clone https://github.com/arjavjain8915/ai-study-buddy.git`

2. Navigate to the project directory:

   `cd ai-study-buddy`

3. Create and activate a virtual environment:

   `python3 -m venv venv`

   macOS/Linux:

   `source venv/bin/activate`

4. Install dependencies:

   `pip install -r requirements.txt`

5. Create a `.env` file in the project root and add your Gemini API key:

   `GEMINI_API_KEY=your_api_key_here`

6. Run the application:

   `python app.py`

## Project Status

Core application skeleton completed. Further improvements, UI enhancements, database integration, and additional features are planned.