# House Sale Website

A React + TypeScript + Firebase web application for managing and displaying items for sale.

## Features

### User Frontend
- Browse all items for sale in a grid layout
- Filter items by category (furniture, electronics, appliances, decor, other)
- Filter items by tags
- Responsive sidebar with category and tag filters
- Display item details including name, price, category, description, image, and tags

### Admin Panel
- Create, edit, and delete items
- Manage tags
- Form with all item fields (name, price, category, tags, image URL, description)
- View all items in a table format

## Tech Stack

- **Frontend**: React 19, TypeScript, Vite
- **Backend**: Firebase (Firestore)
- **Routing**: React Router DOM
- **Styling**: CSS

## Firebase Setup

1. Create a Firebase project at [https://console.firebase.google.com/](https://console.firebase.google.com/)
2. Create a Firestore database with the following collections:
   - `tags`: Collection for tag documents with fields:
     - `name` (string)
   - `items_for_sale`: Collection for item documents with fields:
     - `name` (string)
     - `price` (number)
     - `category` (string)
     - `tags_list` (array of strings - tag IDs)
     - `imageUrl` (string, optional)
     - `description` (string, optional)
     - `createdAt` (timestamp, optional)

3. Get your Firebase configuration from Project Settings

## Installation

1. Clone the repository
2. Install dependencies:
```bash
npm install
```

3. Create a `.env` file in the root directory (copy from `.env.example`):
```bash
VITE_FIREBASE_API_KEY=your-api-key
VITE_FIREBASE_AUTH_DOMAIN=your-auth-domain
VITE_FIREBASE_PROJECT_ID=your-project-id
VITE_FIREBASE_STORAGE_BUCKET=your-storage-bucket
VITE_FIREBASE_MESSAGING_SENDER_ID=your-messaging-sender-id
VITE_FIREBASE_APP_ID=your-app-id
```

4. Run the development server:
```bash
npm run dev
```

5. Build for production:
```bash
npm run build
```

## Project Structure

```
src/
├── App.tsx              # Main app component with routing
├── UserPage.tsx         # User frontend component
├── UserPage.css         # User page styles
├── AdminPage.tsx        # Admin panel component
├── AdminPage.css        # Admin page styles
├── firebase.ts          # Firebase configuration
├── services.ts          # Firebase service functions
├── types.ts             # TypeScript type definitions
├── main.tsx            # App entry point
└── index.css           # Global styles
```

## Usage

### User Page (/)
- Browse all items
- Click on category or tag filters in the sidebar to filter items
- View item details including images, prices, and descriptions

### Admin Panel (/admin)
- Click "Add New Item" to create a new item
- Fill in the form with item details
- Select tags from existing tags or create new ones
- Edit or delete existing items from the table

## Development

```bash
# Start development server
npm run dev

# Build for production
npm run build

# Preview production build
npm run preview

# Lint code
npm run lint
```

## License

MIT
