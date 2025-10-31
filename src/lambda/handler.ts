import type {
  APIGatewayProxyEventV2,
  APIGatewayProxyResultV2,
} from "aws-lambda";
import { v4 as uuidv4 } from "uuid";
import { DynamoDBClient, ScanCommand } from "@aws-sdk/client-dynamodb";
import {
  DynamoDBDocumentClient,
  GetCommand,
  PutCommand,
  DeleteCommand,
  UpdateCommand,
} from "@aws-sdk/lib-dynamodb";
import { TodoType, TodoSchema } from "../schemas/todo";
import { unmarshall } from "@aws-sdk/util-dynamodb";

const dbClient = new DynamoDBClient({});
const dynamoDB = DynamoDBDocumentClient.from(dbClient);
const TABLE_NAME = process.env.TABLE_NAME || "";

export const handler = async (
  event: APIGatewayProxyEventV2
): Promise<APIGatewayProxyResultV2> => {
  const method = event.requestContext.http.method;
  const path = event.requestContext.http.path;

  try {
    if (path === "/todos") {
      switch (method) {
        case "GET":
          return getAllTodos(event);
        case "POST":
          return createTodo(event);
        default:
          return {
            statusCode: 400,
            body: JSON.stringify({ message: "Method not supported..." }),
          };
      }
    }

    if (path.startsWith("/todos/")) {
      const todoId: string = path.split("/todos/")[1];

      if (!todoId) {
        return {
          statusCode: 400,
          body: JSON.stringify({ message: "Todo ID is required" }),
        };
      }

      switch (method) {
        case "GET":
          return getTodo(todoId);
        case "PUT":
          return updateTodo(event, todoId);
        case "DELETE":
          return deleteTodo(todoId);
        default:
          return {
            statusCode: 400,
            body: JSON.stringify({ message: "Unsupported method..." }),
          };
      }
    }

    return {
      statusCode: 404,
      body: JSON.stringify({ message: "Path not found..." }),
    };
  } catch (error) {
    console.error(error);
    return {
      statusCode: 500,
      body: JSON.stringify({ message: "Server error..." }),
    };
  }
};

async function getAllTodos(
  event: APIGatewayProxyEventV2
): Promise<APIGatewayProxyResultV2> {
  const queryCommand = new ScanCommand({
    TableName: TABLE_NAME,
  });
  const result = await dynamoDB.send(queryCommand);

  const todos = result.Items || [];
  const unmarshalledTodos = todos.map((todo) => unmarshall(todo));

  return {
    statusCode: 200,
    body: JSON.stringify(unmarshalledTodos),
  };
}

async function getTodo(todoId: string): Promise<APIGatewayProxyResultV2> {
  const result = await dynamoDB.send(
    new GetCommand({
      TableName: TABLE_NAME,
      Key: { id: todoId },
    })
  );

  const todo = result.Item;

  if (!todo) {
    return {
      statusCode: 404,
      body: JSON.stringify({ message: `Can found todo with ID ${todoId}` }),
    };
  }

  return {
    statusCode: 200,
    body: JSON.stringify(todo),
  };
}

const CreateTodoSchema = TodoSchema.omit({
  id: true,
  created_at: true,
});

async function createTodo(
  event: APIGatewayProxyEventV2
): Promise<APIGatewayProxyResultV2> {
  const todo = CreateTodoSchema.safeParse(JSON.parse(event.body!));
  if (!todo.success) {
    console.error(todo.error);
    return {
      statusCode: 400,
      body: JSON.stringify({
        message: "Failed to create a todo...",
      }),
    };
  }

  const todoId = uuidv4();
  const newTodo: TodoType = {
    ...todo.data!,
    id: todoId,
    created_at: new Date().toISOString(),
  };

  await dynamoDB.send(
    new PutCommand({
      TableName: TABLE_NAME,
      Item: newTodo,
    })
  );

  return {
    statusCode: 201,
    body: JSON.stringify({
      message: `A todo with id ${todoId} has been created...`,
    }),
  };
}

async function updateTodo(
  event: APIGatewayProxyEventV2,
  todoId: string
): Promise<APIGatewayProxyResultV2> {
  const body = CreateTodoSchema.safeParse(event.body);

  if (!body.success) {
    return {
      statusCode: 400,
      body: JSON.stringify({ message: "Failed to update todo..." }),
    };
  }

  const updatedTodo = body.data;

  const updateCommand = new UpdateCommand({
    TableName: TABLE_NAME,
    Key: { id: todoId },
    UpdateExpression:
      "SET #title = :title, #category = :category, #description = :description",
    ExpressionAttributeNames: {
      "#title": "title",
      "#category": "category",
      "#description": "description",
    },
    ExpressionAttributeValues: {
      ":title": updatedTodo.title,
      ":category": updatedTodo.category,
      ":description": updatedTodo.description,
    },
  });

  const result = await dynamoDB.send(updateCommand);

  if (!result.Attributes) {
    return {
      statusCode: 400,
      body: JSON.stringify({
        message: `Failed to update the todo with ID ${todoId}...`,
      }),
    };
  }

  return {
    statusCode: 200,
    body: JSON.stringify({
      message: `The todo with id ${todoId} has been updated...`,
    }),
  };
}

async function deleteTodo(todoId: string): Promise<APIGatewayProxyResultV2> {
  const deleteCommand = new DeleteCommand({
    TableName: TABLE_NAME,
    Key: { id: todoId },
  });

  await dynamoDB.send(deleteCommand);

  return {
    statusCode: 200,
    body: JSON.stringify({
      message: `The todo with id ${todoId} has been deleted...`,
    }),
  };
}
