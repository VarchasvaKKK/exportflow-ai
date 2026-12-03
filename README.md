# exportflow-ai
AI-powered Export Management Software

## Backend setup

PostgreSQL 17 should be running locally on port `5432`.

1. Copy `backend\.env.example` to `backend\.env`, set `DATABASE_URL` to your PostgreSQL connection string, and replace `SECRET_KEY` with a long random value. URL-encode special characters in the database username or password. Keep `backend\.env` private; it is ignored by Git.
2. From the `backend` directory, activate the virtual environment and start the API:

   ```powershell
   .\venv\Scripts\Activate.ps1
   python -m uvicorn app.main:app --reload
   ```

The API is available at `http://127.0.0.1:8000`. Its SQLAlchemy engine and application settings are loaded from `backend\.env`.
