# Liquid Glass AI Spam Detector

## 1. Start the Python API
```bash
cd spam-detector-backend
python -m pip install -r requirements.txt
python app.py
```
The API runs at `http://localhost:5000`.

## 2. Start the React frontend
```bash
cd spam-detector-frontend
npm install
npm run dev
```
Open the Vite URL shown in the terminal.

The frontend calls `POST /predict` with `{ "email": "..." }` and expects `{ "prediction": "spam" | "ham" }`.

If the API is hosted elsewhere, copy `.env.example` to `.env` and set `VITE_API_URL`.
