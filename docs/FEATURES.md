# Royal Kingdom Chat - Features

## Overview
Royal Kingdom Chat is a medieval-themed real-time chat application with gamified rank progression and social features.

## Core Features

### 🏰 Medieval Theme
- 9-tier rank system (Peasant → King)
- 19 unique medieval avatars
- Kingdom-themed UI with royal aesthetics
- Rank-based channel access

### 💬 Real-time Chat
- Public channels for kingdom-wide discussions
- Private direct messaging between users
- Typing indicators
- Online presence tracking
- Message reactions
- Real-time updates via Supabase

### 👤 User Profiles
- Customizable username and bio
- Avatar selection (rank-based unlocks)
- Rank badge display
- XP and progression tracking
- Profile viewing for all users
- VIP status indicators

### 🎨 Customization
- Dark mode support
- 19 medieval-themed avatars
- Profile personalization
- Settings persistence

### 🔒 Privacy & Security
- End-to-end private messaging
- Row-level security (RLS)
- Secure authentication via Supabase
- User data protection

### 📱 Responsive Design
- Mobile-friendly interface
- Touch-optimized controls
- Collapsible sidebar
- Adaptive layouts

## Rank System

### Progression Tiers
1. **Peasant** (0 XP) - Starting rank
2. **Citizen** (500 XP) - Basic member
3. **Knight** (1,500 XP) - Honored warrior
4. **Baron** (3,000 XP) - Noble landowner
5. **Earl** (5,000 XP) - High nobility
6. **Duke** (8,000 XP) - Royal advisor
7. **Prince** (12,000 XP) - Royal family
8. **King** (20,000 XP) - Supreme ruler

### Rank Benefits
- Unlock new avatars
- Access exclusive channels
- VIP privileges (for Earl+)
- Royal Decrees (VIP only)
- Special badges and recognition

## Channel Types

### Public Channels
- Town Square - General discussion
- Marketplace - Trading and commerce
- Training Grounds - Learning and help

### Rank-Restricted Channels
- Knight's Hall (Knight+)
- Noble Council (Baron+)
- Royal Chamber (Earl+)
- Throne Room (King only)

### Special Channels
- Announcements - Official updates
- Support - Help and assistance

## Private Messaging

### Features
- One-on-one conversations
- Real-time message delivery
- Read receipts
- Unread message counts
- Conversation history
- User search and discovery

### Access
- Click any user's avatar
- View their profile
- Send private message
- Or use "Private Messages" in sidebar

## Settings

### Available Options
- Dark mode toggle
- Typing indicators on/off
- Online status visibility
- Message sound effects
- Notification preferences

### Persistence
- Settings saved to localStorage
- Synced across sessions
- Per-device preferences

## Technical Stack

### Frontend
- React 18 with TypeScript
- Vite for build tooling
- TailwindCSS for styling
- Shadcn/ui components
- React Router for navigation

### Backend
- Supabase (PostgreSQL)
- Real-time subscriptions
- Row-level security
- Authentication & authorization

### Deployment
- Vercel (recommended)
- Environment variables for config
- Automatic deployments

## Browser Support
- Chrome/Edge (latest)
- Firefox (latest)
- Safari (latest)
- Mobile browsers (iOS/Android)

## Accessibility
- Keyboard navigation
- Screen reader support
- High contrast mode
- Responsive text sizing
