# ShelfSmart

A simple billing and stock management application for small retail shops, built using the **PERN Stack (PostgreSQL, Express.js, React.js, Node.js)**.

ShelfSmart helps shop owners manage products, track stock, handle billing, record purchases, and maintain sales information through a simple interface.

## Tech Stack

- **PostgreSQL** – Database
- **Express.js** – Backend framework
- **React.js** – Frontend library
- **Node.js** – Backend runtime
- **Tailwind CSS** – Frontend styling

## Features

- **Dashboard** – Overview of shop activities and stock information.
- **Items & Stock** – Add, view, edit, and manage products and their stock quantities.
- **Billing** – Search products, add them to bills, adjust quantities, and calculate totals.
- **Past Bills** – View previously generated bills.
- **Purchases** – Manage product purchases and stock updates.
- **Database Management** – Store product, billing, and stock information using PostgreSQL.



## Steps of Building this

1)PostgreSQL database tables defining 
2)setup express server backend
3)setup react frontend
4)Make React components of sidebar,billing,dashboard,inventory product management.
5)Setup routing to each page 
6)write controllers function and queries for accessing,updating, database tables
7)styling fonts,layouting



## Project Structure

```text
ShelfSmart/
│
├── frontend/
│   ├── src/
│   └── package.json
│
├── backend/
│   ├── package.json
│   └── ...
│
└── README.md
```

## Getting Started

### Prerequisites

Make sure you have installed:

- Node.js
- npm
- PostgreSQL

### Installation & Running

**1. Install frontend dependencies**

```bash
cd frontend
npm install
```

**2. Install backend dependencies**

```bash
cd ..
cd backend
npm install
```

**3. Start the backend server**

```bash
npm run dev
```

**4. Open a new terminal and start the frontend**

```bash
cd ..
cd frontend
npm run dev
```

The frontend and backend development servers will now be running.

### Database Configuration

Make sure PostgreSQL is running and the required database and tables have been created.

Configure your database connection details in the backend environment file (`.env`) before starting the application.

## Project Goal

ShelfSmart is designed as a lightweight billing and inventory management solution for a single retail shop, helping simplify everyday shop operations.