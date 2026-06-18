# 🤖 TaskAI — AI-Powered Task Manager

A full-stack task management application built with **FastAPI** + **Vanilla JS** + **SQLite**, featuring AI-powered subtask generation via OpenAI.

---

## 🏗️ Tech Stack

| Layer     | Technology               |
|-----------|--------------------------|
| Backend   | FastAPI, Python 3.10+    |
| Database  | SQLite + SQLAlchemy (async) |
| Auth      | JWT (python-jose + bcrypt) |
| AI        | OpenAI GPT-3.5-turbo     |
| Frontend  | HTML5, CSS3, Vanilla JS  |
| Server    | Uvicorn (ASGI)           |

---

## 📁 Project Structure

```
ai-task-manager/
├── backend/
│   ├── main.py              ← FastAPI app entry point
│   ├── config.py            ← Environment settings
│   ├── database.py          ← Async DB connection
│   ├── models.py            ← SQLAlchemy models (User, Task)
│   ├── schemas.py           ← Pydantic request/response schemas
│   ├── auth.py              ← JWT auth utilities
│   ├── requirements.txt     ← Python dependencies
│   ├── .env                 ← Environment variables (edit this!)
│   └── routers/
│       ├── auth_router.py   ← /api/auth/* endpoints
│       ├── tasks_router.py  ← /api/tasks/* endpoints
│       └── ai_router.py     ← /api/ai/* endpoints
├── frontend/
│   ├── templates/
│   │   └── index.html       ← Main SPA page
│   └── static/
│       ├── css/style.css    ← All styles
│       └── js/app.js        ← All frontend logic
├── .vscode/
│   ├── launch.json          ← VS Code run config
│   └── settings.json        ← VS Code Python settings
├── setup.bat                ← Windows setup script
├── setup.sh                 ← Mac/Linux setup script
└── README.md
```

---

## 🚀 Quick Setup (VS Code)

### Prerequisites
- Python 3.10 or higher installed
- VS Code with Python extension

### Step 1 — Clone / Open Project
Open the `ai-task-manager` folder in VS Code.

### Step 2 — Run Setup Script

**Windows:**
```bash
setup.bat
```

**Mac / Linux:**
```bash
chmod +x setup.sh
./setup.sh
```

This creates a virtual environment and installs all dependencies.

### Step 3 — Configure Environment

Edit `backend/.env`:
```env
SECRET_KEY=change-this-to-a-random-string-in-production
ALGORITHM=HS256
ACCESS_TOKEN_EXPIRE_MINUTES=30
DATABASE_URL=sqlite+aiosqlite:///./taskmanager.db
OPENAI_API_KEY=sk-your-openai-key-here   # Optional — works without it
```

> **Note:** The app works fully without an OpenAI key — it returns smart mock suggestions instead.

### Step 4 — Run the App

**Option A: VS Code (Recommended)**
1. Press `F5` or go to Run → Start Debugging
2. Select "Run FastAPI Server"

**Option B: Terminal**
```bash
cd backend
# Windows:
venv\Scripts\activate
# Mac/Linux:
source venv/bin/activate

uvicorn main:app --reload
```

### Step 5 — Open the App
Go to **http://localhost:8000** in your browser 🎉

---

## 🔌 API Endpoints

### Auth
| Method | Endpoint              | Description        |
|--------|-----------------------|--------------------|
| POST   | /api/auth/register    | Register user      |
| POST   | /api/auth/login       | Login (get token)  |
| GET    | /api/auth/me          | Get current user   |

### Tasks
| Method | Endpoint              | Description        |
|--------|-----------------------|--------------------|
| GET    | /api/tasks/           | Get all tasks      |
| POST   | /api/tasks/           | Create task        |
| GET    | /api/tasks/{id}       | Get single task    |
| PUT    | /api/tasks/{id}       | Update task        |
| DELETE | /api/tasks/{id}       | Delete task        |

### AI
| Method | Endpoint                        | Description              |
|--------|---------------------------------|--------------------------|
| POST   | /api/ai/suggest                 | Get AI subtask suggestions |
| POST   | /api/ai/save-subtasks/{task_id} | Save subtasks to task    |

### API Docs
Visit **http://localhost:8000/docs** for interactive Swagger UI.

---

## ✨ Features

- ✅ JWT Authentication (Register / Login)
- ✅ Full CRUD for Tasks
- ✅ Priority levels: Low / Medium / High
- ✅ Status tracking: To Do / In Progress / Done
- ✅ Due dates with overdue detection
- ✅ AI-generated subtasks (OpenAI GPT)
- ✅ Smart search & filter
- ✅ Dashboard stats
- ✅ Dark themed responsive UI
- ✅ Interactive API docs at /docs

---

## 🌐 Deployment

Deploy easily on **Railway** or **Render**:
1. Push to GitHub
2. Connect repo to Railway/Render
3. Set environment variables
4. Deploy!

---

## 📈 Resume Highlights

This project demonstrates:
- **FastAPI** with async SQLAlchemy
- **JWT authentication** from scratch
- **REST API** design with proper HTTP methods
- **AI integration** (OpenAI API)
- **Pydantic** data validation
- **Full-stack** development (backend + frontend)
- **Database** modeling with relationships
- **Clean code** structure (routers, schemas, models)
