from pathlib import Path
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from fastapi.staticfiles import StaticFiles
from fastapi.responses import FileResponse
from pydantic import BaseModel

app = FastAPI(title="Meena S Portfolio API")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_methods=["*"],
    allow_headers=["*"],
)

BASE_DIR = Path(__file__).resolve().parent.parent
FRONTEND_DIR = BASE_DIR / "frontend"
ASSETS_DIR = BASE_DIR / "assets"

ASSETS_DIR.mkdir(exist_ok=True)

app.mount("/assets", StaticFiles(directory=ASSETS_DIR), name="assets")
app.mount("/static", StaticFiles(directory=FRONTEND_DIR), name="static")

IMAGE_EXTS = {".jpg", ".jpeg", ".png", ".webp", ".gif"}


def find_asset_url(preferred_stems: list[str], fallback_default: str) -> str:
    if not ASSETS_DIR.exists():
        return fallback_default

    files = [
        f for f in ASSETS_DIR.iterdir()
        if f.is_file() and f.suffix.lower() in IMAGE_EXTS
    ]

    for stem in preferred_stems:
        for f in files:
            if f.stem.lower() == stem.lower():
                return f"/assets/{f.name}"

    for stem in preferred_stems:
        for f in files:
            if stem.lower() in f.stem.lower():
                return f"/assets/{f.name}"

    return fallback_default


def find_resume_url() -> str:
    if not ASSETS_DIR.exists():
        return "/assets/MEENA RESUME (1)_2.pdf"

    pdfs = [
        f for f in ASSETS_DIR.iterdir()
        if f.is_file() and f.suffix.lower() == ".pdf"
    ]
    for f in pdfs:
        if "meena" in f.stem.lower() or "resume" in f.stem.lower() or "cv" in f.stem.lower():
            return f"/assets/{f.name}"

    if pdfs:
        return f"/assets/{pdfs[0].name}"

    return "/assets/MEENA RESUME (1)_2.pdf"


def build_portfolio_data() -> dict:
    profile_img = find_asset_url(["profile", "meena", "avatar"], "/assets/profile.jpg")
    timetable_img = find_asset_url(["timetable-bg", "timetable", "project1", "project"], "/assets/timetable-bg.jpg")
    resume_url = find_resume_url()

    return {
        "name": "MEENA S",
        "role": "M.Sc. Computer Science Student & Aspiring Developer",
        "availability": "Open to Entry-Level & Intern Opportunities",
        "hero_title": "Building practical software & clean web solutions.",
        "summary": (
            "Motivated and enthusiastic M.Sc. Computer Science postgraduate student seeking an "
            "entry-level opportunity to apply academic knowledge, technical skills, and "
            "problem-solving abilities while contributing effectively to organizational growth "
            "and continuous learning."
        ),
        "experience_years": "M.Sc. CS",
        "email": "meenasm2806@gmail.com",
        "phone": "+91 8148464138",
        "address": "Dindigul, Tamil Nadu, India",
        "location": "Dindigul, Tamil Nadu",
        "github": "https://github.com/Meena-302819",
        "linkedin": "https://www.linkedin.com/in/meena-s-8bb420352",
        "resume_file": resume_url,
        "profile_image": profile_img,
        "projects": [
            {
                "title": "Automated Timetable Generator",
                "description": (
                    "Developed an automated timetable generation system, analysed scheduling "
                    "requirements to avoid timetable conflicts, and generated accurate timetables "
                    "while reducing manual work."
                ),
                "image": timetable_img,
                "tags": ["HTML", "CSS", "JavaScript", "PHP", "MySQL"],
                "live_url": "https://github.com/Meena-302819",
                "source_url": "https://github.com/Meena-302819",
                "featured": True,
            }
        ],
        "skills": [
            {"name": "C", "icon": "fa-solid fa-code", "color": "#38BDF8"},
            {"name": "Python", "icon": "fa-brands fa-python", "color": "#FACC15"},
            {"name": "SQL", "icon": "fa-solid fa-database", "color": "#34D399"},
            {"name": "HTML", "icon": "fa-brands fa-html5", "color": "#FB923C"},
            {"name": "CSS", "icon": "fa-brands fa-css3-alt", "color": "#60A5FA"},
            {"name": "JavaScript", "icon": "fa-brands fa-js", "color": "#FBBF24"},
            {"name": "Basic UI/UX Design", "icon": "fa-solid fa-pen-ruler", "color": "#F472B6"},
            {"name": "MS Excel & Word", "icon": "fa-solid fa-file-excel", "color": "#4ADE80"},
        ],
        "experience": [
            {
                "role": "President — Department of Computer Science",
                "company": "SSM College of Arts and Science (Leadership & Academic/Technical)",
                "period": "2023 – 2024",
                "details": [
                    "Led departmental student initiatives as President of the Department of Computer Science.",
                    "Participated in Brainiac Clash-2K24 (Arts from E-Waste, Intercollegiate) and HEXA CLAN'23 (Device Making & As You Like It, Intercollegiate).",
                    "Cleared Shakespeare Talent Examinations (2024) and won recognition in Annual Sports Meet — Shuttlecock (2023–2024).",
                ],
            }
        ],
        "education": [
            {
                "degree": "M.Sc. Computer Science",
                "institution": "Shrimati Indira Gandhi College, Tiruchirappalli (Bharathidasan University)",
                "period": "2025 – Pursuing",
                "score": "Pursuing",
            },
            {
                "degree": "B.Sc. Computer Science",
                "institution": "SSM College of Arts and Science, Dindigul (Madurai Kamaraj University)",
                "period": "2022 – 2025",
                "score": "81%",
            },
            {
                "degree": "HSC (12th)",
                "institution": "ST.Joseph Girl's Hr.Sec. School",
                "period": "2022",
                "score": "75%",
            },
            {
                "degree": "SSLC (10th)",
                "institution": "ST.Joseph Girl's Hr.Sec. School",
                "period": "2020",
                "score": "71%",
            },
        ],
        "certifications": [
            "Naan Mudhalvan — OCI AI Foundations Associate & OCI Foundations Associate (2025)",
            "Naan Mudhalvan — Oracle Cloud Infrastructure (2024)",
            "Svasti Technology Solutions — UI/UX Design Training Program (2024)",
            "Microsoft Virtual Academy — MS-Office & Python Programming (2023)",
            "SDLC — Frontend Developer Using React JS (2023)",
        ],
    }


class ContactMessage(BaseModel):
    name: str
    email: str
    message: str


@app.get("/")
def serve_home():
    return FileResponse(FRONTEND_DIR / "index.html")


@app.get("/api/portfolio")
def get_portfolio():
    return build_portfolio_data()


@app.post("/api/contact")
def submit_contact(payload: ContactMessage):
    return {
        "status": "success",
        "message": f"Thanks {payload.name}! Your message has been received.",
    }
