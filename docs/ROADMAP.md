# Royal Kingdom Chat - Development Roadmap

## Current Status
✅ **Completed Features:**
- User authentication and profiles
- Real-time public chat channels
- Medieval-themed avatars (19 unique designs)
- Profile customization (username, bio, avatar selection)
- Dark mode toggle
- Settings persistence
- Private messaging system
- Rank badge display
- Online user presence
- Typing indicators
- Message reactions infrastructure
- Profile viewing
- VIP status display

---

## Phase 1: Deploy & Test (IMMEDIATE)
**Priority: CRITICAL** | **Estimated Time: 1-2 days**

### 1.1 Run Private Messages Migration
- [ ] Execute `supabase/migrations/20250303000001_add_private_messages.sql`
- [ ] Verify RLS policies are active
- [ ] Test with multiple user accounts
- [ ] Confirm real-time updates work

### 1.2 Comprehensive Testing
- [ ] Test avatar display in all locations (chat, profile, sidebar, messages)
- [ ] Verify profile customization saves correctly
- [ ] Test settings persistence across sessions
- [ ] Confirm private messaging works end-to-end
- [ ] Test dark mode in all components
- [ ] Verify mobile responsiveness
- [ ] Check for console errors

### 1.3 Bug Fixes
- [ ] Fix any issues discovered during testing
- [ ] Optimize slow queries
- [ ] Handle edge cases (empty states, errors)

**Deliverables:**
- Fully functional private messaging
- All features tested and working
- Bug-free user experience

---

## Phase 2: XP & Rank Progression System (HIGH PRIORITY)
**Priority: HIGH** | **Estimated Time: 3-5 days**

### 2.1 XP Earning System
**Why:** Users are stuck as Peasants with no way to progress

**Implementation:**
- [ ] Award XP for sending messages (5 XP per message)
- [ ] Award XP for time spent online (10 XP per 10 minutes)
- [ ] Award XP for daily login (50 XP bonus)
- [ ] Award XP for profile completion (100 XP one-time)
- [ ] Award XP for first private message (25 XP one-time)
- [ ] Create XP transaction log table
- [ ] Implement XP cooldowns (prevent spam)

**Database Changes:**
```sql
-- XP transactions table
CREATE TABLE xp_transactions (
  id UUID PRIMARY KEY,
  user_id UUID REFERENCES auth.users(id),
  amount INTEGER NOT NULL,
  reason TEXT NOT NULL,
  created_at TIMESTAMP DEFAULT NOW()
);

-- Daily login tracking
CREATE TABLE daily_logins (
  user_id UUID REFERENCES auth.users(id),
  login_date DATE NOT NULL,
  PRIMARY KEY (user_id, login_date)
);
```

### 2.2 Automatic Rank Promotion
- [ ] Create function to check and update rank based on XP
- [ ] Trigger rank check after XP changes
- [ ] Update user's rank in profiles table
- [ ] Unlock new avatars when ranking up
- [ ] Unlock new channels when ranking up

**Rank Thresholds:**
- Peasant: 0 XP
- Citizen: 500 XP
- Knight: 1,500 XP
- Baron: 3,000 XP
- Earl: 5,000 XP
- Duke: 8,000 XP
- Prince: 12,000 XP
- King: 20,000 XP

### 2.3 Visual Feedback
- [ ] Level up animation/modal
- [ ] XP progress bar in profile
- [ ] XP gain notifications (toast)
- [ ] Rank promotion celebration
- [ ] "New Avatar Unlocked" notification
- [ ] "New Channel Unlocked" notification

### 2.4 UI Updates
- [ ] Add XP progress bar to sidebar user profile
- [ ] Show XP to next rank
- [ ] Display recent XP gains
- [ ] Add XP history page
- [ ] Show rank progression path

**Deliverables:**
- Functional XP earning system
- Automatic rank progression
- Visual feedback for progression
- User engagement incentive

---

## Phase 3: Royal Decrees & Channel Access (HIGH PRIORITY)
**Priority: HIGH** | **Estimated Time: 2-3 days**

### 3.1 Royal Decrees Implementation
**Why:** VIP users have decree counts but can't use them

