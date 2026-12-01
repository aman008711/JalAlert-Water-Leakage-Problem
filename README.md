# JalAlert - Water Leakage Reporting and Management System

JalAlert is a full-stack web application designed to empower citizens to report water leakage issues in their localities by uploading photographs, providing location details, and tracking complaint status in real-time. Administrators can oversee reported issues, update resolution progress, and dispatch maintenance workflows.

---

## Technology Stack

- **Frontend:** React.js, Vite
- **Styling:** Tailwind CSS
- **Icons:** Lucide React
- **Backend:** Node.js, Express.js
- **Database:** MongoDB with Mongoose
- **Authentication:** JSON Web Tokens (JWT), bcrypt
- **File Uploads:** Multer

---

## Project Structure

```text
JalAlert Water Leakage Problem/
├── client/
│   ├── public/
│   ├── src/
│   │   ├── components/      # Reusable UI components
│   │   ├── pages/           # Page view components
│   │   ├── services/        # API service layer
│   │   ├── context/         # Application state contexts
│   │   ├── utils/           # Helper utilities
│   │   ├── App.jsx          # Root component
│   │   ├── index.css        # Global styles & Tailwind configuration
│   │   └── main.jsx         # Application entry point
│   ├── index.html
│   ├── package.json
│   └── vite.config.js
│
├── server/
│   ├── src/
│   │   ├── config/          # Database and service configurations
│   │   ├── controllers/     # Route logic controllers
│   │   ├── middleware/      # Auth, upload, and validation middleware
│   │   ├── models/          # Mongoose data schemas
│   │   ├── routes/          # Express route definitions
│   │   ├── utils/           # Utility functions
│   │   └── server.js        # Server entry point
│   ├── uploads/             # Temporary/local storage for uploaded images
│   ├── .env.example         # Example environment variables
│   ├── .gitignore
│   └── package.json
│
├── .gitignore
└── README.md
```

---

## Getting Started

### Prerequisites

- [Node.js](https://nodejs.org/) (v18 or higher recommended, tested on v22)
- [MongoDB](https://www.mongodb.com/) (Local instance or MongoDB Atlas cluster)

---

### Backend Setup (`server`)

1. **Navigate to the server directory:**
   ```bash
   cd server
   ```

2. **Install dependencies:**
   ```bash
   npm install
   ```

3. **Configure Environment Variables:**
   Copy `.env.example` to `.env` and fill in your values:
   ```bash
   cp .env.example .env
   ```
   Default values:
   ```env
   PORT=5000
   MONGODB_URI=mongodb://localhost:27017/jalalert
   JWT_SECRET=your_jwt_secret_key_here
   ```

4. **Start the development server:**
   ```bash
   npm run dev
   ```
   *The server runs by default on `http://localhost:5000`.*
   *Health check endpoint: `GET http://localhost:5000/api/health`.*

---

### Frontend Setup (`client`)

1. **Navigate to the client directory:**
   ```bash
   cd client
   ```

2. **Install dependencies:**
   ```bash
   npm install
   ```

3. **Start the development server:**
   ```bash
   npm run dev
   ```
   *The frontend runs by default on `http://localhost:5173`.*

4. **Build for production:**
   ```bash
   npm run build
   ```

---

## Available Scripts

### Client (`client/package.json`)
- `npm run dev`: Starts the Vite development server with Hot Module Replacement (HMR).
- `npm run build`: Bundles the client application for production.
- `npm run preview`: Locally previews the production build.

### Server (`server/package.json`)
- `npm run dev`: Starts the Express server with `nodemon` for auto-restart on changes.
- `npm start`: Runs the production server using `node src/server.js`.
