
import os
import kagglehub
import pandas as pd
from flask import Flask, request, jsonify
from flask_cors import CORS
from sklearn.model_selection import train_test_split
from sklearn.svm import SVC
from sklearn.feature_extraction.text import TfidfVectorizer

# Same ML pipeline as the supplied backend: TF-IDF + balanced linear SVM.
path = kagglehub.dataset_download("abhiroyq1/spam-mail-dataset")
emails = []
for root, dirs, files in os.walk(path):
    for filename in files:
        if filename.endswith(".txt"):
            file_path = os.path.join(root, filename)
            with open(file_path, "r", encoding="utf-8", errors="ignore") as f:
                is_spam = 1 if filename.startswith("spmsg") else 0
                emails.append({
                    "filename": filename,
                    "content": f.read(),
                    "label": is_spam,
                })

df = pd.DataFrame(emails)
df["content"] = df["content"].fillna("")
X = df.content
y = df.label
X_train, X_test, y_train, y_test = train_test_split(
    X, y, test_size=0.2, random_state=42
)
vector = TfidfVectorizer()
X_train = vector.fit_transform(X_train)
X_test = vector.transform(X_test)
model = SVC(kernel="linear", class_weight="balanced")
model.fit(X_train, y_train)

app = Flask(__name__)
CORS(app)

@app.get("/health")
def health():
    return jsonify({"status": "ok"})

@app.post("/predict")
def predict():
    data = request.get_json(silent=True) or {}
    email = data.get("email", "")
    if not isinstance(email, str) or not email.strip():
        return jsonify({"error": "Email content is required."}), 400

    email_vector = vector.transform([email])
    prediction = model.predict(email_vector)[0]
    return jsonify({"prediction": "spam" if prediction == 1 else "ham"})

if __name__ == "__main__":
    app.run(host="0.0.0.0", port=5000, debug=True)
