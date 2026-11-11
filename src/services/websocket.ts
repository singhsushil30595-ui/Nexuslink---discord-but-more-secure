import { WsMessagePayload } from '../types/index.ts';

type WsListener = (payload: WsMessagePayload | any) => void;

class WebSocketClient {
  private socket: WebSocket | null = null;
  private listeners: Set<WsListener> = new Set();
  private reconnectTimeout: any = null;
  private isConnecting: boolean = false;
  private clientId: string | null = null;

  public connect(userId: string) {
    if (typeof window === 'undefined') return;
    if (this.socket && (this.socket.readyState === WebSocket.OPEN || this.socket.readyState === WebSocket.CONNECTING)) {
      return;
    }

    this.isConnecting = true;
    const protocol = window.location.protocol === 'https:' ? 'wss:' : 'ws:';
    const wsUrl = `${protocol}//${window.location.host}/ws`;

    try {
      this.socket = new WebSocket(wsUrl);

      this.socket.onopen = () => {
        this.isConnecting = false;
        // Identify active user to server
        this.send({
          type: 'presence:identify',
          userId,
        });
      };

      this.socket.onmessage = (event) => {
        try {
          const payload = JSON.parse(event.data);
          if (payload.type === 'system:connected') {
            this.clientId = payload.clientId;
          }

          this.listeners.forEach((listener) => {
            try {
              listener(payload);
            } catch (err) {
              console.error('Error in WS listener callback:', err);
            }
          });
        } catch (e) {
          console.warn('Invalid JSON from WebSocket:', event.data);
        }
      };

      this.socket.onclose = () => {
        this.isConnecting = false;
        this.socket = null;
        this.scheduleReconnect(userId);
      };

      this.socket.onerror = () => {
        this.isConnecting = false;
        // On error, let onclose trigger reconnect
      };
    } catch (err) {
      this.isConnecting = false;
      this.scheduleReconnect(userId);
    }
  }

  private scheduleReconnect(userId: string) {
    if (this.reconnectTimeout) clearTimeout(this.reconnectTimeout);
    this.reconnectTimeout = setTimeout(() => {
      this.connect(userId);
    }, 3000);
  }

  public send(payload: any) {
    if (this.socket && this.socket.readyState === WebSocket.OPEN) {
      this.socket.send(JSON.stringify(payload));
    }
  }

  public subscribe(listener: WsListener) {
    this.listeners.add(listener);
    return () => {
      this.listeners.delete(listener);
    };
  }

  public getClientId(): string | null {
    return this.clientId;
  }

  public disconnect() {
    if (this.reconnectTimeout) clearTimeout(this.reconnectTimeout);
    if (this.socket) {
      this.socket.close();
      this.socket = null;
    }
  }
}

export const wsClient = new WebSocketClient();