- [ ] Add "Send as Decree" button for VIP users
- [ ] Implement decree sending logic
- [ ] Decrement remaining_decrees count
- [ ] Style decree messages distinctly (gold border, crown icon)
- [ ] Add decree history/log
- [ ] Implement decree cooldown (1 per hour)
- [ ] Add decree notification to all users in channel

**Features:**
- Special visual styling (already partially implemented)
- Channel-wide notification
- Decree history page
- Admin can grant extra decrees

### 3.2 Channel Access Control
**Why:** All channels are visible regardless of rank

- [ ] Hide channels user doesn't have access to
- [ ] Show locked channels with lock icon
- [ ] Display "Requires [Rank]" tooltip
- [ ] Implement channel unlock notifications
- [ ] Add "Coming Soon" indicator for locked channels
- [ ] Create channel preview (description visible, messages hidden)

**Implementation:**
```typescript
// Filter channels by user rank
const accessibleChannels = channels.filter(
  channel => userRank.level >= channel.min_rank_level
);

const lockedChannels = channels.filter(
  channel => userRank.level < channel.min_rank_level
);
```

### 3.3 VIP Features
- [ ] VIP badge more prominent
- [ ] VIP-only channels
- [ ] VIP lounge (exclusive chat)
- [ ] Custom VIP avatar frames
- [ ] Priority support channel

**Deliverables:**
- Functional Royal Decrees system
- Proper channel access restrictions
- Incentive to rank up and become VIP

---

## Phase 4: Notifications & Engagement (MEDIUM PRIORITY)
**Priority: MEDIUM** | **Estimated Time: 3-4 days**

### 4.1 Browser Notifications
- [ ] Request notification permission
- [ ] Notify on new private message
- [ ] Notify on @mention in chat
- [ ] Notify on decree in current channel
- [ ] Notify on rank promotion
- [ ] Add notification settings toggle

### 4.2 In-App Notifications
- [ ] Notification center/bell icon
- [ ] List of recent notifications
- [ ] Mark as read functionality
- [ ] Notification badges
- [ ] Notification history

### 4.3 Sound Effects
- [ ] Message send sound
- [ ] Message receive sound
- [ ] Private message sound
- [ ] Rank up sound
- [ ] Decree announcement sound
- [ ] Respect user settings (sounds on/off)

### 4.4 @Mentions System
- [ ] Detect @username in messages
- [ ] Highlight mentioned user
- [ ] Notify mentioned user
- [ ] Autocomplete for @mentions
- [ ] @everyone for VIP/Admin

**Deliverables:**
- Comprehensive notification system
- Better user engagement
- Real-time awareness of activity

---

## Phase 5: User Discovery & Search (MEDIUM PRIORITY)
**Priority: MEDIUM** | **Estimated Time: 2-3 days**

### 5.1 User Search
- [ ] Search bar for finding users
- [ ] Search by username
- [ ] Filter by rank
- [ ] Filter by online status
- [ ] Search results with avatars

### 5.2 Online Users List
- [ ] "Who's Online" panel
- [ ] Show online count per channel
- [ ] Click user to view profile
- [ ] Quick message button
- [ ] Sort by rank/alphabetical

### 5.3 User Directory
- [ ] Browse all kingdom members
- [ ] Pagination for large user lists
- [ ] User statistics (join date, rank, messages)
- [ ] Leaderboard (most XP, most active)

**Deliverables:**
- Easy user discovery
- Encourage social connections
- Community building

---

## Phase 6: Enhanced Messaging Features (MEDIUM PRIORITY)
**Priority: MEDIUM** | **Estimated Time: 3-4 days**

### 6.1 Message Management
- [ ] Edit messages (show "edited" indicator)
- [ ] Delete messages (soft delete)
- [ ] Message edit history
- [ ] Delete confirmation dialog
- [ ] Admin can delete any message

### 6.2 Message Threading
- [ ] Reply to specific message
- [ ] Show reply context
- [ ] Thread view
- [ ] Quote original message

### 6.3 Message Reactions (Complete Implementation)
- [ ] Click to add reaction
- [ ] Reaction picker UI
- [ ] Show who reacted
- [ ] Remove reaction
- [ ] Popular reactions quick access

