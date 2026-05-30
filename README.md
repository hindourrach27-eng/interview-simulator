# Interview Simulator 🎯

A comprehensive web application for practicing and simulating job interviews with AI-powered feedback and detailed performance analytics.

## Overview

Interview Simulator is an interactive platform that helps candidates prepare for job interviews through realistic simulations. The application provides real-time feedback, score analysis, and personalized insights to improve interview performance.

## ✨ Features

- **Interactive Interview Sessions** - Realistic interview scenarios with time management
- **AI-Powered Feedback** - Get instant feedback on your responses using AI analysis
- **Score Tracking** - Monitor your progress with detailed score analytics
- **Performance History** - Review past sessions and track improvements
- **Admin Dashboard** - Manage users and view system-wide statistics
- **Role-Based Access** - Different interfaces for users and administrators
- **Real-time Analytics** - Score distribution, difficulty breakdown, and performance metrics

## 🛠️ Tech Stack

### Backend
- **FastAPI** - Modern, fast Python web framework
- **MongoDB** - NoSQL database for flexible data storage
- **JWT Authentication** - Secure token-based authentication
- **Gemini API** - AI-powered response analysis

### Frontend
- **React 18** - UI library
- **Vite** - Fast build tool and dev server
- **Tailwind CSS** - Utility-first CSS framework
- **Recharts** - Data visualization library

## 📋 Prerequisites

- Python 3.8+
- Node.js 16+
- MongoDB instance (local or cloud)
- Gemini API key

## 🚀 Quick Start

### Backend Setup

1. Navigate to backend directory:
```bash
cd backend
```

2. Create virtual environment:
```bash
python -m venv .venv
source .venv/bin/activate  # On Windows: .venv\Scripts\activate
```

3. Install dependencies:
```bash
pip install -r requirements.txt
```

4. Create `.env` file (use `.env.example` as template):
```bash
cp .env.example .env
```

5. Update `.env` with your configuration:
```
MONGODB_URI=your_mongodb_uri
JWT_SECRET=your_secret_key
GEMINI_API_KEY=your_gemini_api_key
```

6. Run the server:
```bash
uvicorn app.main:app --reload
```

The backend will be available at `http://localhost:8000`

### Frontend Setup

1. Navigate to frontend directory:
```bash
cd frontend
```

2. Install dependencies:
```bash
npm install
```

3. Run development server:
```bash
npm run dev
```

The frontend will be available at `http://localhost:5173`

## 📖 Usage

### User Flow

1. **Sign Up** - Create a new account
2. **Login** - Access your dashboard
3. **Start Interview** - Choose difficulty level and start a session
4. **Answer Questions** - Respond to interview questions
5. **View Results** - Get scores and AI feedback
6. **Track Progress** - Monitor your performance over time

### Admin Features

- View all users and their statistics
- Monitor global performance metrics
- Delete user accounts if needed
- Access system-wide analytics dashboard

## 📁 Project Structure

```
SmartInterview/
├── backend/
│   ├── app/
│   │   ├── admin/          # Admin routes and schemas
│   │   ├── ai/             # AI integration
│   │   ├── interviews/     # Interview routes and schemas
│   │   ├── auth.py         # Authentication logic
│   │   ├── config.py       # Configuration
│   │   ├── database.py     # Database connection
│   │   ├── main.py         # FastAPI app setup
│   │   ├── models.py       # MongoDB models
│   │   └── schemas.py      # Pydantic schemas
│   ├── requirements.txt    # Python dependencies
│   └── .env               # Environment variables (not tracked)
├── frontend/
│   ├── src/
│   │   ├── api/            # API calls
│   │   ├── components/     # React components
│   │   ├── context/        # React context
│   │   ├── pages/          # Page components
│   │   ├── hooks/          # Custom hooks
│   │   ├── utils/          # Utility functions
│   │   ├── App.jsx
│   │   └── main.jsx
│   ├── package.json        # Node dependencies
│   └── .env               # Environment variables (not tracked)
└── README.md              # This file
```

## 🔐 Security

- Sensitive files are protected via `.gitignore`
- Environment variables are not tracked in git
- JWT tokens are used for secure authentication
- MongoDB credentials are stored in environment variables

## 🛡️ Environment Variables

### Backend (.env)

```
MONGODB_URI=your_mongodb_connection_string
JWT_SECRET=your_jwt_secret_key
GEMINI_API_KEY=your_gemini_api_key
```

### Frontend (.env)

```
VITE_API_URL=http://localhost:8000
```

## 📝 API Documentation

Once the backend is running, visit `http://localhost:8000/docs` for interactive API documentation (Swagger UI).

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch (`git checkout -b feature/amazing-feature`)
3. Commit your changes (`git commit -m 'Add amazing feature'`)
4. Push to the branch (`git push origin feature/amazing-feature`)
5. Open a Pull Request

## 📄 License

This project is licensed under the MIT License - see the LICENSE file for details.

## 👤 Author

**Hindour Rach**
- GitHub: [@hindourrach27-eng](https://github.com/hindourrach27-eng)

## 🙏 Acknowledgments

- FastAPI for the amazing web framework
- React community for excellent documentation
- Gemini API for AI capabilities
- MongoDB for flexible data storage

## 📧 Support

For support, email or open an issue in the repository.

## 🗺️ Roadmap

- [ ] WebRTC for video-based interviews
- [ ] More AI models integration
- [ ] Mobile app
- [ ] Interview templates
- [ ] Team collaboration features
- [ ] Export reports as PDF

---

**Made with ❤️ for interview preparation**
