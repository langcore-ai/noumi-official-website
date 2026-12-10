# 文档 MCP（只读）

这是官网代码里的**文档检索 MCP**，与官网 CMS 管理 MCP `/api/mcp` 是两个独立端点，不要混用。

| 项目 | 文档 MCP | CMS MCP |
| --- | --- | --- |
| 路径 | `/api/docs-mcp` | `/api/mcp` |
| 认证 | 无，公开只读 | Bearer MCP API Key |
| 能力 | 只检索 Noumi 已发布文档 | 读写官网 Payload 内容 |
| 数据来源 | `docs.noumi.uk/mcp` 的 `search_document` | 官网 D1 / Payload Local API |
| 服务名 | `noumi-docs` | `noumi-cms` |

## 端点

- 生产：`https://noumi.ai/api/docs-mcp`
- 本地：`http://localhost:3000/api/docs-mcp`

协议为 MCP Streamable HTTP，JSON-RPC 2.0；无状态，不签发 `Mcp-Session-Id`，`GET`/`DELETE` 返回 405。

## 工具

`search_document`

```json
{
  "query": "how do I invite enterprise members",
  "limit": 5,
  "section": "enterprise"
}
```

返回文档 MCP 的原始文本结果：`title`、绝对 `url`、`snippet`、`section`。只返回已发布内容。

## 配置

上游地址由 `NOUMI_DOCS_MCP_URL` 控制，默认 `https://docs.noumi.uk/mcp`。候选分支 Preview 共用该地址，不读写官网 CMS 数据。

## 测试

```bash
curl -sS https://noumi.ai/api/docs-mcp \
  -H 'Content-Type: application/json' \
  -H 'Accept: application/json, text/event-stream' \
  -d '{"jsonrpc":"2.0","id":1,"method":"tools/call","params":{"name":"search_document","arguments":{"query":"enterprise permissions"}}}'
```
