import os
import json

from fastapi import FastAPI, HTTPException
from pydantic import BaseModel, Field
from typing import List, Optional
from google import genai
from google.genai import types
from dotenv import load_dotenv


# טעינת משתני הסביבה מהקובץ באופן אוטומטי
load_dotenv()

app = FastAPI()


class QuestionSchema(BaseModel):
    questionText: str = Field(description="טקסט השאלה בשפה העברית")
    options: List[str] = Field(description="מערך המכיל בדיוק 4 אפשרויות תשובה שונות בעברית")
    correctAnswerIndex: int = Field(description="האינדקס של התשובה הנכונה מתוך המערך (ערך בין 0 ל-3)")


class QuizResponseSchema(BaseModel):
    questions: List[QuestionSchema]


class QuizRequest(BaseModel):
    topic: str
    difficulty: str
    num_questions: int = 5


@app.post("/generate_quiz")
async def generate_quiz(request: QuizRequest):
    api_key = os.environ.get("GEMINI_KEY")
    if not api_key:
        print("❌ Error: API Key is missing!")
        raise HTTPException(status_code=500, detail="Gemini API key is missing configuration.")

    client = genai.Client(api_key=api_key)

    prompt = f"""
    You are an expert academic examiner. Generate a professional multiple-choice test in Hebrew.

    Topic: {request.topic}
    Difficulty Level: {request.difficulty}
    Number of Questions to Generate: {request.num_questions}

    Instructions:
    1. Tailor the depth of the questions to strictly match the requested difficulty:
       - easy: Basic syntax, entry-level definitions, and fundamental concepts.
       - normal: Application of core features, standard logic, and structure understanding.
       - hard: Nuanced architectural problems, complex optimization scenarios, and debugging.
       - expert: Advanced edge-cases, deep low-level systems mechanics, and complex performance troubleshooting.
    2. Ensure all questions and options are written in clear, natural, and technically accurate Hebrew.
    3. Provide exactly 4 options per question. Only one must be correct.
    """

    try:
        response = client.models.generate_content(
            model="gemini-2.5-flash",
            contents=prompt,
            config=types.GenerateContentConfig(
                response_mime_type="application/json",
                response_schema=QuizResponseSchema,
                temperature=0.7
            )
        )

        quiz_data = json.loads(response.text)
        return quiz_data.get("questions", [])

    except Exception as e:
        # עכשיו השגיאה האמיתית תודפס גם בטרמינל של פייתון
        print(f"❌ LLM Generation Exception: {str(e)}")
        raise HTTPException(status_code=500, detail=f"LLM Generation failed: {str(e)}")


# =================================================================
# 🛠️ הגדרת מודלים (Pydantic) התואמים במדויק ל-Mongoose Schema
# =================================================================

class QuestionInput(BaseModel):
    questionText: str
    options: List[str]
    correctAnswerIndex: int


class QuizEvaluationRequest(BaseModel):
    topic: str
    difficulty: str
    questions: List[QuestionInput]
    userAnswers: List[Optional[int]]  # מערך של אינדקסים (או None אם המשתמש דילג על שאלה)


# מבנה התשובה שתחזור לשרת ה-Node.js
class FeedbackResponse(BaseModel):
    feedback: str


# =================================================================
# 🛣️ הנתיב החדש לקבלת מבחן, תשובות ויצירת משוב מבוסס AI
# =================================================================

@app.post("/evaluate_quiz", response_model=FeedbackResponse)
async def evaluate_quiz(request: QuizEvaluationRequest):
    api_key = os.environ.get("GEMINI_KEY")
    if not api_key:
        raise HTTPException(status_code=500, detail="Gemini API key is missing configuration.")

    client = genai.Client(api_key=api_key)

    # 1. חישוב נתוני ההצלחה של המשתמש לצורך דיוק הפרומפט
    total_questions = len(request.questions)
    correct_count = 0
    skipped_count = 0
    wrong_details = []  # נשמור פה פירוט של טעויות כדי שה-AI יבין איפה הקושי

    for idx, question in enumerate(request.questions):
        # בדיקה אם המשתמש סיפק תשובה לשאלה הזו
        if idx >= len(request.userAnswers) or request.userAnswers[idx] is None:
            skipped_count += 1
            continue

        user_ans = request.userAnswers[idx]
        if user_ans == question.correctAnswerIndex:
            correct_count += 1
        else:
            # אם המשתמש טעה, נשמור את השאלה ואת התשובה השגויה שלו כדי שה-AI ינתח אותה
            wrong_details.append({
                "question": question.questionText,
                "user_wrong_answer": question.options[user_ans] if user_ans < len(question.options) else "לא חוקי",
                "correct_answer": question.options[question.correctAnswerIndex]
            })

    score = round((correct_count / total_questions) * 100) if total_questions > 0 else 0

    # 2. בניית הפרומפט הממוקד עבור Gemini
    prompt = f"""
    You are an encouraging academic mentor and code reviewer. Analyze the student's exam performance and write a concise, personalized feedback in Hebrew (exactly 1-2 sentences).

    Context:
    - Topic: {request.topic}
    - Difficulty: {request.difficulty}
    - Final Score: {score}/100
    - Correct Answers: {correct_count} out of {total_questions}
    - Skipped Questions: {skipped_count}

    Specific mistakes details (if any):
    {wrong_details}

    Instructions:
    1. Write the feedback strictly in natural, professional, and clean Hebrew.
    2. Be direct and concise: keep it to exactly 2 or 3 sentences max.
    3. Highlight their overall understanding level and mention what area or concept they should review based on their specific score or mistakes.
    4. Do not include any JSON structure, symbols, or intros. Return only the raw text lines.
    """

    try:
        response = client.models.generate_content(
            model="gemini-2.5-flash",
            contents=prompt,
            config=types.GenerateContentConfig(
                temperature=0.6,  # טמפרטורה מאוזנת למשוב יצירתי אך ממוקד
            )
        )

        # חילוץ הטקסט הנקי והסרת רווחים מיותרים
        ai_feedback = response.text.strip()

        return FeedbackResponse(feedback=ai_feedback)

    except Exception as e:
        print(f"❌ Feedback Generation Error: {str(e)}")
        raise HTTPException(status_code=500, detail=f"Failed to generate feedback: {str(e)}")