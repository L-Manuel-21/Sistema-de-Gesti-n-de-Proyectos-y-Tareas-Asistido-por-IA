import { useState } from "react";

export default function TestInput() {
  const [num, setNum] = useState(0);

  return (
    <div style={{ padding: 20 }}>
      <h2>Prueba de input numérico</h2>
      <input
        type="number"
        value={num}
        onChange={(e) => setNum(Number(e.target.value))}
      />
      <p>Valor actual: {num}</p>
    </div>
  );
}
