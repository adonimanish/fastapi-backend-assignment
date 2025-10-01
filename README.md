FastAPI + React Full-Stack Application

A full-stack web application with FastAPI (backend) and React (frontend) featuring JWT authentication, role-based access control, and CRUD operations.

🚀 Features
🔹 Backend (FastAPI)

User registration & login with JWT tokens
Password hashing with bcrypt
Role-based access (User & Admin)
CRUD operations for Items and Tasks
PostgreSQL database integration
Input validation with Pydantic
Auto-generated API Docs (Swagger UI)
CORS enabled for frontend integration

🔹 Frontend (React)

User registration & login forms
Protected routes with JWT authentication
Role-based dashboards (User / Admin)
CRUD for Items & Tasks
Admin panel to manage users
Responsive UI

📋 Requirements

Python 3.8+ (for FastAPI backend)
Node.js 16+ (for React frontend)
PostgreSQL (database)
Git (to clone the project)

⚙️ Installation & Setup
1. Clone Repository
git clone https://github.com/adonimanish/fastapi-backend-assignment.git
cd fastapi-postgres-backend

2. Backend Setup (FastAPI)
🔹 Create Virtual Environment
python -m venv venv
# Activate (Windows)
venv\Scripts\activate
# Activate (Mac/Linux)
source venv/bin/activate

🔹 Install Dependencies
pip install -r requirements.txt

🔹 Setup PostgreSQL Database
# Login to PostgreSQL
psql -U postgres

# Create database
CREATE DATABASE fastapi_db;
\q

🔹 Create .env File

Create a file named .env in the project root:

DATABASE_URL=postgresql://postgres:manish1996@localhost:5432/mydb
SECRET_KEY=f985f8b333f960d405d1ba9ba9950156823cafad5ad5494c91c1d98629a37a5f
ALGORITHM=HS256
ACCESS_TOKEN_EXPIRE_MINUTES=30

🔹 Run Backend
uvicorn app.main:app --reload


Backend runs at → http://localhost:8000

API Docs → http://localhost:8000/docs

3. Frontend Setup (React)
cd frontend
npm install
npm run dev


Frontend runs at → http://localhost:5173

🎯 Usage Flow

Create First Admin
Open frontend → http://localhost:5173

Click Create Admin
Register admin account
Login as Admin
Use admin credentials
Access Admin Dashboard (manage users, roles, items, tasks)

Register Normal User

Logout, click Register
Create user account
User can manage own items & tasks

📁 Project Structure
project/
├── app/                  # FastAPI backend
│   ├── routers/          # API routes
│   │   ├── user.py
│   │   ├── item.py
│   │   └── task.py
│   ├── auth.py           # JWT auth logic
│   ├── database.py       # Database connection
│   ├── main.py           # FastAPI entry point
│   ├── models.py         # SQLAlchemy models
│   └── schemas.py        # Pydantic schemas
├── frontend/             # React frontend
│   ├── src/
│   │   ├── components/
│   │   ├── App.jsx
│   │   └── App.css
├── .env                  # Environment variables
├── requirements.txt      # Python dependencies
├── .gitignore            # Ignore files
└── README.md

🗄️ Database Schema
Users Table
Column	Type	Description
id	Integer	Primary key
username	String	Unique username
email	String	Unique email
password	String	Hashed password
role	String	"user" or "admin"
Items Table
Column	Type	Description
id	Integer	Primary key
title	String	Item title
desc	String	Item description
owner_id	Integer	Linked to users.id
Tasks Table
Column	Type	Description
id	Integer	Primary key
title	String	Task title
desc	String	Task description
assigned_to	Integer	Linked to users.id

🔑 API Endpoints (Quick Overview)

Public

POST /users/register → Register user

POST /users/login → Login

POST /users/setup-first-admin → Create first admin

Authenticated

GET /users/me → Get current user info

CRUD /items/ → Manage items

CRUD /tasks/ → Manage tasks

Admin Only

GET /users/admin/all-users → View all users

PUT /users/admin/user/{id}/role → Change user role

DELETE /users/admin/user/{id} → Delete user

GET /items/admin/all → View all items

GET /tasks/admin/all → View all tasks

🛑 .gitignore
# Python
__pycache__/
*.pyc
venv/
.env

📦 requirements.txt
fastapi
uvicorn[standard]
sqlalchemy
psycopg2-binary
python-jose[cryptography]
passlib[bcrypt]
python-dotenv
python-multipart
pydantic[email]

✅ Testing

Open Swagger Docs → http://localhost:8000/docs

Click Authorize (top right)

Enter JWT token after login

Test any endpoint
