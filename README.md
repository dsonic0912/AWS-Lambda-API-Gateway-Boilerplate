# AWS Lambda API Boilerplate

A production-ready serverless REST API boilerplate built with AWS CDK, TypeScript, Lambda, API Gateway, and DynamoDB. This project demonstrates a complete CRUD API for managing todos with infrastructure as code.

## 🏗️ Architecture

This project uses AWS CDK to provision:

- **API Gateway HTTP API** - RESTful API endpoints with CORS support
- **AWS Lambda** - Serverless compute (Node.js 22.x runtime)
- **DynamoDB** - NoSQL database with pay-per-request billing
- **Two CDK Stacks**:
  - `TodoApiDynamoDBStack` - DynamoDB table infrastructure
  - `TodoApiStack` - Lambda function and API Gateway

## 📋 Features

- ✅ Full CRUD operations (Create, Read, Update, Delete)
- ✅ TypeScript with strict type checking
- ✅ Zod schema validation
- ✅ AWS SDK v3 integration
- ✅ Infrastructure as Code with AWS CDK
- ✅ Jest unit tests
- ✅ CORS enabled
- ✅ Serverless architecture

## 🚀 API Endpoints

| Method | Endpoint      | Description         |
| ------ | ------------- | ------------------- |
| GET    | `/todos`      | Get all todos       |
| POST   | `/todos`      | Create a new todo   |
| GET    | `/todos/{id}` | Get a specific todo |
| PUT    | `/todos/{id}` | Update a todo       |
| DELETE | `/todos/{id}` | Delete a todo       |

## 📦 Tech Stack

- **Runtime**: Node.js 22.x
- **Language**: TypeScript 5.6
- **Infrastructure**: AWS CDK 2.215
- **Database**: DynamoDB
- **API**: API Gateway HTTP API
- **Validation**: Zod 4.1
- **Testing**: Jest 29.7
- **Build**: esbuild 0.25

## 🛠️ Prerequisites

- Node.js 18+ installed
- AWS CLI configured with credentials
- AWS CDK CLI installed (`npm install -g aws-cdk`)

## 📥 Installation

```bash
npm install
```

## 🔨 Development Commands

| Command           | Description                               |
| ----------------- | ----------------------------------------- |
| `npm run build`   | Compile TypeScript to JavaScript          |
| `npm run watch`   | Watch for changes and compile             |
| `npm test`        | Run Jest unit tests                       |
| `npx cdk deploy`  | Deploy stacks to AWS                      |
| `npx cdk diff`    | Compare deployed stack with current state |
| `npx cdk synth`   | Synthesize CloudFormation template        |
| `npx cdk destroy` | Remove all stacks from AWS                |

## 🚢 Deployment

1. **Build the project**:

   ```bash
   npm run build
   ```

2. **Bootstrap CDK** (first time only):

   ```bash
   npx cdk bootstrap
   ```

3. **Deploy to AWS**:

   ```bash
   npx cdk deploy --all
   ```

4. **Get the API URL**:
   After deployment, the API URL will be displayed in the output as `HttpApiUrl`.

## 🧪 Testing

Run the test suite:

```bash
npm test
```

## 📁 Project Structure

```
.
├── bin/
│   └── aws-lambda-api-boilerplate.ts    # CDK app entry point
├── lib/
│   ├── dynamodb-stack.ts                # DynamoDB table stack
│   └── todos-api-stack.ts               # API Gateway + Lambda stack
├── src/
│   ├── lambda/
│   │   └── handler.ts                   # Lambda function handler
│   └── schemas/
│       └── todo.ts                      # Zod schemas and types
├── test/
│   └── handler.test.ts                  # Unit tests
├── cdk.json                             # CDK configuration
├── package.json                         # Dependencies
└── tsconfig.json                        # TypeScript configuration
```

## 📝 Todo Schema

```typescript
{
  id: string,           // Auto-generated UUID
  title: string,        // Todo title
  category: string,     // Todo category
  description: string,  // Todo description
  created_at: string    // ISO timestamp
}
```

## 🔧 Configuration

The `cdk.json` file tells the CDK Toolkit how to execute your app. Key configurations:

- Entry point: `bin/aws-lambda-api-boilerplate.ts`
- Runtime: Node.js with TypeScript
- Watch mode excludes: tests, compiled files, and config files

## 🧹 Cleanup

To remove all deployed resources:

```bash
npx cdk destroy --all
```

## 📄 License

This is a boilerplate project for educational and development purposes.

## 🤝 Contributing

Feel free to fork this project and customize it for your needs!
