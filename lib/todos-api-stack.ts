import * as cdk from "aws-cdk-lib";
import { Construct } from "constructs";
import { NodejsFunction } from "aws-cdk-lib/aws-lambda-nodejs";
import { Runtime } from "aws-cdk-lib/aws-lambda";
import path from "path";
import * as apigateway from "aws-cdk-lib/aws-apigatewayv2";
import * as apigateway_integrations from "aws-cdk-lib/aws-apigatewayv2-integrations";
import { DynamoDBStack } from "./dynamodb-stack";

interface TodosApiStackProps extends cdk.StackProps {
  dynamodbStack: DynamoDBStack;
}

export class TodosApiStack extends cdk.Stack {
  constructor(scope: Construct, id: string, props: TodosApiStackProps) {
    super(scope, id, props);

    const todoHandler = new NodejsFunction(this, "TodosHandler", {
      runtime: Runtime.NODEJS_22_X,
      entry: path.join(__dirname, "../src/lambda/handler.ts"),
      handler: "handler",
      functionName: `${this.stackName}-todo-handler`,
      environment: {
        TABLE_NAME: props?.dynamodbStack.todoTable.tableName,
      },
    });

    props.dynamodbStack.todoTable.grantReadWriteData(todoHandler);

    const httpApi = new apigateway.HttpApi(this, "TodosApi", {
      apiName: "Todos API",
      description: "Todos API",
      corsPreflight: {
        allowOrigins: ["*"],
        allowMethods: [apigateway.CorsHttpMethod.ANY],
        allowHeaders: ["*"],
      },
    });

    const routes = [
      {
        path: "/todos",
        method: apigateway.HttpMethod.GET,
        name: "GetAllTodos",
      },
      {
        path: "/todos",
        method: apigateway.HttpMethod.POST,
        name: "CreateTodo",
      },
      {
        path: "/todos/{id}",
        method: apigateway.HttpMethod.GET,
        name: "GetTodo",
      },
      {
        path: "/todos/{id}",
        method: apigateway.HttpMethod.PUT,
        name: "UpdateTodo",
      },
      {
        path: "/todos/{id}",
        method: apigateway.HttpMethod.DELETE,
        name: "DeleteTodo",
      },
    ];

    routes.forEach(({ path, method, name }) => {
      httpApi.addRoutes({
        path,
        methods: [method],
        integration: new apigateway_integrations.HttpLambdaIntegration(
          `${name}Integration`,
          todoHandler
        ),
      });
    });

    new cdk.CfnOutput(this, "HttpApiUrl", {
      value: httpApi.url!,
      description: "HTTP API URL",
    });
  }
}
