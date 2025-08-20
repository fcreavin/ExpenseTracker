# Expense Tracker

A modern, professional expense tracking web application built with Next.js 14, TypeScript, and Tailwind CSS.

## Features

### Core Functionality
- ✅ Add expenses with date, amount, category, and description
- ✅ View expenses in a clean, organized list
- ✅ Filter expenses by date range, category, and search terms
- ✅ Dashboard with spending summaries and analytics
- ✅ Edit and delete existing expenses
- ✅ Export expenses to CSV format

### Categories
- Food
- Transportation  
- Entertainment
- Shopping
- Bills
- Other

### Technical Features
- ✅ Next.js 14 with App Router
- ✅ TypeScript for type safety
- ✅ Tailwind CSS for modern, responsive styling
- ✅ React hooks for state management
- ✅ Form validation for expense inputs
- ✅ Date picker for expense dates
- ✅ Currency formatting
- ✅ localStorage for data persistence
- ✅ Mobile-responsive design
- ✅ Loading states and error handling

## Getting Started

### Prerequisites
- Node.js 18+ and npm

### Installation

1. **Install dependencies**
   ```bash
   npm install
   ```

2. **Start the development server**
   ```bash
   npm run dev
   ```

3. **Open your browser**
   Navigate to [http://localhost:3000](http://localhost:3000) to view the application.

### Production Build

To build for production:
```bash
npm run build
npm start
```

## Usage Guide

### Dashboard
- View your expense summary cards showing total expenses, monthly spending, transaction count, and average per transaction
- See a pie chart breakdown of expenses by category
- Check your recent expenses with quick navigation to view all expenses

### Adding Expenses
1. Navigate to "Add Expense" from the navigation menu
2. Fill in the required fields:
   - **Amount**: Enter the expense amount (must be greater than 0)
   - **Category**: Select from predefined categories
   - **Date**: Choose the expense date (defaults to today)
   - **Description**: Add a description for the expense
3. Click "Add Expense" to save

### Managing Expenses
1. Go to "All Expenses" to view your complete expense list
2. Use the filters to search and filter expenses:
   - **Search**: Find expenses by description or category
   - **Category**: Filter by specific categories
   - **Date Range**: Set from/to dates to filter by time period
3. For each expense, you can:
   - **Edit**: Click the edit icon to modify the expense
   - **Delete**: Click the delete icon to remove the expense (with confirmation)

### Exporting Data
- Click "Export CSV" in the navigation to download your expenses as a CSV file
- The CSV includes Date, Amount, Category, and Description columns

## Project Structure

```
src/
├── app/                    # Next.js App Router pages
│   ├── add/               # Add expense page
│   ├── expenses/          # View all expenses page
│   ├── layout.tsx         # Root layout
│   └── page.tsx           # Dashboard page
├── components/            # React components
│   ├── CategoryChart.tsx  # Pie chart for expense categories
│   ├── ExpenseFilters.tsx # Filtering controls
│   ├── ExpenseForm.tsx    # Form for adding/editing expenses
│   ├── ExpenseList.tsx    # List view of expenses
│   ├── Layout.tsx         # Main layout wrapper
│   ├── Navigation.tsx     # Navigation bar
│   ├── RecentExpenses.tsx # Recent expenses widget
│   └── SummaryCards.tsx   # Dashboard summary cards
├── contexts/              # React contexts
│   └── ExpenseContext.tsx # Global expense state management
├── lib/                   # Utility functions
│   ├── storage.ts         # localStorage service
│   └── utils.ts           # General utilities
└── types/                 # TypeScript type definitions
    └── index.ts           # Application types
```

## Data Storage

The application uses browser localStorage to persist expense data. This means:
- Data is stored locally in your browser
- Data persists between sessions
- Data is only accessible from the same browser/device
- No server or database required

## Browser Compatibility

This application works on all modern browsers that support:
- ES2018+ JavaScript features
- CSS Grid and Flexbox
- localStorage API

## Testing the Application

To test all features:

1. **Dashboard**: Visit the homepage to see summary cards and charts (will be empty initially)
2. **Add Expenses**: Go to /add and create several test expenses with different categories and dates
3. **View Expenses**: Go to /expenses to see your expense list and test the search/filter functionality
4. **Edit/Delete**: Use the edit and delete buttons on expense items
5. **Export**: Click "Export CSV" to download your data
6. **Responsive**: Test on different screen sizes to verify mobile responsiveness

## Deploy on Vercel

The easiest way to deploy your Next.js app is to use the [Vercel Platform](https://vercel.com/new?utm_medium=default-template&filter=next.js&utm_source=create-next-app&utm_campaign=create-next-app-readme) from the creators of Next.js.

Check out the [Next.js deployment documentation](https://nextjs.org/docs/app/building-your-application/deploying) for more details.
