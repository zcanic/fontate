# Fontate n8n 后端集成指南

## 概述
Fontate 使用 n8n 作为后端工作流引擎，集成多个AI服务来实现字体识别和美学分析功能。

## n8n 工作流架构

### 1. 主要服务节点
```
Webhook 接收 → 图片预处理 → Google Vision OCR → WhatTheFont API → OpenAI 评论生成 → 响应结果
```

### 2. 详细工作流配置

#### 节点1: Webhook (接收请求)
- **类型**: `Webhook`
- **方法**: `POST`
- **路径**: `/webhook/fontate-analyze`
- **接收数据**:
  ```json
  {
    "image": "base64_encoded_string",
    "options": {
      "extractColors": true,
      "generateCommentary": true,
      "language": "zh"
    },
    "timestamp": 1641234567890,
    "clientId": "fontate-12345-abc"
  }
  ```

#### 节点2: 图片预处理
- **类型**: `Function`
- **功能**: 验证图片格式、大小限制、base64解码
- **JavaScript代码**:
  ```javascript
  // 验证和预处理图片
  const { image, options } = $json;
  
  // 验证base64格式
  if (!image || typeof image !== 'string') {
    throw new Error('Invalid image data');
  }
  
  // 检查图片大小（base64长度约为原文件的1.33倍）
  const maxSize = 15 * 1024 * 1024; // 15MB限制
  if (image.length > maxSize) {
    throw new Error('Image too large');
  }
  
  return {
    processedImage: image,
    options: options,
    processingTime: Date.now()
  };
  ```

#### 节点3: Google Vision OCR
- **类型**: `Google Cloud Vision`
- **功能**: 文字检测和OCR识别
- **配置**:
  - API Key: 从环境变量获取
  - 检测类型: `TEXT_DETECTION`
  - 输出: 识别的文字内容和位置信息

#### 节点4: 字体识别 (WhatTheFont/MyFonts API)
- **类型**: `HTTP Request`
- **方法**: `POST`
- **URL**: `https://api.myfonts.com/v1/fontfinder`
- **Headers**:
  ```json
  {
    "Authorization": "Bearer YOUR_API_KEY",
    "Content-Type": "application/json"
  }
  ```
- **Body**:
  ```json
  {
    "image": "{{$node.ImagePreprocessing.json.processedImage}}",
    "options": {
      "max_results": 5,
      "include_similar": true
    }
  }
  ```

#### 节点5: OpenAI 美学评论生成
- **类型**: `OpenAI`
- **模型**: `gpt-4-vision-preview`
- **Prompt**:
  ```
  请以专业设计师的角度，用诗意而富有美感的中文，为这个字体提供美学评论。
  
  字体信息：
  - 名称: {{$node.FontRecognition.json.font_name}}
  - 分类: {{$node.FontRecognition.json.category}}
  - 风格: {{$node.FontRecognition.json.style}}
  
  要求：
  1. 语言优美，富有诗意
  2. 体现字体的美学特质
  3. 长度控制在100-150字
  4. 符合Fontate"寂静的启示"设计理念
  ```

#### 节点6: 色彩分析 (可选)
- **类型**: `Function`
- **功能**: 如果前端未提供色彩信息，进行服务端色彩提取
- **依赖**: ColorThief.js 或类似库

#### 节点7: 响应组装
- **类型**: `Function`
- **功能**: 组装最终响应数据
- **JavaScript代码**:
  ```javascript
  const fontResult = $node["FontRecognition"].json;
  const aiCommentary = $node["OpenAI"].json.choices[0].message.content;
  const colorData = $node["ColorAnalysis"]?.json || {};
  
  return {
    success: true,
    data: {
      fontResult: {
        name: fontResult.font_name,
        confidence: fontResult.confidence,
        tags: fontResult.tags || [],
        category: fontResult.category,
        style: fontResult.style,
        foundryUrl: fontResult.foundry_url,
        alternatives: fontResult.alternatives || []
      },
      colorPalette: colorData,
      aiCommentary: aiCommentary,
      processingTime: Date.now() - $node["Webhook"].json.timestamp
    }
  };
  ```

### 3. 错误处理节点
- **类型**: `Error Trigger`
- **功能**: 捕获工作流中的错误并返回友好的错误信息
- **响应格式**:
  ```json
  {
    "success": false,
    "error": "服务暂时不可用，请稍后重试",
    "errorCode": "PROCESSING_ERROR",
    "timestamp": 1641234567890
  }
  ```

