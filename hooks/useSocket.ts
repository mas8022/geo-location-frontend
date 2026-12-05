"use client";

import { useEffect, useRef, useState } from "react";
import { io, Socket } from "socket.io-client";

export const useSocket = (url = process.env.NEXT_PUBLIC_BACKEND_URL + "/location") => {
  const socketRef = useRef<Socket | null>(null);
  const [isConnected, setIsConnected] = useState(false);

  useEffect(() => {
    // ایجاد کانکشن
    const socketInstance = io(url, {
      autoConnect: true,
      reconnectionAttempts: 5,
      // auth: { token: 'YOUR_JWT_TOKEN' }, // در صورت نیاز به احراز هویت
    });

    socketRef.current = socketInstance;

    socketInstance.on("connect", () => {
      setIsConnected(true);
    });

    socketInstance.on("disconnect", () => {
      setIsConnected(false);
    });

    // Cleanup: قطع ارتباط موقع Unmount شدن کامپوننت
    return () => {
      if (socketInstance) {
        socketInstance.disconnect();
      }
    };
  }, [url]);

  return {
    socket: socketRef.current,
    isConnected,
  };
};
