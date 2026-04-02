# 🌿 Ojas.ai — Building an Ayurvedic SLM for Bharat

> **Hyper-localized wellness through Edge AI** — An open-source ecosystem delivering native-language Ayurvedic consultations, grounded strictly in verified traditional texts.

<!-- 📸 PHOTO PLACEMENT 1: Add your title/hero slide screenshot here -->
<!-- Replace the line below with: ![Ojas.ai Banner](./assets/banner.png) -->
<!-- Recommended: Export slide 1 from the PPT as a PNG and save to /assets/banner.png -->
![Banner Placeholder](https://via.placeholder.com/1200x400/1a2e2a/7fbf9e?text=Ojas.ai+—+Ayurvedic+SLM+for+Bharat)

[![Theme](https://img.shields.io/badge/Theme-Healthcare%20%26%20AI-brightgreen)](https://github.com/patelatwork/OJAS-AI)
[![Event](https://img.shields.io/badge/Event-IIIT%20Sri%20City%20IdeaVerse%202026-blue)](https://github.com/patelatwork/OJAS-AI)
[![License](https://img.shields.io/badge/License-MIT-yellow)](./LICENSE)
[![TypeScript](https://img.shields.io/badge/TypeScript-81.9%25-3178C6)](https://github.com/patelatwork/OJAS-AI)
[![Python](https://img.shields.io/badge/Python-FastAPI-3776AB)](https://github.com/patelatwork/OJAS-AI)

---

## 📋 Table of Contents

- [The Problem](#-the-problem)
- [Our Solution](#-our-solution)
- [Key Features](#-key-features)
- [System Architecture](#-system-architecture)
- [Safety & Guardrails](#-safety--guardrails)
- [Competitive Comparison](#-competitive-comparison)
- [Getting Started](#-getting-started)

---

##  The Problem

<img width="1413" height="765" alt="image" src="https://github.com/user-attachments/assets/eb1cd72b-89b5-4e4b-9612-e247b0b13e66" />


Over **500 million** non-English speakers in India are locked out of modern digital healthcare. The problem is twofold:

- **The Language Divide** — Existing AI health tools only work well in English. Speakers of Hindi, Marathi, Telugu, and other native dialects have no access to quality digital health guidance.
- **Hallucinating AI** — Large general-purpose models like ChatGPT frequently hallucinate dangerous allopathic advice when queried about traditional Ayurvedic medicine, because they are trained on mixed-source data with no Ayurvedic grounding.

No existing solution is simultaneously **native-language**, **Ayurveda-grounded**, **voice-first**, and **lightweight enough for edge deployment**.

---

## ✅ Our Solution

**Ojas.ai** is a fully functional app powered by a **2B parameter open-source model (Llama 3.1 8B via Groq)** that delivers native-language Ayurvedic consultations — safely grounded in traditional Ayurvedic texts with zero generic web scraping.

---

## ✨ Key Features



### 🧬 Prakriti Profile
Baseline user profile defining Dosha balance (Vata, Pitta, Kapha). Automatically injected into every query to deliver personalized Ayurvedic context rather than generic responses.

### 📜 Ayush-Grounded RAG
Retrieval strictly from verified Ayurvedic texts (Ministry of Ayush datasets & Charaka Samhita) rather than fine-tuning, completely eliminating modern allopathic hallucinations.

### 🎙️ Voice-First Accessibility
Real-time Voice-to-Text (VTT) and Text-to-Voice (TTV) in **Hindi, Marathi, and Telugu** via the Bhashini API — making the platform fully accessible to non-literate users.

---

## 🏗️ System Architecture

<img width="1410" height="770" alt="image" src="https://github.com/user-attachments/assets/28ea4ecc-2454-4d03-b242-7de339665b22" />


```

```

---


---

## 🛡️ Safety & Guardrails

<img width="1381" height="748" alt="image" src="https://github.com/user-attachments/assets/98c707ed-ffee-4211-abb3-4b56a8b37969" />


Patient safety is the #1 priority. Ojas.ai enforces two algorithmic shields:

### Shield 1: Strict Dataset Confinement
**Risk:** AI hallucinating dangerous allopathic advice.

**Mitigation:** The RAG pipeline is populated **exclusively** with official Ministry of Ayush datasets and the Charaka Samhita. Absolutely no generic web scraping is permitted. The model cannot draw from outside this verified corpus.

### Shield 2: Algorithmic Confidence Scoring
**Risk:** Dialect mistranslation and medical uncertainty.

**Mitigation:** The system calculates an AI Confidence Score for every response. If the score falls below a defined threshold, the system halts generation, flags uncertainty, and **directs the user to a human Ayurvedic practitioner** — it will never guess on health matters.

---

## ⚔️ Competitive Comparison

<img width="1855" height="813" alt="image" src="https://github.com/user-attachments/assets/60f8fc6d-72ba-40ba-aab5-e4faff9f5612" />


| Feature | Ojas.ai | Standard ChatGPT | Telehealth Apps |
|---|---|---|---|
| Native Indian Dialects | ✅ Yes | ⚠️ Partial / Hallucinates | ❌ No (Manual Translation) |
| Grounded in Ayurveda | ✅ Yes (Ayush RAG) | ❌ No (Mixed Data) | ⚠️ Varies by Practitioner |
| Voice-First Interface | ✅ Yes (VTT/TTV loop) | ⚠️ Requires App Overhead | ❌ No (Text/Video UI) |
| Lightweight Local Deploy | ✅ Yes (2B SLM) | ❌ No (Massive Cloud) | ❌ N/A (Cloud Hosted) |

**Research & Reference Foundation:**
- **Dataset Authority**: Ministry of Ayush Guidelines & Charaka Samhita
- **Architecture Validation**: Current academic research on strictly-grounded RAG pipelines in healthcare

---

## 🚀 Getting Started

### Prerequisites

- Node.js v18+
- Python 3.10+
- A Groq API Key (free tier available)

### 1. Clone the repository

```bash
git clone https://github.com/patelatwork/OJAS-AI.git
cd OJAS-AI
```

### 2. Start the Self-RAG Backend

```bash
cd Ojas-self-rag
pip install -r requirements.txt
cp .env.example .env   # Add your GROQ_API_KEY here
uvicorn main:app --reload --port 8000
```

### 3. Start the Frontend

```bash
cd Ojas-Frontend
npm install
cp .env.example .env   # Add your API base URL
npm run dev
```

### 4. (Optional) Start Herb Vision

```bash
cd Ojas-Drishti
pip install -r requirements.txt
# Add GEMINI_API_KEY to .env
uvicorn main:app --reload --port 8001
```

### Environment Variables

**Backend (`Ojas-self-rag/.env`):**
```env
GROQ_API_KEY=your_groq_api_key
```

**Frontend (`Ojas-Frontend/.env`):**
```env
VITE_API_BASE_URL=http://localhost:8000
VITE_DRISHTI_URL=http://localhost:8001
```

---


## 📁 Repo Structure

```
OJAS-AI/
├── Ojas-Frontend/        # React/Next.js frontend app
├── Ojas-self-rag/        # FastAPI backend + Self-RAG pipeline
├── Ojas-Drishti/         # Herb Vision microservice (Gemini Vision)
├── Ojas-SLM-Gemma/       # SLM fine-tuning experiments (Jupyter)
└── README.md
```

---

## 📄 License

This project is licensed under the MIT License.

---

*Made with 🌿 at IIIT Sri City IdeaVerse Hackathon 2026*
