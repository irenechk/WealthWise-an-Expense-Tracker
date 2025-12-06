# WealthWise AI 💰✨

**Your intelligent companion for smarter spending, automated insights, and effortless financial mastery.**

WealthWise is a modern, AI-powered personal finance tracker built with **React**, **TypeScript**, and **Google Gemini AI**. It goes beyond simple expense logging by offering voice commands, receipt scanning, predictive analytics for shopping, and social spending features.

![WealthWise Dashboard Mockup](https://via.placeholder.com/1200x600?text=WealthWise+Dashboard+Preview)

## 🚀 Key Features

### 🧠 AI-Powered Automation
*   **Receipt Scanning:** Upload a photo of your receipt, and the AI automatically extracts the store name, date, total, and items, and categorizes the expense.
*   **Voice Expense Entry:** Just say "Spent 500 on dinner at Pizza Hut" and the app parses the details automatically.
*   **Smart Product Analysis:** Enter a product name, and the AI estimates its market price and category.
*   **Financial Insights:** Get personalized warnings about overspending, saving suggestions, and praise when you stay under budget.
*   **AI Budget Butler:** A built-in chatbot assistant ready to answer questions about your finances.

### 📊 Comprehensive Dashboard
*   **Real-time Status:** View remaining budget, total monthly spend, and daily trends.
*   **Visualizations:** Interactive charts for category breakdowns and spending history.
*   **Savings Jars:** Visualize your progress towards monthly and yearly savings goals with animated jars.

### 🛍️ Smart Wishlist
*   **Price Prediction:** AI predicts if a product's price will drop, rise, or stay stable.
*   **Price Drop Alerts:** Get notified when an item in your wishlist drops below your target price.
*   **Auto-Price Detection:** Automatically estimates current market prices for wishlist items.

### 👥 Social Spending Map
*   **Bill Splitting:** Track shared expenses with friends.
*   **Debt Tracking:** See exactly who owes whom (I Owe You / You Owe Me).
*   **Settle Up:** One-click option to clear debts when payments are made.

### 💳 Digital Wallet
*   **Bank Integration:** Simulate deposits and view transaction history.
*   **QR Code:** Receive money via a personal QR code (simulation).
*   **Budget Control:** Adjust your monthly budget directly from the wallet.

### ⚙️ User Customization
*   **Multi-User Support:** Secure login and sign-up with local data isolation.
*   **Dark Mode:** Beautifully designed dark theme for night-time usage.
*   **Currency Support:** Toggle between ₹ (INR), $ (USD), € (EUR), and £ (GBP).

---

## 🛠️ Tech Stack

*   **Frontend Framework:** React 19
*   **Language:** TypeScript
*   **Styling:** Tailwind CSS
*   **AI Integration:** Google Gemini API (`@google/genai`)
*   **Charts:** Recharts
*   **Icons:** Lucide React
*   **State Management:** React Context API + LocalStorage
*   **Speech Recognition:** Web Speech API

---

## 🏁 Getting Started

### Prerequisites
*   Node.js (v16 or higher)
*   A Google Gemini API Key (Get it from [Google AI Studio](https://aistudio.google.com/))

### Installation

1.  **Clone the repository**
    ```bash
    git clone https://github.com/yourusername/wealthwise.git
    cd wealthwise
    ```

2.  **Install dependencies**
    ```bash
    npm install
    ```

3.  **Configure Environment Variables**
    Create a `.env` file in the root directory and add your API key:
    ```env
    REACT_APP_API_KEY=your_gemini_api_key_here
    # Or if using Vite
    VITE_API_KEY=your_gemini_api_key_here
    ```

4.  **Run the application**
    ```bash
    npm start
    # Or if using Vite
    npm run dev
    ```

---

## 📖 Usage Guide

1.  **Sign Up:** Create a new account on the Welcome screen. Your data is stored locally in your browser.
2.  **Add Expenses:**
    *   **Manual:** Type in details. Use the "Auto-fill" button to let AI guess prices.
    *   **Voice:** Click the Mic icon and speak naturally.
    *   **Scan:** Upload a receipt image.
3.  **Set Goals:** Go to Settings to define your monthly budget and savings targets.
4.  **Track Friends:** Go to the Social tab to add friends and split bills.
5.  **Check Insights:** Visit the AI Insights tab for a financial health check-up.

---

## 🔒 Privacy Note
WealthWise stores all user data (expenses, friends, settings) in your browser's **LocalStorage**. No financial data is sent to any external server other than the prompt text/images sent to the Google Gemini API for processing.

---

## 📄 License
This project