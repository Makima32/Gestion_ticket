import React, { useState } from "react";
import { SERVER } from "../utils/assets";
import "./Form.css";

function Home_component() {
  const [nombre, setNombre] = useState("");
  // const [edad, setEdad] = useState(0);
  const [email, setEmail] = useState("");
  const [reason, setReason] = useState("");
  const [message, setMessage] = useState("");
  const [isSupport, setIsSupport] = useState(false);
  const [response, setResponse] = useState("");


  const manejarEnvio = async (e) => {
    e.preventDefault();
    console.log("Iniciando Envío");

    const datos = { nombre, email, reason, message, response, isSupport };

    try {
      const respuesta = await fetch(`${SERVER}`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(datos),
      });

      console.log("Status del servidor:", respuesta.status);

      const textoRecibido = await respuesta.text();
      console.log("Cuerpo bruto recibido de n8n:", textoRecibido);

      if (respuesta.ok) {
        if (!textoRecibido) {
          alert("n8n no devolvió nada. ¡Revisa el nodo 'Respond to Webhook'!");
          return;
        }

        try {
          const resultado = JSON.parse(textoRecibido);
          alert(`Servidor dice: ${resultado.respuesta || "Ok, pero sin mensaje"}`);
        } catch (err) {
          console.error("No es un JSON:", textoRecibido);
          alert("n8n respondió algo que no es JSON (mira la consola)");
        }
      } else {
        alert(`Error del servidor: ${respuesta.status}`);
      }
    } catch (error) {
      console.error("Error fatal:", error);
      alert("Error de conexión");
    }
  };

  return (
    <div className="Div_father_form">
      <form onSubmit={manejarEnvio}>
        <div className="prueba">
          <label htmlFor="name">Nombre</label>
          <input
            type="text"
            id="name"
            value={nombre}
            onChange={(e) => setNombre(e.target.value)}
          />

    

          <label htmlFor="email">Email</label>
          <input
            type="email"
            id="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
          />

          <label htmlFor="reason">Razón</label>
          <input
            type="text"
            id="reason"
            value={reason}
            onChange={(e) => setReason(e.target.value)}
          />

          <label htmlFor="mensaje">Mensaje</label>
          <textarea
            id="mensaje"
            value={message}
            onChange={(e) => setMessage(e.target.value)}
          />


        </div>
        <button type="submit">Enviar a API</button>
      </form>
    </div>
  );
}

export default Home_component;