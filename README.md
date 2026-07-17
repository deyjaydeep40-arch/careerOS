# 💼 careerOS - Career Dashboard & Management Platform

An intelligent career management platform designed to help professionals track goals, manage opportunities, monitor progress, and visualize career growth. Built with modern web technologies and AI-powered insights.

## ✨ Key Features

- 📊 **Career Analytics Dashboard** - Visualize your career trajectory with interactive charts
- 🎯 **Goal Tracking** - Set and monitor career milestones and objectives
- 📋 **Opportunity Manager** - Track job applications, interviews, and offers
- 💡 **AI-Powered Insights** - Get personalized career recommendations powered by Google Gemini
- 📈 **Progress Visualization** - Beautiful charts showing skill development & career growth
- 🔍 **Skill Assessment** - Track skills you've acquired and identify gaps
- 💼 **Interview Prep** - Resources and tracking for interview preparation
- 🚀 **Career Roadmap** - AI-generated personalized career paths
- 📱 **Responsive Design** - Works seamlessly on all devices

## 🛠️ Tech Stack

**Frontend:**
- React 19 with TypeScript
- Tailwind CSS 4.1 (responsive, modern UI)
- Recharts (data visualization)
- Vite (fast build tooling)
- Motion (smooth animations & transitions)
- Lucide React (beautiful icons)

**Backend:**
- Express.js (Node.js server)
- TypeScript for type safety
- Google Gemini AI API (career insights)
- RESTful API architecture

**Deployment:**
- Google AI Studio (rapid prototyping)
- Live at: https://ai.studio/apps/20293736-c048-461f-9cc7-f277e63c1f0a

## 🚀 Getting Started

### Prerequisites
- Node.js 18+
- npm or yarn
- Google Gemini API key

### Installation

```bash
# Clone the repository
git clone https://github.com/deyjaydeep40-arch/careerOS.git
cd careerOS

# Install dependencies
npm install

# Set up environment variables
cp .env.example .env
# Edit .env with your configuration:
# - VITE_GOOGLE_GEMINI_KEY: Your Google Gemini API key
# - API_BASE_URL: Backend server URL
```

### Development

```bash
# Start development server with hot reload
npm run dev

# Run TypeScript checks
npm run lint
```

### Production Build

```bash
# Build for production
npm run build

# Start production server
npm start

# Clean build artifacts
npm run clean
```

## 📁 Project Structure

```
careerOS/
├── src/                 # React components
│   ├── components/      # Reusable React components
│   ├── pages/          # Page components
│   └── utils/          # Utility functions
├── server.ts           # Express backend server
├── vite.config.ts      # Vite build configuration
├── tsconfig.json       # TypeScript configuration
├── index.html          # HTML entry point
└── metadata.json       # Application metadata
```

## 🔑 Environment Variables

Create `.env` file from `.env.example`:

```
VITE_GOOGLE_GEMINI_KEY=your_google_gemini_api_key
VITE_API_BASE_URL=http://localhost:3000
PORT=5173
```

## 📊 Dashboard Features

### Career Analytics
- Career level progression tracker
- Salary growth visualization
- Skills development chart
- Experience timeline
- Certifications & achievements

### Opportunity Tracking
- Job application pipeline
- Interview scheduling
- Offer evaluation
- Salary negotiation tracker
- Company research notes

### Goal Management
- SMART goal setting
- Progress milestones
- Timeline tracking
- Habit formation for skill development
- Goal-to-action mapping

### AI Career Assistant
- Personalized career advice
- Interview tips and strategies
- Resume optimization suggestions
- Salary benchmarking
- Industry insights and trends
- Networking recommendations

## 🎯 Core Workflows

### Track a New Opportunity
1. Log a new job opportunity
2. Add company details and requirements
3. Set application deadline
4. Track interview rounds
5. Monitor offer status

### Monitor Career Growth
1. Update your skills as you learn
2. Log certifications and achievements
3. Track salary progression
4. Visualize career timeline
5. Get AI-powered insights on next steps

### Get Career Guidance
1. Ask careerOS AI assistant questions
2. Receive personalized recommendations
3. Plan your next career move
4. Identify skill gaps
5. Create action plans

## 🤝 Contributing

We welcome contributions! Here's how:

1. Fork the repository
2. Create a feature branch (`git checkout -b feature/YourFeature`)
3. Make your changes
4. Commit with clear messages (`git commit -m 'Add: YourFeature'`)
5. Push to your fork (`git push origin feature/YourFeature`)
6. Open a Pull Request

## 📝 License

MIT License - feel free to use this project for personal or commercial purposes.

## 🗺️ Roadmap

- [ ] Job market trend analysis
- [ ] Skill demand predictor
- [ ] Networking suggestions
- [ ] Interview video recorder & analyzer
- [ ] Resume ATS optimizer
- [ ] Career twin finder (find people with similar paths)
- [ ] Salary negotiation simulator
- [ ] Industry insights dashboard
- [ ] Learning path recommendations
- [ ] Mobile app (React Native)

## 🐛 Bug Reports & Feature Requests

Found a bug or have a feature idea? [Open an issue](https://github.com/deyjaydeep40-arch/careerOS/issues)

## 💬 Support

For questions and support, please:
- Check existing issues
- Create a new issue with details
- Contact via GitHub

## 👨‍💻 Author

**Deyjay Deep**
- GitHub: [@deyjaydeep40-arch](https://github.com/deyjaydeep40-arch)

---

**Your career, visualized. Your future, planned. 🚀**