# SmartNest

SmartNest is a Roommate Finance & Shared Living Management Platform. Built natively on Next.js 16 and Supabase, it provides a comprehensive suite of tools for managing shared expenses, utility bills, meal attendance, household inventory, and member settlements.

## Table of Contents

- [Features](#features)
- [Architecture & Tech Stack](#architecture--tech-stack)
- [Database Schema & Structure](#database-schema--structure)
- [Local Development Setup](#local-development-setup)
- [Environment Variables](#environment-variables)
- [Usage Workflow](#usage-workflow)

## Features

- **Household Management**: Create and join shared households. Manage user roles (Admin vs Member).
- **Expense Tracking & Splits**: Record shared expenses with automated split type calculations (Equal, Percentage, Custom).
- **Recurring Bills**: Track utility algorithms, countdown days until due date, and isolate Paid By functionality.
- **Meal & Mess Attendance**: Matrix interface for daily meal tracking providing automated per-user cost generation.
- **Inventory & Shopping List**: Manage stock levels, low-quantity threshold warnings, and automatically sync with a shared shopping list.
- **Settlement Engine**: Calculate member-to-member debts and record settlement transactions securely.
- **Analytics Dashboard**: Dynamic metrics charting your monthly spending categories utilizing Recharts.

## Architecture & Tech Stack

- **Framework**: Next.js 16 (App Router)
- **Language**: TypeScript (Strict Mode)
- **Styling**: Tailwind CSS 4 & Custom CSS Variables (Premium Dark Theme)
- **UI Components**: shadcn/ui & Base UI
- **State Management**: React Hook Form, Context API
- **Data Validation**: Zod
- **Backend & Database**: Supabase (PostgreSQL)

## Database Schema & Structure

The underlying data layer utilizes PostgreSQL deployed via Supabase. The core relational models include:

1. **Users**: Core identities driving the application.
2. **Households**: Group identifier connecting users, expenses, and inventory.
3. **House Members**: Relational link enforcing roles and access control.
4. **Expenses & Splits**: Primary atomic transaction logging with relational ledger records.
5. **Bills**: Specialized tracking for recurring flat-rate utility interactions.
6. **Meals & Attendance**: Relational map tracking daily meal participation.
7. **Inventory & Shopping**: Twin tables controlling current home stock versus required purchases.
8. **Settlements**: Ledger for inter-user debt completion.

## Local Development Setup

To run the platform locally, follow these steps:

1. **Clone the repository**
   ```bash
   git clone https://github.com/Rushilz98/Dbs-project.git
   cd smartnest
   ```

2. **Install all dependencies**
   ```bash
   npm install
   ```

3. **Configure the environment**
   Create a `.env.local` file explicitly mirroring the variables detailed in the Environment Variables section below.

4. **Start the development server**
   ```bash
   npm run dev
   ```

The application will launch on http://localhost:3000.

## Environment Variables

Copy the following template and insert your respective Supabase credentials inside the relative root directory named `.env.local`.

```env
NEXT_PUBLIC_SUPABASE_URL=YOUR_SUPABASE_URL
NEXT_PUBLIC_SUPABASE_ANON_KEY=YOUR_SUPABASE_ANON_KEY
```

## Usage Workflow

Upon launching the application, unauthenticated sessions will be presented with a landing interface allowing for Mock Household Creation or Joining. 

By default, the active session queries your Supabase database. Ensure the SQL schema has been executed on your Supabase dashboard to prevent table-not-found errors during routing. Navigate through the sidebar links to observe real-time CRUD operations mapping natively back to your PostgreSQL instance.
