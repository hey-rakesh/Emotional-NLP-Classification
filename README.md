# 🧠 Emotional NLP – Emotion Classification System
🚀 Live Demo

Try EmotionAI here:

🌐 "Emotion Detection AI – Live Application" (https://emotional-nlp-classification.onrender.com/)

Explore the application, enter text, and get AI-powered emotion predictions with probability estimates.

## Overview

Emotional NLP is a Natural Language Processing (NLP) project that classifies human emotions from textual data using Machine Learning.

The system uses TF-IDF for text feature extraction and Logistic Regression for emotion classification.

It identifies six different emotions categories:

- Sadness
- Anger
- Love
- Surprise
- Fear
- Joy

## 🎯 Project Objectives

- Perform text preprocessing using NLP techniques.
- Convert text into numerical features using TF-IDF.
- Train and optimize Machine Learning models.
- Evaluate classification performance.
- Save trained models for future predictions.
- Develop an API and interactive web application.

## 🛠️ Technologies Used

- Python
- Pandas
- NumPy
- NLTK
- Scikit-learn
- TF-IDF
- Logistic Regression
- RandomizedSearchCV
- StratifiedKFold
- Joblib
- FastAPI (planned)
- Streamlit (planned)

## 📊 Model Performance

| Metric | Score |
|---|---:|
| Accuracy | 90.09% |
| Weighted Precision | 90.07% |
| Weighted Recall | 90.09% |
| Weighted F1-score | 89.99% |

## 📁 Project Structure

```text
Emotional_nlp/
│
├── data/
├── notebooks/
├── models/
├── src/
├── backend/
├── frontend/
├── requirements.txt
├── .gitignore
└── README.md
```

## ⚙️ Installation

Clone the repository:

```bash
git clone YOUR_REPOSITORY_URL
```

Navigate to the project:

```bash
cd Emotional_nlp
```

Create a virtual environment:

```bash
python -m venv .venv
```

Activate it on Windows:

```bash
.venv\Scripts\activate
```

Install dependencies:

```bash
pip install -r requirements.txt
```

## 🚀 Model Usage

The trained TF-IDF vectorizer and Logistic Regression model are saved using Joblib.

These artifacts can be loaded to predict emotions from new text.

## 🔮 Future Improvements

- Implement FastAPI for model serving.
- Develop an interactive Streamlit dashboard.
- Add batch text prediction.
- Compare Logistic Regression with Naive Bayes and SVM.
- Deploy the application online.

## 👨‍💻 Author

**Rishikesh Verma**

GitHub: [hey-rakesh](https://github.com/hey-rakesh)

---

⭐ If you find this project useful, consider giving it a star!