## 部署配置

### 1. 环境变量设置
```bash
# Google Cloud Vision
GOOGLE_CLOUD_VISION_API_KEY=your_google_api_key

# MyFonts/WhatTheFont API
MYFONTS_API_KEY=your_myfonts_api_key

# OpenAI API
OPENAI_API_KEY=your_openai_api_key

# n8n配置
N8N_HOST=localhost
N8N_PORT=5678
N8N_PROTOCOL=http
```

### 2. n8n Docker 部署
```yaml
version: '3.8'
services:
  n8n:
    image: n8nio/n8n:latest
    ports:
      - "5678:5678"
    environment:
      - N8N_BASIC_AUTH_ACTIVE=false
      - N8N_HOST=localhost
      - N8N_PORT=5678
      - N8N_PROTOCOL=http
      - WEBHOOK_URL=http://localhost:5678/
      - GOOGLE_CLOUD_VISION_API_KEY=${GOOGLE_CLOUD_VISION_API_KEY}
      - MYFONTS_API_KEY=${MYFONTS_API_KEY}
      - OPENAI_API_KEY=${OPENAI_API_KEY}
    volumes:
      - n8n_data:/home/node/.n8n
    restart: unless-stopped

volumes:
  n8n_data:
```

### 3. 启动命令
```bash
# 启动n8n
docker-compose up -d

# 查看日志
docker-compose logs -f n8n

# 访问n8n界面
open http://localhost:5678
```

## API 接口文档

### 请求格式
```http
POST /webhook/fontate-analyze
Content-Type: application/json

{
  "image": "base64_encoded_image_data",
  "options": {
    "extractColors": true,
    "generateCommentary": true,
    "language": "zh"
  },
  "timestamp": 1641234567890,
  "clientId": "fontate-unique-id"
}
```

### 响应格式
```json
{
  "success": true,
  "data": {
    "fontResult": {
      "name": "Helvetica Neue",
      "confidence": 87,
      "tags": ["Sans-serif", "Modern", "Clean"],
      "category": "Sans-serif",
      "style": "Regular",
      "foundryUrl": "https://fonts.adobe.com/fonts/helvetica-neue",
      "alternatives": [
        {
          "name": "Arial",
          "confidence": 82,
          "similarity": 0.85
        }
      ]
    },
    "colorPalette": {
      "dominant": {"hex": "#F9F9F7", "rgb": [249, 249, 247]},
      "palette": [
        {"hex": "#F9F9F7", "rgb": [249, 249, 247]},
        {"hex": "#3D405B", "rgb": [61, 64, 91]}
      ],
      "temperature": "neutral",
      "brightness": "light",
      "suggestions": ["适合简洁现代的设计风格"]
    },
    "aiCommentary": "Helvetica Neue 如同设计界的经典诗篇...",
    "processingTime": 2847
  }
}
```

## 开发和测试

### 1. 本地开发设置
1. 安装n8n: `npm install -g n8n`
2. 启动n8n: `n8n start`
3. 导入工作流配置文件
4. 配置API密钥
5. 测试webhook端点

### 2. 测试用例
```bash
# 测试webhook可用性
curl -X GET http://localhost:5678/webhook/fontate-analyze

# 测试完整流程
curl -X POST http://localhost:5678/webhook/fontate-analyze \
  -H "Content-Type: application/json" \
  -d '{
    "image": "iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mP8/5+hHgAHggJ/PchI7wAAAABJRU5ErkJggg==",
    "options": {
      "extractColors": true,
      "generateCommentary": true,
      "language": "zh"
    }
  }'
```

## 性能优化

### 1. 缓存策略
- 使用Redis缓存常见字体识别结果
- 缓存OpenAI生成的评论（基于字体名称）
- 图片预处理结果缓存

### 2. 负载均衡
- 多个n8n实例部署
- 使用nginx进行负载均衡
- API限流和熔断机制

### 3. 监控和日志
- 使用n8n内置的执行历史
- 集成Prometheus监控
- 错误日志收集和分析

## 故障排除

### 常见问题
1. **API限额超出**: 检查各服务的API使用情况
2. **图片处理超时**: 增大n8n的超时设置
3. **内存不足**: 调整Docker容器的内存限制
4. **网络连接问题**: 检查防火墙和网络配置

### 监控指标
- 请求响应时间
- 成功/失败率
- API调用频率
- 系统资源使用情况
