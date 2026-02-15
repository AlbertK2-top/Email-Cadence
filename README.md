# Email Cadence

A TypeScript monorepo designed to manage and execute email cadences—sequential email workflows triggered by user enrollment. This project demonstrates a scalable architecture for handling complex, long-running processes using Temporal workflows alongside a modern web interface.

## Project Structure

The monorepo is organized into three main applications:

### **Web Frontend** (`apps/web`)
A Next.js-powered user interface featuring:
- JSON editor for crafting cadence definitions
- Interactive controls for managing enrollments
- Real-time status updates

### **API Server** (`apps/api`)
A NestJS-based REST API providing:
- Cadence management (create, retrieve, update)
- Enrollment lifecycle management
- SQLite persistence layer
- Seamless Temporal integration with fallback to in-process execution

### **Temporal Worker** (`apps/worker`)
Implements the core workflow logic:
- Cadence workflow orchestration
- Email send activities (mocked for testing)
- Temporal worker integration

## Getting Started

### Prerequisites
- Node.js 16+
- npm workspaces enabled

### Installation & Development

From the root directory, install dependencies and start all services:

```powershell
npm install
npm run dev
```

This command launches the web frontend, API server, and worker concurrently.

## API Reference

The API runs on `http://localhost:3333` and provides the following endpoints:

| Method | Endpoint | Description |
|--------|----------|-------------|
| `POST` | `/cadences` | Create a new cadence (body: cadence definition JSON) |
| `GET` | `/cadences/:id` | Retrieve a specific cadence by ID |
| `PUT` | `/cadences/:id` | Update an existing cadence definition |
| `POST` | `/enrollments` | Start a new enrollment (body: `{ cadenceId, contactEmail }`) |
| `GET` | `/enrollments/:id` | Get the current state of an enrollment |
| `POST` | `/enrollments/:id/update-cadence` | Update an in-flight cadence (body: `{ steps }`) |

## Configuration

### Environment Variables

Temporal integration requires the following optional environment variables:

- **`TEMPORAL_CONNECTION`**: Temporal server address (e.g., `localhost:7233`)
- **`TEMPORAL_NAMESPACE`**: Temporal namespace for workflow execution
- **`TASK_QUEUE`**: Task queue name (defaults to `email-cadence`)

If Temporal environment variables are not configured, the API operates in **local mode**, simulating workflows in-process for development and testing.

## How It Works

1. **Create a Cadence**: Define a sequence of email steps (timing, content, etc.)
2. **Enroll a Contact**: Associate a contact email with a cadence to start the workflow
3. **Temporal Execution**: The workflow executes steps according to the cadence schedule
4. **Email Activity**: The SEND_EMAIL activity sends emails (mocked in development)
5. **In-Flight Updates**: Modify cadence steps while an enrollment is active

## Key Features

- **Temporal Workflows**: Leverage Temporal for reliable, durable workflow execution
- **Flexible Cadence Management**: Create and update email cadences on the fly
- **Local Development Mode**: Full functionality without a Temporal server for rapid iteration
- **SQLite Persistence**: Lightweight database for cadence and enrollment data
- **TypeScript Throughout**: End-to-end type safety across frontend, API, and worker

## Development Notes

- **SEND_EMAIL Activity**: Currently mocked to log and return success—ready to integrate with actual email services
- **SQLite Database**: Stored in `data.sqlite` at the root of the `apps/api` directory
- **Graceful Degradation**: The system operates in memory when Temporal is unavailable, making it ideal for local testing

## Additional Resources

- See **DEMO.md** for step-by-step examples, API calls, and instructions for running Temporal locally
