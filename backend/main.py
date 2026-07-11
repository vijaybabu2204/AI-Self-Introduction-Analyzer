import os
from dotenv import load_dotenv
load_dotenv()
import uuid
import time
import json
import urllib.request
import urllib.error
from typing import List, Dict, Any, Optional
from fastapi import FastAPI, UploadFile, File, Form, HTTPException, BackgroundTasks
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel

app = FastAPI(
    title="AI Self Introduction Analyzer API",
    description="Backend API for speech, face, emotion, and speaking feedback.",
    version="1.0.0"
)

# CORS configurations to communicate with React frontend on port 5173
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],  # In production, specify ["http://localhost:5173"]
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Local stateful cache representing a simple database for videos and reports
REPORTS_DB: Dict[str, Dict[str, Any]] = {}
UPLOAD_DIR = os.path.abspath(os.path.join(os.path.dirname(__file__), "..", "uploads"))

# Ensure uploads folder exists
os.makedirs(UPLOAD_DIR, exist_ok=True)

# Data Transfer Models
class AnalyzeRequest(BaseModel):
    video_id: str

class FeedbackRequest(BaseModel):
    video_id: str
    scores: Optional[Dict[str, float]] = None

# Helper to query Groq
def query_groq_suggestions(transcript: str, metrics: Dict[str, Any]) -> List[str]:
    api_key = os.environ.get("GROQ_API_KEY")
    if not api_key:
        return []
    
    prompt = f"""
You are an expert public speaking and career coach. Review the following self-introduction speech transcript and metrics, and provide 4 concise, actionable coaching feedback points/suggestions.

TRANSCRIPT:
"{transcript}"

METRICS:
- Eye Contact: {metrics.get('eyeContact')}% (engagement rate looking at camera)
- Confidence score: {metrics.get('confidence')}% (verbal and postural confidence)
- Voice Pitch/Stability: {metrics.get('voice')}%
- Grammar & Linguistic accuracy: {metrics.get('grammar')}%
- Speaking pace (WPM): {metrics.get('wpm')} WPM (ideal is 130-150 WPM)
- Filler Word Count: {metrics.get('fillerCount')}

Output must be in JSON format: a single JSON object containing a "suggestions" key with an array of exactly 4 strings.
Example:
{{
  "suggestions": [
    "First suggestion here.",
    "Second suggestion here.",
    "Third suggestion here.",
    "Fourth suggestion here."
  ]
}}
Do not write any other explanation or markdown blocks. Provide only raw JSON.
"""
    
    payload = {
        "model": "llama3-8b-8192",
        "messages": [
            {"role": "user", "content": prompt}
        ],
        "temperature": 0.5,
        "response_format": {"type": "json_object"}
    }
    
    data = json.dumps(payload).encode("utf-8")
    req = urllib.request.Request(
        "https://api.groq.com/openai/v1/chat/completions",
        data=data,
        headers={
            "Authorization": f"Bearer {api_key}",
            "Content-Type": "application/json"
        },
        method="POST"
    )
    
    try:
        with urllib.request.urlopen(req, timeout=8) as response:
            res_body = response.read().decode("utf-8")
            res_json = json.loads(res_body)
            content = res_json["choices"][0]["message"]["content"]
            parsed = json.loads(content)
            suggestions = parsed.get("suggestions", [])
            if isinstance(suggestions, list) and len(suggestions) == 4:
                return [str(s) for s in suggestions]
    except Exception as e:
        print(f"Error querying Groq API: {e}")
    return []

# API Endpoint Implementation

@app.post("/upload-video")
async def upload_video(file: UploadFile = File(...)):
    """
    Accepts video file, saves to uploads directory, and initiates analysis record.
    """
    file_extension = file.filename.split(".")[-1].lower()
    if file_extension not in ["mp4", "mov", "webm"]:
      raise HTTPException(status_code=400, detail="Only MP4, MOV, and WebM files are supported.")

    video_id = str(uuid.uuid4())
    filename = f"{video_id}.{file_extension}"
    file_path = os.path.join(UPLOAD_DIR, filename)

    try:
        # Save file to uploads folder
        with open(file_path, "wb") as f:
            content = await file.read()
            f.write(content)
            
        file_size_mb = len(content) / (1024 * 1024)
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Failed to save video: {str(e)}")

    # Initialize stateful report database record
    REPORTS_DB[video_id] = {
        "id": video_id,
        "fileName": file.filename,
        "fileSize": f"{file_size_mb:.1f} MB",
        "date": time.strftime("%b %d, %Y"),
        "score": 0,
        "confidence": 0,
        "eyeContact": 0,
        "voice": 0,
        "grammar": 0,
        "emotion": "Analyzing...",
        "wpm": 0,
        "fillerCount": 0,
        "emotions": [],
        "transcript": "",
        "suggestions": [],
        "status": "uploaded"
    }

    return {
        "video_id": video_id,
        "fileName": file.filename,
        "fileSize": f"{file_size_mb:.1f} MB",
        "status": "uploaded"
    }

