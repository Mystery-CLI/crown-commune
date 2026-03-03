# 🏰 Royal Kingdom Chat

A medieval-themed real-time chat application with gamified rank progression, private messaging, and social features.

![License](https://img.shields.io/badge/license-MIT-blue.svg)
![React](https://img.shields.io/badge/React-18-blue)
![TypeScript](https://img.shields.io/badge/TypeScript-5-blue)
![Supabase](https://img.shields.io/badge/Supabase-PostgreSQL-green)

## ✨ Features

- 🏰 **Medieval Theme** - Immersive kingdom experience with 9 rank tiers
- 💬 **Real-time Chat** - Public channels and private messaging
- 👤 **User Profiles** - Customizable avatars, bios, and progression
- 🎨 **19 Unique Avatars** - Medieval-themed character designs
- 🌙 **Dark Mode** - Full dark theme support
- 📱 **Responsive Design** - Works on desktop and mobile
- 🔒 **Secure** - Row-level security and encrypted connections
- ⚡ **Real-time Updates** - Instant message delivery

## 🚀 Quick Start

### Prerequisites

- Node.js 18 or higher
- npm or yarn
- Supabase account

### Installation

1. Clone the repository:
```bash
git clone <your-repo-url>
cd royal-kingdom-chat
```

2. Install dependencies:
```bash
npm install
```

3. Create `.env` file:
```env
VITE_SUPABASE_URL=your_supabase_project_url
VITE_SUPABASE_ANON_KEY=your_supabase_anon_key
```

4. Set up database:
   - Run `setup-database-safe.sql` in Supabase SQL Editor
   - Run migrations in `supabase/migrations/` folder

5. Start development server:
```bash
npm run dev
```

6. Open [http://localhost:5173](http://localhost:5173)

## 📚 Documentation

- [Features Guide](docs/FEATURES.md) - Complete feature list
- [Deployment Guide](docs/DEPLOYMENT.md) - Deploy to Vercel
- [Database Setup](DATABASE_SETUP_GUIDE.md) - Database configuration
- [Development Roadmap](DEVELOPMENT_ROADMAP.md) - Future plans

## 🏗️ Tech Stack

### Frontend
- **React 18** - UI framework
- **TypeScript** - Type safety
- **Vite** - Build tool
- **TailwindCSS** - Styling
- **Shadcn/ui** - Component library
- **React Router** - Navigation

### Backend
- **Supabase** - Backend as a service
- **PostgreSQL** - Database
- **Real-time** - WebSocket subscriptions
- **Row Level Security** - Data protection

## 🎮 Rank System

| Rank | XP Required | Benefits |
|------|-------------|----------|
| Peasant | 0 | Basic access |
| Citizen | 500 | More avatars |
| Knight | 1,500 | Knight channels |
| Baron | 3,000 | Noble status |
| Earl | 5,000 | VIP access |
| Duke | 8,000 | Royal channels |
| Prince | 12,000 | Elite status |
| King | 20,000 | Supreme access |

## 🛠️ Development

### Available Scripts

```bash
# Development
npm run dev          # Start dev server
npm run build        # Build for production
npm run preview      # Preview production build
npm run lint         # Run ESLint

# Deployment
vercel               # Deploy to Vercel
vercel --prod        # Deploy to production
```

### Project Structure

```
royal-kingdom-chat/
├── src/
│   ├── components/      # React components
│   ├── hooks/          # Custom React hooks
│   ├── pages/          # Page components
│   ├── types/          # TypeScript types
│   ├── utils/          # Utility functions
│   └── integrations/   # Supabase integration
├── supabase/
│   └── migrations/     # Database migrations
├── docs/              # Documentation
├── public/            # Static assets
└── README.md
```

## 🚢 Deployment

### Deploy to Vercel

1. Push code to GitHub
2. Import project in Vercel
3. Add environment variables
4. Deploy

See [Deployment Guide](docs/DEPLOYMENT.md) for detailed instructions.

### Environment Variables

Required for production:
- `VITE_SUPABASE_URL` - Your Supabase project URL
- `VITE_SUPABASE_ANON_KEY` - Your Supabase anon key

## 🤝 Contributing

Contributions are welcome! Please feel free to submit a Pull Request.

1. Fork the repository
2. Create your feature branch (`git checkout -b feature/AmazingFeature`)
3. Commit your changes (`git commit -m 'Add some AmazingFeature'`)
4. Push to the branch (`git push origin feature/AmazingFeature`)
5. Open a Pull Request

## 📝 License

This project is licensed under the MIT License - see the LICENSE file for details.

## 🙏 Acknowledgments

- [Supabase](https://supabase.com) - Backend infrastructure
- [Shadcn/ui](https://ui.shadcn.com) - UI components
- [DiceBear](https://dicebear.com) - Avatar generation
- [Lucide](https://lucide.dev) - Icons

## 📧 Contact

For questions or support, please open an issue on GitHub.

## 🗺️ Roadmap

See [DEVELOPMENT_ROADMAP.md](DEVELOPMENT_ROADMAP.md) for planned features and improvements.

### Coming Soon
- XP earning and rank progression
- Royal Decrees system
- Quest board and achievements
- Enhanced notifications
- User search and discovery

---

**Built with ❤️ for the Kingdom**
