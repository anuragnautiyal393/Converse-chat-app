# 💬 Converse

### Connect. Chat. Converse.

**Converse** is a full-stack, real-time messaging application built with the MERN stack and Socket.IO. It brings together instant communication, live user presence, message status updates and file sharing in a responsive chat experience.

<p align="center">
  <img src="https://img.shields.io/badge/React-19-61DAFB?style=for-the-badge&logo=react&logoColor=white" alt="React"/>
  <img src="https://img.shields.io/badge/Node.js-24-339933?style=for-the-badge&logo=nodedotjs&logoColor=white" alt="Node.js"/>
  <img src="https://img.shields.io/badge/Express-5-000000?style=for-the-badge&logo=express&logoColor=white" alt="Express"/>
  <img src="https://img.shields.io/badge/MongoDB-Database-47A248?style=for-the-badge&logo=mongodb&logoColor=white" alt="MongoDB"/>
  <img src="https://img.shields.io/badge/Socket.IO-Realtime-010101?style=for-the-badge&logo=socketdotio&logoColor=white" alt="Socket.IO"/>
</p>

<p align="center">
  <strong>A hands-on full-stack project exploring real-time systems, authentication, API design and modern frontend development.</strong>
</p>

---

## 📌 Table of Contents

- [Overview](#-overview)
- [Features](#-features)
- [System Architecture](#-system-architecture)
- [Real-Time Messaging Flow](#-real-time-messaging-flow)
- [Technology Stack](#-technology-stack)
- [Project Structure](#-project-structure)
- [Getting Started](#-getting-started)
- [Environment Configuration](#-environment-configuration)
- [Available Scripts](#-available-scripts)
- [Security](#-security)
- [Future Improvements](#-future-improvements)

---

## 🚀 Overview

Converse is designed to provide a smooth messaging experience while demonstrating how a modern full-stack application works behind the scenes.

The application combines a React frontend with a Node.js and Express backend, MongoDB for persistent data storage, and Socket.IO for real-time communication.

Rather than relying exclusively on traditional HTTP requests, Converse uses persistent socket connections to support live messaging and user activity updates.

The project focuses on:

- Building a complete authentication workflow.
- Designing RESTful backend functionality.
- Implementing event-driven communication.
- Managing real-time application state.
- Handling file uploads and external cloud services.
- Structuring a maintainable React application.

## ✨ Features

### 🔐 Authentication & User Management

- User registration and login.
- JWT-based authentication.
- Protected application routes.
- Password hashing using bcrypt.
- Profile information editing.

### 💬 Real-Time Messaging

- Instant message delivery with Socket.IO.
- One-to-one conversations.
- Persistent message history.
- Latest-message previews in the conversation sidebar.
- Real-time conversation updates.

### ⚡ Live Communication Indicators

- Real-time typing indicators.
- Online and offline user presence.
- Last-seen timestamps.
- Message read receipts.

### 📎 File Sharing

- Image and document uploads.
- Cloud-based media storage using Cloudinary.
- File upload handling through Multer.

### 🎨 User Experience

- Component-based React architecture.
- Responsive chat interface.
- Theme switching.
- Loading states and toast notifications.
- Protected and public-only navigation routes.

---

## 🏗️ System Architecture

Converse follows a client-server architecture with a separate frontend and backend.

```mermaid
flowchart TB
    U["👤 User"] --> FE["React Frontend<br/>Vite"]
    
    FE -->|"HTTP / REST API"| BE["Express Backend<br/>Node.js"]
    FE <-->|"WebSocket Events"| SO["Socket.IO"]
    
    BE --> DB[("MongoDB<br/>Mongoose")]
    BE --> CL["Cloudinary<br/>File Storage"]
    
    SO <--> BE
    
    style FE fill:#dbeafe,stroke:#2563eb,color:#172554
    style BE fill:#d1fae5,stroke:#059669,color:#064e3b
    style SO fill:#fef3c7,stroke:#d97706,color:#78350f
    style DB fill:#dcfce7,stroke:#16a34a,color:#14532d
    style CL fill:#ede9fe,stroke:#7c3aed,color:#4c1d95
```

### Architecture Components

| Component | Responsibility |
|---|---|
| React + Vite | User interface and client-side application |
| Express | HTTP API and backend routing |
| Socket.IO | Real-time communication |
| MongoDB | Persistent application data |
| Mongoose | MongoDB object modelling |
| Cloudinary | Media storage and delivery |
| JWT | Authentication |
| Multer | File upload processing |

## ⚡ Real-Time Messaging Flow

The following diagram illustrates the general message lifecycle in Converse.

```mermaid
sequenceDiagram
    autonumber
    participant A as Sender
    participant F as React Client
    participant S as Socket.IO Server
    participant D as MongoDB
    participant R as Receiver

    A->>F: Compose and send message
    F->>S: Send message event
    S->>D: Persist message
    D-->>S: Saved message
    S-->>F: Confirm/update sender
    S-->>R: Deliver message
    R->>F: Update conversation UI
    R-->>S: Read status update
    S-->>F: Update read receipt
```

*This diagram represents the high-level communication lifecycle; implementation details are handled by the application's backend controllers and socket configuration.*

## 🛠️ Technology Stack

### Frontend

- **React 19** — Component-based user interface.
- **Vite** — Frontend development and build tooling.
- **React Router** — Client-side routing.
- **Axios** — HTTP requests.
- **Socket.IO Client** — Real-time client communication.
- **Tailwind CSS** — Utility-first styling.
- **React Hot Toast** — Application notifications.

### Backend

- **Node.js** — JavaScript runtime.
- **Express 5** — Backend application framework.
- **Socket.IO** — Real-time event communication.
- **Mongoose** — MongoDB object modelling.
- **JSON Web Token** — Authentication.
- **bcrypt** — Password hashing.
- **Multer** — File upload middleware.
- **Cloudinary SDK** — Cloud media integration.

### Database & Infrastructure

- **MongoDB** — Database.
- **Cloudinary** — Media storage.
- **Git & GitHub** — Version control and source hosting.

---

## 📁 Project Structure

```text
Converse/
│
├── chat-backend/
│   │
│   ├── config/
│   │   ├── cloudinary.js
│   │   └── socket.js
│   │
│   ├── controllers/
│   │   ├── authControllers.js
│   │   ├── messageController.js
│   │   └── userControllers.js
│   │
│   ├── middleware/
│   │   ├── authMiddleware.js
│   │   └── uploadMiddleware.js
│   │
│   ├── models/
│   │   ├── Conversation.js
│   │   ├── Message.js
│   │   └── User.js
│   │
│   ├── routes/
│   │   ├── authRoutes.js
│   │   ├── messageRoutes.js
│   │   └── userRoutes.js
│   │
│   ├── utils/
│   │   └── generatedToken.js
│   │
│   ├── server.js
│   ├── package.json
│   └── .env.example
│
├── chat-frontend/
│   │
│   ├── src/
│   │   ├── api/
│   │   ├── components/
│   │   │   ├── auth/
│   │   │   ├── chat/
│   │   │   ├── common/
│   │   │   ├── layout/
│   │   │   └── skeletons/
│   │   │
│   │   ├── context/
│   │   ├── hooks/
│   │   ├── pages/
│   │   ├── styles/
│   │   ├── utils/
│   │   ├── App.jsx
│   │   └── main.jsx
│   │
│   └── package.json
│
├── .gitignore
└── README.md
```

---

## ⚙️ Getting Started

Follow these instructions to run Converse locally.

### Prerequisites

Make sure you have the following installed:

- [Node.js](https://nodejs.org/)
- npm
- [MongoDB](https://www.mongodb.com/) database
- [Cloudinary](https://cloudinary.com/) account for media uploads

### 1. Clone the Repository

```bash
git clone https://github.com/anuragnautiyal393/Converse-chat-app
cd Converse
```

### 2. Set Up the Backend

```bash
cd chat-backend
npm install
```

Create a `.env` file inside the `chat-backend` directory using `.env.example` as a reference.

Add your environment configuration:

```env
PORT=5000
MONGO_URI=your_mongodb_connection_string
JWT_SECRET=your_secret_here

CLOUDINARY_CLOUD_NAME=your_cloud_name
CLOUDINARY_API_KEY=your_api_key
CLOUDINARY_API_SECRET=your_api_secret
```

Start the backend development server:

```bash
npm run dev
```

### 3. Set Up the Frontend

Open a separate terminal:

```bash
cd chat-frontend
npm install
npm run dev
```

Vite will display a local development URL in the terminal.

Open that URL in your browser to access Converse.

> **Note:** Ensure that the frontend's API and Socket.IO client configuration point to the backend server address. Configure any required frontend environment variables according to the application's client configuration.

---

## 📜 Available Scripts

### Backend Scripts

| Command | Description |
|---|---|
| `npm run dev` | Start the backend with Nodemon |
| `npm start` | Start the backend normally |

### Frontend Scripts

| Command | Description |
|---|---|
| `npm run dev` | Start the Vite development server |
| `npm run build` | Generate a production build |
| `npm run preview` | Preview the production build |
| `npm run lint` | Run ESLint checks |

---

## 🔒 Security

Security considerations implemented in Converse include:

- JWT-based authentication.
- Password hashing using bcrypt.
- Protected backend routes.
- Environment-based secret configuration.
- Git ignore rules for environment files and dependencies.
- Authentication-aware frontend routing.

**Important:** Never commit real environment credentials, database connection strings, API keys or JWT secrets.

---

## 🗺️ Future Improvements

Potential features for future development:

- [ ] Group conversations.
- [ ] Message editing and deletion.
- [ ] Message reactions.
- [ ] Improved search across conversations.
- [ ] Enhanced media preview experience.
- [ ] Automated backend testing.
- [ ] Docker-based development environment.
- [ ] Continuous integration and deployment.

---

## 🤝 Contributing

Contributions, suggestions and improvements are welcome.

If you would like to contribute:

1. Fork the repository.
2. Create a feature branch.
3. Make your changes.
4. Test your implementation.
5. Submit a pull request with a clear description.

---

## 👨‍💻 Author

**Anurag Nautiyal**

Full-stack development project built to explore modern web technologies, real-time communication and scalable application architecture.

---

<p align="center">
  <strong>💬 Converse</strong>
  <br/>
  <em>Built with curiosity, persistence and a passion for development.</em>
</p>