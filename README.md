# Social Friend Recommendation System

A full-stack social networking application with intelligent friend recommendations, built with Node.js, Express, MongoDB, and modern web technologies.

![Social App](https://img.shields.io/badge/Node.js-Express-MongoDB-green)
![License](https://img.shields.io/badge/License-MIT-blue)

## 🌟 Features

### 🔐 Authentication & Security
- **JWT-based Authentication** with secure cookie storage
- **Password Hashing** using bcryptjs
- **Protected Routes** with middleware authentication
- **File Upload** for profile pictures with Multer
- **CORS Configuration** for cross-origin requests

### 👥 Social Features
- **Friend System** - Send, accept, and reject friend requests
- **Smart Recommendations** - Mutual connections and general recommendations
- **User Search** - Real-time search by name or email
- **Profile Management** - Update profile information and pictures
- **Friend Management** - Add and remove friends easily

### 🎨 User Experience
- **Responsive Design** - Works on all devices
- **Modern UI** - Clean and intuitive interface with Bootstrap
- **Real-time Updates** - Dynamic friend requests and recommendations
- **Graph Algorithms** - BFS and Dijkstra for friend recommendations

## 🚀 Quick Start

### Prerequisites
- Node.js (v14 or higher)
- MongoDB (local or Atlas)
- npm or yarn

### Installation

1. **Clone the repository**
```bash
git clone https://github.com/yourusername/social-friend-recommendation.git
cd social-friend-recommendation
```

2. **Install dependencies**
```bash
npm install
```

3. **Environment Configuration**
Create a `.env` file in the root directory:
```env
MONGO_URI=mongodb://localhost:27017/social_app
JWT_SECRET=your_super_secret_jwt_key_here
NODE_ENV=development
PORT=5000
FRONTEND_URL=http://localhost:5000
```

4. **Start the application**
```bash
# Development mode with auto-restart
npm run dev

# Production mode
npm start
```

5. **Access the application**
Open your browser and navigate to `http://localhost:5000`

## 🏗️ Project Structure

```
social-friend-recommendation/
├── models/
│   └── User.js                 # User schema and model
├── public/
│   ├── uploads/               # Profile picture storage
│   └── ...static assets
├── views/
│   ├── partials/
│   │   └── navbar.ejs         # Navigation component
│   ├── home.ejs              # Main dashboard
│   ├── index.ejs             # Login/Signup page
│   └── profile.ejs           # User profile page
├── server.js                 # Main application file
├── package.json
└── .env.example
```

## 🎯 Key Features Explained

### Intelligent Friend Recommendations
- **Mutual Connections**: Find users who share common friends with you
- **Graph Algorithms**: Uses BFS to traverse social connections
- **Smart Ranking**: Recommendations based on mutual friend count and social proximity

### Secure Authentication
- JWT tokens stored in HTTP-only cookies
- Password hashing with salt rounds
- Protected API endpoints
- CORS configured for secure cross-origin requests

### Real-time Interactions
- Instant friend request notifications
- Live search functionality
- Dynamic UI updates without page reloads

## 🛠️ Technology Stack

### Backend
- **Node.js** - Runtime environment
- **Express.js** - Web framework
- **MongoDB** - Database
- **Mongoose** - ODM for MongoDB
- **JWT** - Authentication tokens
- **bcryptjs** - Password hashing
- **Multer** - File upload handling
- **CORS** - Cross-origin resource sharing

### Frontend
- **EJS** - Templating engine
- **Bootstrap 5** - CSS framework
- **Font Awesome** - Icons
- **Vanilla JavaScript** - Client-side functionality
- **Lodash** - Utility functions

### Development Tools
- **Nodemon** - Development server with auto-restart
- **dotenv** - Environment variable management

## 📊 API Endpoints

### Authentication
| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/api/signup` | User registration |
| POST | `/api/login` | User login |
| GET | `/api/logout` | User logout |

### Friends
| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/api/send-friend-request/:userId` | Send friend request |
| POST | `/api/accept-friend-request/:userId` | Accept friend request |
| POST | `/api/reject-friend-request/:userId` | Reject friend request |
| DELETE | `/api/remove-friend/:friendId` | Remove friend |

### Users & Search
| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/users/search?q=query` | Search users |
| GET | `/api/users/recommended` | Get friend recommendations |
| GET | `/profile` | User profile page |

## 🎨 UI Components

### Dashboard Features
- **User Profile Card** - Display user information and profile picture
- **Friends Grid** - Visual representation of user's friends
- **Friend Requests** - Manage incoming friend requests
- **Mutual Connections** - Discover friends of friends
- **People You May Know** - General recommendations
- **Search Functionality** - Find users in real-time

## 🔧 Configuration

### Environment Variables
- `MONGO_URI` - MongoDB connection string
- `JWT_SECRET` - Secret key for JWT tokens
- `NODE_ENV` - Application environment (development/production)
- `PORT` - Server port (default: 5000)
- `FRONTEND_URL` - Frontend application URL

### File Upload
- Supported formats: All image types
- Max file size: Configured via Multer
- Storage: Local file system in `public/uploads/`

## 🚀 Deployment

### Local Deployment
```bash
npm start
```

### Production Deployment
1. Set `NODE_ENV=production` in environment variables
2. Configure MongoDB Atlas or production database
3. Set secure JWT secret
4. Configure proper CORS origins

### Docker Deployment (Optional)
```dockerfile
FROM node:16-alpine
WORKDIR /app
COPY package*.json ./
RUN npm install
COPY . .
EXPOSE 5000
CMD ["npm", "start"]
```

## 🤝 Contributing

We welcome contributions! Please feel free to submit pull requests or open issues for bugs and feature requests.

### Development Setup
1. Fork the repository
2. Create a feature branch: `git checkout -b feature/amazing-feature`
3. Commit your changes: `git commit -m 'Add amazing feature'`
4. Push to the branch: `git push origin feature/amazing-feature`
5. Open a pull request

## 📝 License

This project is licensed under the MIT License - see the [LICENSE](LICENSE) file for details.

## 🐛 Troubleshooting

### Common Issues

1. **MongoDB Connection Error**
   - Ensure MongoDB is running
   - Check connection string in `.env` file

2. **JWT Errors**
   - Verify JWT_SECRET is set in environment variables
   - Clear browser cookies if experiencing authentication issues

3. **File Upload Issues**
   - Check `public/uploads/` directory permissions
   - Verify file size and format

Getting Help
- Open an issue on GitHub
- Check existing issues for solutions
- Ensure all dependencies are properly installed

🌟 Future Enhancements

- [ ] Real-time notifications with WebSockets
- [ ] Advanced recommendation algorithms
- [ ] Mobile app with React Native
- [ ] Message and chat functionality
- [ ] Groups and communities
- [ ] Event planning features
- [ ] Photo sharing and albums
**Built with ❤️ using Node.js, Express, and MongoDB**

For questions or support, please open an issue on GitHub or contact the development team.
