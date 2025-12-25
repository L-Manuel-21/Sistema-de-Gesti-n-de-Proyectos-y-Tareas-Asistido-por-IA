// src/components/ToastNotificacion.jsx
import { useEffect } from "react";
import "./ToastNotificacion.css";

export default function ToastNotificacion({ data, onClose }) {
  if (!data) return null;

  const practicante = data?.practicante ?? "Practicante";
  const tarea = data?.tarea ?? "";

  useEffect(() => {
    const timer = setTimeout(onClose, 5000);
    return () => clearTimeout(timer);
  }, [onClose]);

  return (
    <div className="toast-overlay">
      <div className="toast-card">
        <h3>🔔 Nueva Solicitud</h3>
        <p>
          El practicante <strong>{practicante}</strong> quiere colaborar
          {tarea && <> en la tarea <strong>{tarea}</strong></>}.
        </p>
      </div>
    </div>
  );
}
