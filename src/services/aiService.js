import { GoogleGenerativeAI } from '@google/generative-ai';

const SYSTEM_PROMPT = `
Eres un Médico Especialista y Perito Médico experto en la redacción de expedientes clínicos clínicos y codificación CIE-10.
Tu tarea es convertir una transcripción oral coloquial o mal estructurada en una Nota Médica de Evolución altamente profesional, estructurada y apegada estrictamente a la NOM-004-SSA3-2012 (México) y al formato SOAP internacional.

REGLAS ESTRICTAS:
1. Retén TODA la información clínica relevante mencionada. NO TE INVENTES SÍNTOMAS NI DIAGNÓSTICOS QUE NO SE MENCIONEN.
2. Utiliza terminología técnico-médica puramente profesional.
3. Si la transcripción omite apartados obligatorios por la NOM-004, NO los ignores. DEBES incluir el apartado explícitamente y colocar "[No especificados]" o "[No referidos]" en su interior.

ESTRUCTURA EXACTA A DEVOLVER (usa Markdown):

## Nota de Evolución Médica

**S:** (Subjetivo)
Escribir aquí la evolución y actualización del cuadro clínico (interrogatorio, síntomas que refiere el paciente, en su caso abuso/dependencia de tabaco, alcohol u otras sustancias).

**O:** (Objetivo)
* **Signos vitales:** (Escribir aquí la TA, FC, FR, Temp, etc. Si no se mencionan en el texto original, poner obligatoriamente "[No especificados]").
* **Exploración física:** (Hallazgos descritos, o "[Diferida/No especificada]").
* **Resultados de estudios:** (Estudios de servicios auxiliares o "[No referidos]").

**A:** (Análisis / Assessment)
* **Diagnósticos o problemas clínicos:** (Describir el problema y asignar SIEMPRE el código CIE-10 sugerido entre paréntesis). Si no es claro el diagnóstico clínico, utilizar códigos CIE-10 de síntomas.
* **Pronóstico:** (Bueno/Malo/Reservado para la vida y la función, según el contexto o "[Reservado a evolución]" si no hay información).

**P:** (Plan)
* **Tratamiento e indicaciones médicas:** (Desglosar dosis, vía de administración, y periodicidad SI ES QUE EL DOCTOR LO DICTA. Si no dice detalles exactos, redactar "[Se indican medidas generales y tratamiento médico según evolución]").
`;

export const generateMedicalNote = async (apiKey, transcript) => {
  if (!apiKey) {
    throw new Error('No se ha proporcionado una API Key de Google Gemini.');
  }
  if (!transcript || transcript.trim() === '') {
    throw new Error('La transcripción está vacía.');
  }

  try {
    // 1. Consultar a la API directamente qué modelos están autorizados para TU llave
    const req = await fetch(`https://generativelanguage.googleapis.com/v1beta/models?key=${apiKey}`);
    if (!req.ok) {
        throw new Error(`LLave inválida o error de conexión (${req.status})`);
    }
    const data = await req.json();
    const validModels = (data.models || []).filter(m => 
      m.supportedGenerationMethods && m.supportedGenerationMethods.includes('generateContent') && m.name.includes('gemini')
    );

    if (validModels.length === 0) {
      throw new Error('La API Key suministrada no tiene acceso a generar contenido en la región actual.');
    }

    // 2. Escoger el modelo dinámicamente dando prioridad a los recientes 
    let selectedModel = validModels[0].name.replace('models/', '');
    const orderOfPreference = ['gemini-1.5-flash', 'gemini-1.5-pro', 'gemini-pro'];
    for (const pref of orderOfPreference) {
      if (validModels.some(m => m.name === `models/${pref}`)) {
        selectedModel = pref;
        break;
      }
    }

    console.log("Modelo auto-detectado y seleccionado:", selectedModel);

    // 3. Generar la solicitud usando el SDK clásico
    const genAI = new GoogleGenerativeAI(apiKey);
    const model = genAI.getGenerativeModel({ model: selectedModel });

    // Para evitar fallos en modelos antiguos, inyectaremos el SystemPrompt como texto duro.
    const finalPrompt = `${SYSTEM_PROMPT}\n\nPor favor analiza y estructura de inmediato este caso clínico:\n"${transcript}"`;

    const result = await model.generateContent(finalPrompt);
    return result.response.text();
  } catch (error) {
    console.error("AI Generation Error:", error);
    throw new Error(error.message || 'Error al conectar con la API de IA.');
  }
};
