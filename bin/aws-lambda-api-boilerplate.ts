import * as cdk from "aws-cdk-lib";
import { TodosApiStack } from "../lib/todos-api-stack";
import { DynamoDBStack } from "../lib/dynamodb-stack";

const app = new cdk.App();

const dynamodbStack = new DynamoDBStack(app, "TodoApiDynamoDBStack");
const todosApiStack = new TodosApiStack(app, "TodoApiStack", { dynamodbStack });

todosApiStack.addDependency(dynamodbStack);
