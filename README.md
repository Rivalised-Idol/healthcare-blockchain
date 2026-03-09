# Healthcare Blockchain System

Group 12 (TAYYEBA, YUSUF, HAMID)

## Tech Stack

- Next.js
- PostgreSQL
- Prisma ORM
- iron-session
- bcrypt
- ethers

## Features Implemented

- Patient and doctor registration
- Login and logout
- Protected dashboards
- Patient medical record upload
- Record listing and viewing
- Record deletion by patient
- Doctor access request creation
- Patient approval/rejection of doctor requests
- Doctor viewing of approved files
- Human-friendly `patientCode` and `recordCode`

## Requirements

Make sure these are installed:

- Node.js
- npm (run npm install in VSCode terminal)
- PostgreSQL (download this please, then create a database like this by using psql in VSCode project's terminal: CREATE DATABASE healthcare_blockchain;)
- Git

## Local Setup

### 1. Clone the project

git clone https://github.com/Rivalised-Idol/healthcare-blockchain.git
cd healthcare-blockchain

---

LONGER MESSAGE IN CASE PREVIOUS ONE WASN'T OBVIOUS XD.

Hey guys, I’ve finished the local full-stack setup for our healthcare blockchain project on my side. You do not need to create a new Next.js project from scratch, because the project already exists in the codebase I’ll share with you. You just need to clone the repo and set it up locally on your own machine.

Before running the project, please make sure you have Node.js, PostgreSQL, Git, and VSCode installed.

After cloning the repository, open the project folder in VSCode and run `npm install` to install all dependencies.

Next, set up PostgreSQL locally and create a database named `healthcare_blockchain`. (you're gonna have enter ur own postgres password that u selected before to enter ur database)

Then create a `.env` file in the project root and add these values:

`DATABASE_URL="postgresql://postgres:YOUR_PASSWORD@localhost:5432/healthcare_blockchain"`
`SESSION_SECRET="your_session_secret_here"`
`PRIVATE_KEY_SECRET="12345678901234567890123456789012"`

Please replace `YOUR_PASSWORD` with your own local PostgreSQL password.

After that, run `npx prisma migrate dev` and then `npx prisma generate` so Prisma can create the tables and generate the client for your local database.

Once that is done, run `npm run dev` and open `http://localhost:3000` in your browser.

Important notes:

- please do not create a new Next.js project
- please do not commit your `.env` file
- each of us will use our own local PostgreSQL database
- uploaded files are stored locally on each machine
- if you pull new database changes later, run `npx prisma migrate dev` again

For collaboration, before starting work always do `git pull origin main`, and after making changes do the normal `git add .`, `git commit -m "message"`, and `git push origin main`.

My part currently covers the off-chain logic and full-stack app structure, including authentication, dashboards, file upload, request flow, and database setup. You guys can now work on integrating the blockchain logic on top of this foundation.
