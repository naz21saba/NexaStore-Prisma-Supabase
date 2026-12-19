NEXASTORE - NESTJS + PRISMA + SUPABASE
========================================

Architecture
------------
Bootstrap frontend
    ↓ fetch()
NestJS Controller
    ↓
NestJS Service
    ↓
Prisma ORM
    ↓
Supabase PostgreSQL

The frontend is the same NexaStore UI from the previous task.
The backend no longer stores data in temporary JavaScript arrays.

Persistent database tables
--------------------------
products
users
reviews
cart_items
orders
order_items

IMPORTANT
---------
This project uses Prisma to connect directly to Supabase PostgreSQL.

You DO NOT need:
- Supabase anon key
- Supabase service_role key
- Supabase JavaScript client

For this assignment, Prisma talks to the PostgreSQL database using PostgreSQL connection strings.

SETUP
=====

1. Create a Supabase project.

2. In Supabase, open the database connection information.

You need TWO PostgreSQL URLs:

DATABASE_URL
Use the Transaction Pooler connection, normally port 6543.
This is used by the running NestJS application.

DIRECT_URL
Use the Session Pooler connection, normally port 5432.
This is used by Prisma migration/admin commands.

3. Open a terminal in:
backend

4. Run exactly:

npm install

npm run setup:env

The setup command will ask you to paste DATABASE_URL and DIRECT_URL.
It creates .env and generates Prisma Client.

5. Check the connection:

npm run db:check

Expected:
Database connection successful.

6. Create the tables in Supabase:

npm run db:migrate

7. Add the starting products and reviews:

npm run db:seed

8. Start NestJS:

npm run start:dev

Expected:
NexaStore API running on http://localhost:3000
Database: Supabase PostgreSQL through Prisma ORM

9. Open frontend/index.html with Live Server.

TEST
====
Home:
GET /products reads products from Supabase.

Add to Cart:
POST /cart creates/updates cart_items in Supabase.

Cart:
GET /cart reads cart_items and their related products.

Edit Cart:
PUT /cart/:id changes quantity in Supabase.

Remove:
DELETE /cart/:id deletes a row from Supabase.

Signup:
POST /signup creates a users row.

Login:
POST /login reads the users table.

Reviews:
GET /reviews and POST /reviews use the reviews table.

Checkout:
POST /checkout creates:
- one orders row
- related order_items rows
and clears cart_items.

VIVA
====
What is Supabase?
Supabase is the platform hosting my PostgreSQL database.

What is Prisma?
Prisma is the ORM used by my NestJS services to read and write the PostgreSQL database.

What is NestJS doing?
The frontend sends HTTP requests to NestJS controllers. Controllers call services. Services use Prisma to communicate with Supabase PostgreSQL.

Why Prisma instead of TypeORM?
Prisma and TypeORM are alternative ORM/database access tools. This project uses Prisma, so TypeORM is not required.

Does data survive a server restart?
Yes. The records are stored in Supabase PostgreSQL instead of in-memory arrays.

DATABASE COMMANDS
=================
npm install
npm run setup:env
npm run db:check
npm run db:migrate
npm run db:seed
npm run start:dev

SECURITY NOTE
=============
This is a classroom/demo login flow. Passwords are stored plainly to keep the assignment focused on the database request flow. A real production application should hash passwords and use proper authentication.


FRONTEND AND BACKEND CONNECTIVITY
=================================

The Bootstrap frontend is connected to the NestJS backend using JavaScript fetch().

Request flow:

Frontend
-> fetch()
-> NestJS Controller
-> Service
-> Prisma
-> Supabase PostgreSQL
-> JSON Response
-> Frontend UI

Connected features:
- GET /products
- POST /cart
- GET /cart
- PUT /cart/:id
- DELETE /cart/:id
- POST /signup
- POST /login
- GET /reviews
- POST /reviews
- POST /checkout

The frontend runs through Live Server and NestJS runs on http://localhost:3000.
CORS is enabled in main.ts so both can communicate.