### 6.4 Message Pinning
- [ ] Pin important messages
- [ ] Pinned messages section
- [ ] Unpin messages
- [ ] VIP/Admin only pinning

### 6.5 Rich Content
- [ ] Link previews
- [ ] Image uploads
- [ ] File attachments
- [ ] Emoji picker
- [ ] GIF support (optional)

**Deliverables:**
- Feature-rich messaging experience
- Better conversation management
- Modern chat functionality

---

## Phase 7: Quest Board & Achievements (MEDIUM PRIORITY)
**Priority: MEDIUM** | **Estimated Time: 4-5 days**

### 7.1 Quest System
**Why:** QuestBoard component exists but not implemented

- [ ] Daily quests (reset at midnight)
- [ ] Weekly quests (reset on Monday)
- [ ] One-time achievements
- [ ] Quest progress tracking
- [ ] Quest completion rewards (XP, badges)

**Quest Examples:**
- Send 10 messages today (50 XP)
- Be online for 1 hour (100 XP)
- Send 5 private messages (75 XP)
- React to 10 messages (25 XP)
- Complete profile (100 XP)
- Reach Knight rank (500 XP)

### 7.2 Achievement System
- [ ] Achievement badges
- [ ] Achievement showcase on profile
- [ ] Rare achievements (special icons)
- [ ] Achievement notifications
- [ ] Achievement leaderboard

**Achievement Categories:**
- Social (messages, friends)
- Progression (ranks, XP)
- Engagement (logins, time)
- Special (events, milestones)

### 7.3 Quest Board UI
- [ ] Active quests display
- [ ] Progress bars
- [ ] Claim rewards button
- [ ] Quest history
- [ ] Available quests list

**Deliverables:**
- Engaging quest system
- Daily return incentive
- Achievement collection

---

## Phase 8: Trading Post & Virtual Economy (LOW PRIORITY)
**Priority: LOW** | **Estimated Time: 5-7 days**

### 8.1 Virtual Currency
- [ ] Gold coins system
- [ ] Earn gold from quests
- [ ] Earn gold from activity
- [ ] Gold balance display
- [ ] Gold transaction history

### 8.2 Item Shop
**Why:** TradingPost component exists but not implemented

- [ ] Cosmetic items (avatar frames, badges)
- [ ] Special emojis
- [ ] Profile themes
- [ ] Name colors
- [ ] Chat effects
- [ ] Purchase with gold

### 8.3 Trading System
- [ ] Trade items between users
- [ ] Trade requests
- [ ] Trade history
- [ ] Trade confirmation
- [ ] Prevent scams

### 8.4 Inventory System
- [ ] User inventory
- [ ] Equip items
- [ ] Item rarity (common, rare, legendary)
- [ ] Limited edition items
- [ ] Seasonal items

**Deliverables:**
- Virtual economy
- Collectible items
- Trading between users

---

## Phase 9: Admin & Moderation Tools (MEDIUM PRIORITY)
**Priority: MEDIUM** | **Estimated Time: 4-5 days**

### 9.1 Admin Dashboard
- [ ] User management interface
- [ ] Channel management
- [ ] Message moderation queue
- [ ] Analytics dashboard
- [ ] System health monitoring

### 9.2 Moderation Features
- [ ] Ban users (temporary/permanent)
- [ ] Mute users
- [ ] Delete messages
- [ ] Edit channel settings
- [ ] Grant/revoke VIP status
- [ ] Award XP manually

### 9.3 Reporting System
- [ ] Report messages
- [ ] Report users
- [ ] Report reasons dropdown
- [ ] Moderation queue
- [ ] Action history

### 9.4 Admin Roles
- [ ] Super Admin (full access)
- [ ] Moderator (limited access)
- [ ] Helper (view only)
- [ ] Role permissions system

**Deliverables:**
- Effective moderation tools
- Safe community environment
- Admin control panel

---

## Phase 10: Performance & Polish (ONGOING)
**Priority: MEDIUM** | **Estimated Time: Ongoing**

