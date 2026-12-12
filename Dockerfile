# 开发工具箱镜像：Node 18+，零第三方依赖
FROM node:20-alpine

WORKDIR /app

# 容器内必须监听 0.0.0.0，否则宿主机映射的端口连不上
ENV HOST=0.0.0.0 \
    PORT=8080 \
    NODE_ENV=production

# data 目录需要可写（工作区按用户隔离存放）
COPY --chown=node:node . .
RUN mkdir -p /app/data && chown -R node:node /app/data

USER node
EXPOSE 8080

HEALTHCHECK --interval=30s --timeout=3s --retries=3 \
  CMD node -e "fetch('http://127.0.0.1:'+(process.env.PORT||8080)+'/api/health').then(r=>process.exit(r.ok?0:1)).catch(()=>process.exit(1))"

CMD ["node", "server.js"]
