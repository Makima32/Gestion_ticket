# SmartDesk IT - Sistema de Gestión de Soporte Híbrido con IA

[![Estado](https://img.shields.io/badge/Estado-Finalizado-success.svg)]()
[![Despliegue](https://img.shields.io/badge/Despliegue-Local-blue.svg)]()
[![Licencia](https://img.shields.io/badge/Licencia-Educativa-orange.svg)]()

## Descripción del Proyecto

Este proyecto consiste en un sistema de automatización y gestión de servicios de Tecnologías de la Información (ITSM) diseñado para actuar como un filtro de soporte técnico de primer nivel (N1). Su propósito principal es optimizar los recursos del departamento de IT mediante la integración de un asistente basado en Inteligencia Artificial capaz de interactuar con el usuario, diagnosticar problemas y gestionar incidencias en la plataforma GLPI.

El sistema opera bajo un modelo híbrido e inteligente: la IA atiende las solicitudes iniciales y mantiene el **contexto completo de la conversación** con el usuario. Las interacciones pueden ser exclusivamente de texto o estar acompañadas de imágenes (opcional), intentando siempre proporcionar una resolución de primer contacto. Si la IA determina que el problema requiere intervención humana, el sistema escala automáticamente el ticket asignándolo al equipo técnico correspondiente, garantizando así que ningún requerimiento crítico quede sin atención.

## Tecnologías Utilizadas

![n8n](https://img.shields.io/badge/n8n-FF6D5A?style=flat&logo=n8n&logoColor=white) 
![JavaScript](https://img.shields.io/badge/JavaScript_ES6-F7DF1E?style=flat&logo=javascript&logoColor=black) 
![GLPI](https://img.shields.io/badge/GLPI_API-E38524?style=flat&logo=php&logoColor=white) 
![LM Studio](https://img.shields.io/badge/LM_Studio-000000?style=flat&logo=cplusplus&logoColor=white) 
![Qwen 2.5 VL](https://img.shields.io/badge/Qwen_2.5_VL_7B-4A154B?style=flat&logo=alibabacloud&logoColor=white) 
![NVIDIA CUDA](https://img.shields.io/badge/NVIDIA_RTX_3060-76B900?style=flat&logo=nvidia&logoColor=white)

---

## Características Principales

* **Filtro de Primer Nivel con Memoria:** Análisis automatizado de las solicitudes donde la IA recuerda todo el historial del ticket para ofrecer respuestas coherentes y contextualizadas.
* **Procesamiento Multimodal Local (Opcional):** El usuario puede describir su problema solo con texto o adjuntar capturas de pantalla. El sistema utiliza el modelo `qwen/qwen2.5-vl-7b` mediante LM Studio, ejecutándose localmente en una GPU para garantizar la privacidad. *(Nota: Si se desea sustituir el modelo de IA por otro, este debe incluir obligatoriamente capacidades de Visión para que el procesamiento de adjuntos no falle).*
* **Aprendizaje Continuo (RAG):** Integración con la base de datos vectorial **Pinecone** y el modelo `text-embedding-nomic-embed-text-v1.5`. El flujo vectoriza el problema y consulta casos históricos (similitud > 0.75) para que la IA aprenda de experiencias previas.
* **Notificación Escalonada:** Si la IA no puede resolver el caso (`necesita_humano: true`), cambia el estado a "En curso", envía un correo electrónico automático al técnico responsable (con el diagnóstico previo) y avisa al usuario para que espere soporte humano.
* **Monitoreo de Rendimiento:** Cada ejecución registra automáticamente el tiempo de procesamiento y el consumo de recursos en una hoja de cálculo externa.

---

## Arquitectura del Sistema (Flujo en n8n)

El flujo está diseñado de forma modular para garantizar la escalabilidad:

1. **Captura y Validación:** El Webhook recibe el evento de GLPI y valida los datos de entrada.
2. **Extracción de Contexto:** Se recuperan las sesiones de usuario y se descargan los archivos adjuntos (si los hay).
3. **Búsqueda de Similitud (RAG):** Se generan embeddings del problema y se consulta Pinecone.
4. **Inferencia de IA:** Se envía el prompt enriquecido (Contexto + Imágenes + Historial) al servidor local de LM Studio.
5. **Toma de decisiones (JavaScript):** Mediante parseo estricto del JSON devuelto por la IA, se evalúa la acción a tomar.
6. **Acción en GLPI:** Se actualiza el ticket con la solución o se escala a un técnico humano.

---

## Guía de Instalación Rápida

Sigue estos pasos secuenciales para desplegar y replicar el entorno completo en tu máquina:

### 1. Clonar el repositorio y levantar la infraestructura
Descarga el código fuente y levanta el contenedor de n8n utilizando Docker Compose:

```bash
git clone https://github.com/Makima32/Gestion_ticket.git
cd Gestion_ticket
```

Crea un archivo local `.env` junto a `docker-compose.yml` y rellena las dos contraseñas:

```dotenv
MYSQL_ROOT_PASSWORD=
MYSQL_PASSWORD=
```

GLPI utiliza `MYSQL_PASSWORD` por defecto. Si ya tienes un volumen de MySQL, configura en `.env` las contraseñas vigentes de esa base de datos. Para cambiarlas en una instalación existente, actualízalas primero en MySQL y después en `.env`.

```bash
docker compose up -d
```

### 2. Configuración del Servidor GLPI
Para que n8n pueda comunicarse con tu mesa de ayuda, debes habilitar la API REST:
1. Accede a GLPI como Super-Administrador.
2. Dirígete a **Configuración > General > API**.
3. Habilita la opción **API Rest (Legacy)**.
4. Genera un **App-Token** y un **API Token** para el usuario de la IA.
5. Guarda ambos tokens en las credenciales de n8n descritas en el apartado 5.
### 3. Configuración de Red (Ngrok)
6. Tambien en GLPI deberas crear webhook para 3 casos, creación de ticket, seguimiento de ticket y modificación de ticket.
Dado que GLPI no permite que un webhook apunte directamente a `localhost`, utiliza Ngrok para exponer el puerto de n8n:

```bash
ngrok http 5678
```

*(Copia la URL HTTPS generada, será necesaria para el webhook de GLPI y las variables de n8n).*

### 4. Servidor de Inferencia (LM Studio)
1. Instala LM Studio / O el de tu preferencia.
2. Descarga el modelo principal: `qwen/qwen2.5-vl-7b`.
3. Descarga el modelo de embeddings: `text-embedding-nomic-embed-text-v1.5`.
4. Inicia el **Local Server** (puerto `1234` por defecto) asegurándote de habilitar la aceleración por GPU usando cuda en caso de tener una **RTX**.

### 5. Configuración del Workflow en n8n
1. Accede a tu panel de n8n (vía localhost o Ngrok).
2. Importa el archivo `Ticket_automaticos_workflow.json` proporcionado en este repositorio.
3. Crea y selecciona las siguientes credenciales en los nodos HTTP correspondientes:

   | Credencial | Tipo | Contenido |
   | :--- | :--- | :--- |
   | `GLPI - App-Token` | Header Auth | Cabecera `App-Token` con el token de aplicación de GLPI. |
   | `GLPI - iniciar sesión` | Custom Auth | Cabeceras `App-Token` y `Authorization`. En `Authorization`, usa `user_token ` seguido del token de usuario de GLPI. |
   | `Pinecone - Api-Key` | Header Auth | Cabecera `Api-Key` con tu clave de Pinecone. |

   En Custom Auth, introduce las dos cabeceras dentro de un objeto `headers`, por ejemplo `{"headers":{"App-Token":"TU_APP_TOKEN","Authorization":"user_token TU_TOKEN_DE_USUARIO"}}`. Selecciona también tus credenciales en los nodos de Gmail y Google Sheets.

4. En el nodo **Variables globales**, ajusta los siguientes parámetros:

| Variable | Descripción |
| :--- | :--- |
| `urlAiServer` | URL del servidor de LM Studio (por defecto `http://host.docker.internal:1234`; usa tu URL de Ngrok si está en otra máquina). |
| `urlPinecone` | Host de tu índice de Pinecone (lo ves en el panel del índice). |
| `modeloIA` | Identificador del modelo de lenguaje en LM Studio (ej. `qwen/qwen2.5-vl-7b`). |
| `modeloEmbeding` | Identificador del modelo de embeddings en LM Studio. |
| `correoTecnico` | Dirección de email del técnico para casos escalados. |

5. En los nodos de Google Sheets (**Obtener id**, **Guardar feedback** y **Append row in sheet**), sustituye `TU_ID_DE_GOOGLE_SHEET` por el ID de tu hoja o selecciónala de la lista.
| `idUserIA` | ID numérico del usuario/bot en la base de datos de GLPI. |

---

## Solución de Problemas Técnicos (Redes y Rendimiento)

* **Loopback de Webhooks:** El uso de Ngrok es estrictamente necesario en despliegues locales completos (Todo-en-uno) para evadir las restricciones de red interna de GLPI hacia `localhost`.
* **Aceleración Hardware:** Es imprescindible verificar que LM Studio esté utilizando los núcleos CUDA de la tarjeta gráfica (ej. NVIDIA RTX 3060). Ejecutar este flujo exclusivamente por CPU provocará tiempos de espera (timeouts) en los Webhooks de GLPI, en mi caso los tiempos de espera era por respuesta de la ia entre 4 a 5 segundos solamente , aumentando par de segundos en caso de que procesara una imagen.

---

## Autor

* **Omar Torres** - *Desarrollador del Proyecto*

<div align="center">
  <a href="https://github.com/Makima32">
    <img src="./Omar.png" alt="Omar" width="400" />
  </a>
</div>
