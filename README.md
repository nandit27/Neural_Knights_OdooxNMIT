# EcoFinds - Sustainable Second-Hand Marketplace

EcoFinds is a full-stack sustainable marketplace that empowers people to buy and sell pre-owned goods, promoting environmental sustainability through the circular economy.

![EcoFinds Banner](https://via.placeholder.com/1200x400?text=EcoFinds+-+Sustainable+Second-Hand+Marketplace)

## 🌟 Features

### Core Functionality
- **User Authentication**: Secure signup/login with Clerk integration
- **Product Listings**: Create, edit, delete product listings with detailed information
- **Search & Filter**: Advanced search with category, price, and condition filters
- **Shopping Cart**: Add items to cart and checkout functionality
- **Purchase History**: Track previous purchases and sales
- **User Profiles**: Customizable user profiles with ratings and statistics

### Technical Features
- **Responsive Design**: Mobile-first design with TailwindCSS
- **Animated UI**: Smooth animations with Framer Motion
- **Real-time Updates**: React Query for efficient data fetching
- **Modern Components**: shadcn/ui component library
- **Type Safety**: JSX with modern React patterns
- **RESTful API**: Express.js backend with MongoDB
- **Authentication**: Clerk for secure user management

## 🛠 Tech Stack

### Frontend
- **React** 18.2+ with Vite
- **TailwindCSS** for styling
- **shadcn/ui** for UI components
- **Framer Motion** for animations
- **Motion Primitives** for pre-built animated components
- **React Query** for state management and data fetching
- **React Router** for navigation
- **Clerk** for authentication
- **Lucide React** for icons

### Backend
- **Node.js** with Express.js
- **MongoDB** with Mongoose ODM
- **Clerk SDK** for authentication
- **JWT** for token management
- **bcryptjs** for password hashing
- **Express Validator** for input validation
- **Helmet** for security
- **Morgan** for logging
- **CORS** for cross-origin requests

## 📋 Prerequisites

Before running this project, make sure you have the following installed:

- **Node.js** (v18.0 or higher)
- **npm** (v8.0 or higher)
- **MongoDB** (v6.0 or higher) - Local installation or MongoDB Atlas
- **Git** for version control

## 🚀 Quick Start

### 1. Clone the Repository

```bash
git clone <repository-url>
cd NeuralKinghts_OdooxNMIT
```

### 2. Backend Setup

```bash
# Navigate to server directory
cd server

# Install dependencies
npm install

# Create environment file
cp .env.example .env

# Edit .env file with your configuration
nano .env  # or use your preferred editor
```

**Required Environment Variables for Backend:**
```env
PORT=5004
NODE_ENV=development
MONGODB_URI=mongodb://localhost:27017/ecofinds
CLIENT_URL=http://localhost:5173
CLERK_PUBLISHABLE_KEY=your_clerk_publishable_key
CLERK_SECRET_KEY=your_clerk_secret_key
CLERK_JWT_KEY=your_clerk_jwt_key
```

```bash
# Start the development server
npm run dev
```

The backend server will start on `http://localhost:5004`

### 3. Frontend Setup

```bash
# Navigate back to root directory
cd ..

# Install dependencies
npm install

# Create environment file
cp .env.example .env

# Edit .env file with your configuration
nano .env  # or use your preferred editor
```

**Required Environment Variables for Frontend:**
```env
VITE_CLERK_PUBLISHABLE_KEY=your_clerk_publishable_key
VITE_API_URL=http://localhost:5004/api
```

```bash
# Start the development server
npm run dev
```

The frontend will start on `http://localhost:5173`

### 4. Database Setup

If using local MongoDB:
```bash
# Start MongoDB service
mongod

# The application will automatically create the database and collections
```

If using MongoDB Atlas:
1. Create a cluster on [MongoDB Atlas](https://cloud.mongodb.com/)
2. Get your connection string
3. Update `MONGODB_URI` in your server `.env` file

### 5. Clerk Setup

1. Create an account at [Clerk](https://clerk.com/)
2. Create a new application
3. Get your publishable key and secret key
4. Update the environment variables in both frontend and backend

## 📖 API Documentation

### Authentication Endpoints
- `POST /api/auth/sync-user` - Sync Clerk user to database
- `GET /api/auth/me` - Get current user profile
- `PUT /api/auth/profile` - Update user profile
- `DELETE /api/auth/account` - Delete user account

### Product Endpoints
- `GET /api/products` - Get all products with filtering
- `GET /api/products/:id` - Get single product
- `POST /api/products` - Create new product (auth required)
- `PUT /api/products/:id` - Update product (auth required)
- `DELETE /api/products/:id` - Delete product (auth required)
- `POST /api/products/:id/like` - Toggle like on product (auth required)

### Cart Endpoints
- `GET /api/cart` - Get user's cart (auth required)
- `POST /api/cart/add` - Add item to cart (auth required)
- `PUT /api/cart/update` - Update cart item (auth required)
- `DELETE /api/cart/remove/:productId` - Remove item from cart (auth required)
- `DELETE /api/cart/clear` - Clear entire cart (auth required)

### Purchase Endpoints
- `POST /api/purchases/checkout` - Create purchase from cart (auth required)
- `GET /api/purchases` - Get user's purchases (auth required)
- `GET /api/purchases/sales` - Get user's sales (auth required)
- `GET /api/purchases/:id` - Get single purchase (auth required)
- `PUT /api/purchases/:id/status` - Update purchase status (auth required)

## 🎨 UI/UX Features

### Design System
- **Color Palette**: Emerald green primary with blue accents
- **Typography**: Modern, clean fonts with proper hierarchy
- **Spacing**: Consistent spacing using Tailwind's scale
- **Animations**: Smooth transitions and micro-interactions

### Responsive Design
- **Mobile-first**: Optimized for mobile devices
- **Tablet & Desktop**: Seamless experience across all screen sizes
- **Touch-friendly**: Large touch targets for mobile users

### Accessibility
- **Keyboard Navigation**: Full keyboard support
- **Screen Readers**: Proper ARIA labels and semantic HTML
- **Color Contrast**: WCAG compliant color contrasts
- **Focus Indicators**: Clear focus states for all interactive elements

## 📱 Pages & Components

### Pages
1. **Landing Page** - Product grid with search and filters
2. **Product Detail** - Detailed product view with seller info
3. **User Profile** - User information and navigation
4. **Cart Page** - Shopping cart with checkout
5. **Add Product** - Form to create new listings
6. **My Listings** - Manage user's product listings
7. **Purchases** - View purchase history
8. **Auth Pages** - Sign in/up with Clerk

### Key Components
- **Navbar** - Responsive navigation with search
- **Footer** - Links and newsletter signup
- **ProductCard** - Reusable product display component
- **SearchFilters** - Advanced filtering options
- **UserMenu** - User profile dropdown

## 🧪 Testing

```bash
# Run frontend tests
npm test

# Run backend tests
cd server && npm test

# Run e2e tests
npm run test:e2e
```

## 🚀 Deployment

### Frontend (Vercel)
1. Connect your repository to Vercel
2. Set environment variables in Vercel dashboard
3. Deploy automatically on push to main branch

### Backend (Railway/Heroku)
1. Create new project on Railway or Heroku
2. Connect your repository
3. Set environment variables
4. Deploy

### Database (MongoDB Atlas)
1. Set up MongoDB Atlas cluster
2. Update connection string in production environment

## 🤝 Contributing

We welcome contributions! Please follow these steps:

1. Fork the repository
2. Create a feature branch (`git checkout -b feature/AmazingFeature`)
3. Commit your changes (`git commit -m 'Add some AmazingFeature'`)
4. Push to the branch (`git push origin feature/AmazingFeature`)
5. Open a Pull Request

### Development Guidelines
- Follow the existing code style
- Write meaningful commit messages
- Add tests for new features
- Update documentation as needed

## 📄 License

This project is licensed under the MIT License - see the [LICENSE](LICENSE) file for details.

## 🌍 Environmental Impact

EcoFinds is committed to sustainability:
- **Reduced Waste**: Extending product lifecycles through resale
- **Carbon Footprint**: Reducing manufacturing demand
- **Community**: Building a sustainable shopping community
- **Education**: Promoting environmental awareness

## 📞 Support

- **Issues**: [GitHub Issues](https://github.com/your-repo/issues)
- **Discussions**: [GitHub Discussions](https://github.com/your-repo/discussions)
- **Email**: support@ecofinds.com
- **Documentation**: [Wiki](https://github.com/your-repo/wiki)

## 🙏 Acknowledgments

- **shadcn/ui** for the beautiful component library
- **Clerk** for seamless authentication
- **Tailwind CSS** for the utility-first CSS framework
- **Framer Motion** for smooth animations
- **React Query** for data fetching and caching
- **MongoDB** for the flexible database solution

---
Demo Video - https://drive.google.com/drive/folders/1Hs3_MLvgesAJPjqonrLg-q-QS8eZ0yqj?usp=drive_link


**Built with 💚 for a sustainable future**

*EcoFinds - Where pre-loved items find new homes*
