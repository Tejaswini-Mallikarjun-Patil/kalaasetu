"""
KalaasetuAI - ML Model Training
Trains: CatBoost price predictor + LightGBM demand classifier
Saves: models/price_model.pkl, models/demand_model.pkl, models/label_encoders.pkl
"""
import sys
import io
sys.stdout = io.TextIOWrapper(sys.stdout.buffer, encoding='utf-8')

import pandas as pd
import numpy as np
import joblib
import os
import json
from sklearn.model_selection import train_test_split
from sklearn.preprocessing import LabelEncoder
from sklearn.metrics import mean_absolute_error, classification_report
import catboost as cb
import lightgbm as lgb
import shap

DATASET_DIR = os.path.join(os.path.dirname(__file__), "datasets")
MODEL_DIR = os.path.join(os.path.dirname(__file__), "models")
os.makedirs(MODEL_DIR, exist_ok=True)


def load_data():
    path = os.path.join(DATASET_DIR, "artisan_products.csv")
    if not os.path.exists(path):
        raise FileNotFoundError(f"Dataset not found at {path}. Run generate_datasets.py first.")
    df = pd.read_csv(path)
    print(f"[OK] Loaded {len(df)} rows from artisan_products.csv")
    return df


def engineer_features(df: pd.DataFrame):
    label_encoders = {}
    for col in ["category", "material", "target_buyer"]:
        le = LabelEncoder()
        df[f"{col}_enc"] = le.fit_transform(df[col].fillna("Unknown"))
        label_encoders[col] = le

    df["eco_friendly"] = df["eco_friendly"].astype(int)
    df["handmade"] = df["handmade"].astype(int)
    df["estimated_making_hours"] = df["estimated_making_hours"].fillna(4.0)

    FEATURE_COLS = [
        "category_enc", "material_enc", "eco_friendly", "handmade",
        "estimated_making_hours", "target_buyer_enc",
    ]
    return df, FEATURE_COLS, label_encoders


def train_price_model(df, feature_cols):
    print("\n[TRAIN] CatBoost Price Prediction Model...")
    X = df[feature_cols]
    y = df["price_inr"]

    X_train, X_test, y_train, y_test = train_test_split(X, y, test_size=0.2, random_state=42)

    model = cb.CatBoostRegressor(
        iterations=500,
        learning_rate=0.05,
        depth=6,
        loss_function="RMSE",
        eval_metric="MAE",
        verbose=100,
        random_seed=42,
    )
    model.fit(X_train, y_train, eval_set=(X_test, y_test), early_stopping_rounds=50)

    y_pred = model.predict(X_test)
    mae = mean_absolute_error(y_test, y_pred)
    print(f"[OK] Price Model MAE: Rs.{mae:.0f}")

    path = os.path.join(MODEL_DIR, "price_model.pkl")
    joblib.dump(model, path)
    print(f"[SAVE] Price model -> {path}")

    explainer = shap.TreeExplainer(model)
    shap_path = os.path.join(MODEL_DIR, "price_shap_explainer.pkl")
    joblib.dump(explainer, shap_path)
    print(f"[SAVE] SHAP Explainer -> {shap_path}")

    return model, explainer


def train_demand_model(df, feature_cols):
    print("\n[TRAIN] LightGBM Demand Classification Model...")
    demand_map = {"Low": 0, "Medium": 1, "High": 2}
    df["demand_label"] = df["demand_level"].map(demand_map)

    X = df[feature_cols]
    y = df["demand_label"]

    X_train, X_test, y_train, y_test = train_test_split(
        X, y, test_size=0.2, random_state=42, stratify=y
    )

    model = lgb.LGBMClassifier(
        n_estimators=300,
        learning_rate=0.05,
        num_leaves=31,
        max_depth=6,
        random_state=42,
        n_jobs=-1,
    )
    model.fit(X_train, y_train, eval_set=[(X_test, y_test)])

    y_pred = model.predict(X_test)
    print("[OK] Demand Model Classification Report:")
    print(classification_report(y_test, y_pred, target_names=["Low", "Medium", "High"]))

    path = os.path.join(MODEL_DIR, "demand_model.pkl")
    joblib.dump(model, path)
    print(f"[SAVE] Demand model -> {path}")

    return model


def save_feature_importance(price_model, demand_model, feature_cols):
    importance = {
        "price_model_features": dict(zip(feature_cols, price_model.feature_importances_.tolist())),
        "demand_model_features": dict(zip(feature_cols, demand_model.feature_importances_.tolist())),
    }
    path = os.path.join(MODEL_DIR, "feature_importance.json")
    with open(path, "w") as f:
        json.dump(importance, f, indent=2)
    print(f"[SAVE] Feature importance -> {path}")


if __name__ == "__main__":
    print("[KalaasetuAI] ML Training Pipeline\n")

    df = load_data()
    df, feature_cols, label_encoders = engineer_features(df)

    enc_path = os.path.join(MODEL_DIR, "label_encoders.pkl")
    joblib.dump(label_encoders, enc_path)
    print(f"[SAVE] Label encoders -> {enc_path}")

    price_model, explainer = train_price_model(df, feature_cols)
    demand_model = train_demand_model(df, feature_cols)

    save_feature_importance(price_model, demand_model, feature_cols)

    print("\n[DONE] Training complete! Models saved to ml_training/models/")
