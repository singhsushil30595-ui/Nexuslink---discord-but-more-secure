import type { Server as HttpServer } from 'http';
import { WebSocketServer, WebSocket } from 'ws';

interface ClientConnection {
  id: string;
  ws: WebSocket;
  userId?: string;
  channelId?: string;
}

export function setupWebSocketServer(server: HttpServer) {
  const wss = new WebSocketServer({ noServer: true });
  const clients = new Map<string, ClientConnection>();

  server.on('upgrade', (request, socket, head) => {
    const url = request.url || '';
    if (url.startsWith('/ws')) {
      wss.handleUpgrade(request, socket, head, (ws) => {
        wss.emit('connection', ws, request);
      });
    }
  });

  wss.on('connection', (ws) => {
    const clientId = `client_${Date.now()}_${Math.random().toString(36).substring(2, 9)}`;
    const clientConn: ClientConnection = { id: clientId, ws };
    clients.set(clientId, clientConn);

    // Send welcome handshake with client ID
    ws.send(
      JSON.stringify({
        type: 'system:connected',
        clientId,
        timestamp: Date.now(),
      })
    );

    ws.on('message', (data) => {
      try {
        const payload = JSON.parse(data.toString());

        // Update client room/identity tracking
        if (payload.type === 'presence:identify') {
          clientConn.userId = payload.userId;
        } else if (payload.type === 'voice:join') {
          clientConn.channelId = payload.channelId;
        } else if (payload.type === 'voice:leave') {
          clientConn.channelId = undefined;
        }

        // Broadcast to other connected clients
        const messageString = JSON.stringify({
          ...payload,
          senderClientId: clientId,
          serverTimestamp: Date.now(),
        });

        for (const [otherId, otherClient] of clients.entries()) {
          if (otherId !== clientId && otherClient.ws.readyState === WebSocket.OPEN) {
            // If targetClientId is specified, route directly to that peer (e.g. WebRTC 1:1 signaling)
            if (payload.targetClientId) {
              if (otherId === payload.targetClientId) {
                otherClient.ws.send(messageString);
              }
            } else {
              otherClient.ws.send(messageString);
            }
          }
        }
      } catch (err) {
        console.error('Error handling WebSocket message:', err);
      }
    });

    ws.on('close', () => {
      clients.delete(clientId);
      // Notify remaining clients that this peer disconnected
      const disconnectMsg = JSON.stringify({
        type: 'presence:disconnect',
        clientId,
        userId: clientConn.userId,
        timestamp: Date.now(),
      });
      for (const client of clients.values()) {
        if (client.ws.readyState === WebSocket.OPEN) {
          client.ws.send(disconnectMsg);
        }
      }
    });

    ws.on('error', (err) => {
      console.warn(`WebSocket error on client ${clientId}:`, err.message);
    });
  });

  return wss;
}
