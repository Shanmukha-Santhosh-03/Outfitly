# Outfitly – AI-Powered Smart Wardrobe System

## Overview
Outfitly is an AI-powered full-stack smart wardrobe and outfit recommendation system developed as part of the Software Engineering curriculum project. The platform helps users digitally manage their wardrobe and receive intelligent outfit recommendations based on clothing similarity, user preferences, and contextual information such as weather.

The project combines frontend development, backend services, AI/ML models, and external API integrations to provide a personalized and scalable fashion assistance platform.

---

# Features

## Wardrobe Management
- Upload and organize clothing items
- Store clothing images and metadata
- Categorize outfits and wardrobe items

## AI-Based Outfit Recommendation
- Personalized outfit suggestions
- Embedding-based similarity matching
- Context-aware recommendations

## Smart Purchase Analyzer
- Detect wardrobe gaps
- Suggest potential purchases

## Purge Engine
- Identify rarely used clothing items
- Recommend donation or removal

## Packing Assistant
- Generate outfit suggestions for travel
- Consider weather and trip duration

## Weather Integration
- Provide weather-aware outfit recommendations

---

# Software Engineering Practices

This project was developed following Software Engineering principles and SDLC practices.

## Documentation and Design
- Software Requirement Specification (SRS)
- UML Diagrams
  - Use Case Diagram
  - Sequence Diagram
  - Activity Diagram
  - Architecture Diagram
- Risk Assessment
- Test Case Documentation

## Testing
- Functional Testing
- API Testing
- Integration Testing

---

# System Architecture

The system follows a layered and microservices-based architecture consisting of:

- Frontend Layer
- Backend Services Layer
- AI/ML Processing Layer
- Database Layer
- External API Layer

---

# Tech Stack

## Frontend
- React.js
- Vite

## Backend
- Node.js
- Express.js

## AI/ML
- FastAPI
- TensorFlow
- CLIP / Sentence Transformers

## Database & Storage
- MongoDB Atlas
- Cloudinary

## External APIs
- Google Gemini API
- Weather API

---

# Project Structure

```bash
Outfitly/
│
├── client/                 # React frontend
├── server/                 # Node.js backend
├── ml_service/             # FastAPI ML services
├── docs/                   # Documentation and UML diagrams
├── assets/                 # Static resources
├── tests/                  # Test cases
└── README.md
