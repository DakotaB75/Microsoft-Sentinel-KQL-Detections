# El inicio de sesión era legítimo. El dispositivo, no.

*Cómo detectar con KQL el abuso de códigos de dispositivo en Microsoft Entra ID*

Una persona recibe un mensaje: "Para entrar a la reunión, ingresá este código". El enlace lleva a la página real de Microsoft. La persona escribe el código, pone su contraseña y aprueba el segundo factor. Todo parece correcto.

El problema es que ese código lo había pedido otra persona. Al aprobarlo, la víctima le dio acceso a su cuenta.

## Por qué funciona

El inicio de sesión con código de dispositivo existe por una buena razón: permite entrar desde equipos sin teclado o sin navegador, como una pantalla de sala de reuniones o una terminal.

En un ataque, eso juega en contra. No hay una página falsa que detectar y el segundo factor se completa de verdad. Lo que se roba es la sesión, no la contraseña.

Después, el atacante puede registrar un dispositivo propio con esa cuenta. Así consigue un acceso que dura más que la sesión robada.

## Dos señales débiles, una alerta fuerte

Por separado, ninguno de los dos eventos alcanza para preocuparse:

- **Un inicio de sesión con código de dispositivo** puede ser alguien de sistemas usando una herramienta de línea de comandos.
- **Un registro de dispositivo** puede ser alguien que estrena computadora.

Alertar por cada uno genera ruido. Pero si la misma cuenta hace las dos cosas en menos de una hora, vale la pena mirar.

## La detección en KQL

En Microsoft Sentinel, el inicio de sesión aparece en `SigninLogs` y el registro del dispositivo en `AuditLogs`. Esta es la parte central de la regla, que une los dos eventos:

```kusto
deviceCodeSignIns
| join kind=inner registrations on UserId
| where RegistrationTime between (SignInTime .. (SignInTime + maxGap))
// Alert in the run where the second of the two events arrives, whichever that is
| where max_of(SignInIngested, RegistrationIngested) > ago(runWindow)
```

El primer filtro exige el orden correcto: primero el inicio de sesión, después el registro, con una hora de diferencia como máximo.

El segundo resuelve un problema menos visible: los registros no siempre llegan en orden. Por eso la regla mira cuándo se recibió cada evento, y avisa cuando llega el que faltaba.

La regla completa está en [GitHub](https://github.com/DakotaB75/Microsoft-Sentinel-KQL-Detections/blob/main/detections/device-code-registration.yaml).

## Cómo la probé

Armé seis casos con eventos sintéticos, es decir, inventados para la prueba, y corrí la consulta en Azure Log Analytics:

| Caso | ¿Debe alertar? | Resultado |
| --- | :---: | :---: |
| Código de dispositivo y registro, como propietario agregado | Sí | Alertó |
| Código de dispositivo y registro, iniciado por la cuenta | Sí | Alertó |
| Inicio de sesión común y registro | No | Silencio |
| Registro anterior al inicio de sesión | No | Silencio |
| Más de una hora entre los dos pasos | No | Silencio |
| Inicio de sesión fallido | No | Silencio |

Esto demuestra que la lógica funciona. No demuestra cuántos falsos positivos daría en una empresa real. El próximo paso es validarla en un laboratorio con Sentinel.

## Si salta la alerta

1. Preguntale a la persona si inició esa sesión, por un canal que no sea el correo.
2. Revocá sus sesiones.
3. Deshabilitá el dispositivo registrado. Eliminalo recién después de guardar la evidencia.
4. Restablecé sus credenciales y revisá sus métodos de autenticación.

## Mejor todavía: que no pueda pasar

Microsoft recomienda acercarse lo más posible a un bloqueo total de este método, con una [directiva de acceso condicional](https://learn.microsoft.com/entra/identity/conditional-access/policy-block-authentication-flows). Si tu organización no lo usa, bloquealo. Si lo usa, revisá primero quién lo necesita y dejá solo esas excepciones.

Si trabajás en una pyme, empezá por acá. Requiere licencias con acceso condicional, pero no necesitás Sentinel.

## Lo que la regla no ve

- Un registro hecho más de una hora después del inicio de sesión.
- Un atacante que usa la sesión robada sin registrar ningún dispositivo.

## Para seguir

El [repositorio](https://github.com/DakotaB75/Microsoft-Sentinel-KQL-Detections) es abierto y tiene cinco reglas para Entra ID, Azure, Microsoft 365 y Copilot, con sus pruebas y guías de respuesta. Si la probás y encontrás un falso positivo, contámelo en un *issue*.
