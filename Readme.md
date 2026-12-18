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



### Steps of Building this

1. Create PostgreSQL database tables.
2. Set up the Express server backend.
3. Set up the React frontend.
4. Create React components for Sidebar, Billing, Dashboard, Inventory and Product Management.
5. Set up routing for each page.
6. Write controller functions and SQL queries for accessing and updating database tables.
7. Style fonts and layouts.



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


**1. create a .env file inside backend folder and fill this:**

```bash
DB_USER=postgres
DB_HOST=localhost
DB_NAME=ShelfSmart
DB_PASSWORD=your_password
DB_PORT=5432
```

create a db in pg admin named ShelfSmart and run the script given in the backend folder.


**2. Install frontend dependencies**

```bash
cd frontend
npm install
```

**3. Install backend dependencies**

```bash
cd ..
cd backend
npm install
```

**4. Start the backend server**

```bash
npm run dev
```

**5. Open a new terminal and start the frontend**

```bash
cd ..
cd frontend
npm run dev
```

The frontend and backend development servers will now be running.

got to localhost 3000


## Automated Testing

ShelfSmart uses **Jest** and **Supertest** to perform backend integration testing with PostgreSQL.

### Running Tests

Steps:
1)create a database shelfsmart_test
2)make a .env.test file inside backend folder and fill this
DB_USER=postgres
DB_HOST=localhost
DB_NAME=shelfsmart_test
DB_PASSWORD=your_password
DB_PORT=5432
3)run the script given in the backend folder to create tables
4)run this inside backend folder:

```bash
npm test
```

### Test Cases


The following automated tests are implemented:

1. **Successful Bill Creation** – Verifies that a bill is saved successfully and product stock is reduced accordingly.
2. **Insufficient Stock Validation** – Verifies that the entire bill is rejected when any product has insufficient stock, without making any database changes.
3. **Multiple Product Billing** – Verifies that bills containing multiple products are saved correctly and the stock quantities of all products are updated.

All three automated tests pass successfully.


### Database Configuration

Make sure PostgreSQL is running and the required database and tables have been created.

Configure your database connection details in the backend environment file (`.env`) before starting the application.



## Project Goal

ShelfSmart is designed as a lightweight billing and inventory management solution for a single retail shop, helping simplify everyday shop operations.

database tables:
![alt text](image-1.png)
![alt text](image-2.png)
![alt text](image-3.png)
