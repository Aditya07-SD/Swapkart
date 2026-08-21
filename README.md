# 🛒 Swapkart — Full-Stack MERN E-Commerce Platform

A modern full-stack e-commerce platform built using the **MERN stack**, featuring user authentication, product management, shopping cart, order processing, Razorpay payments, admin dashboard, and a time-based product exchange system.

## 🌐 Live Demo

🚀 **[Visit Swapkart](https://swapkart-frontend.onrender.com/)**

> The application is deployed using Render.

---

## ✨ Features

### 👤 User Features

* User registration and login
* JWT-based authentication
* Browse products and collections
* Product details and size selection
* Add/remove products from cart
* Update cart quantities
* Order placement
* Order history
* Product exchange functionality
* 3-hour exchange window

### 💳 Payment

* Razorpay payment gateway integration
* Secure order creation
* Payment verification

### 🛠️ Admin Features

* Admin authentication
* Add new products
* Delete products
* Manage product inventory
* View customer orders
* Update order status

### ⚡ Technical Features

* RESTful APIs
* MongoDB database
* JWT authentication
* Responsive UI
* Environment-based configuration
* Separate frontend, backend and admin applications




## 🧰 Tech Stack

### Frontend

* React.js
* JavaScript
* Tailwind CSS
* Axios
* React Router

### Backend

* Node.js
* Express.js
* REST APIs
* JWT Authentication

### Database

* MongoDB
* Mongoose

### Payment

* Razorpay

### Tools & Deployment

* Git
* GitHub
* VS Code
* Render

---

## 📁 Project Structure

```text
Swapkart/
│
├── admin/
│   ├── src/
│   ├── public/
│   └── package.json
│
├── backend/
│   ├── config/
│   ├── controllers/
│   ├── jobs/
│   ├── middleware/
│   ├── models/
│   ├── routes/
│   ├── server.js
│   └── package.json
│
├── frontend/
│   ├── src/
│   ├── public/
│   └── package.json
│
├── .gitignore
└── README.md
```

---

## 🔄 Application Architecture

```text
                    ┌─────────────────┐
                    │     User        │
                    └────────┬────────┘
                             │
                             ▼
                    ┌─────────────────┐
                    │ React Frontend  │
                    └────────┬────────┘
                             │
                         REST API
                             │
                             ▼
                    ┌─────────────────┐
                    │ Express / Node  │
                    │     Backend     │
                    └───────┬─────────┘
                            │
                 ┌──────────┴──────────┐
                 ▼                     ▼
          ┌─────────────┐       ┌─────────────┐
          │   MongoDB   │       │   Razorpay  │
          └─────────────┘       └─────────────┘
```

---

## 🚀 Getting Started

### 1. Clone the repository

```bash
git clone https://github.com/YOUR_USERNAME/Swapkart.git
cd Swapkart
```

### 2. Install backend dependencies

```bash
cd backend
npm install
```

### 3. Install frontend dependencies

```bash
cd ../frontend
npm install
```

### 4. Install admin dependencies

```bash
cd ../admin
npm install
```

---

## 🔐 Environment Variables

Create a `.env` file in the required directories.

### Backend

```env
MONGODB_URI=
JWT_SECRET=
RAZORPAY_KEY_ID=
RAZORPAY_KEY_SECRET=
CLOUDINARY_CLOUD_NAME=
CLOUDINARY_API_KEY=
CLOUDINARY_API_SECRET=
```

### Frontend

```env
VITE_BACKEND_URL=
```

> Never commit your actual `.env` files or API keys to GitHub.

---

## ▶️ Running Locally

### Backend

```bash
cd backend
npm start
```

### Frontend

```bash
cd frontend
npm run dev
```

### Admin

```bash
cd admin
npm run dev
```

---

## ☁️ Deployment

The application is deployed using **Render**.

* Frontend → Render Static Site
* Backend → Render Web Service
* Database → MongoDB
* Payment Gateway → Razorpay

### Live Application

🚀 **[Swapkart Live Demo](https://swapkart-frontend.onrender.com/)**

---

## 🔮 Future Improvements

* Product reviews and ratings
* Wishlist functionality
* Advanced product filtering
* Coupon and discount system
* Email notifications
* Order tracking
* Improved recommendation system
* Mobile application

---

## 👨‍💻 Developer

**Aditya**

Full-Stack Developer | MERN Stack

---

⭐ If you find this project interesting, consider giving the repository a star!