### 10.1 Performance Optimization
- [ ] Message pagination (load 50, fetch more on scroll)
- [ ] Image lazy loading
- [ ] Avatar caching
- [ ] Query optimization
- [ ] Bundle size reduction
- [ ] Code splitting

### 10.2 Error Handling
- [ ] Comprehensive error boundaries
- [ ] User-friendly error messages
- [ ] Retry mechanisms
- [ ] Offline mode handling
- [ ] Connection status indicator
- [ ] Error logging

### 10.3 Loading States
- [ ] Skeleton loaders everywhere
- [ ] Progress indicators
- [ ] Optimistic UI updates
- [ ] Smooth transitions
- [ ] Loading animations

### 10.4 Accessibility
- [ ] Keyboard navigation
- [ ] Screen reader support
- [ ] ARIA labels
- [ ] Focus management
- [ ] Color contrast compliance
- [ ] Reduced motion support

### 10.5 Mobile Optimization
- [ ] Touch-friendly UI
- [ ] Swipe gestures
- [ ] Mobile-specific layouts
- [ ] PWA support
- [ ] App-like experience

**Deliverables:**
- Fast, responsive app
- Excellent UX
- Accessible to all users

---

## Phase 11: Testing & Documentation (ONGOING)
**Priority: MEDIUM** | **Estimated Time: Ongoing**

### 11.1 Automated Testing
- [ ] Unit tests for utilities
- [ ] Integration tests for features
- [ ] E2E tests for critical flows
- [ ] Test coverage reports
- [ ] CI/CD pipeline

### 11.2 User Documentation
- [ ] Getting started guide
- [ ] Feature tutorials
- [ ] FAQ section
- [ ] Video walkthroughs
- [ ] Help center

### 11.3 Developer Documentation
- [ ] API documentation
- [ ] Component documentation
- [ ] Database schema docs
- [ ] Deployment guide
- [ ] Contributing guide

**Deliverables:**
- Reliable, tested code
- Comprehensive documentation
- Easy onboarding

---

## Recommended Implementation Order

### Sprint 1 (Week 1)
1. ✅ Deploy & test current features
2. ✅ Fix any critical bugs
3. 🎯 **Implement XP & Rank Progression** (Phase 2)

### Sprint 2 (Week 2)
4. 🎯 **Royal Decrees & Channel Access** (Phase 3)
5. Start Notifications System (Phase 4)

### Sprint 3 (Week 3)
6. Complete Notifications System (Phase 4)
7. User Discovery & Search (Phase 5)

### Sprint 4 (Week 4)
8. Enhanced Messaging Features (Phase 6)
9. Start Quest Board (Phase 7)

### Sprint 5 (Week 5)
10. Complete Quest Board (Phase 7)
11. Admin Tools (Phase 9)

### Sprint 6+ (Ongoing)
12. Trading Post (Phase 8) - if desired
13. Performance & Polish (Phase 10)
14. Testing & Documentation (Phase 11)

---

## Success Metrics

### User Engagement
- Daily active users
- Average session duration
- Messages sent per user
- Return rate (day 1, day 7, day 30)

### Feature Adoption
- % users who customize profile
- % users who send private messages
- % users who rank up
- % users who complete quests

### Technical Health
- Page load time < 2s
- Real-time latency < 100ms
- Error rate < 0.1%
- Uptime > 99.9%

---

## Notes & Considerations

### Monetization (Future)
- Premium VIP subscriptions
- Cosmetic item purchases
- Ad-free experience
- Custom avatars
- Exclusive channels

### Scalability
- Plan for 1,000+ concurrent users
- Database indexing strategy
- CDN for static assets
- Caching layer
- Load balancing

### Security
- Rate limiting on all endpoints
- Input sanitization
- XSS prevention
- CSRF protection
- Regular security audits

---

## Questions to Consider

1. **Target Audience:** Who is this app for? (gamers, communities, general chat)
2. **Monetization:** Will this be free, freemium, or paid?
3. **Scale:** How many users do you expect?
4. **Unique Value:** What makes this different from Discord/Slack?
5. **Long-term Vision:** Where do you see this in 1 year?

---

**Last Updated:** March 3, 2026
**Version:** 1.0
**Status:** Active Development
