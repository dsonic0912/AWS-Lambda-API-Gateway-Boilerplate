import {
  APIGatewayProxyEventV2,
  APIGatewayProxyStructuredResultV2,
} from "aws-lambda";

// Create mock send function
const mockSend = jest.fn();

// Mock uuid
jest.mock("uuid");

// Mock AWS SDK - must be before handler import
jest.mock("@aws-sdk/client-dynamodb", () => ({
  DynamoDBClient: jest.fn(() => ({})),
  ScanCommand: jest.fn(),
}));

jest.mock("@aws-sdk/lib-dynamodb", () => ({
  DynamoDBDocumentClient: {
    from: jest.fn(() => ({
      send: mockSend,
    })),
  },
  GetCommand: jest.fn(),
  PutCommand: jest.fn(),
  DeleteCommand: jest.fn(),
  UpdateCommand: jest.fn(),
}));

jest.mock("@aws-sdk/util-dynamodb", () => ({
  unmarshall: jest.fn((item) => item),
}));

import { handler } from "../src/lambda/handler";

describe("Todo API Handler", () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  it("should return 404 for unknown path", async () => {
    const mockEvent: APIGatewayProxyEventV2 = {
      version: "2.0",
      routeKey: "$default",
      rawPath: "/unknown",
      rawQueryString: "",
      headers: {},
      isBase64Encoded: false,
      requestContext: {
        requestId: "1234567890",
        domainName: "localhost",
        domainPrefix: "localhost",
        stage: "test",
        time: "2023-07-10T12:00:00.000Z",
        timeEpoch: 1688995200000,
        accountId: "123456789012",
        apiId: "1234567890",
        routeKey: "$default",
        http: {
          method: "GET",
          path: "/unknown",
          protocol: "HTTP/1.1",
          sourceIp: "127.0.0.1",
          userAgent: "jest-test",
        },
      },
    };

    const response = (await handler(
      mockEvent
    )) as APIGatewayProxyStructuredResultV2;

    expect(response.statusCode).toBe(404);
  });

  it("should return 400 for unsupported method on /todos", async () => {
    const mockEvent: APIGatewayProxyEventV2 = {
      version: "2.0",
      routeKey: "$default",
      rawPath: "/todos",
      rawQueryString: "",
      headers: {},
      isBase64Encoded: false,
      requestContext: {
        requestId: "1234567890",
        domainName: "localhost",
        domainPrefix: "localhost",
        stage: "test",
        time: "2023-07-10T12:00:00.000Z",
        timeEpoch: 1688995200000,
        accountId: "123456789012",
        apiId: "1234567890",
        routeKey: "$default",
        http: {
          method: "PUT",
          path: "/todos",
          protocol: "HTTP/1.1",
          sourceIp: "127.0.0.1",
          userAgent: "jest-test",
        },
      },
    };

    const response = (await handler(
      mockEvent
    )) as APIGatewayProxyStructuredResultV2;

    expect(response.statusCode).toBe(400);
  });

  it("should return all todos on GET /todos", async () => {
    // Mock DynamoDB response for ScanCommand
    mockSend.mockResolvedValueOnce({
      Items: [],
    });

    const mockEvent: APIGatewayProxyEventV2 = {
      version: "2.0",
      routeKey: "$default",
      rawPath: "/todos",
      rawQueryString: "",
      headers: {},
      isBase64Encoded: false,
      requestContext: {
        requestId: "1234567890",
        domainName: "localhost",
        domainPrefix: "localhost",
        stage: "test",
        time: "2023-07-10T12:00:00.000Z",
        timeEpoch: 1688995200000,
        accountId: "123456789012",
        apiId: "1234567890",
        routeKey: "$default",
        http: {
          method: "GET",
          path: "/todos",
          protocol: "HTTP/1.1",
          sourceIp: "127.0.0.1",
          userAgent: "jest-test",
        },
      },
    };

    const response = (await handler(
      mockEvent
    )) as APIGatewayProxyStructuredResultV2;

    expect(response.statusCode).toBe(200);
    expect(JSON.parse(response.body as string)).toEqual([]);
  });
});
