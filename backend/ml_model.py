import urllib.request
import pandas as pd
import numpy as np
from sklearn.ensemble import RandomForestClassifier
from sklearn.model_selection import train_test_split
from sklearn.preprocessing import StandardScaler
from sklearn.metrics import accuracy_score, precision_score, recall_score, f1_score, roc_auc_score
import joblib
import os

MODEL_PATH = os.path.join(os.path.dirname(__file__), "blood_donation_model.pkl")
SCALER_PATH = os.path.join(os.path.dirname(__file__), "blood_donation_scaler.pkl")
DATA_PATH = os.path.join(os.path.dirname(__file__), "transfusion.data")

def download_dataset():
    if os.path.exists(DATA_PATH):
        return DATA_PATH
    url = 'https://archive.ics.uci.edu/ml/machine-learning-databases/blood-transfusion/transfusion.data'
    urllib.request.urlretrieve(url, DATA_PATH)
    return DATA_PATH

def train_model():
    data_path = download_dataset()
    df = pd.read_csv(data_path)

    df.columns = ['recency_months', 'frequency', 'monetary_cc', 'time_months', 'donated']

    X = df[['recency_months', 'frequency', 'monetary_cc', 'time_months']].values
    y = df['donated'].values

    X_train, X_test, y_train, y_test = train_test_split(X, y, test_size=0.2, random_state=42, stratify=y)

    scaler = StandardScaler()
    X_train_scaled = scaler.fit_transform(X_train)
    X_test_scaled = scaler.transform(X_test)

    model = RandomForestClassifier(
        n_estimators=200,
        max_depth=10,
        min_samples_split=5,
        random_state=42,
        class_weight='balanced'
    )
    model.fit(X_train_scaled, y_train)

    y_pred = model.predict(X_test_scaled)
    y_proba = model.predict_proba(X_test_scaled)[:, 1]

    metrics = {
        'accuracy': float(accuracy_score(y_test, y_pred)),
        'precision': float(precision_score(y_test, y_pred)),
        'recall': float(recall_score(y_test, y_pred)),
        'f1': float(f1_score(y_test, y_pred)),
        'roc_auc': float(roc_auc_score(y_test, y_proba)),
    }

    print(f"Model Performance:")
    for k, v in metrics.items():
        print(f"  {k}: {v:.4f}")

    joblib.dump(model, MODEL_PATH)
    joblib.dump(scaler, SCALER_PATH)
    print(f"Model saved to {MODEL_PATH}")
    print(f"Scaler saved to {SCALER_PATH}")

    return model, scaler, metrics

def load_model():
    if not os.path.exists(MODEL_PATH) or not os.path.exists(SCALER_PATH):
        return train_model()
    model = joblib.load(MODEL_PATH)
    scaler = joblib.load(SCALER_PATH)
    return model, scaler, None

def predict_donation_likelihood(recency_months, frequency, monetary_cc, time_months):
    model, scaler, _ = load_model()
    features = np.array([[recency_months, frequency, monetary_cc, time_months]])
    features_scaled = scaler.transform(features)
    probability = float(model.predict_proba(features_scaled)[:, 1][0])
    prediction = int(model.predict(features_scaled)[0])
    return {
        "will_donate": bool(prediction),
        "probability": round(probability, 4),
        "confidence": "High" if abs(probability - 0.5) > 0.3 else "Medium" if abs(probability - 0.5) > 0.15 else "Low"
    }

if __name__ == "__main__":
    train_model()