@app.post("/analyze-face")
async def analyze_face(request: AnalyzeRequest):
    """
    Simulates visual model analyzing frame-by-frame landmarks, eyes focus rate, posture and eye contact ratio.
    """
    video_id = request.video_id
    if video_id not in REPORTS_DB:
        raise HTTPException(status_code=404, detail="Video record not found")

    # Mock face & eye contact logic
    eye_contact_percentage = int(os.urandom(1)[0] % 14) + 82  # 82 - 95%
    confidence_percentage = int(os.urandom(1)[0] % 12) + 80   # 80 - 91%
    
    REPORTS_DB[video_id].update({
        "eyeContact": eye_contact_percentage,
        "confidence": confidence_percentage,
        "status": "face_analyzed"
    })

    return {
        "video_id": video_id,
        "eyeContact": eye_contact_percentage,
        "confidence": confidence_percentage,
        "status": "success"
    }

@app.post("/analyze-audio")
async def analyze_audio(request: AnalyzeRequest):
    """
    Simulates speech speed parsing, volume levels, stability pitch and word timings.
    """
    video_id = request.video_id
    if video_id not in REPORTS_DB:
        raise HTTPException(status_code=404, detail="Video record not found")

    # Mock audio variables
    wpm = int(os.urandom(1)[0] % 30) + 130  # 130 - 159 WPM
    voice_stability = int(os.urandom(1)[0] % 10) + 85  # 85 - 94%

    REPORTS_DB[video_id].update({
        "wpm": wpm,
        "voice": voice_stability,
        "status": "audio_analyzed"
    })

    return {
        "video_id": video_id,
        "wpm": wpm,
        "voice": voice_stability,
        "status": "success"
    }

@app.post("/analyze-transcript")
async def analyze_transcript(request: AnalyzeRequest):
    """
    Simulates transcribing audio path into transcript text, measuring grammatical clarity, and locating fillers.
    """
    video_id = request.video_id
    if video_id not in REPORTS_DB:
        raise HTTPException(status_code=404, detail="Video record not found")

    # Mock values
    grammar_score = int(os.urandom(1)[0] % 8) + 90  # 90 - 97%
    filler_count = int(os.urandom(1)[0] % 4) + 1   # 1 - 4
    
    mock_transcript = (
        "Hi everyone, my name is Vijay. [um] I'm a software developer with experience in React and FastAPI. "
        "[like] In my work, I focus on building responsive and beautiful applications. I'm excited to present "
        "this introduction, [like] and I look forward to working with you. Thank you!"
    )
    
    mock_emotions = [
        {"name": "Confidence", "value": REPORTS_DB[video_id].get("confidence", 85)},
        {"name": "Friendly/Joy", "value": int(os.urandom(1)[0] % 15) + 12},
        {"name": "Neutral", "value": int(os.urandom(1)[0] % 8) + 6},
        {"name": "Anxiety", "value": int(os.urandom(1)[0] % 5) + 1}
    ]

    REPORTS_DB[video_id].update({
        "grammar": grammar_score,
        "fillerCount": filler_count,
        "transcript": mock_transcript,
        "emotions": mock_emotions,
        "emotion": "Confident & Positive",
        "status": "transcript_analyzed"
    })

    return {
        "video_id": video_id,
        "grammar": grammar_score,
        "fillerCount": filler_count,
        "transcript": mock_transcript,
        "status": "success"
    }

@app.post("/generate-feedback")
async def generate_feedback(request: FeedbackRequest):
    """
    Simulates triggering Groq Llama3 completion API using prompt metadata, or queries Groq if configured.
    """
    video_id = request.video_id
    if video_id not in REPORTS_DB:
        raise HTTPException(status_code=404, detail="Video record not found")

    record = REPORTS_DB[video_id]
    
    # Generate overall scoring
    overall_score = int((record["confidence"] + record["eyeContact"] + record["voice"] + record["grammar"]) / 4)

    suggestions = []
    if os.environ.get("GROQ_API_KEY"):
        suggestions = query_groq_suggestions(record["transcript"], record)

    if not suggestions or len(suggestions) != 4:
        suggestions = [
            "Try to replace your transitioning word 'like' with a brief breath pause to convey more executive presence.",
            f"Your speaking pace is great at {record['wpm']} WPM; continue this moderate rhythm to ensure listeners capture every detail.",
            f"Continue utilizing strong eye contact (currently at {record['eyeContact']}%). Keep looking straight at the camera.",
            f"Voice pitch modulation is stable at {record['voice']}%. Make sure to emphasize keywords dynamically to improve overall impact."
        ]

    REPORTS_DB[video_id].update({
        "score": overall_score,
        "suggestions": suggestions,
        "status": "complete"
    })

    return {
        "video_id": video_id,
        "score": overall_score,
        "suggestions": suggestions,
        "status": "success"
    }

@app.get("/report/{id}")
async def get_report(id: str):
    """
    Retrieves the fully analyzed report details.
    """
    if id not in REPORTS_DB:
        raise HTTPException(status_code=404, detail="Analysis report ID not found")
        
    return REPORTS_DB[id]

if __name__ == "__main__":
    import uvicorn
    uvicorn.run("main:app", host="0.0.0.0", port=8000, reload=True)
