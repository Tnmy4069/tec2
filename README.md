# TEC 2025 Portal - Tech & Entrepreneurship Challenge

A comprehensive full-stack portal for managing the Tech & Entrepreneurship Challenge, similar to IIT Bombay's NEC portal. Built with Next.js, MongoDB, and modern web technologies.

## 🚀 Features

### Landing Page
- **Modern Design**: Beautiful hero section with gradient animations
- **Key Benefits**: Interactive cards showcasing program benefits
- **Responsive**: Mobile-first design with Tailwind CSS
- **Call-to-Actions**: Clear registration paths for leaders and members

### User Roles & Authentication
- **Super Admin**: Manages Admin & Evaluator accounts, views audit logs
- **Admin**: Manages teams, tasks, announcements, phases, evaluators
- **Evaluator**: Reviews submissions, adds remarks & points (draft/publish state)
- **Leader**: Registers team, manages profile, invites members, submits tasks
- **Member**: Joins via team code/link, views tasks, submits deliverables

### Registration System
- **Leader Registration**: Complete E-Cell registration with unique 5-digit team codes
- **Member Registration**: Join teams via code/link with pre-filled details
- **Team Code Generation**: Sequential codes starting from 12300 with collision checking
- **Join Links**: Automatic generation of shareable team invitation links

### Dashboard Features
- **Role-based Dashboards**: Different interfaces for each user role
- **Task Management**: Phase-based task system with progress tracking
- **Leaderboard**: Real-time rankings with trend indicators
- **Team Management**: Member management and team statistics
- **Announcements**: Role-based announcements with private replies
- **Progress Tracking**: Visual progress bars and status indicators

### Technical Stack
- **Frontend**: Next.js 15, React 19, Tailwind CSS v4
- **UI Components**: shadcn/ui with Radix UI primitives
- **Animations**: Framer Motion for smooth transitions
- **Backend**: Next.js API routes with MongoDB
- **Database**: MongoDB Atlas with structured collections
- **Authentication**: JWT tokens with HTTP-only cookies
- **Security**: bcrypt for password hashing, middleware protection

## 🛠 Tech Stack

- **Framework**: Next.js 15.5.3
- **React**: 19.1.0
- **Styling**: Tailwind CSS v4
- **UI Components**: shadcn/ui + Radix UI
- **Database**: MongoDB Atlas
- **Authentication**: JWT + bcrypt
- **Animations**: Framer Motion
- **Icons**: Lucide React

## 📁 Project Structure

```
tec2/
├── src/
│   ├── app/
│   │   ├── api/
│   │   │   ├── auth/
│   │   │   │   ├── login/route.js
│   │   │   │   └── register/
│   │   │   │       ├── leader/route.js
│   │   │   │       └── member/route.js
│   │   │   └── team/
│   │   │       └── verify/route.js
│   │   ├── dashboard/
│   │   │   └── page.jsx
│   │   ├── login/
│   │   │   └── page.jsx
│   │   ├── register/
│   │   │   ├── leader/page.jsx
│   │   │   └── member/page.jsx
│   │   ├── registration-success/
│   │   │   └── page.jsx
│   │   ├── registration-success-member/
│   │   │   └── page.jsx
│   │   ├── globals.css
│   │   ├── layout.js
│   │   └── page.js
│   ├── components/
│   │   └── ui/
│   │       ├── button.jsx
│   │       ├── card.jsx
│   │       ├── input.jsx
│   │       ├── label.jsx
│   │       ├── progress.jsx
│   │       └── separator.jsx
│   └── lib/
│       ├── mongodb.js
│       └── utils.js
├── middleware.js
├── tailwind.config.js
└── package.json
```

## 🚀 Getting Started

### Prerequisites
- Node.js 18+ 
- npm or yarn
- MongoDB Atlas account

### Installation

1. **Clone the repository**
   ```bash
   git clone <repository-url>
   cd tec2
   ```

2. **Install dependencies**
   ```bash
   npm install
   ```

3. **Environment Setup**
   Create a `.env.local` file:
   ```env
   MONGODB_URI=mongodb+srv://tnmyweb:tnmyweb@cluster0.lzf50.mongodb.net/?retryWrites=true&w=majority&appName=Cluster0
   JWT_SECRET=your-secret-key-here
   NEXTAUTH_URL=http://localhost:3000
   ```

4. **Run the development server**
   ```bash
   npm run dev
   ```

5. **Open your browser**
   Navigate to [http://localhost:3000](http://localhost:3000)

## 📊 Database Schema

### Collections

#### Users Collection
```javascript
{
  _id: ObjectId,
  name: String,
  email: String (unique),
  phone: String,
  year: String,
  branch: String,
  password: String (hashed),
  role: String, // 'super_admin', 'admin', 'evaluator', 'leader', 'member'
  teamCode: String,
  joinedAt: Date,
  isActive: Boolean
}
```

#### Teams Collection
```javascript
{
  _id: ObjectId,
  teamCode: String (unique),
  teamName: String,
  instituteName: String,
  city: String,
  instagramLink: String,
  linkedinLink: String,
  leaderId: ObjectId,
  memberCount: Number,
  members: [{
    userId: ObjectId,
    name: String,
    email: String,
    role: String,
    joinedAt: Date
  }],
  createdAt: Date,
  isActive: Boolean
}
```

## 🌟 Key Features Implemented

### 1. Landing Page
- ✅ Hero section with MET Institute branding
- ✅ TEC 2025 introduction and benefits
- ✅ Interactive key points cards
- ✅ Smooth scroll animations
- ✅ Responsive design

### 2. Registration System
- ✅ Leader registration with team creation
- ✅ Unique 5-digit team code generation
- ✅ Member registration via team code
- ✅ Team verification and join links
- ✅ Form validation and error handling

### 3. Authentication
- ✅ Secure login system
- ✅ JWT token management
- ✅ Password hashing with bcrypt
- ✅ Route protection middleware
- ✅ Role-based access control

### 4. Dashboard
- ✅ User-friendly interface
- ✅ Task management system
- ✅ Team statistics and member list
- ✅ Leaderboard with rankings
- ✅ Announcements section

### 5. UI/UX
- ✅ Modern shadcn/ui components
- ✅ Dark/light theme support
- ✅ Framer Motion animations
- ✅ Responsive design
- ✅ Accessible components

## 🔜 Upcoming Features

### Phase 2 Implementation
- [ ] Admin Dashboard with CRUD operations
- [ ] Evaluator Dashboard for submission reviews
- [ ] Super Admin Dashboard with audit logs
- [ ] Task submission and file upload
- [ ] Real-time chat and forum system
- [ ] Notification system
- [ ] Email integration
- [ ] Advanced leaderboard features
- [ ] Mobile app (PWA)

### Advanced Features
- [ ] AI-powered insights and recommendations
- [ ] Gamification elements (badges, achievements)
- [ ] Advanced analytics and reporting
- [ ] Integration with external tools
- [ ] Multi-language support
- [ ] Advanced search and filtering

## 🤝 Contributing

1. Fork the repository
2. Create your feature branch (`git checkout -b feature/amazing-feature`)
3. Commit your changes (`git commit -m 'Add some amazing feature'`)
4. Push to the branch (`git push origin feature/amazing-feature`)
5. Open a Pull Request

## 📝 License

This project is licensed under the MIT License - see the [LICENSE](LICENSE) file for details.

## 📞 Support

For support and queries:
- Email: support@tec2025.com
- Documentation: [Project Documentation](link-to-docs)
- Issues: [GitHub Issues](link-to-issues)

---

**TEC 2025** - Empowering the next generation of entrepreneurs 🚀
