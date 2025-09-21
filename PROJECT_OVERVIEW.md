# CRM Marketing Agency - Project Overview

## Project Description
A full-featured Customer Relationship Management (CRM) system designed specifically for marketing agencies, providing tools for lead management, client communication, and campaign tracking.

## Tech Stack

### Backend
| Component | Technology | Version | Purpose |
|-----------|------------|---------|----------|
| Runtime | Node.js | 18.x | JavaScript runtime |
| Framework | Express.js | 4.18.x | Web application framework |
| Language | TypeScript | 5.x | Type-safe JavaScript |
| Database | PostgreSQL | 15+ | Primary database |
| ORM | TypeORM | 0.3.x | Database abstraction |
| Authentication | JWT | 9.x | Token-based authentication |
| Validation | express-validator | 7.x | Request validation |
| Security | bcryptjs | 2.4.x | Password hashing |
| Email | Nodemailer | 6.9.x | Transactional emails |
| Logging | Winston | 3.x | Application logging |
| Testing | Jest | 29.x | Testing framework |
| Linting | ESLint | 8.x | Code quality |
| Formatting | Prettier | 3.x | Code formatting |

### Frontend (Planned)
| Component | Technology | Version | Purpose |
|-----------|------------|---------|----------|
| Framework | React | 18.x | UI library |
| State | Redux Toolkit | 2.x | State management |
| Styling | Material-UI | 5.x | Component library |
| Routing | React Router | 6.x | Client-side routing |
| Forms | React Hook Form | 7.x | Form handling |
| HTTP Client | Axios | 1.x | API requests |

## Architecture

### Backend Structure
```
backend/
├── src/
│   ├── config/         # Configuration files
│   ├── controllers/    # Route controllers
│   ├── middlewares/    # Express middlewares
│   ├── models/         # Database models
│   ├── routes/         # API routes
│   ├── services/       # Business logic
│   ├── types/          # TypeScript types
│   ├── utils/          # Helper functions
│   └── app.ts          # Express app setup
└── tests/              # Test files
```

### Database Schema
Key entities:
- Users (Admin, Client, Agent roles)
- Clients
- Leads
- Campaigns
- Interactions
- Notes
- Tasks

## Authentication Flow
1. User logs in with email/password
2. Server validates credentials
3. Issues JWT access and refresh tokens
4. Access token used for authenticated requests
5. Refresh token used to obtain new access tokens

## Current Status

### Completed Features
- [x] User authentication (register, login, logout)
- [x] Email verification
- [x] Password reset flow
- [x] Role-based access control
- [x] Request validation middleware
- [x] Error handling
- [x] Basic logging

### In Progress
- [ ] Testing suite
- [ ] API documentation
- [ ] Rate limiting
- [ ] Request validation improvements

## Future Goals

### Short-term (Next 3 months)
- [ ] Implement frontend dashboard
- [ ] Add user management
- [ ] Create lead management system
- [ ] Set up CI/CD pipeline
- [ ] Implement test coverage

### Medium-term (3-6 months)
- [ ] Email campaign management
- [ ] Reporting and analytics
- [ ] Real-time notifications
- [ ] API documentation with Swagger
- [ ] Performance optimization

### Long-term (6+ months)
- [ ] Mobile application
- [ ] Third-party integrations (Mailchimp, HubSpot, etc.)
- [ ] Advanced analytics dashboard
- [ ] AI-powered lead scoring
- [ ] Multi-tenant architecture

## Development Setup

### Prerequisites
- Node.js 18.x
- PostgreSQL 15+
- Redis (for caching, optional)

### Installation
```bash
# Clone repository
git clone <repository-url>
cd crm-marketing-agency

# Install dependencies
cd backend
npm install

# Set up environment variables
cp .env.example .env
# Edit .env with your configuration

# Run migrations
npm run typeorm migration:run

# Start development server
npm run dev
```

## Environment Variables
Required environment variables are documented in `.env.example`. Copy this file to `.env` and update the values as needed.

## Contributing
1. Create a new branch for your feature
2. Follow the code style guidelines
3. Write tests for new features
4. Submit a pull request

## License
[Specify your license here]

## Contact
[Your contact information]

---
Last Updated: September 21, 2025
