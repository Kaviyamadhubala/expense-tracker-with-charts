# Expense Tracker with Charts

A responsive and user-friendly web application built using React.js and Firebase to manage daily expenses, monitor monthly budgets, visualize spending patterns, and generate PDF reports.

## 🚀 Features

- **Google Authentication:** Secure login and logout using Firebase Authentication.
- **Expense Management:** Add, edit, and delete daily expenses.
- **Expense Categories:** Organize expenses into Food, Travel, Shopping, Education, Healthcare, Entertainment, Bills, and Others.
- **Dashboard:** View total expenses, monthly expenses, and total transactions.
- **Interactive Charts:** Visualize spending using bar charts, pie charts, and line charts.
- **Budget Management:** Set monthly budgets and monitor spending.
- **Budget Alerts:** Track remaining budget and percentage spent.
- **Multi-Currency Support:** View expenses in INR, USD, EUR, and GBP.
- **PDF Export:** Download expense reports as PDF files.
- **Cloud Database:** Store and retrieve user expenses securely using Firebase Firestore.
- **Responsive Design:** Access the application on desktop and mobile devices.

## 🛠️ Technologies Used

### Frontend
- React.js
- JavaScript
- HTML5
- CSS3

### Backend and Database
- Firebase Authentication
- Firebase Firestore

### Libraries
- Chart.js
- react-chartjs-2
- jsPDF
- jspdf-autotable

### Development Tools
- Visual Studio Code
- Git
- GitHub
- Vite
- npm

## 📂 Project Structure

```text
expense-tracker-with-charts/
│
├── frontend/
│   ├── src/
│   │   ├── components/
│   │   ├── context/
│   │   ├── firebase/
│   │   ├── pages/
│   │   ├── App.jsx
│   │   ├── main.jsx
│   │   └── index.css
│   │
│   ├── public/
│   ├── package.json
│   └── .env
│
├── .gitignore
└── README.md
```

## ⚙️ Installation and Setup

### 1. Clone the Repository

```bash
git clone https://github.com/Kaviyamadhubala/expense-tracker-with-charts.git
```

### 2. Navigate to the Frontend Folder

```bash
cd expense-tracker-with-charts/frontend
```

### 3. Install Dependencies

```bash
npm install
```

### 4. Configure Firebase

Create a Firebase project in the Firebase Console.

Enable:
- Google Authentication
- Cloud Firestore

Create a `.env` file inside the `frontend` folder and add your Firebase configuration:

```env
VITE_FIREBASE_API_KEY=your_api_key
VITE_FIREBASE_AUTH_DOMAIN=your_auth_domain
VITE_FIREBASE_PROJECT_ID=your_project_id
VITE_FIREBASE_STORAGE_BUCKET=your_storage_bucket
VITE_FIREBASE_MESSAGING_SENDER_ID=your_sender_id
VITE_FIREBASE_APP_ID=your_app_id
```

Replace these placeholder values with your own Firebase configuration.

**Note:** Never upload your actual `.env` file or private credentials to GitHub.

### 5. Run the Application

```bash
npm run dev
```

Open the local URL displayed in your terminal, usually:

```text
http://localhost:5173
```

## 📊 Application Modules

1. User Authentication
2. Expense Management
3. Dashboard and Summary
4. Expense Visualization
5. Monthly Budget Management
6. Multi-Currency Conversion
7. PDF Report Generation

## 🔐 Security

- Firebase Authentication protects user accounts.
- Firestore security rules restrict users to their own expense and budget data.
- Firebase configuration is maintained in environment variables.

## 🎯 Project Objective

The main objective of this project is to develop a simple and efficient expense management application that helps users record daily expenses, analyze spending habits, manage monthly budgets, and maintain better financial awareness.

## 👩‍💻 Developer

**M. Kaviyamadhubala**

GitHub: [Kaviyamadhubala](https://github.com/Kaviyamadhubala)

## 📄 License

This project is created for educational and learning purposes.