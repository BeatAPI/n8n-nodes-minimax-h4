import crypto from 'node:crypto';
import type { IDataObject, IExecuteFunctions, INodeExecutionData, INodeType, INodeTypeDescription } from 'n8n-workflow';

export class BeatApiMiniMaxH4 implements INodeType {
  description: INodeTypeDescription = {
    displayName: 'BeatAPI MiniMax H4',
    name: 'n8nnodesminimaxh4',
    icon: 'file:beatapi.svg',
    group: ['transform'],
    version: 1,
    subtitle: '={{$parameter["operation"]}}',
    description: "MiniMax H4 watchlist integration running today on BeatAPI live MiniMax H3 (4–30s up to 2K, multimodal references, from $0.02/sec).",
    defaults: { name: 'BeatAPI MiniMax H4' },
    inputs: ['main'],
    outputs: ['main'],
    credentials: [{ name: 'beatApiApi', required: true }],
    properties: [
      {
        displayName: 'Operation',
        name: 'operation',
        type: 'options',
        noDataExpression: true,
        options: [
          { name: 'Generate Video', value: 'generate', action: 'Generate video with MiniMax H4' },
          
          
          { name: 'Get Task Result', value: 'getTask', action: 'Get BeatAPI task result' },
        ],
        default: 'generate',
      },
      {
        displayName: 'Model ID',
        name: 'model',
        type: 'string',
        default: "minimax-h3",
        displayOptions: { hide: { operation: ['getTask'] } },
        description: 'Live BeatAPI model ID (supported: minimax-h3, minimax-h3-normal, minimax-h3-fast, minimax-h3-max; override when next-gen ships).',
      },
      {
        displayName: 'Prompt',
        name: 'prompt',
        type: 'string',
        typeOptions: { rows: 4 },
        default: '',
        required: true,
        displayOptions: { hide: { operation: ['getTask'] } },
      },
      {
        displayName: 'Resolution',
        name: 'resolution',
        type: 'options',
        options: [{"name":"480p","value":"480p"},{"name":"768p","value":"768p"},{"name":"1080p","value":"1080p"},{"name":"2K","value":"2K"}],
        default: "768p",
        displayOptions: { hide: { operation: ['getTask'] } },
      },
      {
        displayName: 'Aspect Ratio',
        name: 'aspectRatio',
        type: 'options',
        options: [{"name":"16:9","value":"16:9"},{"name":"9:16","value":"9:16"},{"name":"1:1","value":"1:1"},{"name":"4:3","value":"4:3"},{"name":"3:4","value":"3:4"},{"name":"21:9","value":"21:9"},{"name":"adaptive","value":"adaptive"}],
        default: "16:9",
        displayOptions: { hide: { operation: ['getTask'] } },
      },
      {
        displayName: 'Duration (Seconds)',
        name: 'duration',
        type: 'number',
        typeOptions: { minValue: 4, maxValue: 30 },
        default: 5,
        displayOptions: { show: { operation: ['generate'] } },
      },
      {
        displayName: 'Source / Reference Video URL',
        name: 'videoUrl',
        type: 'string',
        default: '',
        displayOptions: { hide: { operation: ['getTask'] } },
      },
      {
        displayName: 'Task ID',
        name: 'taskId',
        type: 'string',
        default: '',
        required: true,
        displayOptions: { show: { operation: ['getTask'] } },
      },
      {
        displayName: 'Wait Until Completed',
        name: 'waitUntilDone',
        type: 'boolean',
        default: true,
      },
    ],
  };

  async execute(this: IExecuteFunctions): Promise<INodeExecutionData[][]> {
    const items = this.getInputData();
    const out: INodeExecutionData[] = [];
    const creds = await this.getCredentials('beatApiApi');
    const baseUrl = String(creds.baseUrl || 'https://api.beatapi.io').replace(/\/+$/, '');

    for (let i = 0; i < items.length; i++) {
      const op = this.getNodeParameter('operation', i) as string;
      const wait = this.getNodeParameter('waitUntilDone', i) as boolean;

      let taskId: string;
      let latest: IDataObject;

      if (op === 'getTask') {
        taskId = this.getNodeParameter('taskId', i) as string;
        const res = (await this.helpers.httpRequestWithAuthentication.call(this, 'beatApiApi', {
          method: 'GET',
          url: `${baseUrl}/v1/tasks/${encodeURIComponent(taskId)}`,
          json: true,
        })) as IDataObject;
        latest = (res.data as IDataObject) ?? res;
      } else {
        const body: IDataObject = {
          model: this.getNodeParameter('model', i) as string,
          prompt: this.getNodeParameter('prompt', i) as string,
          resolution: this.getNodeParameter('resolution', i) as string,
          aspect_ratio: this.getNodeParameter('aspectRatio', i) as string,
        };
        const videoUrl = (this.getNodeParameter('videoUrl', i) as string).trim();
        if (op === 'edit') {
          body.task_type = 'edit';
          if (videoUrl) body.reference_videos = [videoUrl];
        } else if (op === 'extend') {
          body.task_type = 'extend';
          body.duration = this.getNodeParameter('duration', i) as number;
          body.aspect_ratio = 'adaptive';
          if (videoUrl) body.reference_videos = [videoUrl];
        } else {
          body.duration = this.getNodeParameter('duration', i) as number;
          if (videoUrl) body.reference_videos = [videoUrl];
        }

        const created = (await this.helpers.httpRequestWithAuthentication.call(this, 'beatApiApi', {
          method: 'POST',
          url: `${baseUrl}/v1/videos/tasks`,
          headers: { 'Idempotency-Key': crypto.randomUUID() },
          body,
          json: true,
        })) as IDataObject;
        latest = (created.data as IDataObject) ?? created;
        taskId = String(latest.id);
      }

      if (wait) {
        const deadline = Date.now() + 600_000;
        while (
          latest.status !== 'succeeded' &&
          latest.status !== 'failed' &&
          latest.status !== 'canceled' &&
          Date.now() < deadline
        ) {
          const waitSec = Math.max(4, Math.min(15, Number(latest.poll_after_seconds) || 6));
          await new Promise((r) => setTimeout(r, waitSec * 1000));
          const polled = (await this.helpers.httpRequestWithAuthentication.call(this, 'beatApiApi', {
            method: 'GET',
            url: `${baseUrl}/v1/tasks/${encodeURIComponent(taskId)}`,
            json: true,
          })) as IDataObject;
          latest = (polled.data as IDataObject) ?? polled;
        }
      }

      out.push({ json: latest, pairedItem: { item: i } });
    }

    return [out];
  }
}
