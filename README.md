This is a [Next.js](https://nextjs.org) project bootstrapped with [`create-next-app`](https://nextjs.org/docs/app/api-reference/cli/create-next-app).

## Getting Started

First, run the development server:

```bash
npm run dev
# or
yarn dev
# or
pnpm dev
# or
bun dev
```

Open [http://localhost:3000](http://localhost:3000) with your browser to see the result.

You can start editing the page by modifying `app/page.tsx`. The page auto-updates as you edit the file.

This project uses [`next/font`](https://nextjs.org/docs/app/building-your-application/optimizing/fonts) to automatically optimize and load [Poppins](https://fonts.google.com/specimen/Poppins), a modern sans-serif font family.

## Database

This project uses [Drizzle ORM](https://orm.drizzle.team/) with [Neon](https://neon.tech/) PostgreSQL database.

### Setup

1. Create a `.env.local` file in the root directory and add your database connection string:
```
DATABASE_URL=your_neon_database_connection_string
```

## Email Service

This project uses Gmail App Password for sending emails through the quote request system.

### Setup

1. Follow the setup guide in [GMAIL_APP_PASSWORD_SETUP.md](./GMAIL_APP_PASSWORD_SETUP.md)

2. Add the following environment variables to your `.env.local` file:
```
GMAIL_USER=ppirongjsp@gmail.com
GMAIL_APP_PASSWORD=your_16_digit_app_password
```

### Alternative: OAuth2 Setup
For enhanced security (recommended for production), you can use OAuth2:
- Follow the detailed setup guide in [GMAIL_OAUTH2_SETUP.md](./GMAIL_OAUTH2_SETUP.md)

### Features

- Automatic email notifications for quote requests
- Sends emails to both administrator (ppirongjsp@gmail.com) and requester
- Simple App Password authentication for easy setup
- HTML and plain text email formats

### Testing

- App Password method: `http://localhost:3000/api/test-email-simple`
- OAuth2 method: `http://localhost:3000/api/test-email`

2. Push schema to database:
```bash
npm run db:push
```

3. Test database connection:
```bash
npm run db:test
```

### Available Database Commands

- `npm run db:push` - Push schema changes to database
- `npm run db:generate` - Generate migration files
- `npm run db:migrate` - Apply migrations to database
- `npm run db:studio` - Open Drizzle Studio (database GUI)
- `npm run db:test` - Test database connection

### Usage

```typescript
import { db } from './src/db';
import { usersTable } from './src/db/schema';

// Create user
await db.insert(usersTable).values({
  name: 'John Doe',
  age: 30,
  email: 'john@example.com'
});

// Get all users
const users = await db.select().from(usersTable);
```

## Learn More

To learn more about Next.js, take a look at the following resources:

- [Next.js Documentation](https://nextjs.org/docs) - learn about Next.js features and API.
- [Learn Next.js](https://nextjs.org/learn) - an interactive Next.js tutorial.

You can check out [the Next.js GitHub repository](https://github.com/vercel/next.js) - your feedback and contributions are welcome!

## Deploy on Vercel

The easiest way to deploy your Next.js app is to use the [Vercel Platform](https://vercel.com/new?utm_medium=default-template&filter=next.js&utm_source=create-next-app&utm_campaign=create-next-app-readme) from the creators of Next.js.

Check out our [Next.js deployment documentation](https://nextjs.org/docs/app/building-your-application/deploying) for more details.
