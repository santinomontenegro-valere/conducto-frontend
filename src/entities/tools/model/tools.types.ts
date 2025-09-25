export interface IActionGroup {
  actionGroupName: string;
  createdAt: string;
  description: string;
  id: string;
  tools: ITool[];
  updatedAt: string;
}

export interface ITool {
  createdAt: string;
  id: string;
  lambdaArn: string;
  name: string;
  openApiSpecUrl: string;
  type: string;
}
