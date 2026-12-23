from flask import Flask,render_template, request, jsonify
import os
from dotenv import load_dotenv
from google import genai
import json

load_dotenv()

api_key = os.getenv("GEMINI_API_KEY")

if not api_key:
    raise ValueError("Gemini API Key not found!")

client = genai.Client(api_key=api_key)

app = Flask(__name__,template_folder="templates");

@app.route("/")
def home():
    return render_template("index.html")

@app.route("/summarize",methods=["POST"])
def summarize():
    data = request.get_json()
    notes = data.get("notes","")

    if not notes.strip():
        return jsonify({"error":"No notes provided"}),400
    
    try:
        response = client.models.generate_content(
            model = "gemini-3.5-flash-lite",
            contents = f"""
            You are an expert study assistant.

            Summarize the following study notes.
            - Keep the summary concise.
            - Highlight important concepts.
            - Use simple language.
            - Organize the output into readable sections.

            Study notes : 
            {notes}
            """
        )
    
        return jsonify({
            "message" : response.text
        })
    
    except Exception as error:
        print("Gemini API Error : ",error)
        return jsonify({
            "error" : "Unable to generate summary. Please try again."
        }) , 500

@app.route("/generate-mcq",methods=["POST"])
def generate_mcq():
    data = request.get_json()
    notes = data.get("notes","")
    totalQuestions = data.get("totalQuestions",5)

    if not isinstance(notes,str) or not notes.strip():
        return jsonify({"error" : "No notes provided"}),400
    
    if (type(totalQuestions) != int or totalQuestions<1 or totalQuestions>20):
        return jsonify({"error" : "Invalid question count"}),400
    
    try:
        response = client.models.generate_content(
            model="gemini-3.5-flash-lite",

            contents=f"""
            You are an expert exam question generator.

            Generate exactly {totalQuestions} multiple-choice
            questions based ONLY on the following study notes.

            Each question must have:
            - One question.
            - Four options labelled A, B, C and D.
            - Exactly one correct answer.
            - A clear explanation of the correct answer.

            Return the result as valid JSON with this structure:

            {{
                "questions": [
                    {{
                        "question": "Question text",
                        "options": {{
                            "A": "Option A",
                            "B": "Option B",
                            "C": "Option C",
                            "D": "Option D"
                        }},
                        "correct_answer": "A",
                        "explanation": "Explanation here"
                    }}
                ]
            }}

            Do not include Markdown formatting or additional text.

            Study notes:
            {notes}
            """,

            config={
                "response_mime_type": "application/json"
            }
        )

        mcq_data = json.loads(response.text)

        return jsonify(mcq_data)

    except Exception as error:
        print("Gemini MCQ Error:", error)

        return jsonify({
            "error": "Unable to generate MCQs. Please try again."
        }), 500
    
@app.route("/analyzePerformance",methods=["POST"])
def analyze_performance():
    data = request.get_json();
    questions = data.get("questions",[])
    user_answers = data.get("userAnswers",[])

    if not questions or not user_answers:
        return jsonify({"error":"Quiz data is missing"}),400
    
    if len(questions) != len(user_answers):
        return jsonify({"error" : "Incomplete Quiz data"}),400
    
    try:
        response = client.models.generate_content(
            model="gemini-3.5-flash-lite",
            
        contents=f"""
            You are an expert AI academic performance analyst and study coach.

            Analyse the student's quiz performance carefully.

            Quiz data:
            {json.dumps({
                "questions": questions,
                "userAnswers": user_answers
            })}

            Your task is to identify:

            1. STRENGTHS:
            - Identify topics the student understands well.
            - Consider questions answered correctly.
            - Explain what the student is doing well.

            2. WEAK AREAS:
            - Identify topics where the student is struggling.
            - Consider questions answered incorrectly.
            - Explain the specific concepts the student needs to revisit.
            - Do not label a topic as weak based on insufficient evidence.

            3. RECOMMENDATIONS:
            - Give practical and specific improvement suggestions.
            - Recommend concepts to revise and types of questions to practise.
            - Suggest ways to maintain and strengthen existing knowledge.
            - Keep recommendations relevant to the student's actual performance.

            Important rules:
            - Base your analysis only on the supplied quiz data.
            - Never invent strengths or weaknesses.
            - Be encouraging, constructive and specific.
            - If there is insufficient evidence, clearly mention it.

            Return valid JSON in exactly this structure:

            {{
                "strengths": [],
                "weak_areas": [],
                "recommendations": []
            }}

            Do not include Markdown or additional text.
            """,

            config={
                "response_mime_type" : "application/json"
            }
        )

        analysis = json.loads(response.text)
        return jsonify(analysis)
    
    except Exception as error:
        print("Gemini Analysis Error" , error)

        return jsonify({
            "error" : "Unable to analyze performance. Please try again."
        }),500
    
@app.route("/explain-topic",methods=["POST"])
def explain_topic():
    data = request.get_json() or {}
    topic = data.get("topic","")

    if not isinstance(topic,str) or not topic.strip():
        return jsonify({"error":"Please enter a topic"}),400
    
    try:
        response = client.models.generate_content(
            model="gemini-3.5-flash-lite",
            contents=f"""
                You are an expert teacher and academic tutor.

                Explain the following topic to an engineering student.

                Topic: {topic}

                Structure your explanation using these sections:

                1. Introduction
                2. Detailed Explanation
                3. Important Points to Remember
                4. Practical Examples
                5. Conclusions

                Instructions:
                - Use simple and student-friendly language.
                - Explain technical terms clearly.
                - Include relevant examples.
                - Make the explanation informative but not unnecessarily lengthy.
                - Use Markdown headings, bullet points and formatting.
                - Do not use LaTeX notation.
                - Do not wrap mathematical expressions in dollar signs.
                - Write variables in plain text, such as T1, T2, A and B.
                - Avoid raw formatting symbols in the final explanation.
            """
        )
        return jsonify({
            "explanation" : response.text
        })
        

    except Exception as error:
        print("Topic Explainer Error :",error)

        return jsonify({
            "error":"Unable to explain this topic. Please try again."
        }),500

if(__name__ == "__main__"):
    app.run(debug=True)