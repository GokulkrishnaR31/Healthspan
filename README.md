# HealthSpan - A Personalized Dietary Nutrition System for Elderly Health Management

## Overview
HealthSpan is a comprehensive dietary nutrition system designed specifically for elderly health management. It combines personalized nutrition planning with AI-powered recommendations to help elderly individuals maintain optimal health through proper nutrition.

## Tech Stack

- **Mobile**: Expo + React Native
- **Web**: React + Vite (Responsive web application)
- **Backend**: Node.js + Express
- **Database**: MongoDB + Mongoose
- **Authentication**: JWT
- **AI**: Google Generative AI (optional; configured by the backend environment)

## Project Structure

```
healthspan/
├── mobile/                 # Expo / React Native application
├── web/                    # React + Vite web application
├── backend/                # Express API, Mongoose models, services and utilities
├── docs/                   # Documentation
├── scripts/                # Utility scripts
├── README.md               # Project documentation
└── .gitignore              # Git ignore rules
```

### Backend Structure
```
backend/
├── src/
│   ├── models/             # Mongoose models
│   ├── services/           # SMS and notification services
│   ├── utils/              # Nutrition and food parsing utilities
│   └── index.js            # Express application and API routes
└── package.json
```

### Mobile Structure
```
mobile/
├── src/
│   ├── components/
│   ├── screens/
│   ├── services/
│   └── utils/
├── App.js
└── package.json
```

### Web Structure
```
web/
├── public/                 # Static assets
├── src/                    # React source code
│   ├── components/         # Reusable components
│   ├── pages/              # Page components
│   ├── hooks/              # Custom hooks
│   ├── services/           # API services
│   ├── store/              # State management
│   └── utils/              # Utility functions
├── index.html              # HTML template
├── vite.config.js          # Vite configuration
└── package.json            # Node.js dependencies
```

## Getting Started

### Prerequisites
- Node.js and npm
- MongoDB (for persistent backend data)
- Expo Go or an Android/iOS development environment (for native mobile testing)

### Installation

1. Clone the repository:
```bash
git clone <repository-url>
cd healthspan
```

2. Configure the backend environment in `backend/.env`, including `MONGODB_URI` and a private `JWT_SECRET`. Configure optional AI and SMS providers only when needed.

3. Start the backend:
```bash
cd backend
npm install
npm run dev
```

4. Start the web app in a separate terminal:
```bash
cd web
npm install
npm run dev
```

5. Start the mobile app in another terminal:
```bash
cd mobile
npm install
npm start
```

The mobile app defaults to `http://10.0.2.2:5000` for the Android emulator and `http://localhost:5000` for iOS/web. Set `EXPO_PUBLIC_API_URL` to the backend's reachable URL when using a physical device.

## Features

- Role-based sign-in for elder, caregiver, and administrator portals
- Elder profiles, care-team links, meal logging, and nutrition recommendations
- Meal-text analysis and clinical assessment endpoints
- Caregiver alerts and optional SMS delivery integrations
- Responsive web client and Expo / React Native mobile client

## Data Sources

Nutrition recommendations use the backend's bundled food and clinical nutrition data. AI recommendations require the optional provider configuration.

## Architecture

The web and mobile clients call a shared Express API. The API handles authentication, profiles and meal routes, nutrition utilities, MongoDB persistence, and optional external integrations.

## AI Integration

The backend can use Google Generative AI for:
- Personalized meal recommendations based on health profiles
- Recipe modification suggestions for dietary restrictions
- Nutritional advice and education
- Conversational interface for user interaction

## Security

- API authentication uses JWTs. Keep `JWT_SECRET` and provider credentials private and configure them through environment variables.
- Do not use development defaults or sample data for production or clinical decisions.

## Development

### Backend Development
```bash
cd backend
npm install
npm run dev
```

### Web Development
```bash
cd web
npm install
npm run dev
```

### Mobile Development
```bash
cd mobile
npm install
npm start
```

## Testing

### Backend Tests
```bash
cd backend
npm test
```

The backend's `test` script is currently a placeholder and exits with an error; no backend test suite is configured yet.

### Web Validation
```bash
cd web
npm run lint
npm run build
```

### Mobile Validation
```bash
cd mobile
npx expo export --platform web
```

## Deployment

Production deployment requires a configured MongoDB instance, private environment secrets, HTTPS, and an API URL reachable by both clients.

## Contributing

1. Fork the repository
2. Create your feature branch (`git checkout -b feature/amazing-feature`)
3. Commit your changes (`git commit -m 'Add some amazing feature'`)
4. Push to the branch (`git push origin feature/amazing-feature`)
5. Open a Pull Request

## License

This project is licensed under the MIT License - see the LICENSE file for details.
